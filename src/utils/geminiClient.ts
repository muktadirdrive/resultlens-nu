import { GoogleGenAI, Type } from '@google/genai';
import { Language, StudyAdvisorResponse } from '../types/result';
import { collectGeminiKeysFromEnv, GeminiKeyPool } from './geminiKeyPool';

export interface ExtractedResultPayload {
  studentName: string;
  roll: string;
  registration: string;
  examYear: string;
  examName: string;
  resultStatus: string;
  courses: Array<{
    courseCode: string;
    letterGrade: string;
  }>;
}

const EXTRACTION_MODEL = 'gemini-2.5-flash';

let cachedClientPoolSig = '';
let cachedClientPool = new GeminiKeyPool([]);

function getClientKeyPool(): GeminiKeyPool {
  const envRecord: Record<string, string | undefined> = {
    GEMINI_API_KEY: typeof process !== 'undefined' ? process.env?.GEMINI_API_KEY : undefined,
    GEMINI_API_KEYS: typeof process !== 'undefined' ? process.env?.GEMINI_API_KEYS : undefined,
    VITE_GEMINI_API_KEY: import.meta.env?.VITE_GEMINI_API_KEY,
    VITE_GEMINI_API_KEYS: import.meta.env?.VITE_GEMINI_API_KEYS,
  };

  const keys = collectGeminiKeysFromEnv({
    GEMINI_API_KEY: envRecord.GEMINI_API_KEY || envRecord.VITE_GEMINI_API_KEY,
    GEMINI_API_KEYS: envRecord.GEMINI_API_KEYS || envRecord.VITE_GEMINI_API_KEYS,
  });

  const sig = keys.join('|');
  if (sig !== cachedClientPoolSig) {
    cachedClientPoolSig = sig;
    cachedClientPool = new GeminiKeyPool(keys);
  }
  return cachedClientPool;
}

/**
 * Strips any ```json ... ``` markdown fences and parses JSON safely.
 */
export function parseGeminiJsonResponse<T>(rawText: string | undefined): T {
  const trimmed = (rawText ?? '').trim();
  if (!trimmed) {
    throw new Error('Empty response received from Gemini API.');
  }

  const stripped = trimmed
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();

  try {
    return JSON.parse(stripped) as T;
  } catch (parseErr) {
    const parseMsg = parseErr instanceof Error ? parseErr.message : String(parseErr);
    const preview = stripped.slice(0, 140).replace(/\s+/g, ' ');
    throw new Error(`Invalid JSON returned by Gemini (${parseMsg}). Response snippet: "${preview}"`);
  }
}

/**
 * Formats upstream Gemini SDK errors cleanly with status code and real error message for debugging.
 */
export function formatRealGeminiError(err: unknown): string {
  const errObj = (err && typeof err === 'object' ? err : {}) as {
    status?: number | string;
    code?: number | string;
    message?: string;
    error?: { code?: number | string; status?: string; message?: string };
  };

  const status = errObj.status ?? errObj.error?.code ?? errObj.code;
  const rawMessage =
    errObj.error?.message ||
    (err instanceof Error ? err.message : errObj.message) ||
    String(err || 'Unknown Gemini API error');

  if (status !== undefined && status !== '') {
    return `[Status ${status}] ${rawMessage}`;
  }
  return rawMessage;
}

/**
 * Extracts NU result sheet metadata and course grades directly via @google/genai (gemini-2.5-flash).
 */
