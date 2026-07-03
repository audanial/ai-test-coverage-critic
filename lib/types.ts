// Shared types for the gap analysis feature.
// These mirror GAP_ANALYSIS_SCHEMA in lib/prompt.ts — keep the two in sync.

export type GapCategory =
  | "equivalence_partitioning"
  | "boundary_value_analysis"
  | "edge_case"
  | "positive_negative_balance"
  | "severity_priority";

export type GapSeverity = "critical" | "high" | "medium" | "low";

export interface SuggestedTestCase {
  title: string;
  preconditions: string;
  testData: string;
  steps: string[];
  expectedResult: string;
}

export interface CoverageGap {
  category: GapCategory;
  /** Short label for the gap, e.g. "Upper boundary of transfer limit untested" */
  title: string;
  /** Specific description of what is missing — never generic advice */
  whatsMissing: string;
  suggestedTest: SuggestedTestCase;
  /** How risky it is to leave this scenario untested */
  severity: GapSeverity;
  /** Why this gap matters / what could break */
  rationale: string;
}

export interface GapAnalysisResult {
  /** 1–3 sentence overall assessment of the existing suite */
  summary: string;
  /** Counts of positive vs negative tests detected in the input suite */
  positiveNegativeBalance: {
    positiveCount: number;
    negativeCount: number;
    assessment: string;
  };
  gaps: CoverageGap[];
}

export interface AnalyzeRequestBody {
  requirement: string;
  testCases: string;
}
