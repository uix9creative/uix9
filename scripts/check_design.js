// 디자인 스타일 가이드(docs/DESIGN_GUIDE.md) 자동 점검: 기준 화면 1920×1080(인자로 1440 등 지정 가능)에서 각 영역의 제목 위치·제목→본문 간격·글자 크기 단계를 확인합니다.
// 사용: python3 -m http.server 4173 --directory dist 실행 후 node scripts/check_design.js
const {chromium}=require('playwright');
const SCALE=[12,13,14,15,16,17,18,20,21,22,23,26,30,32,34,42,48,58,84];
const [VW,VH]=(process.argv[2]||'1920x1080').split('x').map(Number);
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:VW,height:VH}})).newPage();
await p.goto('http://localhost:4173/');await p.waitForTimeout(1500);
const ids=await p.evaluate(()=>[...document.querySelectorAll('.dot-nav a[data-target]')].map(a=>a.dataset.target).filter(x=>x!=='top'&&x!=='closing'));/* 메인·마무리(CONTACT)는 제목 배치 대상이 아님 */
let fail=0;
for(const id of ids){await p.evaluate(id=>document.querySelector('.dot-nav a[data-target="'+id+'"]').click(),id);await p.waitForTimeout(2800);
 const r=await p.evaluate(([id,SCALE])=>{const s=document.getElementById(id),h2=s.querySelector('h2'),k=s.querySelector('.kicker');const out=[];
  const kr=k.getBoundingClientRect(),hr=h2.getBoundingClientRect();
  // 좌우 여백 기준: 내용 폭(스크롤바 자리 제외)의 5% (1700px 이상은 내용 폭 1500px 가운데 정렬). 1440 창에서 스크롤바 자리가 있으면 71, 없으면 72.
  const cw=document.documentElement.clientWidth,X=Math.round(innerWidth>=1700?Math.max(cw*.05,(innerWidth-1500)/2):cw*.05),near=(a,b)=>Math.abs(Math.round(a)-b)<=1;
  if(!near(kr.left,X)||!near(kr.top,80))out.push(`영문 소제목 위치 ${Math.round(kr.left)},${Math.round(kr.top)} (기준 ${X},80)`);
  if(!near(hr.left,X)||!near(hr.top,117))out.push(`제목 위치 ${Math.round(hr.left)},${Math.round(hr.top)} (기준 ${X},117)`);
  if(getComputedStyle(h2).fontSize!=='48px')out.push('제목 크기 '+getComputedStyle(h2).fontSize);
  const t=h2.closest('.resume-title');if(t&&!t.classList.contains('lead-title')){let n=t.nextElementSibling;while(n&&!n.offsetParent)n=n.nextElementSibling;if(n){const g=Math.round(n.getBoundingClientRect().top-hr.bottom);if(g!==42)out.push('제목→본문 간격 '+g+'px (기준 42)')}}
  const bad=new Set();s.querySelectorAll('*').forEach(e=>{if(!e.offsetParent||e.closest('.sw-tools')||(e.classList.contains('tg')&&getComputedStyle(e).fontSize==='11px')/* 주요 프로젝트 태그는 11px 예외(사용자 지시 2026-12-03) */||![...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim()))return; /* 기술 스택 도구명은 칸 폭에 맞춘 자동 크기라 제외 */const f=parseFloat(getComputedStyle(e).fontSize);if(!SCALE.includes(f))bad.add(f+'px「'+e.textContent.trim().slice(0,10)+'」')});
  if(bad.size)out.push('단계 밖 글자 크기: '+[...bad].slice(0,6).join(', '));
  const frac=new Set();s.querySelectorAll('*').forEach(e=>{if(!e.offsetParent||![...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim()))return;const f=parseFloat(getComputedStyle(e).fontSize);if(Math.abs(f-Math.round(f))>0.001)frac.add(f+'px')});
  if(frac.size)out.push('소수점 글자 크기(정수여야 함): '+[...frac].join(', '));
  for(const l of s.querySelectorAll('[role=tablist]')){const e=l.lastElementChild.getBoundingClientRect().right-l.getBoundingClientRect().right;if(e>1)out.push('탭이 본문 너비를 넘침 '+Math.round(e)+'px')}
  if(!getComputedStyle(s).getPropertyValue('--section-accent').trim())out.push('영역 색(--section-accent) 없음');
  return out},[id,SCALE]);
 if(r.length){fail++;console.log('✗',id,'\n  - '+r.join('\n  - '))}else console.log('✓',id)}
console.log(`\n[${VW}×${VH}] `+(fail?`${fail}개 영역이 가이드와 다릅니다.`:'모든 영역이 가이드와 일치합니다.'));await b.close();process.exit(fail?1:0)})();
