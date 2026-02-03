"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useAuth } from "@/components/auth-provider";
import { supabase } from "@/lib/supabase";
import { useEffect, useState } from "react";
import { useToast } from "@/hooks/use-toast";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ImageUpload } from "@/components/image-upload";
import { Separator } from "@/components/ui/separator";

const profileSchema = z.object({
  fullName: z.string().min(2, "이름은 2자 이상이어야 합니다."),
  avatarUrl: z.string().optional(),
});

const passwordSchema = z.object({
  password: z.string().min(6, "비밀번호는 6자 이상이어야 합니다."),
  confirmPassword: z.string(),
}).refine(data => data.password === data.confirmPassword, {
  message: "비밀번호가 일치하지 않습니다.",
  path: ["confirmPassword"],
});

export function ProfileForm() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);

  // Profile Form
  const profileForm = useForm<z.infer<typeof profileSchema>>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      fullName: "",
      avatarUrl: "",
    },
  });

  // Password Form
  const passwordForm = useForm<z.infer<typeof passwordSchema>>({
    resolver: zodResolver(passwordSchema),
    defaultValues: {
      password: "",
      confirmPassword: "",
    },
  });

  // Load initial data
  useEffect(() => {
    if (user) {
      profileForm.reset({
        fullName: user.user_metadata?.full_name || "",
        avatarUrl: user.user_metadata?.avatar_url || "",
      });
    }
  }, [user, profileForm]);

  const onUpdateProfile = async (values: z.infer<typeof profileSchema>) => {
    if (!user) return;
    setLoading(true);

    try {
      // 1. Supabase Auth Metadata 업데이트
      const { error: authError } = await supabase.auth.updateUser({
        data: { full_name: values.fullName, avatar_url: values.avatarUrl },
      });
      if (authError) throw authError;

      // 2. Profiles 테이블 업데이트 (만약 트리거가 없다면 수동 업데이트 필요)
      // 여기서는 확실하게 하기 위해 명시적으로 업데이트
      const { error: profileError } = await supabase
        .from("profiles")
        .update({ full_name: values.fullName, avatar_url: values.avatarUrl })
        .eq("id", user.id);
        
      if (profileError) throw profileError;

      toast({
        title: "프로필 수정 완료",
        description: "정보가 성공적으로 업데이트되었습니다. (새로고침 시 반영)",
      });
      
      // 페이지 새로고침하여 세션/헤더 반영 (간단한 방법)
      window.location.reload(); 

    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "업데이트 실패",
        description: error.message,
      });
    } finally {
      setLoading(false);
    }
  };

  const onUpdatePassword = async (values: z.infer<typeof passwordSchema>) => {
    setLoading(true);
    try {
      const { error } = await supabase.auth.updateUser({
        password: values.password,
      });

      if (error) throw error;

      toast({
        title: "비밀번호 변경 완료",
        description: "새로운 비밀번호가 설정되었습니다.",
      });
      passwordForm.reset();
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "변경 실패",
        description: error.message,
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* 기본 정보 섹션 */}
      <div>
        <h3 className="text-lg font-medium mb-4">기본 정보</h3>
        <Form {...profileForm}>
          <form onSubmit={profileForm.handleSubmit(onUpdateProfile)} className="space-y-4">
            
            <FormField
              control={profileForm.control}
              name="avatarUrl"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>프로필 이미지</FormLabel>
                  <FormControl>
                    <div className="flex items-center gap-4">
                        <ImageUpload 
                            value={field.value || ""} 
                            onChange={field.onChange}
                            disabled={loading}
                        />
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid gap-2">
                <FormLabel>이메일</FormLabel>
                <Input value={user?.email || ""} disabled readOnly className="bg-muted" />
                <p className="text-[0.8rem] text-muted-foreground">이메일은 변경할 수 없습니다.</p>
            </div>

            <FormField
              control={profileForm.control}
              name="fullName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>이름</FormLabel>
                  <FormControl>
                    <Input placeholder="이름을 입력하세요" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <Button type="submit" disabled={loading}>
              {loading ? "저장 중..." : "프로필 저장"}
            </Button>
          </form>
        </Form>
      </div>

      <Separator />

      {/* 비밀번호 변경 섹션 */}
      <div>
        <h3 className="text-lg font-medium mb-4">보안</h3>
        <Form {...passwordForm}>
          <form onSubmit={passwordForm.handleSubmit(onUpdatePassword)} className="space-y-4">
            <FormField
              control={passwordForm.control}
              name="password"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>새 비밀번호</FormLabel>
                  <FormControl>
                    <Input type="password" placeholder="6자 이상 입력" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={passwordForm.control}
              name="confirmPassword"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>새 비밀번호 확인</FormLabel>
                  <FormControl>
                    <Input type="password" placeholder="비밀번호를 다시 입력하세요" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <Button type="submit" variant="outline" disabled={loading}>
              비밀번호 변경
            </Button>
          </form>
        </Form>
      </div>
    </div>
  );
}
