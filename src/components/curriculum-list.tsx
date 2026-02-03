import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { Checkbox } from '@/components/ui/checkbox';
import { PlayCircle, FileText, Puzzle } from 'lucide-react';
import type { Course, Lesson, Module } from '@/lib/types';

interface CurriculumListProps {
  course: Course;
  isEnrolled: boolean;
  activeLesson: Lesson | null;
  lessonsState: Lesson[];
  onLessonClick: (lesson: Lesson) => void;
  onLessonCompletionToggle: (lessonId: string) => void;
}

const getIcon = (type: Lesson["type"]) => {
  switch (type) {
    case "video":
      return <PlayCircle className="h-5 w-5 text-muted-foreground" />;
    case "document":
      return <FileText className="h-5 w-5 text-muted-foreground" />;
    case "quiz":
      return <Puzzle className="h-5 w-5 text-muted-foreground" />;
  }
};

export function CurriculumList({
  course,
  isEnrolled,
  activeLesson,
  lessonsState,
  onLessonClick,
  onLessonCompletionToggle,
}: CurriculumListProps) {
  return (
    <Accordion type="single" collapsible defaultValue={course.modules[0]?.id} className="w-full">
      {course.modules.map((moduleItem: Module) => (
        <AccordionItem key={moduleItem.id} value={moduleItem.id}>
          <AccordionTrigger className="font-semibold text-base font-headline">
            {moduleItem.title}
          </AccordionTrigger>
          <AccordionContent>
            <ul className="space-y-2 pt-2">
              {moduleItem.lessons.map((lesson) => (
                <li key={lesson.id}>
                  {/* button -> div로 변경하여 중첩 문제 해결 */}
                  <div
                    onClick={() => {
                      if (isEnrolled || lesson.isCompleted) {
                        onLessonClick(lesson);
                      }
                    }}
                    className={`w-full flex items-center gap-4 p-3 rounded-md text-left transition-colors ${
                      activeLesson?.id === lesson.id ? 'bg-secondary' : 'hover:bg-secondary/50'
                    } ${!isEnrolled && !lesson.isCompleted ? 'cursor-not-allowed opacity-60' : 'cursor-pointer'}`}
                  >
                    {getIcon(lesson.type)}
                    <div className="flex-1">
                      <p className="font-medium">{lesson.title}</p>
                      <p className="text-xs text-muted-foreground">{lesson.duration} 분</p>
                    </div>
                    <Checkbox
                      checked={lessonsState.find((l) => l.id === lesson.id)?.isCompleted}
                      onCheckedChange={() => onLessonCompletionToggle(lesson.id)}
                      className="h-5 w-5"
                      aria-label={`${lesson.title} 완료로 표시`}
                      // Prevent click propagation to parent div
                      onClick={(e) => e.stopPropagation()}
                    />
                  </div>
                </li>
              ))}
            </ul>
          </AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  );
}