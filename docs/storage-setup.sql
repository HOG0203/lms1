-- 1. Storage 버킷 생성 ('images')
insert into storage.buckets (id, name, public)
values ('images', 'images', true)
on conflict (id) do nothing;

-- 2. RLS 정책: 누구나 이미지 보기(Select) 가능
create policy "Public Access"
on storage.objects for select
using ( bucket_id = 'images' );

-- 3. RLS 정책: 로그인한 사용자(Authenticated)는 이미지 업로드(Insert) 가능
create policy "Authenticated users can upload images"
on storage.objects for insert
with check (
  bucket_id = 'images' 
  and auth.role() = 'authenticated'
);

-- 4. RLS 정책: 업로드한 본인은 삭제/수정 가능 (선택 사항)
create policy "Users can update own images"
on storage.objects for update
using ( auth.uid() = owner );

create policy "Users can delete own images"
on storage.objects for delete
using ( auth.uid() = owner );
