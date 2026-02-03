-- 1. Profiles 테이블에 phone 컬럼 추가
ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS phone text;

-- 2. 새 사용자의 phone 정보를 profiles에 복사하도록 트리거 함수 업데이트
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, role, phone)
  VALUES (
    new.id, 
    new.email, 
    new.raw_user_meta_data->>'full_name', 
    'user',
    new.raw_user_meta_data->>'phone' -- 전화번호 추가
  );
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
