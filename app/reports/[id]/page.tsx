import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";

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

  const formattedDate = new Intl.DateTimeFormat("en", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(report.created_at));

  return (
    <main className="min-h-screen bg-slate-950 px-6 py-10 text-white">
      <div className="mx-auto max-w-5xl">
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

            <div className="flex gap-3">
              <span className="rounded-full border border-slate-700 bg-slate-900 px-4 py-2 text-sm capitalize">
                {report.status.replaceAll("_", " ")}
              </span>

              <span className="rounded-full border border-slate-700 bg-slate-900 px-4 py-2 text-sm">
                {report.category}
              </span>
            </div>
          </div>

          <div className="mt-10 grid gap-6 lg:grid-cols-3">
            <article className="rounded-2xl border border-slate-800 bg-slate-900 p-6 lg:col-span-2">
              <h2 className="text-xl font-bold">Original description</h2>

              <p className="mt-4 whitespace-pre-wrap leading-8 text-slate-300">
                {report.description}
              </p>
            </article>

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

              <article className="rounded-2xl border border-emerald-900 bg-emerald-950/20 p-6">
                <h2 className="font-bold text-emerald-400">
                  AI analysis pending
                </h2>

                <p className="mt-3 text-sm leading-6 text-slate-300">
                  In the next step, CivicFix AI will rewrite this complaint,
                  assess urgency, explain risks, and recommend actions.
                </p>
              </article>
            </aside>
          </div>
        </section>
      </div>
    </main>
  );
}