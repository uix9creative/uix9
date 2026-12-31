"""공유용 페이지(profile.uix9.com)를 만듭니다: 첫 화면·전환·마무리 효과는 dist/의 상세 사이트를 그대로 쓰고, 내용은 summary/print/index.html의 간소화 문구를 씁니다.
사용: python3 scripts/build_share_site.py → node scripts/build_share_pdf.js. summary/public/의 html·css·js는 직접 고치지 않습니다."""
import hashlib, re, shutil, subprocess, sys
from pathlib import Path
R = Path(__file__).resolve().parent.parent; D = R/'dist'; P = R/'summary/public'
src = (R/'summary/print/index.html').read_text(); web = (D/'index.html').read_text(); mob = (D/'m.html').read_text()

def one(s, a, b):
    if s.count(a) != 1: sys.exit(f'바꿀 부분을 한 곳으로 찾지 못함({s.count(a)}): {a[:80]}')
    return s.replace(a, b)
def sub(p, r, s, n=1):
    s, k = re.subn(p, r if callable(r) else (lambda m: r), s, flags=re.S)
    if k != n: sys.exit(f'패턴 개수 불일치({k}/{n}): {p[:80]}')
    return s
def section(s, id):
    i = s.rindex('<section', 0, s.index(f' id="{id}"')+1); return s[i:s.index('</section>', i)+10]
def lis(id): return re.findall(r'<li>(.*?)</li>', section(src, id), re.S)
def g(p, s): return re.search(p, s, re.S)[1]

# 간소화 문구
exp = [g(r'</h3><p>(.*?)</p>', x) for x in lis('expertise')]
proj = [dict(y=g(r'<time>(.*?)<', x), who=g(r'<small>(.*?)<', x), name=g(r'<h3>(.*?)</h3>', x).replace('I-FACTs Hub', '<span class="nb">I-FACTs Hub</span>'), role=g(r'<em>(.*?)<', x), task=re.findall(r'<dd>(.*?)<', x)[0], out=re.findall(r'<dd>(.*?)<', x)[1]) for x in lis('projects')]
award = [dict(y=g(r'<time>(.*?)<', x), name=g(r'<h3>(.*?)</h3>', x), who=g(r'<p>(.*?)<', x)) for x in lis('awards')]
note = g(r'<p>(상세 이력.*?)</p>', section(src, 'contact'))
kind = lambda a: '학력' if '대학교' in a['name'] else '수상'
assert len(exp) == 6 and len(proj) == 5 and len(award) == 5
SITE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.6 2.6 3.8 5.6 3.8 9s-1.2 6.4-3.8 9c-2.6-2.6-3.8-5.6-3.8-9S9.4 5.6 12 3z"/></svg>'

def head(s):
    s = sub(r'<title>.*?</title>', g(r'(<title>.*?</title>)', src), s)
    s = sub(r'<meta name="description"[^>]*>', g(r'(<meta name="description"[^>]*>)', src), s)
    s = sub(r'<meta property="og:type".*?<meta name="twitter:card"[^>]*>', g(r'(<meta property="og:type".*?<meta name="twitter:card"[^>]*>)', src), s)
    s = re.sub(r'<!--.*?-->|/\*.*?\*/', '', s, flags=re.S)
    return one(s, '</head>', '<link rel="stylesheet" href="share.css"></head>')
def contact(s, n):
    s = sub(r'<li><a href="tel:.*?</li>', lambda m: '<li><a href="https://uix9.com/" aria-label="UX 포트폴리오">'+SITE+('<span>uix9.com</span>' if '<span>' in m[0] else '')+'</a></li>', s, n)
    s = one(s, 'href="resume.pdf" download="김승현_이력서.pdf"', 'href="profile.pdf" download="김승현_프로필.pdf"')
    return one(s, '이력서 다운로드', '프로필 다운로드')
def impact(sec, drop): return sub(r'<li>.*?</li>', lambda m: '' if any(k in m[0] for k in drop) else m[0], sec, 6)

