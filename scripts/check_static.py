"""Dependency-free handoff smoke check; this is not browser QA."""
from html.parser import HTMLParser
from pathlib import Path
import json

ROOT = Path(__file__).resolve().parents[1] / 'dist'
VOID = set('area base br col embed hr img input link meta param source track wbr'.split())

class Check(HTMLParser):
    def __init__(self):
        super().__init__()
        self.stack, self.ids, self.refs = [], set(), []
    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if 'id' in attrs:
            assert attrs['id'] not in self.ids, f"Duplicate ID: {attrs['id']}"
            self.ids.add(attrs['id'])
        self.refs.extend(attrs[k] for k in ('src', 'href') if k in attrs)
        if tag not in VOID:
            self.stack.append(tag)
    def handle_endtag(self, tag):
        assert self.stack and self.stack[-1] == tag, f"Unexpected closing tag: {tag}"
        self.stack.pop()

pages = ['index.html', 'm.html', 'resume.html']
refs = []
for page in pages:
    check = Check()
    check.feed((ROOT / page).read_text())
    assert not check.stack, (page, check.stack)
    refs += check.refs
for ref in refs:
    if ref.startswith(('http:', 'https:', '#', 'mailto:', 'tel:', 'data:')):
        continue
    path = ref.split('?')[0].split('#')[0]
    assert not path or (ROOT / path).exists(), f'Missing asset: {path}'
# 모바일 화면이 index.html에서 읽어 오는 사례가 실제로 있는지 확인
import re
mobile, desktop = (ROOT / 'm.html').read_text(), (ROOT / 'index.html').read_text()
for case in re.findall(r'data-case="([\w-]+)"', mobile):
    assert f'id="{case}"' in desktop, f'Missing case for mobile: {case}'
palette = [re.findall(r'--c-(?:main|\d):#\w+', (ROOT / f).read_text()) for f in ('style.css', 'm.css')]
assert palette[0] and palette[0] == palette[1], 'Section colors differ between style.css and m.css'
import subprocess, sys
subprocess.run([sys.executable, str(ROOT.parent / 'scripts/sync_mobile.py'), '--check'], check=True)
subprocess.run([sys.executable, str(ROOT.parent / 'scripts/build_resume.py'), '--check'], check=True)
import hashlib
resume = ''.join(re.sub(r'\?v=\d+', '', (ROOT / f).read_text()) for f in ('resume.html', 'resume.css'))
assert hashlib.sha256(resume.encode()).hexdigest() == (ROOT.parent / 'scripts/resume_pdf.sha256').read_text().strip(), 'resume.pdf가 이전 내용입니다. node scripts/build_resume_pdf.js 를 실행하세요.'
records = json.loads((ROOT / 'project-records.json').read_text())
assert len({r['id'] for r in records}) == len(records), 'Duplicate project IDs'
assert all(r['month'] is None or 1 <= r['month'] <= 12 for r in records)
assert all(set(r['tags']) <= {'PM/PL', 'AX/DX', 'UI/UX'} for r in records)
assert sum(bool(r['featured']) for r in records) > 0
print(f'PASS: HTML nesting, unique IDs, local references ({len(pages)} pages), {len(records)} project records')
