"use client";

import React, { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";

type Invoice = {
  id: string;
  patient_full_name: string;
  summary: string;
  amount: number;
  status: string;
  issued_at: string;
  due_at: string | null;
  created_at: string;
};

type InvoiceListProps = {
  refreshKey: number;
};

export function InvoiceList({ refreshKey }: InvoiceListProps) {
  const supabase = getSupabaseBrowserClient();
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [rawError, setRawError] = useState<any>(null);

  useEffect(() => {
    let isMounted = true;

    async function loadInvoices() {
      setLoading(true);
      setErrorMsg(null);
      setRawError(null);

      const { data, error } = await supabase
        .from("invoices")
        .select(
          "id, patient_full_name, summary, amount, status, issued_at, due_at, created_at"
        )
        .order("issued_at", { ascending: false });

      if (!isMounted) return;

      if (error) {
        console.error("Error loading invoices (message):", error.message);
        console.error("Error loading invoices (full):", error);
        setErrorMsg(error.message || "Failed to load invoices.");
        setRawError(error);
        setInvoices([]);
      } else {
        setInvoices(data ?? []);
      }

      setLoading(false);
    }

    loadInvoices();

    return () => {
      isMounted = false;
    };
  }, [refreshKey, supabase]);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Recent invoices</CardTitle>
      </CardHeader>
      <CardContent>
        {loading ? (
          <p className="text-sm text-slate-500">Loading invoices...</p>
        ) : errorMsg ? (
          <div className="space-y-2">
            <p className="text-sm text-red-600">Error: {errorMsg}</p>
            {rawError && (
              <pre className="text-[10px] bg-red-50 text-red-800 p-2 rounded border border-red-200 overflow-x-auto">
                {JSON.stringify(rawError, null, 2)}
              </pre>
            )}
          </div>
        ) : invoices.length === 0 ? (
          <p className="text-sm text-slate-500">
            No invoices yet. Create your first invoice.
          </p>
        ) : (
          <ul className="divide-y divide-slate-100">
            {invoices.map((inv) => (
              <li
                key={inv.id}
                className="flex items-start justify-between gap-2 py-2"
              >
                <div className="min-w-0">
                  <div className="text-sm font-medium text-slate-900 truncate">
                    {inv.patient_full_name}
                  </div>
                  <div className="text-xs text-slate-500">
                    {inv.summary}
                  </div>
                  <div className="text-xs text-slate-500 mt-1">
                    Issued: {new Date(inv.issued_at).toLocaleString()}
                    {inv.due_at && (
                      <> · Due: {new Date(inv.due_at).toLocaleDateString()}</>
                    )}
                  </div>
                  <div className="text-xs mt-1">
                    <span className="font-semibold text-emerald-700">
                      ₱{Number(inv.amount).toFixed(2)}
                    </span>
                    <span className="ml-2 text-slate-500">
                      · {inv.status}
                    </span>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
