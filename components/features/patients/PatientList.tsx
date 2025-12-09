"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

type PatientRow = {
  id: string;
  first_name: string | null;
  last_name: string | null;
  sex: string | null;
  date_of_birth: string | null;
  phone: string | null;
  email: string | null;
  address: string | null;
  created_at: string;
};

type Props = {
  reloadKey: number;
};

export function PatientList({ reloadKey }: Props) {
  const supabase = getSupabaseBrowserClient();

  const [patients, setPatients] = useState<PatientRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [sexFilter, setSexFilter] = useState<"all" | "M" | "F">("all");

  useEffect(() => {
    let isMounted = true;

    async function loadPatients() {
      setLoading(true);
      setErrorMsg(null);

      const { data, error } = await supabase
        .from("patients")
        .select(
          "id, first_name, last_name, sex, date_of_birth, phone, email, address, created_at"
        )
        .order("created_at", { ascending: false });

      if (!isMounted) return;

      if (error) {
        console.error("Error loading patients:", error);
        setErrorMsg(error.message || "Failed to load patients.");
        setPatients([]);
      } else {
        setPatients((data ?? []) as PatientRow[]);
      }

      setLoading(false);
    }

    loadPatients();

    return () => {
      isMounted = false;
    };
  }, [reloadKey, supabase]);

  function formatName(p: PatientRow) {
    const parts = [p.first_name, p.last_name].filter(Boolean);
    if (parts.length === 0) return "Unnamed patient";
    return parts.join(" ");
  }

  function formatDate(value: string | null) {
    if (!value) return "—";
    return new Date(value).toLocaleDateString();
  }

  const filteredPatients = useMemo(() => {
    const term = search.trim().toLowerCase();

    return patients.filter((p) => {
      if (sexFilter !== "all" && (p.sex ?? "") !== sexFilter) {
        return false;
      }

      if (!term) return true;

      const name = formatName(p).toLowerCase();
      const id = p.id.toLowerCase();
      const email = (p.email ?? "").toLowerCase();
      const phone = (p.phone ?? "").toLowerCase();

      return (
        name.includes(term) ||
        id.includes(term) ||
        email.includes(term) ||
        phone.includes(term)
      );
    });
  }, [patients, search, sexFilter]);

  return (
    <Card>
      <CardHeader className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <CardTitle className="text-base sm:text-lg">
            Patients
          </CardTitle>
          <span className="text-xs text-slate-500">
            {patients.length} total
          </span>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, ID, email, phone…"
            className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-xs sm:text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />

          <select
            value={sexFilter}
            onChange={(e) =>
              setSexFilter(e.target.value as "all" | "M" | "F")
            }
            className="w-full sm:w-40 rounded-md border border-slate-300 bg-white px-3 py-2 text-xs sm:text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
          >
            <option value="all">All sexes</option>
            <option value="M">Male only</option>
            <option value="F">Female only</option>
          </select>
        </div>
      </CardHeader>

      <CardContent>
        {loading ? (
          <p className="text-sm text-slate-500">Loading patients…</p>
        ) : errorMsg ? (
          <p className="text-sm text-red-600">Error: {errorMsg}</p>
        ) : filteredPatients.length === 0 ? (
          <p className="text-sm text-slate-500">
            No patients match your filters.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50">
                  <th className="px-3 py-2 text-left font-medium text-slate-600">
                    Name
                  </th>
                  <th className="px-3 py-2 text-left font-medium text-slate-600">
                    Sex
                  </th>
                  <th className="px-3 py-2 text-left font-medium text-slate-600">
                    DOB
                  </th>
                  <th className="px-3 py-2 text-left font-medium text-slate-600">
                    Contact
                  </th>
                  <th className="px-3 py-2 text-left font-medium text-slate-600">
                    Registered
                  </th>
                  <th className="px-3 py-2 text-right font-medium text-slate-600">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {filteredPatients.map((p) => (
                  <tr
                    key={p.id}
                    className="border-b border-slate-100 hover:bg-slate-50"
                  >
                    <td className="px-3 py-2 whitespace-nowrap text-slate-900">
                      {formatName(p)}
                    </td>
                    <td className="px-3 py-2 text-slate-600">
                      {p.sex ?? "—"}
                    </td>
                    <td className="px-3 py-2 text-slate-600">
                      {formatDate(p.date_of_birth)}
                    </td>
                    <td className="px-3 py-2 text-slate-600">
                      <div className="flex flex-col">
                        {p.phone && (
                          <span className="truncate">{p.phone}</span>
                        )}
                        {p.email && (
                          <span className="truncate text-[11px] text-slate-500">
                            {p.email}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-3 py-2 text-slate-500 whitespace-nowrap">
                      {formatDate(p.created_at)}
                    </td>
                    <td className="px-3 py-2 text-right">
                      <Link href={`/dashboard/patients/${p.id}`}>
                        <Button size="sm" variant="outline">
                          View
                        </Button>
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
