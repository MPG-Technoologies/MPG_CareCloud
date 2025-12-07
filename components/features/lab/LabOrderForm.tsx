"use client";

import React, { FormEvent, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TextInput } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";

type LabOrderFormProps = {
  onCreated?: () => void;
};

export function LabOrderForm({ onCreated }: LabOrderFormProps) {
  const supabase = getSupabaseBrowserClient();

  const [patientName, setPatientName] = useState("");
  const [testName, setTestName] = useState("");
  const [testCode, setTestCode] = useState("");
  const [orderedAt, setOrderedAt] = useState("");
  const [notes, setNotes] = useState("");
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
      test_name: testName.trim(),
      test_code: testCode.trim() || null,
      ordered_at: orderedAt ? new Date(orderedAt).toISOString() : new Date().toISOString(),
      notes: notes.trim() || null,
    };

    console.log("🔎 Creating lab order with payload:", payload);

    const { error } = await supabase.from("lab_orders").insert(payload);

    setSaving(false);

    if (error) {
      console.error("Error creating lab order (message):", error.message);
      console.error("Error creating lab order (full):", error);
      setErrorMsg(error.message || "Failed to create lab order.");
      setRawError(error);
      return;
    }

    setPatientName("");
    setTestName("");
    setTestCode("");
    setOrderedAt("");
    setNotes("");

    if (onCreated) onCreated();
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>New lab order</CardTitle>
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
            label="Test name"
            name="test_name"
            value={testName}
            onChange={(e) => setTestName(e.target.value)}
            placeholder="e.g. CBC, FBS, Urinalysis"
            required
          />
          <div className="grid gap-3 grid-cols-1 sm:grid-cols-2">
            <TextInput
              label="Test code (optional)"
              name="test_code"
              value={testCode}
              onChange={(e) => setTestCode(e.target.value)}
              placeholder="e.g. CBC"
            />
            <TextInput
              label="Ordered at"
              name="ordered_at"
              type="datetime-local"
              value={orderedAt}
              onChange={(e) => setOrderedAt(e.target.value)}
            />
          </div>
          <div className="space-y-1">
            <label className="block text-sm font-medium text-slate-700">
              Notes (optional)
            </label>
            <textarea
              className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 shadow-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 min-h-[80px]"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g. Fasting 8 hours, priority, repeat if abnormal..."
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
              {saving ? "Saving..." : "Place lab order"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
