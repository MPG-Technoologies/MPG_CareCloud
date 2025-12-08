"use client";

import React, { FormEvent, useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";

type AdmissionFormProps = {
  onCreated?: () => void;
};

type Patient = {
  id: string;
  first_name: string | null;
  last_name: string | null;
};

type Doctor = {
  id: string;
  full_name: string | null;
  role?: string | null;
};

type Ward = {
  id: string;
  name: string;
};

type Room = {
  id: string;
  ward_id: string;
  room_number: string;
};

type Bed = {
  id: string;
  room_id: string;
  bed_label: string | null;
  status: string | null;
};

function formatPatientName(p: Patient) {
  const parts = [p.first_name, p.last_name].filter(Boolean);
  return parts.length ? parts.join(" ") : "Unnamed patient";
}

export function AdmissionForm({ onCreated }: AdmissionFormProps) {
  const supabase = getSupabaseBrowserClient();

  const [patients, setPatients] = useState<Patient[]>([]);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [wards, setWards] = useState<Ward[]>([]);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [beds, setBeds] = useState<Bed[]>([]);

  const [patientId, setPatientId] = useState("");
  const [doctorId, setDoctorId] = useState("");
  const [wardId, setWardId] = useState("");
  const [roomId, setRoomId] = useState("");
  const [bedId, setBedId] = useState("");

  const [admissionDate, setAdmissionDate] = useState("");
  const [diagnosis, setDiagnosis] = useState("");
  const [loading, setLoading] = useState(false);
  const [loadingRefs, setLoadingRefs] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Derived lists for cascading selects
  const filteredRooms = rooms.filter((r) => r.ward_id === wardId);
  const filteredBeds = beds.filter(
    (b) => b.room_id === roomId && (b.status === "available" || !b.status)
  );

  // Load reference data: patients, doctors, wards, rooms, beds
  useEffect(() => {
    async function loadRefs() {
      setLoadingRefs(true);
      setErrorMsg(null);

      const [
        { data: patientData, error: patientError },
        { data: doctorData, error: doctorError },
        { data: wardData, error: wardError },
        { data: roomData, error: roomError },
        { data: bedData, error: bedError },
      ] = await Promise.all([
        supabase
          .from("patients")
          .select("id, first_name, last_name")
          .order("created_at", { ascending: false }),
        supabase
          .from("profiles")
          .select("id, full_name, role"),
        supabase
          .from("wards")
          .select("id, name")
          .order("name", { ascending: true }),
        supabase
          .from("rooms")
          .select("id, ward_id, room_number")
          .order("room_number", { ascending: true }),
        supabase
          .from("beds")
          .select("id, room_id, bed_label, status")
          .order("bed_label", { ascending: true }),
      ]);

      // Log each error individually so we can see exactly what broke
      if (patientError) {
        console.error(
          "AdmissionForm: error loading patients:",
          patientError.message,
          patientError
        );
      }
      if (doctorError) {
        console.error(
          "AdmissionForm: error loading doctors:",
          doctorError.message,
          doctorError
        );
      }
      if (wardError) {
        console.error(
          "AdmissionForm: error loading wards:",
          wardError.message,
          wardError
        );
      }
      if (roomError) {
        console.error(
          "AdmissionForm: error loading rooms:",
          roomError.message,
          roomError
        );
      }
      if (bedError) {
        console.error(
          "AdmissionForm: error loading beds:",
          bedError.message,
          bedError
        );
      }

      const firstError =
        patientError?.message ||
        doctorError?.message ||
        wardError?.message ||
        roomError?.message ||
        bedError?.message;

      if (firstError) {
        console.error("Admission refs error (message):", firstError);
        setErrorMsg(firstError);
        setLoadingRefs(false);
        return;
      }

      setPatients((patientData as Patient[]) || []);
      setDoctors((doctorData as Doctor[]) || []);
      setWards((wardData as Ward[]) || []);
      setRooms((roomData as Room[]) || []);
      setBeds((bedData as Bed[]) || []);
      setLoadingRefs(false);
    }

    loadRefs();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (!patientId) {
      setErrorMsg("Please select a patient.");
      return;
    }
    if (!doctorId) {
      setErrorMsg("Please select an admitting doctor.");
      return;
    }
    if (!wardId || !roomId || !bedId) {
      setErrorMsg("Please select a ward, room, and bed.");
      return;
    }

    const wardObj = wards.find((w) => w.id === wardId) || null;
    const roomObj = rooms.find((r) => r.id === roomId) || null;
    const bedObj = beds.find((b) => b.id === bedId) || null;

    const wardName = wardObj?.name ?? "";
    const roomNumber = roomObj?.room_number ?? "";
    const bedLabel = bedObj?.bed_label ?? "";

    if (!admissionDate) {
      setErrorMsg("Please set an admission date/time.");
      return;
    }

    setLoading(true);

    try {
      // 1) Create admission row (compatible with existing schema)
      const { error: admissionError } = await supabase.from("admissions").insert([
        {
          patient_id: patientId,
          admitting_doctor_id: doctorId,
          ward: wardName,
          room: roomNumber,
          bed: bedLabel,
          admission_date: admissionDate,
          diagnosis: diagnosis || null,
        },
      ]);

      if (admissionError) {
        console.error(
          "Error creating admission (message):",
          admissionError.message
        );
        console.error("Error creating admission (full):", admissionError);
        setErrorMsg(admissionError.message || "Failed to create admission.");
        setLoading(false);
        return;
      }

      // 2) Mark bed as occupied (soft fail if something goes wrong)
      if (bedId) {
        const { error: bedUpdateError } = await supabase
          .from("beds")
          .update({ status: "occupied" })
          .eq("id", bedId);

        if (bedUpdateError) {
          console.error("Warning: bed update failed:", bedUpdateError);
        }
      }

      setSuccessMsg("Admission created successfully.");
      setAdmissionDate("");
      setDiagnosis("");
      setWardId("");
      setRoomId("");
      setBedId("");

      if (onCreated) {
        onCreated();
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>New Admission</CardTitle>
      </CardHeader>
      <CardContent>
        {loadingRefs ? (
          <p className="text-sm text-slate-500">Loading reference data…</p>
        ) : (
          <form className="space-y-3" onSubmit={handleSubmit}>
            {/* Patient */}
            <div className="space-y-1">
              <label className="block text-xs font-medium text-slate-600">
                Patient
              </label>
              <select
                className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                value={patientId}
                onChange={(e) => setPatientId(e.target.value)}
              >
                <option value="">Select patient…</option>
                {patients.map((p) => (
                  <option key={p.id} value={p.id}>
                    {formatPatientName(p)} ({p.id.slice(0, 8)})
                  </option>
                ))}
              </select>
            </div>

            {/* Doctor */}
            <div className="space-y-1">
              <label className="block text-xs font-medium text-slate-600">
                Admitting doctor
              </label>
              <select
                className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                value={doctorId}
                onChange={(e) => setDoctorId(e.target.value)}
              >
                <option value="">Select doctor…</option>
                {doctors.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.full_name || d.id.slice(0, 8)}{" "}
                    {d.role ? `(${d.role})` : ""}
                  </option>
                ))}
              </select>
            </div>

            {/* Ward / Room / Bed */}
            <div className="grid gap-2 md:grid-cols-3">
              <div className="space-y-1">
                <label className="block text-xs font-medium text-slate-600">
                  Ward
                </label>
                <select
                  className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  value={wardId}
                  onChange={(e) => {
                    setWardId(e.target.value);
                    setRoomId("");
                    setBedId("");
                  }}
                >
                  <option value="">Select ward…</option>
                  {wards.map((w) => (
                    <option key={w.id} value={w.id}>
                      {w.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-medium text-slate-600">
                  Room
                </label>
                <select
                  className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  value={roomId}
                  onChange={(e) => {
                    setRoomId(e.target.value);
                    setBedId("");
                  }}
                  disabled={!wardId}
                >
                  <option value="">Select room…</option>
                  {filteredRooms.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.room_number}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-medium text-slate-600">
                  Bed
                </label>
                <select
                  className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  value={bedId}
                  onChange={(e) => setBedId(e.target.value)}
                  disabled={!roomId}
                >
                  <option value="">Select bed…</option>
                  {filteredBeds.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.bed_label || "Bed"}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Admission date/time */}
            <div className="space-y-1">
              <label className="block text-xs font-medium text-slate-600">
                Admission date &amp; time
              </label>
              <Input
                type="datetime-local"
                value={admissionDate}
                onChange={(e) => setAdmissionDate(e.target.value)}
                required
              />
            </div>

            {/* Diagnosis */}
            <div className="space-y-1">
              <label className="block text-xs font-medium text-slate-600">
                Diagnosis / notes
              </label>
              <textarea
                className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                rows={3}
                value={diagnosis}
                onChange={(e) => setDiagnosis(e.target.value)}
                placeholder="Optional diagnosis or clinical notes…"
              />
            </div>

            {errorMsg && (
              <p className="text-xs text-red-600">{errorMsg}</p>
            )}
            {successMsg && (
              <p className="text-xs text-emerald-600">{successMsg}</p>
            )}

            <Button type="submit" disabled={loading || loadingRefs} className="w-full">
              {loading ? "Creating admission..." : "Create admission"}
            </Button>
          </form>
        )}
      </CardContent>
    </Card>
  );
}
