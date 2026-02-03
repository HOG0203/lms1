---
type: guide
feature: Completion Criteria
status: Do
date: 2026-02-02
---

# 학습 완료 기준 및 점수 기록 구현 가이드 (Implementation Guide)

> **기능**: 학습 완료 기준 설정 및 점수 기록
> **설계 문서**: `docs/02-design/completion-criteria.design.md`

---

## 1. 데이터베이스 마이그레이션 (DB Migration)

### 작업 1: `completion-setup.sql` 작성 및 실행
다음 SQL을 `docs/completion-setup.sql`에 저장하고 Supabase SQL 에디터에서 실행하세요.

```sql
-- 1. 시스템 설정 테이블 생성
create table if not exists public.system_settings (
  key text not null primary key,
  value text not null,
  description text,
  updated_at timestamp with time zone default timezone('utc'::text, now())
);

-- 초기 데이터 삽입 (기존 데이터가 없을 경우에만)
insert into public.system_settings (key, value, description) 
values 
  ('video_completion_threshold', '0.95', '영상 학습 완료 기준 (0.0 ~ 1.0)'),
  ('quiz_passing_score', '80', '퀴즈 합격 기준 점수 (0 ~ 100)')
on conflict (key) do nothing;

-- RLS 설정 (누구나 읽기 가능, 관리자만 수정 가능)
alter table public.system_settings enable row level security;
create policy "Settings are viewable by everyone" on public.system_settings for select using (true);
create policy "Admins can update settings" on public.system_settings for update using (
  exists (select 1 from profiles where id = auth.uid() and role = 'admin')
);

-- 2. Progress 테이블에 퀴즈 점수 컬럼 추가
alter table public.progress 
add column if not exists quiz_score integer;
```

---

## 2. 유틸리티 및 API (Utils & API)

### 작업 2: `src/lib/settings.ts` 생성
시스템 설정을 조회하고 업데이트하는 헬퍼 함수를 작성합니다.

```typescript
import { supabase } from "@/lib/supabase";

export interface SystemSettings {
  videoThreshold: number;
  quizPassingScore: number;
}

export async function getSystemSettings(): Promise<SystemSettings> {
  const { data } = await supabase.from("system_settings").select("*");
  
  const settings: SystemSettings = {
    videoThreshold: 0.95,
    quizPassingScore: 80,
  };

  data?.forEach((item) => {
    if (item.key === "video_completion_threshold") settings.videoThreshold = parseFloat(item.value);
    if (item.key === "quiz_passing_score") settings.quizPassingScore = parseInt(item.value, 10);
  });

  return settings;
}
```

---

## 3. 관리자 설정 페이지 (Admin Page)

### 작업 3: `/admin/settings/page.tsx` 수정 (또는 생성)
기존의 "준비 중" 메시지 대신 실제 설정 폼을 구현합니다.

*   `video_completion_threshold` 입력 (0.1 ~ 1.0)
*   `quiz_passing_score` 입력 (0 ~ 100)
*   저장 버튼 클릭 시 `system_settings` 테이블 업데이트.

---

## 4. 플레이어 로직 수정 (Player Logic)

### 작업 4: `CoursePage` (`src/app/courses/[id]/page.tsx`)
페이지 로드 시 `getSystemSettings`를 호출하여 설정값을 가져온 뒤, `YouTubePlayer`와 `QuizPlayer`에 props로 전달합니다.

### 작업 5: `YouTubePlayer` 수정
`completionThreshold` prop을 받아 자동 완료 조건에 사용합니다.
```typescript
if (progressRate >= completionThreshold) { ... }
```

### 작업 6: `QuizPlayer` 수정
`passingScore` prop을 받아 점수 비교 및 DB 저장 로직을 추가합니다.
```typescript
// 퀴즈 완료 시
const score = ...;
if (score >= passingScore) {
  onComplete(score); // score 전달
}
```
*주의*: `CoursePage`의 `handleLessonComplete`도 `score`를 받아 `quiz_score` 컬럼에 저장하도록 수정해야 합니다.
