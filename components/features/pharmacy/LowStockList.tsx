"use client";

import { useEffect, useState } from "react";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";

type InventoryRow = {
  id: string;
  quantity_on_hand: number | null;
  reorder_level: number | null;
  medications?: {
    id: string;
    name: string | null;
    generic_name: string | null;
    strength: string | null;
  } | null;
};

export function LowStockList() {
  const supabase = getSupabaseBrowserClient();
  const [rows, setRows] = useState<InventoryRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      setLoading(true);
      setErrorMsg(null);

      const { data, error } = await supabase
        .from("medication_inventory")
        .select(
          "id, medication_id, quantity_on_hand, reorder_level, medications ( id, name, generic_name, strength )"
        )
        .order("updated_at", { ascending: false });

      if (error) {
        console.error("LowStockList error:", error);
        setErrorMsg(error.message || "Failed to load inventory.");
        setRows([]);
      } else {
        const all = (data || []) as InventoryRow[];
        const low = all.filter((row) => {
          const qty = typeof row.quantity_on_hand === "number"
            ? row.quantity_on_hand
            : Number(row.quantity_on_hand ?? 0);
          const reorder = typeof row.reorder_level === "number"
            ? row.reorder_level
            : Number(row.reorder_level ?? 0);

          return reorder > 0 && qty <= reorder;
        });
        setRows(low);
      }

      setLoading(false);
    }

    load();
  }, []);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Low stock (inventory)</CardTitle>
      </CardHeader>
      <CardContent>
        {loading ? (
          <p className="text-sm text-slate-500">Checking inventory…</p>
        ) : errorMsg ? (
          <p className="text-sm text-red-600">Error: {errorMsg}</p>
        ) : rows.length === 0 ? (
          <p className="text-sm text-slate-500">
            No items currently below reorder level.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50">
                  <th className="px-3 py-2 text-left font-medium text-slate-600">
                    Medication
                  </th>
                  <th className="px-3 py-2 text-left font-medium text-slate-600">
                    Strength
                  </th>
                  <th className="px-3 py-2 text-left font-medium text-slate-600">
                    On hand
                  </th>
                  <th className="px-3 py-2 text-left font-medium text-slate-600">
                    Reorder level
                  </th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => {
                  const med = row.medications;
                  return (
                    <tr
                      key={row.id}
                      className="border-b border-slate-100 hover:bg-slate-50"
                    >
                      <td className="px-3 py-2 text-slate-900">
                        {med?.name || med?.generic_name || "Unknown"}
                      </td>
                      <td className="px-3 py-2 text-slate-600">
                        {med?.strength || "—"}
                      </td>
                      <td className="px-3 py-2 text-slate-900">
                        {row.quantity_on_hand ?? 0}
                      </td>
                      <td className="px-3 py-2 text-slate-900">
                        {row.reorder_level ?? 0}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
