"use client";

import { useEffect, useState, FormEvent } from "react";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

type PatientOption = {
  id: string;
  first_name: string | null;
  last_name: string | null;
};

function formatPatientName(p: PatientOption) {
  const parts = [p.first_name, p.last_name].filter(Boolean);
  return parts.length ? parts.join(" ") : `Patient ${p.id.slice(0, 8)}`;
}

export function AppointmentForm({ onCreated }: { onCreated?: () => void }) {
  const supabase = getSupabaseBrowserClient();

  const [patients, setPatients] = useState<PatientOption[]>([]);
  const [selectedPatientId, setSelectedPatientId] = useState("");
  const [scheduledAt, setScheduledAt] = useState("");
  const [reason, setReason] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    async function loadPatients() {
      const { data, error } = await supabase
        .from("patients")
        .select("id, first_name, last_name")
        .order("created_at", { ascending: false });

      if (error) {
        console.error("Error loading patients for appointment form:", error);
        return;
      }

      setPatients(data ?? []);
    }

    loadPatients();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setErrorMsg(null);

    if (!selectedPatientId) {
      setLoading(false);
      setErrorMsg("Please select a patient.");
      return;
    }

    const patient = patients.find((p) => p.id === selectedPatientId);
    if (!patient) {
      setLoading(false);
      setErrorMsg("Selected patient not found.");
      return;
    }

    const patient_full_name = formatPatientName(patient);

    // Basic validation for datetime
    if (!scheduledAt) {
      setLoading(false);
      setErrorMsg("Please choose a date & time.");
      return;
    }

    const isoDate = new Date(scheduledAt).toISOString();

    const { error } = await supabase.from("appointments").insert({
      patient_id: selectedPatientId,
      patient_full_name,
      scheduled_at: isoDate,
      reason: reason || null,
      status: "scheduled",
    });

    setLoading(false);

    if (error) {
      console.error("Error creating appointment:", error);
      setErrorMsg(error.message || "Failed to create appointment.");
      return;
    }

    setSelectedPatientId("");
    setScheduledAt("");
    setReason("");
    onCreated?.();
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>New Appointment</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Patient selection */}
          <div className="space-y-1">
            <label className="block text-sm font-medium text-slate-700">
              Patient
            </label>
            <select
              className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              value={selectedPatientId}
              onChange={(e) => setSelectedPatientId(e.target.value)}
              required
            >
              <option value="">Select a patient…</option>
              {patients.map((p) => (
                <option key={p.id} value={p.id}>
                  {formatPatientName(p)}
                </option>
              ))}
            </select>
            <p className="text-xs text-slate-500">
              Patients come from the Patients module.
            </p>
          </div>

          {/* Date & time */}
          <div className="space-y-1">
            <label className="block text-sm font-medium text-slate-700">
              Date &amp; time
            </label>
            <input
              type="datetime-local"
              className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              value={scheduledAt}
              onChange={(e) => setScheduledAt(e.target.value)}
              required
            />
          </div>

          {/* Reason */}
          <div className="space-y-1">
            <label className="block text-sm font-medium text-slate-700">
              Reason (optional)
            </label>
            <textarea
              className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              rows={3}
              placeholder="e.g. Follow-up, lab results, consultation..."
              value={reason}
              onChange={(e) => setReason(e.target.value)}
            />
          </div>

          {errorMsg && (
            <p className="text-sm text-red-600">{errorMsg}</p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center rounded-md bg-emerald-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-emerald-700 disabled:opacity-60"
          >
            {loading ? "Saving..." : "Save appointment"}
          </button>
        </form>
      </CardContent>
    </Card>
  );
}
