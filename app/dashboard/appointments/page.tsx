"use client";

import { useState } from "react";
import { PageHeader } from "@/components/ui/page-header";
import { AppointmentForm } from "@/components/features/appointments/AppointmentForm";
import { AppointmentList } from "@/components/features/appointments/AppointmentList";

export default function AppointmentsPage() {
  const [reloadKey, setReloadKey] = useState(0);

  return (
    <div className="space-y-4">
      <PageHeader
        title="Appointments"
        description="Schedule and review patient appointments."
      />

      <div className="grid gap-4 md:grid-cols-2">
        <AppointmentForm onCreated={() => setReloadKey((k) => k + 1)} />
        <AppointmentList reloadKey={reloadKey} />
      </div>
    </div>
  );
}
