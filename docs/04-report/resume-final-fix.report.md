---
template: report
version: 1.1
description: 영상 이어보기 로직 최종 수정 보고서
variables:
  - feature: 영상 이어보기
  - project: LearnVerse (nextn)
  - date: 2026-02-02
  - author: Gemini Agent
---

# 영상 이어보기 로직 최종 수정 보고서

> **상태**: 최종 완료
> **이슈**: DB에는 최신 기록(29초)이 저장되나, 화면에는 이전 기록(15초)이 표시됨.

---

## 1. 원인 분석
1.  **중복 데이터 로드 순서**: `fetchData`에서 `progress` 테이블을 조회할 때 정렬 기준이 명시되지 않아, 중복 데이터가 남아있을 경우(과거에 생성된 것) 오래된 데이터가 최신 데이터를 덮어썼을 가능성이 있음.
2.  **프론트엔드 상태 동기화 누락**: `handleProgress` 함수가 성공적으로 DB를 업데이트하더라도, 클라이언트의 `lastWatchedMap` 상태를 갱신하지 않아 UI가 즉시 반영되지 않음.
3.  **이어보기 체크 반복**: `checkResume` 함수가 프롬프트를 띄운 후에도 `handledRef`를 true로 설정하지 않아, 리렌더링 시마다 로직이 재실행되는 비효율 발생.

## 2. 해결 방법
1.  **쿼리 정렬 추가**: `updated_at` 기준 오름차순 정렬(`ascending: true`)을 적용하여, 중복 데이터가 있더라도 가장 최신 데이터가 마지막에 로드되도록 보장함.
2.  **상태 즉시 갱신**: 저장 성공 시 `setLastWatchedMap`을 호출하여 로컬 상태를 동기화함.
3.  **로직 최적화**: 프롬프트를 띄우는 즉시 `handledRef.current = true`를 설정하여 중복 실행 방지.
4.  **로그 정리**: 디버깅용 콘솔 로그 제거.

---
**보고자**: Gemini Agent
