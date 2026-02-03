---
template: design
version: 1.2
description: LMS 구조 설계 문서 (Supabase & AI 업데이트됨)
variables:
  - feature: LMS 구조 체계화
  - project: LearnVerse (nextn)
  - author: Gemini Agent
  - date: 2026-02-02
---

# LMS 구조 설계 문서 (Design)

> **기능**: LMS 구조 체계화
> **프로젝트**: LearnVerse (nextn)
> **작성자**: Gemini Agent
> **상태**: **업데이트됨 (구현 일치)**
> **날짜**: 2026-02-02
> **버전**: 1.2

---

## 1. 아키텍처 개요 (Architecture Overview)

### 1.1 고수준 아키텍처

이 애플리케이션은 프론트엔드/백엔드에 Next.js를, BaaS(Backend-as-a-Service)로 Supabase를, AI 기능에 Genkit을 활용하는 **모던 풀스택 아키텍처**를 따릅니다.

*   **프론트엔드**: Next.js (App Router), React, Tailwind CSS, Shadcn UI.
*   **백엔드**: Next.js Server Actions & Supabase 통합.
*   **데이터베이스 & 인증**: Supabase (PostgreSQL + Auth).
*   **AI 엔진**: Google Genkit (`googleai/gemini-2.5-flash`).

### 1.2 디렉토리 구조

```
src/
├── app/                  # Next.js 앱 라우터
│   ├── (auth)/           # 인증 (로그인/회원가입)
│   ├── admin/            # 관리자 대시보드
│   ├── courses/          # 강좌 & 레슨 뷰어
│   │   └── [id]/         # 동적 라우트: 강좌 상세
│   ├── layout.tsx        # 루트 레이아웃
│   └── page.tsx          # 랜딩 페이지
├── ai/                   # AI 구성
│   ├── genkit.ts         # Genkit 설정 (Gemini 2.5)
│   └── dev.ts            # 개발 도구
├── components/           # 공통 컴포넌트
│   ├── ui/               # Shadcn UI 기본 요소
│   ├── admin/            # 관리자 전용 컴포넌트
│   ├── ai-tutor.tsx      # AI 채팅 인터페이스
│   ├── auth-provider.tsx # 인증 컨텍스트 제공자
│   └── ...
├── lib/                  # 유틸리티 & 비즈니스 로직
│   ├── supabase.ts       # Supabase 클라이언트 초기화
│   ├── ai-actions.ts     # AI 기능을 위한 서버 액션
│   ├── types.ts          # 도메인 & DB 타입
│   └── utils.ts          # UI 헬퍼
└── hooks/                # 커스텀 훅
    ├── use-admin.ts      # 관리자 로직
    └── use-toast.ts      # 토스트 알림 로직
```

---

## 2. 데이터 설계 (Supabase)

### 2.1 엔티티 모델 (`src/lib/types.ts`)

#### Course (`courses` 테이블)
| 필드 | 타입 | 설명 |
|------|------|------|
| id | string | UUID |
| title | string | 강좌명 |
| description | string | 상세 설명 |
| instructor | string | 강사명 |
| image_id | string | 이미지 DB 참조 |
| created_at | timestamp | 생성 시간 |

#### Module (`modules` 테이블)
| 필드 | 타입 | 설명 |
|------|------|------|
| id | string | UUID |
| course_id | string | 강좌 FK (Foreign Key) |
| title | string | 모듈명 |
| order_index | number | 정렬 순서 |

#### Lesson (`lessons` 테이블)
| 필드 | 타입 | 설명 |
|------|------|------|
| id | string | UUID |
| module_id | string | 모듈 FK |
| title | string | 레슨명 |
| type | enum | 'video', 'document', 'quiz' |
| content_url | string | 외부 리소스 링크 |
| duration | number | 분 단위 시간 |

---

## 3. 기능 설계 (Feature Design)

### 3.1 AI 기능 (`src/lib/ai-actions.ts`)

**Google Genkit** (`googleai/gemini-2.5-flash`) 기반으로 구동됩니다.

1.  **레슨 요약 (Lesson Summary)**:
    *   **입력**: 강좌 제목, 레슨 제목, 콘텐츠 URL, 유형.
    *   **로직**: 비디오/문서의 내용을 3줄로 요약 생성.
    *   **사용**: 레슨 상세 페이지에 표시.

2.  **AI 튜터 (AI Tutor)**:
    *   **입력**: 사용자 질문 + 컨텍스트 (강좌/레슨 정보).
    *   **로직**: 학생의 질문에 대해 한국어로 맥락에 맞는 답변 제공.
    *   **인터페이스**: `ai-tutor.tsx` 플로팅 채팅 컴포넌트.

### 3.2 인증 (Authentication)

*   **제공자**: Supabase Auth.
*   **흐름**:
    *   `auth-provider.tsx`가 앱을 감싸 세션 상태를 제공.
    *   보호된 라우트(관리자, 내 강좌) 접근 시 세션 유효성 확인.

### 3.3 관리자 대시보드 (Admin Dashboard)

*   **경로**: `/admin`
*   **기능**:
    *   강좌 관리 (CRUD).
    *   사용자 관리 (기본).
    *   로직 처리를 위해 `use-admin.ts` 훅 사용.

---

## 4. UI/UX 설계

### 4.1 디자인 시스템

*   **테마**: 딥 블루 (`#3F51B5`) 기본, 틸 (`#009688`) 강조.
*   **타이포그래피**: `Inter` 폰트 패밀리.
*   **컴포넌트**: Radix UI 기반 (Shadcn UI 활용).

### 4.2 주요 상호작용

*   **수강 신청**: Supabase의 User-Course 관계 업데이트.
*   **레슨 완료**: `isCompleted` 상태를 실시간 추적.
*   **AI 채팅**: 실시간 스트리밍 응답 (Server Action).

---

## 5. 보안 및 성능 (Security & Performance)

### 5.1 보안
*   **RLS (Row Level Security)**: Supabase 테이블에 RLS 활성화 필요 (사용자는 수강한 강좌만 읽기 가능, 관리자는 전체 수정 가능).
*   **환경 변수**: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `GOOGLE_GENAI_API_KEY`.

### 5.2 성능
*   **서버 컴포넌트**: 데이터 페칭에 사용 (`page.tsx`, `courses/page.tsx`).
*   **재검증 (Revalidation)**: 실시간 업데이트를 위해 `revalidate = 0` 설정 (추후 최적화 가능).

---

## 6. 검증 계획 (Verification Plan)

1.  **환경 변수 확인**: `.env.local`에 Supabase 및 Genkit 키 확인.
2.  **인증 흐름**: 회원가입 -> 로그인 -> 보호된 라우트 접근 테스트.
3.  **AI 테스트**: AI 튜터에게 질문하고 응답 확인.
4.  **DB 확인**: 관리자 페이지에서 강좌 생성 후 랜딩 페이지 노출 확인.
