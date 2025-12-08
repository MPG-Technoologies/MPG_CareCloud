"use client";

import { useEffect, useState } from "react";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

type ProfileRow = {
  id: string;
  full_name: string | null;
  role: string | null;
  is_active: boolean | null;
  created_at: string | null;
};

const ROLE_OPTIONS = ["admin", "doctor", "nurse", "cashier", "lab_tech", "staff"];

export function RoleManager() {
  const supabase = getSupabaseBrowserClient();

  const [rows, setRows] = useState<ProfileRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      setLoading(true);
      setErrorMsg(null);

      const { data, error } = await supabase
        .from("profiles")
        .select("id, full_name, role, is_active, created_at")
        .order("created_at", { ascending: true });

      if (error) {
        console.error("RoleManager: error loading profiles:", error);
        setErrorMsg(error.message || "Failed to load profiles.");
        setRows([]);
      } else {
        setRows((data ?? []) as ProfileRow[]);
      }

      setLoading(false);
    }

    load();
  }, []);

  async function updateRow(id: string, patch: Partial<ProfileRow>) {
    setSavingId(id);
    setErrorMsg(null);

    const { error } = await supabase
      .from("profiles")
      .update(patch)
      .eq("id", id);

    setSavingId(null);

    if (error) {
      console.error("RoleManager: error updating profile:", error);
      setErrorMsg(error.message || "Failed to update profile.");
      return;
    }

    setRows((prev) =>
      prev.map((r) => (r.id === id ? { ...r, ...patch } : r))
    );
  }

  function formatDate(value: string | null) {
    if (!value) return "—";
    return new Date(value).toLocaleString();
  }

  return (
    <Card>
      <CardHeader className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <CardTitle>
            <span className="text-base sm:text-lg">
              User &amp; Role Management
            </span>
          </CardTitle>
          <p className="text-xs text-slate-500">
            Change staff roles and activate/deactivate accounts.
          </p>
        </div>
        {savingId && (
          <span className="text-[11px] text-emerald-600">
            Saving changes…
          </span>
        )}
      </CardHeader>

      <CardContent>
        {loading ? (
          <p className="text-sm text-slate-500">Loading profiles…</p>
        ) : rows.length === 0 ? (
          <p className="text-sm text-slate-500">
            No profiles found. Make sure new users log in at least once.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50">
                  <th className="px-3 py-2 text-left font-medium text-slate-600">
                    Name
                  </th>
                  <th className="px-3 py-2 text-left font-medium text-slate-600">
                    Role
                  </th>
                  <th className="px-3 py-2 text-left font-medium text-slate-600">
                    Active
                  </th>
                  <th className="px-3 py-2 text-left font-medium text-slate-600">
                    Created
                  </th>
                  <th className="px-3 py-2 text-right font-medium text-slate-600">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => {
                  const effectiveRole = row.role ?? "staff";
                  const isActive = row.is_active ?? false;
                  const isSaving = savingId === row.id;

                  return (
                    <tr
                      key={row.id}
                      className="border-b border-slate-100 hover:bg-slate-50"
                    >
                      <td className="px-3 py-2 whitespace-nowrap text-slate-900">
                        {row.full_name || "(no name)"}
                      </td>
                      <td className="px-3 py-2">
                        <select
                          className="w-full rounded-md border border-slate-300 bg-white px-2 py-1 text-xs shadow-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 disabled:opacity-60"
                          value={effectiveRole}
                          disabled={isSaving}
                          onChange={(e) =>
                            updateRow(row.id, { role: e.target.value })
                          }
                        >
                          {ROLE_OPTIONS.map((role) => (
                            <option key={role} value={role}>
                              {role}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="px-3 py-2">
                        <button
                          type="button"
                          disabled={isSaving}
                          onClick={() =>
                            updateRow(row.id, { is_active: !isActive })
                          }
                          className={[
                            "inline-flex items-center rounded-full px-3 py-1 text-xs font-medium shadow-sm border",
                            isActive
                              ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                              : "bg-slate-50 text-slate-500 border-slate-200",
                          ].join(" ")}
                        >
                          <span
                            className={[
                              "mr-1 h-2 w-2 rounded-full",
                              isActive ? "bg-emerald-500" : "bg-slate-300",
                            ].join(" ")}
                          />
                          {isActive ? "Active" : "Inactive"}
                        </button>
                      </td>
                      <td className="px-3 py-2 text-slate-500 whitespace-nowrap">
                        {formatDate(row.created_at)}
                      </td>
                      <td className="px-3 py-2 text-right">
                        <Button
                          size="sm"
                          variant="outline"
                          disabled={isSaving}
                          onClick={() =>
                            updateRow(row.id, {
                              role: "staff",
                              is_active: true,
                            })
                          }
                        >
                          Reset
                        </Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {errorMsg && (
          <p className="mt-3 text-xs text-red-600">
            {errorMsg}
          </p>
        )}

        <p className="mt-3 text-[11px] text-slate-400">
          Note: This page edits rows in <code>profiles</code>. Make sure your
          RLS allows admins to read and update all profiles.
        </p>
      </CardContent>
    </Card>
  );
}
