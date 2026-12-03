import test from 'node:test';
import assert from 'node:assert/strict';
import { collectGeminiKeysFromEnv, GeminiKeyPool } from './geminiKeyPool.ts';

test('collectGeminiKeysFromEnv collects comma-separated, primary, and numbered keys without duplicates', () => {
  const keys = collectGeminiKeysFromEnv({
    GEMINI_API_KEYS: 'keyA, keyB\nkeyC',
    GEMINI_API_KEY: 'keyB, keyG',
    GEMINI_API_KEY1: 'keyI',
    GEMINI_API_KEY4: 'keyJ',
    GEMINI_API_KEY_1: 'keyD',
    GEMINI_API_KEY_10: 'keyE',
    GEMINI_API_KEY_2: 'keyF',
    VITE_GEMINI_API_KEY_3: 'keyH',
    OTHER_VAR: 'ignored',
  });

  assert.deepEqual(keys, ['keyA', 'keyB', 'keyC', 'keyG', 'keyI', 'keyD', 'keyF', 'keyH', 'keyJ', 'keyE']);
});

test('collectGeminiKeysFromEnv ignores placeholder values', () => {
  const keys = collectGeminiKeysFromEnv({
    GEMINI_API_KEY: 'MY_GEMINI_API_KEY',
    GEMINI_API_KEYS: 'YOUR_KEY_HERE, real-key-1',
  });
  assert.deepEqual(keys, ['real-key-1']);
});

test('GeminiKeyPool shifts to the next key when the first key hits 429 RESOURCE_EXHAUSTED', async () => {
  const pool = new GeminiKeyPool(['key-1', 'key-2', 'key-3']);
  const tried: string[] = [];

  const result = await pool.executeWithFailover(async (key) => {
    tried.push(key);
    if (key === 'key-1') {
      const err = new Error('429 RESOURCE_EXHAUSTED: quota exceeded');
      (err as Error & { status?: number }).status = 429;
      throw err;
    }
    return `ok-from-${key}`;
  });

  assert.equal(result, 'ok-from-key-2');
  assert.deepEqual(tried, ['key-1', 'key-2']);

  // Next request starts directly on key-2 without retrying cooled-down key-1
  const secondTried: string[] = [];
  const secondResult = await pool.executeWithFailover(async (key) => {
    secondTried.push(key);
    return `ok-from-${key}`;
  });
  assert.equal(secondResult, 'ok-from-key-2');
  assert.deepEqual(secondTried, ['key-2']);
});

test('GeminiKeyPool throws ALL_KEYS_EXHAUSTED when every key is rate limited', async () => {
  const pool = new GeminiKeyPool(['key-1', 'key-2']);
  await assert.rejects(
    async () => {
      await pool.executeWithFailover(async () => {
        throw new Error('RESOURCE_EXHAUSTED: rate limit exceeded');
      });
    },
    (err: Error & { code?: string }) => err.code === 'ALL_KEYS_EXHAUSTED'
  );
});
