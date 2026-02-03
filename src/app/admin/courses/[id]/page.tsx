"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";

import { supabase } from "@/lib/supabase";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { CurriculumEditor } from "@/components/admin/curriculum-editor";
import { ImageUpload } from "@/components/image-upload";

const formSchema = z.object({
  title: z.string().min(2, "제목은 2자 이상이어야 합니다."),
  description: z.string().min(10, "설명은 10자 이상이어야 합니다."),
  instructor: z.string().min(2, "강사명은 2자 이상이어야 합니다."),
  image_id: z.string().optional(),
});

export default function EditCoursePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = React.use(params);
  const router = useRouter();
  const { toast } = useToast();
  const [loading, setLoading] = React.useState(true);
  const [modules, setModules] = React.useState<any[]>([]);
  
  // 탭 상태 관리 (초기값: basic)
  const [activeTab, setActiveTab] = React.useState("basic");

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: "",
      description: "",
      instructor: "",
      image_id: "",
    },
  });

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
      router.push("/admin/courses");
      return;
    }

    form.reset({
      title: data.title,
      description: data.description,
      instructor: data.instructor,
      image_id: data.image_id || "",
    });

    const sortedModules = data.modules.sort((a: any, b: any) => a.order_index - b.order_index);
    sortedModules.forEach((m: any) => {
      m.lessons.sort((a: any, b: any) => a.order_index - b.order_index);
    });
    setModules(sortedModules);
    setLoading(false);
  }, [id, form, router, toast]);

  React.useEffect(() => {
    fetchData();
  }, [fetchData]);

  const onUpdateBasicInfo = async (values: z.infer<typeof formSchema>) => {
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
      <div className="flex items-center gap-4">
        <Button asChild variant="ghost" size="icon">
          <Link href="/admin/courses">
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
        <h1 className="text-2xl font-bold font-headline">강좌 수정</h1>
      </div>

      {/* Tabs의 value를 상태(activeTab)로 연결 */}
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
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onUpdateBasicInfo)} className="space-y-6">
                <FormField
                  control={form.control}
                  name="title"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>강좌 제목</FormLabel>
                      <FormControl>
                        <Input {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>강좌 설명</FormLabel>
                      <FormControl>
                        <Textarea className="min-h-[100px]" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <FormField
                    control={form.control}
                    name="instructor"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>강사명</FormLabel>
                        <FormControl>
                          <Input {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="image_id"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>강좌 이미지</FormLabel>
                        <FormControl>
                          <ImageUpload 
                            value={field.value || ""} 
                            onChange={(url) => field.onChange(url)}
                            disabled={loading}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="flex justify-end pt-4">
                  <Button type="submit">저장하기</Button>
                </div>
              </form>
            </Form>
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