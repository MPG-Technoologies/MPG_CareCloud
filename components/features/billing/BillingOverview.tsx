"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";

type InvoiceRow = {
  id: string;
  status: string | null;
  created_at: string | null;
};

function formatDate(value: string | null) {
  if (!value) return "—";
  return new Date(value).toLocaleString();
}

type BillingOverviewProps = {
  reloadKey?: number;
};

export function BillingOverview({ reloadKey }: BillingOverviewProps) {
  const supabase = getSupabaseBrowserClient();
  const [rows, setRows] = useState<InvoiceRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      setLoading(true);
      setErrorMsg(null);

      const { data, error } = await supabase
        .from("invoices")
        .select("id, status, created_at")
        .order("created_at", { ascending: false });

      if (error) {
        console.error("Error loading invoices (message):", error.message);
        console.error("Error loading invoices (full):", error);
        setErrorMsg(error.message || "Failed to load invoices.");
        setRows([]);
        setLoading(false);
        return;
      }

      setRows((data as InvoiceRow[]) || []);
      setLoading(false);
    }

    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reloadKey]);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Invoices</CardTitle>
      </CardHeader>
      <CardContent>
        {loading ? (
          <p className="text-sm text-slate-500">Loading invoices...</p>
        ) : errorMsg ? (
          <p className="text-sm text-red-600">Error: {errorMsg}</p>
        ) : rows.length === 0 ? (
          <p className="text-sm text-slate-500">
            No invoices yet. Create the first one using the form.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50">
                  <th className="px-3 py-2 text-left font-medium text-slate-600">
                    Issued
                  </th>
                  <th className="px-3 py-2 text-left font-medium text-slate-600">
                    Status
                  </th>
                  <th className="px-3 py-2 text-left font-medium text-slate-600">
                    Invoice ID
                  </th>
                </tr>
              </thead>
              <tbody>
                {rows.map((inv) => (
                  <tr
                    key={inv.id}
                    className="border-b border-slate-100 hover:bg-slate-50"
                  >
                    <td className="px-3 py-2 text-slate-900">
                      {formatDate(inv.created_at)}
                    </td>
                    <td className="px-3 py-2 text-slate-700">
                      {inv.status || "—"}
                    </td>
                    <td className="px-3 py-2 text-xs text-slate-500">
                      {inv.id}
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
