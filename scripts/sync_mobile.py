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
def card(i, total, cid):
    r = p.root.one(lambda n: n.a.get('id') == cid)
    h = r.one(lambda n: n.tag == 'h3'); en = h.one(C('cert-en'))
    inline = r.one(C('cert-inline')); period = inline.one(lambda n: n.tag == 'time').text()
    durn = [x for x in inline.c if isinstance(x, N)][-1]; live = durn.a.get('data-live-since') or next((x.a['data-live-since'] for x in durn.all(lambda n: 'data-live-since' in n.a)), None)
    dur = f'<span data-live-since="{live}">{e(durn.text())}</span>' if live else e(durn.text())
    k = r.one(C('ov-kpi')); st = k.one(lambda n: n.tag == 'strong'); unit = st.one(lambda n: n.tag == 'span'); box = k.one(lambda n: n.tag == 'div')
    num = st.text(lambda n: n is unit); lab = box.one(lambda n: n.tag == 'b').text(); note = box.one(lambda n: n.tag == 'span').text()
    ps = [n.text() for n in r.one(C('cert-explanation')).c if isinstance(n, N) and n.tag == 'p']
    ch = r.one(C('ov-chain')); res = ''
    if ch:
        row = ch.one(C('ov-chain-row')); items = [x.text() for x in row.c if isinstance(x, N) and not x.cls('ov-arrow')]
        res = f'<div class="c-res"><b>{e(ch.one(C("ov-chain-label")).text())}</b>' + ''.join(f'<span>{e(x)}</span>' for x in items if x) + '</div>'
    # 소속(고객사) → 제목 → 역할을 크게, 숫자는 성과 아래 작은 줄로만(2026-12-24 사용자 지시)
    facts = {d.one(lambda n: n.tag == 'dt').text(): d.one(lambda n: n.tag == 'dd').text() for d in r.one(C('ov-facts')).c if isinstance(d, N)}
    client = facts.get('고객사') or [x for x in inline.c if isinstance(x, N)][0].text()
    name = h.text(lambda n: n is en); name = name[len(client):].strip() if name.startswith(client) else name
    roles = facts.get('역할') or facts.get('담당 역할')
    chips = '<ul class="c-role" aria-label="역할">' + ''.join(f'<li>{e(x)}</li>' for x in roles.split(' · ')) + '</ul>\n' if roles else ''
    metric = f'<p class="c-metric">{e(lab)} <b>{e(num)}{e(unit.text())}</b><small>{e(note)}</small></p>'
    return (f'<li class="card"><p class="card-top"><b>{i:02d}<i> / {total:02d}</i></b><span>{e(period)} · {dur}</span></p>\n<p class="c-client">{e(client)}</p>\n<h3 class="card-title">{e(name)}</h3>\n'
      f'{chips}<ul class="c-do">' + ''.join(f'<li>{e(x)}</li>' for x in ps) + f'</ul>\n{res}\n{metric}\n'
      f'<button type="button" class="more" data-case="{cid}" aria-haspopup="dialog">자세히</button></li>\n')
f = D / 'm.html'; s = f.read_text(encoding='utf-8')
def fill(m):
    ids = [x for x in (f'{m.group(1)}-case-{i}' for i in range(1, 10)) if p.root.one(lambda n: n.a.get('id') == x)]
    return f'<!-- cases:{m.group(1)} -->\n<ol class="stack">\n' + ''.join(card(i + 1, len(ids), c) for i, c in enumerate(ids)) + '</ol>\n<!-- /cases -->'
new = re.sub(r'<!-- cases:(\w+) -->.*?<!-- /cases -->', fill, s, flags=re.S)
if '--check' in sys.argv:
    assert new == s, 'm.html 카드가 index.html과 다릅니다. python3 scripts/sync_mobile.py를 실행하세요.'
else:
    f.write_text(new, encoding='utf-8'); print('m.html 카드', new.count('class="card"'), '개')
