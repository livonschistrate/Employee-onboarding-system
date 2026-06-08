"use client";

import type { User } from "@/lib/types";

export default function UserSwitcher({
  users,
  currentUserId,
  onChange,
}: {
  users: User[];
  currentUserId: number | null;
  onChange: (id: number) => void;
}) {
  return (
    <div className="flex items-center gap-2">
      <label htmlFor="user-switcher" className="text-sm font-medium text-zinc-700">
        Acting as
      </label>
      <select
        id="user-switcher"
        value={currentUserId ?? ""}
        onChange={(e) => onChange(Number(e.target.value))}
        className="rounded-lg border border-zinc-300 bg-white px-3 py-1.5 text-sm font-medium text-zinc-900"
      >
        <option value="" disabled className="text-zinc-500">
          Select user
        </option>
        {users.map((u) => (
          <option key={u.id} value={u.id} className="text-zinc-900">
            {u.username} ({u.role})
          </option>
        ))}
      </select>
    </div>
  );
}
