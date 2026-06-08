"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { getUsers } from "@/lib/api";
import type { User } from "@/lib/types";

const USER_KEY = "onboarding-user-id";

interface UserContextValue {
  users: User[];
  userId: number | null;
  currentUser: User | null;
  setUserId: (id: number) => void;
  loading: boolean;
}

const UserContext = createContext<UserContextValue | null>(null);

export function UserProvider({ children }: { children: React.ReactNode }) {
  const [users, setUsers] = useState<User[]>([]);
  const [userId, setUserIdState] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getUsers()
      .then((data) => {
        setUsers(data.users);
        const stored = localStorage.getItem(USER_KEY);
        const id = stored ? Number(stored) : data.users[0]?.id ?? null;
        setUserIdState(id);
      })
      .catch(() => setUsers([]))
      .finally(() => setLoading(false));
  }, []);

  function setUserId(id: number) {
    setUserIdState(id);
    localStorage.setItem(USER_KEY, String(id));
  }

  const currentUser = users.find((u) => u.id === userId) ?? null;

  return (
    <UserContext.Provider value={{ users, userId, currentUser, setUserId, loading }}>
      {children}
    </UserContext.Provider>
  );
}

export function useUser() {
  const ctx = useContext(UserContext);
  if (!ctx) throw new Error("useUser must be used within UserProvider");
  return ctx;
}
