"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import type { GapAnalysisResult } from "@/lib/types";
import { MAX_INPUT_CHARS } from "@/lib/validate";
import ResultsView from "./ResultsView";

const PLACEHOLDER_REQUIREMENT = `e.g. Users can transfer between $1 and $10,000 per day to a linked account. Transfers above $2,500 require OTP confirmation. Failed OTP three times locks transfers for 24 hours.`;

const PLACEHOLDER_TESTS = `e.g.
TC1: Transfer $100 to linked account succeeds.
TC2: Transfer $3,000 prompts for OTP; correct OTP completes transfer.
TC3: Transfer with insufficient balance shows error.`;

export default function Analyzer() {
  const [requirement, setRequirement] = useState("");
  const [testCases, setTestCases] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<GapAnalysisResult | null>(null);

  const canSubmit =
    !loading && requirement.trim().length > 0 && testCases.trim().length > 0;

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!canSubmit) return;

    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ requirement, testCases }),
      });
      const data: unknown = await res.json();
      if (!res.ok) {
        const message =
          typeof data === "object" &&
          data !== null &&
          "error" in data &&
          typeof (data as { error: unknown }).error === "string"
            ? (data as { error: string }).error
            : `Request failed with status ${res.status}.`;
        throw new Error(message);
      }
      setResult(data as GapAnalysisResult);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong. Try again.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-8">
      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label
            htmlFor="requirement"
            className="block text-sm font-medium text-zinc-900 dark:text-zinc-100"
          >
            Requirement or user story
          </label>
          <textarea
            id="requirement"
            value={requirement}
            onChange={(e) => setRequirement(e.target.value)}
            placeholder={PLACEHOLDER_REQUIREMENT}
            maxLength={MAX_INPUT_CHARS}
            rows={5}
            required
            className="mt-1.5 block w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 placeholder-zinc-400 shadow-sm focus:border-zinc-500 focus:outline-none focus:ring-1 focus:ring-zinc-500 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:placeholder-zinc-600"
          />
        </div>

        <div>
          <label
            htmlFor="testCases"
            className="block text-sm font-medium text-zinc-900 dark:text-zinc-100"
          >
            Existing test cases
          </label>
          <textarea
            id="testCases"
            value={testCases}
            onChange={(e) => setTestCases(e.target.value)}
            placeholder={PLACEHOLDER_TESTS}
            maxLength={MAX_INPUT_CHARS}
            rows={8}
            required
            className="mt-1.5 block w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 font-mono text-sm text-zinc-900 placeholder-zinc-400 shadow-sm focus:border-zinc-500 focus:outline-none focus:ring-1 focus:ring-zinc-500 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:placeholder-zinc-600"
          />
        </div>

        <button
          type="submit"
          disabled={!canSubmit}
          className="inline-flex items-center gap-2 rounded-lg bg-zinc-900 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-zinc-700 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
        >
          {loading && (
            <span
              aria-hidden
              className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent"
            />
          )}
          {loading ? "Analyzing…" : "Find coverage gaps"}
        </button>
      </form>

      {error && (
        <p
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-900 dark:bg-red-950 dark:text-red-300"
        >
          {error}
        </p>
      )}

      {loading && (
        <p
          role="status"
          className="text-sm text-zinc-500 dark:text-zinc-400"
        >
          Reviewing your suite with equivalence partitioning, boundary
          analysis, and edge-case checks — this usually takes 10–30 seconds.
        </p>
      )}

      {result && <ResultsView result={result} />}
    </div>
  );
}
