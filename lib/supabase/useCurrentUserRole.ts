"use client";

import { useEffect, useState } from "react";
import { fetchCurrentProfile, UserProfile } from "./profile";

export function useCurrentUserRole() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    async function load() {
      setLoading(true);
      const p = await fetchCurrentProfile();
      if (!isMounted) return;
      setProfile(p);
      setLoading(false);
    }

    load();

    return () => {
      isMounted = false;
    };
  }, []);

  return {
    profile,
    role: profile?.role ?? "staff", // default if no profile/role
    loading,
  };
}
