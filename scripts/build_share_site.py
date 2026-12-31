"""공유용 페이지(profile.uix9.com)를 만듭니다: 상세 사이트(dist/)를 그대로 가져오고, 아래 HIDE·LOCK에 적은 민감한 세부 정보만 가립니다.
사용: python3 scripts/build_share_site.py → node scripts/build_share_pdf.js. summary/public/의 html·css·js는 직접 고치지 않습니다.
dist/의 문구가 바뀌어 가릴 문구를 찾지 못하면 멈춥니다(가리지 못한 채 배포되는 일 방지)."""
import hashlib, re, shutil, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from PIL import Image, ImageFilter, ImageOps
R = Path(__file__).resolve().parent.parent; D = R/'dist'; P = R/'summary/public'
JS = ('motion.js','hero-profile.js','profile-dates.js','hero-intro.js','hero-scroll.js','resume-sections.js','scene-scroll.js','method-cycle.js','hero-grid.js','closing-grid.js','seq-reveal.js','project-dialog.js','project-details.js','fit-type.js','education-film.js','m.js','resume.js')
CSS = ('case-base.css','style.css','m.css','resume.css')
T = {f: (D/f).read_text() for f in ('index.html','m.html','resume.html',*JS,*CSS)}

# 가리는 문구: 파일 → [(원래 문구, 바꿀 문구)]. 각 문구는 그 파일에 한 번만 있어야 합니다.
HIDE = {
 'index.html': [
  ('<br>AI Agent 2개 론칭·운영 및 5개 론칭 전 PoC 진행', '<br>업무 자동화 AI Agent 7종 설계 및 구축'),
  ('SK텔레콤 · 2종 운영(공식 AX 영업 Tool), 5종 PoC 진행', 'SK텔레콤 · 사내 업무 자동화'),
  ('<b>삼성전자 운영 프로젝트 인원</b><strong>43<span>명</span></strong><small>삼성전자 MX 및 S-Cloud 시스템 운영 총괄 PM</small>', '<b>대기업 프로젝트 수행</b><strong>40<span>여개</span></strong><small>30여개 관리 · 삼성전자 MX 및 S-Cloud 시스템 운영 총괄 PM</small>'),
  ('<dt>분석 규모</dt><dd>운영 Task 2,551건 · 참고 문서 111개</dd>', '<dt>분석 대상</dt><dd>운영 업무 · 참고 문서</dd>'),
  ('<strong>88.2<span>%</span></strong><div><b>그룹핑 평가</b><span>18.5%에서 개선 (PoC)</span></div>', '<strong>대상</strong><div><b>SK텔레콤 사내 AX 경진대회</b><span>2026.08 시상</span></div>'),
  ('주요 성과: 업무 분류체계 1,595종 → 237종 정규화 (PoC), 자동 테스트 2,783건 통과', '주요 성과: 업무 분류체계 정규화, 자동 테스트 기반 검증'),
  ('<span>업무 분류체계 1,595종 → 237종 정규화 (PoC)</span>', '<span>업무 분류체계 정규화</span>'),
  ('<strong>자동 테스트 2,783건 통과</strong>', '<strong>자동 테스트 기반 검증</strong>'),
  ('<strong>81<span>건</span></strong><div><b>통합 테스트</b><span>2026.08 PoC · 채점 완료 78건</span></div>', '<strong>4<span>개</span></strong><div><b>전문 Agent 병렬 분석</b><span>통합 분석 · Server · DB · Application</span></div>'),
  ('<p>원인·조치 분석은 LLM, 심각도 판정은 정책 코드가 맡도록 분리하고 채점 기준 설계</p>', '<p>원인 분석, 조치 방안 추천, 결과 검증을 나눠 맡는 Multi-Agent 구조 설계</p>'),
  ('협력사용 개발 가이드와 데이터 연동 규격 작성, 전문 Agent 연동과 통합 테스트 총괄', '전문 Agent 연동과 통합 테스트 총괄'),
  ('<strong>43<span>명</span></strong><div><b>운영 프로젝트 규모</b><span>PM으로 운영 총괄</span></div>', '<strong>PM</strong><div><b>운영 프로젝트 총괄</b><span>일정 · 인력 · 이슈 · 품질</span></div>'),
  ('일일점검·주간보고·장애대응·보안패치 등 운영 업무의 현행 프로세스와 불편 요인 분석', '운영 업무의 현행 프로세스 분석과 개선 과제 도출'),
  ('현지 개발팀 26명과 협업해 인건비 50% 감축', '현지 개발팀 26명과 협업'),
  ('<strong>80<span>M/M</span></strong><div><b>구축 프로젝트 총괄</b><span>투입 인원 16명</span></div>', '<strong>6<span>억원</span></strong><div><b>추가 투자 승인</b><span>AI 기능 확장안 임원 보고</span></div>'),
  ('<dt>참가 규모</dt><dd>173건 · 우수작 20건 선정</dd>', '<dt>핵심 기능</dt><dd>데이터 정형화 · 전환 진단</dd>'),
  ('<strong>97<span>점</span></strong><div><b>심사위원 평가 점수</b><span>전체 평균 82점</span></div>', '<strong>대상</strong><div><b>SK텔레콤 사내 AX 경진대회</b><span>2026년 2분기 대회</span></div>'),
  ('운영 Task 2,551건, 참고 문서 111개 기반 분석 데이터셋 정리', '운영 업무와 참고 문서 기반 분석 데이터셋 정리'),
  ('<div><dt>추가 학위 (2026.08)</dt><dd>시각디자인학 미술학사(BFA) · 학점은행제</dd></div>', ''),
 ],
 'm.html': [
  ('AI Agent 2개 론칭·운영, 5개 PoC 진행', '업무 자동화 AI Agent 7종 설계 및 구축'),
  ('SK텔레콤 · 2종 운영(공식 AX 영업 Tool), 5종 PoC 진행', 'SK텔레콤 · 사내 업무 자동화'),
  ('<b>삼성전자 운영 프로젝트 인원</b><strong><span data-n="43">43</span><i>명</i></strong><small>삼성전자 MX 및 S-Cloud 시스템 운영 총괄 PM</small>', '<b>대기업 프로젝트 수행</b><strong><span data-n="40">40</span><i>여개</i></strong><small>30여개 관리 · 삼성전자 MX 및 S-Cloud 시스템 운영 총괄 PM</small>'),
  ('<small>주요 성과</small>업무 분류체계 1,595종 → 237종 정규화 (PoC)', '<small>주요 성과</small>사내 AX 경진대회 대상 수상'),
  ('<small>주요 결과</small>통합 테스트 81건 수행 (PoC)', '<small>핵심 기능</small>원인 분석 · 조치 방안 추천 · 자동 검증'),
  ('<small>심사위원 평가 점수</small>97점 (전체 평균 82점)', '<small>후속 활동</small>2026년 3분기 대회 심사위원 선정'),
 ],
 'resume.html': [
  ('AI Agent 2개 론칭·운영 및 5개 론칭 전 PoC 진행', '업무 자동화 AI Agent 7종 설계 및 구축'),
 ],
 'method-cycle.js': [
  ('운영 Task 2,551건, 참고 문서 111개 기반 분석 데이터셋 정리', '운영 업무와 참고 문서 기반 분석 데이터셋 정리'),
  ('문서 근거 → 운영 기준 → 대화·메일 정황 → 유사 업무 통계 순 근거 우선순위 수립, 근거 유형별 신뢰도 기준 및 반영 조건 설계', '근거 우선순위와 신뢰도 기준 설계'),
  ('업무 분류체계 정규화(1,595종 → 237종)를 통한 진단 기준 데이터 정비 (PoC)', '업무 분류체계 정규화를 통한 진단 기준 데이터 정비'),
  ('화면의 화면설계서 v0.3 작성', '화면의 화면설계서 작성'),
  ('PoC 그룹핑 평가 18.5% → 88.2% 개선, 자동 테스트 2,783건 통과', '자동 테스트 기반 품질 검증 및 반복 개선'),
 ],
 'project-details.js': [
  ('"업무 분류체계 1,595종을 237종으로 정규화 (PoC)", "자동 테스트 2,783건 통과", ', '"업무 분류체계 정규화", '),
  ('4개 Agent 병렬 분석, 채점·검증, 장애 보고서 생성으로', '병렬 분석, 결과 검증, 장애 보고서 생성으로'),
 ],
}
# 흐린 이미지와 '별도 요청' 안내로 바꾸는 프로젝트: 키 → 바탕 이미지(사내 시스템 화면·설계 문서). 원본 파일은 올리지 않고, 작게 줄여 글자를 지운 뒤 흐리게 한 새 파일만 올립니다.
LOCK = {'aiops':'aiops-m1.webp','incident':'incident-m2.webp','devops':'devops-1.webp','mxgtm':'mxgtm-1.webp','gppm':'gppm-1.webp','gssp':'gssp-1.webp','gssa':'gssa-2.webp'}
LOCK_JS = """ if(d.lock){const w=el('div','pd-lock'),i=el('img'),o=el('div'),a=el('a','','자료 요청');i.src='assets/p/'+d.lock;i.alt='';i.width=1440;i.height=810;a.href='mailto:vocalistar@naver.com?subject='+encodeURIComponent('[프로필] 상세 자료 요청');o.append(el('b','','상세 화면 비공개'),el('p','','보안상 흐리게 처리, 상세 내용은 별도 요청 시 안내'),a);w.append(i,o);box.append(w)}
"""
LOCK_CSS = """
.pd-lock{position:relative;margin-top:40px;overflow:hidden;border-radius:6px;background:#1a1b1f}.pd-lock img{display:block;width:100%;height:auto;min-height:260px;object-fit:cover;border:0;margin:0!important;padding:0!important}.pd-lock>div{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:20px;text-align:center;color:#fff;background:rgb(16 17 21/.55)}.pd-lock b{font-size:20px;font-weight:600;letter-spacing:-.03em}.pd-lock p{margin:8px 0 20px;font-size:14px;line-height:1.6;color:#d9dbe0}.pd-lock a{padding:10px 20px;border:1px solid rgb(255 255 255/.5);border-radius:4px;font-size:14px;font-weight:500;color:#fff;text-decoration:none}.pd-lock a:hover{background:#fff;color:#111}
"""
# 어느 파일에도 남으면 안 되는 정보(주석 포함)
BAN = ('010-','resume.uix9','병역','군필','육군','43명','>43<','2,551','111개','1,595','1,589','237종','178종','2,783','88.2','18.5%','78건','>81<','173건','97점','82점','M/M','시각디자인학','공식 AX 영업','론칭 전')

