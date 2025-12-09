"use client";

import { FormEvent, useState } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { enqueueDoctorVitalsTask } from "@/lib/supabase/workQueue";

type VitalsFormProps = {
  patientId: string;
  visitId?: string | null;
  onSaved?: () => void;
};

export function VitalsForm({ patientId, visitId = null, onSaved }: VitalsFormProps) {
  const supabase = getSupabaseBrowserClient();

  const [systolic, setSystolic] = useState("");
  const [diastolic, setDiastolic] = useState("");
  const [heartRate, setHeartRate] = useState("");
  const [respRate, setRespRate] = useState("");
  const [temperature, setTemperature] = useState("");
  const [spo2, setSpo2] = useState("");
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);
    setLoading(true);

    const { data, error } = await supabase
      .from("vitals")
      .insert({
        patient_id: patientId,
        visit_id: visitId,
        systolic_bp: systolic ? Number(systolic) : null,
        diastolic_bp: diastolic ? Number(diastolic) : null,
        heart_rate: heartRate ? Number(heartRate) : null,
        respiratory_rate: respRate ? Number(respRate) : null,
        temperature_c: temperature ? Number(temperature) : null,
        spo2: spo2 ? Number(spo2) : null,
        notes: notes || null,
      })
      .select("id, visit_id, patient_id")
      .single();

    if (error || !data) {
      console.error("VitalsForm: error inserting vitals:", error);
      setErrorMsg(error?.message || "Failed to save vitals.");
      setLoading(false);
      return;
    }

    const vitalsId = data.id as string;

    try {
      await enqueueDoctorVitalsTask({
        patientId: data.patient_id,
        visitId: data.visit_id,
        vitalsId,
      });
    } catch (err: any) {
      console.error("VitalsForm: failed to enqueue doctor task:", err);
    }

    setSuccessMsg("Vitals saved and doctor notified.");
    setLoading(false);

    if (onSaved) onSaved();

    setSystolic("");
    setDiastolic("");
    setHeartRate("");
    setRespRate("");
    setTemperature("");
    setSpo2("");
    setNotes("");
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm">Nurse vitals</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-3 text-sm">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block mb-1 text-xs text-slate-600">
                Systolic (mmHg)
              </label>
              <Input
                type="number"
                value={systolic}
                onChange={(e) => setSystolic(e.target.value)}
              />
            </div>
            <div>
              <label className="block mb-1 text-xs text-slate-600">
                Diastolic (mmHg)
              </label>
              <Input
                type="number"
                value={diastolic}
                onChange={(e) => setDiastolic(e.target.value)}
              />
            </div>
            <div>
              <label className="block mb-1 text-xs text-slate-600">
                Heart rate (bpm)
              </label>
              <Input
                type="number"
                value={heartRate}
                onChange={(e) => setHeartRate(e.target.value)}
              />
            </div>
            <div>
              <label className="block mb-1 text-xs text-slate-600">
                Resp rate (breaths/min)
              </label>
              <Input
                type="number"
                value={respRate}
                onChange={(e) => setRespRate(e.target.value)}
              />
            </div>
            <div>
              <label className="block mb-1 text-xs text-slate-600">
                Temperature (°C)
              </label>
              <Input
                type="number"
                step="0.1"
                value={temperature}
                onChange={(e) => setTemperature(e.target.value)}
              />
            </div>
            <div>
              <label className="block mb-1 text-xs text-slate-600">
                SpO₂ (%)
              </label>
              <Input
                type="number"
                value={spo2}
                onChange={(e) => setSpo2(e.target.value)}
              />
            </div>
          </div>

          <div>
            <label className="block mb-1 text-xs text-slate-600">
              Notes
            </label>
            <Textarea
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>

          {errorMsg && (
            <p className="text-xs text-red-600">{errorMsg}</p>
          )}
          {successMsg && (
            <p className="text-xs text-emerald-600">{successMsg}</p>
          )}

          <Button type="submit" disabled={loading} className="mt-1">
            {loading ? "Saving…" : "Save vitals & notify doctor"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
