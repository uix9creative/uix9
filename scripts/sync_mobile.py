#!/usr/bin/env python3
"""index.html의 사례(대표 프로젝트·조직 리더·업무 성과)를 읽어 m.html의 세로 카드를 다시 만듭니다.
내용은 index.html 한 곳에서만 고치고 이 스크립트를 실행합니다. --check: 바꾸지 않고 일치 여부만 확인."""
import re, sys, html, pathlib
from html.parser import HTMLParser
D = pathlib.Path(__file__).resolve().parents[1] / 'dist'
VOID = set('area base br col embed hr img input link meta param source track wbr'.split())
class N:
    def __init__(s, tag, a): s.tag, s.a, s.c = tag, a, []
    def cls(s, c): return c in (s.a.get('class') or '').split()
    def all(s, f):
        for x in s.c:
            if isinstance(x, N):
                if f(x): yield x
                yield from x.all(f)
    def one(s, f): return next(s.all(f), None)
    def text(s, skip=lambda n: False):
        t = ''.join(x if isinstance(x, str) else '' if skip(x) else x.text(skip) for x in s.c)
        return re.sub(r'\s+', ' ', t).strip()
class T(HTMLParser):
    def __init__(s): super().__init__(); s.root = N('root', {}); s.st = [s.root]
    def handle_starttag(s, t, a):
        n = N(t, dict(a)); s.st[-1].c.append(n)
        if t not in VOID: s.st.append(n)
    def handle_endtag(s, t):
        if len(s.st) > 1 and s.st[-1].tag == t: s.st.pop()
    def handle_startendtag(s, t, a): s.st[-1].c.append(N(t, dict(a)))
    def handle_data(s, d): s.st[-1].c.append(d)
p = T(); p.feed((D / 'index.html').read_text(encoding='utf-8'))
e = html.escape
C = lambda c: (lambda n: n.cls(c))
# 카드 제목별 요약: (한 줄 설명, 결과 이름, 결과). index.html의 사례 내용을 줄인 것이므로 그쪽 사실이 바뀌면 함께 고칩니다.
BRIEF = {
    'AIOps 전환 진단 AI Agent': ('운영 데이터로 자동화 대상을 찾는 진단 Agent 구현', '주요 성과', '업무 분류체계 1,589종 → 178종 정규화 (PoC)'),
    'Cloud 장애대응 AI Agent 개발': ('장애 원인·조치 방안을 분석·검증하는 Agent', '주요 결과', '통합 테스트 81건 수행 (PoC)'),
    'MX 및 S-Cloud 서비스 시스템 운영': ('운영 이슈와 일정, 이해관계자 커뮤니케이션 총괄', '연계 과제', 'AIOps 전환 진단 · 장애대응 AI Agent 개발'),
    'MTS mPOP UX/UI 개선': ('신규 화면 설계와 거래 단계·정보 표시 개선', '주요 산출물', 'UX 개선 화면 360여개 · 신규 화면 50여개'),
    'AI 식사·건강관리 앱 Welstory+ 구축': ('통합회원·AI 식사추천·스마트오더 구축과 운영 총괄', '연계 성과', 'AI 기능 확장안으로 추가 투자 6억원 승인'),
    'AI 헬스케어 앱 더헬스 고도화': ('사용자 조사 기반의 4개 영역 UI와 AI 기능 고도화', '주요 성과', '스마트앱어워드 2025 최우수상'),
    '제조 DX 플랫폼 I-FACTs Hub 고도화': ('제조현장 관찰로 업무·데이터 흐름과 핵심 KPI 도출', '기획 범위', '사용자 권한 · 정보구조 · 대시보드'),
    '디지털혁신실 UX Unit장': ('UX/UI 디자인 조직 운영과 공통 UI 구축', '주요 성과', '더헬스 회원 수 100만명 돌파'),
    '크리에이티브사업부 본부장': ('기획·디자인·QA 14명 조직과 멀티프로젝트 총괄', '주요 성과', 'LG생활건강 및 LG C&S 1차 개발 협력사'),
    '디자인기획실 실장': ('공공·기업 웹사이트의 화면 설계와 디자인 가이드 총괄', '주요 성과', '국책사업 수주율 45% (업계 평균 25%)'),
    'Welstory+ AI 기능 확장 제안으로 투자 승인': ('AI 식사추천·스마트오더 등 개발·운영 총괄', '추가 투자 승인', '6억원'),
    '더헬스 UX 고도화 제안으로 투자 승인': ('더헬스 별도 브랜딩과 UX 방향을 대표이사까지 보고', '추가 투자 승인', '3억원'),
    '베트남 오프쇼어 개발 모델 구축': ('베트남 개발 인력을 활용한 국내 SI/SM 프로젝트 수행', '주요 성과', '2019년 시리즈A 90억원 투자 유치 기여'),
}
def card(i, total, cid):
    r = p.root.one(lambda n: n.a.get('id') == cid)
    h = r.one(lambda n: n.tag == 'h3'); en = h.one(C('cert-en'))
    inline = r.one(C('cert-inline')); period = inline.one(lambda n: n.tag == 'time').text()
    durn = [x for x in inline.c if isinstance(x, N)][-1]; live = durn.a.get('data-live-since') or next((x.a['data-live-since'] for x in durn.all(lambda n: 'data-live-since' in n.a)), None)
    dur = f'<span data-live-since="{live}">{e(durn.text())}</span>' if live else e(durn.text())
    k = r.one(C('ov-kpi')); st = k.one(lambda n: n.tag == 'strong'); unit = st.one(lambda n: n.tag == 'span'); box = k.one(lambda n: n.tag == 'div')
    num = st.text(lambda n: n is unit); lab = box.one(lambda n: n.tag == 'b').text(); sp = box.one(lambda n: n.tag == 'span'); note = sp.text() if sp else ''
    ps = [n.text() for n in r.one(C('cert-explanation')).c if isinstance(n, N) and n.tag == 'p']
    ch = r.one(C('ov-chain')); res = ''
    if ch:
        row = ch.one(C('ov-chain-row')); items = [x.text() for x in row.c if isinstance(x, N) and not x.cls('ov-arrow')]
        res = f'<div class="c-res"><b>{e(ch.one(C("ov-chain-label")).text())}</b>' + ''.join(f'<span>{e(x)}</span>' for x in items if x) + '</div>'
    # 소속(고객사) → 제목 → 역할을 크게, 숫자는 성과 아래 작은 줄로만(2026-12-24 사용자 지시)
    facts = {d.one(lambda n: n.tag == 'dt').text(): d.one(lambda n: n.tag == 'dd').text() for d in r.one(C('ov-facts')).c if isinstance(d, N)}
    client = facts.get('고객사') or [x for x in inline.c if isinstance(x, N)][0].text()
    full = h.text(lambda n: n is en); name = full; name = name[len(client):].strip() if name.startswith(client) else name
    roles = facts.get('역할') or facts.get('담당 역할')
    # 카드에는 한 줄 설명과 대표 결과 하나만 둡니다. 나머지는 '자세히' 창에서 보여 줍니다(2026-12-24 사용자 지시).
    note, label, key = BRIEF[name]
    # 대표 프로젝트는 제목에도 고객사명을 넣습니다(2026-12-31 사용자 지시).
    if cid.startswith('proj-'): name = full
    role = f'<p class="c-role">{e(roles)}</p>\n' if roles else ''
    return (f'<li class="card"><p class="card-top"><b>{e(client)}</b><span>{e(period)}</span></p>\n<h3 class="card-title">{e(name).replace("S-Cloud", "<span class='nw'>S-Cloud</span>")}</h3>\n{role}'
      f'<p class="c-sum">{e(note)}</p>\n<p class="c-key"><small>{e(label)}</small>{e(key)}</p>\n'
      f'<button type="button" class="more" data-case="{cid}" aria-haspopup="dialog">자세히</button></li>\n')
