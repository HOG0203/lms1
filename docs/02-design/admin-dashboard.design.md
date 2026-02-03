---
template: design
version: 1.0
description: 관리자 대시보드 및 권한 관리 시스템 설계
variables:
  - feature: 관리자 대시보드
  - project: LearnVerse (nextn)
  - author: Gemini Agent
  - date: 2026-02-01
---

# 관리자 대시보드 설계 문서 (Admin Dashboard Design)

> **기능**: 관리자 대시보드 및 권한 관리
> **프로젝트**: LearnVerse (nextn)
> **작성자**: Gemini Agent
> **날짜**: 2026-02-01
> **상태**: 초안

---

## 1. 데이터베이스 설계 (Supabase)

### 1.1 Profiles 테이블 (신규)
Supabase Auth(`auth.users`)와 1:1로 매핑되는 공개 프로필 테이블입니다.

```sql
create table public.profiles (
  id uuid not null references auth.users(id) on delete cascade,
  email text not null,
  full_name text,
  avatar_url text,
  role text not null default 'user' check (role in ('user', 'admin', 'instructor')),
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  primary key (id)
);

-- RLS: 누구나 프로필을 읽을 수 있음 (강사 정보 표시 등)
create policy "Public profiles are viewable by everyone." on profiles for select using (true);
-- RLS: 사용자는 자신의 프로필만 수정 가능
create policy "Users can insert their own profile." on profiles for insert with check (auth.uid() = id);
create policy "Users can update own profile." on profiles for update using (auth.uid() = id);
```

### 1.2 트리거 (Trigger)
새 사용자가 가입(`auth.users`에 insert)될 때, 자동으로 `public.profiles`에도 행이 생성되도록 트리거를 설정합니다. 이렇게 하면 별도의 회원가입 로직 수정 없이도 프로필이 생성됩니다.

---

## 2. UI/UX 설계

### 2.1 관리자 레이아웃 (`/admin/layout.tsx`)
일반 사용자와 다른 별도의 레이아웃을 사용합니다.
*   **왼쪽 사이드바**:
    *   대시보드 홈
    *   강좌 관리 (Courses)
    *   사용자 관리 (Users) - 추후 예정
    *   설정 (Settings)
    *   사이트로 돌아가기 (Exit)
*   **상단 헤더**: 관리자 프로필, 로그아웃.

### 2.2 주요 화면

#### A. 강좌 목록 (`/admin/courses/page.tsx`)
*   데이터 테이블(Shadcn UI Table) 사용.
*   컬럼: 썸네일, 제목, 강사, 생성일, 상태(공개/비공개), 액션(수정/삭제).
*   기능: 검색, 페이지네이션, "새 강좌 만들기" 버튼.

#### B. 강좌 에디터 (`/admin/courses/[id]/page.tsx`)
복잡한 정보를 다루므로 **탭(Tabs)** 구조를 사용합니다.

1.  **기본 정보 탭 (Basic Info)**:
    *   제목, 설명(Textarea), 강사명, 썸네일 URL 입력.
2.  **커리큘럼 탭 (Curriculum)**:
    *   **모듈 목록**: 아코디언 또는 리스트 형태.
    *   **모듈 추가/수정/삭제**: 모달 또는 인라인 에디터.
    *   **레슨 관리**: 모듈 내부에서 레슨 추가/순서 변경(Drag & Drop은 추후 고려, 초기에는 위/아래 버튼).
3.  **설정 탭 (Settings)**:
    *   공개/비공개 전환, 강좌 삭제.

---

## 3. 인터페이스 정의

### 3.1 컴포넌트 인터페이스

```typescript
// 강좌 폼 데이터 타입
interface CourseFormData {
  title: string;
  description: string;
  instructor: string;
  imageId?: string;
}

// 커리큘럼 에디터 Props
interface CurriculumEditorProps {
  courseId: string;
  initialModules: ModuleWithLessons[];
}
```

---

## 4. 보안 및 권한 처리

### 4.1 클라이언트 사이드 보호
`AdminGuard` 컴포넌트 또는 `layout.tsx`에서 사용자의 `role`을 체크합니다.
*   `role !== 'admin'`이면 메인 페이지로 리다이렉트 (`router.replace('/')`).

### 4.2 서버 사이드 보호 (RLS)
Supabase의 모든 `INSERT/UPDATE/DELETE` 정책을 업데이트합니다.
```sql
-- 예시: 관리자만 강좌를 생성할 수 있음
create policy "Only admins can insert courses" on courses for insert 
with check (
  exists (
    select 1 from profiles
    where profiles.id = auth.uid() and profiles.role = 'admin'
  )
);
```

---

## 5. 구현 시나리오 (Step-by-Step)

1.  **DB 설정**: `profiles` 테이블 생성 SQL 실행 + 내 계정을 'admin'으로 수동 변경.
2.  **Admin Layout**: `/admin` 경로 생성 및 사이드바 구현.
3.  **권한 가드**: `useAdmin` 훅 생성 및 적용.
4.  **강좌 관리**: 리스트 -> 생성 -> 수정 순으로 구현.

---

## 6. 검증 계획

*   **권한 테스트**: 일반 계정으로 `/admin` 접속 시도 -> 차단 확인.
*   **CRUD 테스트**: 강좌 생성 -> 모듈 추가 -> 레슨 추가 -> 메인 페이지 확인.
