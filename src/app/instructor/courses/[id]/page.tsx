"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, ExternalLink } from "lucide-react";
import Link from "next/link";

import { supabase } from "@/lib/supabase";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { CurriculumEditor } from "@/components/admin/curriculum-editor";
import { CourseForm } from "@/components/course-form";

export default function EditInstructorCoursePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = React.use(params);
  const router = useRouter();
  const { toast } = useToast();
  const [loading, setLoading] = React.useState(true);
  const [course, setCourse] = React.useState<any>(null);
  const [modules, setModules] = React.useState<any[]>([]);
  const [activeTab, setActiveTab] = React.useState("basic");

  const fetchData = React.useCallback(async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("courses")
      .select(`
        *,
        modules (
          *,
          lessons (*)
        )
      `)
      .eq("id", id)
      .single();

    if (error || !data) {
      toast({ variant: "destructive", title: "로드 실패", description: "강좌 정보를 찾을 수 없습니다." });
      router.push("/instructor/courses");
      return;
    }

    setCourse(data);
    const sortedModules = data.modules.sort((a: any, b: any) => a.order_index - b.order_index);
    sortedModules.forEach((m: any) => {
      m.lessons.sort((a: any, b: any) => a.order_index - b.order_index);
    });
    setModules(sortedModules);
    setLoading(false);
  }, [id, router, toast]);

  React.useEffect(() => {
    fetchData();
  }, [fetchData]);

  const onUpdateBasicInfo = async (values: any) => {
    const { error } = await supabase
      .from("courses")
      .update({
        title: values.title,
        description: values.description,
        instructor: values.instructor,
        image_id: values.image_id
      })
      .eq("id", id);

    if (error) {
      toast({ variant: "destructive", title: "수정 실패", description: error.message });
    } else {
      toast({ title: "수정 완료", description: "강좌 정보가 업데이트되었습니다." });
    }
  };

  if (loading) return <div className="p-8 text-center">로딩 중...</div>;

  return (
    <div className="max-w-4xl mx-auto py-8 space-y-8">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button asChild variant="ghost" size="icon">
            <Link href="/instructor/courses">
              <ArrowLeft className="h-4 w-4" />
            </Link>
          </Button>
          <h1 className="text-2xl font-bold font-headline">강좌 수정</h1>
        </div>
        
        {/* 미리보기 버튼 */}
        <Button asChild variant="outline" className="gap-2">
          <Link href={`/courses/${id}?preview=true`}>
            <ExternalLink className="h-4 w-4" />
            학생 뷰 미리보기
          </Link>
        </Button>
      </div>

      <Tabs 
        value={activeTab} 
        onValueChange={setActiveTab} 
        className="w-full"
      >
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="basic">기본 정보</TabsTrigger>
          <TabsTrigger value="curriculum">커리큘럼 (모듈/레슨)</TabsTrigger>
        </TabsList>
        
        <TabsContent value="basic" className="mt-6">
          <div className="bg-white p-6 rounded-lg border shadow-sm">
            <CourseForm 
              initialData={{
                title: course.title,
                description: course.description,
                instructor: course.instructor,
                image_id: course.image_id || "",
              }} 
              onSubmit={onUpdateBasicInfo} 
              submitLabel="저장하기"
            />
          </div>
        </TabsContent>
        
        <TabsContent value="curriculum" className="mt-6">
          <div className="bg-white p-6 rounded-lg border shadow-sm">
            <CurriculumEditor 
              courseId={id} 
              initialModules={modules} 
              onUpdate={fetchData} 
            />
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
