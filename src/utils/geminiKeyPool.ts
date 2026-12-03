export interface KeyEntryState {
  key: string;
  label: string;
  cooldownUntil: number;
  failures: number;
}

export interface KeyPoolErrorLike {
  status?: number;
  code?: number | string;
  message?: string;
}

/**
 * Collects all configured Gemini API keys from environment variables without duplicates.
 * Supports:
 * - GEMINI_API_KEYS (comma, newline, or semicolon separated list)
 * - GEMINI_API_KEY
 * - GEMINI_API_KEY_1, GEMINI_API_KEY_2, ... (any numbered key env var)
 */
export function collectGeminiKeysFromEnv(env: Record<string, string | undefined>): string[] {
  const collected: string[] = [];
  const seen = new Set<string>();

  const addKey = (raw: string | undefined) => {
    if (!raw) return;
    const trimmed = raw.trim().replace(/^["']|["']$/g, '');
    if (!trimmed || trimmed === 'MY_GEMINI_API_KEY' || trimmed.startsWith('YOUR_')) {
      return;
    }
    if (!seen.has(trimmed)) {
      seen.add(trimmed);
      collected.push(trimmed);
    }
  };

  const addKeyList = (raw: string | undefined) => {
    if (!raw) return;
    for (const part of raw.split(/[,;\n\r]+/)) {
      addKey(part);
    }
  };

  addKeyList(env.GEMINI_API_KEYS);
  addKeyList(env.VITE_GEMINI_API_KEYS);
  addKeyList(env.GEMINI_API_KEY);
  addKeyList(env.VITE_GEMINI_API_KEY);

  const numberedEntries = Object.keys(env)
    .filter((k) => /^(?:VITE_)?GEMINI_API_KEY_?\d+$/i.test(k))
    .sort((a, b) => {
      const na = Number((a.match(/\d+$/) || ['0'])[0]);
      const nb = Number((b.match(/\d+$/) || ['0'])[0]);
      return na - nb;
    });

  for (const envName of numberedEntries) {
    addKeyList(env[envName]);
  }

  return collected;
}

/**
 * Classifies whether an upstream Gemini API error is caused by quota/rate limits
 * or an invalid/disabled key so the pool can automatically shift to the next key.
 */
export function classifyKeyFailure(err: unknown): {
  shouldRotate: boolean;
  isQuotaError: boolean;
  cooldownMs: number;
} {
  const errObj = (err && typeof err === 'object' ? err : {}) as KeyPoolErrorLike;
  const msg = (err instanceof Error ? err.message : String(errObj.message || err || '')).toLowerCase();
  const status = Number(errObj.status ?? errObj.code ?? 0);

  const isQuotaError =
    status === 429 ||
    msg.includes('429') ||
    msg.includes('resource_exhausted') ||
    msg.includes('quota') ||
    msg.includes('rate limit') ||
    msg.includes('too many requests');

  const isAuthError =
    status === 401 ||
    status === 403 ||
    msg.includes('api_key_invalid') ||
    msg.includes('api key not valid') ||
    msg.includes('invalid api key') ||
    msg.includes('api key expired') ||
    msg.includes('permission_denied') ||
    msg.includes('billing');

  if (isQuotaError) {
    return { shouldRotate: true, isQuotaError: true, cooldownMs: 65_000 };
  }
  if (isAuthError) {
    return { shouldRotate: true, isQuotaError: false, cooldownMs: 300_000 };
  }
  return { shouldRotate: false, isQuotaError: false, cooldownMs: 0 };
}

export class GeminiKeyPool {
  private entries: KeyEntryState[] = [];
  private cursor = 0;

  constructor(keys: string[]) {
    this.entries = keys.map((key, idx) => ({
      key,
      label: `key-${idx + 1}`,
      cooldownUntil: 0,
      failures: 0,
    }));
  }

  get size(): number {
    return this.entries.length;
  }

  /**
   * Executes `fn` using available keys, shifting automatically to the next key
   * whenever a key hits rate limits, quota exhaustion, or invalid-key errors.
   */
  async executeWithFailover<T>(
    fn: (apiKey: string, keyIndex: number) => Promise<T>,
    nowProvider: () => number = () => Date.now()
  ): Promise<T> {
    if (this.entries.length === 0) {
      const noKeyErr = new Error('No Gemini API keys configured on the server.');
      (noKeyErr as Error & { code?: string }).code = 'MISSING_API_KEY';
      throw noKeyErr;
    }

    const now = nowProvider();
    const total = this.entries.length;

    // Order candidates starting from current cursor, putting non-cooled keys first
    const readyIndices: number[] = [];
    const coolingIndices: number[] = [];

    for (let offset = 0; offset < total; offset++) {
      const idx = (this.cursor + offset) % total;
      if (this.entries[idx].cooldownUntil <= now) {
        readyIndices.push(idx);
      } else {
        coolingIndices.push(idx);
      }
    }

    // If all keys are on short cooldown, still allow trying the ones closest to recovery
    coolingIndices.sort((a, b) => this.entries[a].cooldownUntil - this.entries[b].cooldownUntil);
    const attemptOrder = readyIndices.length > 0 ? readyIndices : coolingIndices;

    let lastError: unknown = null;
    let sawQuota = false;

    for (const idx of attemptOrder) {
      const entry = this.entries[idx];
      try {
        const result = await fn(entry.key, idx);
        // Keep cursor on working key (or advance smoothly next time)
        entry.failures = 0;
        entry.cooldownUntil = 0;
        this.cursor = idx;
        return result;
      } catch (err) {
        lastError = err;
        const { shouldRotate, isQuotaError, cooldownMs } = classifyKeyFailure(err);
        if (isQuotaError) sawQuota = true;

        if (!shouldRotate) {
          throw err;
        }

        entry.failures += 1;
        entry.cooldownUntil = nowProvider() + cooldownMs;
        this.cursor = (idx + 1) % total;
      }
    }

    if (sawQuota) {
      const exhaustedErr = new Error(
        'All configured Gemini API keys have temporarily reached their rate or quota limit. Please try again shortly or enter your result manually.'
      );
      (exhaustedErr as Error & { code?: string; status?: number }).code = 'ALL_KEYS_EXHAUSTED';
      (exhaustedErr as Error & { code?: string; status?: number }).status = 429;
      throw exhaustedErr;
    }

    throw lastError instanceof Error ? lastError : new Error('Gemini API request failed across all configured keys.');
  }
}
