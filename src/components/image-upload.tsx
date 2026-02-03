"use client";

import { useState } from "react";
import Image from "next/image";
import { Upload, X, Loader2 } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";

interface ImageUploadProps {
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
}

export function ImageUpload({ value, onChange, disabled }: ImageUploadProps) {
  const [isUploading, setIsUploading] = useState(false);
  const { toast } = useToast();

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    try {
      const file = e.target.files?.[0];
      if (!file) return;

      // 파일 타입 및 크기 체크 (옵션)
      if (!file.type.startsWith("image/")) {
        toast({ variant: "destructive", title: "업로드 실패", description: "이미지 파일만 업로드 가능합니다." });
        return;
      }

      setIsUploading(true);

      const fileExt = file.name.split(".").pop();
      const fileName = `${Date.now()}-${Math.random().toString(36).substring(2)}.${fileExt}`;
      const filePath = `${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from("images")
        .upload(filePath, file);

      if (uploadError) {
        throw uploadError;
      }

      const { data } = supabase.storage.from("images").getPublicUrl(filePath);
      
      console.log("업로드된 이미지 URL:", data.publicUrl); // 디버깅 로그

      // 부모 컴포넌트(React Hook Form)에 값 전달
      onChange(data.publicUrl);
      
      toast({
        title: "이미지 업로드 완료",
        description: "성공적으로 업로드되었습니다.",
      });
    } catch (error: any) {
      console.error("업로드 에러:", error);
      toast({
        variant: "destructive",
        title: "업로드 실패",
        description: error.message,
      });
    } finally {
      setIsUploading(false);
    }
  };

  const handleRemove = () => {
    if (disabled || isUploading) return;
    onChange("");
  };

  return (
    <div className="space-y-4 w-full flex flex-col items-center justify-center border-2 border-dashed border-gray-300 rounded-lg p-6 bg-gray-50 hover:bg-gray-100 transition relative min-h-[200px]">
      {isUploading && (
        <div className="absolute inset-0 z-20 flex items-center justify-center bg-background/50 rounded-lg">
          <Loader2 className="h-10 w-10 animate-spin text-primary" />
        </div>
      )}

      <div className="w-full">
        {value ? (
          <div className="relative w-full aspect-video rounded-md overflow-hidden bg-white border">
            {!disabled && !isUploading && (
              <div className="absolute top-2 right-2 z-10">
                <Button
                  type="button"
                  onClick={handleRemove}
                  variant="destructive"
                  size="icon"
                  className="h-8 w-8"
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            )}
            
            {value.startsWith("http") ? (
               <Image
                fill
                src={value}
                alt="Course Image"
                className="object-cover"
                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
              />
            ) : (
              <div className="flex items-center justify-center h-full text-muted-foreground bg-muted">
                <p className="text-sm font-medium">Placeholder ID: {value}</p>
              </div>
            )}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-4">
            <Upload className="h-10 w-10 text-muted-foreground mb-2" />
            <p className="text-sm text-muted-foreground mb-4">
              이미지를 클릭하여 업로드하세요
            </p>
            <div className="relative">
                <Button type="button" variant="secondary" disabled={disabled || isUploading}>
                    파일 선택
                </Button>
                <Input
                    type="file"
                    accept="image/*"
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed"
                    onChange={handleUpload}
                    disabled={disabled || isUploading}
                />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
