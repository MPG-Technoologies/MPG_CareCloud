"use client";

import { PageHeader } from "@/components/ui/page-header";
import { RoleGate } from "@/components/auth/RoleGate";
import { RoleManager } from "@/components/admin/RoleManager";

export default function AdminPage() {
  return (
    <RoleGate allowedRoles={["admin"]}>
      <div className="space-y-4">
        <PageHeader
          title="Admin"
          description="Manage staff roles and account status for MPG CareCloud."
        />
        <RoleManager />
      </div>
    </RoleGate>
  );
}
