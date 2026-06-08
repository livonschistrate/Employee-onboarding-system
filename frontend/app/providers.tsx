"use client";

import AppShell from "@/components/AppShell";
import { UserProvider } from "@/components/UserContext";

export default function Providers({ children }: { children: React.ReactNode }) {
  return (
    <UserProvider>
      <AppShell>{children}</AppShell>
    </UserProvider>
  );
}
