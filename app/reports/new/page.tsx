"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/utils/supabase/client";

const categories = [
  "Roads",
  "Streetlights",
  "Waste",
  "Water",
  "Drainage",
  "Safety",
  "Public Property",
  "Noise",
  "Accessibility",
  "Other",
];

const durations = [
  "Today",
  "2–3 days",
  "Around one week",
  "More than one week",
  "More than one month",
  "Unknown",
];

export default function NewReportPage() {
  const router = useRouter();
  const supabase = createClient();

  const [title, setTitle] = useState("");
  const [category, setCategory] = useState(categories[0]);
  const [location, setLocation] = useState("");
  const [description, setDescription] = useState("");
  const [duration, setDuration] = useState(durations[0]);
  const [isPublic, setIsPublic] = useState(false);
  const [message, setMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    setIsLoading(true);

    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user) {
      setMessage("You must be logged in to create a report.");
      setIsLoading(false);
      return;
    }

    const { data, error } = await supabase
      .from("reports")
      .insert({
        user_id: user.id,
        title,
        category,
        location,
        description,
        duration,
        is_public: isPublic,
      })
      .select("id")
      .single();

    if (error) {
      setMessage(error.message);
      setIsLoading(false);
      return;
    }

    router.push(`/reports/${data.id}`);
    router.refresh();
  }

  return (
    <main className="min-h-screen bg-slate-950 px-6 py-10 text-white">
      <div className="mx-auto max-w-3xl">
        <nav className="flex items-center justify-between">
          <Link href="/dashboard" className="text-2xl font-bold">
            CivicFix <span className="text-emerald-400">AI</span>
          </Link>

          <Link href="/dashboard" className="text-sm text-slate-300">
            Back to dashboard
          </Link>
        </nav>

        <section className="mt-12 rounded-2xl border border-slate-800 bg-slate-900 p-8">
          <p className="font-semibold text-emerald-400">New community report</p>

          <h1 className="mt-3 text-4xl font-bold">Report an issue</h1>

          <p className="mt-3 text-slate-400">
            Describe the problem clearly. You will add AI analysis in the next
            step.
          </p>

          <form onSubmit={handleSubmit} className="mt-8 space-y-6">
            <div>
              <label htmlFor="title" className="mb-2 block font-medium">
                Report title
              </label>

              <input
                id="title"
                type="text"
                required
                minLength={5}
                maxLength={120}
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 outline-none focus:border-emerald-400"
                placeholder="Broken streetlight near university gate"
              />
            </div>

            <div>
              <label htmlFor="category" className="mb-2 block font-medium">
                Category
              </label>

              <select
                id="category"
                value={category}
                onChange={(event) => setCategory(event.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 outline-none focus:border-emerald-400"
              >
                {categories.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="location" className="mb-2 block font-medium">
                Location
              </label>

              <input
                id="location"
                type="text"
                required
                minLength={3}
                maxLength={160}
                value={location}
                onChange={(event) => setLocation(event.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 outline-none focus:border-emerald-400"
                placeholder="Main Gate, ABC University"
              />
            </div>

            <div>
              <label htmlFor="description" className="mb-2 block font-medium">
                Description
              </label>

              <textarea
                id="description"
                required
                minLength={20}
                maxLength={1500}
                rows={7}
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                className="w-full resize-none rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 outline-none focus:border-emerald-400"
                placeholder="Explain what is wrong, how long it has been happening, and who may be affected."
              />
            </div>

            <div>
              <label htmlFor="duration" className="mb-2 block font-medium">
                How long has this issue existed?
              </label>

              <select
                id="duration"
                value={duration}
                onChange={(event) => setDuration(event.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 outline-none focus:border-emerald-400"
              >
                {durations.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            <label className="flex items-start gap-3 rounded-lg border border-slate-700 bg-slate-950 p-4">
              <input
                type="checkbox"
                checked={isPublic}
                onChange={(event) => setIsPublic(event.target.checked)}
                className="mt-1 h-4 w-4"
              />

              <span>
                <span className="block font-medium">
                  Show on the public community board
                </span>
                <span className="mt-1 block text-sm text-slate-400">
                  Only general report information will be publicly visible.
                </span>
              </span>
            </label>

            {message && (
              <p className="rounded-lg border border-red-900 bg-red-950/40 p-3 text-sm text-red-300">
                {message}
              </p>
            )}

            <div className="flex flex-col gap-3 sm:flex-row">
              <button
                type="submit"
                disabled={isLoading}
                className="rounded-lg bg-emerald-500 px-6 py-3 font-semibold text-slate-950 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isLoading ? "Saving report..." : "Save report"}
              </button>

              <Link
                href="/dashboard"
                className="rounded-lg border border-slate-700 px-6 py-3 text-center font-semibold"
              >
                Cancel
              </Link>
            </div>
          </form>
        </section>
      </div>
    </main>
  );
}