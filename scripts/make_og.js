// 링크 공유 이미지(dist/assets/og-2.jpg)를 만듭니다. 로컬 서버(4173)가 켜진 상태에서 node scripts/make_og.js
// 내용을 바꾸면 파일 이름의 숫자를 올리고 index.html·m.html의 og:image도 고칩니다(카톡이 이전 이미지를 저장해 두기 때문).
// 공유 이미지: 카톡(2:1로 위아래가 조금 잘림)에서도 글자가 크게 읽히도록 큰 문구 + 상반신 사진
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
  await p.goto('http://localhost:4173/m.html');
  await p.evaluate(async () => {
    const keep = [...document.querySelectorAll('link[rel=stylesheet]')].filter(l => /font|pretendard/i.test(l.href)).map(l => l.outerHTML).join('');
    const faces = [...document.styleSheets].flatMap(s => { try { return [...s.cssRules].filter(r => r.type === 5).map(r => r.cssText.replace(/url\("?([^")]+)"?\)/g, (m, u) => `url("${new URL(u, s.href || location.href)}")`)); } catch (e) { return []; } }).join('');
    document.head.innerHTML = keep + `<style>${faces}
*{margin:0;box-sizing:border-box}html,body{width:1200px;height:630px;overflow:hidden;background:#1a1b1f;color:#fff;font-family:'Pretendard Variable',Pretendard,sans-serif}
canvas{position:absolute;inset:0}
img{position:absolute;right:-104px;top:44px;height:1290px;filter:grayscale(1) contrast(1.04)}
.t{position:absolute;left:72px;top:0;height:630px;display:flex;flex-direction:column;justify-content:center}
.n{font-size:28px;font-weight:700;letter-spacing:.05em}
.k{margin-top:46px;font-size:40px;font-weight:300;letter-spacing:-.04em;color:#c9ccd3}
h1{margin-top:8px;font-size:84px;line-height:1.2;font-weight:700;letter-spacing:-.055em}h1 em{font-style:normal;color:#4088ff}
.r{margin-top:36px;font-size:28px;font-weight:600;letter-spacing:.04em}.r i{font-style:normal;font-weight:400;color:#6b6f79;margin:0 10px}</style>`;
    document.documentElement.removeAttribute('class'); document.documentElement.removeAttribute('style');
    document.body.innerHTML = `<canvas width="1200" height="630"></canvas><img src="/assets/profile-cutout.webp"><div class="t"><p class="n">KIM SEUNG HYUN</p><p class="k">18년 UX 경험으로,</p><h1>인간의 언어를<br>AI의 언어로<br>통역하는 <em>AX리더.</em></h1><p class="r">AX<i>/</i>DX<i>/</i>UX<i>/</i>PM</p></div>`;
    await document.querySelector('img').decode();
    await document.fonts.ready;
    const x = document.querySelector('canvas').getContext('2d'), cx = 925, cy = 300, R = 270;
    for (let i = 6; i < 1200; i += 12) for (let j = 3; j < 630; j += 12) {
      const dx = i - cx, dy = j - cy, m = Math.hypot(dx, dy) || 1, q = m < R ? Math.pow(Math.sin(Math.PI * Math.min(1, m / R)), 1.3) : 0, k = q * 9;
      x.fillStyle = q > .03 ? `rgba(${230 - 166 * q | 0},${235 - 99 * q | 0},255,${.1 + q * .75})` : 'rgba(255,255,255,.07)';
      x.beginPath(); x.arc(i + dx / m * k, j + dy / m * k, .9 + q * 1.7, 0, 7); x.fill();
    }
  });
  await p.waitForTimeout(700);
  await p.screenshot({ path: path.join(__dirname, '../dist/assets/og-2.jpg'), type: 'jpeg', quality: 92 });
  await b.close();
})();
