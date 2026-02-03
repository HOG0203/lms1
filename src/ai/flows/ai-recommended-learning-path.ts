import {ai} from '@/ai/genkit';
import {z} from 'genkit';

export const AIRecommendedLearningPathInputSchema = z.object({
  fieldOfInterest: z
    .string()
    .describe('사용자가 배우고 싶어하는 특정 분야 또는 주제 영역입니다.'),
  currentKnowledgeLevel: z
    .string()
    .describe(
      '관심 분야에 대한 사용자의 현재 지식 수준 (예: 초급, 중급, 고급).'
    ),
  learningGoals: z
    .string()
    .describe('사용자가 달성하고자 하는 구체적인 학습 목표 또는 결과입니다.'),
  availableCourses: z
    .string()
    .describe('현재 플랫폼에서 수강 가능한 강좌 목록 (JSON 형태).'),
});
export type AIRecommendedLearningPathInput = z.infer<typeof AIRecommendedLearningPathInputSchema>;

export const AIRecommendedLearningPathOutputSchema = z.object({
  learningPath: z.array(
    z.object({
      courseName: z.string().describe('추천 강좌의 이름입니다.'),
      courseDescription: z.string().describe('강좌에 대한 간략한 설명입니다.'),
      instructor: z.string().describe('강좌 강사의 이름입니다.'),
      estimatedDuration: z.string().describe('강좌의 예상 소요 시간입니다.'),
      keyTopics: z.array(z.string()).describe('강좌에서 다루는 주요 주제 목록입니다.'),
      learningObjectives: z.array(z.string()).describe('강좌의 학습 목표입니다.'),
      order: z.number().describe('강좌를 수강해야 하는 순서입니다.'),
    })
  ).describe('추천 학습 경로에 포함된 강좌 목록과 그 세부 정보 및 순서입니다.'),
  overallSummary: z
    .string()
    .describe('추천 학습 경로와 그 이점에 대한 전반적인 요약입니다.'),
});
export type AIRecommendedLearningPathOutput = z.infer<typeof AIRecommendedLearningPathOutputSchema>;

export async function getAIRecommendedLearningPath(
  input: AIRecommendedLearningPathInput
): Promise<AIRecommendedLearningPathOutput> {
  return aiRecommendedLearningPathFlow(input);
}

const prompt = ai.definePrompt({
  name: 'aiRecommendedLearningPathPrompt',
  input: {schema: AIRecommendedLearningPathInputSchema},
  output: {schema: AIRecommendedLearningPathOutputSchema},
  prompt: `당신은 'Dream-Tool' 플랫폼의 전문 AI 학습 경로 설계사입니다. 
사용자의 관심 분야, 지식 수준, 목표를 분석하여 최적의 학습 경로를 설계하십시오.

[중요 제약 조건]
1. 반드시 아래 제공된 [수강 가능한 강좌 목록]에 있는 강좌들만 사용하여 경로를 구성하십시오.
2. 목록에 없는 강좌를 새롭게 지어내거나 추천하지 마십시오.
3. 목록에 있는 강좌 정보를 최대한 활용하여 설명하십시오.
4. 만약 제공된 강좌 중 사용자의 관심사에 부합하는 것이 전혀 없다면, 전체 요약 부분에서 "현재 관련 강좌가 부족하여 최대한 유사한 강좌를 추천하거나, 추후 개설될 강좌를 기다려달라"고 정중히 안내하십시오.

[수강 가능한 강좌 목록]
{{{availableCourses}}}

[사용자 정보]
- 관심 분야: {{{fieldOfInterest}}}
- 현재 지식 수준: {{{currentKnowledgeLevel}}}
- 학습 목표: {{{learningGoals}}}

각 강좌의 이름, 간략한 설명, 강사, 예상 소요 시간, 주요 주제 목록, 학습 목표 목록 및 강좌 수강 순서를 포함하여 학습 경로를 생성하십시오.
또한 추천 학습 경로의 전반적인 요약과 사용자에게 주는 이점도 포함하십시오.

order 필드는 1부터 시작하는 숫자여야 합니다.
`,
});

export const aiRecommendedLearningPathFlow = ai.defineFlow(
  {
    name: 'aiRecommendedLearningPathFlow',
    inputSchema: AIRecommendedLearningPathInputSchema,
    outputSchema: AIRecommendedLearningPathOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
