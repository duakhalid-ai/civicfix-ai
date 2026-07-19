import Link from "next/link";
import { createClient } from "@/utils/supabase/server";

export default async function CommunityPage() {
  const supabase = await createClient();

  const { data: reports, error } = await supabase
    .from("reports")
    .select(
      "id, title, category, location, status, ai_urgency, ai_risk_summary, created_at"
    )
    .eq("is_public", true)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Unable to load public reports:", error.message);
  }

  const publicReports = reports ?? [];

  return (
    <main className="min-h-screen bg-slate-950 px-6 py-10 text-white">
      <div className="mx-auto max-w-6xl">
        <nav className="flex items-center justify-between">
          <Link href="/" className="text-2xl font-bold">
            CivicFix <span className="text-emerald-400">AI</span>
          </Link>

          <Link
            href="/reports/new"
            className="rounded-lg bg-emerald-500 px-5 py-3 font-semibold text-slate-950"
          >
            Report an Issue
          </Link>
        </nav>

        <header className="mt-16">
          <p className="font-semibold text-emerald-400">
            Community transparency
          </p>

          <h1 className="mt-3 text-4xl font-bold md:text-5xl">
            Public community reports
          </h1>

          <p className="mt-4 max-w-2xl leading-7 text-slate-400">
            Explore issues shared publicly by residents and see their current
            progress and AI-assessed urgency.
          </p>
        </header>

        {publicReports.length === 0 ? (
          <section className="mt-12 rounded-2xl border border-dashed border-slate-700 bg-slate-900/60 px-6 py-16 text-center">
            <h2 className="text-2xl font-bold">No public reports yet</h2>

            <p className="mx-auto mt-3 max-w-lg text-slate-400">
              Reports only appear here when their creator chooses to share them
              publicly.
            </p>

            <Link
              href="/reports/new"
              className="mt-6 inline-block rounded-lg bg-emerald-500 px-6 py-3 font-semibold text-slate-950"
            >
              Create a report
            </Link>
          </section>
        ) : (
          <section className="mt-12 grid gap-6 md:grid-cols-2">
            {publicReports.map((report) => (
              <Link
                key={report.id}
                href={`/reports/${report.id}`}
                className="rounded-2xl border border-slate-800 bg-slate-900 p-6 transition hover:border-emerald-500"
              >
                <div className="flex flex-wrap gap-2">
                  <span className="rounded-full border border-slate-700 px-3 py-1 text-xs">
                    {report.category}
                  </span>

                  <span className="rounded-full border border-slate-700 px-3 py-1 text-xs capitalize">
                    {report.status.replaceAll("_", " ")}
                  </span>

                  {report.ai_urgency && (
                    <span className="rounded-full border border-amber-700 px-3 py-1 text-xs capitalize text-amber-300">
                      {report.ai_urgency} urgency
                    </span>
                  )}
                </div>

                <h2 className="mt-5 text-2xl font-bold">{report.title}</h2>

                <p className="mt-2 text-sm text-slate-400">
                  {report.location}
                </p>

                {report.ai_risk_summary && (
                  <p className="mt-5 line-clamp-3 leading-7 text-slate-300">
                    {report.ai_risk_summary}
                  </p>
                )}

                <p className="mt-5 text-xs text-slate-500">
                  Created{" "}
                  {new Intl.DateTimeFormat("en", {
                    dateStyle: "medium",
                  }).format(new Date(report.created_at))}
                </p>
              </Link>
            ))}
          </section>
        )}
      </div>
    </main>
  );
}