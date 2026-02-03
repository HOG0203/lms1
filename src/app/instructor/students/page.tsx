"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/components/auth-provider";
import { supabase } from "@/lib/supabase";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Progress } from "@/components/ui/progress";

export type StudentProgress = {
  studentId: string;
  studentName: string;
  courseTitle: string;
  enrolledAt: string;
  completedLessons: number;
  totalLessons: number;
  progressRate: number;
};

export default function InstructorStudentsPage() {
  const { user } = useAuth();
  const [students, setStudents] = useState<StudentProgress[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      if (!user) return;
      setLoading(true);

      try {
        // 1. 내 강좌 목록 가져오기
        const { data: courses, error: courseError } = await supabase
          .from("courses")
          .select("id, title")
          .eq("instructor_id", user.id);

        if (courseError || !courses || courses.length === 0) {
          setStudents([]);
          setLoading(false);
          return;
        }

        const courseIds = courses.map(c => c.id);
        const courseMap = new Map(courses.map(c => [c.id, c.title]));

        // 2. 수강생(enrollments) 조회 (+ 프로필 정보)
        const { data: enrollments, error: enrollError } = await supabase
          .from("enrollments")
          .select(`
            user_id,
            course_id,
            enrolled_at,
            profiles (
              full_name,
              email
            )
          `)
          .in("course_id", courseIds);

        if (enrollError || !enrollments) {
          setStudents([]);
          setLoading(false);
          return;
        }

        // 3. 각 수강생의 진도율 계산
        const results: StudentProgress[] = [];

        await Promise.all(enrollments.map(async (enrollment: any) => {
          const studentName = enrollment.profiles?.full_name || enrollment.profiles?.email || "알 수 없음";

          // 전체 레슨 수 구하기 (해당 강좌의)
          // modules -> lessons
          const { data: modules } = await supabase
            .from("modules")
            .select("id")
            .eq("course_id", enrollment.course_id);
          
          const moduleIds = modules?.map(m => m.id) || [];
          
          let totalLessons = 0;
          let lessonIds: string[] = [];
          
          if (moduleIds.length > 0) {
            const { data: lessons } = await supabase
              .from("lessons")
              .select("id")
              .in("module_id", moduleIds);
            
            if (lessons) {
              totalLessons = lessons.length;
              lessonIds = lessons.map(l => l.id);
            }
          }

          // 완료한 레슨 수 구하기
          let completedCount = 0;
          if (lessonIds.length > 0) {
            const { count } = await supabase
              .from("progress")
              .select("id", { count: "exact", head: true })
              .eq("user_id", enrollment.user_id)
              .eq("is_completed", true)
              .in("lesson_id", lessonIds);
            
            completedCount = count || 0;
          }

          const rate = totalLessons > 0 ? Math.round((completedCount / totalLessons) * 100) : 0;

          results.push({
            studentId: enrollment.user_id,
            studentName,
            courseTitle: courseMap.get(enrollment.course_id) || "Unknown",
            enrolledAt: new Date(enrollment.enrolled_at).toLocaleDateString(),
            completedLessons: completedCount,
            totalLessons: totalLessons,
            progressRate: rate
          });
        }));

        setStudents(results);
      } catch (error) {
        console.error("Fetch stats failed:", error);
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, [user]);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold font-headline">수강생 진도 현황</h1>

      <div className="rounded-md border bg-white">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>수강생 이름</TableHead>
              <TableHead>강좌명</TableHead>
              <TableHead>수강 신청일</TableHead>
              <TableHead>진도율</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={4} className="text-center h-24">
                  데이터를 불러오는 중...
                </TableCell>
              </TableRow>
            ) : students.length === 0 ? (
              <TableRow>
                <TableCell colSpan={4} className="text-center h-24">
                  수강생 데이터가 없습니다.
                </TableCell>
              </TableRow>
            ) : (
              students.map((student, idx) => (
                <TableRow key={`${student.studentId}-${idx}`}>
                  <TableCell className="font-medium">{student.studentName}</TableCell>
                  <TableCell>{student.courseTitle}</TableCell>
                  <TableCell>{student.enrolledAt}</TableCell>
                  <TableCell className="w-[300px]">
                    <div className="flex items-center gap-2">
                      <Progress value={student.progressRate} className="h-2" />
                      <span className="text-sm w-12 text-right">{student.progressRate}%</span>
                    </div>
                    <div className="text-xs text-muted-foreground mt-1">
                      {student.completedLessons} / {student.totalLessons} 레슨 완료
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}