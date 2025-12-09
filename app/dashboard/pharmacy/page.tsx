"use client";

import { useState } from "react";
import { PageHeader } from "@/components/ui/page-header";
import { RoleGate } from "@/components/auth/RoleGate";
import { MedicationForm } from "@/components/features/pharmacy/MedicationForm";
import { MedicationList } from "@/components/features/pharmacy/MedicationList";
import { LowStockList } from "@/components/features/pharmacy/LowStockList";
import { StockMovementsList } from "@/components/features/pharmacy/StockMovementsList";

export default function PharmacyPage() {
  const [reloadKey, setReloadKey] = useState(0);

  return (
    <RoleGate allowedRoles={["admin", "staff", "pharmacist"]}>
      <div className="space-y-4">
        <PageHeader
          title="Pharmacy"
          description="Manage medications, inventory, and dispensing."
        />

        <div className="grid gap-4 lg:grid-cols-2">
          <div className="space-y-4">
            <MedicationForm onCreated={() => setReloadKey((k) => k + 1)} />
            <LowStockList />
          </div>

          <div className="space-y-4">
            <MedicationList reloadKey={reloadKey} />
            <StockMovementsList />
          </div>
        </div>
      </div>
    </RoleGate>
  );
}
