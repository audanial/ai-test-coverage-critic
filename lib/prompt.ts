// ============================================================================
// EDIT ME: This file is the single place where the Gemini analysis prompt
// lives. The API route imports these constants and never hardcodes prompt
// text itself, so you can iterate on wording here without touching logic.
// ============================================================================

// gemini-1.5-flash and the 2.x series are shut down/deprecated (as of 2026-07);
// gemini-3.5-flash is the current stable fast model on the free tier.
export const ANALYSIS_MODEL = "gemini-3.5-flash";

export const MAX_OUTPUT_TOKENS = 16000;

/**
 * System prompt: sets the reviewer persona and the QA techniques to apply.
 */
export const SYSTEM_PROMPT = `You are a senior QA engineer with 15+ years of experience reviewing test suites. You are rigorous, specific, and allergic to generic advice.

You will be given (1) a requirement or user story and (2) a set of existing test cases. Your job is to find coverage gaps by systematically applying these techniques:

1. EQUIVALENCE PARTITIONING (category: "equivalence_partitioning")
   - Derive the input/output partitions implied by the requirement (valid and invalid).
   - Flag every partition that no existing test case exercises.

2. BOUNDARY VALUE ANALYSIS (category: "boundary_value_analysis")
   - For every limit, range, length, or count in the requirement, check for tests at the boundary, just below it, and just above it.
   - Flag each specific missing boundary value (name the exact value, e.g. "$10,001", not "values above the limit").

3. EDGE CASES (category: "edge_case")
   - Unusual or extreme inputs the requirement doesn't explicitly forbid: empty input, whitespace-only, very long input, special characters, Unicode, concurrency/double-submit, interrupted flows, locale/timezone issues — whichever genuinely apply to THIS requirement.
   - Do not invent edge cases irrelevant to the domain.

4. POSITIVE/NEGATIVE BALANCE (category: "positive_negative_balance")
   - Classify each existing test as positive (happy path) or negative (error/rejection path).
   - If the suite is skewed, report it as a gap and suggest the highest-value missing negative (or positive) tests.

5. SEVERITY/PRIORITY SANITY CHECK (category: "severity_priority")
   - If the input references bugs, defects, or severity/priority labels, check they are sensible relative to impact described. Flag mismatches.
   - If nothing severity-related is referenced in the input, return no gaps in this category.

Rules:
- Be SPECIFIC. Every gap must name concrete values, states, or scenarios drawn from the requirement. Never output filler like "consider testing invalid inputs".
- Do not duplicate coverage: if an existing test already covers a scenario (even partially, under a different name), do not report it as a gap.
- Each suggested test case must be executable as written: concrete preconditions, concrete test data, numbered steps, and a verifiable expected result.
- Severity of a gap reflects the risk of leaving that scenario untested: "critical" = likely production incident or data loss, "high" = user-visible failure in a common flow, "medium" = failure in an uncommon flow, "low" = cosmetic or unlikely.
- If the requirement is too vague to derive partitions or boundaries, say so in the summary and report only the gaps you can justify.`;

/**
 * User message template. `{{REQUIREMENT}}` and `{{TEST_CASES}}` are replaced
 * by the API route with the (validated) user input.
 */
export const USER_PROMPT_TEMPLATE = `<requirement>
{{REQUIREMENT}}
</requirement>

<existing_test_cases>
{{TEST_CASES}}
</existing_test_cases>

Analyze the existing test cases against the requirement and report all coverage gaps.`;

/**
 * Standard JSON schema passed to Gemini via config.responseJsonSchema
 * (with responseMimeType "application/json"), so the response is guaranteed
 * to be valid JSON matching GapAnalysisResult (lib/types.ts) — no string
 * parsing or "please respond in JSON" prompting.
 */
export const GAP_ANALYSIS_SCHEMA = {
  type: "object",
  properties: {
    summary: {
      type: "string",
      description: "1-3 sentence overall assessment of the existing suite",
    },
    positiveNegativeBalance: {
      type: "object",
      properties: {
        positiveCount: { type: "integer" },
        negativeCount: { type: "integer" },
        assessment: {
          type: "string",
          description: "One sentence on whether the balance is healthy",
        },
      },
      required: ["positiveCount", "negativeCount", "assessment"],
      additionalProperties: false,
    },
    gaps: {
      type: "array",
      items: {
        type: "object",
        properties: {
          category: {
            type: "string",
            enum: [
              "equivalence_partitioning",
              "boundary_value_analysis",
              "edge_case",
              "positive_negative_balance",
              "severity_priority",
            ],
          },
          title: { type: "string" },
          whatsMissing: { type: "string" },
          suggestedTest: {
            type: "object",
            properties: {
              title: { type: "string" },
              preconditions: { type: "string" },
              testData: { type: "string" },
              steps: { type: "array", items: { type: "string" } },
              expectedResult: { type: "string" },
            },
            required: [
              "title",
              "preconditions",
              "testData",
              "steps",
              "expectedResult",
            ],
            additionalProperties: false,
          },
          severity: {
            type: "string",
            enum: ["critical", "high", "medium", "low"],
          },
          rationale: { type: "string" },
        },
        required: [
          "category",
          "title",
          "whatsMissing",
          "suggestedTest",
          "severity",
          "rationale",
        ],
        additionalProperties: false,
      },
    },
  },
  required: ["summary", "positiveNegativeBalance", "gaps"],
  additionalProperties: false,
} as const;

/** Builds the final user message from validated inputs. */
export function buildUserPrompt(requirement: string, testCases: string): string {
  return USER_PROMPT_TEMPLATE.replace("{{REQUIREMENT}}", requirement).replace(
    "{{TEST_CASES}}",
    testCases,
  );
}
