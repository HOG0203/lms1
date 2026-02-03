"use client";

import * as React from "react";
import { InlineMath } from "react-katex";
import { CheckCircle2, XCircle, ChevronRight, ChevronLeft, HelpCircle, GraduationCap } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { supabase } from "@/lib/supabase";
import { QuizQuestion } from "@/lib/types";

interface QuizPlayerProps {
  lessonId: string;
  onComplete: (score: number) => void;
  isCompleted?: boolean;
  passingScore?: number;
}

export function QuizPlayer({ lessonId, onComplete, isCompleted, passingScore = 80 }: QuizPlayerProps) {
  const [questions, setQuestions] = React.useState<QuizQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = React.useState(0);
  const [selectedOption, setSelectedOption] = React.useState<number | null>(null);
  const [showExplanation, setShowExplanation] = React.useState(false);
  const [score, setScore] = React.useState(0);
  const [loading, setLoading] = React.useState(true);
  const [isFinished, setIsFinished] = React.useState(false);
  const [resultScore, setResultScore] = React.useState(0);

  // 퀴즈 데이터 불러오기
  React.useEffect(() => {
    const fetchQuiz = async () => {
      setLoading(true);
      const { data, error } = await supabase
        .from("quiz_questions")
        .select("*")
        .eq("lesson_id", lessonId)
        .order("order_index", { ascending: true });

      if (data) setQuestions(data);
      setLoading(false);
    };
    fetchQuiz();
  }, [lessonId]);

  const currentQuestion = questions[currentIndex];

  const handleOptionSelect = (index: number) => {
    if (showExplanation) return; // 이미 제출했으면 변경 불가
    setSelectedOption(index);
  };

  const handleSubmit = () => {
    if (selectedOption === null) return;
    
    if (selectedOption === currentQuestion.correct_answer) {
      setScore(prev => prev + 1);
    }
    setShowExplanation(true);
  };

  const handleNext = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(prev => prev + 1);
      setSelectedOption(null);
      setShowExplanation(false);
    } else {
      finishQuiz();
    }
  };

  const finishQuiz = () => {
    const finalScore = Math.round((score / questions.length) * 100);
    setResultScore(finalScore);
    setIsFinished(true);

    // 합격 여부와 상관없이 점수 저장을 위해 호출
    onComplete(finalScore);
  };

  if (loading) return <div className="p-8 text-center">퀴즈를 불러오는 중...</div>;
  if (questions.length === 0) return <div className="p-8 text-center text-muted-foreground">이 레슨에는 등록된 퀴즈가 없습니다.</div>;

  if (isFinished) {
    const isPassed = resultScore >= passingScore;

    return (
      <Card className={`max-w-2xl mx-auto border-opacity-50 ${isPassed ? "border-green-500 bg-green-50" : "border-red-500 bg-red-50"}`}>
        <CardContent className="p-12 text-center space-y-6">
          <div className={`mx-auto w-20 h-20 rounded-full flex items-center justify-center ${isPassed ? "bg-green-100" : "bg-red-100"}`}>
            <GraduationCap className={`h-10 w-10 ${isPassed ? "text-green-600" : "text-red-600"}`} />
          </div>
          <h2 className="text-3xl font-bold font-headline">{isPassed ? "퀴즈 합격!" : "아쉬워요, 불합격입니다."}</h2>
          <p className="text-xl">
            총 {questions.length}문제 중 <span className="font-bold">{score}문제</span>를 맞히셨습니다.<br/>
            점수: <span className={`font-bold ${isPassed ? "text-green-600" : "text-red-600"}`}>{resultScore}점</span> (합격 기준: {passingScore}점)
          </p>
          <div className="flex justify-center gap-4">
            <Button onClick={() => {
              setCurrentIndex(0);
              setScore(0);
              setSelectedOption(null);
              setShowExplanation(false);
              setIsFinished(false);
            }} variant="outline">다시 풀기</Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  const progress = ((currentIndex) / questions.length) * 100;

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      <div className="space-y-2">
        <div className="flex justify-between text-sm text-muted-foreground font-medium">
          <span>문제 {currentIndex + 1} / {questions.length}</span>
          <span>진행률 {Math.round(progress)}%</span>
        </div>
        <Progress value={progress} className="h-2" />
      </div>

      <Card className="shadow-lg border-none bg-card overflow-hidden">
        <CardHeader className="bg-slate-50 border-b py-4">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-500 uppercase tracking-wider">
            {currentQuestion.year && <span>{currentQuestion.year}년</span>}
            {currentQuestion.round && <span>{currentQuestion.round}</span>}
            <span className="ml-auto text-primary">기출문제</span>
          </div>
        </CardHeader>
        
        <CardContent className="p-8 space-y-8">
          {/* 문제 영역 */}
          <div className="text-xl font-medium leading-relaxed">
            {renderTextWithMath(currentQuestion.question)}
          </div>

          {/* 이미지 영역 (있을 경우) */}
          {currentQuestion.image_url && (
            <div className="rounded-lg overflow-hidden border bg-white max-h-[300px] flex justify-center">
              <img src={currentQuestion.image_url} alt="Question visual" className="object-contain" />
            </div>
          )}

          {/* 보기 영역 */}
          <div className="grid grid-cols-1 gap-3">
            {currentQuestion.options.map((option, index) => {
              const isSelected = selectedOption === index;
              const isCorrect = showExplanation && index === currentQuestion.correct_answer;
              const isWrong = showExplanation && isSelected && index !== currentQuestion.correct_answer;

              return (
                <button
                  key={index}
                  onClick={() => handleOptionSelect(index)}
                  disabled={showExplanation}
                  className={`
                    flex items-center gap-4 p-4 rounded-xl border-2 text-left transition-all
                    ${isSelected ? "border-primary bg-primary/5" : "border-slate-100 hover:border-slate-200 hover:bg-slate-50"}
                    ${isCorrect ? "border-green-500 bg-green-50" : ""}
                    ${isWrong ? "border-red-500 bg-red-50" : ""}
                  `}
                >
                  <div className={`
                    h-8 w-8 rounded-full flex items-center justify-center text-sm font-bold shrink-0
                    ${isSelected ? "bg-primary text-white" : "bg-slate-100 text-slate-500"}
                    ${isCorrect ? "bg-green-500 text-white" : ""}
                    ${isWrong ? "bg-red-500 text-white" : ""}
                  `}>
                    {index + 1}
                  </div>
                  <div className="flex-1 text-base">
                    {renderTextWithMath(option)}
                  </div>
                  {isCorrect && <CheckCircle2 className="h-5 w-5 text-green-600 shrink-0" />}
                  {isWrong && <XCircle className="h-5 w-5 text-red-600 shrink-0" />}
                </button>
              );
            })}
          </div>

          {/* 해설 영역 */}
          {showExplanation && (
            <div className="mt-8 p-6 rounded-xl bg-slate-50 border border-slate-200 animate-in fade-in slide-in-from-top-2">
              <div className="flex items-center gap-2 text-slate-900 font-bold mb-3">
                <HelpCircle className="h-5 w-5 text-primary" />
                정답 해설
              </div>
              <div className="text-slate-700 leading-relaxed text-sm">
                {renderTextWithMath(currentQuestion.explanation || "해설이 등록되지 않았습니다.")}
              </div>
            </div>
          )}
        </CardContent>

        <CardFooter className="bg-slate-50 border-t p-6 flex justify-end gap-3">
          {!showExplanation ? (
            <Button 
              onClick={handleSubmit} 
              disabled={selectedOption === null}
              size="lg"
              className="px-8"
            >
              정답 제출
            </Button>
          ) : (
            <Button 
              onClick={handleNext} 
              size="lg"
              className="px-8"
            >
              {currentIndex < questions.length - 1 ? "다음 문제" : "결과 확인"}
              <ChevronRight className="ml-2 h-4 w-4" />
            </Button>
          )}
        </CardFooter>
      </Card>
    </div>
  );
}

// 텍스트 내의 $...$를 KaTeX로 변환하는 헬퍼 함수
function renderTextWithMath(text: string) {
  if (!text) return null;
  const parts = text.split(/(\$.*?\$)/g);
  return (
    <span>
      {parts.map((part, i) => {
        if (part.startsWith("$") && part.endsWith("$")) {
          const math = part.slice(1, -1);
          return <InlineMath key={i} math={math} />;
        }
        return <span key={i}>{part}</span>;
      })}
    </span>
  );
}
