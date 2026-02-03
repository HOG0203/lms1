---
template: design
version: 1.0
description: 대시보드 통계 기능 상세 설계
variables:
  - feature: 대시보드 통계 고도화
  - project: LearnVerse (nextn)
  - author: Gemini Agent
  - date: 2026-02-02
---

# 대시보드 통계 기능 설계 문서 (Design)

> **기능**: 대시보드 통계 고도화
> **프로젝트**: LearnVerse (nextn)
> **작성자**: Gemini Agent
> **날짜**: 2026-02-02
> **상태**: 초안

---

## 1. 아키텍처 및 구조

### 1.1 컴포넌트 위치
*   `src/components/dashboard/stats-cards.tsx`: 기존 컴포넌트를 고도화합니다.

### 1.2 데이터 흐름
1.  `StatsCards` 마운트 시 `useEffect` 실행.
2.  `Supabase`를 통해 다음 데이터를 병렬 조회:
    *   내 수강 목록 (`enrollments`).
    *   내 진도 목록 (`progress`).
    *   전체 강좌-레슨 구조 (`courses` -> `modules` -> `lessons`).
3.  데이터를 클라이언트에서 조합하여 통계 산출.
4.  `setStats`로 UI 업데이트.

---

## 2. 데이터 쿼리 설계

### 2.1 필요한 데이터
1.  **내 수강 강좌 ID 목록**: `enrollments` 테이블.
2.  **각 강좌별 전체 레슨 수**: `courses` 테이블 (조인을 통해 `lessons` 카운트).
3.  **내 완료 레슨 목록**: `progress` 테이블 (조건: `is_completed = true`).

### 2.2 쿼리 최적화 (단일 쿼리 시도)
Supabase의 강력한 조인 기능을 활용하면 한 번에 가져올 수 있습니다.

```typescript
const { data } = await supabase
  .from("enrollments")
  .select(`
    course_id,
    courses (
      modules (
        lessons (count)
      )
    )
  `)
  .eq("user_id", userId);
// -> 각 강좌별 전체 레슨 수 확보 가능
```

```typescript
const { data } = await supabase
  .from("progress")
  .select("lesson_id")
  .eq("user_id", userId)
  .eq("is_completed", true);
// -> 완료한 레슨 ID 목록 확보 가능
```

---

## 3. 알고리즘 설계

### 3.1 통계 계산 로직 (`calculateStats`)

```typescript
function calculateStats(enrollments: any[], progressList: any[]) {
  const completedLessonIds = new Set(progressList.map(p => p.lesson_id));
  
  let totalCourses = enrollments.length;
  let completedCourses = 0;
  let totalProgress = 0;

  enrollments.forEach(enrollment => {
    // 1. 강좌별 전체 레슨 수 계산
    // courses.modules 배열을 순회하며 lessons.count 합산
    const totalLessons = enrollment.courses.modules.reduce(
      (sum, m) => sum + m.lessons[0].count, 0
    );

    // 2. 강좌별 완료 레슨 수 계산 (불완전한 방식 - 수정 필요)
    // progress 테이블에는 course_id가 없으므로,
    // 전체 레슨 ID 목록을 가져와서 completedLessonIds에 포함되는지 확인해야 함.
    
    // [수정된 방식]
    // 쿼리 시 lessons의 ID도 가져와야 함.
    /*
    select(`
      course_id,
      courses (
        modules (
          lessons (id)
        )
      )
    `)
    */
    
    const courseLessonIds = enrollment.courses.modules.flatMap(m => m.lessons.map(l => l.id));
    const courseCompletedCount = courseLessonIds.filter(id => completedLessonIds.has(id)).length;
    
    // 3. 진도율 계산
    const rate = totalLessons > 0 ? courseCompletedCount / totalLessons : 0;
    
    if (rate === 1) completedCourses++;
    totalProgress += rate;
  });

  const averageProgress = totalCourses > 0 ? (totalProgress / totalCourses) * 100 : 0;

  return { totalCourses, completedCourses, averageProgress };
}
```

---

## 4. 인터페이스 정의

### 4.1 StatsCards State
```typescript
interface DashboardStats {
  total: number;       // 수강 중인 강좌 (Total Enrollments)
  completed: number;   // 완료한 강좌 (100% Progress)
  inProgress: number;  // 진행 중인 강좌 (Total - Completed)
  averageProgress: number; // 평균 진도율 (0~100)
}
```

---

## 5. 구현 시나리오

1.  **StatsCards 수정**: `useEffect` 내부 로직을 위 설계대로 전면 개편.
2.  **쿼리 작성**: Supabase SDK를 이용해 중첩 데이터를 가져오는 쿼리 작성.
3.  **계산 함수 구현**: 가져온 데이터를 가공하여 통계 산출.
4.  **UI 연동**: 계산된 값을 카드에 바인딩.

---

## 6. 검증 계획

*   **테스트 케이스 1**: 수강 중인 강좌가 없을 때 -> 모든 값 0 확인.
*   **테스트 케이스 2**: 강좌 A(레슨 2개) 중 1개 완료 -> 평균 진도율 50%, 완료 강좌 0 확인.
*   **테스트 케이스 3**: 강좌 A(레슨 2개) 모두 완료 -> 평균 진도율 100%, 완료 강좌 1 확인.
