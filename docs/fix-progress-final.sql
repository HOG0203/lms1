-- [데이터 삭제 후 실행] Progress 테이블 중복 방지 및 이어보기 설정
-- 이 SQL은 기존 데이터를 수동으로 삭제한 후, 테이블의 규칙(Constraint)을 바로잡기 위해 실행합니다.

-- 1. 중복 방지 규칙(Unique Constraint) 재설정
-- 이 설정이 있어야 upsert(있으면 업데이트, 없으면 삽입)가 정상 작동합니다.
ALTER TABLE public.progress 
DROP CONSTRAINT IF EXISTS progress_user_id_lesson_id_key;

ALTER TABLE public.progress
ADD CONSTRAINT progress_user_id_lesson_id_key UNIQUE (user_id, lesson_id);

-- 2. 이어보기 시각 저장 컬럼 추가 (이미 있으면 무시됨)
ALTER TABLE public.progress 
ADD COLUMN IF NOT EXISTS last_watched_at integer default 0;

-- 3. 업데이트 시각 저장 컬럼 추가 (이미 있으면 무시됨)
ALTER TABLE public.progress
ADD COLUMN IF NOT EXISTS updated_at timestamp with time zone default timezone('utc'::text, now());