export async function extractResultWithGemini(params: {
  base64Data: string;
  mimeType: string;
}): Promise<ExtractedResultPayload> {
  const rawBase64 = params.base64Data.replace(/^data:[^;]+;base64,/i, '').trim();
  const normalizedMime = params.mimeType === 'image/jpg' ? 'image/jpeg' : params.mimeType;

  if (!rawBase64) {
    throw new Error('[400] Missing base64 image or PDF payload.');
  }

  const pool = getClientKeyPool();
  if (pool.size === 0) {
    throw new Error(
      '[MISSING_API_KEY] GEMINI_API_KEY is not configured in the environment. Add GEMINI_API_KEY in AI Studio Settings > Secrets, or use "Load sample result" / "Enter manually".'
    );
  }

  const prompt = [
    'Extract all student details and course grades from this Bangladesh National University (NU) result sheet.',
    'Return strict JSON matching the schema:',
    '- studentName: student full name (empty string if not shown)',
    '- roll: Roll number (empty string if not shown)',
    '- registration: Registration number (empty string if not shown)',
    '- examYear: Exam year e.g. "2025" (empty string if not shown)',
    '- examName: Exam title e.g. "Bachelor Degree (Honours) 1st Year"',
    '- resultStatus: Result status e.g. "Promoted", "Not Promoted", "Passed"',
    '- courses: list of { courseCode, letterGrade } where letterGrade is one of A+, A, A-, B+, B, B-, C+, C, D, F (map Absent/AB/Fail to F).',
  ].join('\n');

  try {
    const response = await pool.executeWithFailover(async (apiKey) => {
      const ai = new GoogleGenAI({ apiKey });
      return ai.models.generateContent({
        model: EXTRACTION_MODEL,
        contents: {
          parts: [
            {
              inlineData: {
                mimeType: normalizedMime,
                data: rawBase64,
              },
            },
            { text: prompt },
          ],
        },
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              studentName: { type: Type.STRING },
              roll: { type: Type.STRING },
              registration: { type: Type.STRING },
              examYear: { type: Type.STRING },
              examName: { type: Type.STRING },
              resultStatus: { type: Type.STRING },
              courses: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    courseCode: { type: Type.STRING },
                    letterGrade: { type: Type.STRING },
                  },
                  required: ['courseCode', 'letterGrade'],
                },
              },
            },
            required: ['studentName', 'roll', 'registration', 'examYear', 'examName', 'resultStatus', 'courses'],
          },
        },
      });
    });

    const parsed = parseGeminiJsonResponse<ExtractedResultPayload>(response.text);
    if (!Array.isArray(parsed.courses) || parsed.courses.length === 0) {
      throw new Error('No courses were found in the extracted JSON response. Please try a clearer image or enter manually.');
    }

    return parsed;
  } catch (err) {
    throw new Error(formatRealGeminiError(err));
  }
}

/**
 * Generates personalized Study Advisor tips directly via @google/genai (gemini-2.5-flash).
 */
export async function generateStudyAdviceWithGemini(params: {
  examName: string;
  gpa: number;
  classLabel: string;
  resultStatus: string;
  courses: Array<{ courseCode: string; courseName?: string; letterGrade: string; credit: number }>;
  language: Language;
}): Promise<StudyAdvisorResponse> {
  const pool = getClientKeyPool();
  if (pool.size === 0) {
    throw new Error('[MISSING_API_KEY] GEMINI_API_KEY is not configured in Settings > Secrets.');
  }

  const targetLang =
    params.language === 'en' ? 'English' : 'simple, encouraging Bangla (keeping English course codes and grades)';
  const courseSummary = params.courses
    .map((c) => `${c.courseCode}${c.courseName ? ` (${c.courseName})` : ''}: Grade ${c.letterGrade}, Credit ${c.credit}`)
    .join('; ');

  const prompt = `You are a warm, supportive academic mentor for Bangladesh National University (NU) students.
Student Exam: ${params.examName || 'NU Honours Exam'}
GPA: ${params.gpa} | Standing: ${params.classLabel} | Status: ${params.resultStatus}
Courses: ${courseSummary}

Write a short encouraging summary (1-2 sentences) and 4 practical, motivating study tips in ${targetLang} on how to improve weaker courses and boost next year's CGPA.`;

  try {
    const response = await pool.executeWithFailover(async (apiKey) => {
      const ai = new GoogleGenAI({ apiKey });
      return ai.models.generateContent({
        model: EXTRACTION_MODEL,
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              summary: { type: Type.STRING },
              tips: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    title: { type: Type.STRING },
                    advice: { type: Type.STRING },
                    focusCourse: { type: Type.STRING },
                  },
                  required: ['title', 'advice'],
                },
              },
            },
            required: ['summary', 'tips'],
          },
        },
      });
    });

    return parseGeminiJsonResponse<StudyAdvisorResponse>(response.text);
  } catch (err) {
    throw new Error(formatRealGeminiError(err));
  }
}
