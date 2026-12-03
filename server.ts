import 'dotenv/config';
import express, { Request, Response } from 'express';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type, ThinkingLevel } from '@google/genai';
import { collectGeminiKeysFromEnv, GeminiKeyPool } from './src/utils/geminiKeyPool.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const ALLOWED_MIME_TYPES = new Set([
  'image/png',
  'image/jpeg',
  'image/jpg',
  'image/webp',
  'application/pdf',
]);

let cachedKeySignature = '';
let keyPool = new GeminiKeyPool([]);

function getActiveKeyPool(): GeminiKeyPool {
  const keys = collectGeminiKeysFromEnv(process.env);
  const sig = keys.join('|');
  if (sig !== cachedKeySignature) {
    cachedKeySignature = sig;
    keyPool = new GeminiKeyPool(keys);
  }
  return keyPool;
}

function createClientForKey(apiKey: string): GoogleGenAI {
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '16mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    const pool = getActiveKeyPool();
    res.json({ ok: true, configuredKeys: pool.size });
  });

  // Extract NU result sheet fields from uploaded image or PDF with automatic key failover
  app.post('/api/extract-result', async (req: Request, res: Response) => {
    try {
      const { base64Data, mimeType } = req.body as {
        base64Data?: string;
        mimeType?: string;
      };

      if (!base64Data || !mimeType) {
        res.status(400).json({
          error: 'Missing file data or MIME type.',
          code: 'INVALID_INPUT',
        });
        return;
      }

      const normalizedMime = mimeType === 'image/jpg' ? 'image/jpeg' : mimeType;
      if (!ALLOWED_MIME_TYPES.has(normalizedMime)) {
        res.status(400).json({
          error: 'Unsupported file format. Please upload PNG, JPG, WEBP, or PDF.',
          code: 'UNSUPPORTED_FORMAT',
        });
        return;
      }

      const pool = getActiveKeyPool();
      if (pool.size === 0) {
        res.status(503).json({
          error: 'AI extraction service is not configured yet. Please enter your courses manually.',
          code: 'MISSING_API_KEY',
        });
        return;
      }

      const prompt = [
        'You are an expert OCR parser for Bangladesh National University (NU) exam result sheets (Honours, Degree Pass, Masters, Preliminary, or Professional).',
        'Inspect the uploaded image or PDF carefully and extract all student and course grade details.',
        'Rules:',
        '1. If the document is NOT an academic result sheet or is completely blurry/unreadable, set isResultSheet to false and write a brief helpful unreadableReason.',
        '2. Extract studentName, roll (Roll No), registration (Reg. No), examYear (e.g. "2022" or "2023"), examName (e.g. "Bachelor Degree (Honours) 1st Year"), yearLevel ("1st Year", "2nd Year", "3rd Year", "4th Year", "Masters", or "Other"), and resultStatus (e.g. "Promoted", "Not Promoted", "Passed", "Incomplete").',
        '3. Extract every course row with courseCode (e.g. "212101"), optional courseName if printed (otherwise empty string ""), and letterGrade normalized to NU grades: A+, A, A-, B+, B, B-, C+, C, D, or F.',
        '4. If a grade is printed as "Absent" or "AB" or "Fail", map to "F" unless clearly a letter grade. Do not invent courses that are not visible.',
      ].join('\n');

      const response = await pool.executeWithFailover(async (apiKey) => {
        const ai = createClientForKey(apiKey);
        return ai.models.generateContent({
          model: 'gemini-4-hydrogen',
          contents: {
            parts: [
              {
                inlineData: {
                  mimeType: normalizedMime,
                  data: base64Data,
                },
              },
              { text: prompt },
            ],
          },
          config: {
            thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                isResultSheet: {
                  type: Type.BOOLEAN,
                  description: 'True if the file is a readable academic result sheet.',
                },
                unreadableReason: {
                  type: Type.STRING,
                  description: 'Brief reason if unreadable or not a result sheet.',
                },
                studentName: { type: Type.STRING },
                roll: { type: Type.STRING },
                registration: { type: Type.STRING },
                examYear: { type: Type.STRING },
                examName: { type: Type.STRING },
                yearLevel: { type: Type.STRING },
                resultStatus: { type: Type.STRING },
                courses: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      courseCode: { type: Type.STRING },
                      courseName: { type: Type.STRING },
                      letterGrade: { type: Type.STRING },
                    },
                    required: ['courseCode', 'letterGrade'],
                  },
                },
              },
              required: ['isResultSheet', 'courses'],
            },
          },
        });
      });

      const rawText = (response.text ?? '').trim();
      if (!rawText) {
        res.status(422).json({
          error: 'Could not read any text from the uploaded file. Please try a clearer image or enter manually.',
          code: 'EMPTY_RESPONSE',
        });
        return;
      }

      const parsed = JSON.parse(rawText);
      if (parsed.isResultSheet === false || !Array.isArray(parsed.courses) || parsed.courses.length === 0) {
        res.status(422).json({
          error:
            parsed.unreadableReason ||
            'No NU course grades were detected in this file. Please upload a clearer screenshot or enter manually.',
          code: 'UNREADABLE_RESULT',
        });
        return;
      }

      res.json(parsed);
    } catch (err) {
      const errWithMeta = err as Error & { code?: string; status?: number };
      const message = err instanceof Error ? err.message : 'Unexpected server error';
      console.error('Extract result error:', message);

      if (errWithMeta.code === 'ALL_KEYS_EXHAUSTED' || errWithMeta.status === 429) {
        res.status(429).json({
          error: message,
          code: 'ALL_KEYS_EXHAUSTED',
        });
        return;
      }

      res.status(500).json({
        error: 'Failed to analyze the result image. You can retry or enter your courses manually.',
        code: 'EXTRACTION_FAILED',
      });
    }
  });

  // Personalized encouraging AI Study Advisor with automatic key failover
  app.post('/api/study-advisor', async (req: Request, res: Response) => {
    try {
      const { examName, gpa, classLabel, resultStatus, courses, language } = req.body as {
        examName?: string;
        gpa?: number;
        classLabel?: string;
        resultStatus?: string;
        courses?: Array<{ courseCode: string; courseName?: string; letterGrade: string; credit: number }>;
        language?: 'bn' | 'en';
      };

      if (!Array.isArray(courses) || courses.length === 0) {
        res.status(400).json({ error: 'Course list is required.' });
        return;
      }

      const pool = getActiveKeyPool();
      if (pool.size === 0) {
        res.status(503).json({
          error: 'AI Study Advisor is unavailable right now.',
          code: 'MISSING_API_KEY',
        });
        return;
      }

      const targetLang = language === 'en' ? 'English' : 'simple, encouraging Bangla (with English course codes and grades)';
      const courseSummary = courses
        .map((c) => `${c.courseCode}${c.courseName ? ` (${c.courseName})` : ''}: Grade ${c.letterGrade}, Credit ${c.credit}`)
        .join('; ');

      const prompt = `You are a warm, supportive academic mentor for Bangladesh National University (NU) students.
Student Exam: ${examName || 'NU Honours Exam'}
GPA: ${gpa ?? 'N/A'} | Standing: ${classLabel || 'N/A'} | Status: ${resultStatus || 'N/A'}
Courses: ${courseSummary}

Write a short encouraging summary (1-2 sentences) and 4 practical, motivating study tips in ${targetLang} on how to strengthen weaker courses (or boost from Second Class to First Class / maintain excellence). Never be harsh or discouraging. Reference specific course codes from their list where helpful.`;

      const response = await pool.executeWithFailover(async (apiKey) => {
        const ai = createClientForKey(apiKey);
        return ai.models.generateContent({
          model: 'gemini-4-hydrogen',
          contents: prompt,
          config: {
            thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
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

      const rawText = (response.text ?? '').trim();
      const parsed = JSON.parse(rawText || '{}');
      res.json(parsed);
    } catch (err) {
      const errWithMeta = err as Error & { code?: string; status?: number };
      const message = err instanceof Error ? err.message : 'Unexpected server error';
      console.error('Study advisor error:', message);

      if (errWithMeta.code === 'ALL_KEYS_EXHAUSTED' || errWithMeta.status === 429) {
        res.status(429).json({
          error: message,
          code: 'ALL_KEYS_EXHAUSTED',
        });
        return;
      }

      res.status(500).json({
        error: 'Could not generate study tips right now. Please try again shortly.',
      });
    }
  });

  // Vite dev middleware or static production assets
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get('*', (_req: Request, res: Response) => {
        res.sendFile(path.join(distPath, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`ResultLens server running at http://localhost:${PORT}`);
  });
}

startServer();
