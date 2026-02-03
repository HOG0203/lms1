"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { ImageUpload } from "@/components/image-upload";

const formSchema = z.object({
  title: z.string().min(2, { message: "제목은 2자 이상이어야 합니다." }),
  description: z.string().min(10, { message: "설명은 10자 이상이어야 합니다." }),
  instructor: z.string().min(2, { message: "강사명은 2자 이상이어야 합니다." }),
  image_id: z.string().optional(),
});

interface CourseFormProps {
  initialData?: z.infer<typeof formSchema>;
  onSubmit: (values: z.infer<typeof formSchema>) => Promise<void>;
  submitLabel?: string;
  loading?: boolean;
}

export function CourseForm({ initialData, onSubmit, submitLabel = "저장", loading = false }: CourseFormProps) {
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: initialData || {
      title: "",
      description: "",
      instructor: "",
      image_id: "",
    },
  });

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <FormField
          control={form.control}
          name="title"
          render={({ field }) => (
            <FormItem>
              <FormLabel>강좌 제목</FormLabel>
              <FormControl>
                <Input placeholder="예: 웹 개발 완전 정복" {...field} />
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
                <Textarea 
                  placeholder="강좌에 대한 상세한 설명을 입력하세요." 
                  className="min-h-[100px]"
                  {...field} 
                />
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
                <FormLabel>강사명 (표시용)</FormLabel>
                <FormControl>
                  <Input placeholder="홍길동" {...field} />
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
                    onChange={field.onChange} 
                    disabled={loading}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <div className="flex justify-end gap-4 pt-4">
          <Button type="submit" disabled={loading} className="bg-accent text-accent-foreground hover:bg-accent/90">
            {loading ? "처리 중..." : submitLabel}
          </Button>
        </div>
      </form>
    </Form>
  );
}
