---
template: plan
version: 1.0
description: 대시보드 통계 기능 (완료 강좌 및 평균 진도율) 구현 계획
variables:
  - feature: 대시보드 통계 고도화
  - project: LearnVerse (nextn)
  - date: 2026-02-02
  - author: Gemini Agent
---

# 대시보드 통계 고도화 계획 (Stats Enhancement Plan)

> **요약**: 학생 대시보드에서 '완료한 강좌' 수와 '평균 진도율'을 정확하게 계산하여 표시합니다.
>
> **프로젝트**: LearnVerse (nextn)
> **작성자**: Gemini Agent
> **날짜**: 2026-02-02
> **상태**: 초안

---

## 1. 개요 (Overview)

### 1.1 목표
현재 스켈레톤으로 처리된 대시보드의 '완료한 강좌' 및 '평균 진도율' 통계를 실제 데이터 기반으로 구현합니다.

### 1.2 정의
- **완료한 강좌 (Completed Courses)**: 해당 강좌의 **모든 레슨**이 `is_completed: true` 상태인 강좌.
- **평균 진도율 (Average Progress)**: 수강 중인 모든 강좌의 진도율 평균.
    - 강좌별 진도율 = (완료한 레슨 수 / 전체 레슨 수) * 100
    - 전체 평균 = (강좌별 진도율의 합) / (수강 강좌 수)

---

## 2. 데이터 처리 로직 (Logic)

### 2.1 데이터 조회 (Query)
- `enrollments`: 내가 수강 중인 강좌 목록 (`course_id`) 조회.
- `courses` -> `modules` -> `lessons`: 각 강좌의 전체 레슨 수 조회.
- `progress`: 내가 완료한 레슨 목록 조회 (`is_completed: true`).

### 2.2 계산 알고리즘 (Algorithm)
1.  **내 강좌 목록 조회**: `enrollments`에서 `course_id` 리스트 확보.
2.  **전체 레슨 수 집계**: 각 `course_id`별 전체 레슨 수(`totalLessons`) 카운트.
3.  **완료 레슨 수 집계**: `progress` 테이블에서 각 강좌별 완료된 레슨 수(`completedLessons`) 카운트.
    - *주의*: `progress`에는 `course_id`가 없으므로 `lesson_id`를 통해 매핑하거나, 쿼리 시 조인 필요.
4.  **통계 산출**:
    - `completedCourses`: `completedLessons === totalLessons`인 강좌 수.
    - `averageProgress`: `Sum(completedLessons / totalLessons) / totalCourses`.

---

## 3. 구현 상세 (Implementation)

### 3.1 컴포넌트 수정: `src/components/dashboard/stats-cards.tsx`

```typescript
// 의사 코드 (Pseudo-code)
useEffect(() => {
  async function fetchStats() {
    // 1. 내 수강 강좌 ID 목록
    const { data: myCourses } = await supabase.from('enrollments').select('course_id').eq('user_id', userId);
    
    let completedCoursesCount = 0;
    let totalProgressSum = 0;

    for (const course of myCourses) {
       // 강좌별 전체 레슨 수
       const total = await countLessons(course.id);
       // 강좌별 완료 레슨 수
       const completed = await countCompletedLessons(course.id, userId);
       
       const progress = total > 0 ? completed / total : 0;
       totalProgressSum += progress;
       
       if (progress === 1) completedCoursesCount++;
    }

    setStats({
      total: myCourses.length,
      completed: completedCoursesCount,
      inProgress: myCourses.length - completedCoursesCount,
      averageProgress: Math.round((totalProgressSum / myCourses.length) * 100)
    });
  }
})
```

---

## 4. 성능 고려 (Performance)
- **N+1 문제**: 강좌별로 쿼리를 날리면 느려질 수 있음.
- **최적화**:
    - Supabase의 조인 기능을 활용하여 한 번에 데이터를 가져오거나,
    - `rpc` (Stored Procedure)를 사용하여 DB 레벨에서 계산.
    - *현실적 대안*: 클라이언트 사이드에서 최대한 병렬 처리(`Promise.all`) 후 계산. (데이터 양이 많지 않으므로 적합)

---

## 5. 검증 계획
- 모든 레슨을 완료한 강좌가 '완료한 강좌' 카운트에 포함되는지 확인.
- 레슨을 하나 완료할 때마다 평균 진도율이 변경되는지 확인.
