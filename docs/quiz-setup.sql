-- 퀴즈 문제 테이블 생성
CREATE TABLE public.quiz_questions (
  id uuid NOT NULL DEFAULT uuid_generate_v4(),
  lesson_id uuid NOT NULL REFERENCES lessons(id) ON DELETE CASCADE,
  year text, -- 기출연도
  question text NOT NULL, -- 문제 내용 (LaTeX 지원)
  options jsonb NOT NULL DEFAULT '[]'::jsonb, -- 보기 목록 (JSON 배열)
  correct_answer integer NOT NULL, -- 정답 인덱스 (0, 1, 2...)
  explanation text, -- 해설 (LaTeX 지원)
  image_url text, -- 문제 이미지
  order_index integer NOT NULL DEFAULT 0,
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
  CONSTRAINT quiz_questions_pkey PRIMARY KEY (id)
);

-- RLS 설정
ALTER TABLE public.quiz_questions ENABLE ROW LEVEL SECURITY;

-- 누구나 퀴즈를 볼 수 있음 (강좌 공개 정책에 따라)
CREATE POLICY "Quiz questions are viewable by everyone" 
ON public.quiz_questions FOR SELECT USING (true);

-- 관리자만 퀴즈를 수정할 수 있음 (profiles 테이블의 role 확인 필요하지만, 일단 간단히)
CREATE POLICY "Admins can manage quiz questions" 
ON public.quiz_questions FOR ALL USING (
  EXISTS (
    SELECT 1 FROM profiles 
    WHERE id = auth.uid() AND role = 'admin'
  )
);