# ── 웹
s = web
e = section(s, 'expertise'); it = iter(exp); s = one(s, e, sub(r'(</h3><p>).*?(</p>)', lambda m: m[1]+next(it)+m[2], e, 6))
i = impact(section(s, 'impact'), ('7<span>종', '43<span>명'))
i = one(i, '대상<span>+ 심사위원</span>', '대상'); i = one(i, 'AIOps 전환 진단 AI Agent · 2026년 3분기 심사위원', 'AIOps 전환 진단 AI Agent · 2026')
n = iter('1234'); i = sub(r'<em><i>\d\d</i>', lambda m: f'<em><i>0{next(n)}</i>', i, 4)
c = sub(r'<div class="career-intern">.*?</div>', '', section(s, 'career'))
rows = ''.join(f'<li class="sp-row"><time>{p["y"]}</time><div class="sp-name"><small>{p["who"]}</small><h3>{p["name"]}</h3><em>{p["role"]}</em></div><dl><div><dt>과제</dt><dd>{p["task"]}</dd></div><div><dt>결과</dt><dd>{p["out"]}</dd></div></dl></li>' for p in proj)
pj = f'<section class="stage-bg cert-section highlight-section immersive-panel pad" id="certifications"><div class="cert-film" aria-hidden="true"><video class="cert-work-video" muted loop playsinline preload="none" tabindex="-1"><source src="assets/ad-planning-montage.mp4" type="video/mp4"></video></div><div class="cert-film-shade" aria-hidden="true"></div><div class="resume-title"><p class="kicker">KEY PROJECTS</p><h2>대표 프로젝트</h2></div><ul class="sp-list">{rows}</ul></section>'
aw = ''.join(f'<div class="mp-row{" is-award" if kind(a)=="수상" else ""}"><strong class="mp-year mp-year-first">{a["y"]}</strong><span class="mp-client">{kind(a)}</span><span class="mp-name">{a["name"]}</span><span class="mp-role">{a["who"]}</span></div>' for a in award)
aw = f'<section class="stage-fg awards-section immersive-panel pad" id="awards"><div class="resume-title"><p class="kicker">AWARDS &amp; EDUCATION</p><h2>수상 / 학력</h2></div><div class="main-projects credential-list">{aw}</div></section>'
stage = lambda fg, bg: f'<div class="shutter-stage{"" if bg else " is-last"}" data-dwell="{115 if bg else 0}"><div class="stage-fg-track">{fg}</div>{bg}</div>'
a, b = s.index('<div class="shutter-stage"'), s.index('</div></main>')
s = s[:a] + stage(section(s, 'expertise'), i) + stage(c, pj) + stage(aw, '') + s[b:]
nav = [('top','MAIN'),('expertise','CORE EXPERTISE'),('impact','KEY RESULTS'),('career','CAREER'),('certifications','KEY PROJECTS'),('awards','AWARDS'),('closing','CONTACT')]
s = sub(r'(<nav class="dot-nav"[^>]*><ol>).*?(</ol></nav>)', lambda m: m[1]+''.join(f'<li><a href="#{k}" data-target="{k}"><i aria-hidden="true"></i><span>{v}</span></a></li>' for k, v in nav)+m[2], s)
s = one(s, 'RESUME &amp; SELECTED WORKS', 'PROFILE')
s = contact(s, 1); s = sub(r'(<ul class="closing-contact.*?</ul>)', lambda m: m[1]+f'<p class="sp-note cl-item">{note}</p>', s)
s = sub(r'<script type="module" src="(?:method-cycle|project-dialog)\.js[^>]*></script>|<script src="fit-type\.js[^>]*></script>', '', s, 3)
W = head(s)

