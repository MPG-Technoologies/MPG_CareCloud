"use client";

import React, { FormEvent, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TextInput } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";

type MedicationFormProps = {
  onCreated?: () => void;
};

export function MedicationForm({ onCreated }: MedicationFormProps) {
  const supabase = getSupabaseBrowserClient();

  const [name, setName] = useState("");
  const [genericName, setGenericName] = useState("");
  const [form, setForm] = useState("");
  const [strength, setStrength] = useState("");
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [rawError, setRawError] = useState<any>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setErrorMsg(null);
    setRawError(null);

    const payload = {
      name: name.trim(),
      generic_name: genericName.trim() || null,
      form: form.trim() || null,
      strength: strength.trim() || null,
    };

    console.log("🔎 Creating medication with payload:", payload);

    const { error } = await supabase.from("medications").insert(payload);

    setSaving(false);

    if (error) {
      console.error("Error creating medication (message):", error.message);
      console.error("Error creating medication (full):", error);
      setErrorMsg(error.message || "Failed to create medication.");
      setRawError(error);
      return;
    }

    setName("");
    setGenericName("");
    setForm("");
    setStrength("");

    if (onCreated) onCreated();
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>New medication</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-3">
          <TextInput
            label="Name"
            name="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Amoxicillin 500mg"
            required
          />
          <TextInput
            label="Generic name"
            name="generic_name"
            value={genericName}
            onChange={(e) => setGenericName(e.target.value)}
            placeholder="e.g. Amoxicillin"
          />
          <div className="grid gap-3 grid-cols-1 sm:grid-cols-2">
            <TextInput
              label="Form"
              name="form"
              value={form}
              onChange={(e) => setForm(e.target.value)}
              placeholder="Capsule / Tablet / Syrup"
            />
            <TextInput
              label="Strength"
              name="strength"
              value={strength}
              onChange={(e) => setStrength(e.target.value)}
              placeholder="e.g. 500 mg"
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
              {saving ? "Saving..." : "Save medication"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
