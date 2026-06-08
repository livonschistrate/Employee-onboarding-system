"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { useUser } from "@/components/UserContext";
import { JOB_ROLES } from "@/lib/constants";
import { createRequest } from "@/lib/api";

const fieldLabel = "text-sm font-medium text-zinc-700";
const fieldInput =
  "w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm font-medium text-zinc-900";

export default function NewRequestPage() {
  const router = useRouter();
  const { userId, currentUser } = useUser();
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (currentUser && currentUser.role !== "HR") {
    return <p className="text-red-600">Only HR can create requests.</p>;
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!userId) return;
    const form = new FormData(e.currentTarget);
    setSubmitting(true);
    setError(null);
    try {
      const { request } = await createRequest(userId, {
        name: String(form.get("name")),
        role: String(form.get("role")),
        start_date: String(form.get("start_date")),
        hardware_tier: String(form.get("hardware_tier")),
      });
      router.push(`/requests/${request.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Create failed");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-lg space-y-6">
      <h1 className="text-2xl font-semibold text-zinc-900">New onboarding request</h1>
      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}
      <form onSubmit={handleSubmit} className="space-y-4 rounded-xl border border-zinc-200 bg-white p-6">
        <label className="block space-y-1">
          <span className={fieldLabel}>Full name</span>
          <input name="name" required className={fieldInput} />
        </label>
        <label className="block space-y-1">
          <span className={fieldLabel}>Role</span>
          <select name="role" required className={fieldInput}>
            {JOB_ROLES.map((r) => (
              <option key={r} value={r} className="text-zinc-900">
                {r}
              </option>
            ))}
          </select>
        </label>
        <label className="block space-y-1">
          <span className={fieldLabel}>Start date</span>
          <input name="start_date" type="date" required className={fieldInput} />
        </label>
        <label className="block space-y-1">
          <span className={fieldLabel}>Hardware tier</span>
          <select name="hardware_tier" required className={fieldInput}>
            <option value="STANDARD">Standard</option>
            <option value="PREMIUM">Premium</option>
          </select>
        </label>
        <p className="text-xs text-zinc-500">Fișa de post will be generated automatically from the role.</p>
        <button
          type="submit"
          disabled={submitting || !userId}
          className="w-full rounded-lg bg-zinc-900 py-2 text-white hover:bg-zinc-800 disabled:opacity-50"
        >
          {submitting ? "Creating..." : "Create draft"}
        </button>
      </form>
    </div>
  );
}
