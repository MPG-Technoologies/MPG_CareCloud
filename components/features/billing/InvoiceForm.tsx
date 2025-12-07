"use client";

import React, { FormEvent, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TextInput } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";

type InvoiceFormProps = {
  onCreated?: () => void;
};

export function InvoiceForm({ onCreated }: InvoiceFormProps) {
  const supabase = getSupabaseBrowserClient();

  const [patientName, setPatientName] = useState("");
  const [summary, setSummary] = useState("");
  const [amount, setAmount] = useState("");
  const [dueAt, setDueAt] = useState("");
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [rawError, setRawError] = useState<any>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setErrorMsg(null);
    setRawError(null);

    const numericAmount = Number(amount);
    const issuedAtIso = new Date().toISOString();

    const payload = {
      patient_full_name: patientName.trim(),
      summary: summary.trim(),
      amount: isNaN(numericAmount) ? 0 : numericAmount,
      status: "unpaid",
      issued_at: issuedAtIso,
      due_at: dueAt ? new Date(dueAt).toISOString() : null,
    };

    console.log("🔎 Creating invoice with payload:", payload);

    const { error } = await supabase.from("invoices").insert(payload);

    setSaving(false);

    if (error) {
      console.error("Error creating invoice (message):", error.message);
      console.error("Error creating invoice (full):", error);
      setErrorMsg(error.message || "Failed to create invoice.");
      setRawError(error);
      return;
    }

    setPatientName("");
    setSummary("");
    setAmount("");
    setDueAt("");

    if (onCreated) onCreated();
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>New invoice</CardTitle>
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
            label="Summary"
            name="summary"
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
            placeholder="e.g. OPD consult + CBC"
            required
          />
          <div className="grid gap-3 grid-cols-1 sm:grid-cols-2">
            <TextInput
              label="Amount"
              name="amount"
              type="number"
              step="0.01"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="e.g. 1500"
              required
            />
            <TextInput
              label="Due date (optional)"
              name="due_at"
              type="date"
              value={dueAt}
              onChange={(e) => setDueAt(e.target.value)}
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
              {saving ? "Saving..." : "Create invoice"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
