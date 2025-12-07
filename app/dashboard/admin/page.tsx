"use client";

import { PageHeader } from "@/components/ui/page-header";
import { useCurrentUserRole } from "@/lib/supabase/useCurrentUserRole";

export default function AdminPage() {
  const { role, loading, error } = useCurrentUserRole();

  if (loading) {
    return (
      <div className="space-y-4">
        <PageHeader
          title="Admin"
          description="Loading your admin permissions..."
        />
        <p className="text-sm text-slate-500">Checking access…</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-4">
        <PageHeader
          title="Admin"
          description="Manage staff roles, departments, and system configuration."
        />
        <p className="text-sm text-red-600">
          Failed to load your profile: {error}
        </p>
      </div>
    );
  }

  if (role !== "admin") {
    return (
      <div className="space-y-4">
        <PageHeader
          title="Admin"
          description="Manage staff roles, departments, and system configuration."
        />
        <p className="text-sm text-slate-500">
          You don&apos;t have access to this section. Ask an administrator to
          grant you the <span className="font-mono text-xs bg-slate-100 px-1 py-0.5 rounded">admin</span> role.
        </p>
      </div>
    );
  }

  // Role is admin
  return (
    <div className="space-y-4">
      <PageHeader
        title="Admin"
        description="Manage staff roles, departments, and system configuration."
      />

      <div className="grid gap-4 md:grid-cols-2">
        <section className="rounded-lg border border-slate-200 bg-white p-4">
          <h2 className="text-sm font-semibold text-slate-900 mb-2">
            Staff &amp; roles
          </h2>
          <p className="text-sm text-slate-500 mb-3">
            Future module to manage users, assign roles (doctor, nurse, cashier,
            admin) and control access.
          </p>
          <ul className="text-sm text-slate-500 list-disc list-inside space-y-1">
            <li>View staff list</li>
            <li>Assign roles and permissions</li>
            <li>Deactivate / re-activate accounts</li>
          </ul>
        </section>

        <section className="rounded-lg border border-slate-200 bg-white p-4">
          <h2 className="text-sm font-semibold text-slate-900 mb-2">
            Hospital configuration
          </h2>
          <p className="text-sm text-slate-500 mb-3">
            Future settings for departments, service items, and billing rules.
          </p>
          <ul className="text-sm text-slate-500 list-disc list-inside space-y-1">
            <li>Departments &amp; clinics</li>
            <li>Billing service catalogue</li>
            <li>Default tax &amp; discounts</li>
          </ul>
        </section>

        <section className="rounded-lg border border-slate-200 bg-white p-4">
          <h2 className="text-sm font-semibold text-slate-900 mb-2">
            System settings
          </h2>
          <p className="text-sm text-slate-500 mb-3">
            Technical configuration: branding, locale, time zone, and audit
            policies.
          </p>
          <ul className="text-sm text-slate-500 list-disc list-inside space-y-1">
            <li>Logo, name &amp; colours per organisation</li>
            <li>Time zone &amp; currency</li>
            <li>Audit log retention</li>
          </ul>
        </section>

        <section className="rounded-lg border border-slate-200 bg-white p-4">
          <h2 className="text-sm font-semibold text-slate-900 mb-2">
            Subscription &amp; usage
          </h2>
          <p className="text-sm text-slate-500 mb-3">
            Placeholder for your future multi-tenant tracking system: active
            orgs, plan, and usage.
          </p>
          <ul className="text-sm text-slate-500 list-disc list-inside space-y-1">
            <li>Current plan &amp; limits</li>
            <li>Active staff seats</li>
            <li>Billing contact details</li>
          </ul>
        </section>
      </div>
    </div>
  );
}
