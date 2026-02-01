export type Lesson = {
  id: string;
  title: string;
  type: 'video' | 'document' | 'quiz';
  duration: number; // in minutes
  isCompleted: boolean;
};

export type Module = {
  id: string;
  title: string;
  lessons: Lesson[];
};

export type Course = {
  id: string;
  title: string;
  description: string;
  instructor: string;
  imageId: string;
  modules: Module[];
};
