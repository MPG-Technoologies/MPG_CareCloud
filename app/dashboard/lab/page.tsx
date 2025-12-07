"use client";

import { useState } from "react";
import { PageHeader } from "@/components/ui/page-header";
import { LabOrderForm } from "@/components/features/lab/LabOrderForm";
import { LabOrderList } from "@/components/features/lab/LabOrderList";
import { useCurrentUserRole } from "@/lib/supabase/useCurrentUserRole";

export default function LabPage() {
  const [refreshKey, setRefreshKey] = useState(0);
  const { role, loading } = useCurrentUserRole();

  if (loading) {
    return (
      <div className="p-4 text-sm text-slate-500">
        Checking access...
      </div>
    );
  }

  if (!["admin", "doctor", "nurse", "lab"].includes(role)) {
    return (
      <div className="p-4 space-y-4">
        <PageHeader
          title="Laboratory"
          description="Lab test ordering and results tracking."
        />
        <p className="text-sm text-red-600">
          You do not have permission to access Laboratory. (Your role: {role})
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Laboratory"
        description="Order lab tests and review result statuses."
      />
      <div className="grid gap-4 md:grid-cols-2">
        <LabOrderForm onCreated={() => setRefreshKey((k) => k + 1)} />
        <LabOrderList refreshKey={refreshKey} />
      </div>
    </div>
  );
}
