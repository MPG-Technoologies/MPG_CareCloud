"use client";

import { PageHeader } from "@/components/ui/page-header";
import { AdminUserList } from "@/components/features/admin/AdminUserList";
import { useCurrentUserRole } from "@/lib/supabase/useCurrentUserRole";

export default function AdminUsersPage() {
  const { role, loading } = useCurrentUserRole();

  if (loading) {
    return (
      <div className="p-4 text-sm text-slate-500">
        Checking access...
      </div>
    );
  }

  if (role !== "admin") {
    return (
      <div className="p-4 space-y-4">
        <PageHeader
          title="Admin · Users"
          description="Manage user roles and access."
        />
        <p className="text-sm text-red-600">
          You do not have permission to view this page. (Your role: {role})
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Admin · Users"
        description="View user profiles and manage roles for MPG CareCloud."
      />
      <AdminUserList />
    </div>
  );
}
