-- RLS(Row Level Security) 정책 재설정
-- progress 테이블에 대해 사용자가 자신의 데이터를 생성/수정할 수 있도록 허용

ALTER TABLE public.progress ENABLE ROW LEVEL SECURITY;

-- 기존 정책 삭제 (충돌 방지)
DROP POLICY IF EXISTS "Users can view own progress" ON public.progress;
DROP POLICY IF EXISTS "Users can insert own progress" ON public.progress;
DROP POLICY IF EXISTS "Users can update own progress" ON public.progress;
DROP POLICY IF EXISTS "Users can update own progress update" ON public.progress; -- 오타 수정된 이름

-- 1. 조회 (SELECT): 내 데이터만
CREATE POLICY "Users can view own progress" ON public.progress
FOR SELECT USING (auth.uid() = user_id);

-- 2. 삽입 (INSERT): 내 데이터만 (인증된 사용자)
CREATE POLICY "Users can insert own progress" ON public.progress
FOR INSERT WITH CHECK (auth.uid() = user_id);

-- 3. 수정 (UPDATE): 내 데이터만
CREATE POLICY "Users can update own progress" ON public.progress
FOR UPDATE USING (auth.uid() = user_id);

-- 참고: upsert는 INSERT와 UPDATE 권한이 모두 필요합니다.