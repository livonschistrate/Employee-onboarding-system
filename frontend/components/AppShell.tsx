"use client";

import Link from "next/link";
import UserSwitcher from "./UserSwitcher";
import { useUser } from "./UserContext";

export default function AppShell({ children }: { children: React.ReactNode }) {
  const { users, userId, currentUser, setUserId } = useUser();

  return (
    <div className="min-h-screen bg-zinc-50">
      <header className="border-b border-zinc-200 bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-4">
          <div>
            <Link href="/" className="text-lg font-semibold text-zinc-900">
              Employee Onboarding
            </Link>
            {currentUser && (
              <p className="text-xs text-zinc-500">{currentUser.role} workspace</p>
            )}
          </div>
          <UserSwitcher
            users={users}
            currentUserId={userId}
            onChange={setUserId}
          />
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-4 py-8">{children}</main>
    </div>
  );
}
