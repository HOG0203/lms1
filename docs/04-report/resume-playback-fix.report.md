---
template: report
version: 1.0
description: 영상 이어보기 및 진도 저장 기능 정상화 보고서
variables:
  - feature: 영상 이어보기 (Resume Playback)
  - project: LearnVerse (nextn)
  - date: 2026-02-02
  - author: Gemini Agent
---

# 영상 이어보기 기능 정상화 보고서 (Completion Report)

> **프로젝트**: LearnVerse (LMS)
> **기능**: 영상 이어보기 및 진도율 저장
> **작성자**: Gemini Agent
> **상태**: 완료 (Resolved)

---

## 1. 문제 해결 요약

영상 시청 기록이 저장되지 않고 이어보기가 동작하지 않던 복합적인 문제를 해결했습니다.

### 원인 및 해결
1.  **RLS(보안 정책) 차단**: 사용자가 `progress` 테이블에 데이터를 쓰거나 수정할 권한이 없었습니다.
    *   **해결**: `reset-progress-rls.sql`을 통해 사용자가 자신의 데이터를 관리할 수 있는 명확한 정책을 수립했습니다.
2.  **중복 데이터 생성**: `(user_id, lesson_id)`에 대한 Unique Constraint 부재로 데이터가 계속 쌓였습니다.
    *   **해결**: `fix-progress-final.sql`을 통해 중복 방지 제약조건을 적용했습니다.
3.  **코드 로직 오류**: `CoursePage`에서 UI 수정 중 `YouTubePlayer`에 전달하는 `onProgress` 등의 props가 누락되었습니다.
    *   **해결**: 누락된 props를 복구하고, `useCallback`을 통해 핸들러 참조를 안정화했습니다.
4.  **이어보기 시점 동기화**: `YouTubePlayer` 내부에서 초기 로드된 `initialTime`을 "이미 본 구간"으로 인식하지 못해 저장이 막히는 문제.
    *   **해결**: `useEffect`를 통해 `initialTime` 변경 시 내부 ref(`maxReachedRef`, `lastSavedTimeRef`)를 동기화했습니다.

## 2. 검증 결과

로그 분석 결과(`[Progress] Saving: 10s...`), 영상 시청 시 10초(테스트 기준) 간격 및 일시정지 시점에 데이터베이스에 정상적으로 시간이 저장되고 있음을 확인했습니다.

## 3. 최종 정리

- **디버그 코드 정리**: 문제 해결 확인 후 불필요한 `console.log` 및 저장 주기 단축(10초) 설정을 원래대로(30초) 복구했습니다.
- **기능 안정성**: 이제 영상 시청 중 이탈하더라도 마지막 시청 지점부터 이어볼 수 있습니다.

---
**보고자**: Gemini Agent
