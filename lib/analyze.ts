import { GoogleGenAI } from "@google/genai";
import {
  ANALYSIS_MODEL,
  MAX_OUTPUT_TOKENS,
  SYSTEM_PROMPT,
  GAP_ANALYSIS_SCHEMA,
  buildUserPrompt,
} from "./prompt";
import type { GapAnalysisResult } from "./types";

/**
 * Calls Gemini to analyze test coverage. Kept separate from the API route
 * so route-level validation and response shaping can be tested without
 * touching Next.js internals.
 */
export async function analyzeCoverage(
  requirement: string,
  testCases: string,
): Promise<GapAnalysisResult> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY environment variable is not set");
  }

  const ai = new GoogleGenAI({ apiKey });

  const response = await ai.models.generateContent({
    model: ANALYSIS_MODEL,
    contents: buildUserPrompt(requirement, testCases),
    config: {
      systemInstruction: SYSTEM_PROMPT,
      maxOutputTokens: MAX_OUTPUT_TOKENS,
      responseMimeType: "application/json",
      // Standard JSON Schema; the API constrains decoding to it, so the
      // response text is guaranteed to parse and match GapAnalysisResult.
      responseJsonSchema: GAP_ANALYSIS_SCHEMA,
    },
  });

  const text = response.text;
  if (!text) {
    throw new Error("Gemini returned an empty response");
  }

  return JSON.parse(text) as GapAnalysisResult;
}
