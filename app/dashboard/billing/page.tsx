"use client";

import { useState } from "react";
import { PageHeader } from "@/components/ui/page-header";
import { InvoiceForm } from "@/components/features/billing/InvoiceForm";
import { BillingOverview } from "@/components/features/billing/BillingOverview";
import { RoleGate } from "@/components/auth/RoleGate";

export default function BillingPage() {
  const [reloadKey, setReloadKey] = useState(0);

  return (
    <div className="space-y-4">
      <PageHeader
        title="Billing"
        description="Create and track invoices and payment status."
      />

      <RoleGate allowed={["admin"]}>
        <div className="grid gap-4 md:grid-cols-2">
          <InvoiceForm onCreated={() => setReloadKey((k) => k + 1)} />
          <BillingOverview reloadKey={reloadKey} />
        </div>
      </RoleGate>
    </div>
  );
}
