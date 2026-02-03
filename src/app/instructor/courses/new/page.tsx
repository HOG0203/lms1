"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useAuth } from "@/components/auth-provider";

import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/lib/supabase";
import { CourseForm } from "@/components/course-form";

export default function NewInstructorCoursePage() {
  const router = useRouter();
  const { toast } = useToast();
  const { user } = useAuth();
  const [isLoading, setIsLoading] = useState(false);

  async function onSubmit(values: any) {
    if (!user) return;
    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .from("courses")
        .insert([{ ...values, instructor_id: user.id }]) // 본인 ID 주입
        .select()
        .single();

      if (error) throw error;

      toast({
        title: "강좌 생성 완료",
        description: "이제 커리큘럼을 추가할 수 있습니다.",
      });
      
      router.push(`/instructor/courses/${data.id}`);
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "생성 실패",
        description: error.message,
      });
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="max-w-2xl mx-auto py-8">
      <div className="flex items-center gap-4 mb-8">
        <Button asChild variant="ghost" size="icon">
          <Link href="/instructor/courses">
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
        <h1 className="text-2xl font-bold font-headline">새 강좌 만들기</h1>
      </div>

      <div className="bg-white p-6 rounded-lg border shadow-sm">
        <CourseForm onSubmit={onSubmit} loading={isLoading} submitLabel="강좌 생성" />
      </div>
    </div>
  );
}
