"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

type LabOrderRow = {
  id: string;
  test_name: string;
  test_code: string | null;
  ordered_at: string;
  status: string;
  patient_full_name: string | null;
  patient_id: string | null;
};

export function LabOrderList({ refreshKey }: { refreshKey?: number }) {
  const supabase = getSupabaseBrowserClient();
  const [rows, setRows] = useState<LabOrderRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  async function loadOrders() {
    setLoading(true);
    setErrorMsg(null);

    const { data, error } = await supabase
      .from("lab_orders")
      .select(
        "id, test_name, test_code, ordered_at, status, patient_full_name, patient_id"
      )
      .order("ordered_at", { ascending: false });

    if (error) {
      console.error("Error loading lab orders (message):", error.message);
      console.error("Error loading lab orders (full):", error);
      setErrorMsg(error.message || "Failed to load lab orders.");
      setRows([]);
    } else {
      setRows(data ?? []);
    }

    setLoading(false);
  }

  useEffect(() => {
    loadOrders();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [refreshKey]);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Lab orders</CardTitle>
      </CardHeader>
      <CardContent>
        {loading ? (
          <p className="text-sm text-slate-500">Loading lab orders...</p>
        ) : errorMsg ? (
          <p className="text-sm text-red-600">Error: {errorMsg}</p>
        ) : rows.length === 0 ? (
          <p className="text-sm text-slate-500">No lab orders.</p>
        ) : (
          <div className="border border-slate-200 rounded-md overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-xs text-slate-500">
                <tr>
                  <th className="px-3 py-2 text-left">Test</th>
                  <th className="px-3 py-2 text-left">Patient</th>
                  <th className="px-3 py-2 text-left">Ordered</th>
                  <th className="px-3 py-2 text-left">Status</th>
                  <th className="px-3 py-2 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr
                    key={r.id}
                    className="border-t border-slate-100 hover:bg-slate-50"
                  >
                    <td className="px-3 py-2 align-middle">
                      <div className="text-sm text-slate-900">
                        {r.test_name}
                      </div>
                      {r.test_code && (
                        <div className="text-[11px] text-slate-400">
                          {r.test_code}
                        </div>
                      )}
                    </td>
                    <td className="px-3 py-2 align-middle">
                      <div className="text-sm text-slate-900">
                        {r.patient_full_name ?? "Unnamed patient"}
                      </div>
                      {r.patient_id && (
                        <div className="text-[11px] text-slate-400">
                          ID: {r.patient_id.slice(0, 8)}
                        </div>
                      )}
                    </td>
                    <td className="px-3 py-2 align-middle text-xs text-slate-600">
                      {new Date(r.ordered_at).toLocaleString()}
                    </td>
                    <td className="px-3 py-2 align-middle text-xs text-emerald-700">
                      {r.status}
                    </td>
                    <td className="px-3 py-2 align-middle text-right">
                      {r.patient_id ? (
                        <Button
                          asChild
                          size="sm"
                          variant="outline"
                          className="text-xs"
                        >
                          <Link href={`/dashboard/patients/${r.patient_id}`}>
                            View patient
                          </Link>
                        </Button>
                      ) : (
                        <span className="text-[11px] text-slate-400">
                          No patient link
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
