"use client";

import { getSupabaseBrowserClient } from "./client";

export async function enqueueDoctorVitalsTask(params: {
  patientId: string;
  visitId: string | null;
  vitalsId: string;
}) {
  const supabase = getSupabaseBrowserClient();

  const { error } = await supabase.from("work_queue").insert({
    patient_id: params.patientId,
    visit_id: params.visitId,
    target_module: "doctor",
    event_type: "vitals_completed",
    reference_table: "vitals",
    reference_id: params.vitalsId,
    status: "new",
    priority: 3,
  });

  if (error) {
    console.error("enqueueDoctorVitalsTask error:", error);
    throw error;
  }
}
