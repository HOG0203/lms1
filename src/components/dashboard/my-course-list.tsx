"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CourseCard } from "@/components/course-card";

interface MyCourseListProps {
  userId: string;
}

export function MyCourseList({ userId }: MyCourseListProps) {
  const [courses, setCourses] = useState<any[]>([]);

  useEffect(() => {
    async function fetchMyCourses() {
      const { data } = await supabase
        .from("enrollments")
        .select(`
          courses (
            id,
            title,
            description,
            instructor,
            image_id,
            created_at
          )
        `)
        .eq("user_id", userId)
        .order("enrolled_at", { ascending: false })
        .limit(3);

      if (data) {
        setCourses(data.map((item: any) => ({
            ...item.courses,
            imageId: item.courses.image_id
        })));
      }
    }
    fetchMyCourses();
  }, [userId]);

  if (courses.length === 0) return null;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold font-headline">내 강좌 (최근)</h2>
        <Button asChild variant="link">
          <Link href="/courses/mine">전체 보기</Link>
        </Button>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {courses.map((course) => (
          <CourseCard key={course.id} course={course} />
        ))}
      </div>
    </div>
  );
}
