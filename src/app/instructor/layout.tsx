"use client";

import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import {
  LayoutDashboard,
  BookOpen,
  Users,
  LogOut,
  Home,
} from "lucide-react";
import { useEffect } from "react";
import { useInstructor } from "@/hooks/use-instructor";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/logo";
import { DashboardHeader } from "@/components/dashboard-header";

const sidebarItems = [
  { icon: LayoutDashboard, label: "대시보드", href: "/instructor" },
  { icon: BookOpen, label: "강좌 관리", href: "/instructor/courses" },
  { icon: Users, label: "수강생 관리", href: "/instructor/students" },
];

export default function InstructorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { isInstructor, loading } = useInstructor();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!loading && !isInstructor) {
      router.replace("/");
    }
  }, [isInstructor, loading, router]);

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <p>권한 확인 중...</p>
      </div>
    );
  }

  if (!isInstructor) {
    return null;
  }

  return (
    <div className="flex h-screen bg-muted/40">
      {/* Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-10 hidden w-64 flex-col border-r bg-background sm:flex">
        <div className="flex h-14 items-center border-b px-4 lg:h-[60px] lg:px-6">
          <Link href="/" className="flex items-center gap-2 font-semibold">
            <Logo />
            <span className="text-sm text-muted-foreground ml-2">Instructor</span>
          </Link>
        </div>
        <div className="flex-1 overflow-auto py-2">
          <nav className="grid items-start px-2 text-sm font-medium lg:px-4">
            {sidebarItems.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-3 rounded-lg px-3 py-2 transition-all hover:text-primary ${
                    isActive
                      ? "bg-muted text-primary"
                      : "text-muted-foreground"
                  }`}
                >
                  <item.icon className="h-4 w-4" />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>
        <div className="mt-auto p-4 border-t space-y-2">
          <Button asChild variant="outline" className="w-full justify-start gap-2">
            <Link href="/">
              <Home className="h-4 w-4" />
              사이트로 돌아가기
            </Link>
          </Button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex flex-col sm:gap-4 sm:pl-64 w-full">
        <DashboardHeader />
        <main className="flex-1 items-start gap-4 p-4 sm:px-6 sm:py-0 md:gap-8">
          {children}
        </main>
      </div>
    </div>
  );
}
