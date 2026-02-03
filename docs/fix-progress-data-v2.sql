-- 1. 중복 데이터 정리 (가장 최근에 업데이트된 기록만 남기고 삭제)
-- created_at 컬럼이 없으므로 updated_at 또는 id를 기준으로 정렬
DELETE FROM public.progress
WHERE id NOT IN (
  SELECT id FROM (
    SELECT DISTINCT ON (user_id, lesson_id) id
    FROM public.progress
    ORDER BY user_id, lesson_id, updated_at DESC, id DESC
  ) as keep_rows
);

-- 2. Unique 제약조건 추가 (user_id와 lesson_id 조합은 유일해야 함)
-- 기존 제약조건이 있다면 삭제 후 재생성
ALTER TABLE public.progress 
DROP CONSTRAINT IF EXISTS progress_user_id_lesson_id_key;

ALTER TABLE public.progress
ADD CONSTRAINT progress_user_id_lesson_id_key UNIQUE (user_id, lesson_id);

-- 3. last_watched_at 컬럼이 없으면 추가 (안전 장치)
ALTER TABLE public.progress 
ADD COLUMN IF NOT EXISTS last_watched_at integer default 0;
