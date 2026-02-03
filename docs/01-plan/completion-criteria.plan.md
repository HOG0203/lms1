---
template: plan
version: 1.0
description: 학습 완료 기준(영상/퀴즈) 설정 및 퀴즈 점수 기록 기능 계획
variables:
  - feature: 학습 완료 기준 설정 및 점수 기록
  - project: LearnVerse (nextn)
  - date: 2026-02-02
  - author: Gemini Agent
---

# 학습 완료 기준 설정 및 점수 기록 계획 (Completion Criteria & Score Plan)

> **요약**: 영상 시청 및 퀴즈 학습의 완료 기준(Threshold)을 관리자가 설정할 수 있도록 시스템화하고, 퀴즈 수행 결과를 데이터베이스에 기록합니다.
>
> **프로젝트**: LearnVerse (nextn)
> **작성자**: Gemini Agent
> **날짜**: 2026-02-02
> **상태**: 초안

---

## 1. 개요 (Overview)

### 1.1 배경
현재 학습 완료 처리가 하드코딩된 값(영상 95%, 퀴즈 완료 시)으로 고정되어 있어 유연성이 부족합니다. 또한 퀴즈의 경우 점수가 기록되지 않아 성취도를 파악하기 어렵습니다.

### 1.2 목표
1.  **설정 관리**: 관리자가 영상 시청 완료율(%)과 퀴즈 합격 점수(점) 기준을 변경할 수 있어야 합니다.
2.  **점수 기록**: 퀴즈 풀이 결과(점수)를 `progress` 테이블에 저장해야 합니다.
3.  **조건부 완료**: 설정된 기준을 만족했을 때만 학습 완료(`is_completed: true`) 처리합니다.

---

## 2. 범위 (Scope)

### 2.1 포함 범위 (In Scope)
- [ ] **DB 스키마 변경**:
    - `system_settings` 테이블 신설 (전역 설정 관리).
    - `progress` 테이블에 `quiz_score` 컬럼 추가.
- [ ] **관리자 기능**:
    - `/admin/settings` 페이지에서 학습 완료 기준(영상 %, 퀴즈 점수) 수정 기능 구현.
- [ ] **플레이어 로직 개선**:
    - **영상**: 설정된 퍼센트(예: 95%) 도달 시 완료 처리.
    - **퀴즈**: 문제 풀이 후 점수 계산 -> 설정된 점수(예: 80점) 이상일 때만 완료 처리 및 점수 저장.

### 2.2 제외 범위 (Out of Scope)
- 강좌별 개별 설정 (이번 단계에서는 전역 설정만 다룸).

---

## 3. 요구사항 (Requirements)

### 3.1 시스템 설정 (System Settings)
- `video_completion_threshold`: 영상 완료 기준 (기본값 0.95).
- `quiz_passing_score`: 퀴즈 합격 기준 점수 (100점 만점 기준, 기본값 80).

### 3.2 퀴즈 로직
- 맞은 개수 / 전체 문제 수 * 100 으로 점수 환산.
- `progress` 테이블에 `quiz_score` 업데이트.
- 점수가 기준 미달일 경우 "재도전" 유도 (완료 처리 안 함).

---

## 4. 아키텍처 및 설계 (Architecture & Design)

### 4.1 데이터 모델링
- **`system_settings` 테이블**:
    - `key` (text, PK): 설정 키 (예: 'video_threshold').
    - `value` (text): 설정 값.
    - `description` (text): 설명.
- **`progress` 테이블**:
    - `quiz_score` (int, nullable): 퀴즈 점수 (0~100).

### 4.2 UI 구조
- `/admin/settings/page.tsx`:
    - 폼을 통해 설정값 조회 및 수정 (Server Action 활용).
- `CoursePage` (`src/app/courses/[id]/page.tsx`):
    - 페이지 로드 시 설정값을 가져와서 Player 컴포넌트에 Prop으로 전달.

---

## 5. 구현 단계 (Phased Implementation)

1.  **DB 마이그레이션**: 테이블 생성 및 컬럼 추가 SQL 실행.
2.  **관리자 설정 페이지**: 설정값 읽기/쓰기 기능 구현.
3.  **퀴즈 플레이어 개선**: 점수 계산, DB 저장, 합격 통과 로직 구현.
4.  **영상 플레이어 개선**: 동적 임계값 적용.

---

## 6. 검증 계획
- 관리자 페이지에서 기준을 50%로 낮추고 영상 시청 시 50%에서 완료되는지 확인.
- 퀴즈를 틀려서 80점 미만일 때 완료 처리가 안 되는지 확인.
- 퀴즈를 다 맞춰서 100점일 때 완료 처리 및 DB에 100점이 저장되는지 확인.
