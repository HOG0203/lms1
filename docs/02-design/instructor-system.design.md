---
template: design
version: 1.0
description: 강사 시스템 및 미리보기 기능 설계
variables:
  - feature: 강사 시스템 (Instructor System)
  - project: LearnVerse (nextn)
  - author: Gemini Agent
  - date: 2026-02-02
---

# 강사 시스템 설계 문서 (Instructor System Design)

> **기능**: 강사 시스템 (Instructor System)
> **프로젝트**: LearnVerse (nextn)
> **작성자**: Gemini Agent
> **날짜**: 2026-02-02
> **상태**: 초안

---

## 1. 아키텍처 개요

### 1.1 기본 구조
강사 시스템은 기존 관리자 시스템과 유사한 구조를 가지지만, **데이터 접근 범위(Scope)**와 **기능(Feature)**에서 차이가 있습니다.

*   **경로**: `/instructor` (강사 전용 대시보드)
*   **권한**: `profiles.role = 'instructor'`
*   **데이터 범위**: 본인이 생성한 강좌(`instructor_id = auth.uid()`)에 한정.

### 1.2 디렉토리 구조
```
src/
├── app/
│   ├── instructor/           # 강사 전용 라우트
│   │   ├── layout.tsx        # 강사 사이드바 (내 강좌, 학생 관리)
│   │   ├── page.tsx          # 대시보드 (요약 통계)
│   │   ├── courses/          # 강좌 관리 (CRUD)
│   │   │   ├── page.tsx      # 목록
│   │   │   ├── new/          # 생성
│   │   │   └── [id]/         # 수정 & 미리보기 버튼
│   │   └── students/         # 수강생 진도 조회 (신규)
│   └── courses/[id]/         # 학생용 페이지 (미리보기 로직 추가)
├── hooks/
│   └── use-instructor.ts     # 강사 권한 체크 훅
└── lib/
    └── actions/              # Server Actions
        └── instructor.ts     # 강사 전용 로직 (진도율 계산 등)
```

---

## 2. 데이터베이스 설계 (Supabase)

### 2.1 Courses 테이블 수정
강좌의 소유자를 명시하기 위해 `instructor_id`를 추가합니다.

```sql
alter table public.courses 
add column instructor_id uuid references auth.users(id) on delete set null;

-- 기존 강좌 처리: 현재 관리자로 설정된 사용자 ID로 업데이트 필요 (Migration Script 작성 예정)
```

### 2.2 RLS 정책 (Row Level Security) 업데이트

*   **Select**: 누구나 볼 수 있음 (기존 유지).
*   **Insert**: `instructor` 권한을 가진 사용자만 가능. 생성 시 `instructor_id`는 본인 ID로 강제.
*   **Update/Delete**: `instructor_id`가 본인인 경우 또는 `admin` 권한인 경우만 가능.

```sql
create policy "Instructors can update own courses" on courses 
for update using (
  auth.uid() = instructor_id or 
  exists (select 1 from profiles where id = auth.uid() and role = 'admin')
);
```

---

## 3. 기능 상세 설계

### 3.1 강사 대시보드 & 강좌 관리
*   **UI**: `/admin/courses`와 동일한 UI 컴포넌트(`DataTable`, `CourseForm`) 재사용.
*   **로직**:
    *   `getCourses`: `where instructor_id = user.id` 필터링 적용.
    *   `createCourse`: `instructor_id`에 현재 유저 ID 자동 주입.

### 3.2 수강생 진도율 조회 (`/instructor/students`)
*   **목표**: 내 강좌를 수강 중인 학생들의 진도율 확인.
*   **쿼리 로직**:
    1.  내 강좌 목록 조회.
    2.  각 강좌별 `enrollments` 조인.
    3.  각 학생별 `progress` 카운트 / 강좌의 전체 `lessons` 카운트 * 100.
*   **UI**: 강좌 선택 드롭다운 -> 학생 리스트 테이블 (이름, 수강일, 진도율, 마지막 학습일).

### 3.3 강좌 미리보기 (Preview Mode)
*   **진입점**: 강좌 편집 페이지 상단 "학생 뷰 미리보기" 버튼 -> `/courses/[id]`로 이동.
*   **페이지 로직 (`/courses/[id]/page.tsx`)**:
    ```typescript
    // 의사 코드
    const isInstructor = currentCourse.instructor_id === user.id;
    const isEnrolled = checkEnrollment();
    
    if (!isEnrolled && !isInstructor) {
      // 구매/수강신청 유도 UI 표시
    } else {
      // 콘텐츠 표시 (Preview Mode or Student Mode)
    }
    ```
*   **진도율 저장 방지**: `LessonPlayer` 컴포넌트에서 `isInstructor`일 경우 `saveProgress` 호출 차단.

---

## 4. 인터페이스 정의

### 4.1 Server Actions (`instructor.ts`)

```typescript
// 수강생 진도 데이터 타입
type StudentProgress = {
  studentId: string;
  studentName: string;
  courseTitle: string;
  enrolledAt: string;
  completedLessons: number;
  totalLessons: number;
  progressRate: number; // 0 ~ 100
};

// 액션: 내 강좌 수강생 통계 가져오기
function getInstructorStudents(): Promise<StudentProgress[]>;
```

---

## 5. 구현 시나리오

1.  **DB 마이그레이션**: SQL 실행 (`instructor_id` 추가, RLS 설정).
2.  **공통 컴포넌트 추출**: `/admin`에서 사용하는 컴포넌트가 `src/components/admin`에 없다면 이동/리팩토링.
3.  **강사 페이지 구현**: `/instructor` 레이아웃 및 CRUD 페이지 구현.
4.  **미리보기 로직 적용**: `/courses/[id]` 페이지 수정.
5.  **수강생 통계 구현**: Server Action 및 UI 구현.

---

## 6. 검증 계획

*   **권한 테스트**: 강사 계정으로 타 강사의 강좌 수정 시도 -> 실패 확인.
*   **미리보기 테스트**: 강사 계정으로 수강 신청 안 한 본인 강좌 접속 -> 콘텐츠 보임 & 진도율 저장 안 됨 확인.
*   **데이터 정확성**: 학생 계정으로 레슨 완료 후, 강사 대시보드에서 진도율 업데이트 확인.
