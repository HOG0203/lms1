import Image from 'next/image';
import Link from 'next/link';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import type { Course } from '@/lib/types';

interface CourseCardProps {
  course: Course;
}

export function CourseCard({ course }: CourseCardProps) {
  // 1. imageId가 URL(http로 시작)인 경우 그대로 사용
  let imageUrl = "";
  let imageAlt = course.title;

  if (course.imageId && course.imageId.startsWith("http")) {
    imageUrl = course.imageId;
  } else {
    // 2. 아니면 Placeholder에서 찾기
    const placeholder = PlaceHolderImages.find((img) => img.id === course.imageId);
    if (placeholder) {
      imageUrl = placeholder.imageUrl;
      imageAlt = placeholder.description;
    }
  }

  return (
    <Card className="flex flex-col overflow-hidden transition-transform duration-300 hover:scale-105 hover:shadow-xl">
      <CardHeader className="p-0">
        {imageUrl ? (
          <div className="aspect-video overflow-hidden relative">
            <Image
              src={imageUrl}
              alt={imageAlt}
              fill
              className="object-cover"
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            />
          </div>
        ) : (
          <div className="aspect-video bg-muted flex items-center justify-center text-muted-foreground">
            이미지 없음
          </div>
        )}
        <div className="p-6 pb-2">
          <CardTitle className="font-headline text-xl line-clamp-1">
            {course.title}
          </CardTitle>
        </div>
      </CardHeader>
      <CardContent className="flex-grow">
        <CardDescription className="line-clamp-2">{course.description}</CardDescription>
        <p className="text-sm font-medium text-muted-foreground mt-4">
          강사: {course.instructor}
        </p>
      </CardContent>
      <CardFooter>
        <Button asChild className="w-full" variant="outline">
          <Link href={`/courses/${course.id}`}>강좌 보기</Link>
        </Button>
      </CardFooter>
    </Card>
  );
}