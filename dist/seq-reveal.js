// 대표 작업·AX 수행 범위·하단 영역의 순차 등장: 묶음 상단이 화면 85% 위로 올라오면 요소가 순서대로(90ms 간격)
// 흐림·투명·아래에서 떠오르고, 묶음이 화면 아래로 완전히 내려가면(보이지 않을 때) 다시 숨겨 다음에 또 재생합니다.
// 데스크톱(761px 이상)·동작 줄이기 해제 상태에서만 동작하며, 그 외에는 일반 흐름으로 바로 보입니다.
const reduced=matchMedia('(prefers-reduced-motion: reduce)'),wide=matchMedia('(min-width: 761px)');
const defs=[
 ['.product-intro',':scope>*'],
 ['#aiops-work .story-meta',':scope>div'],
 ['#aiops-work .aiops-art','.aiops-art-copy,.aiops-service-map>div,.aiops-small-screens>div'],
 ['.health-story','.story-meta>div,.project-art'],
 ['.two-stories',':scope>article'],
 ['.work-contact-sheet',':scope>img'],
 ['.archive-reference',':scope>*'],
 ['.agent-scope','.section-label,.agent-heading h2,.agent-heading p,.agent-group,.agent-toolchain'],
 ['.resume-footer',':scope>div>*']
];
const groups=defs.map(([g,q])=>{const el=document.querySelector(g);return el&&{el,items:[...el.querySelectorAll(q)],shown:null}}).filter(Boolean);
let active=null,queued=false;
function setup(on){active=on;groups.forEach(g=>{g.shown=null;g.items.forEach((n,i)=>{n.classList.toggle('sq-item',on);n.classList.remove('sq-on');if(on){n.classList.remove('reveal');n.style.setProperty('--sq-d',`${Math.min(i,10)*90}ms`)}})})}
function set(g,show){g.items.forEach(n=>{if(!show){n.style.transition='none';n.classList.remove('sq-on');void n.offsetWidth;n.style.transition=''}else n.classList.add('sq-on')});g.shown=show}
function update(){queued=false;const on=wide.matches&&!reduced.matches;if(on!==active)setup(on);if(!on)return;const h=innerHeight,bottom=scrollY+h>=document.documentElement.scrollHeight-4;
 groups.forEach(g=>{const top=g.el.getBoundingClientRect().top;if(g.shown!==true&&(top<h*.85||bottom&&top<h))set(g,true);else if(g.shown!==false&&top>h)set(g,false)})}
function request(){if(!queued){queued=true;requestAnimationFrame(update)}}
addEventListener('scroll',request,{passive:true});addEventListener('resize',request,{passive:true});reduced.addEventListener('change',request);wide.addEventListener('change',request);update();

// 주요 프로젝트·수상/강의/교육·보유 기술 행 등장(경력처럼 한 줄씩 아래에서 위로): 행이 화면 88% 지점까지 올라오면 0.65초 동안 떠오르고,
// 같은 순간에 들어온 행들은 75ms 간격으로 차례로 재생합니다. 화면 아래로 다시 내려가면(위로 스크롤) 숨겨 두었다가 다음에 또 재생합니다.
// motion.js의 예전 등장 효과(.reveal/.visible)가 먼저 행을 보이게 만들어 이 효과를 가리므로, 대상 행에서는 그 클래스를 뗍니다.
// 숨김 상태 행은 아래로 40px 내려가 있으므로 원래 위치(−40px) 기준으로 판단합니다(고정된 화면 맨 아래 행이 영영 안 나타나는 문제 방지).
// 접혀 있는(보이지 않는) 행은 건너뛰고, 펼치는 순간 화면 안에 있으면 그때 차례로 재생합니다.
(()=>{const sel='#career .resume-title>.kicker,#career .resume-title>h2,#career .career-record,#career .career-sub,#method .methodology-heading .kicker,#method .methodology-heading h2,#method .methodology-heading>p,#method .method-step,#method .method-panel,#project-records .resume-title>*,#project-records .mp-row,#project-records .mp-toggle,#awards .resume-title>*,#awards .mp-row,#awards .mp-toggle,.tools-section .resume-title>*,.tools-section .sw-group,.tools-section .skill-legend li';
const els=[...document.querySelectorAll(sel)];if(!els.length)return;let on=null,queued=false,next=0;
const setup=v=>{on=v;els.forEach(e=>{e.classList.toggle('rr',v);e.classList.remove('rr-on');e.style.removeProperty('--rr-d');if(v)e.classList.remove('reveal','visible')})};
const hide=e=>{e.style.transition='none';e.classList.remove('rr-on');void e.offsetWidth;e.style.transition=''};
function update(){queued=false;const v=wide.matches&&!reduced.matches;if(v!==on)setup(v);if(!v)return;const h=innerHeight,now=performance.now();if(next<now)next=now;
 for(const e of els){if(!e.offsetParent)continue;const b=e.getBoundingClientRect(),shown=e.classList.contains('rr-on'),dy=shown?0:40,r={top:b.top-dy,bottom:b.bottom-dy};
  if(!shown&&r.bottom<0){e.style.setProperty('--rr-d','0ms');e.classList.add('rr-on');continue}
  if(!shown&&(r.top<h*.88||r.bottom<h-8)){const d=Math.min(next-now,900);e.style.setProperty('--rr-d',Math.round(d)+'ms');e.classList.add('rr-on');next=now+d+75}
  else if(shown&&r.top>h){hide(e)}}}
function request(){if(!queued){queued=true;requestAnimationFrame(update)}}
addEventListener('scroll',request,{passive:true});addEventListener('resize',request,{passive:true});document.addEventListener('click',e=>{if(e.target.closest('.mp-toggle'))setTimeout(request,30)});update()})();
