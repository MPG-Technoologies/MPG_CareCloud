"use client";

import { useEffect, useState } from "react";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

type ProfileRow = {
  id: string;
  full_name: string | null;
  role: string | null;
};

const ROLE_OPTIONS = [
  "admin",
  "doctor",
  "nurse",
  "cashier",
  "pharmacy",
  "lab",
  "staff",
];

export function AdminUserList() {
  const supabase = getSupabaseBrowserClient();
  const [users, setUsers] = useState<ProfileRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  async function loadUsers() {
    setLoading(true);
    setErrorMsg(null);
    setSuccessMsg(null);

    const { data, error } = await supabase
      .from("profiles")
      .select("id, full_name, role")
      .order("id", { ascending: true });

    if (error) {
      console.error("Error loading profiles (message):", error.message);
      console.error("Error loading profiles (full):", error);
      setErrorMsg(error.message || "Failed to load users.");
      setUsers([]);
    } else {
      setUsers(data ?? []);
    }

    setLoading(false);
  }

  useEffect(() => {
    loadUsers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleChangeRole(userId: string, newRole: string) {
    setSavingId(userId);
    setErrorMsg(null);
    setSuccessMsg(null);

    const { error } = await supabase
      .from("profiles")
      .update({ role: newRole })
      .eq("id", userId);

    setSavingId(null);

    if (error) {
      console.error("Error updating role (message):", error.message);
      console.error("Error updating role (full):", error);
      setErrorMsg(error.message || "Failed to update role.");
      return;
    }

    setUsers((prev) =>
      prev.map((u) =>
        u.id === userId
          ? {
              ...u,
              role: newRole,
            }
          : u
      )
    );
    setSuccessMsg("Role updated.");
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Users &amp; roles</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {loading ? (
          <p className="text-sm text-slate-500">Loading users...</p>
        ) : errorMsg ? (
          <p className="text-sm text-red-600">Error: {errorMsg}</p>
        ) : (
          <>
            {successMsg && (
              <p className="text-xs text-emerald-700">{successMsg}</p>
            )}
            {users.length === 0 ? (
              <p className="text-sm text-slate-500">No profiles yet.</p>
            ) : (
              <div className="border border-slate-200 rounded-md overflow-hidden">
                <table className="w-full text-sm">
                  <thead className="bg-slate-50 text-xs text-slate-500">
                    <tr>
                      <th className="px-3 py-2 text-left">Name</th>
                      <th className="px-3 py-2 text-left">User ID</th>
                      <th className="px-3 py-2 text-left">Role</th>
                      <th className="px-3 py-2 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((u) => {
                      const label =
                        u.full_name && u.full_name.trim().length > 0
                          ? u.full_name
                          : "(no name)";
                      const shortId = u.id.slice(0, 8);

                      return (
                        <tr
                          key={u.id}
                          className="border-t border-slate-100 hover:bg-slate-50"
                        >
                          <td className="px-3 py-2 align-middle">
                            <div className="font-medium text-slate-900">
                              {label}
                            </div>
                            <div className="text-[11px] text-slate-400">
                              {u.id}
                            </div>
                          </td>
                          <td className="px-3 py-2 align-middle text-xs text-slate-500">
                            {shortId}
                          </td>
                          <td className="px-3 py-2 align-middle">
                            <select
                              className="w-full rounded-md border border-slate-300 bg-white px-2 py-1 text-xs text-slate-900 shadow-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                              value={u.role ?? "staff"}
                              onChange={(e) =>
                                handleChangeRole(u.id, e.target.value)
                              }
                              disabled={savingId === u.id}
                            >
                              {ROLE_OPTIONS.map((r) => (
                                <option key={r} value={r}>
                                  {r}
                                </option>
                              ))}
                            </select>
                          </td>
                          <td className="px-3 py-2 align-middle text-right">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() =>
                                handleChangeRole(u.id, u.role ?? "staff")
                              }
                              disabled={savingId === u.id}
                              className="text-xs"
                            >
                              {savingId === u.id ? "Saving..." : "Apply"}
                            </Button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
            <div className="flex items-center justify-between pt-2">
              <p className="text-[11px] text-slate-400">
                Roles are stored in the profiles table (role column).
              </p>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => loadUsers()}
                className="text-xs"
              >
                Refresh
              </Button>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}
