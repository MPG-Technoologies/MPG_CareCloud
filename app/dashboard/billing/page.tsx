"use client";

import { useState } from "react";
import { PageHeader } from "@/components/ui/page-header";
import { InvoiceForm } from "@/components/features/billing/InvoiceForm";
import { InvoiceList } from "@/components/features/billing/InvoiceList";
import { useCurrentUserRole } from "@/lib/supabase/useCurrentUserRole";

export default function BillingPage() {
  const [refreshKey, setRefreshKey] = useState(0);
  const { role, loading } = useCurrentUserRole();

  if (loading) {
    return (
      <div className="p-4 text-sm text-slate-500">
        Checking access...
      </div>
    );
  }

  if (!["admin", "cashier"].includes(role)) {
    return (
      <div className="p-4 space-y-4">
        <PageHeader
          title="Billing"
          description="Create and review patient invoices."
        />
        <p className="text-sm text-red-600">
          You do not have permission to access Billing. (Your role: {role})
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Billing"
        description="Create and review patient invoices."
      />
      <div className="grid gap-4 md:grid-cols-2">
        <InvoiceForm onCreated={() => setRefreshKey((k) => k + 1)} />
        <InvoiceList refreshKey={refreshKey} />
      </div>
    </div>
  );
}
