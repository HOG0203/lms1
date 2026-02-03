-- 1. Lesson Contents 버킷 생성
insert into storage.buckets (id, name, public)
values ('lesson-contents', 'lesson-contents', true)
on conflict (id) do nothing;

-- 2. RLS 정책: 누구나 콘텐츠 보기(Select) 가능
create policy "Public Access Lesson Contents"
on storage.objects for select
using ( bucket_id = 'lesson-contents' );

-- 3. RLS 정책: 로그인한 사용자(Authenticated)는 업로드 가능
create policy "Authenticated users can upload lesson contents"
on storage.objects for insert
with check (
  bucket_id = 'lesson-contents' 
  and auth.role() = 'authenticated'
);

-- 4. 업데이트/삭제 정책
create policy "Users can update own lesson contents"
on storage.objects for update
using ( bucket_id = 'lesson-contents' and auth.uid() = owner );

create policy "Users can delete own lesson contents"
on storage.objects for delete
using ( bucket_id = 'lesson-contents' and auth.uid() = owner );
