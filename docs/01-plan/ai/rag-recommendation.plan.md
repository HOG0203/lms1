---
template: plan
version: 1.0
description: RAG 기반 AI 강좌 추천 시스템 구현 계획
variables:
  - feature: AI Recommended Learning Path with RAG
  - backend: Supabase (PostgreSQL)
  - ai_model: Gemini 1.5 Flash (via Genkit)
  - integration: Server Actions
---

# RAG 기반 AI 강좌 추천 시스템 기획서 (Plan Document)

> **목표**: 사용자의 학습 목표와 현재 수준을 분석하여, **DB에 존재하는 실제 강좌**만을 조합한 맞춤형 커리큘럼을 제공한다.

---

## 1. 개요 (Overview)

### 1.1 배경
- 기존 AI 추천 시스템은 일반적인 지식을 바탕으로 커리큘럼을 생성하므로, 실제 우리 플랫폼에 없는 강좌를 추천할 가능성이 있음.
- 사용자가 즉시 수강 신청할 수 있는 **실재하는 강좌** 기반의 추천이 필요함.

### 1.2 목표 기능
- **DB 연동 (Retrieval)**: 사용자가 요청 시점에 `courses` 테이블의 전체 강좌 목록을 조회.
- **RAG (Augmented Generation)**: 조회된 강좌 목록을 프롬프트 컨텍스트로 주입.
- **제약 조건 준수**: AI가 반드시 제공된 강좌 목록 내에서만 학습 경로를 구성하도록 통제.

---

## 2. 기술적 변경 사항 (Technical Specs)

### 2.1 데이터베이스 (Supabase)
- **Target Table**: `public.courses`
- **Fields to Fetch**:
  - `id`: 강좌 고유 ID (추천 결과 클릭 시 이동 링크용)
  - `title`: 강좌명
  - `description`: 강좌 설명 (AI 매칭용)
  - `instructor`: 강사명

### 2.2 Server Action (`src/app/actions.ts`)
- **함수명**: `getAIRecommendedLearningPathAction` 수정
- **로직**:
  1. `supabase-admin` 또는 `supabase` 클라이언트로 전체 강좌 Fetch.
  2. 강좌 리스트를 JSON 문자열로 변환.
  3. `availableCourses` 파라미터에 담아 Genkit Flow 호출.

### 2.3 Genkit Flow (`src/ai/flows/ai-recommended-learning-path.ts`)
- **Input Schema**: `availableCourses` (String) 필드 추가.
- **Prompt**: 
  - "다음 제공된 `availableCourses` JSON 데이터 내에서만 강좌를 선택하라."
  - "없는 강좌를 지어내지 말라."
  - 결과 출력 시 `courseId`를 포함하도록 유도 (선택 사항).

### 2.4 UI (`src/app/recommendations/page.tsx`)
- 변경 없음 (서버 액션 내부 로직 변경이므로 클라이언트는 투명함).
- 단, 결과 표시에 강좌 링크(`Link`)를 추가할 수 있도록 UI 개선 고려.

---

## 3. 프롬프트 설계 (Prompt Engineering)

```text
당신은 'LearnVerse' 플랫폼의 수강 상담 AI입니다.
사용자의 요구사항을 분석하여, 아래 제공된 [수강 가능한 강좌 목록] 중에서 가장 적절한 강좌들을 선택하여 학습 경로를 제안하십시오.

[제약 사항]
1. 반드시 아래 목록에 있는 강좌만 추천해야 합니다.
2. 목록에 없는 강좌를 상상해서 만들지 마십시오.
3. 만약 요구사항에 맞는 강좌가 하나도 없다면, 솔직하게 "관련된 강좌가 없습니다"라고 답하십시오.

[수강 가능한 강좌 목록]
{{availableCourses}}

[사용자 정보]
- 관심 분야: {{fieldOfInterest}}
- 현재 수준: {{currentKnowledgeLevel}}
- 목표: {{learningGoals}}
```

---

## 4. 실행 계획 (Action Items)
1. `src/ai/flows/ai-recommended-learning-path.ts`: Input Schema 및 Prompt 수정.
2. `src/app/actions.ts`: Supabase 강좌 목록 조회 로직 추가.
3. 테스트: 실제 DB 데이터를 기반으로 추천이 이루어지는지 검증.
