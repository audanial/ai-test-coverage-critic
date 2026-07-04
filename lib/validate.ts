import type { AnalyzeRequestBody } from "./types";

/**
 * Per-field character limit. Keeps request bodies (and Gemini token usage)
 * bounded; generous enough for a large pasted test suite.
 */
export const MAX_INPUT_CHARS = 50_000;

export type ValidationResult =
  | { ok: true; data: AnalyzeRequestBody }
  | { ok: false; error: string };

function checkField(
  value: unknown,
  label: string,
): { ok: true; value: string } | { ok: false; error: string } {
  if (typeof value !== "string") {
    return { ok: false, error: `${label} is required and must be a string.` };
  }
  const trimmed = value.trim();
  if (trimmed.length === 0) {
    return { ok: false, error: `${label} must not be empty.` };
  }
  if (trimmed.length > MAX_INPUT_CHARS) {
    return {
      ok: false,
      error: `${label} exceeds the ${MAX_INPUT_CHARS.toLocaleString("en-US")} character limit.`,
    };
  }
  return { ok: true, value: trimmed };
}

/** Validates the POST /api/analyze body without throwing. */
export function validateAnalyzeRequest(body: unknown): ValidationResult {
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    return { ok: false, error: "Request body must be a JSON object." };
  }
  const { requirement, testCases } = body as Record<string, unknown>;

  const req = checkField(requirement, "The requirement");
  if (!req.ok) return req;

  const tests = checkField(testCases, "The test cases field");
  if (!tests.ok) return tests;

  return { ok: true, data: { requirement: req.value, testCases: tests.value } };
}
