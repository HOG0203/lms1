"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { BookOpen, Users, Video, CheckCircle } from "lucide-react";

export default function AdminDashboard() {
  const [stats, setStats] = useState({
    totalCourses: 0,
    totalUsers: 0,
    totalLessons: 0,
    totalEnrollments: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchStats() {
      setLoading(true);
      try {
        // 1. 총 강좌 수
        const { count: courseCount } = await supabase
          .from("courses")
          .select("*", { count: "exact", head: true });

        // 2. 총 프로필(사용자) 수
        const { count: userCount } = await supabase
          .from("profiles")
          .select("*", { count: "exact", head: true });

        // 3. 총 레슨 수
        const { count: lessonCount } = await supabase
          .from("lessons")
          .select("*", { count: "exact", head: true });

        // 4. 총 수강 신청 수
        const { count: enrollmentCount } = await supabase
          .from("enrollments")
          .select("*", { count: "exact", head: true });

        setStats({
          totalCourses: courseCount || 0,
          totalUsers: userCount || 0,
          totalLessons: lessonCount || 0,
          totalEnrollments: enrollmentCount || 0,
        });
      } catch (error) {
        console.error("통계 로드 실패:", error);
      } finally {
        setLoading(false);
      }
    }

    fetchStats();
  }, []);

  const statCards = [
    {
      label: "총 강좌 수",
      value: stats.totalCourses,
      icon: BookOpen,
      color: "text-blue-600",
      bg: "bg-blue-100",
    },
    {
      label: "총 사용자 수",
      value: stats.totalUsers,
      icon: Users,
      color: "text-green-600",
      bg: "bg-green-100",
    },
    {
      label: "총 레슨 수",
      value: stats.totalLessons,
      icon: Video,
      color: "text-purple-600",
      bg: "bg-purple-100",
    },
    {
      label: "총 수강 신청 수",
      value: stats.totalEnrollments,
      icon: CheckCircle,
      color: "text-orange-600",
      bg: "bg-orange-100",
    },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold font-headline mb-2">관리자 대시보드</h1>
        <p className="text-muted-foreground">
          현재 학습 플랫폼의 전반적인 현황입니다.
        </p>
      </div>
      
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {statCards.map((card) => (
          <div key={card.label} className="rounded-xl border bg-card text-card-foreground shadow p-6">
            <div className="flex items-center justify-between space-y-0 pb-2">
              <h3 className="text-sm font-medium">{card.label}</h3>
              <div className={`${card.bg} ${card.color} p-2 rounded-md`}>
                <card.icon className="h-4 w-4" />
              </div>
            </div>
            <div className="pt-2">
              <div className="text-2xl font-bold">
                {loading ? "..." : card.value.toLocaleString()}
              </div>
              <p className="text-xs text-muted-foreground">실시간 데이터</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid gap-4 md:grid-cols-2 mt-8">
        <div className="rounded-xl border bg-white p-6 shadow-sm">
          <h3 className="font-semibold mb-4">최근 활동</h3>
          <p className="text-sm text-muted-foreground">준비 중인 기능입니다.</p>
        </div>
        <div className="rounded-xl border bg-white p-6 shadow-sm">
          <h3 className="font-semibold mb-4">인기 강좌</h3>
          <p className="text-sm text-muted-foreground">준비 중인 기능입니다.</p>
        </div>
      </div>
    </div>
  );
}