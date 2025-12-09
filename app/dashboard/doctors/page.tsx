"use client";

import { PageHeader } from "@/components/ui/page-header";
import { RoleGate } from "@/components/auth/RoleGate";
import { DoctorDashboard } from "@/components/features/doctors/DoctorDashboard";

export default function DoctorsPage() {
  return (
    <RoleGate allowedRoles={["admin", "doctor"]}>
      <div className="space-y-4">
        <PageHeader
          title="Doctors & Work Queue"
          description="See all doctors and patients waiting for review."
        />
        <DoctorDashboard />
      </div>
    </RoleGate>
  );
}
