"use client";

import { notFound } from "next/navigation";
import Image from "next/image";
import * as React from "react";
import {
  CheckCircle,
  FileText,
  PlayCircle,
  Puzzle,
  ChevronDown,
} from "lucide-react";

import { courses } from "@/lib/mock-data";
import type { Lesson, Module } from "@/lib/types";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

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

export default function CoursePage({ params }: { params: { id: string } }) {
  const course = courses.find((c) => c.id === params.id);
  const { toast } = useToast();

  const [lessonsState, setLessonsState] = React.useState(
    course?.modules.flatMap((m) => m.lessons) || []
  );
  const [activeLesson, setActiveLesson] = React.useState<Lesson | null>(
    lessonsState[0] || null
  );
  const [isEnrolled, setIsEnrolled] = React.useState(false);

  React.useEffect(() => {
    // On page load, if there's a course, set the first lesson as active
    if (course && course.modules.length > 0 && course.modules[0].lessons.length > 0) {
      setActiveLesson(course.modules[0].lessons[0]);
    }
  }, [course]);

  if (!course) {
    notFound();
  }

  const image = PlaceHolderImages.find((img) => img.id === course.imageId);

  const totalLessons = lessonsState.length;
  const completedLessons = lessonsState.filter((l) => l.isCompleted).length;
  const progress =
    totalLessons > 0 ? (completedLessons / totalLessons) * 100 : 0;

  const handleEnroll = () => {
    setIsEnrolled(true);
    toast({
      title: "Enrollment Successful!",
      description: `You are now enrolled in "${course.title}".`,
    });
  };

  const toggleLessonCompletion = (lessonId: string) => {
    if (!isEnrolled) {
        toast({
            variant: "destructive",
            title: "Not Enrolled",
            description: "You must enroll in the course to track your progress.",
        });
        return;
    }
    setLessonsState((prev) =>
      prev.map((l) =>
        l.id === lessonId ? { ...l, isCompleted: !l.isCompleted } : l
      )
    );
  };
  
  const handleLessonClick = (lesson: Lesson) => {
    if (isEnrolled) {
        setActiveLesson(lesson);
    } else {
        toast({
            variant: "destructive",
            title: "Enroll to View",
            description: "Please enroll in this course to view the lessons.",
        });
    }
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        {/* Course Content - Left/Top on mobile */}
        <div className="lg:col-span-2 order-2 lg:order-1">
            <Card>
                <CardContent className="p-6">
                {isEnrolled && activeLesson ? (
                    <div>
                        <div className="aspect-video bg-muted rounded-lg mb-6 flex items-center justify-center">
                            {getIcon(activeLesson.type)}
                            <p className="text-2xl ml-2 text-muted-foreground">
                                {activeLesson.title}
                            </p>
                        </div>
                        <h2 className="text-2xl font-bold mb-2 font-headline">{activeLesson.title}</h2>
                        <p className="text-muted-foreground">This is where the content for the lesson would be displayed. It could be a video player, a document viewer, or an interactive quiz.</p>
                    </div>
                ) : (
                    <div className="aspect-video bg-muted rounded-lg flex flex-col items-center justify-center p-8 text-center">
                        {image && (
                          <Image
                            src={image.imageUrl}
                            alt={image.description}
                            width={600}
                            height={338}
                            className="object-cover w-full h-full rounded-lg"
                            data-ai-hint={image.imageHint}
                          />
                        )}
                        <p className="mt-4 text-lg text-muted-foreground">
                            {isEnrolled ? "Select a lesson to begin." : "Enroll in this course to start learning."}
                        </p>
                    </div>
                )}
                </CardContent>
            </Card>
        </div>

        {/* Sidebar - Right/Bottom on mobile */}
        <div className="lg:col-span-1 order-1 lg:order-2">
            <div className="sticky top-24 space-y-6">
                <h1 className="text-3xl font-bold font-headline">{course.title}</h1>
                <p className="text-muted-foreground">{course.description}</p>
                <p className="font-medium">Instructor: {course.instructor}</p>

                {isEnrolled ? (
                    <div className="space-y-2">
                    <div className="flex justify-between text-sm text-muted-foreground">
                        <span>Course Progress</span>
                        <span>{completedLessons} / {totalLessons}</span>
                    </div>
                    <Progress value={progress} />
                    </div>
                ) : (
                    <Button onClick={handleEnroll} size="lg" className="w-full bg-accent text-accent-foreground hover:bg-accent/90">Enroll Now</Button>
                )}
                
                <Separator />

                <Accordion type="single" collapsible defaultValue={course.modules[0]?.id} className="w-full">
                    {course.modules.map((moduleItem: Module) => (
                    <AccordionItem key={moduleItem.id} value={moduleItem.id}>
                        <AccordionTrigger className="font-semibold text-base font-headline">{moduleItem.title}</AccordionTrigger>
                        <AccordionContent>
                        <ul className="space-y-2 pt-2">
                            {moduleItem.lessons.map((lesson) => (
                            <li key={lesson.id}>
                                <button
                                    onClick={() => handleLessonClick(lesson)}
                                    disabled={!isEnrolled && !lesson.isCompleted}
                                    className={`w-full flex items-center gap-4 p-3 rounded-md text-left transition-colors ${
                                        activeLesson?.id === lesson.id ? 'bg-secondary' : 'hover:bg-secondary/50'
                                    } ${!isEnrolled ? 'cursor-not-allowed opacity-60' : ''}`}
                                >
                                    {getIcon(lesson.type)}
                                    <div className="flex-1">
                                        <p className="font-medium">{lesson.title}</p>
                                        <p className="text-xs text-muted-foreground">{lesson.duration} mins</p>
                                    </div>
                                    <Checkbox 
                                        checked={lessonsState.find(l => l.id === lesson.id)?.isCompleted}
                                        onCheckedChange={() => toggleLessonCompletion(lesson.id)}
                                        className="h-5 w-5"
                                        aria-label={`Mark ${lesson.title} as completed`}
                                    />
                                </button>
                            </li>
                            ))}
                        </ul>
                        </AccordionContent>
                    </AccordionItem>
                    ))}
                </Accordion>
             </div>
        </div>
      </div>
    </div>
  );
}
