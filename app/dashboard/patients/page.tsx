"use client";

import { useState } from "react";
import { PageHeader } from "@/components/ui/page-header";
import { PatientForm } from "@/components/features/patients/PatientForm";
import { PatientList } from "@/components/features/patients/PatientList";

export default function PatientsPage() {
  const [reloadKey, setReloadKey] = useState(0);

  return (
    <div className="space-y-4">
      <PageHeader
        title="Patients"
        description="Manage patient records and basic demographics."
      />

      <div className="grid gap-4 md:grid-cols-2">
        <PatientForm onCreated={() => setReloadKey((k) => k + 1)} />
        <PatientList reloadKey={reloadKey} />
      </div>
    </div>
  );
}
