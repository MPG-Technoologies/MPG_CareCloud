"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

type AdmissionRow = {
  id: string;
  admission_date: string;
  discharge_date: string | null;
  ward: string | null;
  room: string | null;
  bed: string | null;
  status: string;
  patient_full_name: string | null;
  patient_id: string | null;
};

export function AdmissionList({ refreshKey }: { refreshKey?: number }) {
  const supabase = getSupabaseBrowserClient();
  const [rows, setRows] = useState<AdmissionRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  async function loadAdmissions() {
    setLoading(true);
    setErrorMsg(null);

    const { data, error } = await supabase
      .from("admissions")
      .select(
        "id, admission_date, discharge_date, ward, room, bed, status, patient_full_name, patient_id"
      )
      .order("admission_date", { ascending: false });

    if (error) {
      console.error("Error loading admissions (message):", error.message);
      console.error("Error loading admissions (full):", error);
      setErrorMsg(error.message || "Failed to load admissions.");
      setRows([]);
    } else {
      setRows(data ?? []);
    }

    setLoading(false);
  }

  useEffect(() => {
    loadAdmissions();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [refreshKey]);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Admissions</CardTitle>
      </CardHeader>
      <CardContent>
        {loading ? (
          <p className="text-sm text-slate-500">Loading admissions...</p>
        ) : errorMsg ? (
          <p className="text-sm text-red-600">Error: {errorMsg}</p>
        ) : rows.length === 0 ? (
          <p className="text-sm text-slate-500">No admissions.</p>
        ) : (
          <div className="border border-slate-200 rounded-md overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-xs text-slate-500">
                <tr>
                  <th className="px-3 py-2 text-left">Patient</th>
                  <th className="px-3 py-2 text-left">Dates</th>
                  <th className="px-3 py-2 text-left">Location</th>
                  <th className="px-3 py-2 text-left">Status</th>
                  <th className="px-3 py-2 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr
                    key={r.id}
                    className="border-t border-slate-100 hover:bg-slate-50"
                  >
                    <td className="px-3 py-2 align-middle">
                      <div className="text-sm text-slate-900">
                        {r.patient_full_name ?? "Unnamed patient"}
                      </div>
                      {r.patient_id && (
                        <div className="text-[11px] text-slate-400">
                          ID: {r.patient_id.slice(0, 8)}
                        </div>
                      )}
                    </td>
                    <td className="px-3 py-2 align-middle text-xs text-slate-600">
                      <div>
                        Admitted:{" "}
                        {new Date(r.admission_date).toLocaleString()}
                      </div>
                      {r.discharge_date && (
                        <div className="text-xs text-slate-500">
                          Discharged:{" "}
                          {new Date(r.discharge_date).toLocaleString()}
                        </div>
                      )}
                    </td>
                    <td className="px-3 py-2 align-middle text-xs text-slate-600">
                      {r.ward && <div>Ward: {r.ward}</div>}
                      {r.room && <div>Room: {r.room}</div>}
                      {r.bed && <div>Bed: {r.bed}</div>}
                    </td>
                    <td className="px-3 py-2 align-middle text-xs text-emerald-700">
                      {r.status}
                    </td>
                    <td className="px-3 py-2 align-middle text-right">
                      {r.patient_id ? (
                        <Link
                          href={`/dashboard/patients/${r.patient_id}`}
                          className="inline-flex items-center rounded-md border border-slate-300 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                        >
                          View patient
                        </Link>
                      ) : (
                        <span className="text-[11px] text-slate-400">
                          No patient link
                        </span>
                      )}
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
