# 과거 수정 기록 — 현재 구현 명세 아님

이 문서는 작업 중 누적된 이전 README입니다. 삭제된 UIX9 로고, Three.js, 타이핑 효과 등 과거 구현도 포함됩니다. 현재 상태는 `HANDOFF.md`와 실제 코드를 기준으로 확인하세요.

# UIX9 AX Portfolio

Buildless HTML/CSS/JavaScript portfolio draft. `dist/` is deployable without Node or PHP.

## Wobi hosting /ax/ installation

1. Back up the existing website before uploading.
2. Create a NEW `ax` folder under the existing web document root.
3. Upload the CONTENTS of `dist/` into `ax/`. Do not overwrite the existing root index file, mobile page, assets, or server configuration.
4. Open `http://www.uix9.com/ax/`. Relative asset and page links support subfolders and subdomains.
5. For a new domain/subdomain, select a separate document root and enable HTTPS using the hosting provider's supported certificate process.

No database, API key, mail server, PHP version change, or package installation is needed. Email links use mailto. The old portfolio is linked as an archive.

## Content and assets

- Email: sh.kim@uix9.com.
- AX competition award: 대상 (user confirmed).
- Portrait: AI-generated using the supplied photo; approved pre-head-resize version.
- Source spec: AIOps전환진단Agent_화면설계서_v0.3.pptx. Selected vector slide excerpts are rendered as SVG; wrapping and geometry may differ from PowerPoint.
- AIOps hero UI and incident flow are explanatory reconstructions, labeled in the interface.
- Numerical claims are supplied resume PoC results; savings are estimates and service awards are project awards.
- Original full resumes and source PPTX are not included in public assets.
- Public launch should review source excerpts and client-identifying content. Current Sites deployment is owner-private.

## Verify

`node --check dist/app.js`

Open `dist/index.html` in a browser for local review. Google Fonts is optional; system fonts are the fallback.

## Personal portfolio revision

The main page introduces Kim Seunghyun and links to concrete project records. Corporate marketing visuals and conversion CTAs were replaced by role, process, tool and artifact explanations.

AIOps implementation confirmed by user: Figma planning/IA/service flow/policy/UI design; HTML/JS and Electron application; Python/JS data processing; direct AI API integration; Claude Code development assistance; ChatGPT Codex development verification. Workflow: interviews, business analysis, process/data design, prototype, development, verification, testing.

Actual slide images are rendered from supplied PPTX through LibreOffice PDF export, then exported as WebP. Selected source pages and policies are provided as an excerpt PDF. They are not recreated interface mockups. Current design examples and historic resume PoC results are explicitly separated.

## Visual and one-page revision

The portfolio is a single page for resume recipients. Project detail records are embedded in native dialog templates; original document images open in a second dialog. Legacy case URLs redirect to the matching dialog.

Desktop hero uses a local Three.js module and an actual metallic torus-knot mesh, pointer response and scroll-linked rotation. CSS chrome fallback remains available without WebGL. The renderer pauses outside the viewport and in background tabs, with capped pixel ratio. Mobile and reduced-motion preferences skip WebGL. Scroll effects use requestAnimationFrame and IntersectionObserver; mobile uses simpler layouts and a horizontally scrollable project gallery.

The approved portrait is retained and integrated into the About background via gradients and masks. Existing UIX9 project imagery is reused. No factual project UI was replaced with synthetic screens. Figures remain the resume PoC results, distinct from design-document examples.

## UIX9 motion-depth revision

Uses the exact UIX9 logo.svg and a web-compressed copy of the original UIX9 bg3.mp4. Hero uses a 185svh sticky scroll range and shrinks under an overlapping light section. The project scene uses a 200svh sticky range with independent foreground/background transforms. Four workflow cards enter independently and stack with native position:sticky. Side sculptures use preserve-3d transforms and independent scroll speeds. Main introduction includes an accessible typing treatment with a static screen-reader equivalent. Portrait uses its full intrinsic aspect ratio and image-level edge masking to keep the face/body intact. The decorative horizontal drift was removed. Reduced-motion preferences disable pinned timelines and reveal all content.

Verification: motion-values.mjs is checked for normalized scroll ranges, hero scale/fade, differential foreground/background travel, and card entry/compression. Native modal content and source documents remain unchanged.

## Editorial resume portfolio revision

The current single page is organized around profile/education, competency, selected work, working method, employer career, project records, tools, awards and qualifications. Education was explicitly confirmed by user as Korea University of Technology and Education, Design Engineering graduation. The chosen portrait is the EARLIER transparent cutout (exec-149af7e9...), not the newly attached portrait or its later cutout.

45 selected project records were normalized from the supplied HDC resume and recent roles. 36 selected records explicitly include PM/PL in the role. Counts are labeled as selected resume records, not lifetime totals. Historic DDP/GSSP parentheses were corrected during extraction.

