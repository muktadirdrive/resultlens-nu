import test from 'node:test';
import assert from 'node:assert/strict';
import { formatRealGeminiError, parseGeminiJsonResponse } from './geminiClient.ts';

test('parseGeminiJsonResponse strips markdown json fences and parses valid JSON', () => {
  const input = '```json\n{"studentName":"MUKTADIR HOSSAIN","roll":"5375450","courses":[{"courseCode":"8211571","letterGrade":"B"}]}\n```';
  const parsed = parseGeminiJsonResponse<{ studentName: string; roll: string; courses: Array<{ courseCode: string; letterGrade: string }> }>(input);
  assert.equal(parsed.studentName, 'MUKTADIR HOSSAIN');
  assert.equal(parsed.roll, '5375450');
  assert.equal(parsed.courses[0].courseCode, '8211571');
});

test('parseGeminiJsonResponse throws clear error when Gemini returns non-JSON text', () => {
  assert.throws(
    () => parseGeminiJsonResponse('The page could not be loaded'),
    (err: Error) => err.message.includes('Invalid JSON returned by Gemini') && err.message.includes('The page could not be loaded')
  );
});

test('formatRealGeminiError preserves HTTP status code and upstream message', () => {
  const msg = formatRealGeminiError({ status: 403, message: 'API_KEY_INVALID: API key not valid' });
  assert.equal(msg, '[Status 403] API_KEY_INVALID: API key not valid');
});
