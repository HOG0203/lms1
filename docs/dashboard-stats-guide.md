---
type: guide
feature: Dashboard Stats
status: Do
date: 2026-02-02
---

# 대시보드 통계 기능 구현 가이드 (Implementation Guide)

> **기능**: 대시보드 통계 (완료 강좌 및 평균 진도율)
> **설계 문서**: `docs/02-design/dashboard-stats.design.md`

---

## 1. 컴포넌트 수정 (Component Update)

### 작업 1: `StatsCards` 로직 구현
`src/components/dashboard/stats-cards.tsx` 파일을 수정하여 실제 데이터를 조회하고 계산하는 로직을 추가합니다.

#### 주요 로직
1.  **데이터 조회**: `enrollments` 테이블을 조회하면서 `courses` -> `modules` -> `lessons` 정보를 조인하여 가져옵니다.
    *   `select('course_id, courses(modules(lessons(id)))')`
2.  **완료 현황 조회**: `progress` 테이블에서 `is_completed: true`인 레슨 목록을 가져옵니다.
3.  **통계 계산**:
    *   각 강좌별로 `전체 레슨 수`와 `완료한 레슨 수`를 비교.
    *   진도율이 100%인 강좌를 `completed`로 카운트.
    *   모든 강좌의 진도율을 합산하여 평균 계산.

```typescript
// src/components/dashboard/stats-cards.tsx

// ... imports

export function StatsCards({ userId }: StatsCardsProps) {
  // ... state definition

  useEffect(() => {
    async function fetchStats() {
      // 1. 내 수강 강좌 및 전체 레슨 구조 조회
      const { data: enrollments } = await supabase
        .from("enrollments")
        .select(`
          course_id,
          courses (
            modules (
              lessons (id)
            )
          )
        `)
        .eq("user_id", userId);

      // 2. 내 진도 조회 (완료된 레슨만)
      const { data: progressList } = await supabase
        .from("progress")
        .select("lesson_id")
        .eq("user_id", userId)
        .eq("is_completed", true);

      if (!enrollments || !progressList) return;

      const completedLessonIds = new Set(progressList.map(p => p.lesson_id));
      
      let completedCoursesCount = 0;
      let totalProgressSum = 0;

      enrollments.forEach((enrollment: any) => {
        // 전체 레슨 ID 추출
        const allLessonIds = enrollment.courses.modules.flatMap((m: any) => 
          m.lessons.map((l: any) => l.id)
        );
        
        const totalLessons = allLessonIds.length;
        // 완료된 레슨 교집합 카운트
        const completedCount = allLessonIds.filter((id: string) => 
          completedLessonIds.has(id)
        ).length;

        const rate = totalLessons > 0 ? completedCount / totalLessons : 0;
        
        if (rate === 1) completedCoursesCount++;
        totalProgressSum += rate;
      });

      setStats({
        total: enrollments.length,
        completed: completedCoursesCount,
        inProgress: enrollments.length - completedCoursesCount,
        averageProgress: enrollments.length > 0 
          ? Math.round((totalProgressSum / enrollments.length) * 100) 
          : 0,
      });
    }
    fetchStats();
  }, [userId]);

  // ... render
}
```
