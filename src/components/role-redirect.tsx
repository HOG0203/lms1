"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/auth-provider";
import { supabase } from "@/lib/supabase";

export function RoleRedirect() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (loading || !user) return;

    async function checkRole() {
      const { data } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", user!.id)
        .single();

      if (data?.role === "admin") {
        router.replace("/admin");
      } else if (data?.role === "instructor") {
        router.replace("/instructor");
      }
    }

    checkRole();
  }, [user, loading, router]);

  return null;
}
