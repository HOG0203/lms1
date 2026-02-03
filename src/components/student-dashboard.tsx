"use client";

import { StatsCards } from "./dashboard/stats-cards";
import { RecentLesson } from "./dashboard/recent-lesson";
import { MyCourseList } from "./dashboard/my-course-list";

interface StudentDashboardProps {
  user: any;
}

export function StudentDashboard({ user }: StudentDashboardProps) {
  const userName = user.user_metadata?.full_name || user.email?.split("@")[0] || "학습자";

  return (
    <div className="container mx-auto py-10 px-4 space-y-8">
      <div>
        <h1 className="text-3xl font-bold font-headline mb-2">반갑습니다, {userName}님! 👋</h1>
        <p className="text-muted-foreground">오늘도 즐거운 배움의 시간이 되시길 바랍니다.</p>
      </div>

      <StatsCards userId={user.id} />
      <RecentLesson userId={user.id} />
      <MyCourseList userId={user.id} />
    </div>
  );
}
