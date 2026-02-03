"use client";

import { useEffect, useState } from "react";
import { BookOpen, Users, Clock } from "lucide-react";
import { useAuth } from "@/components/auth-provider";
import { supabase } from "@/lib/supabase";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function InstructorDashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    totalCourses: 0,
    totalStudents: 0,
    recentEnrollments: 0
  });

  useEffect(() => {
    async function fetchStats() {
      if (!user) return;

      // 1. 내 강좌 수
      const { count: courseCount } = await supabase
        .from("courses")
        .select("*", { count: "exact", head: true })
        .eq("instructor_id", user.id);

      // 2. 내 강좌에 등록된 총 수강생 수 (중복 포함)
      // Note: This is a simplified query. For accurate distinct students, we need a more complex query or RPC.
      const { data: myCourses } = await supabase
        .from("courses")
        .select("id")
        .eq("instructor_id", user.id);
      
      let enrollmentCount = 0;
      if (myCourses && myCourses.length > 0) {
        const courseIds = myCourses.map(c => c.id);
        const { count } = await supabase
          .from("enrollments")
          .select("*", { count: "exact", head: true })
          .in("course_id", courseIds);
        enrollmentCount = count || 0;
      }

      setStats({
        totalCourses: courseCount || 0,
        totalStudents: enrollmentCount, // This is total enrollments
        recentEnrollments: 0 // Placeholder
      });
    }

    fetchStats();
  }, [user]);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold font-headline">강사 대시보드</h1>
      
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">운영 중인 강좌</CardTitle>
            <BookOpen className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalCourses}</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">총 수강생(누적)</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalStudents}</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">평균 진도율</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">- %</div>
            <p className="text-xs text-muted-foreground">준비 중</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
