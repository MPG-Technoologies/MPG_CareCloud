"use client";

import React from "react";
import { useCurrentUserRole } from "@/lib/supabase/useCurrentUserRole";

type RequireRoleProps = {
  allowed: string[]; // e.g. ["admin"] or ["admin", "doctor"]
  children: React.ReactNode;
};

export function RequireRole({ allowed, children }: RequireRoleProps) {
  const { role, loading } = useCurrentUserRole();

  if (loading) {
    return (
      <div className="p-4 text-sm text-slate-500">
        Checking your permissions...
      </div>
    );
  }

  if (!role || !allowed.includes(role)) {
    return (
      <div className="p-4 text-sm text-red-600">
        You don&apos;t have permission to view this section.
      </div>
    );
  }

  return <>{children}</>;
}
