---
type: guide
feature: Student Dashboard
status: Do
date: 2026-02-02
---

# 학생 대시보드 및 수강신청 구현 가이드 (Implementation Guide)

> **기능**: 학생 대시보드 및 수강신청
> **설계 문서**: `docs/02-design/student-dashboard.design.md`

---

## 1. 컴포넌트 분리 및 개발 (Component Development)

### 작업 1: `LandingPage` 분리
기존 `src/app/page.tsx`의 내용을 `src/components/landing-page.tsx`로 옮깁니다.

```typescript
// src/components/landing-page.tsx
// (기존 page.tsx 내용 복사)
```

### 작업 2: `StudentDashboard` 및 위젯 개발
`src/components/dashboard/` 폴더를 생성하고 위젯들을 개발합니다.

*   `stats-cards.tsx`: 학습 요약 통계 카드.
*   `recent-lesson.tsx`: 최근 학습한 레슨 이어보기 카드.
*   `my-course-list.tsx`: 내 강좌 목록 (최근 3개).
*   `student-dashboard.tsx`: 위젯들을 조합하는 메인 대시보드 컴포넌트.

---

## 2. 페이지 개발 (Page Development)

### 작업 3: 수강신청 페이지 (`/courses`)
`src/app/courses/page.tsx`를 생성하여 전체 강좌 목록을 보여줍니다. (기존 LandingPage의 강좌 섹션 로직 재사용)

```typescript
// src/app/courses/page.tsx
export default async function CoursesPage() {
  // fetch all courses
  // render CourseCard grid
}
```

### 작업 4: 메인 페이지 (`/`) 수정
`src/app/page.tsx`에서 로그인 여부에 따라 분기 처리합니다.

```typescript
// src/app/page.tsx
export default async function Page() {
  const session = await getSession(); // or fetch user
  if (session) return <StudentDashboard user={session.user} />;
  return <LandingPage />;
}
```

---

## 3. 헤더 업데이트 (Header Update)

### 작업 5: 메뉴 순서 변경
`src/components/header.tsx`의 `navLinks` 배열 순서를 변경합니다.
(`대시보드`, `수강신청`, `내 강좌`)

---

## 4. 데이터 페칭 로직 (Data Fetching)

### 작업 6: 대시보드 데이터 로드
`StudentDashboard`에서 필요한 데이터(통계, 최근 레슨, 내 강좌)를 가져오는 로직을 구현합니다. (Server Component 또는 Client Component + Supabase)
