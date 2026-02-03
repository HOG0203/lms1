'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  AIRecommendedLearningPathInput,
  AIRecommendedLearningPathOutput,
} from '@/ai/flows/ai-recommended-learning-path';
import { getAIRecommendedLearningPathAction } from '@/app/actions';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Lightbulb, Loader2, CheckCircle, Clock } from 'lucide-react';

const formSchema = z.object({
  fieldOfInterest: z.string().min(3, '관심 분야를 입력해주세요.'),
  currentKnowledgeLevel: z.enum(['초급', '중급', '고급']),
  learningGoals: z.string().min(10, '학습 목표를 설명해주세요.'),
});

// Since the type definition in the file might be just the type, we need to ensure the schema matches what we expect or just use the inferred type.
// However, for the client-side form, we need a Zod schema. 
// The AIRecommendedLearningPathInput type is compatible with this formSchema.

export default function RecommendationsPage() {
  const [result, setResult] = useState<AIRecommendedLearningPathOutput | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      fieldOfInterest: '',
      currentKnowledgeLevel: '초급',
      learningGoals: '',
    },
  });

  async function onSubmit(data: z.infer<typeof formSchema>) {
    setIsLoading(true);
    setResult(null);
    setError(null);
    try {
      // Cast or ensure compatibility. The enum values match.
      const response = await getAIRecommendedLearningPathAction(data);
      setResult(response);
    } catch (e) {
      setError('학습 경로 생성에 실패했습니다. 다시 시도해주세요.');
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8 p-6">
      <div className="text-center">
        <h1 className="text-3xl font-bold font-headline">AI 강좌 추천기</h1>
        <p className="text-muted-foreground mt-2">
          당신의 학습 목표에 딱 맞는 최적의 강좌 구성을 AI가 찾아드립니다.
        </p>
      </div>

      <Card>
        <CardContent className="p-6">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <FormField
                control={form.control}
                name="fieldOfInterest"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>관심 분야</FormLabel>
                    <FormControl>
                      <Input placeholder="예: 머신러닝, 웹 개발" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="currentKnowledgeLevel"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>현재 지식 수준</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="경험 수준을 선택하세요" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="초급">초급</SelectItem>
                        <SelectItem value="중급">중급</SelectItem>
                        <SelectItem value="고급">고급</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="learningGoals"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>학습 목표</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="예: 포트폴리오 프로젝트 만들기, 경력 전환, 새로운 프레임워크 배우기"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" disabled={isLoading} className="w-full">
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    검색 중...
                  </>
                ) : (
                  <>
                    <Lightbulb className="mr-2 h-4 w-4" />
                    강좌 검색하기
                  </>
                )}
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>

      {error && (
        <Alert variant="destructive">
          <AlertTitle>오류</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {result && (
        <Card>
          <CardHeader>
            <CardTitle className="font-headline text-2xl">AI 추천 강좌</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <Alert>
              <Lightbulb className="h-4 w-4" />
              <AlertTitle>요약</AlertTitle>
              <AlertDescription>{result.overallSummary}</AlertDescription>
            </Alert>
            <div className="space-y-4">
              {result.learningPath
                .sort((a, b) => a.order - b.order)
                .map((course) => (
                  <Card key={course.order} className="overflow-hidden">
                    <CardHeader className="bg-muted/50">
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <p className="text-sm font-semibold text-primary">
                            단계 {course.order}
                          </p>
                          <CardTitle className="text-lg">{course.courseName}</CardTitle>
                          <CardDescription>by {course.instructor}</CardDescription>
                        </div>
                        <div className="flex items-center text-sm text-muted-foreground gap-2 shrink-0 pt-1">
                          <Clock className="h-4 w-4"/>
                          <span>{course.estimatedDuration}</span>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="p-6">
                      <p className="mb-4 text-sm">{course.courseDescription}</p>
                      <Accordion type="single" collapsible className="w-full">
                        <AccordionItem value="topics">
                          <AccordionTrigger>주요 토픽</AccordionTrigger>
                          <AccordionContent>
                            <ul className="list-disc pl-5 space-y-1 text-sm">
                              {course.keyTopics.map((topic, i) => (
                                <li key={i}>{topic}</li>
                              ))}
                            </ul>
                          </AccordionContent>
                        </AccordionItem>
                        <AccordionItem value="objectives">
                          <AccordionTrigger>학습 목표</AccordionTrigger>
                          <AccordionContent>
                            <ul className="space-y-2 text-sm">
                              {course.learningObjectives.map((obj, i) => (
                                <li key={i} className="flex items-start gap-2">
                                  <CheckCircle className="h-4 w-4 mt-1 text-green-500 shrink-0" />
                                  <span>{obj}</span>
                                </li>
                              ))}
                            </ul>
                          </AccordionContent>
                        </AccordionItem>
                      </Accordion>
                    </CardContent>
                  </Card>
                ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
