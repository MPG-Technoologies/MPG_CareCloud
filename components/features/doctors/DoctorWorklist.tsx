"use client";

import { useEffect, useMemo, useState } from "react";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

type Doctor = {
  id: string;
  full_name: string | null;
  specialty: string | null;
  role: string | null;
  is_active: boolean | null;
};

type Visit = {
  id: string;
  patient_id: string | null;
  status: string | null;
  chief_complaint: string | null;
  notes: string | null;
  created_at: string;
};

type WorkItem = {
  id: string;
  patient_id: string | null;
  visit_id: string | null;
  target_module: string | null;
  event_type: string | null;
  reference_table: string | null;
  reference_id: string | null;
  status: string | null;
  priority: number | null;
  created_at: string;
};

type Patient = {
  id: string;
  full_name: string | null;
  first_name: string | null;
  last_name: string | null;
};

type Props = {
  selectedDoctorId: string | null;
  onChangeDoctor: (id: string | null) => void;
};

export function DoctorWorklist({ selectedDoctorId, onChangeDoctor }: Props) {
  const supabase = getSupabaseBrowserClient();

  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [visits, setVisits] = useState<Visit[]>([]);
  const [queueItems, setQueueItems] = useState<WorkItem[]>([]);
  const [patientMap, setPatientMap] = useState<Record<string, Patient>>({});
  const [loadingDoctors, setLoadingDoctors] = useState(true);
  const [loadingDetails, setLoadingDetails] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Load doctors list
  useEffect(() => {
    async function loadDoctors() {
      setLoadingDoctors(true);
      setErrorMsg(null);

      const { data, error } = await supabase
        .from("profiles")
        .select("id, full_name, specialty, role, is_active")
        .eq("role", "doctor")
        .eq("is_active", true)
        .order("full_name", { ascending: true });

      if (error) {
        console.error("DoctorWorklist: error loading doctors:", error);
        setErrorMsg(error.message || "Failed to load doctors.");
        setDoctors([]);
      } else {
        setDoctors(data || []);
        if (!selectedDoctorId && data && data.length > 0) {
          onChangeDoctor(data[0].id);
        }
      }

      setLoadingDoctors(false);
    }

    loadDoctors();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Helper: format patient name from patientMap
  function getPatientName(patientId: string | null) {
    if (!patientId) return "Unknown patient";
    const p = patientMap[patientId];
    if (!p) return patientId;
    if (p.full_name) return p.full_name;
    const parts = [p.first_name, p.last_name].filter(Boolean);
    return parts.length ? parts.join(" ") : patientId;
  }

  // Load visits + work_queue for selected doctor
  useEffect(() => {
    if (!selectedDoctorId) {
      setVisits([]);
      setQueueItems([]);
      setPatientMap({});
      return;
    }

    async function loadDetails() {
      setLoadingDetails(true);
      setErrorMsg(null);

      const [
        { data: visitsData, error: visitsError },
        { data: queueData, error: queueError },
      ] = await Promise.all([
        supabase
          .from("visits")
          .select("id, patient_id, status, chief_complaint, notes, created_at")
          .eq("doctor_id", selectedDoctorId)
          .order("created_at", { ascending: false })
          .limit(30),
        supabase
          .from("work_queue")
          .select(
            "id, patient_id, visit_id, target_module, event_type, reference_table, reference_id, status, priority, created_at"
          )
          .eq("target_module", "doctor")
          .in("status", ["new", "in_progress"])
          .or(
            `assigned_to_profile_id.eq.${selectedDoctorId},assigned_to_profile_id.is.null`
          )
          .order("created_at", { ascending: true }),
      ]);

      const firstError = visitsError?.message || queueError?.message;
      if (firstError) {
        console.error("DoctorWorklist: error loading details:", {
          visitsError,
          queueError,
        });
        setErrorMsg(firstError);
        setVisits([]);
        setQueueItems([]);
        setPatientMap({});
        setLoadingDetails(false);
        return;
      }

      const safeVisits = visitsData || [];
      const safeQueue = queueData || [];

      setVisits(safeVisits);
      setQueueItems(safeQueue);

      // Load patient names in a second step
      const patientIds = Array.from(
        new Set(
          [...safeVisits, ...safeQueue]
            .map((r) => r.patient_id)
            .filter((id): id is string => Boolean(id))
        )
      );

      if (patientIds.length === 0) {
        setPatientMap({});
        setLoadingDetails(false);
        return;
      }

      const { data: patientsData, error: patientsError } = await supabase
        .from("patients")
        .select("id, full_name, first_name, last_name")
        .in("id", patientIds);

      if (patientsError) {
        console.error("DoctorWorklist: error loading patient names:", patientsError);
        setPatientMap({});
      } else {
        const map: Record<string, Patient> = {};
        (patientsData || []).forEach((p) => {
          map[p.id] = p;
        });
        setPatientMap(map);
      }

      setLoadingDetails(false);
    }

    loadDetails();
  }, [selectedDoctorId, supabase]);

  async function handleMarkQueueDone(id: string) {
    const { error } = await supabase
      .from("work_queue")
      .update({ status: "done" })
      .eq("id", id);

    if (error) {
      console.error("DoctorWorklist: failed to mark queue item done:", error);
      alert(error.message || "Failed to update task.");
      return;
    }

    setQueueItems((items) => items.filter((i) => i.id !== id));
  }

  const currentDoctor = useMemo(
    () => doctors.find((d) => d.id === selectedDoctorId) || null,
    [doctors, selectedDoctorId]
  );

  return (
    <div className="grid gap-4 lg:grid-cols-[260px,minmax(0,1fr)]">
      {/* Left: doctor list */}
      <Card className="h-fit">
        <CardHeader>
          <CardTitle className="text-sm">Doctors</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {loadingDoctors && (
            <p className="text-xs text-slate-500">Loading doctors…</p>
          )}

          {!loadingDoctors && doctors.length === 0 && (
            <p className="text-xs text-slate-500">
              No doctors found. Make sure your <code>profiles</code> table has
              rows with <code>role = &quot;doctor&quot;</code>.
            </p>
          )}

          <div className="flex flex-col gap-1">
            {doctors.map((doc) => {
              const active = doc.id === selectedDoctorId;
              return (
                <button
                  key={doc.id}
                  type="button"
                  onClick={() => onChangeDoctor(doc.id)}
                  className={[
                    "w-full text-left px-3 py-2 rounded-md border text-xs",
                    active
                      ? "border-emerald-500 bg-emerald-50 text-emerald-800"
                      : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50",
                  ].join(" ")}
                >
                  <div className="font-medium">
                    {doc.full_name || "Unnamed doctor"}
                  </div>
                  <div className="text-[11px] text-slate-500">
                    {doc.specialty || "General"}
                  </div>
                </button>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Right: doctor workload */}
      <div className="space-y-4">
        {currentDoctor ? (
          <div className="text-xs text-slate-500">
            Viewing workload for{" "}
            <span className="font-semibold text-slate-800">
              {currentDoctor.full_name || "Unnamed doctor"}
            </span>
            {currentDoctor.specialty && ` · ${currentDoctor.specialty}`}
          </div>
        ) : null}

        {errorMsg && (
          <Card>
            <CardContent className="py-3">
              <p className="text-sm text-red-600">Error: {errorMsg}</p>
            </CardContent>
          </Card>
        )}

        {/* Work queue */}
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Waiting patients (work queue)</CardTitle>
          </CardHeader>
          <CardContent>
            {loadingDetails && (
              <p className="text-xs text-slate-500">Loading work queue…</p>
            )}

            {!loadingDetails && queueItems.length === 0 && (
              <p className="text-xs text-slate-500">
                No active tasks for this doctor.
              </p>
            )}

            {queueItems.length > 0 && (
              <div className="overflow-x-auto">
                <table className="min-w-full text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50">
                      <th className="px-2 py-1 text-left font-medium text-slate-600">
                        Created
                      </th>
                      <th className="px-2 py-1 text-left font-medium text-slate-600">
                        Patient
                      </th>
                      <th className="px-2 py-1 text-left font-medium text-slate-600">
                        Event
                      </th>
                      <th className="px-2 py-1 text-left font-medium text-slate-600">
                        Status
                      </th>
                      <th className="px-2 py-1 text-left font-medium text-slate-600">
                        Priority
                      </th>
                      <th className="px-2 py-1" />
                    </tr>
                  </thead>
                  <tbody>
                    {queueItems.map((item) => (
                      <tr
                        key={item.id}
                        className="border-b border-slate-100 hover:bg-slate-50"
                      >
                        <td className="px-2 py-1 text-slate-700">
                          {new Date(item.created_at).toLocaleString()}
                        </td>
                        <td className="px-2 py-1 text-slate-700">
                          {getPatientName(item.patient_id)}
                        </td>
                        <td className="px-2 py-1 text-slate-600">
                          {item.event_type || "—"}
                        </td>
                        <td className="px-2 py-1">
                          <span className="inline-flex items-center rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700">
                            {item.status || "new"}
                          </span>
                        </td>
                        <td className="px-2 py-1 text-slate-600">
                          {item.priority ?? "—"}
                        </td>
                        <td className="px-2 py-1 text-right">
                          <Button
                            size="sm"
                            variant="secondary"
                            onClick={() => handleMarkQueueDone(item.id)}
                          >
                            Done
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Recent visits */}
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Recent visits</CardTitle>
          </CardHeader>
          <CardContent>
            {loadingDetails && (
              <p className="text-xs text-slate-500">Loading visits…</p>
            )}

            {!loadingDetails && visits.length === 0 && (
              <p className="text-xs text-slate-500">
                No visits recorded for this doctor yet.
              </p>
            )}

            {visits.length > 0 && (
              <div className="overflow-x-auto">
                <table className="min-w-full text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50">
                      <th className="px-2 py-1 text-left font-medium text-slate-600">
                        Date
                      </th>
                      <th className="px-2 py-1 text-left font-medium text-slate-600">
                        Patient
                      </th>
                      <th className="px-2 py-1 text-left font-medium text-slate-600">
                        Status
                      </th>
                      <th className="px-2 py-1 text-left font-medium text-slate-600">
                        Chief complaint
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {visits.map((v) => (
                      <tr
                        key={v.id}
                        className="border-b border-slate-100 hover:bg-slate-50"
                      >
                        <td className="px-2 py-1 text-slate-700">
                          {new Date(v.created_at).toLocaleString()}
                        </td>
                        <td className="px-2 py-1 text-slate-700">
                          {getPatientName(v.patient_id)}
                        </td>
                        <td className="px-2 py-1 text-slate-600">
                          {v.status || "open"}
                        </td>
                        <td className="px-2 py-1 text-slate-600 max-w-xs truncate">
                          {v.chief_complaint || "—"}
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