# ── 휴대폰
s = one(mob, 'AI Agent 2개 론칭·운영, 5개 PoC 진행', 'Agent·RAG 설계부터 개발, 검증까지 수행')
i = impact(section(s, 'impact'), ('data-n="7"', 'data-n="43"')); i = one(i, '대상<i>+ 심사위원</i>', '대상'); i = one(i, ' · 2026년 3분기 심사위원', ' · 2026')
c = sub(r'<p class="intern">.*?</p>', '', section(s, 'career'))
k = section(s, 'certifications-2'); cards = ''.join(f'<li class="card"><p class="card-top"><b>{p["who"]}</b><span>{p["y"]}</span></p><h3 class="card-title">{p["name"]}</h3><p class="c-role">{p["role"]}</p><p class="c-sum">{p["task"]}</p><p class="c-key"><small>결과</small>{p["out"]}</p></li>' for p in proj)
k = sub(r'<ol class="stack">.*</ol>', f'<ol class="stack">{cards}</ol>', k).replace('id="certifications-2"', 'id="certifications"')
a = section(s, 'awards'); a = sub(r'<h2>.*?<i class="dot"', '<h2>수상 / 학력<i class="dot"', a); a = one(a, 'AWARDS &amp; LEARNING', 'AWARDS &amp; EDUCATION'); a = one(a, '>LEARNING<', '>AWARDS<')
a = sub(r'<ul class="pj">.*</button>', '<ul class="pj">'+''.join(f'<li class=y><time>{x["y"]}</time><div><b>{x["name"]}</b><small><em>{kind(x)}</em> · {x["who"]}</small></div></li>' for x in award)+'</ul>', a)
s = s[:s.index('<section id="impact"')] + i + c + k + a + s[s.index('</main>'):]
nav = [('expertise','전문 역량','EXPERTISE'),('impact','역량별 핵심 성과','RESULTS'),('career','경력','CAREER'),('certifications','대표 프로젝트','KEY PROJECTS'),('awards','수상 / 학력','AWARDS')]
s = sub(r'(<nav aria-label="화면 이동"><ol>).*?(</ol></nav>)', lambda m: m[1]+''.join(f'<li style="--i:{n}"><a href="#{k}"><b>0{n+1}</b><strong>{t}</strong><span>{e}</span></a></li>' for n, (k, t, e) in enumerate(nav))+m[2], s)
s = contact(s, 2); s = sub(r'(<ul class="contact">.*?</ul>)', lambda m: m[1]+f'<p class="sp-note">{note}</p>', s)
M = head(s)

# ── 스크립트·스타일: 설명 주석을 지우고 압축
js = {f: (D/f).read_text() for f in ('motion.js','hero-profile.js','profile-dates.js','hero-intro.js','hero-scroll.js','resume-sections.js','scene-scroll.js','hero-grid.js','closing-grid.js','seq-reveal.js','education-film.js','m.js')}
js['resume-sections.js'] = one(js['resume-sections.js'], "{sec:'#certifications',type:'reveal',fg:'#career',items:'", "{sec:'#certifications',type:'reveal',fg:'#career',items:'.sp-row,")
j = one(js['m.js'], "import {detailBody,keyOf} from './project-details.js';", "const detailBody=()=>null,keyOf=()=>'';")
j = one(j, "const steps=$('.steps'),lastStep=steps.lastElementChild", "const steps=document.createElement('ol'),lastStep=steps")
js['m.js'] = one(j, "addEventListener('load',()=>setTimeout(()=>web().catch(()=>{}),1500));", '')
css = {f: (D/f).read_text() for f in ('case-base.css','style.css','m.css')}
css['share.css'] = (R/'summary/share.css').read_text()
def mini(name, text):
    r = subprocess.run(['npx','--yes','esbuild@0.25.0','--minify','--charset=utf8','--legal-comments=none','--loader='+name.rsplit('.',1)[1]], input=text, capture_output=True, text=True, cwd=R)
    if r.returncode: sys.exit(name+'\n'+r.stderr)
    return r.stdout
out = {k: mini(k, v) for k, v in {**js, **css}.items()}
v = hashlib.sha256(''.join(out.values()).encode()).hexdigest()[:10]
for name, h in (('index.html', W), ('m.html', M)):
    h = re.sub(r'\?v=\d+', '', h); out[name] = re.sub(r'((?:src|href)="[\w/.-]+\.(?:css|js))"', rf'\1?v={v}"', h)

# 공유용에 들어가면 안 되는 정보(주석 포함)
for name, t in out.items():
    for x in ('010-','resume.uix9','병역','43명','43<','2,551','1,595','237종','2,783','88.2','81<','>7<','PoC','시각디자인'):
        if x in t: sys.exit(f'공유용 금지 정보 포함: {name} — {x}')
for k, t in out.items(): (P/k).write_text(t)
# 쓰는 이미지·영상만 복사
used = set(re.findall(r'assets/[\w/.-]+\.(?:webp|mp4)', W+M+''.join(out[k] for k in css)))
for u in used: (P/u).parent.mkdir(parents=True, exist_ok=True); shutil.copyfile(D/u, P/u)
extra = [str(f.relative_to(P)) for f in P.rglob('*') if f.suffix in ('.webp','.mp4','.js','.css','.html') and 'fonts' not in f.parts and str(f.relative_to(P)) not in used and f.name not in out]
if extra: print('쓰지 않는 파일(확인 후 삭제):', extra)
print('공유용 페이지 생성:', len(out), '개 파일 +', len(used), '개 이미지·영상')
