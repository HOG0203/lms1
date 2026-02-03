"use client";

import { use, useEffect, useState, useCallback } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, CheckCircle, Circle, PlayCircle, Pencil } from "lucide-react";
import Link from "next/link";
import { useAuth } from "@/components/auth-provider";
import { supabase } from "@/lib/supabase";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { YouTubePlayer } from "@/components/youtube-player";
import { QuizPlayer } from "@/components/quiz-player";
import { Lesson, Module } from "@/lib/types";
import { generateLessonSummary } from "@/lib/ai-actions";
import { AITutor } from "@/components/ai-tutor";
import { getSystemSettings, SystemSettings } from "@/lib/settings";

export default function CoursePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { user } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const isPreviewParam = searchParams.get('preview') === 'true';

  const [course, setCourse] = useState<any>(null);
  const [modules, setModules] = useState<Module[]>([]);
  const [activeLesson, setActiveLesson] = useState<Lesson | null>(null);
  const [progress, setProgress] = useState<Record<string, boolean>>({});
  const [lastWatchedMap, setLastWatchedMap] = useState<Record<string, number>>({});
  const [isEnrolled, setIsEnrolled] = useState(false);
  const [loading, setLoading] = useState(true);
  const [settings, setSettings] = useState<SystemSettings>({ videoThreshold: 0.95, quizPassingScore: 80 });
  
  // AI 요약 상태
  const [summary, setSummary] = useState<string | null>(null);
  const [isSummaryLoading, setIsSummaryLoading] = useState(false);

  // 미리보기 모드 상태
  const [isPreviewMode, setIsPreviewMode] = useState(isPreviewParam);

  useEffect(() => {
    async function fetchData() {
      if (!id) return;
      setLoading(true);

      try {
        // 시스템 설정 로드
        const sysSettings = await getSystemSettings();
        setSettings(sysSettings);

        // 1. 강좌 정보 로드
        const { data: courseData, error } = await supabase
          .from("courses")
          .select(`
            *,
            modules (
              *,
              lessons (*)
            )
          `)
          .eq("id", id)
          .maybeSingle();

        if (error || !courseData) {
          console.error("Course load error", error);
          router.push("/");
          return;
        }

        setCourse(courseData);

        // 정렬
        const sortedModules = (courseData.modules || []).sort((a: any, b: any) => a.order_index - b.order_index);
        sortedModules.forEach((m: any) => {
          if (m.lessons) {
            m.lessons.sort((a: any, b: any) => a.order_index - b.order_index);
          }
        });
        setModules(sortedModules);

        // 미리보기 모드이거나 이미 preview 파라미터가 있으면 즉시 접근 허용
        if (isPreviewParam) {
           setIsPreviewMode(true);
           setIsEnrolled(true); // UI상 수강중인 것처럼 처리 (레슨 클릭 가능하게)
           setLoading(false);
           return;
        }

        // 2. 수강 여부 및 강사 여부 확인
        if (user) {
          const isInstructor = courseData.instructor_id === user.id;

          const { data: enrollment } = await supabase
            .from("enrollments")
            .select("id")
            .eq("user_id", user.id)
            .eq("course_id", id)
            .limit(1)
            .maybeSingle();

          if (enrollment) {
            setIsEnrolled(true);
            // 진도 데이터 로드
            const { data: progressData } = await supabase
              .from("progress")
              .select("lesson_id, is_completed, last_watched_at")
              .eq("user_id", user.id)
              .order('updated_at', { ascending: true }); 
            
            const progressMap: Record<string, boolean> = {};
            const watchedMap: Record<string, number> = {};
            
            progressData?.forEach(p => {
              progressMap[p.lesson_id] = p.is_completed;
              if (p.last_watched_at !== undefined && p.last_watched_at !== null) {
                  watchedMap[p.lesson_id] = p.last_watched_at;
              }
            });
            setProgress(progressMap);
            setLastWatchedMap(watchedMap);
          } else if (isInstructor) {
            setIsPreviewMode(true);
            setIsEnrolled(true); 
          }
        }
      } catch (err) {
        console.error("fetchData error:", err);
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, [id, user, router, isPreviewParam]);

  // 첫 번째 레슨 자동 선택
  useEffect(() => {
    if (!activeLesson && modules.length > 0 && modules[0].lessons?.length > 0) {
      setActiveLesson(modules[0].lessons[0]);
    }
  }, [modules, activeLesson]);

  // 레슨 변경 시 요약 초기화
  useEffect(() => {
    if (activeLesson) {
      setSummary(null);
    }
  }, [activeLesson]);

  const handleEnroll = async () => {
    if (!user) {
      alert("로그인이 필요합니다.");
      router.push("/login");
      return;
    }

    const { error } = await supabase
      .from("enrollments")
      .insert({ user_id: user.id, course_id: id });

    if (error) {
      alert("수강 신청 실패: " + error.message);
    } else {
      alert("수강 신청이 완료되었습니다!");
      setIsEnrolled(true);
    }
  };

  const handleLessonComplete = async (lessonId: string, score?: number) => {
    if (isPreviewMode || !user) return;

    // 완료 여부 결정
    let newIsCompleted = true;
    if (score !== undefined) {
        const passed = score >= settings.quizPassingScore;
        const alreadyCompleted = progress[lessonId] || false;
        newIsCompleted = alreadyCompleted || passed;
    }

    const payload: any = {
        user_id: user.id,
        lesson_id: lessonId,
        is_completed: newIsCompleted,
        quiz_score: score,
        updated_at: new Date().toISOString()
    };

    if (newIsCompleted && !progress[lessonId]) {
        payload.completed_at = new Date().toISOString();
    }

    const { error } = await supabase.from("progress").upsert(payload, { onConflict: 'user_id, lesson_id' });

    if (!error) {
      if (newIsCompleted) {
          setProgress(prev => ({ ...prev, [lessonId]: true }));
      }
    } else {
      console.error("[LessonComplete] Failed:", error);
    }
  };

  const handleProgress = useCallback(async (time: number) => {
    if (isPreviewMode || !user || !activeLesson) return;

    const isCompleted = progress[activeLesson.id] || false;
    
    // Upsert 수행 (데이터 보존을 위해 is_completed 상태 포함)
    const { error: saveError } = await supabase.from("progress").upsert({
        user_id: user.id,
        lesson_id: activeLesson.id,
        last_watched_at: time,
        is_completed: isCompleted,
        updated_at: new Date().toISOString()
    }, { onConflict: 'user_id, lesson_id' });

    if (saveError) {
        console.error("[Progress] Save failed:", saveError.message);
    } else {
        setLastWatchedMap(prev => ({ ...prev, [activeLesson.id]: time }));
    }
  }, [isPreviewMode, user, activeLesson, progress]);

  const handleGenerateSummary = async () => {
    if (!activeLesson) return;
    setIsSummaryLoading(true);
    
    const result = await generateLessonSummary({
        courseTitle: course.title,
        lessonTitle: activeLesson.title,
        contentUrl: activeLesson.content_url,
        lessonType: activeLesson.type
    });

    if (result.success) {
        setSummary(result.summary || "요약을 생성할 수 없습니다.");
    } else {
        setSummary("에러가 발생했습니다: " + result.error);
    }
    setIsSummaryLoading(false);
  };

  if (loading) return <div className="p-8 text-center">로딩 중...</div>;

  // 전체 진도율 계산 (현재 강좌의 레슨만 대상으로 함)
  const allCourseLessonIds = modules.flatMap(m => m.lessons?.map(l => l.id) || []);
  const totalLessons = allCourseLessonIds.length;
  const completedCount = allCourseLessonIds.filter(id => progress[id]).length;
  const progressPercentage = totalLessons === 0 ? 0 : Math.round((completedCount / totalLessons) * 100);

  return (
    <div className="flex flex-col h-screen md:flex-row">
      <div className="w-full md:w-80 border-r bg-muted/20 flex flex-col h-full overflow-hidden">
        <div className="p-4 border-b">
          {isPreviewMode ? (
            <Button asChild variant="outline" size="sm" className="mb-2 w-full border-primary text-primary hover:bg-primary/10">
              <Link href={`/instructor/courses/${id}`}>
                <Pencil className="mr-2 h-4 w-4" /> 강좌 수정하기
              </Link>
            </Button>
          ) : (
            <Button variant="ghost" size="sm" className="mb-2" onClick={() => router.back()}>
              <ArrowLeft className="mr-2 h-4 w-4" /> 뒤로가기
            </Button>
          )}
          <h2 className="font-bold text-lg leading-tight mb-2">{course?.title}</h2>
          
          {isPreviewMode ? (
            <Badge variant="secondary" className="w-full justify-center py-1 mb-2 bg-yellow-100 text-yellow-800 hover:bg-yellow-200">
              강사 미리보기 모드
            </Badge>
          ) : isEnrolled ? (
            <div className="space-y-1">
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>진도율</span>
                <span>{progressPercentage}%</span>
              </div>
              <Progress value={progressPercentage} className="h-2" />
            </div>
          ) : (
            <Button className="w-full bg-accent text-accent-foreground" onClick={handleEnroll}>
              수강 신청하기
            </Button>
          )}
        </div>

        <div className="flex-1 overflow-y-auto">
          <Accordion type="multiple" defaultValue={modules.map(m => m.id)} className="w-full">
            {modules.map((module) => (
              <AccordionItem key={module.id} value={module.id}>
                <AccordionTrigger className="px-4 py-2 hover:no-underline hover:bg-muted/50 text-sm font-semibold">
                  {module.title}
                </AccordionTrigger>
                <AccordionContent className="pt-0">
                  {module.lessons?.map((lesson) => (
                    <button
                      key={lesson.id}
                      onClick={() => isEnrolled && setActiveLesson(lesson)}
                      disabled={!isEnrolled}
                      className={`w-full flex items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-muted/50 ${
                        activeLesson?.id === lesson.id ? "bg-primary/10 text-primary border-r-2 border-primary" : ""
                      } ${!isEnrolled ? "opacity-50 cursor-not-allowed" : ""}`}
                    >
                      {progress[lesson.id] ? (
                        <CheckCircle className="h-4 w-4 text-green-500 shrink-0" />
                      ) : activeLesson?.id === lesson.id ? (
                        <PlayCircle className="h-4 w-4 shrink-0" />
                      ) : (
                        <Circle className="h-4 w-4 text-muted-foreground shrink-0" />
                      )}
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">{lesson.title}</p>
                        <p className="text-xs text-muted-foreground">{lesson.duration}분</p>
                      </div>
                    </button>
                  ))}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </div>

      <div className="flex-1 flex flex-col h-full overflow-y-auto relative">
        {activeLesson ? (
          <div className="max-w-4xl mx-auto w-full p-6 space-y-8">
            {activeLesson.type === 'video' ? (
              <YouTubePlayer 
                  videoId={activeLesson.content_url || ""} 
                  onComplete={() => handleLessonComplete(activeLesson.id)}
                  isPreview={isPreviewMode}
                  initialTime={lastWatchedMap[activeLesson.id] || 0}
                  onProgress={handleProgress}
                  isCompleted={progress[activeLesson.id]}
                  completionThreshold={settings.videoThreshold}
              />
            ) : activeLesson.type === 'quiz' ? (
              <div className="min-h-[700px] bg-slate-50 rounded-xl shadow-lg relative border p-6 overflow-y-auto">
                  <QuizPlayer 
                      lessonId={activeLesson.id} 
                      onComplete={(score) => handleLessonComplete(activeLesson.id, score)}
                      passingScore={settings.quizPassingScore}
                      isCompleted={progress[activeLesson.id]}
                  />
              </div>
            ) : (
              <div className="aspect-video bg-black rounded-lg overflow-hidden shadow-lg relative">
                <div className="flex items-center justify-center h-full bg-slate-100 text-slate-500">
                  <div className="text-center">
                    <p className="mb-4">문서 자료는 아래 버튼을 통해 확인하세요.</p>
                    {activeLesson.content_url && (
                        <Button asChild variant="outline">
                            <a href={activeLesson.content_url} target="_blank" rel="noreferrer">문서 열기</a>
                        </Button>
                    )}
                    <div className="mt-8">
                        <Button onClick={() => handleLessonComplete(activeLesson.id)}>
                            학습 완료 체크
                        </Button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            <div className="space-y-4">
              <div className="flex items-start justify-between">
                  <div>
                    <h1 className="text-2xl font-bold">{activeLesson.title}</h1>
                    <p className="text-muted-foreground mt-1">
                        {activeLesson.type === 'video' ? '동영상 강의' : activeLesson.type === 'quiz' ? '퀴즈' : '읽기 자료'} 
                        • {activeLesson.duration}분
                    </p>
                  </div>
                  <Button 
                    variant="outline" 
                    onClick={handleGenerateSummary} 
                    disabled={isSummaryLoading}
                    className="gap-2"
                  >
                    {isSummaryLoading ? "요약 생성 중..." : "AI 요약 보기"}
                  </Button>
              </div>

              {summary && (
                  <div className="bg-blue-50 p-4 rounded-lg border border-blue-100 text-sm leading-relaxed text-blue-900 animate-in fade-in slide-in-from-top-2">
                      <h4 className="font-semibold mb-2 flex items-center gap-2">
                          ✨ AI 핵심 요약
                      </h4>
                      {summary}
                  </div>
              )}
            </div>
            
            <AITutor 
                courseTitle={course?.title} 
                lessonTitle={activeLesson.title}
                contentUrl={activeLesson.content_url}
            />
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center h-full text-muted-foreground">
            <p>좌측 목록에서 학습할 레슨을 선택해주세요.</p>
          </div>
        )}
      </div>
    </div>
  );
}
