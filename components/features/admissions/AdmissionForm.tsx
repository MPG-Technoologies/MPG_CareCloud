"use client";

import React, { FormEvent, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TextInput } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";

type AdmissionFormProps = {
  onCreated?: () => void;
};

export function AdmissionForm({ onCreated }: AdmissionFormProps) {
  const supabase = getSupabaseBrowserClient();

  const [patientName, setPatientName] = useState("");
  const [admissionDate, setAdmissionDate] = useState("");
  const [ward, setWard] = useState("");
  const [room, setRoom] = useState("");
  const [bed, setBed] = useState("");
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [rawError, setRawError] = useState<any>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setErrorMsg(null);
    setRawError(null);

    const payload = {
      patient_full_name: patientName.trim(),
      admission_date: admissionDate
        ? new Date(admissionDate).toISOString()
        : null,
      ward: ward.trim() || null,
      room: room.trim() || null,
      bed: bed.trim() || null,
    };

    console.log("🔎 Creating admission with payload:", payload);

    const { error } = await supabase.from("admissions").insert(payload);

    setSaving(false);

    if (error) {
      console.error("Error creating admission (message):", error.message);
      console.error("Error creating admission (full):", error);
      setErrorMsg(error.message || "Failed to create admission.");
      setRawError(error);
      return;
    }

    setPatientName("");
    setAdmissionDate("");
    setWard("");
    setRoom("");
    setBed("");

    if (onCreated) onCreated();
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>New admission</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-3">
          <TextInput
            label="Patient full name"
            name="patient_full_name"
            value={patientName}
            onChange={(e) => setPatientName(e.target.value)}
            placeholder="e.g. Juan Dela Cruz"
            required
          />
          <TextInput
            label="Admission date & time"
            name="admission_date"
            type="datetime-local"
            value={admissionDate}
            onChange={(e) => setAdmissionDate(e.target.value)}
            required
          />
          <div className="grid gap-3 grid-cols-1 sm:grid-cols-3">
            <TextInput
              label="Ward"
              name="ward"
              value={ward}
              onChange={(e) => setWard(e.target.value)}
              placeholder="e.g. Medical"
            />
            <TextInput
              label="Room"
              name="room"
              value={room}
              onChange={(e) => setRoom(e.target.value)}
              placeholder="e.g. 302A"
            />
            <TextInput
              label="Bed"
              name="bed"
              value={bed}
              onChange={(e) => setBed(e.target.value)}
              placeholder="e.g. 1"
            />
          </div>
          {errorMsg && (
            <div className="space-y-1">
              <p className="text-sm text-red-600">Error: {errorMsg}</p>
              {rawError && (
                <pre className="text-[10px] bg-red-50 text-red-800 p-2 rounded border border-red-200 overflow-x-auto">
                  {JSON.stringify(rawError, null, 2)}
                </pre>
              )}
            </div>
          )}
          <div className="flex justify-end">
            <Button type="submit" disabled={saving}>
              {saving ? "Saving..." : "Admit patient"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
