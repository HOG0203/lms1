"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BookOpen, CheckCircle, Clock } from "lucide-react";

interface StatsCardsProps {
  userId: string;
}

export function StatsCards({ userId }: StatsCardsProps) {
  const [stats, setStats] = useState({
    total: 0,
    completed: 0,
    inProgress: 0,
    averageProgress: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchStats() {
      setLoading(true);
      try {
        // 1. 내 수강 강좌 및 전체 레슨 구조 조회
        // Supabase 조인을 사용하여 강좌 -> 모듈 -> 레슨 정보를 가져옵니다.
        const { data: enrollments, error: enrollError } = await supabase
          .from("enrollments")
          .select(`
            course_id,
            courses (
              id,
              modules (
                id,
                lessons (
                  id
                )
              )
            )
          `)
          .eq("user_id", userId);

        if (enrollError) throw enrollError;

        // 2. 내 진도 조회 (완료된 레슨만)
        const { data: progressList, error: progressError } = await supabase
          .from("progress")
          .select("lesson_id")
          .eq("user_id", userId)
          .eq("is_completed", true);

        if (progressError) throw progressError;

        if (!enrollments || enrollments.length === 0) {
          setStats({ total: 0, completed: 0, inProgress: 0, averageProgress: 0 });
          return;
        }

        const completedLessonIds = new Set(progressList?.map(p => p.lesson_id) || []);
        
        let completedCoursesCount = 0;
        let totalProgressSum = 0;

        enrollments.forEach((enrollment: any) => {
          const course = enrollment.courses;
          if (!course) return;

          // 해당 강좌의 모든 레슨 ID 추출
          const allLessonIds = course.modules?.flatMap((m: any) => 
            m.lessons?.map((l: any) => l.id) || []
          ) || [];
          
          const totalLessons = allLessonIds.length;
          if (totalLessons === 0) {
            totalProgressSum += 0;
            return;
          }

          // 완료된 레슨 수 계산
          const completedCount = allLessonIds.filter((id: string) => 
            completedLessonIds.has(id)
          ).length;

          const rate = completedCount / totalLessons;
          
          // 100% 완료 시 카운트 증가
          if (rate >= 1) {
            completedCoursesCount++;
          }
          totalProgressSum += rate;
        });

        const avgProgress = enrollments.length > 0 
          ? Math.round((totalProgressSum / enrollments.length) * 100) 
          : 0;

        setStats({
          total: enrollments.length,
          completed: completedCoursesCount,
          inProgress: enrollments.length - completedCoursesCount,
          averageProgress: avgProgress,
        });
      } catch (error) {
        console.error("Failed to fetch dashboard stats:", error);
      } finally {
        setLoading(false);
      }
    }
    
    fetchStats();
  }, [userId]);

  return (
    <div className="grid gap-4 md:grid-cols-3">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">수강 중인 강좌</CardTitle>
          <BookOpen className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">
            {loading ? "..." : stats.total}
          </div>
          <p className="text-xs text-muted-foreground mt-1">
            진행 중: {stats.inProgress}개
          </p>
        </CardContent>
      </Card>
      
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">완료한 강좌</CardTitle>
          <CheckCircle className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">
            {loading ? "..." : stats.completed}
          </div>
          <p className="text-xs text-muted-foreground mt-1">
            달성률: {stats.total > 0 ? Math.round((stats.completed / stats.total) * 100) : 0}%
          </p>
        </CardContent>
      </Card>
      
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">평균 진도율</CardTitle>
          <Clock className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">
            {loading ? "..." : `${stats.averageProgress}%`}
          </div>
          <div className="mt-2 h-2 w-full bg-secondary rounded-full overflow-hidden">
            <div 
              className="h-full bg-primary transition-all duration-500" 
              style={{ width: `${stats.averageProgress}%` }}
            />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}