import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";
import LogoutButton from "./LogoutButton";

export default async function DashboardPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: reports, error } = await supabase
    .from("reports")
    .select("id, title, category, location, status, ai_urgency, created_at")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Unable to load reports:", error.message);
  }

  const safeReports = reports ?? [];

  const totalReports = safeReports.length;

  const openReports = safeReports.filter(
    (report) =>
      !["in_progress", "resolved", "closed"].includes(report.status)
  ).length;

  const inProgressReports = safeReports.filter(
    (report) => report.status === "in_progress"
  ).length;

  const resolvedReports = safeReports.filter(
    (report) => report.status === "resolved"
  ).length;

  const fullName =
    user.user_metadata?.full_name || user.email?.split("@")[0] || "User";

  return (
    <main className="min-h-screen bg-slate-950 px-6 py-10 text-white">
      <div className="mx-auto max-w-6xl">
        <nav className="flex items-center justify-between gap-4">
          <Link href="/" className="text-2xl font-bold">
            CivicFix <span className="text-emerald-400">AI</span>
          </Link>

          <div className="flex items-center gap-3">
            <LogoutButton />

            <Link
              href="/reports/new"
              className="rounded-lg bg-emerald-500 px-5 py-3 font-semibold text-slate-950"
            >
              Create Report
            </Link>
          </div>
        </nav>

        <section className="mt-14">
          <p className="font-semibold text-emerald-400">
            Personal dashboard
          </p>

          <h1 className="mt-3 text-4xl font-bold">
            Welcome, {fullName}
          </h1>

          <p className="mt-3 text-slate-400">
            Manage, track, and share your community issue reports.
          </p>

          <div className="mt-10 grid gap-5 md:grid-cols-4">
            <article className="rounded-xl border border-slate-800 bg-slate-900 p-6">
              <p className="text-sm text-slate-400">Total reports</p>
              <p className="mt-3 text-3xl font-bold">{totalReports}</p>
            </article>

            <article className="rounded-xl border border-slate-800 bg-slate-900 p-6">
              <p className="text-sm text-slate-400">Open</p>
              <p className="mt-3 text-3xl font-bold">{openReports}</p>
            </article>

            <article className="rounded-xl border border-slate-800 bg-slate-900 p-6">
              <p className="text-sm text-slate-400">In progress</p>
              <p className="mt-3 text-3xl font-bold">
                {inProgressReports}
              </p>
            </article>

            <article className="rounded-xl border border-slate-800 bg-slate-900 p-6">
              <p className="text-sm text-slate-400">Resolved</p>
              <p className="mt-3 text-3xl font-bold">
                {resolvedReports}
              </p>
            </article>
          </div>

          {safeReports.length === 0 ? (
            <section className="mt-10 rounded-2xl border border-dashed border-slate-700 bg-slate-900/60 px-6 py-16 text-center">
              <h2 className="text-2xl font-bold">No reports yet</h2>

              <p className="mx-auto mt-3 max-w-lg text-slate-400">
                Create your first community issue report and let CivicFix AI
                help you turn it into a clear, professional complaint.
              </p>

              <Link
                href="/reports/new"
                className="mt-6 inline-block rounded-lg bg-emerald-500 px-6 py-3 font-semibold text-slate-950"
              >
                Create your first report
              </Link>
            </section>
          ) : (
            <section className="mt-10">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold">Recent reports</h2>

                <p className="text-sm text-slate-400">
                  {totalReports} total
                </p>
              </div>

              <div className="mt-5 grid gap-5">
                {safeReports.map((report) => (
                  <Link
                    key={report.id}
                    href={`/reports/${report.id}`}
                    className="rounded-xl border border-slate-800 bg-slate-900 p-6 transition hover:border-emerald-500"
                  >
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                      <div>
                        <h3 className="text-xl font-bold">{report.title}</h3>

                        <p className="mt-2 text-sm text-slate-400">
                          {report.location}
                        </p>
                      </div>

                      <div className="flex flex-wrap gap-2">
                        <span className="rounded-full border border-slate-700 px-3 py-1 text-xs">
                          {report.category}
                        </span>

                        <span className="rounded-full border border-slate-700 px-3 py-1 text-xs capitalize">
                          {report.status.replaceAll("_", " ")}
                        </span>

                        {report.ai_urgency && (
                          <span className="rounded-full border border-amber-700 px-3 py-1 text-xs capitalize text-amber-300">
                            {report.ai_urgency}
                          </span>
                        )}
                      </div>
                    </div>

                    <p className="mt-4 text-xs text-slate-500">
                      Created{" "}
                      {new Intl.DateTimeFormat("en", {
                        dateStyle: "medium",
                      }).format(new Date(report.created_at))}
                    </p>
                  </Link>
                ))}
              </div>
            </section>
          )}
        </section>
      </div>
    </main>
  );
}