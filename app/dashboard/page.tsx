"use client";

import { PageHeader } from "@/components/ui/page-header";
import { DashboardOverview } from "@/components/features/dashboard/DashboardOverview";

export default function DashboardPage() {
  return (
    <div className="space-y-4">
      <PageHeader
        title="Hospital overview"
        description="Key activity across patients, appointments, admissions, and billing."
      />

      <DashboardOverview />
    </div>
  );
}
