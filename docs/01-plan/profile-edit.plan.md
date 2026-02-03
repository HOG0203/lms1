---
template: plan
version: 1.0
description: 개인정보 수정 기능 구현 계획
variables:
  - feature: 개인정보 수정 (Profile Edit)
  - project: LearnVerse (nextn)
  - date: 2026-02-02
  - author: Gemini Agent
---

# 개인정보 수정 기능 계획 문서 (Profile Edit Plan)

> **요약**: 사용자가 자신의 프로필 정보(이름, 비밀번호, 프로필 이미지 등)를 수정할 수 있는 기능을 구현합니다. 기존 '설정' 메뉴를 대체합니다.
>
> **프로젝트**: LearnVerse (nextn)
> **작성자**: Gemini Agent
> **날짜**: 2026-02-02
> **상태**: 초안 (Draft)

---

## 1. 개요 (Overview)

### 1.1 목적
사용자가 자신의 계정 정보를 직접 관리할 수 있는 기능을 제공하여 사용자 경험을 향상시킵니다.

### 1.2 배경
현재 '설정' 메뉴는 이름만 존재하고 기능이 없거나 준비 중입니다. 이를 실질적인 '개인정보 수정' 기능으로 구체화합니다.

---

## 2. 범위 (Scope)

### 2.1 포함 범위 (In Scope)
- [ ] **메뉴 명칭 변경**: '설정' -> '개인정보 수정'.
- [ ] **페이지 구현**: `/admin/settings` (또는 `/settings`) 페이지를 프로필 수정 폼으로 개편.
- [ ] **수정 가능한 항목**:
    - 프로필 이미지 (Avatar)
    - 이름 (Full Name)
    - 비밀번호 (Password) - 선택적 (Supabase Auth API 활용)
- [ ] **헤더 연동**: DashboardHeader 및 메인 Header의 링크 수정.

### 2.2 제외 범위 (Out of Scope)
- 이메일 변경 (이메일 인증 절차 등 복잡성으로 인해 추후 고려).
- 회원 탈퇴 (별도 기능으로 분리).

---

## 3. 요구사항 (Requirements)

### 3.1 기능 요구사항
1.  **정보 로드**: 페이지 진입 시 현재 로그인한 사용자의 정보를 불러와 폼에 채워야 함.
2.  **유효성 검사**: 이름 길이, 비밀번호 복잡도(변경 시) 등을 검증.
3.  **이미지 업로드**: `ImageUpload` 컴포넌트를 활용하여 프로필 사진 변경 가능.
4.  **저장**: 변경 사항을 Supabase Auth(`auth.users`) 및 `profiles` 테이블에 동기화.

---

## 4. 아키텍처 및 설계 (Architecture & Design)

### 4.1 UI 구조
- **경로**: `/settings` (공통 사용) 또는 `/admin/settings` & `/instructor/settings` (각각 유지).
    - *제안*: 일반 유저도 접근 가능해야 하므로 `/settings` 라우트를 신설하고, 관리자/강사 페이지에서도 이를 링크하는 것이 효율적임.
- **컴포넌트**:
    - `ProfileForm`: 재사용 가능한 프로필 수정 폼 컴포넌트.

### 4.2 데이터 흐름
1.  `useAuth` 또는 `supabase.auth.getUser()`로 데이터 조회.
2.  사용자 입력 -> `ProfileForm`.
3.  저장 클릭 -> `updateProfile` Server Action 또는 Client API 호출.
    - `supabase.auth.updateUser()`: 메타데이터(이름, 아바타), 비밀번호 수정.
    - `profiles` 테이블 업데이트: 트리거가 없다면 수동 업데이트 필요.

---

## 5. 구현 단계 (Phased Implementation)

1.  **메뉴 업데이트**: `DashboardHeader` 및 `Header`의 메뉴 텍스트 변경.
2.  **공통 페이지 생성**: `src/app/settings/page.tsx` 생성 (일반/관리자/강사 모두 사용).
3.  **폼 구현**: `ProfileForm` 컴포넌트 작성 (이미지, 이름, 비밀번호 변경).
4.  **연동**: 각 레이아웃 및 헤더에서 `/settings`로 링크 연결.

---

## 6. 검증 계획
- 이름/이미지 변경 후 새로고침 시 유지되는지 확인.
- 비밀번호 변경 후 로그아웃 -> 새 비밀번호로 로그인 성공 확인.
