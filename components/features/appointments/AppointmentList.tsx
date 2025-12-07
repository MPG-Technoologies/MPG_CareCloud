"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

type Appointment = {
  id: string;
  scheduled_at: string;
  status: string | null;
  reason: string | null;
  patient_id: string | null;
  patient_full_name: string | null;
};

export function AppointmentList({ reloadKey }: { reloadKey?: number }) {
  const supabase = getSupabaseBrowserClient();
  const [rows, setRows] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  async function loadAppointments() {
    setLoading(true);
    setErrorMsg(null);

    const { data, error } = await supabase
      .from("appointments")
      .select(
        "id, scheduled_at, status, reason, patient_id, patient_full_name"
      )
      .order("scheduled_at", { ascending: false });

    if (error) {
      console.error("Error loading appointments (message):", error.message);
      console.error("Error loading appointments (full):", error);
      setErrorMsg(error.message || "Failed to load appointments.");
      setRows([]);
      setLoading(false);
      return;
    }

    setRows(data ?? []);
    setLoading(false);
  }

  useEffect(() => {
    loadAppointments();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reloadKey]);

  function formatDate(date: string) {
    if (!date) return "—";
    return new Date(date).toLocaleString();
  }

  function renderStatus(status: string | null) {
    const s = (status || "").toLowerCase();
    const base =
      "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium";

    if (s === "scheduled") {
      return (
        <span className={`${base} bg-emerald-50 text-emerald-700`}>
          scheduled
        </span>
      );
    }
    if (s === "completed") {
      return (
        <span className={`${base} bg-sky-50 text-sky-700`}>
          completed
        </span>
      );
    }
    if (s === "cancelled" || s === "canceled") {
      return (
        <span className={`${base} bg-rose-50 text-rose-700`}>
          cancelled
        </span>
      );
    }

    return (
      <span className={`${base} bg-slate-50 text-slate-600`}>
        {status || "—"}
      </span>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Appointments</CardTitle>
      </CardHeader>
      <CardContent>
        {loading ? (
          <p className="text-sm text-slate-500">Loading appointments...</p>
        ) : errorMsg ? (
          <p className="text-sm text-red-600">Error: {errorMsg}</p>
        ) : rows.length === 0 ? (
          <p className="text-sm text-slate-500">
            No appointments yet. Use the form to schedule one.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50">
                  <th className="px-3 py-2 text-left font-medium text-slate-600">
                    When
                  </th>
                  <th className="px-3 py-2 text-left font-medium text-slate-600">
                    Patient
                  </th>
                  <th className="px-3 py-2 text-left font-medium text-slate-600">
                    Reason
                  </th>
                  <th className="px-3 py-2 text-left font-medium text-slate-600">
                    Status
                  </th>
                  <th className="px-3 py-2 text-right font-medium text-slate-600">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {rows.map((a) => (
                  <tr
                    key={a.id}
                    className="border-b border-slate-100 hover:bg-slate-50"
                  >
                    <td className="px-3 py-2 text-slate-900">
                      {formatDate(a.scheduled_at)}
                    </td>
                    <td className="px-3 py-2 text-slate-900">
                      {a.patient_full_name || "—"}
                    </td>
                    <td className="px-3 py-2 text-slate-600">
                      {a.reason || "—"}
                    </td>
                    <td className="px-3 py-2">{renderStatus(a.status)}</td>
                    <td className="px-3 py-2 text-right">
                      {a.patient_id ? (
                        <Link
                          href={`/dashboard/patients/${a.patient_id}`}
                          className="inline-flex items-center rounded-md border border-slate-200 px-3 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
                        >
                          View patient
                        </Link>
                      ) : (
                        <span className="text-xs text-slate-400">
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
