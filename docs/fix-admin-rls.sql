-- 기존 정책은 본인만 수정 가능하므로, 관리자가 다른 유저를 수정할 수 있는 정책 추가 필요
create policy "Admins can update any profile" on public.profiles for update 
using (
  exists (
    select 1 from profiles
    where id = auth.uid() and role = 'admin'
  )
);
