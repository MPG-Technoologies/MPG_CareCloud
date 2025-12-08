"use client";

import { useEffect, useState, FormEvent } from "react";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { PageHeader } from "@/components/ui/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { RoleGate } from "@/components/auth/RoleGate";

type SettingRow = {
  id: string;
  key: string;
  value: string;
  category: string;
  description: string | null;
};

type SettingsByCategory = Record<string, SettingRow[]>;

const LABELS: Record<string, string> = {
  clinic_name: "Clinic name",
  clinic_timezone: "Clinic timezone",
  default_appointment_length_min: "Default appointment length (minutes)",
  default_currency: "Billing currency code",
  tax_rate_percent: "Tax rate (%)",
};

const CATEGORY_LABELS: Record<string, string> = {
  general: "General",
  appointments: "Appointments",
  billing: "Billing",
};

export default function SettingsPage() {
  const supabase = getSupabaseBrowserClient();

  const [settings, setSettings] = useState<SettingRow[]>([]);
  const [localValues, setLocalValues] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [savingKey, setSavingKey] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      setLoading(true);
      setErrorMsg(null);
      setSuccessMsg(null);

      const { data, error } = await supabase
        .from("settings")
        .select("id, key, value, category, description")
        .order("category", { ascending: true })
        .order("key", { ascending: true });

      if (error) {
        console.error("Error loading settings:", error);
        setErrorMsg(error.message || "Failed to load settings.");
        setSettings([]);
        setLocalValues({});
        setLoading(false);
        return;
      }

      setSettings(data || []);
      const initial: Record<string, string> = {};
      (data || []).forEach((row) => {
        initial[row.key] = row.value ?? "";
      });
      setLocalValues(initial);
      setLoading(false);
    }

    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const grouped: SettingsByCategory = settings.reduce(
    (acc: SettingsByCategory, row) => {
      const cat = row.category || "general";
      if (!acc[cat]) acc[cat] = [];
      acc[cat].push(row);
      return acc;
    },
    {}
  );

  function handleChange(key: string, value: string) {
    setLocalValues((prev) => ({
      ...prev,
      [key]: value,
    }));
    setSuccessMsg(null);
    setErrorMsg(null);
  }

  async function handleSave(e: FormEvent, row: SettingRow) {
    e.preventDefault();
    const newValue = localValues[row.key] ?? "";

    setSavingKey(row.key);
    setErrorMsg(null);
    setSuccessMsg(null);

    // Simple update since we created the rows via seed SQL
    const { error } = await supabase
      .from("settings")
      .update({
        value: newValue,
        updated_at: new Date().toISOString(),
      })
      .eq("key", row.key);

    setSavingKey(null);

    if (error) {
      console.error("Error updating setting:", row.key, error);
      setErrorMsg(error.message || "Failed to update setting.");
      return;
    }

    setSettings((prev) =>
      prev.map((s) =>
        s.key === row.key ? { ...s, value: newValue } : s
      )
    );
    setSuccessMsg("Settings saved.");
  }

  function formatCategoryName(cat: string) {
    return CATEGORY_LABELS[cat] || cat.charAt(0).toUpperCase() + cat.slice(1);
  }

  function formatLabel(key: string) {
    return LABELS[key] || key.replace(/_/g, " ");
  }

  const categoryKeys = Object.keys(grouped);

  return (
    <RoleGate allowedRoles={["admin"]}>
      <div className="space-y-4">
        <PageHeader
          title="Settings"
          description="Control global behavior of MPG CareCloud: clinic info, appointments, and billing."
        />

        {loading && (
          <p className="text-sm text-slate-500">Loading settings…</p>
        )}

        {errorMsg && (
          <p className="text-sm text-red-600">
            {errorMsg}
          </p>
        )}

        {successMsg && !errorMsg && (
          <p className="text-xs text-emerald-600">
            {successMsg}
          </p>
        )}

        {!loading && categoryKeys.length === 0 && !errorMsg && (
          <p className="text-sm text-slate-500">
            No settings found. Make sure the <code>settings</code> table is seeded in Supabase.
          </p>
        )}

        <div className="space-y-4">
          {categoryKeys.map((cat) => (
            <Card key={cat}>
              <CardHeader>
                <CardTitle className="text-sm">
                  {formatCategoryName(cat)}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {grouped[cat].map((row) => (
                  <form
                    key={row.id}
                    onSubmit={(e) => handleSave(e, row)}
                    className="space-y-1 border-b border-slate-100 pb-3 last:border-b-0 last:pb-0"
                  >
                    <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-2">
                      <div className="flex-1">
                        <label className="block text-xs font-medium text-slate-600 mb-1">
                          {formatLabel(row.key)}
                        </label>
                        <input
                          type="text"
                          className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                          value={localValues[row.key] ?? ""}
                          onChange={(e) =>
                            handleChange(row.key, e.target.value)
                          }
                        />
                        {row.description && (
                          <p className="mt-1 text-[11px] text-slate-500">
                            {row.description}
                          </p>
                        )}
                        <p className="mt-0.5 text-[10px] text-slate-400">
                          Key: <code>{row.key}</code>
                        </p>
                      </div>
                      <div className="md:self-end">
                        <Button
                          type="submit"
                          disabled={savingKey === row.key}
                          className="mt-1 md:mt-0"
                        >
                          {savingKey === row.key ? "Saving…" : "Save"}
                        </Button>
                      </div>
                    </div>
                  </form>
                ))}
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </RoleGate>
  );
}
