"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { FormEvent, useCallback, useEffect, useState } from "react";
import StatusBadge from "@/components/StatusBadge";
import { useUser } from "@/components/UserContext";
import { JOB_ROLES } from "@/lib/constants";
import {
  approveRequest,
  getRequest,
  rejectRequest,
  submitRequest,
  updateRequest,
} from "@/lib/api";
import type { OnboardingRequest, UserRole } from "@/lib/types";

const fieldLabel = "text-sm font-medium text-zinc-700";
const fieldValue = "text-sm font-medium text-zinc-900";
const fieldInput =
  "w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm font-medium text-zinc-900";

function canApprove(role: UserRole, status: string) {
  return (
    (role === "MANAGER" && status === "PENDING_MANAGER") ||
    (role === "FINANCE" && status === "PENDING_FINANCE") ||
    (role === "IT" && status === "PENDING_IT")
  );
}

function canEdit(role: UserRole, status: string) {
  return role === "HR" && (status === "DRAFT" || status === "NEEDS_REWORK");
}

export default function RequestDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = Number(params.id);
  const { userId, currentUser } = useUser();
  const [request, setRequest] = useState<OnboardingRequest | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [comment, setComment] = useState("");
  const [provisionedEmail, setProvisionedEmail] = useState("");
  const [laptopConfig, setLaptopConfig] = useState("");
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getRequest(id);
      setRequest(data.request);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load request");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    if (id) load();
  }, [id, load]);

  async function runAction(action: () => Promise<unknown>) {
    if (!userId) return;
    setBusy(true);
    setError(null);
    try {
      await action();
      await load();
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Action failed");
    } finally {
      setBusy(false);
    }
  }

  async function handleUpdate(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!userId || !request) return;
    const form = new FormData(e.currentTarget);
    await runAction(() =>
      updateRequest(userId, id, {
        name: String(form.get("name")),
        role: String(form.get("role")),
        start_date: String(form.get("start_date")),
        hardware_tier: String(form.get("hardware_tier")),
      })
    );
  }

  if (loading) return <p className="text-zinc-500">Loading...</p>;
  if (!request) return <p className="text-red-600">{error ?? "Not found"}</p>;

  const role = currentUser?.role;
  const showEdit = role && canEdit(role, request.status);
  const showApprove = role && canApprove(role, request.status);
  const showReject = showApprove;
  const showSubmit = role === "HR" && (request.status === "DRAFT" || request.status === "NEEDS_REWORK");
  const showItFields = role === "IT" && request.status === "PENDING_IT";

  return (
    <div className="space-y-6">
      <Link href="/" className="text-sm text-zinc-600 hover:text-zinc-900">
        ← Back to dashboard
      </Link>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="rounded-xl border border-zinc-200 bg-white p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <h1 className="text-2xl font-semibold text-zinc-900">{request.name}</h1>
          <StatusBadge status={request.status} />
        </div>
        <dl className="grid gap-3 text-sm sm:grid-cols-2">
          <div><dt className={fieldLabel}>Role</dt><dd className={fieldValue}>{request.role}</dd></div>
          <div><dt className={fieldLabel}>Start date</dt><dd className={fieldValue}>{request.start_date}</dd></div>
          <div><dt className={fieldLabel}>Hardware</dt><dd className={fieldValue}>{request.hardware_tier}</dd></div>
          {request.provisioned_email && (
            <div><dt className={fieldLabel}>Company email</dt><dd className={fieldValue}>{request.provisioned_email}</dd></div>
          )}
          {request.laptop_config && (
            <div><dt className={fieldLabel}>Laptop</dt><dd className={fieldValue}>{request.laptop_config}</dd></div>
          )}
        </dl>
        <div className="mt-4">
          <h2 className={fieldLabel}>Fișa de post</h2>
          <p className="mt-1 whitespace-pre-wrap text-sm font-medium text-zinc-900">{request.job_description}</p>
        </div>
      </div>

      {showEdit && (
        <form onSubmit={handleUpdate} className="space-y-4 rounded-xl border border-zinc-200 bg-white p-6">
          <h2 className="font-medium text-zinc-900">Edit request (HR)</h2>
          <label className="block space-y-1">
            <span className={fieldLabel}>Name</span>
            <input name="name" defaultValue={request.name} required className={fieldInput} />
          </label>
          <label className="block space-y-1">
            <span className={fieldLabel}>Role</span>
            <select name="role" defaultValue={request.role} className={fieldInput}>
              {JOB_ROLES.map((r) => (
                <option key={r} value={r} className="text-zinc-900">{r}</option>
              ))}
            </select>
          </label>
          <label className="block space-y-1">
            <span className={fieldLabel}>Start date</span>
            <input name="start_date" type="date" defaultValue={request.start_date} required className={fieldInput} />
          </label>
          <label className="block space-y-1">
            <span className={fieldLabel}>Hardware tier</span>
            <select name="hardware_tier" defaultValue={request.hardware_tier} className={fieldInput}>
              <option value="STANDARD">Standard</option>
              <option value="PREMIUM">Premium</option>
            </select>
          </label>
          <button type="submit" disabled={busy} className="rounded-lg bg-zinc-900 px-4 py-2 text-sm text-white disabled:opacity-50">
            Save changes
          </button>
        </form>
      )}

      <div className="flex flex-wrap gap-2">
        {showSubmit && (
          <button
            type="button"
            disabled={busy}
            onClick={() => runAction(() => submitRequest(userId!, id))}
            className="rounded-lg bg-emerald-600 px-4 py-2 text-sm text-white hover:bg-emerald-700 disabled:opacity-50"
          >
            Submit for review
          </button>
        )}
        {showApprove && (
          <button
            type="button"
            disabled={busy}
            onClick={() =>
              runAction(() =>
                approveRequest(userId!, id, showItFields
                  ? { provisioned_email: provisionedEmail, laptop_config: laptopConfig }
                  : undefined)
              )
            }
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm text-white hover:bg-blue-700 disabled:opacity-50"
          >
            Approve
          </button>
        )}
        {showReject && (
          <button
            type="button"
            disabled={busy || !comment.trim()}
            onClick={() => runAction(() => rejectRequest(userId!, id, comment))}
            className="rounded-lg bg-red-600 px-4 py-2 text-sm text-white hover:bg-red-700 disabled:opacity-50"
          >
            Reject
          </button>
        )}
      </div>

      {showItFields && (
        <div className="space-y-3 rounded-xl border border-blue-200 bg-blue-50 p-4">
          <h2 className="font-medium text-blue-900">IT provisioning</h2>
          <input
            placeholder="Company email"
            value={provisionedEmail}
            onChange={(e) => setProvisionedEmail(e.target.value)}
            className={fieldInput}
          />
          <input
            placeholder="Laptop configuration"
            value={laptopConfig}
            onChange={(e) => setLaptopConfig(e.target.value)}
            className={fieldInput}
          />
        </div>
      )}

      {showReject && (
        <label className="block space-y-1">
          <span className={fieldLabel}>Rejection comment</span>
          <textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            rows={3}
            className={fieldInput}
            placeholder="Reason for rejection..."
          />
        </label>
      )}

      {request.history.length > 0 && (
        <div className="rounded-xl border border-zinc-200 bg-white p-6">
          <h2 className="mb-3 font-medium text-zinc-900">History</h2>
          <ol className="space-y-3">
            {request.history.map((h) => (
              <li key={h.id} className="border-l-2 border-zinc-200 pl-3 text-sm">
                <p className="font-medium text-zinc-900">{h.action} · {h.reviewer}</p>
                <p className="text-zinc-600">{h.timestamp}</p>
                {h.comment && <p className="text-zinc-900">{h.comment}</p>}
              </li>
            ))}
          </ol>
        </div>
      )}
    </div>
  );
}
