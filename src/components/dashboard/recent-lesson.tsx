"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { PlayCircle } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

interface RecentLessonProps {
  userId: string;
}

export function RecentLesson({ userId }: RecentLessonProps) {
  const [recent, setRecent] = useState<any>(null);

  useEffect(() => {
    async function fetchRecent() {
      // 가장 최근에 업데이트된 progress 조회
      const { data, error } = await supabase
        .from("progress")
        .select(`
          updated_at,
          lessons (
            id,
            title,
            modules (
              courses (
                id,
                title
              )
            )
          )
        `)
        .eq("user_id", userId)
        .order("updated_at", { ascending: false })
        .limit(1)
        .maybeSingle();

      if (data && data.lessons) {
        setRecent({
          courseId: data.lessons.modules.courses.id,
          courseTitle: data.lessons.modules.courses.title,
          lessonTitle: data.lessons.title,
          updatedAt: new Date(data.updated_at).toLocaleDateString(),
        });
      }
    }
    fetchRecent();
  }, [userId]);

  if (!recent) return null;

  return (
    <Card className="col-span-full">
      <CardHeader>
        <CardTitle>최근 학습 활동</CardTitle>
      </CardHeader>
      <CardContent className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-bold">{recent.courseTitle}</h3>
          <p className="text-sm text-muted-foreground">{recent.lessonTitle} • {recent.updatedAt}</p>
        </div>
        <Button asChild>
          <Link href={`/courses/${recent.courseId}`}>
            <PlayCircle className="mr-2 h-4 w-4" />
            이어보기
          </Link>
        </Button>
      </CardContent>
    </Card>
  );
}