def one(name, a, b, n=1):
    if T[name].count(a) != n: sys.exit(f'{name}: 가리거나 바꿀 문구를 찾지 못함({T[name].count(a)}/{n}곳) — {a[:90]}')
    T[name] = T[name].replace(a, b)
def sub(name, p, r, n=1):
    T[name], k = re.subn(p, r if callable(r) else (lambda m: r), T[name], flags=re.S)
    if k != n: sys.exit(f'{name}: 패턴 개수 불일치({k}/{n}) — {p[:90]}')

for name, rows in HIDE.items():
    for a, b in rows: one(name, a, b)
for k in LOCK:
    sub('project-details.js', rf'(\n {k}:\{{(?:(?!\n [a-z0-9]+:\{{).)*?)\n?\s*img:\[\[.*?\]\]\}}', lambda m: m[1]+f'\n  lock:"lock-{k}.webp"}}')
one('project-details.js', ' if(d.img&&d.img.length)', LOCK_JS+' if(d.img&&d.img.length)')
for c in ('style.css','m.css'): T[c] += LOCK_CSS

# 연락처: 휴대폰 → UX 포트폴리오, 이력서 파일은 공유용 PDF
SITE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.6 2.6 3.8 5.6 3.8 9s-1.2 6.4-3.8 9c-2.6-2.6-3.8-5.6-3.8-9S9.4 5.6 12 3z"/></svg>'
for name, n in (('index.html', 1), ('m.html', 2)):
    sub(name, r'<li><a href="tel:.*?</li>', lambda m: '<li><a href="https://uix9.com/" aria-label="UX 포트폴리오">'+SITE+('<span>uix9.com</span>' if '<span>' in m[0] else '')+'</a></li>', n)
    one(name, 'href="resume.pdf"', 'href="profile.pdf"')
