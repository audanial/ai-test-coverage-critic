import { describe, expect, it } from "vitest";
import { MAX_INPUT_CHARS, validateAnalyzeRequest } from "./validate";

const valid = {
  requirement: "Users can transfer up to $10,000 per day.",
  testCases: "TC1: Transfer $500 succeeds.",
};

describe("validateAnalyzeRequest", () => {
  it("accepts a well-formed body and trims whitespace", () => {
    const result = validateAnalyzeRequest({
      requirement: `  ${valid.requirement}  `,
      testCases: `\n${valid.testCases}\n`,
    });
    expect(result).toEqual({
      ok: true,
      data: { requirement: valid.requirement, testCases: valid.testCases },
    });
  });

  it.each([null, undefined, "string", 42, []])(
    "rejects non-object body: %p",
    (body) => {
      const result = validateAnalyzeRequest(body);
      expect(result.ok).toBe(false);
    },
  );

  it("rejects a missing requirement", () => {
    const result = validateAnalyzeRequest({ testCases: valid.testCases });
    expect(result).toMatchObject({ ok: false });
    if (!result.ok) expect(result.error).toMatch(/requirement/i);
  });

  it("rejects a missing testCases field", () => {
    const result = validateAnalyzeRequest({ requirement: valid.requirement });
    expect(result).toMatchObject({ ok: false });
    if (!result.ok) expect(result.error).toMatch(/test cases/i);
  });

  it("rejects non-string fields", () => {
    const result = validateAnalyzeRequest({
      requirement: 123,
      testCases: valid.testCases,
    });
    expect(result.ok).toBe(false);
  });

  it("rejects whitespace-only input", () => {
    const result = validateAnalyzeRequest({
      requirement: "   \n\t ",
      testCases: valid.testCases,
    });
    expect(result.ok).toBe(false);
  });

  it("accepts input exactly at the length limit", () => {
    const result = validateAnalyzeRequest({
      requirement: "r".repeat(MAX_INPUT_CHARS),
      testCases: valid.testCases,
    });
    expect(result.ok).toBe(true);
  });

  it("rejects input one character over the length limit", () => {
    const result = validateAnalyzeRequest({
      requirement: valid.requirement,
      testCases: "t".repeat(MAX_INPUT_CHARS + 1),
    });
    expect(result).toMatchObject({ ok: false });
    if (!result.ok) expect(result.error).toMatch(/test cases/i);
  });
});
