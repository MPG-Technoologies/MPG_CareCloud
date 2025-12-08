"use client";

import { useState } from "react";
import { PageHeader } from "@/components/ui/page-header";
import { InvoiceForm } from "@/components/features/billing/InvoiceForm";
import { InvoiceList } from "@/components/features/billing/InvoiceList";

export default function BillingPage() {
  const [refreshKey, setRefreshKey] = useState(0);

  return (
    <div className="space-y-4">
      <PageHeader
        title="Billing"
        description="Create and track invoices and payment status."
      />

      <div className="grid gap-4 md:grid-cols-2">
        <InvoiceForm onCreated={() => setRefreshKey((k) => k + 1)} />
        <InvoiceList refreshKey={refreshKey} />
      </div>
    </div>
  );
}
