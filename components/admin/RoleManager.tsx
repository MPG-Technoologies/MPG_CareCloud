"use client";

import { useEffect, useState } from "react";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
} from "@/components/ui/card";
import { fetchAllProfiles, updateUserRole } from "@/lib/supabase/admin";

const ROLES = ["admin", "doctor", "nurse", "cashier", "staff"] as const;
type Role = (typeof ROLES)[number];

type Profile = {
  id: string;
  role: string | null;
  created_at: string | null;
};

export function RoleManager() {
  const [users, setUsers] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    setErrorMsg(null);

    const { data, error } = await fetchAllProfiles();

    if (error) {
      console.error("Error loading profiles:", error);
      setErrorMsg(error.message || "Failed to load users.");
      setUsers([]);
    } else {
      setUsers(data ?? []);
    }

    setLoading(false);
  }

  async function handleChangeRole(userId: string, role: Role) {
    setSavingId(userId);

    const { error } = await updateUserRole(userId, role);

    if (error) {
      console.error("Error updating role:", error);
      alert(error.message || "Failed to update role.");
    } else {
      setUsers((prev) =>
        prev.map((u) => (u.id === userId ? { ...u, role } : u))
      );
    }

    setSavingId(null);
  }

  useEffect(() => {
    load();
  }, []);

  return (
    <Card>
      <CardHeader>
        <CardTitle>User roles</CardTitle>
      </CardHeader>
      <CardContent>
        {loading && (
          <p className="text-sm text-slate-500">Loading users…</p>
        )}

        {errorMsg && (
          <p className="text-sm text-red-600 mb-3">{errorMsg}</p>
        )}

        {!loading && !errorMsg && users.length === 0 && (
          <p className="text-sm text-slate-500">
            No users found in profiles table.
          </p>
        )}

        {!loading && users.length > 0 && (
          <div className="space-y-3">
            {users.map((u) => (
              <div
                key={u.id}
                className="flex flex-col gap-1 border-b border-slate-200 pb-2 md:flex-row md:items-center md:justify-between"
              >
                <div className="text-xs md:text-[11px] font-mono text-slate-500 break-all">
                  {u.id}
                </div>

                <div className="flex items-center gap-2">
                  <select
                    className="border border-slate-300 rounded-md px-2 py-1 text-xs md:text-sm bg-white"
                    value={u.role ?? "staff"}
                    onChange={(e) =>
                      handleChangeRole(u.id, e.target.value as Role)
                    }
                    disabled={savingId === u.id}
                  >
                    {ROLES.map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>

                  {savingId === u.id && (
                    <span className="text-[11px] text-slate-500">
                      Saving…
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
