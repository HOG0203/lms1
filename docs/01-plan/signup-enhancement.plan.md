---
template: plan
version: 1.0
description: 회원가입 시 휴대폰 번호 수집 및 이메일 인증 기능 도입 계획
variables:
  - feature: 회원가입 고도화 (Phone & Email Verify)
  - project: LearnVerse (nextn)
  - date: 2026-02-02
  - author: Gemini Agent
---

# 회원가입 고도화 계획 (Signup Enhancement Plan)

> **요약**: 회원가입 폼에 휴대폰 번호 입력을 추가하고, 보안 강화를 위해 이메일 인증 절차(Email Confirmation)를 적용합니다.
>
> **프로젝트**: LearnVerse (nextn)
> **작성자**: Gemini Agent
> **날짜**: 2026-02-02
> **상태**: 초안

---

## 1. 개요 (Overview)

### 1.1 배경
현재는 이메일과 비밀번호만으로 즉시 가입 및 로그인이 가능합니다. 사용자 연락처(휴대폰 번호)를 확보하고, 무분별한 가입을 막기 위해 이메일 인증을 도입하고자 합니다.

### 1.2 목표
1.  **휴대폰 번호 수집**: 가입 시 연락처 정보를 입력받아 사용자 메타데이터에 저장.
2.  **이메일 인증**: 가입 직후 로그인이 아닌, "이메일 확인" 안내 메시지를 표시하고 실제 인증 후 로그인되도록 변경.

---

## 2. 요구사항 (Requirements)

### 2.1 Supabase 설정 (사용자 수행 필요)
이 기능은 코드 변경 외에도 **Supabase 대시보드 설정**이 필수적입니다.
- **Authentication > Providers > Email**: `Confirm email` 활성화 (기본값일 수 있음).
- **Authentication > URL Configuration**: `Site URL` 및 `Redirect URL` 설정 (로컬 개발 시 `http://localhost:9002`).

### 2.2 기능 요구사항
- [ ] **UI 변경**: 회원가입 폼에 `휴대폰 번호` 입력 필드 추가.
- [ ] **데이터 저장**: 입력된 휴대폰 번호를 `user_metadata`에 저장.
- [ ] **가입 프로세스 변경**:
    - 기존: `signUp` -> 성공 시 자동 로그인/메인 이동.
    - 변경: `signUp` -> 성공 시 "인증 메일을 발송했습니다" 안내 화면 표시 -> 로그인 페이지로 이동 유도.

---

## 3. 아키텍처 및 설계 (Architecture & Design)

### 3.1 파일 수정
- `src/app/(auth)/signup/page.tsx`: 
    - Zod 스키마에 `phone` 추가.
    - 폼 UI에 Input 추가.
    - `onSubmit` 핸들러 로직 수정 (자동 리다이렉트 제거, 안내 메시지 표시).

### 3.2 데이터 구조
Supabase Auth의 `raw_user_meta_data` JSON 필드에 저장됩니다.
```json
{
  "full_name": "홍길동",
  "phone": "010-1234-5678"
}
```

---

## 4. 구현 단계 (Phased Implementation)

1.  **설계 (Design)**: 폼 UI 및 로직 상세 설계.
2.  **구현 (Do)**:
    - 회원가입 페이지 UI 수정 (휴대폰 번호 필드).
    - `signUp` 함수 호출 시 `options.data.phone` 포함.
    - 가입 성공 후 "이메일 확인" 안내 UI(Alert/Toast) 처리.
3.  **검증 (Check)**:
    - 실제 이메일 발송 여부 확인.
    - 메일 링크 클릭 시 로그인 상태가 되는지 확인.

---

## 5. 주의사항
- **로컬 테스트**: 로컬 환경(`localhost`)에서는 이메일 링크가 올바르게 리다이렉트되도록 Supabase 설정을 확인해야 합니다.
- **Inbucket**: 로컬 개발 시 실제 메일 발송 대신 Supabase 로컬 기능(Inbucket)을 확인할 수도 있습니다.

---

### 진행하시겠습니까?
이 계획에 동의하시면 **"설계 진행해줘"**라고 말씀해주세요.
