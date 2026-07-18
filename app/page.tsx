export default function Home() {
  return (
    <main className="min-h-screen bg-slate-950 text-white">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-6 py-6">
        <h1 className="text-2xl font-bold">
          CivicFix <span className="text-emerald-400">AI</span>
        </h1>

        <button className="rounded-lg bg-emerald-500 px-5 py-2.5 font-semibold text-slate-950">
          Report an Issue
        </button>
      </nav>

      <section className="mx-auto flex min-h-[75vh] max-w-7xl items-center px-6">
        <div className="max-w-3xl">
          <p className="mb-4 font-semibold text-emerald-400">
            AI-powered community reporting
          </p>

          <h2 className="text-5xl font-bold leading-tight md:text-7xl">
            Turn local problems into reports that get taken seriously.
          </h2>

          <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-300">
            Describe a community issue in your own words. CivicFix AI creates a
            professional complaint, assesses its urgency, and helps you track
            the issue until it is resolved.
          </p>

          <div className="mt-8 flex gap-4">
            <button className="rounded-lg bg-emerald-500 px-6 py-3 font-semibold text-slate-950">
              Report an Issue
            </button>

            <button className="rounded-lg border border-slate-600 px-6 py-3 font-semibold">
              View Community Reports
            </button>
          </div>
        </div>
      </section>
    </main>
  );
}