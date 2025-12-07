"use client";

import React, { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";

type Medication = {
  id: string;
  name: string;
  generic_name: string | null;
  form: string | null;
  strength: string | null;
  created_at: string;
};

type MedicationListProps = {
  refreshKey: number;
};

export function MedicationList({ refreshKey }: MedicationListProps) {
  const supabase = getSupabaseBrowserClient();
  const [medications, setMedications] = useState<Medication[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [rawError, setRawError] = useState<any>(null);

  useEffect(() => {
    let isMounted = true;

    async function loadMedications() {
      setLoading(true);
      setErrorMsg(null);
      setRawError(null);

      const { data, error } = await supabase
        .from("medications")
        .select("id, name, generic_name, form, strength, created_at")
        .order("name", { ascending: true });

      if (!isMounted) return;

      if (error) {
        console.error("Error loading medications (message):", error.message);
        console.error("Error loading medications (full):", error);
        setErrorMsg(error.message || "Failed to load medications.");
        setRawError(error);
        setMedications([]);
      } else {
        setMedications(data ?? []);
      }

      setLoading(false);
    }

    loadMedications();

    return () => {
      isMounted = false;
    };
  }, [refreshKey, supabase]);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Medication catalogue</CardTitle>
      </CardHeader>
      <CardContent>
        {loading ? (
          <p className="text-sm text-slate-500">Loading medications...</p>
        ) : errorMsg ? (
          <div className="space-y-2">
            <p className="text-sm text-red-600">Error: {errorMsg}</p>
            {rawError && (
              <pre className="text-[10px] bg-red-50 text-red-800 p-2 rounded border border-red-200 overflow-x-auto">
                {JSON.stringify(rawError, null, 2)}
              </pre>
            )}
          </div>
        ) : medications.length === 0 ? (
          <p className="text-sm text-slate-500">
            No medications yet. Add your first item.
          </p>
        ) : (
          <ul className="divide-y divide-slate-100">
            {medications.map((med) => (
              <li
                key={med.id}
                className="flex items-start justify-between gap-2 py-2"
              >
                <div className="min-w-0">
                  <div className="text-sm font-medium text-slate-900 truncate">
                    {med.name}
                  </div>
                  <div className="text-xs text-slate-500">
                    {med.generic_name && <span>{med.generic_name} · </span>}
                    {med.form && <span>{med.form} · </span>}
                    {med.strength && <span>{med.strength}</span>}
                  </div>
                </div>
                <Button variant="ghost" size="sm">
                  View
                </Button>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
