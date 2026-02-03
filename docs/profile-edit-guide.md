---
type: guide
feature: Profile Edit
status: Do
date: 2026-02-02
---

# 개인정보 수정 기능 구현 가이드 (Implementation Guide)

> **기능**: 개인정보 수정
> **설계 문서**: `docs/02-design/profile-edit.design.md`

---

## 1. 컴포넌트 개발 (Component Development)

### 작업 1: `ProfileForm` 컴포넌트 작성
`src/components/profile-form.tsx`를 생성합니다. Zod를 사용하여 유효성 검사를 수행하고, Supabase Auth API를 호출하여 정보를 업데이트합니다.

```typescript
// src/components/profile-form.tsx (스켈레톤)
"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useAuth } from "@/components/auth-provider";
import { supabase } from "@/lib/supabase";
// ... UI 컴포넌트 import

const profileSchema = z.object({
  fullName: z.string().min(2, "이름은 2자 이상이어야 합니다."),
  avatarUrl: z.string().optional(),
});

const passwordSchema = z.object({
  password: z.string().min(6, "비밀번호는 6자 이상이어야 합니다."),
  confirmPassword: z.string(),
}).refine(data => data.password === data.confirmPassword, {
  message: "비밀번호가 일치하지 않습니다.",
  path: ["confirmPassword"],
});

export function ProfileForm() {
  const { user } = useAuth();
  // ... 폼 로직 구현
}
```

---

## 2. 페이지 개발 (Page Development)

### 작업 2: `/settings/page.tsx` 생성
모든 사용자가 접근 가능한 공통 설정 페이지를 만듭니다.

```typescript
// src/app/settings/page.tsx
import { ProfileForm } from "@/components/profile-form";

export default function SettingsPage() {
  return (
    <div className="container mx-auto py-10 max-w-2xl">
      <h1 className="text-3xl font-bold mb-6 font-headline">개인정보 수정</h1>
      <div className="bg-white p-6 rounded-lg border shadow-sm">
        <ProfileForm />
      </div>
    </div>
  );
}
```

---

## 3. 라우팅 및 메뉴 업데이트 (Routing Update)

### 작업 3: 헤더 메뉴 링크 수정
기존 헤더 컴포넌트들에서 `/admin/settings` 등으로 연결된 링크를 `/settings`로 통일합니다.

*   `src/components/dashboard-header.tsx`: `<Link href="/settings">`
*   `src/components/header.tsx`: `<Link href="/settings">`

---

## 4. 레거시 정리 (Cleanup)

### 작업 4: 기존 설정 페이지 정리
`/admin/settings/page.tsx`는 이제 `/settings`로 대체되므로, 리다이렉트 처리하거나 내용을 교체합니다.

```typescript
// src/app/admin/settings/page.tsx
import { redirect } from "next/navigation";

export default function AdminSettingsPage() {
  redirect("/settings");
}
```
