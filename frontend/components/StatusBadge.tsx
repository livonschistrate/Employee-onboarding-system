import { STATUS_LABELS } from "@/lib/constants";

const STYLES: Record<string, string> = {
  DRAFT: "bg-zinc-100 text-zinc-700",
  PENDING_MANAGER: "bg-amber-100 text-amber-800",
  PENDING_FINANCE: "bg-orange-100 text-orange-800",
  PENDING_IT: "bg-blue-100 text-blue-800",
  NEEDS_REWORK: "bg-red-100 text-red-800",
  COMPLETED: "bg-emerald-100 text-emerald-800",
};

export default function StatusBadge({ status }: { status: string }) {
  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${STYLES[status] ?? "bg-zinc-100 text-zinc-700"}`}
    >
      {STATUS_LABELS[status] ?? status}
    </span>
  );
}
