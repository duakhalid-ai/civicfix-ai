import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";
import StatusUpdater from "./StatusUpdater";

type ReportPageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function ReportPage({ params }: ReportPageProps) {
  const { id } = await params;
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: report, error } = await supabase
    .from("reports")
    .select("*")
    .eq("id", id)
    .single();

  if (error || !report) {
    notFound();
  }

  const { data: actions } = await supabase
    .from("report_actions")
    .select("id, action_text, position")
    .eq("report_id", id)
    .order("position", { ascending: true });

  const { data: history } = await supabase
    .from("status_history")
    .select("id, old_status, new_status, note, changed_at")
    .eq("report_id", id)
    .order("changed_at", { ascending: false });

  const formattedDate = new Intl.DateTimeFormat("en", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(report.created_at));

  return (
    <main className="min-h-screen bg-slate-950 px-6 py-10 text-white">
      <div className="mx-auto max-w-6xl">
        <nav className="flex items-center justify-between">
          <Link href="/dashboard" className="text-2xl font-bold">
            CivicFix <span className="text-emerald-400">AI</span>
          </Link>

          <Link href="/dashboard" className="text-sm text-slate-300">
            Back to dashboard
          </Link>
        </nav>

        <section className="mt-12">
          <div className="flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
            <div>
              <p className="font-semibold text-emerald-400">
                Community issue report
              </p>

              <h1 className="mt-3 text-4xl font-bold">{report.title}</h1>

              <p className="mt-3 text-slate-400">{report.location}</p>
            </div>

            <div className="flex flex-wrap gap-3">
              <span className="rounded-full border border-slate-700 bg-slate-900 px-4 py-2 text-sm capitalize">
                {report.status.replaceAll("_", " ")}
              </span>

              <span className="rounded-full border border-slate-700 bg-slate-900 px-4 py-2 text-sm">
                {report.category}
              </span>

              {report.ai_urgency && (
                <span className="rounded-full border border-amber-700 bg-amber-950/30 px-4 py-2 text-sm font-semibold capitalize text-amber-300">
                  {report.ai_urgency} urgency
                </span>
              )}
            </div>
          </div>

          <div className="mt-10 grid gap-6 lg:grid-cols-3">
            <div className="space-y-6 lg:col-span-2">
              <article className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
                <h2 className="text-xl font-bold">Original description</h2>

                <p className="mt-4 whitespace-pre-wrap leading-8 text-slate-300">
                  {report.description}
                </p>
              </article>

              {report.ai_complaint && (
                <article className="rounded-2xl border border-emerald-900 bg-emerald-950/10 p-6">
                  <p className="text-sm font-semibold uppercase tracking-wider text-emerald-400">
                    CivicFix AI
                  </p>

                  <h2 className="mt-2 text-2xl font-bold">
                    Professional complaint
                  </h2>

                  <p className="mt-5 whitespace-pre-wrap leading-8 text-slate-200">
                    {report.ai_complaint}
                  </p>
                </article>
              )}

              {report.ai_risk_summary && (
                <article className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
                  <h2 className="text-xl font-bold">Community risk</h2>

                  <p className="mt-4 leading-8 text-slate-300">
                    {report.ai_risk_summary}
                  </p>
                </article>
              )}

              {actions && actions.length > 0 && (
                <article className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
                  <h2 className="text-xl font-bold">Suggested next actions</h2>

                  <ol className="mt-5 space-y-4">
                    {actions.map((action, index) => (
                      <li
                        key={action.id}
                        className="flex items-start gap-4 text-slate-300"
                      >
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-500 font-bold text-slate-950">
                          {index + 1}
                        </span>

                        <span className="pt-1 leading-7">
                          {action.action_text}
                        </span>
                      </li>
                    ))}
                  </ol>
                </article>
              )}

              {history && history.length > 0 && (
                <article className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
                  <h2 className="text-xl font-bold">Status history</h2>

                  <div className="mt-5 space-y-4">
                    {history.map((item) => (
                      <div
                        key={item.id}
                        className="rounded-xl border border-slate-800 bg-slate-950 p-4"
                      >
                        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                          <p className="font-semibold capitalize text-emerald-400">
                            {item.new_status.replaceAll("_", " ")}
                          </p>

                          <p className="text-xs text-slate-500">
                            {new Intl.DateTimeFormat("en", {
                              dateStyle: "medium",
                              timeStyle: "short",
                            }).format(new Date(item.changed_at))}
                          </p>
                        </div>

                        {item.note && (
                          <p className="mt-3 text-sm leading-6 text-slate-300">
                            {item.note}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                </article>
              )}
            </div>

            <aside className="space-y-6">
              <article className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
                <h2 className="font-bold">Report details</h2>

                <dl className="mt-5 space-y-4 text-sm">
                  <div>
                    <dt className="text-slate-500">Duration</dt>
                    <dd className="mt-1 text-slate-200">
                      {report.duration || "Not provided"}
                    </dd>
                  </div>

                  <div>
                    <dt className="text-slate-500">Visibility</dt>
                    <dd className="mt-1 text-slate-200">
                      {report.is_public ? "Public" : "Private"}
                    </dd>
                  </div>

                  <div>
                    <dt className="text-slate-500">Created</dt>
                    <dd className="mt-1 text-slate-200">{formattedDate}</dd>
                  </div>
                </dl>
              </article>

              {report.ai_recipient && (
                <article className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
                  <h2 className="font-bold">Recommended recipient</h2>

                  <p className="mt-3 text-sm leading-7 text-slate-300">
                    {report.ai_recipient}
                  </p>
                </article>
              )}

              {report.ai_safety_advice && (
                <article className="rounded-2xl border border-amber-900 bg-amber-950/20 p-6">
                  <h2 className="font-bold text-amber-300">
                    Immediate safety advice
                  </h2>

                  <p className="mt-3 text-sm leading-7 text-slate-300">
                    {report.ai_safety_advice}
                  </p>
                </article>
              )}

              <StatusUpdater
                reportId={report.id}
                currentStatus={report.status}
              />
            </aside>
          </div>
        </section>
      </div>
    </main>
  );
}