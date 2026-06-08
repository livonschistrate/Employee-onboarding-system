"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import StatusBadge from "@/components/StatusBadge";
import { useUser } from "@/components/UserContext";
import { ROLE_QUEUE } from "@/lib/constants";
import { getRequestByStatus, seedDatabase } from "@/lib/api";
import type { OnboardingRequest } from "@/lib/types";

export default function Home() {
  const { currentUser, userId, loading: userLoading } = useUser();
  const [requests, setRequests] = useState<OnboardingRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [seeding, setSeeding] = useState(false);

  const load = useCallback(async () => {
    if (!currentUser) return;
    setLoading(true);
    setError(null);
    try {
      const status = ROLE_QUEUE[currentUser.role];
      const data = await getRequestByStatus(status ?? undefined);
      setRequests(data.requests);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load requests");
    } finally {
      setLoading(false);
    }
  }, [currentUser]);

  useEffect(() => {
    if (!userLoading && currentUser) load();
  }, [userLoading, currentUser, load]);

  async function handleSeed() {
    setSeeding(true);
    setError(null);
    try {
      await seedDatabase();
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Seed failed");
    } finally {
      setSeeding(false);
    }
  }

  if (userLoading) {
    return <p className="text-zinc-500">Loading...</p>;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-zinc-900">Dashboard</h1>
          <p className="text-sm text-zinc-600">
            {currentUser?.role === "HR"
              ? "All onboarding requests"
              : `Queue: ${ROLE_QUEUE[currentUser?.role ?? "HR"]?.replace(/_/g, " ").toLowerCase()}`}
          </p>
        </div>
        <div className="flex gap-2">
          {currentUser?.role === "HR" && (
            <>
              <button
                type="button"
                onClick={handleSeed}
                disabled={seeding}
                className="rounded-lg border border-emerald-300 bg-emerald-50 px-4 py-2 text-sm font-medium text-emerald-800 hover:bg-emerald-100 disabled:opacity-50"
              >
                {seeding ? "Seeding..." : "Seed demo data"}
              </button>
              <Link
                href="/requests/new"
                className="rounded-lg bg-zinc-900 px-4 py-2 text-sm text-white hover:bg-zinc-800"
              >
                New request
              </Link>
            </>
          )}
        </div>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {loading ? (
        <p className="text-zinc-500">Loading requests...</p>
      ) : requests.length === 0 ? (
        <div className="rounded-xl border border-dashed border-zinc-300 bg-white p-8 text-center text-zinc-500">
          No requests found.{" "}
          {currentUser?.role === "HR" && "Create one or seed demo data."}
        </div>
      ) : (
        <ul className="space-y-3">
          {requests.map((r) => (
            <li key={r.id}>
              <Link
                href={`/requests/${r.id}`}
                className="block rounded-xl border border-zinc-200 bg-white p-4 transition hover:border-zinc-400"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="font-medium text-zinc-900">{r.name}</p>
                    <p className="text-sm text-zinc-600">
                      {r.role} · starts {r.start_date} · {r.hardware_tier}
                    </p>
                  </div>
                  <StatusBadge status={r.status} />
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}

      {!userId && (
        <p className="text-sm text-amber-700">Select a user in the header to continue.</p>
      )}
    </div>
  );
}
