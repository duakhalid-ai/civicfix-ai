"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/utils/supabase/client";

const statusOptions = [
  { value: "reported", label: "Reported" },
  { value: "submitted", label: "Submitted" },
  { value: "under_review", label: "Under Review" },
  { value: "in_progress", label: "In Progress" },
  { value: "resolved", label: "Resolved" },
  { value: "closed", label: "Closed" },
];

type StatusUpdaterProps = {
  reportId: string;
  currentStatus: string;
};

export default function StatusUpdater({
  reportId,
  currentStatus,
}: StatusUpdaterProps) {
  const router = useRouter();
  const supabase = createClient();

  const [status, setStatus] = useState(currentStatus);
  const [note, setNote] = useState("");
  const [message, setMessage] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  async function handleUpdate() {
    setMessage("");

    if (status === currentStatus) {
      setMessage("Choose a different status before updating.");
      return;
    }

    setIsSaving(true);

    const { error: updateError } = await supabase
      .from("reports")
      .update({ status })
      .eq("id", reportId);

    if (updateError) {
      setMessage(updateError.message);
      setIsSaving(false);
      return;
    }

    const { error: historyError } = await supabase
      .from("status_history")
      .insert({
        report_id: reportId,
        old_status: currentStatus,
        new_status: status,
        note: note.trim() || null,
      });

    if (historyError) {
      await supabase
        .from("reports")
        .update({ status: currentStatus })
        .eq("id", reportId);

      setMessage("Status history could not be saved. Please try again.");
      setIsSaving(false);
      return;
    }

    setMessage("Status updated successfully.");
    setNote("");
    setIsSaving(false);
    router.refresh();
  }

  return (
    <section className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
      <h2 className="text-xl font-bold">Update status</h2>

      <p className="mt-2 text-sm text-slate-400">
        Record what has happened after creating this report.
      </p>

      <div className="mt-5 space-y-4">
        <div>
          <label htmlFor="status" className="mb-2 block text-sm font-medium">
            New status
          </label>

          <select
            id="status"
            value={status}
            onChange={(event) => setStatus(event.target.value)}
            className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 outline-none focus:border-emerald-400"
          >
            {statusOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="note" className="mb-2 block text-sm font-medium">
            Optional note
          </label>

          <textarea
            id="note"
            rows={4}
            maxLength={500}
            value={note}
            onChange={(event) => setNote(event.target.value)}
            className="w-full resize-none rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 outline-none focus:border-emerald-400"
            placeholder="Example: Complaint submitted through the municipal portal."
          />
        </div>

        {message && (
          <p className="rounded-lg border border-slate-700 bg-slate-950 p-3 text-sm text-slate-300">
            {message}
          </p>
        )}

        <button
          type="button"
          onClick={handleUpdate}
          disabled={isSaving}
          className="w-full rounded-lg bg-emerald-500 px-5 py-3 font-semibold text-slate-950 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSaving ? "Updating status..." : "Update status"}
        </button>
      </div>
    </section>
  );
}