"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/auth-provider";
import { supabase } from "@/lib/supabase";

export function useInstructor() {
  const { user, loading: authLoading } = useAuth();
  const [isInstructor, setIsInstructor] = useState(false);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    async function checkInstructor() {
      if (authLoading) return;

      if (!user) {
        setIsInstructor(false);
        setLoading(false);
        return;
      }

      try {
        const { data, error } = await supabase
          .from("profiles")
          .select("role")
          .eq("id", user.id)
          .single();

        // Admin also has access to instructor features
        if (error || !data || (data.role !== "instructor" && data.role !== "admin")) {
          setIsInstructor(false);
        } else {
          setIsInstructor(true);
        }
      } catch (error) {
        console.error("Instructor check failed", error);
        setIsInstructor(false);
      } finally {
        setLoading(false);
      }
    }

    checkInstructor();
  }, [user, authLoading]);

  return { isInstructor, loading };
}
