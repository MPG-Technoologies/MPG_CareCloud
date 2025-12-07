"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";

export function DashboardHeader() {
  const router = useRouter();
  const supabase = getSupabaseBrowserClient();

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    router.push("/login");
  };

  return (
    <header className="h-14 flex items-center justify-between px-4 border-b border-slate-200 bg-white">
      <div className="font-semibold text-emerald-700">MPG CareCloud</div>
      <div className="flex items-center gap-3 text-xs text-slate-500">
        <span>Dashboard</span>
        <button
          onClick={handleSignOut}
          className="rounded-md border border-slate-300 bg-white px-3 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100"
        >
          Sign out
        </button>
      </div>
    </header>
  );
}
