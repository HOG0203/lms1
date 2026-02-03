"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { BookOpen, GraduationCap } from "lucide-react";

import { supabase } from "@/lib/supabase";
import { useAuth } from "@/components/auth-provider";
import { CourseCard } from "@/components/course-card";
import { Button } from "@/components/ui/button";
import Link from "next/link";

export default function MyCoursesPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  
  const [courses, setCourses] = React.useState<any[]>([]);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    if (authLoading) return;
    
    if (!user) {
      router.push("/login");
      return;
    }

    const fetchMyCourses = async () => {
      setLoading(true);
      try {
        const { data, error } = await supabase
          .from("enrollments")
          .select(`
            courses (
              *
            )
          `)
          .eq("user_id", user.id);

        if (error) {
          console.error("나의 강좌 로드 실패:", error);
        } else if (data) {
          // Flatten the response and format field names
          const formattedCourses = data
            .filter((item: any) => item.courses)
            .map((item: any) => ({
              ...item.courses,
              imageId: item.courses.image_id
            }));
          setCourses(formattedCourses);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchMyCourses();
  }, [user, authLoading, router]);

  if (authLoading || loading) {
    return (
      <div className="container mx-auto px-4 py-32 text-center">
        강좌 정보를 불러오는 중...
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-16">
      <div className="mb-12 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-4xl font-bold font-headline flex items-center gap-3">
            <GraduationCap className="h-10 w-10 text-primary" />
            나의 학습실
          </h1>
          <p className="mt-2 text-muted-foreground text-lg">
            현재 수강 중인 강좌들을 확인하고 학습을 이어가세요.
          </p>
        </div>
        <Button asChild variant="outline">
          <Link href="/#courses">
            <BookOpen className="mr-2 h-4 w-4" />
            새로운 강좌 찾기
          </Link>
        </Button>
      </div>

      {courses.length > 0 ? (
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
          {courses.map((course) => (
            <CourseCard key={course.id} course={course} />
          ))}
        </div>
      ) : (
        <div className="rounded-xl border-2 border-dashed p-20 text-center">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-muted mb-6">
            <BookOpen className="h-10 w-10 text-muted-foreground" />
          </div>
          <h2 className="text-2xl font-bold mb-2">수강 중인 강좌가 없습니다.</h2>
          <p className="text-muted-foreground mb-8">
            다양한 전문가들의 강좌를 둘러보고 학습을 시작해 보세요!
          </p>
          <Button asChild size="lg" className="bg-primary text-primary-foreground">
            <Link href="/#courses">강좌 목록 보러가기</Link>
          </Button>
        </div>
      )}
    </div>
  );
}
