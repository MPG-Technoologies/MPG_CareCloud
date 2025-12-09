"use client";

import { useEffect, useState } from "react";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";

type MovementRow = {
  id: string;
  movement_type: string;
  quantity_change: number | null;
  reason: string | null;
  reference_table: string | null;
  reference_id: string | null;
  created_at: string;
  medications?: {
    id: string;
    name: string | null;
    generic_name: string | null;
  } | null;
};

export function StockMovementsList() {
  const supabase = getSupabaseBrowserClient();
  const [rows, setRows] = useState<MovementRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      setLoading(true);
      setErrorMsg(null);

      const { data, error } = await supabase
        .from("medication_stock_movements")
        .select(
          "id, medication_id, movement_type, quantity_change, reason, reference_table, reference_id, created_at, medications ( id, name, generic_name )"
        )
        .order("created_at", { ascending: false })
        .limit(20);

      if (error) {
        console.error("StockMovementsList error:", error);
        setErrorMsg(error.message || "Failed to load stock movements.");
        setRows([]);
      } else {
        setRows((data || []) as MovementRow[]);
      }

      setLoading(false);
    }

    load();
  }, []);

  function formatDate(value: string) {
    return new Date(value).toLocaleString();
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Recent stock movements</CardTitle>
      </CardHeader>
      <CardContent>
        {loading ? (
          <p className="text-sm text-slate-500">Loading movements…</p>
        ) : errorMsg ? (
          <p className="text-sm text-red-600">Error: {errorMsg}</p>
        ) : rows.length === 0 ? (
          <p className="text-sm text-slate-500">No movements yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50">
                  <th className="px-3 py-2 text-left font-medium text-slate-600">
                    When
                  </th>
                  <th className="px-3 py-2 text-left font-medium text-slate-600">
                    Medication
                  </th>
                  <th className="px-3 py-2 text-left font-medium text-slate-600">
                    Type
                  </th>
                  <th className="px-3 py-2 text-left font-medium text-slate-600">
                    Qty
                  </th>
                  <th className="px-3 py-2 text-left font-medium text-slate-600">
                    Reason
                  </th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => {
                  const med = row.medications;
                  const qty = row.quantity_change ?? 0;
                  const sign = qty > 0 ? "+" : "";
                  return (
                    <tr
                      key={row.id}
                      className="border-b border-slate-100 hover:bg-slate-50"
                    >
                      <td className="px-3 py-2 text-slate-900">
                        {formatDate(row.created_at)}
                      </td>
                      <td className="px-3 py-2 text-slate-700">
                        {med?.name || med?.generic_name || "Unknown"}
                      </td>
                      <td className="px-3 py-2 text-slate-700">
                        {row.movement_type}
                      </td>
                      <td className="px-3 py-2 text-slate-900">
                        {sign}
                        {qty}
                      </td>
                      <td className="px-3 py-2 text-slate-600">
                        {row.reason || "—"}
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
