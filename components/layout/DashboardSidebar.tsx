"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

type NavLinkProps = {
  href: string;
  label: string;
};

function NavLink({ href, label }: NavLinkProps) {
  const pathname = usePathname();
  const isActive =
    pathname === href || (href !== "/dashboard" && pathname.startsWith(href));

  return (
    <Link
      href={href}
      className={[
        "flex items-center px-3 py-2 rounded-md text-sm font-medium",
        isActive
          ? "bg-emerald-50 text-emerald-700"
          : "text-slate-600 hover:bg-slate-50 hover:text-slate-900",
      ].join(" ")}
    >
      {label}
    </Link>
  );
}

export function DashboardSidebar() {
  return (
    <aside className="hidden md:flex w-56 flex-col border-r border-slate-200 bg-white">
      <div className="h-14 flex items-center px-4 border-b border-slate-200">
        <span className="text-sm font-semibold text-emerald-700">
          MPG CareCloud
        </span>
      </div>

      <nav className="flex-1 p-3 space-y-1">
        <NavLink href="/dashboard" label="Overview" />
        <NavLink href="/dashboard/patients" label="Patients" />
        <NavLink href="/dashboard/appointments" label="Appointments" />
        <NavLink href="/dashboard/doctors" label="Doctors" />
        <NavLink href="/dashboard/admissions" label="Admissions" />
        <NavLink href="/dashboard/lab" label="Lab" />
        <NavLink href="/dashboard/pharmacy" label="Pharmacy" />
        <NavLink href="/dashboard/rooms" label="Rooms" />
        <NavLink href="/dashboard/billing" label="Billing" />
        <NavLink href="/dashboard/settings" label="Settings" />
        <NavLink href="/dashboard/admin" label="Admin" />
      </nav>

      <div className="px-3 pb-3 text-[11px] text-slate-400">
        v0.1 · MVP
      </div>
    </aside>
  );
}
