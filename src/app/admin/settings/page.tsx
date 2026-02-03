"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { supabase } from "@/lib/supabase";
import { useToast } from "@/hooks/use-toast";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { getSystemSettings } from "@/lib/settings";

const settingsSchema = z.object({
  videoThreshold: z.coerce.number().min(50).max(100),
  quizPassingScore: z.coerce.number().min(0).max(100),
});

export default function AdminSettingsPage() {
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);

  const form = useForm<z.infer<typeof settingsSchema>>({
    resolver: zodResolver(settingsSchema),
    defaultValues: {
      videoThreshold: 95,
      quizPassingScore: 80,
    },
  });

  useEffect(() => {
    async function loadSettings() {
      setLoading(true);
      const settings = await getSystemSettings();
      form.reset({
        videoThreshold: settings.videoThreshold * 100, // 0.95 -> 95
        quizPassingScore: settings.quizPassingScore,
      });
      setLoading(false);
    }
    loadSettings();
  }, [form]);

  const onSubmit = async (values: z.infer<typeof settingsSchema>) => {
    setLoading(true);
    try {
      const updates = [
        { key: "video_completion_threshold", value: (values.videoThreshold / 100).toString() },
        { key: "quiz_passing_score", value: values.quizPassingScore.toString() },
      ];

      for (const update of updates) {
        const { error } = await supabase
          .from("system_settings")
          .update({ value: update.value, updated_at: new Date().toISOString() })
          .eq("key", update.key);
        
        if (error) throw error;
      }

      toast({
        title: "설정 저장 완료",
        description: "학습 완료 기준이 업데이트되었습니다.",
      });
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "저장 실패",
        description: error.message,
      });
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="p-8">로딩 중...</div>;

  return (
    <div className="max-w-2xl space-y-6">
      <h1 className="text-2xl font-bold font-headline">학습 설정</h1>
      
      <div className="bg-white p-6 rounded-lg border shadow-sm">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            
            <FormField
              control={form.control}
              name="videoThreshold"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>영상 학습 완료 기준 (%)</FormLabel>
                  <FormControl>
                    <Input type="number" {...field} />
                  </FormControl>
                  <FormDescription>
                    전체 길이 대비 몇 % 이상 시청해야 완료로 인정할지 설정합니다. (50~100)
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="quizPassingScore"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>퀴즈 합격 기준 점수 (점)</FormLabel>
                  <FormControl>
                    <Input type="number" {...field} />
                  </FormControl>
                  <FormDescription>
                    퀴즈 통과를 위한 최소 점수를 설정합니다. (0~100)
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="flex justify-end pt-4">
              <Button type="submit" disabled={loading}>
                설정 저장
              </Button>
            </div>
          </form>
        </Form>
      </div>
    </div>
  );
}
