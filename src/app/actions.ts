"use server";

import {
  getAIRecommendedLearningPath,
  type AIRecommendedLearningPathInput,
  type AIRecommendedLearningPathOutput,
} from '@/ai/flows/ai-recommended-learning-path';
import { supabase } from '@/lib/supabase';

export async function getAIRecommendedLearningPathAction(
  input: Omit<AIRecommendedLearningPathInput, 'availableCourses'>
): Promise<AIRecommendedLearningPathOutput> {
  // 1. DB에서 모든 강좌 정보 조회 (RAG: Retrieval)
  const { data: courses, error } = await supabase
    .from('courses')
    .select('id, title, description, instructor');

  if (error) {
    console.error('Error fetching courses for AI recommendation:', error);
    throw new Error('강좌 정보를 불러오는 중 오류가 발생했습니다.');
  }

  // 2. 강좌 리스트를 문자열로 변환하여 컨텍스트 생성
  const availableCourses = JSON.stringify(courses || []);

  // 3. AI 플로우 호출 (RAG: Generation)
  const result = await getAIRecommendedLearningPath({
    ...input,
    availableCourses,
  });

  return result;
}