sub('m.html', r'<p class="edu-sub"><b>추가 학위</b>.*?</p>', '')
# 인쇄용 이력서(PDF 원본): 휴대폰·상세 주소·병역·추가 학위 제외
sub('resume.html', r'<div><dt>휴대폰</dt>.*?</div>', '')
sub('resume.html', r'<div><dt>이력서</dt>.*?</div>', '')
sub('resume.html', r'<li><time>2026\.08</time><span>시각디자인학 미술학사\(BFA\)</span>.*?</li>', '')
sub('resume.html', r'<section[^>]*>(?:(?!<section).)*?병역.*?</section>', '')

# 공유 미리보기 정보
META = '<meta property="og:url" content="https://profile.uix9.com/"><meta property="og:image" content="https://profile.uix9.com/assets/og.jpg">'
for name in ('index.html','m.html'):
    sub(name, r'<meta property="og:url"[^>]*><meta property="og:image" [^>]*>', META)
PAGES = ('index.html','m.html','resume.html')
for name in PAGES: T[name] = re.sub(r'<!--.*?-->|/\*.*?\*/', '', T[name], flags=re.S)

# 스크립트·스타일: 설명 주석을 지우고 압축
def mini(name):
    r = subprocess.run(['npx','--yes','esbuild@0.25.0','--minify','--charset=utf8','--legal-comments=none','--loader='+name.rsplit('.',1)[1]], input=T[name], capture_output=True, text=True, cwd=R)
    if r.returncode: sys.exit(name+'\n'+r.stderr)
    return name, r.stdout
