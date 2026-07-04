import type {
  CoverageGap,
  GapAnalysisResult,
  GapCategory,
  GapSeverity,
} from "@/lib/types";

const CATEGORY_LABELS: Record<GapCategory, string> = {
  equivalence_partitioning: "Equivalence partitioning",
  boundary_value_analysis: "Boundary value analysis",
  edge_case: "Edge case",
  positive_negative_balance: "Positive/negative balance",
  severity_priority: "Severity/priority",
};

const SEVERITY_ORDER: Record<GapSeverity, number> = {
  critical: 0,
  high: 1,
  medium: 2,
  low: 3,
};

const SEVERITY_STYLES: Record<GapSeverity, string> = {
  critical:
    "bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300 border-red-200 dark:border-red-900",
  high: "bg-orange-100 text-orange-800 dark:bg-orange-950 dark:text-orange-300 border-orange-200 dark:border-orange-900",
  medium:
    "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300 border-amber-200 dark:border-amber-900",
  low: "bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300 border-zinc-200 dark:border-zinc-700",
};

function SeverityBadge({ severity }: { severity: GapSeverity }) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold uppercase tracking-wide ${SEVERITY_STYLES[severity]}`}
    >
      {severity}
    </span>
  );
}

function GapCard({ gap, index }: { gap: CoverageGap; index: number }) {
  const test = gap.suggestedTest;
  return (
    <article className="rounded-xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
      <header className="flex flex-wrap items-center gap-2">
        <SeverityBadge severity={gap.severity} />
        <span className="rounded-full bg-zinc-100 px-2.5 py-0.5 text-xs font-medium text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400">
          {CATEGORY_LABELS[gap.category]}
        </span>
      </header>
      <h3 className="mt-3 text-base font-semibold text-zinc-900 dark:text-zinc-100">
        {index + 1}. {gap.title}
      </h3>
      <dl className="mt-3 space-y-3 text-sm">
        <div>
          <dt className="font-medium text-zinc-500 dark:text-zinc-400">
            What&apos;s missing
          </dt>
          <dd className="mt-0.5 text-zinc-800 dark:text-zinc-200">
            {gap.whatsMissing}
          </dd>
        </div>
        <div>
          <dt className="font-medium text-zinc-500 dark:text-zinc-400">
            Why it matters
          </dt>
          <dd className="mt-0.5 text-zinc-800 dark:text-zinc-200">
            {gap.rationale}
          </dd>
        </div>
      </dl>
      <details className="group mt-4 rounded-lg border border-zinc-200 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-950">
        <summary className="cursor-pointer select-none px-4 py-2.5 text-sm font-medium text-zinc-700 group-open:border-b group-open:border-zinc-200 dark:text-zinc-300 dark:group-open:border-zinc-800">
          Suggested test: {test.title}
        </summary>
        <div className="space-y-3 px-4 py-3 text-sm text-zinc-800 dark:text-zinc-200">
          <p>
            <span className="font-medium text-zinc-500 dark:text-zinc-400">
              Preconditions:{" "}
            </span>
            {test.preconditions}
          </p>
          <p>
            <span className="font-medium text-zinc-500 dark:text-zinc-400">
              Test data:{" "}
            </span>
            {test.testData}
          </p>
          <div>
            <p className="font-medium text-zinc-500 dark:text-zinc-400">
              Steps:
            </p>
            <ol className="mt-1 list-decimal space-y-1 pl-5">
              {test.steps.map((step, i) => (
                <li key={i}>{step}</li>
              ))}
            </ol>
          </div>
          <p>
            <span className="font-medium text-zinc-500 dark:text-zinc-400">
              Expected result:{" "}
            </span>
            {test.expectedResult}
          </p>
        </div>
      </details>
    </article>
  );
}

export default function ResultsView({ result }: { result: GapAnalysisResult }) {
  const { positiveCount, negativeCount, assessment } =
    result.positiveNegativeBalance;
  const sortedGaps = [...result.gaps].sort(
    (a, b) => SEVERITY_ORDER[a.severity] - SEVERITY_ORDER[b.severity],
  );

  return (
    <section className="space-y-6" aria-label="Analysis results">
      <div className="rounded-xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
          Summary
        </h2>
        <p className="mt-2 text-zinc-800 dark:text-zinc-200">{result.summary}</p>
        <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-zinc-100 pt-4 text-sm dark:border-zinc-800">
          <p className="text-zinc-800 dark:text-zinc-200">
            <span className="text-2xl font-semibold text-emerald-600 dark:text-emerald-400">
              {positiveCount}
            </span>{" "}
            positive
          </p>
          <p className="text-zinc-800 dark:text-zinc-200">
            <span className="text-2xl font-semibold text-rose-600 dark:text-rose-400">
              {negativeCount}
            </span>{" "}
            negative
          </p>
          <p className="text-zinc-600 dark:text-zinc-400">{assessment}</p>
        </div>
      </div>

      <div>
        <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">
          Coverage gaps{" "}
          <span className="text-zinc-400 dark:text-zinc-500">
            ({sortedGaps.length})
          </span>
        </h2>
        {sortedGaps.length === 0 ? (
          <p className="mt-3 rounded-xl border border-emerald-200 bg-emerald-50 p-5 text-sm text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950 dark:text-emerald-300">
            No coverage gaps found — the existing suite covers the requirement
            well.
          </p>
        ) : (
          <div className="mt-3 space-y-4">
            {sortedGaps.map((gap, i) => (
              <GapCard key={`${gap.category}-${gap.title}`} gap={gap} index={i} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
