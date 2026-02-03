"use client";

import { useState } from "react";
import { Plus, Trash2, GripVertical, ChevronDown, ChevronRight, Video, FileText, Puzzle, Link as LinkIcon, Upload, Pencil } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { FileUpload } from "@/components/file-upload";
import { QuizEditor } from "./quiz-editor";

interface Lesson {
  id: string;
  title: string;
  type: string;
  duration: number;
  content_url?: string;
}

interface Module {
  id: string;
  title: string;
  lessons: Lesson[];
}

interface CurriculumEditorProps {
  courseId: string;
  initialModules: Module[];
  onUpdate: () => void;
}

export function CurriculumEditor({ courseId, initialModules, onUpdate }: CurriculumEditorProps) {
  const { toast } = useToast();
  const [newModuleTitle, setNewModuleTitle] = useState("");
  
  // Dialog States
  const [isLessonDialogOpen, setIsLessonDialogOpen] = useState(false);
  const [isModuleEditDialogOpen, setIsModuleEditDialogOpen] = useState(false);
  
  // Selection States
  const [selectedModuleId, setSelectedModuleId] = useState<string | null>(null);
  
  // Editing States
  const [editingModule, setEditingModule] = useState<{ id: string, title: string } | null>(null);
  const [editingLesson, setEditingLesson] = useState<Lesson | null>(null); 

  const handleAddModule = async () => {
    if (!newModuleTitle.trim()) return;

    const { error } = await supabase
      .from("modules")
      .insert({ course_id: courseId, title: newModuleTitle, order_index: initialModules.length });

    if (error) {
      toast({ variant: "destructive", title: "모듈 추가 실패", description: error.message });
    } else {
      setNewModuleTitle("");
      onUpdate();
    }
  };

  const handleUpdateModule = async () => {
    if (!editingModule || !editingModule.title.trim()) return;

    const { error } = await supabase
      .from("modules")
      .update({ title: editingModule.title })
      .eq("id", editingModule.id);

    if (error) {
      toast({ variant: "destructive", title: "모듈 수정 실패", description: error.message });
    } else {
      setIsModuleEditDialogOpen(false);
      setEditingModule(null);
      onUpdate();
    }
  };

  const handleDeleteModule = async (moduleId: string) => {
    if (!confirm("모듈을 삭제하면 포함된 모든 레슨도 삭제됩니다.")) return;
    
    const { error } = await supabase.from("modules").delete().eq("id", moduleId);
    if (!error) onUpdate();
  };

  const openAddLessonDialog = (moduleId: string) => {
    setSelectedModuleId(moduleId);
    setEditingLesson({ id: "", title: "", type: "video", duration: 10, content_url: "" }); 
    setIsLessonDialogOpen(true);
  };

  const openEditLessonDialog = (lesson: Lesson) => {
    setEditingLesson({ ...lesson });
    setIsLessonDialogOpen(true);
  };

  const handleSaveLesson = async () => {
    if (!editingLesson || !editingLesson.title.trim()) return;

    if (editingLesson.id) {
      const { error } = await supabase
        .from("lessons")
        .update({
          title: editingLesson.title,
          type: editingLesson.type,
          duration: editingLesson.duration,
          content_url: editingLesson.content_url
        })
        .eq("id", editingLesson.id);

      if (error) {
        toast({ variant: "destructive", title: "레슨 수정 실패", description: error.message });
      } else {
        setIsLessonDialogOpen(false);
        onUpdate();
      }
    } else {
      if (!selectedModuleId) return;
      const currentModule = initialModules.find(m => m.id === selectedModuleId);
      const orderIndex = currentModule ? currentModule.lessons.length : 0;

      const { error } = await supabase.from("lessons").insert({
        module_id: selectedModuleId,
        title: editingLesson.title,
        type: editingLesson.type,
        duration: editingLesson.duration,
        order_index: orderIndex,
        content_url: editingLesson.content_url
      });

      if (error) {
        toast({ variant: "destructive", title: "레슨 추가 실패", description: error.message });
      } else {
        setIsLessonDialogOpen(false);
        onUpdate();
      }
    }
  };

  const handleDeleteLesson = async (lessonId: string) => {
    if (!confirm("레슨을 삭제하시겠습니까?")) return;
    const { error } = await supabase.from("lessons").delete().eq("id", lessonId);
    if (!error) onUpdate();
  };

  return (
    <div className="space-y-6">
      <div className="flex gap-4">
        <Input 
          placeholder="새 모듈 제목 입력" 
          value={newModuleTitle} 
          onChange={(e) => setNewModuleTitle(e.target.value)} 
        />
        <Button onClick={handleAddModule} disabled={!newModuleTitle.trim()}>
          <Plus className="mr-2 h-4 w-4" /> 모듈 추가
        </Button>
      </div>

      <Accordion type="multiple" className="w-full space-y-4">
        {initialModules.map((module) => (
          <AccordionItem key={module.id} value={module.id} className="border rounded-lg px-4 bg-slate-50">
            <div className="flex items-center justify-between py-2">
              <div className="flex-1 flex items-center gap-2">
                {/* AccordionTrigger: 버튼 역할 */}
                <AccordionTrigger className="hover:no-underline py-2 justify-start gap-2 flex-1">
                    <span className="font-semibold text-lg truncate text-left">{module.title}</span>
                </AccordionTrigger>
                
                {/* 수정 버튼: 트리거와 형제 요소 (버튼 중첩 아님) */}
                <Button
                  size="icon"
                  variant="ghost"
                  className="h-8 w-8 text-muted-foreground hover:text-primary shrink-0"
                  onClick={(e) => {
                    e.stopPropagation(); // 이벤트 전파 중단은 좋지만, 트리거 안에 있으면 안 됨. 여기는 트리거 밖이므로 OK.
                    setEditingModule({ id: module.id, title: module.title });
                    setIsModuleEditDialogOpen(true);
                  }}
                >
                  <Pencil className="h-4 w-4" />
                </Button>
              </div>

              <div className="flex items-center gap-2 pl-4">
                <Button 
                  size="sm" 
                  variant="outline" 
                  onClick={() => openAddLessonDialog(module.id)}
                >
                  <Plus className="h-4 w-4 mr-1" /> 레슨 추가
                </Button>
                <Button 
                  size="icon" 
                  variant="ghost" 
                  className="text-red-500" 
                  onClick={() => handleDeleteModule(module.id)}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
            
            <AccordionContent className="pt-0 pb-4">
              {module.lessons.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-2">등록된 레슨이 없습니다.</p>
              ) : (
                <ul className="space-y-2">
                  {module.lessons.map((lesson) => (
                    <li key={lesson.id} className="flex items-center justify-between bg-white p-3 rounded border hover:border-primary/50 transition-colors">
                      <div className="flex items-center gap-3 overflow-hidden">
                        <GripVertical className="h-4 w-4 text-muted-foreground cursor-move shrink-0" />
                        <div className="min-w-0">
                          <p className="font-medium flex items-center gap-2 truncate">
                            {lesson.title}
                            {lesson.content_url && (
                                <span className="text-[10px] bg-green-100 text-green-700 px-1.5 py-0.5 rounded-full shrink-0">
                                    콘텐츠 있음
                                </span>
                            )}
                          </p>
                          <div className="flex gap-2 text-xs text-muted-foreground">
                            {lesson.type === 'video' && <Video className="h-3 w-3" />}
                            {lesson.type === 'document' && <FileText className="h-3 w-3" />}
                            {lesson.type === 'quiz' && <Puzzle className="h-3 w-3" />}
                            <span className="capitalize">{lesson.type}</span>
                            <span>•</span>
                            <span>{lesson.duration}분</span>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center shrink-0">
                        <Button
                          size="icon"
                          variant="ghost"
                          className="h-8 w-8 text-muted-foreground hover:text-primary"
                          onClick={() => openEditLessonDialog(lesson)}
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button 
                          size="icon" 
                          variant="ghost" 
                          className="text-red-500 h-8 w-8"
                          onClick={() => handleDeleteLesson(lesson.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>

      {/* Edit Module Dialog */}
      <Dialog open={isModuleEditDialogOpen} onOpenChange={setIsModuleEditDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>모듈 수정</DialogTitle>
            <DialogDescription>
              모듈의 제목을 수정할 수 있습니다.
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <Label>모듈 제목</Label>
            <Input 
              value={editingModule?.title || ""} 
              onChange={(e) => setEditingModule(prev => prev ? { ...prev, title: e.target.value } : null)}
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsModuleEditDialogOpen(false)}>취소</Button>
            <Button onClick={handleUpdateModule}>저장</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Add/Edit Lesson Dialog */}
      <Dialog open={isLessonDialogOpen} onOpenChange={setIsLessonDialogOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingLesson?.id ? "레슨 수정" : "새 레슨 추가"}</DialogTitle>
            <DialogDescription>
              레슨의 상세 정보와 콘텐츠를 관리합니다.
            </DialogDescription>
          </DialogHeader>
          
          {editingLesson && (
            <div className="space-y-6 py-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label>레슨 제목</Label>
                    <Input 
                      value={editingLesson.title} 
                      onChange={(e) => setEditingLesson({...editingLesson, title: e.target.value})} 
                      placeholder="예: React 기초"
                    />
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>유형</Label>
                      <Select 
                        value={editingLesson.type} 
                        onValueChange={(val) => setEditingLesson({...editingLesson, type: val})}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="video">비디오 (MP4 / YouTube)</SelectItem>
                          <SelectItem value="document">문서 (PDF)</SelectItem>
                          <SelectItem value="quiz">퀴즈</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label>소요 시간 (분)</Label>
                      <Input 
                        type="number" 
                        value={editingLesson.duration} 
                        onChange={(e) => setEditingLesson({...editingLesson, duration: parseInt(e.target.value) || 0})} 
                      />
                    </div>
                  </div>
                </div>

                <div className="space-y-4 border-l pl-6">
                  <Label>콘텐츠 등록</Label>
                  {editingLesson.type === 'video' ? (
                      <Tabs defaultValue={editingLesson.content_url?.includes('http') && !editingLesson.content_url.includes('supabase') ? "url" : "upload"} className="w-full">
                          <TabsList className="grid w-full grid-cols-2">
                              <TabsTrigger value="upload">파일 업로드</TabsTrigger>
                              <TabsTrigger value="url">외부 링크</TabsTrigger>
                          </TabsList>
                          <TabsContent value="upload" className="mt-4">
                              <FileUpload 
                                  value={editingLesson.content_url || ""}
                                  onChange={(url) => setEditingLesson({...editingLesson, content_url: url})}
                                  accept="video/*"
                                  label="비디오 파일 선택"
                              />
                          </TabsContent>
                          <TabsContent value="url" className="mt-4">
                              <Input 
                                  placeholder="https://www.youtube.com/watch?v=..." 
                                  value={editingLesson.content_url || ""}
                                  onChange={(e) => setEditingLesson({...editingLesson, content_url: e.target.value})}
                              />
                          </TabsContent>
                      </Tabs>
                  ) : editingLesson.type === 'document' ? (
                      <FileUpload 
                          value={editingLesson.content_url || ""}
                          onChange={(url) => setEditingLesson({...editingLesson, content_url: url})}
                          accept="application/pdf"
                          label="PDF 문서 선택"
                      />
                  ) : (
                      <div className="p-4 border rounded bg-muted/50 text-center text-sm">
                          퀴즈 레슨은 아래 퀴즈 관리 섹션에서 문제를 등록해 주세요.
                      </div>
                  )}
                </div>
              </div>

              {/* 퀴즈 에디터 연동 */}
              {editingLesson.type === 'quiz' && editingLesson.id && (
                  <>
                    <Separator />
                    <QuizEditor lessonId={editingLesson.id} />
                  </>
              )}

            </div>
          )}
          <DialogFooter className="sticky bottom-0 bg-background pt-4 border-t">
            <Button variant="outline" onClick={() => setIsLessonDialogOpen(false)}>취소</Button>
            <Button onClick={handleSaveLesson} disabled={!editingLesson?.title}>
              {editingLesson?.id ? "기본 정보 저장" : "레슨 생성"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