rest = [k for k in T if k not in PAGES]; first = mini(rest[0])
with ThreadPoolExecutor(4) as ex: T.update([first, *ex.map(mini, rest[1:])])
v = hashlib.sha256(''.join(T[k] for k in rest).encode()).hexdigest()[:10]
for name in PAGES: T[name] = re.sub(r'((?:src|href)="[\w/.-]+\.(?:css|js))(?:\?v=\d+)?"', rf'\1?v={v}"', T[name])
for k in rest: T[k] = re.sub(r"(from\s*[\"']\./[\w-]+\.js)([\"'])", rf'\1?v={v}\2', T[k])

for name, t in T.items():
    for x in BAN:
        if x in t: sys.exit(f'공유용 금지 정보 포함: {name} — {x} — …{t[max(0,t.index(x)-40):t.index(x)+40]}…')
for k, t in T.items(): (P/k).write_text(t)
# 쓰는 이미지·영상만 복사
al = ''.join(T.values()); used = set(re.findall(r'assets/[\w/.-]+\.(?:webp|mp4|svg|jpg)', al))
used |= {'assets/p/'+f for f in re.findall(r'"([\w-]+\.(?:webp|svg))"', T['project-details.js'])}
used -= {'assets/og.jpg'}
locks = {f'assets/p/lock-{k}.webp': D/'assets/p'/f for k, f in LOCK.items()}
for u, f in locks.items():
    im = ImageOps.fit(Image.open(f).convert('RGB'), (1440, 810), centering=(.5, 0)).resize((48, 27), Image.LANCZOS).resize((1440, 810), Image.BICUBIC).filter(ImageFilter.GaussianBlur(14))
    (P/u).parent.mkdir(parents=True, exist_ok=True); im.save(P/u, quality=80)
used -= set(locks)
for u in used: (P/u).parent.mkdir(parents=True, exist_ok=True); shutil.copyfile(D/u, P/u)
extra = [str(f.relative_to(P)) for f in P.rglob('*') if f.is_file() and 'fonts' not in f.parts and str(f.relative_to(P)) not in used | set(locks) and f.name not in T and f.name not in ('_headers','og.jpg','profile.pdf')]
if extra: print('쓰지 않는 파일(확인 후 삭제):', extra)
print('공유용 페이지 생성:', len(T), '개 파일 +', len(used), '개 이미지·영상')
