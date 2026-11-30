# KIM SEUNG HYUN — AX Portfolio

김승현의 이력서에 첨부하는 개인 AX / DX / UX / PM 포트폴리오입니다. 최신 작업 소스와 Claude Code 인수인계 문서를 함께 보관합니다.

**Claude Code는 [CLAUDE.md](CLAUDE.md) → [docs/HANDOFF.md](docs/HANDOFF.md) 순서로 읽어주세요.**

## 실행

HTML / CSS / JavaScript로 구성된 정적 사이트입니다. 빌드나 npm 설치가 필요하지 않습니다.

```bash
python3 -m http.server 4173 --directory dist
```

브라우저에서 `http://localhost:4173`을 엽니다. ES modules와 JSON fetch를 사용하므로 `file://`로 열지 마세요.

## 주요 파일

| 파일 | 역할 |
| --- | --- |
| `dist/index.html` | 원페이지 콘텐츠, 학력·경력·전문 역량, 상세 팝업 템플릿 |
| `dist/style.css` | 메인 레이아웃·반응형·스크롤 레이어·타이포 |
| `dist/case-base.css` | 기존 상세 화면 공통 스타일·Google Fonts |
| `dist/app.js` | 원본 프로젝트·설계서 팝업, AX 방법론 |
| `dist/hero-profile.js` | 신경망 배경, 인물 마스크, 경력·나이 갱신 |
| `dist/hero-scroll.js` | 비주얼 스크롤 블러, 사진 하단 크롭 기준 |
| `dist/resume-sections.js` | 프로젝트 필터·연혁·정보 팝업, 학력 셔터·등장 모션 |
| `dist/project-records.json` | 45개 프로젝트 데이터 |
| `dist/education-film.js` | 학력 배경 영상 재생·일시정지 |
| `dist/assets/` | 기존 작업 이미지, 승인된 인물 누끼, 설계서 발췌, 영상 |

## 배포

현재 Sites 주소: https://uix9-ax-kim-portfolio.frizzyridge32.chatgpt.site

이 주소는 기존 owner-private Sites 배포입니다. GitHub push만으로 Sites가 배포되지는 않습니다. 이 저장소에는 자동 배포 workflow를 추가하지 않았습니다.

우비호스팅에서는 새 폴더 또는 별도 도메인의 문서 루트에 **`dist/`의 내용**을 업로드하면 됩니다. 기존 `uix9.com` 루트 사이트는 보존해야 합니다.

## 검증

```bash
for file in dist/*.js dist/*.mjs; do node --check "$file"; done
python3 scripts/check_static.py
```

구조·문법 검사는 브라우저 QA를 대신하지 않습니다. 특히 학력 셔터 전환, 모바일, 비디오 자동 재생은 화면에서 재확인해야 합니다.

## 미디어와 개인정보

- 원본 이력서 DOCX와 전체 화면설계 PPTX는 포함하지 않았습니다.
- 사용자가 사용을 허용한 작업 이미지·설계서 발췌와 인물 이미지는 포함되어 있습니다.
- 영상 출처와 가공 내역: [docs/ASSETS.md](docs/ASSETS.md)
- 현재 구현 기준과 보완할 사항: [docs/HANDOFF.md](docs/HANDOFF.md)
