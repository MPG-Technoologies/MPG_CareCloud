import { getSupabaseBrowserClient } from "./client";

export type UserProfile = {
  id: string;
  full_name: string | null;
  role: string | null;
};

/**
 * Fetch the current user's profile (by auth.uid()).
 * Assumes profiles.id = auth.users.id (Supabase default).
 */
export async function fetchCurrentProfile(): Promise<UserProfile | null> {
  const supabase = getSupabaseBrowserClient();

  // 1) Get current auth user
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError) {
    console.error("Error loading auth user:", userError);
    return null;
  }

  if (!user) {
    // Not logged in
    return null;
  }

  // 2) Load profile using id (NOT user_id)
  const { data, error } = await supabase
    .from("profiles")
    .select("id, full_name, role")
    .eq("id", user.id)
    .maybeSingle();

  if (error) {
    console.error("Error loading current profile (message):", error.message);
    console.error("Error loading current profile (full):", error);
    return null;
  }

  if (!data) {
    console.warn("No profile row found for user id:", user.id);
    return null;
  }

  return data as UserProfile;
}
