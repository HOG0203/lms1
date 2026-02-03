---
template: design
version: 1.0
description: 학습 완료 기준 설정 및 점수 기록 상세 설계
variables:
  - feature: 학습 완료 기준 설정 및 점수 기록
  - project: LearnVerse (nextn)
  - author: Gemini Agent
  - date: 2026-02-02
---

# 학습 완료 기준 설정 및 점수 기록 설계 문서 (Design)

> **기능**: 학습 완료 기준 설정 및 점수 기록
> **프로젝트**: LearnVerse (nextn)
> **작성자**: Gemini Agent
> **날짜**: 2026-02-02
> **상태**: 초안

---

## 1. 데이터베이스 설계 (Schema)

### 1.1 `system_settings` 테이블 (New)
전역 설정을 저장하는 키-값 저장소입니다.

```sql
create table public.system_settings (
  key text not null primary key,
  value text not null,
  description text,
  updated_at timestamp with time zone default timezone('utc'::text, now())
);

-- 초기 데이터
insert into public.system_settings (key, value, description) values
('video_completion_threshold', '0.95', '영상 학습 완료 기준 (0.0 ~ 1.0)'),
('quiz_passing_score', '80', '퀴즈 합격 기준 점수 (0 ~ 100)');
```

### 1.2 `progress` 테이블 수정
퀴즈 점수를 저장할 컬럼을 추가합니다.

```sql
alter table public.progress 
add column quiz_score integer; -- null이면 퀴즈 아님 or 미응시
```

---

## 2. API 및 로직 설계

### 2.1 설정값 조회 (Server Action / Client)
*   **캐싱**: 설정값은 자주 변하지 않으므로, 앱 실행 시 또는 페이지 로드 시 한 번 불러와서 사용하거나 React Query 등을 활용할 수 있습니다.
*   **함수**: `getSystemSettings()` -> `{ videoThreshold: 0.95, quizScore: 80 }` 반환.

### 2.2 영상 플레이어 (`YouTubePlayer`)
*   **Props**: `completionThreshold` (number) 추가.
*   **로직**:
    ```typescript
    if (currentTime / duration >= completionThreshold && !isCompleted) {
      onComplete();
    }
    ```

### 2.3 퀴즈 플레이어 (`QuizPlayer`)
*   **Props**: `passingScore` (number) 추가.
*   **로직**:
    ```typescript
    const score = (correctCount / totalCount) * 100;
    if (score >= passingScore) {
      onComplete(score); // 점수도 전달
    } else {
      // "아쉽게도 불합격입니다. (80점 이상 필요)" 메시지 표시
    }
    ```

---

## 3. UI/UX 설계

### 3.1 관리자 설정 페이지 (`/admin/settings`)
*   **폼 구성**:
    *   **영상 완료 기준**: 슬라이더 또는 숫자 입력 (50% ~ 100%).
    *   **퀴즈 합격 점수**: 숫자 입력 (0 ~ 100).
    *   **저장 버튼**: 변경 사항을 `system_settings` 테이블에 업데이트.

### 3.2 퀴즈 결과 화면
*   **합격 시**: "축하합니다! 합격입니다. (점수: 90점)" + [다음 레슨] 버튼.
*   **불합격 시**: "불합격입니다. (점수: 60점 / 기준: 80점)" + [다시 풀기] 버튼.

---

## 4. 구현 시나리오

1.  **DB 마이그레이션**: `system_settings` 생성 및 `progress` 컬럼 추가 SQL 실행.
2.  **유틸리티 함수**: 설정값 조회/저장 함수 구현 (`src/lib/settings.ts`).
3.  **관리자 페이지**: `/admin/settings/page.tsx` 구현.
4.  **플레이어 연동**: `CoursePage`에서 설정값을 불러와 `YouTubePlayer`와 `QuizPlayer`에 전달.
5.  **퀴즈 로직 수정**: 점수 계산 및 조건부 완료 처리 구현.

---

## 5. 검증 계획

*   **설정 변경**: 관리자 페이지에서 영상 기준을 50%로 변경 후 저장.
*   **영상 테스트**: 영상 시청 시 50% 시점에 완료 처리되는지 확인.
*   **퀴즈 테스트**:
    *   기준 점수 미만 획득 -> 완료 안 됨 확인.
    *   기준 점수 이상 획득 -> 완료 처리 및 `quiz_score` 저장 확인.
