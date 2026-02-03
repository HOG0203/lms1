-- 1. Progress 테이블 권한 및 정책 완전 초기화
-- 기존 정책이 꼬여있을 수 있으므로 싹 지우고 다시 만듭니다.

ALTER TABLE public.progress DISABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view own progress" ON public.progress;
DROP POLICY IF EXISTS "Users can insert own progress" ON public.progress;
DROP POLICY IF EXISTS "Users can update own progress" ON public.progress;
DROP POLICY IF EXISTS "Users can update own progress update" ON public.progress;
DROP POLICY IF EXISTS "Enable read access for all users" ON public.progress;
DROP POLICY IF EXISTS "Enable insert for authenticated users only" ON public.progress;
DROP POLICY IF EXISTS "Enable update for users based on email" ON public.progress;

-- 2. 필수 컬럼 확인 (없으면 추가)
ALTER TABLE public.progress 
ADD COLUMN IF NOT EXISTS last_watched_at integer default 0;

ALTER TABLE public.progress
ADD COLUMN IF NOT EXISTS updated_at timestamp with time zone default timezone('utc'::text, now());

-- 3. RLS 다시 활성화
ALTER TABLE public.progress ENABLE ROW LEVEL SECURITY;

-- 4. [핵심] 가장 단순하고 강력한 정책 적용
-- "내 user_id와 일치하면 무조건 조회/추가/수정 가능"

CREATE POLICY "Allow all actions for own rows" ON public.progress
FOR ALL
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

-- 5. 확인용: 모든 사용자에게 권한 부여 (디버깅용, 위험할 수 있음)
-- 만약 위 정책으로도 안 되면 아래 주석을 해제하고 실행해보세요.
-- CREATE POLICY "Debug: Allow all" ON public.progress FOR ALL USING (true) WITH CHECK (true);
