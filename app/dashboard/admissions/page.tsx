"use client";

import { useState } from "react";
import { PageHeader } from "@/components/ui/page-header";
import { AdmissionForm } from "@/components/features/admissions/AdmissionForm";
import { AdmissionList } from "@/components/features/admissions/AdmissionList";
import { useCurrentUserRole } from "@/lib/supabase/useCurrentUserRole";

export default function AdmissionsPage() {
  const [refreshKey, setRefreshKey] = useState(0);
  const { role, loading } = useCurrentUserRole();

  if (loading) {
    return (
      <div className="p-4 text-sm text-slate-500">
        Checking access...
      </div>
    );
  }

  if (!["admin", "doctor", "nurse"].includes(role)) {
    return (
      <div className="p-4 space-y-4">
        <PageHeader
          title="Admissions"
          description="Inpatient admission and ward assignments."
        />
        <p className="text-sm text-red-600">
          You do not have permission to access Admissions. (Your role: {role})
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Admissions"
        description="Admit patients, assign wards/rooms/beds and track status."
      />
      <div className="grid gap-4 md:grid-cols-2">
        <AdmissionForm onCreated={() => setRefreshKey((k) => k + 1)} />
        <AdmissionList refreshKey={refreshKey} />
      </div>
    </div>
  );
}
