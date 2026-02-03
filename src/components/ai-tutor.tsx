"use client";

import * as React from "react";
import { Sparkles, MessageSquare, Send, RefreshCw, Bot } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { generateLessonSummary, askAITutor } from "@/lib/ai-actions";
import { useToast } from "@/hooks/use-toast";

interface AITutorProps {
  courseTitle: string;
  lessonTitle: string;
  contentUrl?: string;
  lessonType?: 'video' | 'document' | 'quiz';
}

export function AITutor({ courseTitle, lessonTitle, contentUrl, lessonType }: AITutorProps) {
  const [summary, setSummary] = React.useState<string | null>(null);
  const [isSummarizing, setIsSummarizing] = React.useState(false);
  const { toast } = useToast();
  
  const [messages, setMessages] = React.useState<{ role: "user" | "ai"; content: string }[]>([]);
  const [input, setInput] = React.useState("");
  const [isAsking, setIsAsking] = React.useState(false);

  // 레슨이 바뀌면 이전 요약 초기화
  React.useEffect(() => {
    setSummary(null);
    setMessages([]);
  }, [lessonTitle]);

  const handleGetSummary = async () => {
    setIsSummarizing(true);
    try {
        const result = await generateLessonSummary({
            courseTitle, 
            lessonTitle, 
            contentUrl, 
            lessonType 
        });
        if (result.success) {
          setSummary(result.summary!);
        } else {
          console.error("AI 요약 생성 실패:", result.error);
        }
    } catch (e) {
        console.error("AI 요약 예외 발생:", e);
    } finally {
        setIsSummarizing(false);
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isAsking) return;

    const userMessage = input.trim();
    setInput("");
    setMessages(prev => [...prev, { role: "user", content: userMessage }]);
    
    setIsAsking(true);
    try {
        const result = await askAITutor({
            courseTitle, 
            lessonTitle, 
            contentUrl,
            question: userMessage 
        });
        if (result.success) {
          setMessages(prev => [...prev, { role: "ai", content: result.answer! }]);
        } else {
          console.error("AI 튜터 응답 실패:", result.error);
          setMessages(prev => [...prev, { role: "ai", content: "죄송합니다. 현재 AI 튜터를 사용할 수 없습니다." }]);
        }
    } catch (e) {
        console.error("AI 튜터 예외 발생:", e);
    } finally {
        setIsAsking(false);
    }
  };

  return (
    <Card className="border-primary/20 bg-primary/5 shadow-inner">
      <CardHeader className="pb-3">
        <CardTitle className="text-lg flex items-center gap-2">
          <Bot className="h-5 w-5 text-primary" />
          AI 학습 비서
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="summary" className="w-full">
          <TabsList className="grid w-full grid-cols-2 mb-4 bg-background">
            <TabsTrigger value="summary" className="gap-2">
              <Sparkles className="h-4 w-4" /> {lessonType === 'video' ? '영상 요약' : '내용 요약'}
            </TabsTrigger>
            <TabsTrigger value="qa" className="gap-2">
              <MessageSquare className="h-4 w-4" /> Q&A
            </TabsTrigger>
          </TabsList>

          <TabsContent value="summary" className="space-y-4">
            {summary ? (
              <div className="bg-background p-4 rounded-lg border leading-relaxed text-sm animate-in fade-in slide-in-from-top-1">
                {summary.split("\n").map((line, i) => (
                  <p key={i} className="mb-2 last:mb-0">{line}</p>
                ))}
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={handleGetSummary} 
                  disabled={isSummarizing}
                  className="mt-2 text-xs text-muted-foreground hover:text-primary"
                >
                  <RefreshCw className={`mr-2 h-3 w-3 ${isSummarizing ? "animate-spin" : ""}`} />
                  다시 요약하기
                </Button>
              </div>
            ) : (
              <div className="text-center py-8 space-y-4">
                <p className="text-sm text-muted-foreground">
                  AI가 {lessonType === 'video' ? '영상' : '문서'} 내용을 분석하여 3줄로 요약해 드립니다.
                </p>
                <Button onClick={handleGetSummary} disabled={isSummarizing} className="bg-primary text-primary-foreground">
                  {isSummarizing ? (
                    <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    <Sparkles className="mr-2 h-4 w-4" />
                  )}
                  요약 생성하기
                </Button>
              </div>
            )}
          </TabsContent>

          <TabsContent value="qa" className="space-y-4">
            <ScrollArea className="h-[200px] w-full rounded-md border bg-background p-4">
              {messages.length === 0 ? (
                <div className="h-full flex items-center justify-center text-center text-sm text-muted-foreground">
                  강의 내용에 대해 궁금한 점을 물어보세요!
                </div>
              ) : (
                <div className="space-y-4">
                  {messages.map((msg, i) => (
                    <div key={i} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
                      <div className={`max-w-[80%] rounded-lg p-3 text-sm ${ 
                        msg.role === "user" 
                          ? "bg-primary text-primary-foreground" 
                          : "bg-muted text-muted-foreground"
                      }`}>
                        {msg.content}
                      </div>
                    </div>
                  ))}
                  {isAsking && (
                    <div className="flex justify-start animate-pulse">
                      <div className="bg-muted rounded-lg p-3 text-sm">답변을 생각 중입니다...</div>
                    </div>
                  )}
                </div>
              )}
            </ScrollArea>
            <form onSubmit={handleSendMessage} className="flex gap-2">
              <Input 
                placeholder="질문을 입력하세요..." 
                value={input}
                onChange={(e) => setInput(e.target.value)}
                disabled={isAsking}
                className="bg-background"
              />
              <Button type="submit" size="icon" disabled={isAsking || !input.trim()}>
                <Send className="h-4 w-4" />
              </Button>
            </form>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
