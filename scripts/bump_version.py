#!/usr/bin/env python3
"""dist/index.html이 불러오는 로컬 CSS·JS 주소의 ?v= 값을 현재 시각으로 바꿉니다.
미리보기·배포 전에 실행해 브라우저가 이전 파일을 캐시에서 쓰지 않도록 합니다."""
import re, time, pathlib
p = pathlib.Path(__file__).resolve().parent.parent / 'dist' / 'index.html'
s = p.read_text(encoding='utf-8')
stamp = time.strftime('%Y%m%d%H%M%S')
def repl(m):
    attr, path = m.group(1), m.group(2)
    return f'{attr}="{path}?v={stamp}"'
s2 = re.sub(r'(src|href)="((?!https?:)[^"?]+\.(?:js|css))(?:\?v=[^"]*)?"', repl, s)
p.write_text(s2, encoding='utf-8')
print('version', stamp, sum(1 for _ in re.finditer(r'\?v=' + stamp, s2)), 'files')
