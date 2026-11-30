# Claude Code 시작 지침

이 프로젝트는 **김승현 개인의 채용용 포트폴리오**이며, 회사 홍보 사이트가 아닙니다.

1. `docs/HANDOFF.md`를 먼저 읽어 컨셉·확정 요구·구현 상태·남은 문제를 확인하세요.
2. 정적 소스는 `dist/`이며 별도 빌드가 없습니다. `python3 -m http.server 4173 --directory dist`로 실행하세요.
3. 본인의 기획·설계·개발·PM·조직 운영 능력을 보여주는 이력서 기반 웹 경험입니다. 실제 프로젝트 산출물과 역할을 중심으로 유지하세요.
4. 사용자 지시 없는 전면 리디자인·프레임워크 이전·기존 UIX9 로고 복원·타이핑 효과 추가는 하지 마세요. 최신 브랜딩은 KIM SEUNG HYUN입니다.
5. 사진은 `dist/assets/profile-cutout.webp`를 사용하세요. 현재 승인된 이미지이며 얼굴을 다시 생성하거나 임의의 새 인물로 교체하지 마세요.
6. 설명은 과거형, 프로젝트명·직책·수상은 대표 예시로 분리합니다. 사용자가 요청하지 않은 강제 줄바꿈을 추가하지 마세요.
7. 프로젝트 날짜와 경력 사실을 추측하지 마세요. `project-records.json`의 `null` 시작월은 미확인 상태입니다.
8. CSS가 누적 override로 구성되어 있습니다. 실제 적용 우선순위를 확인한 뒤 수정하세요. 검증 없이 셀렉터를 삭제·통합하면 레이아웃이 바뀔 수 있습니다.
9. 스크롤·블러·고정 레이어와 영상은 반드시 실제 브라우저에서 확인하세요. 검증하지 않은 화면을 검증 완료라고 보고하지 마세요.
10. 데스크톱에서 셔터 전환을 유지하되 모바일·reduced-motion에서는 읽기 쉬운 일반 흐름을 우선합니다.
11. 기존 `uix9.com` 홈페이지를 덮어쓰지 마세요. 새 폴더·도메인·이 저장소에서만 작업합니다.
12. 미리보기 배포는 Claude Artifact 하나로 관리합니다: https://claude.ai/artifact/TYK6kCREsc2vQWRnbaB96c (기본 비공개). GitHub push와 Artifact 갱신은 별개이며, 화면 수정을 검증한 뒤 `dist/index.html`을 이 URL로 다시 publish하세요(`root`=`dist`, `dist/` 전체 파일을 `files`로 전송). 새 URL을 만들지 마세요. 이전 ChatGPT Sites 배포와 `.openai/` 설정은 폐기했습니다. 배포 토큰·개인 문서·인증 정보는 커밋하지 마세요.

## 문서 갱신 규칙

- `docs/HANDOFF.md`·`README.md`는 작업할 때마다 갱신하지 않습니다.
- 하루의 첫 작업 시작 시 HANDOFF의 "최종 갱신" 날짜와 `git log`를 비교해, 반영되지 않은 커밋이 있으면 그때 한 번에 반영합니다.
- 사용자가 하루 작업 종료를 알리면 그날의 미반영 변경을 반영합니다.
- 예외: 배포 주소·배포 방법처럼 다음 세션이 즉시 알아야 하는 규칙 변경은 이 파일(`CLAUDE.md`)에 바로 반영합니다.

## 빠른 검증

```bash
for file in dist/*.js dist/*.mjs; do node --check "$file"; done
python3 scripts/check_static.py
```

미사용 JS·이미지·영상은 2026-11-30에 정리했습니다(git 이력으로 복원 가능). `aiops.html`·`incident.html`은 예전 링크용 이동 페이지라 유지합니다. `style.css`에는 삭제된 파일과 관련된 이전 셀렉터(예: `.education-cad`)가 남아 있으며, 8항에 따라 화면 검증 후 정리합니다. `docs/CHANGE_HISTORY_LEGACY.md`는 과거 기록이며 현재 사양이 아닙니다.
