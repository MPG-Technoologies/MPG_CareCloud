"use client";

import React from "react";
import { useCurrentUserRole } from "@/lib/supabase/useCurrentUserRole";

type RoleGateProps = {
  allowedRoles?: string[];  // now optional
  children: React.ReactNode;
  fallback?: React.ReactNode;
};

export function RoleGate({
  allowedRoles = [],        // safe default
  children,
  fallback,
}: RoleGateProps) {
  const { role, loading, error } = useCurrentUserRole();

  if (loading) {
    return (
      <p className="text-sm text-slate-500">
        Checking permissions…
      </p>
    );
  }

  const isAllowed =
    !!role &&
    Array.isArray(allowedRoles) &&
    allowedRoles.length > 0 &&
    allowedRoles.includes(role);

  if (error || !isAllowed) {
    if (fallback) return <>{fallback}</>;
    return (
      <p className="text-sm text-red-600">
        You don&apos;t have permission to view this page.
      </p>
    );
  }

  return <>{children}</>;
}
