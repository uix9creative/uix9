#!/usr/bin/env python3
"""인쇄용 이력서 dist/resume.html을 index.html과 project-details.js(기간)에서 만듭니다. 결과 파일은 직접 고치지 않습니다.
사용: python3 scripts/build_resume.py [--check]"""
import re, sys, html, pathlib
D = pathlib.Path(__file__).resolve().parent.parent / 'dist'
S = (D / 'index.html').read_text(encoding='utf-8')
PD = (D / 'project-details.js').read_text(encoding='utf-8')

def text(x):
    return html.escape(html.unescape(re.sub(r'\s+', ' ', re.sub(r'<[^>]+>', '', x)).strip()), quote=False)
def section(i):
    j = S.index(f'id="{i}"')
    return S[j:S.index('</section>', j)]
def one(pat, s):
    m = re.search(pat, s, re.S)
    assert m, pat
    return m[1]

# 경력
CAREER = section('career')
jobs = []
for a in re.findall(r'<article class="career-record">(.*?)</article>', CAREER, re.S):
    live = re.search(r'data-live-since="([\d.]+)"', a)
    jobs.append(dict(time=text(one(r'<time>(.*?)<span', a)), dur=text(one(r'career-dur"[^>]*>(.*?)</span>', a)),
        live=live and live[1], name=text(one(r'<h3>(.*?)<span', a)), dept=text(one(r'career-dept">(.*?)</span>', a)),
        role=text(one(r'career-role">(.*?)</span>', a)), duty=text(one(r'career-duty">(.*?)</p>', a)), rows=[]))
# 프로젝트: 시작월이 속한 회사에 배치
RECORDS = section('project-records')
rows = re.findall(r'<div data-d="([^"]+)" class="mp-row[^>]*>(.*?<span class="mp-role">.*?</span>)', RECORDS, re.S)
for key, body in rows:
    period = one(r'\n\s*"?' + key + r'"?\s*:\s*\{.*?period:"([^"]+)"', PD)
    start = period[:7]
    if '–' not in period:  # 1개월 프로젝트도 시작 – 종료로 표기
        period = f'{period} – {period}'
    job = next(j for j in jobs if j['time'][:7] <= start)
    job['rows'].append((start, period, text(one(r'mp-open[^>]*>(.*?)</button>', body)), text(one(r'mp-role">(.*?)</span>', body))))
assert len(rows) == RECORDS.count('data-d="'), '읽지 못한 프로젝트 행이 있습니다'
for j in jobs:
    j['rows'].sort(key=lambda r: r[0], reverse=True)
interns = re.findall(r'<li><b>(.*?)</b><span>(.*?)</span><time>(.*?)</time><em>(.*?)</em>', CAREER)
results = [[text(x) for x in r] for r in re.findall(r'<li><em>.*?</em><b>(.*?)</b><strong>(.*?)</strong><small>(.*?)</small></li>', section('impact').replace('<span>+', ' <span>+'), re.S)]
skills = []
for g in section('tech-stack').split('<span class="sw-group"')[1:]:
    skills.append((text(one(r'sw-cat">(.*?)</span>', g)), ', '.join(text(t) for t in re.findall(r'class="sw-tool(?: [^"]*)?">(.*?)</span>', g))))
credits = {'수상': [], '자격': [], '강의': [], '교육': []}
year = ''
for r in section('awards').split('<div class="mp-row')[1:]:
    year = text(one(r'<strong class="mp-year[^>]*>(.*?)</strong>', r)) or year
    kind, name = text(one(r'mp-client">(.*?)</span>', r)), one(r'mp-name">(.*?)</span><span class="mp-role"', r)
    if kind != '수상':  # 세부 과정 설명은 생략
        name = re.sub(r'<span class="mp-paren">.*?</span>', '', name)
    name = re.sub(r' (교육 수료|자격 취득|수료)$', '', text(name))
    credits[kind].append((year, name, text(one(r'mp-role">(.*?)</span>', r))))
# 사이트에는 없고 이력서에만 넣는 항목(잡코리아 이력서 기준)
credits['자격'].append(('2013', '1종 보통 운전면허', '경찰청'))
credits['자격'].sort(key=lambda c: c[0], reverse=True)
assert len(results) == 6 and len(jobs) == 7 and len(interns) == 2 and len(skills) == 5
career_total = text(one(r'data-live-career>(.*?)</span>', CAREER))
lead_total = text(one(r'class="lead-total">\((.*?)\)</span>', S))

def dur(j):
    return f'<span data-live-since="{j["live"]}">{j["dur"]}</span>' if j['live'] else j['dur']
def job_html(j):
    li = ''.join(f'<li><time>{p}</time><span>{n}</span><i>{r}</i></li>' for _, p, n, r in j['rows'])
    return (f'<article class="job"><header><p class="when">{j["time"]}<small>{dur(j)}</small></p>'
            f'<div><h3>{j["name"]}<span>{j["dept"]} · {j["role"]}</span></h3><p class="duty">{j["duty"]}</p></div></header><ul class="pj">{li}</ul></article>')
