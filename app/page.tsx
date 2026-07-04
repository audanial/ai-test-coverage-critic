import Analyzer from "./components/Analyzer";

export default function Home() {
  return (
    <div className="flex flex-1 flex-col bg-zinc-50 font-sans dark:bg-black">
      <main className="mx-auto w-full max-w-3xl flex-1 px-6 py-12">
        <header className="mb-8">
          <h1 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
            AI Test Coverage Critic
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-zinc-600 dark:text-zinc-400">
            Paste a requirement and your existing test cases. A senior-QA
            prompt applies equivalence partitioning, boundary value analysis,
            and edge-case heuristics to find what your suite is missing — with
            ready-to-run suggested tests for each gap.
          </p>
        </header>
        <Analyzer />
      </main>
    </div>
  );
}
