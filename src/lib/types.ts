export type Lesson = {
  id: string;
  module_id: string;
  title: string;
  type: 'video' | 'document' | 'quiz';
  duration: number;
  order_index: number;
  content_url?: string;
  isCompleted: boolean;
  lastWatchedAt?: number;
};

export type QuizQuestion = {
  id: string;
  lesson_id: string;
  year?: string;
  round?: string;
  question: string;
  options: string[];
  correct_answer: number;
  explanation?: string;
  image_url?: string;
  order_index: number;
};

export type Module = {
  id: string;
  course_id: string;
  title: string;
  order_index: number;
  lessons: Lesson[];
};

export type Course = {
  id: string;
  title: string;
  description: string;
  instructor: string;
  image_id: string;
  imageId?: string;
  modules: Module[];
};