"use client";

import { useEffect, useState } from "react";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import Link from "next/link";

type Patient = {
  id: string;
  first_name: string | null;
  last_name: string | null;
  sex: string | null;
  date_of_birth: string | null;
  created_at: string;
};

export function PatientList({ reloadKey }: { reloadKey?: number }) {
  const supabase = getSupabaseBrowserClient();
  const [patients, setPatients] = useState<Patient[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  async function loadPatients() {
    setLoading(true);
    setErrorMsg(null);

    const { data, error } = await supabase
      .from("patients")
      .select("id, first_name, last_name, sex, date_of_birth, created_at")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error loading patients (message):", error.message);
      console.error("Error loading patients (full):", error);
      setErrorMsg(error.message || "Failed to load patients.");
      setPatients([]);
      setLoading(false);
      return;
    }

    setPatients(data ?? []);
    setLoading(false);
  }

  useEffect(() => {
    loadPatients();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reloadKey]);

  function formatName(p: Patient) {
    const parts = [p.first_name, p.last_name].filter(Boolean);
    if (parts.length) return parts.join(" ");
    return `Patient ${p.id.slice(0, 8)}`;
  }

  function formatDate(date: string | null) {
    if (!date) return "—";
    return new Date(date).toLocaleDateString();
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Patients</CardTitle>
      </CardHeader>
      <CardContent>
        {loading ? (
          <p className="text-sm text-slate-500">Loading patients...</p>
        ) : errorMsg ? (
          <p className="text-sm text-red-600">Error: {errorMsg}</p>
        ) : patients.length === 0 ? (
          <p className="text-sm text-slate-500">
            No patients yet. Use the form to register a new patient.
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
                    Sex
                  </th>
                  <th className="px-3 py-2 text-left font-medium text-slate-600">
                    Date of birth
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
                {patients.map((p) => (
                  <tr
                    key={p.id}
                    className="border-b border-slate-100 hover:bg-slate-50"
                  >
                    <td className="px-3 py-2 text-slate-900">
                      {formatName(p)}
                    </td>
                    <td className="px-3 py-2 text-slate-600">
                      {p.sex ?? "—"}
                    </td>
                    <td className="px-3 py-2 text-slate-600">
                      {formatDate(p.date_of_birth)}
                    </td>
                    <td className="px-3 py-2 text-slate-600">
                      {formatDate(p.created_at)}
                    </td>
                    <td className="px-3 py-2 text-right">
                      <Link
                        href={`/dashboard/patients/${p.id}`}
                        className="inline-flex items-center rounded-md border border-slate-200 px-3 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
                      >
                        View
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
