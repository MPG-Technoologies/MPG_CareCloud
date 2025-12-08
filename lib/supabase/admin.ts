"use client";

import { getSupabaseBrowserClient } from "./client";

export async function fetchAllProfiles() {
  const supabase = getSupabaseBrowserClient();

  return supabase
    .from("profiles")
    .select("id, role, created_at")
    .order("created_at", { ascending: true });
}

export async function updateUserRole(
  userId: string,
  role: string
) {
  const supabase = getSupabaseBrowserClient();

  return supabase
    .from("profiles")
    .update({ role })
    .eq("id", userId);
}
