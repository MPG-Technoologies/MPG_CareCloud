"use client";

import { useEffect, useState } from "react";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { useCurrentUserRole } from "@/lib/supabase/useCurrentUserRole";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";

type Doctor = {
  id: string;
  full_name: string | null;
  email: string | null;
  role: string | null;
};

type WorkItem = {
  id: string;
  patient_id: string | null;
  visit_id: string | null;
  event_type: string;
  status: string;
  priority: number | null;
  created_at: string;
};

export function DoctorDashboard() {
  const supabase = getSupabaseBrowserClient();
  const { profile } = useCurrentUserRole();

  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [queue, setQueue] = useState<WorkItem[]>([]);
  const [loadingDoctors, setLoadingDoctors] = useState(true);
  const [loadingQueue, setLoadingQueue] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    async function loadDoctors() {
      setLoadingDoctors(true);
      const { data, error } = await supabase
        .from("profiles")
        .select("id, full_name, email, role")
        .eq("role", "doctor")
        .order("full_name", { ascending: true });

      if (error) {
        console.error("Doctor list error:", error);
        setErrorMsg(error.message || "Failed to load doctors.");
        setDoctors([]);
      } else {
        setDoctors(data || []);
      }
      setLoadingDoctors(false);
    }

    async function loadQueue() {
      setLoadingQueue(true);
      setErrorMsg(null);

      const { data, error } = await supabase
        .from("work_queue")
        .select(
          "id, patient_id, visit_id, event_type, status, priority, created_at"
        )
        .eq("target_module", "doctor")
        .eq("status", "new")
        .order("priority", { ascending: true })
        .order("created_at", { ascending: true });

      if (error) {
        console.error("Doctor queue error:", error);
        setErrorMsg(error.message || "Failed to load doctor work queue.");
        setQueue([]);
      } else {
        setQueue(data || []);
      }

      setLoadingQueue(false);
    }

    loadDoctors();
    loadQueue();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profile?.id]);

  function formatDate(value: string) {
    return new Date(value).toLocaleString();
  }

  return (
    <div className="space-y-4">
      {/* Doctors list */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Doctors</CardTitle>
          </CardHeader>
          <CardContent>
            {loadingDoctors ? (
              <p className="text-sm text-slate-500">Loading doctors…</p>
            ) : doctors.length === 0 ? (
              <p className="text-sm text-slate-500">
                No doctors found in profiles (role = &quot;doctor&quot;).
              </p>
            ) : (
              <ul className="space-y-2 text-sm">
                {doctors.map((doc) => (
                  <li
                    key={doc.id}
                    className="flex items-center justify-between rounded-md border border-slate-200 px-3 py-2"
                  >
                    <div>
                      <div className="font-medium text-slate-900">
                        {doc.full_name || "Unnamed doctor"}
                      </div>
                      <div className="text-xs text-slate-500">
                        {doc.email || "No email"}
                      </div>
                    </div>
                    <span className="rounded-full bg-emerald-50 px-2 py-1 text-[11px] font-medium text-emerald-700">
                      Doctor
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        {/* Work queue */}
        <Card>
          <CardHeader>
            <CardTitle>Doctor work queue</CardTitle>
          </CardHeader>
          <CardContent>
            {loadingQueue ? (
              <p className="text-sm text-slate-500">
                Loading patients waiting for review…
              </p>
            ) : queue.length === 0 ? (
              <p className="text-sm text-slate-500">
                No queued items for doctors right now.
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
                        Event
                      </th>
                      <th className="px-3 py-2 text-left font-medium text-slate-600">
                        Patient ID
                      </th>
                      <th className="px-3 py-2 text-left font-medium text-slate-600">
                        Visit ID
                      </th>
                      <th className="px-3 py-2 text-left font-medium text-slate-600">
                        Priority
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {queue.map((item) => (
                      <tr
                        key={item.id}
                        className="border-b border-slate-100 hover:bg-slate-50"
                      >
                        <td className="px-3 py-2 text-slate-900">
                          {formatDate(item.created_at)}
                        </td>
                        <td className="px-3 py-2 text-slate-700">
                          {item.event_type}
                        </td>
                        <td className="px-3 py-2 text-slate-700">
                          {item.patient_id ?? "—"}
                        </td>
                        <td className="px-3 py-2 text-slate-700">
                          {item.visit_id ?? "—"}
                        </td>
                        <td className="px-3 py-2 text-slate-700">
                          {item.priority ?? 3}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            {errorMsg && (
              <p className="mt-2 text-xs text-red-600">Error: {errorMsg}</p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
