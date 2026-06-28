import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { api } from "@/lib/api";
import { User } from "@/types";

interface UserContextValue {
  users: User[];
  currentUser: User | null;
  loading: boolean;
  error: string | null;
  selectUser: (id: string) => void;
  refreshUsers: () => Promise<void>;
}

const UserContext = createContext<UserContextValue | undefined>(undefined);

const STORAGE_KEY = "mrbs.currentUserId";

export function UserProvider({ children }: { children: React.ReactNode }) {
  const [users, setUsers] = useState<User[]>([]);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refreshUsers = useCallback(async () => {
    setError(null);
    try {
      // The list-users endpoint requires a user id; use the stored one if present.
      const storedId = localStorage.getItem(STORAGE_KEY);
      const fetched = await api.listUsers(storedId);
      setUsers(fetched);

      setCurrentUser((prev) => {
        if (prev) {
          const updated = fetched.find((u) => u.id === prev.id);
          return updated ?? null;
        }
        if (storedId) {
          return fetched.find((u) => u.id === storedId) ?? null;
        }
        return null;
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load users.");
    }
  }, []);

  useEffect(() => {
    (async () => {
      setLoading(true);
      await refreshUsers();
      setLoading(false);
    })();
  }, [refreshUsers]);

  const selectUser = useCallback(
    (id: string) => {
      const user = users.find((u) => u.id === id) ?? null;
      setCurrentUser(user);
      if (user) localStorage.setItem(STORAGE_KEY, user.id);
      else localStorage.removeItem(STORAGE_KEY);
    },
    [users]
  );

  return (
    <UserContext.Provider
      value={{ users, currentUser, loading, error, selectUser, refreshUsers }}
    >
      {children}
    </UserContext.Provider>
  );
}

export function useUser() {
  const ctx = useContext(UserContext);
  if (!ctx) throw new Error("useUser must be used within a UserProvider");
  return ctx;
}
