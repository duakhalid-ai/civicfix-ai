import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";

export default async function DashboardPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const fullName =
    user.user_metadata?.full_name || user.email?.split("@")[0] || "User";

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
            Create Report
          </Link>
        </nav>

        <section className="mt-14">
          <p className="font-semibold text-emerald-400">Personal dashboard</p>

          <h1 className="mt-3 text-4xl font-bold">
            Welcome, {fullName}
          </h1>

          <p className="mt-3 text-slate-400">
            Manage, track, and share your community issue reports.
          </p>

          <div className="mt-10 grid gap-5 md:grid-cols-4">
            <article className="rounded-xl border border-slate-800 bg-slate-900 p-6">
              <p className="text-sm text-slate-400">Total reports</p>
              <p className="mt-3 text-3xl font-bold">0</p>
            </article>

            <article className="rounded-xl border border-slate-800 bg-slate-900 p-6">
              <p className="text-sm text-slate-400">Open</p>
              <p className="mt-3 text-3xl font-bold">0</p>
            </article>

            <article className="rounded-xl border border-slate-800 bg-slate-900 p-6">
              <p className="text-sm text-slate-400">In progress</p>
              <p className="mt-3 text-3xl font-bold">0</p>
            </article>

            <article className="rounded-xl border border-slate-800 bg-slate-900 p-6">
              <p className="text-sm text-slate-400">Resolved</p>
              <p className="mt-3 text-3xl font-bold">0</p>
            </article>
          </div>

          <section className="mt-10 rounded-2xl border border-dashed border-slate-700 bg-slate-900/60 px-6 py-16 text-center">
            <h2 className="text-2xl font-bold">No reports yet</h2>

            <p className="mx-auto mt-3 max-w-lg text-slate-400">
              Create your first community issue report and let CivicFix AI help
              you turn it into a clear, professional complaint.
            </p>

            <Link
              href="/reports/new"
              className="mt-6 inline-block rounded-lg bg-emerald-500 px-6 py-3 font-semibold text-slate-950"
            >
              Create your first report
            </Link>
          </section>
        </section>
      </div>
    </main>
  );
}