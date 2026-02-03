"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { courses } from "@/lib/mock-data";
import { supabase } from "@/lib/supabase";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function SeedPage() {
  const [loading, setLoading] = useState(false);
  const [logs, setLogs] = useState<string[]>([]);

  const addLog = (msg: string) => setLogs((prev) => [...prev, msg]);

  const handleSeed = async () => {
    setLoading(true);
    setLogs([]);
    addLog("데이터 업로드 시작...");

    try {
      for (const course of courses) {
        // 1. Course 추가
        addLog(`강좌 추가 중: ${course.title}`);
        const { data: courseData, error: courseError } = await supabase
          .from("courses")
          .insert({
            title: course.title,
            description: course.description,
            instructor: course.instructor,
            image_id: course.imageId,
          })
          .select()
          .single();

        if (courseError) throw new Error(`강좌 추가 실패: ${courseError.message}`);
        const newCourseId = courseData.id;

        // 2. Modules 추가
        for (const [mIndex, module] of course.modules.entries()) {
          const { data: moduleData, error: moduleError } = await supabase
            .from("modules")
            .insert({
              course_id: newCourseId,
              title: module.title,
              order_index: mIndex,
            })
            .select()
            .single();

          if (moduleError) throw new Error(`모듈 추가 실패: ${moduleError.message}`);
          const newModuleId = moduleData.id;

          // 3. Lessons 추가
          const lessonsToInsert = module.lessons.map((lesson, lIndex) => ({
            module_id: newModuleId,
            title: lesson.title,
            type: lesson.type,
            duration: lesson.duration,
            order_index: lIndex,
            // isCompleted는 사용자별 데이터이므로 여기서는 제외 (기본값 false)
          }));

          if (lessonsToInsert.length > 0) {
            const { error: lessonError } = await supabase
              .from("lessons")
              .insert(lessonsToInsert);
            
            if (lessonError) throw new Error(`레슨 추가 실패: ${lessonError.message}`);
          }
        }
      }
      addLog("✅ 모든 데이터 업로드 완료!");
    } catch (error: any) {
      addLog(`❌ 오류 발생: ${error.message}`);
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mx-auto p-8 max-w-2xl">
      <Card>
        <CardHeader>
          <CardTitle>데이터베이스 초기화 (Seeding)</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-muted-foreground">
            mock-data.ts의 내용을 Supabase DB로 업로드합니다.<br />
            이미 데이터가 있다면 중복될 수 있으니 주의하세요.
          </p>
          <Button onClick={handleSeed} disabled={loading} className="w-full">
            {loading ? "업로드 중..." : "Mock 데이터 업로드 시작"}
          </Button>
          
          <div className="bg-slate-950 text-slate-50 p-4 rounded-md h-64 overflow-y-auto text-sm font-mono">
            {logs.length === 0 ? "대기 중..." : logs.map((log, i) => (
              <div key={i}>{log}</div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
