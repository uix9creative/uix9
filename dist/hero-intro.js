// 첫 진입 연출(새로고침할 때마다): 상단 이름 → 제목 글자가 한 줄씩 흐림에서 선명하게 떠오름 → AX리더 점 → 역할·인적 사항 → 사진 → 배경 선.
// 2026-12-04 사용자 지시: 전체 속도 1.5배(시간 값 ÷1.5, CSS 전환 시간도 같은 비율), 사진은 인적 사항 직후로 앞당김.
// <head>의 짧은 스크립트가 html에 hero-intro 클래스를 붙여 첫 화면을 숨겨 두며, 스크립트가 실패해도 CSS가 5초 뒤 모두 보이게 합니다.
const root=document.documentElement;
const h1=document.querySelector('.hero-revised .hero-statement');
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const add=c=>root.classList.add(c);
function finish(){root.classList.remove('hero-intro','intro-bg','intro-text','intro-portrait','intro-role','intro-facts','intro-bgfade')}
// 제목 글자를 한 글자씩 감쌉니다(공백은 그대로). 화면 낭독기는 aria-label의 원문을 읽습니다.
function split(){
 h1.setAttribute('aria-label',[...h1.children].filter(e=>e.tagName==='SPAN').map(e=>e.textContent.trim()).join(' '));
 [...h1.children].filter(e=>e.tagName==='SPAN').forEach((line,li)=>{let i=0;
  const walker=document.createTreeWalker(line,NodeFilter.SHOW_TEXT),nodes=[];let n;while((n=walker.nextNode()))nodes.push(n);
  nodes.forEach(node=>{const frag=document.createDocumentFragment();for(const ch of node.textContent){if(/\s/.test(ch)){frag.append(ch);continue}const s=document.createElement('span');s.className='hc';s.setAttribute('aria-hidden','true');s.style.setProperty('--d',`${li*173+i*30}ms`);s.textContent=ch;frag.append(s);i++}node.replaceWith(frag)});
  const dot=line.querySelector('.ax-dot');if(dot)dot.style.setProperty('--d',`${li*173+i*30+253}ms`)});
}
// AX리더 위로 빛줄기가 한 번 지나갑니다. 글자 분리를 먼저 원래 글자로 되돌려(색이 같아 눈에 띄지 않음) 글자 모양대로 빛이 지나가게 합니다.
function shine(){const em=h1&&h1.querySelector('.ax-leader');if(!em||reduced)return;if(em.querySelector('.hc'))em.textContent=em.textContent;em.classList.remove('ax-shine');void em.offsetWidth;em.classList.add('ax-shine');em.addEventListener('animationend',()=>em.classList.remove('ax-shine'),{once:true})}
async function run(){
 await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))); // 숨김 상태를 한 번 그린 뒤 배경을 서서히 표시
 add('intro-bg');
 try{await Promise.race([document.fonts?.ready,sleep(500)])}catch{}
 split();void h1.offsetWidth;await sleep(80);
 add('intro-text');
 await sleep(733);add('intro-role');await sleep(167);add('intro-facts');
 await sleep(100);add('intro-portrait'); // 사진은 인적 사항 직후(이전 600ms → 100ms로 앞당김)
 await sleep(200);add('intro-bgfade'); // 배경 선은 사진이 선명해지는 동안 서서히
 await sleep(600);shine();
 await sleep(300);document.dispatchEvent(new Event('hero-intro-done')); // 빛이 지나간 직후 점 격자(hero-grid.js)가 AX 가운데에서 큰 물결을 한 번 퍼뜨림(12-04, 종료 시점보다 0.7초 앞당김)
 await sleep(700);finish();
}
// 빛은 이후 6초마다 반복합니다(비주얼 영역이 화면에 보이고 탭이 활성일 때만).
function loop(){if(!h1||reduced)return;const hero=h1.closest('.hero-revised');setInterval(()=>{if(document.hidden)return;const r=hero.getBoundingClientRect();if(r.bottom>innerHeight*.3&&r.top<innerHeight*.5)shine()},6000)}
if(root.classList.contains('hero-intro')){if(reduced||!h1)finish();else run().catch(()=>{add('intro-text');finish()}).then(loop)}
else if(h1&&!reduced){setTimeout(shine,700);loop()} // 재방문: 등장 연출 없이 빛만
