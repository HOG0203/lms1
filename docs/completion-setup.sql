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

-- 기존 정책 삭제 (중복 방지)
drop policy if exists "Settings are viewable by everyone" on public.system_settings;
drop policy if exists "Admins can update settings" on public.system_settings;

create policy "Settings are viewable by everyone" on public.system_settings for select using (true);
create policy "Admins can update settings" on public.system_settings for update using (
  exists (select 1 from profiles where id = auth.uid() and role = 'admin')
);

-- 2. Progress 테이블에 퀴즈 점수 컬럼 추가
alter table public.progress 
add column if not exists quiz_score integer;
