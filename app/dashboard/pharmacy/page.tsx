"use client";

import { useState } from "react";
import { PageHeader } from "@/components/ui/page-header";
import { MedicationForm } from "@/components/features/pharmacy/MedicationForm";
import { MedicationList } from "@/components/features/pharmacy/MedicationList";
import { useCurrentUserRole } from "@/lib/supabase/useCurrentUserRole";

export default function PharmacyPage() {
  const [refreshKey, setRefreshKey] = useState(0);
  const { role, loading } = useCurrentUserRole();

  if (loading) {
    return (
      <div className="p-4 text-sm text-slate-500">
        Checking access...
      </div>
    );
  }

  if (!["admin", "pharmacy"].includes(role)) {
    return (
      <div className="p-4 space-y-4">
        <PageHeader
          title="Pharmacy"
          description="Medication master list and stock management."
        />
        <p className="text-sm text-red-600">
          You do not have permission to access Pharmacy. (Your role: {role})
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Pharmacy"
        description="Manage medications, inventory and stock movements."
      />

      <div className="grid gap-4 md:grid-cols-2">
        <MedicationForm onCreated={() => setRefreshKey((k) => k + 1)} />
        <MedicationList refreshKey={refreshKey} />
      </div>
    </div>
  );
}
