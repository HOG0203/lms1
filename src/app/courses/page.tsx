"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { CourseCard } from "@/components/course-card";
import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";

export default function CoursesPage() {
  const [courses, setCourses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    async function fetchCourses() {
      setLoading(true);
      let query = supabase
        .from("courses")
        .select("*")
        .order("created_at", { ascending: false });

      if (searchTerm) {
        query = query.ilike('title', `%${searchTerm}%`);
      }

      const { data, error } = await query;

      if (!error && data) {
        setCourses(data.map(course => ({
            ...course,
            imageId: course.image_id
        })));
      }
      setLoading(false);
    }

    // Debounce simple implementation
    const timer = setTimeout(() => {
        fetchCourses();
    }, 300);

    return () => clearTimeout(timer);
  }, [searchTerm]);

  return (
    <div className="container mx-auto py-10 px-4">
      <div className="mb-8 space-y-4">
        <h1 className="text-3xl font-bold font-headline">수강신청</h1>
        <p className="text-muted-foreground">다양한 강좌를 탐색하고 새로운 배움을 시작하세요.</p>
        
        <div className="relative max-w-md">
            <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            <Input 
                placeholder="강좌명 검색..." 
                className="pl-10"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
            />
        </div>
      </div>

      {loading ? (
          <div className="text-center py-20 text-muted-foreground">강좌 목록을 불러오는 중...</div>
      ) : courses.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {courses.map((course) => (
            <CourseCard key={course.id} course={course} />
          ))}
        </div>
      ) : (
        <div className="text-center py-20 border rounded-lg bg-muted/30">
            <p className="text-lg text-muted-foreground">등록된 강좌가 없습니다.</p>
        </div>
      )}
    </div>
  );
}
