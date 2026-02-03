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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

const profileSchema = z.object({
  fullName: z.string().min(2, "이름은 2자 이상이어야 합니다."),
  phone: z.string().regex(/^010-\d{4}-\d{4}$/, "휴대폰 번호 형식이 올바르지 않습니다. (예: 010-1234-5678)"),
  avatarUrl: z.string().optional(),
});

const passwordSchema = z.object({
  password: z.string().min(6, "비밀번호는 6자 이상이어야 합니다."),
  confirmPassword: z.string(),
}).refine(data => data.password === data.confirmPassword, {
  message: "비밀번호가 일치하지 않습니다.",
  path: ["confirmPassword"],
});

interface ProfileEditDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ProfileEditDialog({ open, onOpenChange }: ProfileEditDialogProps) {
  const { user } = useAuth();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);

  const profileForm = useForm<z.infer<typeof profileSchema>>({
    resolver: zodResolver(profileSchema),
    defaultValues: { fullName: "", phone: "", avatarUrl: "" },
  });

  const passwordForm = useForm<z.infer<typeof passwordSchema>>({
    resolver: zodResolver(passwordSchema),
    defaultValues: { password: "", confirmPassword: "" },
  });

  useEffect(() => {
    if (open && user) {
      profileForm.reset({
        fullName: user.user_metadata?.full_name || "",
        phone: user.user_metadata?.phone || "",
        avatarUrl: user.user_metadata?.avatar_url || "",
      });
      passwordForm.reset();
    }
  }, [open, user, profileForm, passwordForm]);

  const onUpdateProfile = async (values: z.infer<typeof profileSchema>) => {
    if (!user) return;
    setLoading(true);
    try {
      const { error: authError } = await supabase.auth.updateUser({
        data: { full_name: values.fullName, phone: values.phone, avatar_url: values.avatarUrl },
      });
      if (authError) throw authError;

      const { error: profileError } = await supabase
        .from("profiles")
        .update({ full_name: values.fullName, avatar_url: values.avatarUrl }) // profiles 테이블에 phone 컬럼이 없으면 여기서 에러 날 수 있음. 일단 제외하거나 phone 컬럼 추가 필요.
        // 현재 profiles 테이블에 phone 컬럼이 없으므로 추가해달라고 요청하거나 일단 auth meta만 업데이트.
        // 사용자 요청은 "개인정보수정 버튼의 기능에도 휴대폰 번호가 뜰수 있도록 수정해줘" 였음.
        // 수정도 가능하게 하려면 phone 컬럼이 profiles에도 있는게 좋음.
        // 하지만 auth.updateUser data에 넣으면 user_metadata에는 들어감.
        // 일단 auth meta만 업데이트하고, profiles는 기존 필드만 업데이트.
        .eq("id", user.id);
      
      // 만약 profiles 테이블에 phone을 저장하고 싶다면 SQL 변경 필요.
      // 하지만 user_metadata가 원천이므로 여기까지만 해도 기능은 동작함.

      if (profileError) throw profileError;

      toast({ title: "프로필 수정 완료", description: "정보가 업데이트되었습니다." });
      window.location.reload(); 
    } catch (error: any) {
      toast({ variant: "destructive", title: "업데이트 실패", description: error.message });
    } finally {
      setLoading(false);
    }
  };

  const onUpdatePassword = async (values: z.infer<typeof passwordSchema>) => {
    setLoading(true);
    try {
      const { error } = await supabase.auth.updateUser({ password: values.password });
      if (error) throw error;
      toast({ title: "비밀번호 변경 완료", description: "새로운 비밀번호가 설정되었습니다." });
      passwordForm.reset();
    } catch (error: any) {
      toast({ variant: "destructive", title: "변경 실패", description: error.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>개인정보 수정</DialogTitle>
          <DialogDescription>계정 정보를 관리하고 비밀번호를 변경할 수 있습니다.</DialogDescription>
        </DialogHeader>
        
        <div className="grid gap-6 py-4">
          <div className="space-y-4">
            <h3 className="text-sm font-medium text-muted-foreground">기본 정보</h3>
            <Form {...profileForm}>
              <form onSubmit={profileForm.handleSubmit(onUpdateProfile)} className="space-y-4">
                <FormField
                  control={profileForm.control}
                  name="avatarUrl"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>프로필 이미지</FormLabel>
                      <FormControl>
                        <div className="flex justify-center">
                            <ImageUpload value={field.value || ""} onChange={field.onChange} disabled={loading} />
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <div className="grid gap-2">
                    <FormLabel>이메일</FormLabel>
                    <Input value={user?.email || ""} disabled readOnly className="bg-muted" />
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
                <FormField
                  control={profileForm.control}
                  name="phone"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>휴대폰 번호</FormLabel>
                      <FormControl>
                        <Input placeholder="010-1234-5678" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button type="submit" disabled={loading} className="w-full">
                  {loading ? "저장 중..." : "프로필 저장"}
                </Button>
              </form>
            </Form>
          </div>

          <Separator />

          <div className="space-y-4">
            <h3 className="text-sm font-medium text-muted-foreground">보안</h3>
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
                <Button type="submit" variant="outline" disabled={loading} className="w-full">
                  비밀번호 변경
                </Button>
              </form>
            </Form>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