def credit(kind, cls='cr', org=True):
    li = ''.join(f'<li><time>{y}</time><span>{n}</span>{f"<i>{o}</i>" if org else ""}</li>' for y, n, o in credits[kind])
    return f'<section><h2>{kind}</h2><ul class="{cls}">{li}</ul></section>'

OUT = f'''<!doctype html>
<html lang="ko"><head><meta charset="utf-8"><meta name="robots" content="noindex,nofollow">
<meta name="viewport" content="width=840">
<title>김승현 이력서</title>
<!-- scripts/build_resume.py가 만든 파일입니다. index.html을 고친 뒤 다시 실행합니다(직접 고치지 않음). -->
<link rel="icon" href="assets/favicon.svg">
<link rel="stylesheet" href="fonts/pretendard/pretendardvariable-dynamic-subset.css">
<link rel="stylesheet" href="resume.css"></head>
<body>
<nav class="tools" aria-label="이력서 도구"><a href="index.html">포트폴리오</a><button type="button" class="print">인쇄 / PDF 저장</button></nav>
<main class="sheet">
<header class="top"><div class="photo"><img src="assets/profile/p1024.webp" alt="김승현 프로필 사진"></div>
<div><h1>김승현<span>KIM SEUNG HYUN</span></h1><p class="lead">18년 UX 경험으로, 인간의 언어를 AI의 언어로 통역하는 AX리더</p>
<dl><div><dt>휴대폰</dt><dd>010-9732-2280</dd></div><div><dt>이메일</dt><dd>vocalistar@naver.com</dd></div><div><dt>이력서</dt><dd><a href="https://resume.uix9.com">resume.uix9.com</a></dd></div><div><dt>UX 포트폴리오</dt><dd><a href="https://uix9.com">uix9.com</a></dd></div></dl></div></header>
<ul class="sum"><li><b>총경력</b><strong data-live-career>{career_total}</strong><small>SK텔레콤, 삼성생명 외</small></li><li><b>조직 리더 경력</b><strong>{lead_total}</strong><small>Unit장 · 본부장 · 실장</small></li><li><b>프로젝트</b><strong>{len(rows)}건</strong><small>AX · DX · UX · PM</small></li><li><b>학력</b><strong>공학사 · 미술학사</strong><small>한국기술교육대학교 외</small></li></ul>
<section><h2>핵심 성과</h2><ul class="rs">{''.join(f'<li><span>{a}</span><b>{b}</b><small>{c}</small></li>' for a, b, c in results)}</ul></section>
<section><h2>경력<em>총 <span data-live-career>{career_total}</span></em></h2>{''.join(job_html(j) for j in jobs)}</section>
<section><h2>인턴</h2><ul class="cr wide">{''.join(f'<li><time>{t}</time><span>{text(a)} {text(b)}</span><i>{d}</i></li>' for a, b, t, d in interns)}</ul></section>
<section><h2>학력</h2><ul class="cr wide"><li><time>2001.03 – 2008.02</time><span>한국기술교육대학교(KUT) 디자인공학 전공 공학사</span><i>3.84 / 4.5</i></li><li><time>2026.08</time><span>시각디자인학 미술학사(BFA)</span><i>학점은행제</i></li><li><time>2001</time><span>마산제일고등학교</span><i>졸업</i></li></ul></section>
<section><h2>기술 스택</h2><dl class="sk">{''.join(f'<div><dt>{a}</dt><dd>{b}</dd></div>' for a, b in skills)}</dl></section>
{credit('수상')}
<div class="pair">{credit('자격', org=False)}{credit('강의', org=False)}</div>
{credit('교육', 'cr two')}
<div class="pair"><section><h2>병역</h2><ul class="cr mid"><li><time>2002.06 – 2004.07</time><span>육군 병장 제대 (군필)</span></li></ul></section><section><h2>해외경험</h2><ul class="cr mid"><li><time>2018.01 – 2020.09</time><span>베트남 · 교육부 MOET 사업 협의, 현지 개발팀 협업</span></li></ul></section></div>
</main>
<script type="module" src="resume.js"></script>
</body></html>
'''
target = D / 'resume.html'
plain = lambda s: re.sub(r'\?v=\d+', '', s)
old = target.read_text(encoding='utf-8') if target.exists() else ''
if '--check' in sys.argv:
    assert plain(old) == OUT, 'resume.html이 index.html과 다릅니다. python3 scripts/build_resume.py 를 실행하세요.'
elif plain(old) != OUT:
    target.write_text(OUT, encoding='utf-8')
print('resume.html', len(rows), 'projects', '확인' if '--check' in sys.argv else '생성')
