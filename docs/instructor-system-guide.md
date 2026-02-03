---
type: guide
feature: Instructor System
status: Do
date: 2026-02-02
---

# 강사 시스템 구현 가이드 (Implementation Guide)

> **기능**: 강사 시스템 및 미리보기
> **설계 문서**: `docs/02-design/instructor-system.design.md`

---

## 1. 데이터베이스 마이그레이션 (DB Migration)

가장 먼저 데이터베이스 스키마를 업데이트해야 합니다.

### 작업 1: `instructor-setup.sql` 작성 및 실행
다음 SQL을 `docs/instructor-setup.sql`에 저장하고 Supabase SQL 에디터에서 실행하세요.

```sql
-- 1. Courses 테이블에 instructor_id 추가
alter table public.courses 
add column if not exists instructor_id uuid references auth.users(id) on delete set null;

-- 2. 기존 강좌 업데이트 (임시: 현재 관리자/사용자 ID로 설정)
-- 주의: 실제 운영 환경에서는 신중하게 처리해야 합니다.
-- update public.courses set instructor_id = 'YOUR_USER_ID' where instructor_id is null;

-- 3. RLS 정책 업데이트 (기존 정책 삭제 후 재생성)
drop policy if exists "Courses are viewable by everyone" on public.courses;
drop policy if exists "Instructors can insert courses" on public.courses;
drop policy if exists "Instructors can update own courses" on public.courses;
drop policy if exists "Instructors can delete own courses" on public.courses;

-- SELECT: 누구나 볼 수 있음
create policy "Courses are viewable by everyone" on public.courses for select using (true);

-- INSERT: Instructor 권한 필요 + 본인 ID 강제
create policy "Instructors can insert courses" on public.courses for insert 
with check (
  auth.uid() = instructor_id and
  exists (select 1 from profiles where id = auth.uid() and role = 'instructor')
);

-- UPDATE: 본인 강좌 or 관리자
create policy "Instructors can update own courses" on public.courses for update 
using (
  auth.uid() = instructor_id or 
  exists (select 1 from profiles where id = auth.uid() and role = 'admin')
);

-- DELETE: 본인 강좌 or 관리자
create policy "Instructors can delete own courses" on public.courses for delete 
using (
  auth.uid() = instructor_id or 
  exists (select 1 from profiles where id = auth.uid() and role = 'admin')
);
```

---

## 2. 공통 컴포넌트 리팩토링 (Refactoring)

`/admin`에서 사용하는 컴포넌트 중 일부를 강사 페이지에서도 사용해야 합니다.

### 작업 2: Admin 컴포넌트 이동
`src/app/admin/_components` 또는 페이지 내부에 정의된 컴포넌트가 있다면 `src/components/admin` (또는 `shared`)으로 이동하여 재사용성을 높이세요.
*   `CourseForm` (강좌 생성/수정 폼)
*   `CurriculumEditor` (커리큘럼 편집기)

---

## 3. 강사 전용 훅 및 유틸리티 (Hooks & Utils)

### 작업 3: `useInstructor` 훅 생성
`src/hooks/use-instructor.ts`를 생성합니다. `useAdmin`과 유사하지만 `role === 'instructor'`를 체크합니다.

```typescript
// src/hooks/use-instructor.ts
export function useInstructor() {
  // ... useAdmin 로직 복사 및 수정 ...
  // role check: data.role === 'instructor' || data.role === 'admin' (관리자도 접근 가능하게 할지 결정)
}
```

---

## 4. 강사 페이지 구현 (Instructor Pages)

### 작업 4: 레이아웃 및 대시보드
*   `src/app/instructor/layout.tsx`: 사이드바 구현 (메뉴: 대시보드, 강좌 관리, 학생 관리).
*   `src/app/instructor/page.tsx`: 간단한 환영 메시지 또는 요약 카드.

### 작업 5: 강좌 관리 (CRUD)
*   `src/app/instructor/courses/page.tsx`: `instructor_id`로 필터링된 강좌 목록.
*   `src/app/instructor/courses/new/page.tsx`: 강좌 생성 (생성 시 `instructor_id` 자동 포함).
*   `src/app/instructor/courses/[id]/page.tsx`: 강좌 수정 및 커리큘럼 편집.

### 작업 6: 학생 관리 (Students)
*   `src/app/instructor/students/page.tsx`: Server Action(`getInstructorStudents`) 결과를 테이블로 표시.

---

## 5. 미리보기 기능 (Preview Feature)

### 작업 7: 학생 페이지 로직 수정
`src/app/courses/[id]/page.tsx` (또는 하위 컴포넌트)를 수정합니다.

```typescript
// src/components/course-sidebar.tsx 또는 page.tsx
const isInstructor = course.instructor_id === userId;
const isPreviewMode = isInstructor && !isEnrolled;

// 수강신청 버튼 대신 "미리보기 모드" 배지 표시
if (isPreviewMode) {
  return <Badge>강사 미리보기 모드</Badge>;
}
```

`src/components/quiz-player.tsx`, `video-player.tsx` 등에서 `onComplete` 이벤트 발생 시:
```typescript
if (isPreviewMode) {
  console.log("미리보기 모드: 진도율 저장 안함");
  return;
}
// 원래 저장 로직
```

---

## 6. Server Actions (Backend Logic)

### 작업 8: `src/lib/actions/instructor.ts` 작성
진도율 계산을 위한 서버 액션을 구현합니다.

```typescript
// getInstructorStudents 구현
// 1. 내 강좌 ID 목록 조회
// 2. enrollments에서 해당 강좌 수강생 조회
// 3. progress 테이블 조인하여 완료된 레슨 수 카운트
// 4. 결과 반환
```
