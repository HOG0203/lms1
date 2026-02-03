-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- 1. Courses Table
create table public.courses (
  id uuid not null default uuid_generate_v4(),
  title text not null,
  description text not null,
  instructor text not null,
  image_id text, -- placeholder image id
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  constraint courses_pkey primary key (id)
);

-- 2. Modules Table
create table public.modules (
  id uuid not null default uuid_generate_v4(),
  course_id uuid not null,
  title text not null,
  order_index integer not null default 0,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  constraint modules_pkey primary key (id),
  constraint modules_course_id_fkey foreign key (course_id) references courses(id) on delete cascade
);

-- 3. Lessons Table
create table public.lessons (
  id uuid not null default uuid_generate_v4(),
  module_id uuid not null,
  title text not null,
  type text not null check (type in ('video', 'document', 'quiz')),
  duration integer not null default 0,
  order_index integer not null default 0,
  content_url text, -- for actual video/doc url
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  constraint lessons_pkey primary key (id),
  constraint lessons_module_id_fkey foreign key (module_id) references modules(id) on delete cascade
);

-- 4. User Enrollments Table
create table public.enrollments (
  id uuid not null default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  course_id uuid not null references courses(id) on delete cascade,
  enrolled_at timestamp with time zone default timezone('utc'::text, now()) not null,
  constraint enrollments_pkey primary key (id),
  unique(user_id, course_id)
);

-- 5. User Progress Table
create table public.progress (
  id uuid not null default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  lesson_id uuid not null references lessons(id) on delete cascade,
  is_completed boolean not null default false,
  completed_at timestamp with time zone default timezone('utc'::text, now()),
  constraint progress_pkey primary key (id),
  unique(user_id, lesson_id)
);

-- RLS Policies (Row Level Security)
alter table public.courses enable row level security;
create policy "Courses are viewable by everyone" on public.courses for select using (true);

alter table public.modules enable row level security;
create policy "Modules are viewable by everyone" on public.modules for select using (true);

alter table public.lessons enable row level security;
create policy "Lessons are viewable by everyone" on public.lessons for select using (true);

alter table public.enrollments enable row level security;
create policy "Users can view own enrollments" on public.enrollments for select using (auth.uid() = user_id);
create policy "Users can enroll themselves" on public.enrollments for insert with check (auth.uid() = user_id);

alter table public.progress enable row level security;
create policy "Users can view own progress" on public.progress for select using (auth.uid() = user_id);
create policy "Users can update own progress" on public.progress for insert with check (auth.uid() = user_id);
create policy "Users can update own progress update" on public.progress for update using (auth.uid() = user_id);
