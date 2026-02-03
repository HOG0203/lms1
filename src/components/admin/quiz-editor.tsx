"use client";

import * as React from "react";
import { Plus, Trash2, Upload, AlertCircle, Save, HelpCircle, Eye, FileDown, FileSpreadsheet } from "lucide-react";
import { InlineMath } from "react-katex";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/lib/supabase";
import { QuizQuestion } from "@/lib/types";

interface QuizEditorProps {
  lessonId: string;
}

export function QuizEditor({ lessonId }: QuizEditorProps) {
  const [questions, setQuestions] = React.useState<Partial<QuizQuestion>[]>([]);
  const [loading, setLoading] = React.useState(false);
  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const fetchQuestions = React.useCallback(async () => {
    const { data, error } = await supabase
      .from("quiz_questions")
      .select("*")
      .eq("lesson_id", lessonId)
      .order("order_index", { ascending: true });

    if (data) setQuestions(data);
  }, [lessonId]);

  React.useEffect(() => {
    fetchQuestions();
  }, [fetchQuestions]);

  const addQuestion = () => {
    setQuestions([...questions, {
      lesson_id: lessonId,
      question: "",
      options: ["", "", "", ""],
      correct_answer: 0,
      explanation: "",
      order_index: questions.length,
    }]);
  };

  const removeQuestion = async (index: number, id?: string) => {
    if (id) {
      const { error } = await supabase.from("quiz_questions").delete().eq("id", id);
      if (error) {
        toast({ variant: "destructive", title: "삭제 실패", description: error.message });
        return;
      }
    }
    setQuestions(questions.filter((_, i) => i !== index));
  };

  // 엑셀(CSV) 양식 다운로드
  const downloadTemplate = () => {
    const headers = ["연도", "회차", "문제", "보기1", "보기2", "보기3", "보기4", "정답번호(1-4)", "해설"];
    const sampleData = ["2024", "1회차", "수식 $x^2$의 미분은?", "$x$", "$2x$", "1", "0", "2", "$d/dx(x^2) = 2x$"];
    
    // Excel 호환을 위한 BOM 추가 및 CSV 생성
    const csvContent = "\uFEFF" + [headers, sampleData].map(e => e.join(",")).join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", "quiz_template.csv");
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // 엑셀(CSV) 파일 업로드 처리
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const text = event.target?.result as string;
        const rows = text.split("\n").filter(row => row.trim() !== "");
        
        // 헤더 제외하고 데이터 파싱 (단순 쉼표 분리 로직 - 따옴표 안의 쉼표는 처리 불가한 단순 버전)
        const newQuestions: Partial<QuizQuestion>[] = rows.slice(1).map((row, idx) => {
          const cols = row.split(",").map(c => c.trim());
          return {
            lesson_id: lessonId,
            year: cols[0],
            round: cols[1],
            question: cols[2],
            options: [cols[3], cols[4], cols[5], cols[6]],
            correct_answer: (parseInt(cols[7]) || 1) - 1, // 1~4를 0~3으로 변환
            explanation: cols[8],
            order_index: questions.length + idx
          };
        });

        setQuestions([...questions, ...newQuestions]);
        toast({ title: "업로드 성공", description: `${newQuestions.length}개의 문제를 불러왔습니다. '전체 저장'을 눌러 확정하세요.` });
      } catch (err) {
        toast({ variant: "destructive", title: "파일 파싱 실패", description: "CSV 형식을 확인해 주세요." });
      }
    };
    reader.readAsText(file);
    e.target.value = ""; // 초기화
  };

  const saveAll = async () => {
    setLoading(true);
    const { error } = await supabase
      .from("quiz_questions")
      .upsert(questions.map((q, i) => ({ ...q, lesson_id: lessonId, order_index: i })));

    if (error) {
      toast({ variant: "destructive", title: "저장 실패", description: error.message });
    } else {
      toast({ title: "저장 완료", description: "모든 퀴즈가 저장되었습니다." });
      fetchQuestions();
    }
    setLoading(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <h3 className="text-lg font-bold">퀴즈 관리</h3>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" onClick={downloadTemplate} className="text-green-600 border-green-200 hover:bg-green-50">
            <FileDown className="mr-2 h-4 w-4" /> 양식 다운로드
          </Button>
          <Button variant="outline" size="sm" onClick={() => fileInputRef.current?.click()}>
            <FileSpreadsheet className="mr-2 h-4 w-4" /> 엑셀 업로드
          </Button>
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleFileUpload} 
            accept=".csv" 
            className="hidden" 
          />
          <Button variant="outline" size="sm" onClick={addQuestion}>
            <Plus className="mr-2 h-4 w-4" /> 문제 추가
          </Button>
          <Button size="sm" onClick={saveAll} disabled={loading}>
            <Save className="mr-2 h-4 w-4" /> 전체 저장
          </Button>
        </div>
      </div>

      <div className="space-y-4">
        {questions.map((q, qIdx) => (
          <Card key={qIdx} className="relative group border-slate-200">
            <Button 
              variant="ghost" 
              size="icon" 
              className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity"
              onClick={() => removeQuestion(qIdx, q.id)}
            >
              <Trash2 className="h-4 w-4 text-destructive" />
            </Button>
            <CardContent className="p-6 space-y-4">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="space-y-2">
                  <Label className="text-xs">기출 연도</Label>
                  <Input 
                    value={q.year || ""} 
                    onChange={(e) => {
                      const newQs = [...questions];
                      newQs[qIdx].year = e.target.value;
                      setQuestions(newQs);
                    }}
                    placeholder="예: 2024"
                    className="h-8 text-sm"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-xs">기출 회차</Label>
                  <Input 
                    value={q.round || ""} 
                    onChange={(e) => {
                      const newQs = [...questions];
                      newQs[qIdx].round = e.target.value;
                      setQuestions(newQs);
                    }}
                    placeholder="예: 1회차"
                    className="h-8 text-sm"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label className="text-sm">문제 내용</Label>
                <Textarea 
                  value={q.question} 
                  onChange={(e) => {
                    const newQs = [...questions];
                    newQs[qIdx].question = e.target.value;
                    setQuestions(newQs);
                  }}
                  className="min-h-[60px] text-sm"
                />
                <div className="p-2 rounded bg-slate-50 text-xs border border-dashed flex items-center gap-2">
                   <span className="font-bold text-primary shrink-0">미리보기:</span>
                   {renderTextWithMath(q.question || "내용 없음")}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {q.options?.map((opt, oIdx) => (
                  <div key={oIdx} className="flex items-center gap-2">
                    <div className={`h-7 w-7 rounded-full flex items-center justify-center text-xs font-bold border cursor-pointer transition-colors ${q.correct_answer === oIdx ? "bg-primary text-primary-foreground border-primary" : "bg-white text-slate-400"}`}
                      onClick={() => {
                        const newQs = [...questions];
                        newQs[qIdx].correct_answer = oIdx;
                        setQuestions(newQs);
                      }}
                    >
                      {oIdx + 1}
                    </div>
                    <Input 
                      value={opt} 
                      onChange={(e) => {
                        const newQs = [...questions];
                        newQs[qIdx].options![oIdx] = e.target.value;
                        setQuestions(newQs);
                      }}
                      placeholder={`보기 ${oIdx + 1}`}
                      className="flex-1 h-8 text-sm"
                    />
                  </div>
                ))}
              </div>

              <div className="space-y-2">
                <Label className="text-xs">해설</Label>
                <Input 
                  value={q.explanation || ""} 
                  onChange={(e) => {
                    const newQs = [...questions];
                    newQs[qIdx].explanation = e.target.value;
                    setQuestions(newQs);
                  }}
                  placeholder="설명을 입력하세요."
                  className="h-8 text-sm"
                />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {questions.length === 0 && (
        <div className="text-center py-16 border-2 border-dashed rounded-xl bg-slate-50/50">
          <p className="text-muted-foreground">문제가 없습니다. 엑셀로 일괄 업로드하거나 직접 추가하세요.</p>
        </div>
      )}
    </div>
  );
}

function renderTextWithMath(text: string) {
  if (!text) return null;
  const parts = text.split(/(\$.*?\$)/g);
  return (
    <span className="break-all">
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