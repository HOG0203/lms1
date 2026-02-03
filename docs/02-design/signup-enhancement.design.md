---
template: design
version: 1.0
description: 회원가입 고도화 (휴대폰 번호, 이메일 인증) 상세 설계
variables:
  - feature: 회원가입 고도화
  - project: LearnVerse (nextn)
  - author: Gemini Agent
  - date: 2026-02-02
---

# 회원가입 고도화 설계 문서 (Signup Enhancement Design)

> **기능**: 회원가입 고도화
> **프로젝트**: LearnVerse (nextn)
> **작성자**: Gemini Agent
> **날짜**: 2026-02-02
> **상태**: 초안

---

## 1. UI/UX 설계

### 1.1 회원가입 페이지 (`/signup`)
*   **입력 필드 추가**:
    *   이름 (기존)
    *   이메일 (기존)
    *   비밀번호 (기존)
    *   **휴대폰 번호** (신규): `010-XXXX-XXXX` 형식의 텍스트 입력.
*   **유효성 검사 (Validation)**:
    *   휴대폰 번호 형식이 올바른지 확인 (Regex: `/^010-\d{4}-\d{4}$/`).
*   **완료 화면**:
    *   가입 성공 시 폼을 숨기고 "인증 메일을 발송했습니다. 이메일을 확인해주세요." 메시지를 표시하는 상태로 전환.
    *   "로그인 페이지로 이동" 버튼 제공.

---

## 2. 데이터 및 로직 설계

### 2.1 스키마 업데이트 (Zod)
`signupSchema`에 `phone` 필드를 추가하고 검증 규칙을 정의합니다.

```typescript
const signupSchema = z.object({
  fullName: z.string().min(2, "이름은 2자 이상이어야 합니다."),
  email: z.string().email("올바른 이메일 형식이 아닙니다."),
  password: z.string().min(6, "비밀번호는 6자 이상이어야 합니다."),
  phone: z.string().regex(/^010-\d{4}-\d{4}$/, "휴대폰 번호 형식이 올바르지 않습니다. (예: 010-1234-5678)"),
});
```

### 2.2 가입 로직 (`onSubmit`)
Supabase `signUp` 함수 호출 시 `options`에 휴대폰 번호를 포함하고, `emailRedirectTo`를 설정합니다.

```typescript
const { data, error } = await supabase.auth.signUp({
  email: values.email,
  password: values.password,
  options: {
    data: {
      full_name: values.fullName,
      phone: values.phone, // 메타데이터 저장
    },
    emailRedirectTo: `${location.origin}/auth/callback`, // 인증 후 리다이렉트 될 주소
  },
});
```

### 2.3 인증 후 처리
이메일 링크를 클릭하면 `/auth/callback` 라우트(Next.js Route Handler)가 토큰을 교환(Exchange)하고 세션을 생성한 뒤 메인 페이지로 리다이렉트합니다. (이 부분은 Next.js + Supabase 템플릿에 보통 포함되어 있음, 확인 필요)

---

## 3. 구현 시나리오

1.  **스키마 수정**: `src/app/(auth)/signup/page.tsx` 내 Zod 스키마 업데이트.
2.  **UI 수정**: `<FormField>` 추가 및 입력 마스크(옵션) 또는 안내 문구 추가.
3.  **로직 수정**: `supabase.auth.signUp` 호출부 수정 및 성공 시 UI 상태(`isSuccess`) 처리.
4.  **Route Handler 확인**: `src/app/auth/callback/route.ts`가 존재하는지 확인하고 없다면 생성.

---

## 4. 검증 계획

*   **유효성 검사**: 휴대폰 번호 형식이 틀렸을 때 에러 메시지 표시.
*   **메타데이터 저장**: 가입 후 `profiles` 테이블(트리거에 의해 복사됨) 또는 `auth.users` 메타데이터에 전화번호가 저장되었는지 확인.
    *   *참고*: `profiles` 테이블에도 `phone` 컬럼을 추가해야 완벽하게 동기화됨. (SQL 추가 필요)
*   **이메일 인증**: 가입 직후 로그인이 안 되고, 메일 링크 클릭 후 로그인이 되는지 확인.
