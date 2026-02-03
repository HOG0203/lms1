"use server";

import { ai } from "@/ai/genkit";
import { z } from "zod";

const SummarySchema = z.object({
  courseTitle: z.string(),
  lessonTitle: z.string(),
  contentUrl: z.string().optional(),
  lessonType: z.enum(['video', 'document', 'quiz']).optional(),
});

export async function generateLessonSummary(formData: z.infer<typeof SummarySchema>) {
  try {
    const { courseTitle, lessonTitle, contentUrl, lessonType } = SummarySchema.parse(formData);

    const apiKey = process.env.GOOGLE_GENAI_API_KEY;
    if (!apiKey) return { success: false, error: "API 키가 설정되지 않았습니다." };

    let prompt = `
      강좌: ${courseTitle}
      레슨: ${lessonTitle}
      유형: ${lessonType}
    `;

    if (lessonType === 'video' && contentUrl) {
        prompt += `
          아래 유튜브 영상 링크의 내용을 분석해서 핵심 내용을 3줄로 요약해줘.
          영상의 주제와 학습자가 얻을 수 있는 가치를 중심으로 설명해줘.
          유튜브 링크: ${contentUrl}
        `;
    } else if (lessonType === 'document' && contentUrl) {
        prompt += `
          아래 문서 링크의 내용을 참고해서 핵심 내용을 3줄로 요약해줘.
          문서 링크: ${contentUrl}
        `;
    } else {
        prompt += `
          위 레슨 제목을 바탕으로 학습자가 배울 내용을 3줄로 예상 요약해줘.
        `;
    }

    prompt += `\n친절한 한국어로 답변해줘.`;

    const response = await ai.generate(prompt);

    return { success: true, summary: response.text };
  } catch (error: any) {
    console.error("AI 요약 상세 에러:", error);
    return { 
        success: false, 
        error: error.message || "요약 생성 중 오류가 발생했습니다." 
    };
  }
}

const QuestionSchema = z.object({
  courseTitle: z.string(),
  lessonTitle: z.string(),
  contentUrl: z.string().optional(),
  question: z.string(),
});

export async function askAITutor(formData: z.infer<typeof QuestionSchema>) {
  try {
    const { courseTitle, lessonTitle, contentUrl, question } = QuestionSchema.parse(formData);

    const prompt = `
      당신은 LMS 'Dream-Tool'의 전문 AI 튜터입니다.
      학습자 질문: ${question}
      컨텍스트: ${courseTitle} 강좌의 ${lessonTitle} 레슨
      ${contentUrl ? `참고 자료(URL): ${contentUrl}` : ""} 
      
      위 문맥을 고려하여 학습자에게 친절하고 상세하게 한국어로 답변해줘.
    `;

    const response = await ai.generate(prompt);

    return { success: true, answer: response.text };
  } catch (error: any) {
    console.error("AI 튜터 상세 에러:", error);
    return { success: false, error: error.message };
  }
}