import Link from "next/link";

export default function HomePage() {
  return (
    <main className="min-h-screen bg-slate-950 px-6 py-8 text-white">
      <div className="mx-auto max-w-6xl">
        <nav className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <Link href="/" className="text-2xl font-bold">
            CivicFix <span className="text-emerald-400">AI</span>
          </Link>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/community"
              className="rounded-lg border border-slate-700 px-4 py-3 text-sm font-semibold text-slate-200 transition hover:border-emerald-500 hover:text-white"
            >
              Community Reports
            </Link>

            <Link
              href="/login"
              className="rounded-lg border border-slate-700 px-4 py-3 text-sm font-semibold text-white transition hover:border-emerald-500"
            >
              Log In
            </Link>

            <Link
              href="/register"
              className="rounded-lg bg-emerald-500 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400"
            >
              Create Account
            </Link>
          </div>
        </nav>

        <section className="flex min-h-[calc(100vh-120px)] items-center py-16">
          <div className="max-w-4xl">
            <p className="font-semibold text-emerald-400">
              AI-powered community reporting
            </p>

            <h1 className="mt-6 max-w-4xl text-5xl font-bold leading-tight sm:text-6xl lg:text-7xl">
              Turn local problems into reports that get taken seriously.
            </h1>

            <p className="mt-7 max-w-2xl text-lg leading-8 text-slate-300">
              Describe a community issue in your own words. CivicFix AI creates
              a professional complaint, assesses its urgency, recommends the
              appropriate authority, and helps you track progress until the
              issue is resolved.
            </p>

            <div className="mt-9 flex flex-col gap-4 sm:flex-row">
              <Link
                href="/register"
                className="rounded-lg bg-emerald-500 px-7 py-4 text-center font-semibold text-slate-950 transition hover:bg-emerald-400"
              >
                Create Account &amp; Report an Issue
              </Link>

              <Link
                href="/community"
                className="rounded-lg border border-slate-700 px-7 py-4 text-center font-semibold text-white transition hover:border-emerald-500"
              >
                View Community Reports
              </Link>
            </div>

            <p className="mt-5 text-sm text-slate-400">
              Already have an account?{" "}
              <Link
                href="/login"
                className="font-semibold text-emerald-400 hover:text-emerald-300"
              >
                Log in to your dashboard
              </Link>
            </p>

            <div className="mt-14 grid gap-5 sm:grid-cols-3">
              <article className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
                <p className="text-sm font-semibold text-emerald-400">
                  Step 1
                </p>

                <h2 className="mt-2 text-xl font-bold">
                  Describe the problem
                </h2>

                <p className="mt-3 text-sm leading-6 text-slate-400">
                  Enter the issue title, location, category, duration, and a
                  short description.
                </p>
              </article>

              <article className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
                <p className="text-sm font-semibold text-emerald-400">
                  Step 2
                </p>

                <h2 className="mt-2 text-xl font-bold">
                  Analyse it with AI
                </h2>

                <p className="mt-3 text-sm leading-6 text-slate-400">
                  Gemini AI improves the complaint and provides urgency, risk,
                  recipient, safety advice, and next actions.
                </p>
              </article>

              <article className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
                <p className="text-sm font-semibold text-emerald-400">
                  Step 3
                </p>

                <h2 className="mt-2 text-xl font-bold">
                  Save and track progress
                </h2>

                <p className="mt-3 text-sm leading-6 text-slate-400">
                  Store the report, update its status, review its history, and
                  optionally share it publicly.
                </p>
              </article>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}