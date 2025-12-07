"use client";

import { useState, FormEvent } from "react";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function PatientForm({ onCreated }: { onCreated?: () => void }) {
  const supabase = getSupabaseBrowserClient();

  const [fullName, setFullName] = useState("");
  const [age, setAge] = useState("");
  const [sex, setSex] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  function splitName(name: string): { first_name: string | null; last_name: string | null } {
    const trimmed = name.trim();
    if (!trimmed) return { first_name: null, last_name: null };

    const parts = trimmed.split(/\s+/);
    if (parts.length === 1) {
      return { first_name: parts[0], last_name: null };
    }
    const first = parts[0];
    const last = parts.slice(1).join(" ");
    return { first_name: first, last_name: last };
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setErrorMsg(null);
    setSuccessMsg(null);

    const { first_name, last_name } = splitName(fullName);
    const ageNumber = age ? Number(age) : null;

    console.log("🔄 Creating patient with data:", {
      first_name,
      last_name,
      sex,
      ageNumber,
    });

    const { data, error } = await supabase
      .from("patients")
      .insert({
        first_name,
        last_name,
        sex: sex || null,
        date_of_birth: null, // we can wire real DOB later
        // age: ageNumber,    // uncomment if your table has an age column
      })
      .select("id")
      .single();

    setLoading(false);

    if (error) {
      console.error("❌ Error creating patient:", error);
      setErrorMsg(error.message || "Failed to create patient.");
      return;
    }

    console.log("✅ Patient created:", data);

    setFullName("");
    setAge("");
    setSex("");
    setSuccessMsg("Patient saved.");
    onCreated?.();
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>New Patient</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1">
            <label className="block text-sm font-medium text-slate-700">
              Full name
            </label>
            <input
              type="text"
              className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 shadow-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              placeholder="e.g. Juan Dela Cruz"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              required
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="block text-sm font-medium text-slate-700">
                Age
              </label>
              <input
                type="number"
                className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 shadow-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                placeholder="e.g. 32"
                value={age}
                onChange={(e) => setAge(e.target.value)}
                min={0}
              />
            </div>

            <div className="space-y-1">
              <label className="block text-sm font-medium text-slate-700">
                Sex
              </label>
              <input
                type="text"
                className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 shadow-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                placeholder="M / F / Other"
                value={sex}
                onChange={(e) => setSex(e.target.value)}
              />
            </div>
          </div>

          {errorMsg && (
            <p className="text-sm text-red-600">{errorMsg}</p>
          )}

          {successMsg && (
            <p className="text-sm text-emerald-600">{successMsg}</p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center rounded-md bg-emerald-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-emerald-700 disabled:opacity-60"
          >
            {loading ? "Saving..." : "Save patient"}
          </button>
        </form>
      </CardContent>
    </Card>
  );
}
