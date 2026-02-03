"use client";

import { LandingPage } from "@/components/landing-page";
import { StudentDashboard } from "@/components/student-dashboard";
import { RoleRedirect } from "@/components/role-redirect";
import { useAuth } from "@/components/auth-provider";

export default function Home() {
  const { user, loading } = useAuth();

  if (loading) {
    return <div className="flex h-screen items-center justify-center">로딩 중...</div>;
  }

  return (
    <div className="flex flex-col">
      <RoleRedirect />
      {user ? <StudentDashboard user={user} /> : <LandingPage />}
    </div>
  );
}
