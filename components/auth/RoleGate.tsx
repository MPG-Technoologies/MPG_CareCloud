"use client";

import type { ReactNode } from "react";
import { useCurrentUserRole } from "@/lib/supabase/useCurrentUserRole";

type Props = {
  allowedRoles: string[];
  children: ReactNode;
  fallback?: ReactNode;
};

export function RoleGate({ allowedRoles, children, fallback }: Props) {
  const { role, loading } = useCurrentUserRole();

  if (loading) {
    return <p className="text-sm text-slate-500">Checking permissions…</p>;
  }

  const isAllowed =
    role &&
    Array.isArray(allowedRoles) &&
    allowedRoles.includes(role);

  if (!isAllowed) {
    return (
      fallback ?? (
        <p className="text-sm text-red-600">
          You do not have permission to view this page.
        </p>
      )
    );
  }

  return <>{children}</>;
}
