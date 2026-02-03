-- 1. Profiles 테이블 생성
create table public.profiles (
  id uuid not null references auth.users(id) on delete cascade,
  email text not null,
  full_name text,
  avatar_url text,
  role text not null default 'user' check (role in ('user', 'admin', 'instructor')),
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  primary key (id)
);

-- RLS 활성화
alter table public.profiles enable row level security;

-- 정책 설정
create policy "Public profiles are viewable by everyone." on public.profiles for select using (true);
create policy "Users can insert their own profile." on public.profiles for insert with check (auth.uid() = id);
create policy "Users can update own profile." on public.profiles for update using (auth.uid() = id);

-- 2. 신규 가입 시 자동으로 프로필을 생성하는 함수 및 트리거
create function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email, full_name, role)
  values (new.id, new.email, new.raw_user_meta_data->>'full_name', 'user');
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- 3. 기존 사용자 마이그레이션 (이미 가입된 유저가 있다면 실행)
insert into public.profiles (id, email, full_name, role)
select id, email, raw_user_meta_data->>'full_name', 'user'
from auth.users
on conflict (id) do nothing;

-- 4. [중요] 특정 사용자를 관리자로 설정 (여기서 'YOUR_EMAIL' 부분을 본인 이메일로 바꾸거나, id를 사용하세요)
-- 방법 A: 이메일로 설정
-- update public.profiles set role = 'admin' where email = '본인@이메일.com';

-- 방법 B: 현재 로그인된 모든 사용자를 임시로 어드민으로 (개발 편의성)
update public.profiles set role = 'admin';
