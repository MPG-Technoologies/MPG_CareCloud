"use client";

import { useEffect, useState } from "react";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

type StatRow = {
  label: string;
  value: string | number;
};

type AppointmentRow = {
  id: string;
  scheduled_at: string;
  status: string | null;
};

type InvoiceRow = {
  id: string;
  status: string | null;
  created_at: string;
};

export function DashboardOverview() {
  const supabase = getSupabaseBrowserClient();

  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [patientCount, setPatientCount] = useState<number>(0);
  const [todayApptCount, setTodayApptCount] = useState<number>(0);
  const [inpatientCount, setInpatientCount] = useState<number>(0);
  const [invoiceCount, setInvoiceCount] = useState<number>(0);

  const [recentAppointments, setRecentAppointments] = useState<AppointmentRow[]>([]);
  const [recentInvoices, setRecentInvoices] = useState<InvoiceRow[]>([]);

  useEffect(() => {
    async function load() {
      try {
        setLoading(true);
        setErrorMsg(null);

        const today = new Date();
        const startOfDay = new Date(
          today.getFullYear(),
          today.getMonth(),
          today.getDate(),
          0,
          0,
          0,
          0
        );
        const endOfDay = new Date(
          today.getFullYear(),
          today.getMonth(),
          today.getDate(),
          23,
          59,
          59,
          999
        );

        const isoStart = startOfDay.toISOString();
        const isoEnd = endOfDay.toISOString();

        const [
          { count: patientsCount, error: patientsError },
          { data: todaysAppts, error: apptError },
          { data: admissionsData, error: admError },
          { count: invoicesCount, error: invError },
          { data: recentApptsData, error: recentApptsError },
          { data: recentInvData, error: recentInvError },
        ] = await Promise.all([
          // 1) Total patients
          supabase
            .from("patients")
            .select("*", { count: "exact", head: true }),

          // 2) Today s appointments
          supabase
            .from("appointments")
            .select("id, scheduled_at, status")
            .gte("scheduled_at", isoStart)
            .lte("scheduled_at", isoEnd),

          // 3) Current inpatients (no discharge date)
          supabase
            .from("admissions")
            .select("id, admission_date, discharge_date")
            .is("discharge_date", null),

          // 4) Total invoices (just a count, no money columns)
          supabase
            .from("invoices")
            .select("*", { count: "exact", head: true }),

          // 5) Recent appointments (last 5)
          supabase
            .from("appointments")
            .select("id, scheduled_at, status")
            .order("scheduled_at", { ascending: false })
            .limit(5),

          // 6) Recent invoices (last 5)
          supabase
            .from("invoices")
            .select("id, status, created_at")
            .order("created_at", { ascending: false })
            .limit(5),
        ]);

        if (patientsError) {
          console.error("Dashboard: patients count error:", patientsError.message, patientsError);
        }
        if (apptError) {
          console.error("Dashboard: todays appointments error:", apptError.message, apptError);
        }
        if (admError) {
          console.error("Dashboard: admissions error:", admError.message, admError);
        }
        if (invError) {
          console.error("Dashboard: invoices error:", invError.message, invError);
        }
        if (recentApptsError) {
          console.error("Dashboard: recent appointments error:", recentApptsError.message, recentApptsError);
        }
        if (recentInvError) {
          console.error("Dashboard: recent invoices error:", recentInvError.message, recentInvError);
        }

        const firstError =
          patientsError?.message ||
          apptError?.message ||
          admError?.message ||
          invError?.message ||
          recentApptsError?.message ||
          recentInvError?.message;

        if (firstError) {
          setErrorMsg(firstError);
        }

        // Stats
        setPatientCount(patientsCount ?? 0);
        setTodayApptCount(todaysAppts?.length ?? 0);
        setInpatientCount(admissionsData?.length ?? 0);
        setInvoiceCount(invoicesCount ?? 0);

        setRecentAppointments((recentApptsData as AppointmentRow[]) || []);
        setRecentInvoices((recentInvData as InvoiceRow[]) || []);
      } finally {
        setLoading(false);
      }
    }

    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const statItems: StatRow[] = [
    { label: "Total patients", value: patientCount },
    { label: "Today s appointments", value: todayApptCount },
    { label: "Current inpatients", value: inpatientCount },
    { label: "Total invoices", value: invoiceCount },
  ];

  function formatDateTime(iso: string) {
    try {
      return new Date(iso).toLocaleString();
    } catch {
      return iso;
    }
  }

  return (
    <div className="space-y-4">
      {/* Top stats */}
      <div className="grid gap-4 md:grid-cols-4">
        {statItems.map((s) => (
          <Card key={s.label}>
            <CardHeader className="pb-2">
              <CardTitle className="text-xs font-medium text-slate-500">
                {s.label}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-semibold text-slate-900">
                {s.value}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      {loading && (
        <p className="text-sm text-slate-500">
          Loading dashboard data…
        </p>
      )}

      {errorMsg && (
        <p className="text-xs text-red-600">
          Some dashboard data may be incomplete: {errorMsg}
        </p>
      )}

      {/* Bottom grid: recent appointments & invoices */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Recent appointments</CardTitle>
          </CardHeader>
          <CardContent>
            {recentAppointments.length === 0 ? (
              <p className="text-sm text-slate-500">
                No appointments yet.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50">
                      <th className="px-3 py-2 text-left font-medium text-slate-600">
                        Date &amp; time
                      </th>
                      <th className="px-3 py-2 text-left font-medium text-slate-600">
                        Status
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentAppointments.map((a) => (
                      <tr
                        key={a.id}
                        className="border-b border-slate-100 hover:bg-slate-50"
                      >
                        <td className="px-3 py-2 text-slate-900">
                          {formatDateTime(a.scheduled_at)}
                        </td>
                        <td className="px-3 py-2 text-slate-600">
                          {a.status ?? "—"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Recent invoices</CardTitle>
          </CardHeader>
          <CardContent>
            {recentInvoices.length === 0 ? (
              <p className="text-sm text-slate-500">
                No invoices yet.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50">
                      <th className="px-3 py-2 text-left font-medium text-slate-600">
                        Created
                      </th>
                      <th className="px-3 py-2 text-left font-medium text-slate-600">
                        Status
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentInvoices.map((inv) => (
                      <tr
                        key={inv.id}
                        className="border-b border-slate-100 hover:bg-slate-50"
                      >
                        <td className="px-3 py-2 text-slate-900">
                          {formatDateTime(inv.created_at)}
                        </td>
                        <td className="px-3 py-2 text-slate-600">
                          {inv.status ?? "—"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
