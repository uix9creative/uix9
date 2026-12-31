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
# 목록 두 곳(전체 프로젝트, 수상/자격/강의/교육): 웹에서 처음 보이는 최근 내역을 연도별로 옮깁니다. 나머지는 더보기(전체 목록 창)에서 봅니다.
def listing(sid, older, kind, name, line, since=0):
    sec = p.root.one(lambda n: n.a.get('id') == sid); rows = list(sec.all(C('mp-row'))); old = len(list(sec.one(lambda n: n.a.get('id') == older).all(C('mp-row'))))
    out = '<ul class="pj">\n'
    for r in rows[:len(rows) - old]:
        y = r.one(C('mp-year')).text()
        if y and int(y) < since: break
        title, tag, sub = line(r)
        out += f'<li{" class=y" if y else ""}><time>{y}</time><div><b>{e(title)}</b><small>{f"<em>{e(tag)}</em> · " if tag else ""}{e(sub)}</small></div></li>\n'
    return out + f'</ul>\n<button type="button" class="all" data-list="{kind}" data-name="{name}" aria-haspopup="dialog">전체 {len(rows)}개 더보기</button>'
def project(r): return r.one(C('mp-name')).text(), r.one(C('mp-tags')).text(), r.one(C('mp-role')).text()
# 수상·자격 이름은 줄여 적습니다: 분류와 겹치는 끝말(수상·자격 취득·교육 수료)을 빼고, 수상은 괄호 안의 대상 프로젝트를, 나머지는 기관을 아래 줄에 둡니다.
def learning(r):
    n = r.one(C('mp-name')); par = n.one(C('mp-paren')); tag = r.one(C('mp-client')).text()
    title = re.sub(r' (수상|자격 취득|교육 수료)$', '', n.text(lambda x: x is par))
    return title, tag, par.text().strip('()') if par and tag == '수상' else r.one(C('mp-role')).text()
# 대표 수상 카드: 제목은 웹에서 읽고, 카드용 요약은 여기서 관리합니다.
AWARD = {'award-case-1': ('SK텔레콤', '2026.08', 'AX 설계 및 개발/검증', '사전 데이터 정형화로 업무 효율성과 조직 생산성을 제고한 우수 사례로 평가', '심사위원 평가 점수', '97점 (전체 평균 82점)'),
         'award-case-2': ('삼성생명', '2025', 'UX Unit 리딩 · UX설계 PL', '약 500명 사용자 조사와 FGI·UT로 화면 개선 우선순위 도출', '평가 총점', '310점'),
         'award-case-3': ('코오롱', '2016', 'BX · 브랜드 아이덴티티 확립 및 디자인', 'C와 G가 서로 관계를 맺는 형태의 가변형 BI 디자인', '출품 규모', '50개국 · 5,000점+ 출품작 중 수상')}
def award(cid):
    h = p.root.one(lambda n: n.a.get('id') == cid).one(lambda n: n.tag == 'h3'); en = h.one(C('cert-en')); who, when, role, note, label, key = map(e, AWARD[cid])
    return (f'<li class="card"><p class="card-top"><b>{who}</b><span>{when}</span></p>\n<h3 class="card-title">{e(h.text(lambda n: n is en))}</h3>\n<p class="c-role">{role}</p>\n'
            f'<p class="c-sum">{note}</p>\n<p class="c-key"><small>{label}</small>{key}</p>\n<button type="button" class="more" data-case="{cid}" aria-haspopup="dialog">자세히</button></li>\n')
def put(key, body):
    global new
    new, n = re.subn(rf'<!-- {key} -->.*?<!-- /{key} -->', lambda m: f'<!-- {key} -->\n{body}\n<!-- /{key} -->', new, flags=re.S); assert n == 1, key
put('projects', listing('project-records', 'mp-older', 'projects', '전체 프로젝트', project, since=2021))  # 모바일은 2021년까지만(2026-12-31 사용자 지시)
put('learning', listing('awards', 'cr-older', 'awards', '수상 · 자격 · 강의 · 교육', learning, since=2024))  # 모바일은 2024년까지만(2026-12-31 사용자 지시)
put('awards', '<ol class="stack">\n' + ''.join(map(award, AWARD)) + '</ol>')
if '--check' in sys.argv:
    assert new == s, 'm.html 카드가 index.html과 다릅니다. python3 scripts/sync_mobile.py를 실행하세요.'
else:
    f.write_text(new, encoding='utf-8'); print('m.html 카드', new.count('class="card"'), '개')
