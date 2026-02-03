"use client";

import { useState } from "react";
import { Upload, X, FileText, Video, Loader2, CheckCircle2 } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { Progress } from "@/components/ui/progress";

interface FileUploadProps {
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  accept?: string; // "video/*" or "application/pdf"
  bucketName?: string;
  label?: string;
}

export function FileUpload({ 
  value, 
  onChange, 
  disabled, 
  accept = "*", 
  bucketName = "lesson-contents",
  label = "파일 선택"
}: FileUploadProps) {
  const [isUploading, setIsUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const { toast } = useToast();

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    try {
      const file = e.target.files?.[0];
      if (!file) return;

      setIsUploading(true);
      setProgress(0);

      const fileExt = file.name.split(".").pop();
      const fileName = `${Date.now()}-${Math.random().toString(36).substring(2)}.${fileExt}`;
      const filePath = `${fileName}`;

      // TUS(Resumable Upload)를 쓰면 진행률을 알 수 있지만, 
      // Supabase 기본 클라이언트는 진행률 콜백이 없으므로 가짜 진행률 효과를 줍니다.
      const interval = setInterval(() => {
        setProgress((prev) => (prev >= 90 ? 90 : prev + 10));
      }, 500);

      const { error: uploadError } = await supabase.storage
        .from(bucketName)
        .upload(filePath, file);

      clearInterval(interval);
      setProgress(100);

      if (uploadError) {
        throw uploadError;
      }

      const { data } = supabase.storage.from(bucketName).getPublicUrl(filePath);
      onChange(data.publicUrl);
      
      toast({
        title: "업로드 완료",
        description: "파일이 성공적으로 업로드되었습니다.",
      });
    } catch (error: any) {
      console.error(error);
      toast({
        variant: "destructive",
        title: "업로드 실패",
        description: error.message,
      });
      setProgress(0);
    } finally {
      setIsUploading(false);
    }
  };

  const handleRemove = () => {
    if (disabled || isUploading) return;
    onChange("");
    setProgress(0);
  };

  // 파일 타입에 따른 아이콘 표시
  const getIcon = () => {
    if (accept.includes("video")) return <Video className="h-10 w-10 text-blue-500" />;
    if (accept.includes("pdf")) return <FileText className="h-10 w-10 text-red-500" />;
    return <Upload className="h-10 w-10 text-muted-foreground" />;
  };

  return (
    <div className="w-full">
      {value ? (
        <div className="relative flex items-center p-4 border rounded-lg bg-green-50/50 border-green-200">
          <CheckCircle2 className="h-6 w-6 text-green-500 mr-3" />
          <div className="flex-1 overflow-hidden">
            <p className="text-sm font-medium text-green-700 truncate">업로드 완료</p>
            <a 
              href={value} 
              target="_blank" 
              rel="noopener noreferrer" 
              className="text-xs text-muted-foreground hover:underline truncate block"
            >
              {value.split('/').pop()}
            </a>
          </div>
          <Button
            type="button"
            onClick={handleRemove}
            variant="ghost"
            size="icon"
            className="text-red-500 hover:text-red-600 hover:bg-red-50"
            disabled={disabled}
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center border-2 border-dashed border-gray-300 rounded-lg p-6 bg-gray-50 hover:bg-gray-100 transition relative">
          {isUploading ? (
            <div className="w-full space-y-2 text-center">
              <Loader2 className="h-8 w-8 animate-spin mx-auto text-primary" />
              <p className="text-sm text-muted-foreground">업로드 중... {progress}%</p>
              <Progress value={progress} className="h-2" />
            </div>
          ) : (
            <>
              <div className="mb-2">{getIcon()}</div>
              <p className="text-sm text-muted-foreground mb-4 text-center">
                {accept.includes("video") ? "비디오 파일(MP4, WebM)" : "문서 파일(PDF)"}을 선택하세요
              </p>
              <div className="relative">
                <Button type="button" variant="secondary" disabled={disabled}>
                  {label}
                </Button>
                <Input
                  type="file"
                  accept={accept}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed"
                  onChange={handleUpload}
                  disabled={disabled}
                />
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