The main AIOps presentation is a native, accessible interactive service-flow illustration, with small original design screens and a native IA diagram. Each step opens the actual process detail and evidence. The illustration is labeled as a portfolio visualization, distinct from the original app. Incident response is one Agent example within the wider AX scope.

The previous chrome decorations, abstract closing pitch, dark studio gradients and top section menu were removed. The existing method composition is retained with unequal depth speeds. Cards use opaque surfaces to avoid text showing through during overlap. Project records support category filtering, expansion and progressive enhancement via the View Transitions API.

Validation: file paths/HTML nesting/unique ids; 5 accessible service-flow controls; correct source page mapping; JavaScript syntax; archive interaction checks for 8 initial rows, 36 PM/PL records and all 45 records. Browser QA remains limited by the managed preview relay failure.

## KIM SEUNG HYUN identity revision

Primary brand is KIM SEUNG HYUN, with kim seung hyun and 김승현 as secondary name forms. The UIX9 logo/title were removed from the active site identity and favicon; historical source images and archive URLs remain unchanged.

Authored interface colors are grayscale. Small category markers use yellow (#FFD600) for career, green (#00C853) for education, blue (#0057FF) for work/process, and red (#FF2D20) for awards. Section fills and body text remain neutral. Body text is #444, main headings #111, and secondary labels generally #555/#666.

The approved previous cutout is unchanged. Cover layout is now a full-width typographic composition with the portrait as a background layer, large English name, background initials and lowercase/Korean aliases. A dedicated education record repeats the user-confirmed graduation with resume dates.

## Resume-first hierarchy and general AX methodology

Top summary: 사용자 경험을 바탕으로 AI를 설계·구현하고, 프로젝트와 조직을 이끄는 김승현입니다. Competencies are now three prose summaries. Order: identity, competency, education, employer career, project experience, awards/tools, AX methodology, then representative portfolio stories.

The large AIOps-specific pinned flow was removed. The general methodology is now an upright five-stage structure (business analysis; process/data design; UX/UI prototype; Agent development; verification/testing), with stage selection, keyboard navigation, handwriting annotations and contextual output/tool explanations. No tall spacer or artificial pinned scroll is used.

AIOps is an equal-level project alongside 더헬스, mPOP and Welstory+/Enterprise DX. Native method explanations do not falsely imply one particular Agent is the person's entire specialty. Original AIOps screenshots remain small in the overview and full-size only in the evidence modal.

Career has an advancing yellow timeline and sequential company reveals. Project archive rows reveal independently and keep the existing category filters. Each portfolio art panel has contained parallax and a curtain/inset transition; text stays in its own normal-flow section.

Checks: info order and absence of old pin wrappers, five method buttons, all local assets, HTML nesting/unique IDs, method detail/active-state interactions and the 36 selected PM/PL records. Browser visual QA remains unverified due managed preview routing.

## Hero profile revision

Visual-only content update: KIM / SEUNG / HYUN are three equal-size rows using the previous KIM size. Hero lowercase/Korean alias, email, former summary and typewriter were removed. The right introduction is the user's exact 18-year UX/AX-leader sentence, followed by AX / UX / PM and career, education, birth year/month and working-region fields. Footer contact and non-hero content are unchanged.

Career calculation is anchored to the user-declared 18 years 6 months in November 2026 (222 months). It increments by calendar month in Asia/Seoul. Age uses the supplied resume birthdate, November 6, 1982; only year/month and age are displayed. Values refresh on load, page show, return to visible tab and once per minute while visible. No scheduled server task is required.

The same selected previous cutout is retained. Desktop hover/focus gradually increases clarity/opacity and scales 1.035. Behind it is a low-opacity grayscale irregular point/line canvas, with reduced point count on mobile, capped pixel ratio, pause outside the viewport/background tab and a static reduced-motion mode.

Resume accent order: education red, career yellow, project records green, awards blue, tools purple. The education title's left bar was replaced by a larger lower-right circular red dot. The additional record-side education line was removed.

Checks cover Seoul month boundaries, experience year rollover and birthday age boundaries; exact hero copy/three name rows; absent hero aliases/email/typewriter; unchanged non-hero HTML and unchanged portrait; markup and asset paths.

Education background: Coverr, “Sketching A Box”, via Pexels https://www.pexels.com/video/sketching-a-box-854166/ (Free to use). Edited into three short cuts; muted native MP4 with no player controls.

Current education background: Pexels “A Man and a Woman Looking at a Robotic Arm”, https://www.pexels.com/video/a-man-and-a-woman-looking-at-a-robotic-arm-8328048/ (Free to use). Three short cuts, native muted loop; not personal project footage.
