import assert from "node:assert/strict";
import test from "node:test";
import {
  getGeminiErrorResponse,
  isGeminiApiKeyConfigured,
} from "../../src/lib/ai/geminiErrors.ts";

test("detects missing and configured Gemini API keys without exposing the value", () => {
  assert.equal(isGeminiApiKeyConfigured(undefined), false);
  assert.equal(isGeminiApiKeyConfigured("   "), false);
  assert.equal(isGeminiApiKeyConfigured("present-key"), true);
});

test("maps invalid key, unavailable model, quota, request, and provider errors safely", () => {
  assert.equal(getGeminiErrorResponse({ status: 403 }).status, 503);
  assert.match(getGeminiErrorResponse({ status: 403 }).error, /API key/i);
  assert.equal(getGeminiErrorResponse({ status: 404 }).status, 503);
  assert.match(getGeminiErrorResponse({ status: 404 }).error, /model/i);
  assert.equal(getGeminiErrorResponse({ status: 429 }).status, 429);
  assert.match(getGeminiErrorResponse({ status: 429 }).error, /quota/i);
  assert.equal(getGeminiErrorResponse({ status: 400 }).status, 400);
  assert.equal(getGeminiErrorResponse({ status: 503 }).status, 502);
});
