-- 1. Courses 테이블에 instructor_id 추가
alter table public.courses 
add column if not exists instructor_id uuid references auth.users(id) on delete set null;

-- 2. RLS 정책 업데이트 (기존 정책 삭제 후 재생성)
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
