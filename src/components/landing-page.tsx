"use client";

import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { CourseCard } from '@/components/course-card';
import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';

export function LandingPage() {
  const [courses, setCourses] = useState<any[]>([]);

  useEffect(() => {
    async function fetchCourses() {
        const { data, error } = await supabase
            .from('courses')
            .select('*')
            .order('created_at', { ascending: true })
            .limit(3); // 랜딩 페이지에는 일부만 노출

        if (!error && data) {
            setCourses(data.map(course => ({
                ...course,
                imageId: course.image_id
            })));
        }
    }
    fetchCourses();
  }, []);

  return (
    <div className="flex flex-col">
      <section className="relative py-20 md:py-32 overflow-hidden">
        {/* Background Gradient Blob */}
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-primary/20 via-background to-background opacity-40" />
        
        <div className="container mx-auto px-4 text-center">
          <div className="inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 border-primary/20 bg-primary/10 text-primary hover:bg-primary/20 mb-6">
            Dream-Tool
          </div>
          <h1 className="text-4xl font-bold tracking-tight text-foreground md:text-7xl font-headline mb-6">
            <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent px-2">
              꿈툴
            </span>
            과 함께<br className="hidden md:block" /> 당신의 잠재력을 발휘하세요
          </h1>
          <p className="mt-4 text-lg text-muted-foreground md:text-xl max-w-2xl mx-auto">
            당신의 꿈이 현실로 꿈툴대는 공간.<br/>
            전문가가 진행하는 강좌로 지식의 세계를 탐험해 보세요.
          </p>
          <div className="mt-8 flex justify-center gap-4">
             <Button asChild size="lg" className="bg-gradient-to-r from-primary to-accent text-primary-foreground hover:opacity-90 transition-opacity border-0">
              <Link href="/courses">
                강좌 둘러보기 <ArrowRight className="ml-2 h-5 w-5" />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      <section id="courses" className="py-16 md:py-24 bg-muted/30">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-12 font-headline">
            추천 강좌
          </h2>
          <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
            {courses.length > 0 ? (
              courses.map((course) => (
                <CourseCard key={course.id} course={course} />
              ))
            ) : (
              <p className="col-span-full text-center text-muted-foreground">강좌를 불러오는 중이거나 강좌가 없습니다.</p>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