f = D / 'm.html'; s = f.read_text(encoding='utf-8')
def fill(m):
    ids = [x for x in (f'{m.group(1)}-case-{i}' for i in range(1, 10)) if p.root.one(lambda n: n.a.get('id') == x)]
    return f'<!-- cases:{m.group(1)} -->\n<ol class="stack">\n' + ''.join(card(i + 1, len(ids), c) for i, c in enumerate(ids)) + '</ol>\n<!-- /cases -->'
new = re.sub(r'<!-- cases:(\w+) -->.*?<!-- /cases -->', fill, s, flags=re.S)
# 전체 프로젝트 요약: 웹 목록에서 분류별 건수를 셉니다. 분류 기준·순서는 웹(resume-sections.js)·모바일 목록 창(m.js)과 같습니다.
rows = [r for r in p.root.one(lambda n: n.a.get('id') == 'project-records').all(C('mp-row'))]
info = [(r.one(C('mp-tags')).text(), r.one(C('mp-role')).text()) for r in rows]
years = [y for y in (r.one(C('mp-year')).text() for r in rows) if y]
groups = [('전체', f'{years[-1]} – {years[0]}', len(rows)), ('AX/AI', '', sum(t == 'AX/AI' for t, _ in info)), ('DX', '', sum(t == 'DX' for t, _ in info)),
          ('UX', '', sum('UX' in r for _, r in info)), ('PM/PL', '', sum(bool(re.search('P[ML]', r)) for _, r in info))]
pj = '<ul class="pj">\n' + ''.join(f'<li><button type="button" data-list="projects" data-kind="{i}" data-name="전체 프로젝트" aria-haspopup="dialog" style="--w:{n / len(rows) * 100:.1f}%"><b>{k}{f"<small>{y}</small>" if y else ""}</b><strong>{n}<i>건</i></strong></button></li>\n' for i, (k, y, n) in enumerate(groups)) + '</ul>\n<p class="pj-note">한 프로젝트가 여러 분류에 포함될 수 있습니다.</p>'
new = re.sub(r'<!-- projects -->.*?<!-- /projects -->', lambda m: '<!-- projects -->\n' + pj + '\n<!-- /projects -->', new, flags=re.S)
if '--check' in sys.argv:
    assert new == s, 'm.html 카드가 index.html과 다릅니다. python3 scripts/sync_mobile.py를 실행하세요.'
else:
    f.write_text(new, encoding='utf-8'); print('m.html 카드', new.count('class="card"'), '개')
