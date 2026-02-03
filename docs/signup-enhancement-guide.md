---
type: guide
feature: Signup Enhancement
status: Do
date: 2026-02-02
---

# 회원가입 고도화 구현 가이드 (Implementation Guide)

> **기능**: 회원가입 고도화 (휴대폰 번호, 이메일 인증)
> **설계 문서**: `docs/02-design/signup-enhancement.design.md`

---

## 1. 컴포넌트 수정 (Component Update)

### 작업 1: `SignupPage` 로직 및 UI 수정
`src/app/(auth)/signup/page.tsx` 파일을 수정하여 다음 기능을 추가합니다.

1.  **Zod 스키마 업데이트**: `phone` 필드 추가 및 Regex 검증.
2.  **State 추가**: 가입 성공 여부를 추적하는 `isSuccess` 상태 추가.
3.  **UI 수정**:
    *   휴대폰 번호 입력 필드 (`FormField`) 추가.
    *   `isSuccess === true`일 때 인증 메일 확인 안내 화면 렌더링.
4.  **Submit 로직 수정**:
    *   `supabase.auth.signUp` 호출 시 `options` 추가.
    *   자동 리다이렉트 대신 `setIsSuccess(true)` 처리.

```typescript
// src/app/(auth)/signup/page.tsx

// ... imports

const formSchema = z.object({
  fullName: z.string().min(2, "이름은 2자 이상이어야 합니다."),
  email: z.string().email("올바른 이메일 형식이 아닙니다."),
  password: z.string().min(6, "비밀번호는 6자 이상이어야 합니다."),
  phone: z.string().regex(/^010-\d{4}-\d{4}$/, "휴대폰 번호 형식이 올바르지 않습니다. (예: 010-1234-5678)"),
});

export default function SignupPage() {
  const [isSuccess, setIsSuccess] = useState(false);
  // ... form definition

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsLoading(true);
    try {
      const { data, error } = await supabase.auth.signUp({
        email: values.email,
        password: values.password,
        options: {
          data: {
            full_name: values.fullName,
            phone: values.phone,
          },
          emailRedirectTo: `${window.location.origin}/auth/callback`,
        },
      });

      if (error) throw error;

      // 이메일 인증이 필요한 경우 data.session은 null일 수 있음
      setIsSuccess(true);
      
    } catch (error: any) {
        // error handling
    } finally {
        setIsLoading(false);
    }
  }

  if (isSuccess) {
    return (
      // 성공 화면 (이메일 확인 안내)
    );
  }

  return (
    // 기존 폼 + Phone Input
  );
}
```

### 작업 2: Route Handler 확인
이메일 인증 링크가 작동하려면 `/auth/callback` 라우트가 필요합니다.
`src/app/auth/callback/route.ts` 파일이 없다면 생성해야 합니다. (일반적으로 Supabase 템플릿에 포함됨)

```typescript
// src/app/auth/callback/route.ts (참고용)
import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs'
import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'

export async function GET(request: Request) {
  const requestUrl = new URL(request.url)
  const code = requestUrl.searchParams.get('code')

  if (code) {
    const cookieStore = cookies()
    const supabase = createRouteHandlerClient({ cookies: () => cookieStore })
    await supabase.auth.exchangeCodeForSession(code)
  }

  // URL to redirect to after sign in process completes
  return NextResponse.redirect(requestUrl.origin)
}
```
