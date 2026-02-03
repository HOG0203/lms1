---
template: design
version: 1.0
description: 학생 대시보드 및 수강신청 페이지 설계
variables:
  - feature: 학생 대시보드 및 수강신청
  - project: LearnVerse (nextn)
  - author: Gemini Agent
  - date: 2026-02-02
---

# 학생 대시보드 및 수강신청 설계 문서 (Design)

> **기능**: 학생 대시보드 및 수강신청
> **프로젝트**: LearnVerse (nextn)
> **작성자**: Gemini Agent
> **날짜**: 2026-02-02
> **상태**: 초안

---

## 1. 아키텍처 및 구조

### 1.1 기본 구조
학생 기능은 크게 **대시보드(개인화 홈)**와 **수강신청(전체 탐색)**으로 나뉩니다.

*   **경로**:
    *   `/` (Home): 로그인 상태에 따라 `StudentDashboard` 또는 `LandingPage` 렌더링.
    *   `/courses`: 전체 강좌 목록 (수강신청).
    *   `/courses/mine`: 수강 중인 강좌 목록 (내 강좌).
*   **컴포넌트**:
    *   `src/components/dashboard/`: 대시보드 전용 위젯들.
    *   `src/components/landing-page.tsx`: 기존 랜딩 페이지 분리.

### 1.2 디렉토리 구조
```
src/
├── app/
│   ├── page.tsx              # 분기 처리 (Dashboard vs Landing)
│   ├── courses/
│   │   ├── page.tsx          # 수강신청 (전체 강좌)
│   │   └── mine/             # 내 강좌 (기존 유지)
├── components/
│   ├── landing-page.tsx      # 기존 홈 컨텐츠
│   ├── student-dashboard.tsx # 학생 대시보드 컨테이너
│   ├── dashboard/
│   │   ├── stats-cards.tsx   # 통계 위젯
│   │   ├── recent-lesson.tsx # 이어보기 위젯
│   │   └── my-course-list.tsx# 간략한 내 강좌 리스트
│   └── header.tsx            # 메뉴 순서 변경
```

---

## 2. UI/UX 설계

### 2.1 헤더 메뉴 (`src/components/header.tsx`)
*   **순서**: `대시보드` -> `수강신청` -> `내 강좌`
*   **조건**: 로그인 상태에서만 표시.

### 2.2 메인 페이지 (`/`)
*   **비로그인**: `LandingPage` (기존 `Home` 내용) 표시.
*   **로그인**: `StudentDashboard` 표시.
    *   **상단**: 환영 메시지 ("반갑습니다, {이름}님!") + 학습 요약 카드(수강중, 완료, 평균 진도율).
    *   **중단**: "최근 학습 활동" (이어보기 버튼 포함).
    *   **하단**: "내 강좌" (최근 3개) + 전체 보기 링크.

### 2.3 수강신청 페이지 (`/courses`)
*   **제목**: "수강신청"
*   **설명**: "다양한 강좌를 탐색하고 새로운 배움을 시작하세요."
*   **목록**: 그리드 형태의 `CourseCard` 리스트.
*   **데이터**: `courses` 테이블 전체 조회.

---

## 3. 데이터 및 로직 설계

### 3.1 대시보드 데이터 (`StudentDashboard`)
*   **Stats**:
    *   `enrollments` 수 (수강 중).
    *   `enrollments` 중 모든 레슨이 완료된 수 (완료).
    *   평균 진도율 계산.
*   **Recent Lesson**:
    *   `progress` 테이블에서 `updated_at` 내림차순 정렬 -> 최신 1건.
    *   해당 레슨의 `course_id`, `lesson_id`로 바로가기 생성.

### 3.2 수강신청 데이터 (`/courses`)
*   **Query**: `supabase.from('courses').select('*')`.
*   **표시**: `CourseCard` 컴포넌트 재사용.

---

## 4. 인터페이스 정의

### 4.1 컴포넌트 Props
```typescript
interface DashboardProps {
  user: User; // Supabase User
}

interface StatsProps {
  totalCourses: number;
  completedCourses: number;
  inProgressCourses: number;
}
```

---

## 5. 구현 시나리오

1.  **리팩토링**: `src/app/page.tsx`의 내용을 `src/components/landing-page.tsx`로 이동.
2.  **헤더 수정**: 메뉴 순서 변경 (`대시보드`, `수강신청`, `내 강좌`).
3.  **수강신청 페이지**: `src/app/courses/page.tsx` 구현 (전체 강좌 조회).
4.  **대시보드 컴포넌트**: `StudentDashboard` 및 하위 위젯 구현.
5.  **메인 연동**: `src/app/page.tsx`에서 로그인 여부에 따른 조건부 렌더링 구현.

---

## 6. 검증 계획

*   **메뉴 이동**: 헤더의 각 메뉴가 의도한 페이지로 이동하는지 확인.
*   **분기 처리**: 로그아웃 시 랜딩 페이지, 로그인 시 대시보드가 뜨는지 확인.
*   **데이터 정확성**: 대시보드의 "이어보기"가 실제로 마지막에 본 레슨을 가리키는지 확인.
