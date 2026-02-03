---
template: design
version: 1.0
description: 개인정보 수정 기능 설계
variables:
  - feature: 개인정보 수정 (Profile Edit)
  - project: LearnVerse (nextn)
  - author: Gemini Agent
  - date: 2026-02-02
---

# 개인정보 수정 기능 설계 문서 (Profile Edit Design)

> **기능**: 개인정보 수정
> **프로젝트**: LearnVerse (nextn)
> **작성자**: Gemini Agent
> **날짜**: 2026-02-02
> **상태**: 초안

---

## 1. 아키텍처 및 구조

### 1.1 기본 구조
개인정보 수정은 모든 사용자(관리자, 강사, 학생)가 공통으로 사용하는 기능입니다. 따라서 특정 역할(Role) 폴더가 아닌 공통 `app` 경로에 배치합니다.

*   **경로**: `/settings` (신규 생성)
*   **컴포넌트**: `src/components/profile-form.tsx` (재사용 가능한 폼)

### 1.2 디렉토리 구조
```
src/
├── app/
│   ├── settings/             # 개인정보 수정 페이지 (공통)
│   │   └── page.tsx
├── components/
│   └── profile-form.tsx      # 프로필 수정 폼 컴포넌트
```

---

## 2. UI/UX 설계

### 2.1 페이지 레이아웃 (`/settings/page.tsx`)
*   **제목**: "개인정보 수정"
*   **설명**: "계정 정보를 관리하고 비밀번호를 변경할 수 있습니다."
*   **컨텐츠**: `ProfileForm` 컴포넌트를 중앙에 배치.

### 2.2 프로필 폼 (`ProfileForm`)
*   **섹션 1: 기본 정보**
    *   **프로필 이미지**: 원형 아바타 + "이미지 변경" 버튼 (기존 `ImageUpload` 활용).
    *   **이메일**: `Input (readOnly)` - 수정 불가.
    *   **이름**: `Input` - 수정 가능.
    *   **저장 버튼**: "프로필 저장" (변경 사항이 있을 때만 활성화).
*   **섹션 2: 보안 (비밀번호 변경)**
    *   **새 비밀번호**: `Input (type="password")`.
    *   **새 비밀번호 확인**: `Input (type="password")`.
    *   **변경 버튼**: "비밀번호 변경".

---

## 3. 데이터 및 로직 설계

### 3.1 데이터 조회
*   `useAuth` 훅을 통해 현재 로그인한 사용자의 `user` 객체를 가져옵니다.
*   초기값: `user.user_metadata.full_name`, `user.user_metadata.avatar_url`, `user.email`.

### 3.2 데이터 저장 (Update Logic)

#### A. 프로필 정보 업데이트
```typescript
const updateProfile = async (data: { fullName: string, avatarUrl: string }) => {
  // 1. Supabase Auth 메타데이터 업데이트
  const { error } = await supabase.auth.updateUser({
    data: { full_name: data.fullName, avatar_url: data.avatarUrl }
  });
  
  // 2. Profiles 테이블 동기화
  const { error: profileError } = await supabase
    .from('profiles')
    .update({ full_name: data.fullName, avatar_url: data.avatarUrl })
    .eq('id', user.id);
}
```

#### B. 비밀번호 변경
```typescript
const updatePassword = async (password: string) => {
  const { error } = await supabase.auth.updateUser({ password });
}
```

---

## 4. 인터페이스 정의

### 4.1 컴포넌트 Props
```typescript
interface ProfileFormProps {
  user: User; // Supabase User 객체
}
```

### 4.2 폼 스키마 (Zod)
```typescript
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
```

---

## 5. 구현 시나리오

1.  **컴포넌트 개발**: `src/components/profile-form.tsx` 구현 (탭 또는 분리된 카드 형태로 UI 구성).
2.  **페이지 개발**: `src/app/settings/page.tsx` 생성 및 `ProfileForm` 연동.
3.  **라우팅 연결**:
    *   `src/components/header.tsx` (학생용): 메뉴 링크 수정.
    *   `src/components/dashboard-header.tsx` (관리자/강사용): 메뉴 링크 수정.
    *   `src/app/admin/settings/page.tsx`: `/settings`로 리다이렉트하거나 컴포넌트 교체.

---

## 6. 검증 계획

*   **프로필 변경**: 이름/이미지 변경 후 새로고침 시 데이터 유지 확인.
*   **비밀번호 변경**: 비밀번호 변경 후 로그아웃 -> 새 비밀번호로 로그인 시도.
*   **유효성 검사**: 비밀번호 불일치 시 에러 메시지 표시 확인.
