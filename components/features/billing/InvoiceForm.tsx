"use client";

import React, { FormEvent, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";

type InvoiceFormProps = {
  onCreated?: () => void;
};

export function InvoiceForm({ onCreated }: InvoiceFormProps) {
  const supabase = getSupabaseBrowserClient();

  const [status, setStatus] = useState<"draft" | "unpaid" | "paid" | "cancelled">("unpaid");
  const [totalAmount, setTotalAmount] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    // Keep some basic validation for UX (even if we don't send amount to DB yet)
    const amount = parseFloat(totalAmount || "0");
    if (!amount || amount <= 0) {
      setErrorMsg("Total amount must be greater than zero.");
      return;
    }

    setLoading(true);

    // For now we only insert `status` because the invoices table schema is minimal/unknown.
    // Later we can add amount/due date once we know the exact column names.
    const { error } = await supabase
      .from("invoices")
      .insert([
        {
          status,
        },
      ]);

    setLoading(false);

    if (error) {
      console.error("Error creating invoice (message):", error.message);
      console.error("Error creating invoice (full):", error);
      setErrorMsg(error.message || "Failed to create invoice.");
      return;
    }

    setSuccessMsg("Invoice created.");
    setTotalAmount("");
    setDueDate("");

    if (onCreated) {
      onCreated();
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Create Invoice</CardTitle>
      </CardHeader>
      <CardContent>
        <form className="space-y-3" onSubmit={handleSubmit}>
          <div className="space-y-1">
            <label className="block text-xs font-medium text-slate-600">
              Status
            </label>
            <select
              className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              value={status}
              onChange={(e) =>
                setStatus(e.target.value as "draft" | "unpaid" | "paid" | "cancelled")
              }
            >
              <option value="draft">Draft</option>
              <option value="unpaid">Unpaid</option>
              <option value="paid">Paid</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>

          <div className="space-y-1">
            <label className="block text-xs font-medium text-slate-600">
              Total amount
            </label>
            <Input
              type="number"
              step="0.01"
              min="0"
              value={totalAmount}
              onChange={(e) => setTotalAmount(e.target.value)}
              placeholder="0.00"
              required
            />
            <p className="text-[11px] text-slate-400">
              Right now amount is only used for validation. We&apos;ll wire it to DB
              once the invoices schema is finalized.
            </p>
          </div>

          <div className="space-y-1">
            <label className="block text-xs font-medium text-slate-600">
              Due date (optional)
            </label>
            <Input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
            />
          </div>

          {errorMsg && (
            <p className="text-xs text-red-600">
              {errorMsg}
            </p>
          )}
          {successMsg && (
            <p className="text-xs text-emerald-600">
              {successMsg}
            </p>
          )}

          <Button
            type="submit"
            disabled={loading}
            className="w-full"
          >
            {loading ? "Creating..." : "Create invoice"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
