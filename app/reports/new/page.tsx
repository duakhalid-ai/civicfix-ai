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

type AIAnalysis = {
  improvedComplaint: string;
  category: string;
  urgency: "low" | "medium" | "high" | "critical";
  riskSummary: string;
  recommendedRecipient: string;
  safetyAdvice: string;
  suggestedActions: string[];
};

export default function NewReportPage() {
  const router = useRouter();
  const supabase = createClient();

  const [title, setTitle] = useState("");
  const [category, setCategory] = useState(categories[0]);
  const [location, setLocation] = useState("");
  const [description, setDescription] = useState("");
  const [duration, setDuration] = useState(durations[0]);
  const [isPublic, setIsPublic] = useState(false);

  const [analysis, setAnalysis] = useState<AIAnalysis | null>(null);
  const [message, setMessage] = useState("");
  const [isAnalysing, setIsAnalysing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  function validateReportInputs() {
    if (title.trim().length < 5) {
      setMessage("Please enter a report title containing at least 5 characters.");
      return false;
    }

    if (location.trim().length < 3) {
      setMessage("Please enter a valid location.");
      return false;
    }

    if (description.trim().length < 20) {
      setMessage(
        "Please describe the issue using at least 20 characters before analysing it."
      );
      return false;
    }

    return true;
  }

  async function handleAnalyse() {
    setMessage("");

    if (!validateReportInputs()) {
      return;
    }

    setIsAnalysing(true);
    setAnalysis(null);

    try {
      const response = await fetch("/api/analyse-report", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title: title.trim(),
          category,
          location: location.trim(),
          description: description.trim(),
          duration,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Unable to analyse this report.");
      }

      setAnalysis(result.analysis);
      setMessage("");
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Unable to analyse this report right now."
      );
    } finally {
      setIsAnalysing(false);
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");

    if (!validateReportInputs()) {
      return;
    }

    if (!analysis) {
      setMessage(
        "Please click Analyse with AI and review the result before saving."
      );
      return;
    }

    setIsSaving(true);

    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user) {
      setMessage("You must be logged in to create a report.");
      setIsSaving(false);
      return;
    }

    const { data: report, error: reportError } = await supabase
      .from("reports")
      .insert({
        user_id: user.id,
        title: title.trim(),
        category: analysis.category || category,
        location: location.trim(),
        description: description.trim(),
        duration,
        is_public: isPublic,
        ai_complaint: analysis.improvedComplaint,
        ai_urgency: analysis.urgency,
        ai_risk_summary: analysis.riskSummary,
        ai_recipient: analysis.recommendedRecipient,
        ai_safety_advice: analysis.safetyAdvice,
      })
      .select("id")
      .single();

    if (reportError || !report) {
      setMessage(reportError?.message || "Unable to save this report.");
      setIsSaving(false);
      return;
    }

    const actionRows = analysis.suggestedActions.map(
      (actionText, actionIndex) => ({
        report_id: report.id,
        action_text: actionText,
        position: actionIndex + 1,
      })
    );

    const { error: actionsError } = await supabase
      .from("report_actions")
      .insert(actionRows);

    if (actionsError) {
      await supabase.from("reports").delete().eq("id", report.id);

      setMessage(
        "The report actions could not be saved. Please try creating the report again."
      );
      setIsSaving(false);
      return;
    }

    const { error: historyError } = await supabase
      .from("status_history")
      .insert({
        report_id: report.id,
        old_status: null,
        new_status: "reported",
        note: "Report created.",
      });

    if (historyError) {
      await supabase.from("reports").delete().eq("id", report.id);

      setMessage(
        "The report history could not be created. Please try again."
      );
      setIsSaving(false);
      return;
    }

    router.push(`/reports/${report.id}`);
    router.refresh();
  }

  function updateImprovedComplaint(value: string) {
    setAnalysis((currentAnalysis) => {
      if (!currentAnalysis) {
        return currentAnalysis;
      }

      return {
        ...currentAnalysis,
        improvedComplaint: value,
      };
    });
  }

  return (
    <main className="min-h-screen bg-slate-950 px-6 py-10 text-white">
      <div className="mx-auto max-w-4xl">
        <nav className="flex items-center justify-between">
          <Link href="/dashboard" className="text-2xl font-bold">
            CivicFix <span className="text-emerald-400">AI</span>
          </Link>

          <Link href="/dashboard" className="text-sm text-slate-300">
            Back to dashboard
          </Link>
        </nav>

        <section className="mt-12 rounded-2xl border border-slate-800 bg-slate-900 p-8">
          <p className="font-semibold text-emerald-400">
            New community report
          </p>

          <h1 className="mt-3 text-4xl font-bold">Report an issue</h1>

          <p className="mt-3 text-slate-400">
            Describe the issue, analyse it with AI, review the generated
            complaint, and then save the report.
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

              <p className="mt-2 text-right text-xs text-slate-500">
                {description.length}/1500 characters
              </p>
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

            <button
              type="button"
              onClick={handleAnalyse}
              disabled={isAnalysing || isSaving}
              className="w-full rounded-lg border border-emerald-500 bg-emerald-500/10 px-6 py-4 font-semibold text-emerald-300 transition hover:bg-emerald-500/20 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isAnalysing
                ? "CivicFix AI is analysing the issue..."
                : analysis
                  ? "Analyse again with AI"
                  : "Analyse with AI"}
            </button>

            {message && (
              <p className="rounded-lg border border-red-900 bg-red-950/40 p-4 text-sm text-red-300">
                {message}
              </p>
            )}

            {analysis && (
              <section className="space-y-5 rounded-2xl border border-emerald-900 bg-slate-950 p-6">
                <div>
                  <p className="text-sm font-semibold uppercase tracking-wider text-emerald-400">
                    AI analysis completed
                  </p>

                  <h2 className="mt-2 text-2xl font-bold">
                    Review the AI-generated result
                  </h2>

                  <p className="mt-2 text-sm text-slate-400">
                    You can edit the improved complaint before saving.
                  </p>
                </div>

                <div>
                  <label
                    htmlFor="improvedComplaint"
                    className="mb-2 block font-semibold"
                  >
                    Improved professional complaint
                  </label>

                  <textarea
                    id="improvedComplaint"
                    rows={9}
                    value={analysis.improvedComplaint}
                    onChange={(event) =>
                      updateImprovedComplaint(event.target.value)
                    }
                    className="w-full resize-y rounded-lg border border-slate-700 bg-slate-900 px-4 py-3 leading-7 outline-none focus:border-emerald-400"
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <article className="rounded-xl border border-slate-800 bg-slate-900 p-5">
                    <p className="text-sm text-slate-500">
                      Suggested category
                    </p>

                    <p className="mt-2 font-semibold">{analysis.category}</p>
                  </article>

                  <article className="rounded-xl border border-slate-800 bg-slate-900 p-5">
                    <p className="text-sm text-slate-500">Urgency level</p>

                    <p className="mt-2 font-semibold capitalize text-amber-300">
                      {analysis.urgency}
                    </p>
                  </article>
                </div>

                <article className="rounded-xl border border-slate-800 bg-slate-900 p-5">
                  <h3 className="font-semibold">Community risk</h3>

                  <p className="mt-3 leading-7 text-slate-300">
                    {analysis.riskSummary}
                  </p>
                </article>

                <article className="rounded-xl border border-slate-800 bg-slate-900 p-5">
                  <h3 className="font-semibold">Recommended recipient</h3>

                  <p className="mt-3 leading-7 text-slate-300">
                    {analysis.recommendedRecipient}
                  </p>
                </article>

                <article className="rounded-xl border border-slate-800 bg-slate-900 p-5">
                  <h3 className="font-semibold">Immediate safety advice</h3>

                  <p className="mt-3 leading-7 text-slate-300">
                    {analysis.safetyAdvice}
                  </p>
                </article>

                <article className="rounded-xl border border-slate-800 bg-slate-900 p-5">
                  <h3 className="font-semibold">Suggested next actions</h3>

                  <ol className="mt-4 space-y-3">
                    {analysis.suggestedActions.map((action, actionIndex) => (
                      <li
                        key={`${action}-${actionIndex}`}
                        className="flex gap-3 text-slate-300"
                      >
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-emerald-500 font-bold text-slate-950">
                          {actionIndex + 1}
                        </span>

                        <span className="pt-1 leading-6">{action}</span>
                      </li>
                    ))}
                  </ol>
                </article>
              </section>
            )}

            <div className="flex flex-col gap-3 sm:flex-row">
              <button
                type="submit"
                disabled={isSaving || isAnalysing || !analysis}
                className="rounded-lg bg-emerald-500 px-6 py-3 font-semibold text-slate-950 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isSaving ? "Saving report..." : "Save report"}
              </button>

              <Link
                href="/dashboard"
                className="rounded-lg border border-slate-700 px-6 py-3 text-center font-semibold"
              >
                Cancel
              </Link>
            </div>

            {!analysis && (
              <p className="text-sm text-slate-500">
                Analyse the issue with AI before the Save Report button becomes
                available.
              </p>
            )}
          </form>
        </section>
      </div>
    </main>
  );
}