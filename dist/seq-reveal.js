// 방법론·대표 작업·AX 수행 범위·하단 영역의 순차 등장: 묶음 상단이 화면 85% 위로 올라오면 요소가 순서대로(90ms 간격)
// 흐림·투명·아래에서 떠오르고, 묶음이 화면 아래로 완전히 내려가면(보이지 않을 때) 다시 숨겨 다음에 또 재생합니다.
// 데스크톱(761px 이상)·동작 줄이기 해제 상태에서만 동작하며, 그 외에는 일반 흐름으로 바로 보입니다.
const reduced=matchMedia('(prefers-reduced-motion: reduce)'),wide=matchMedia('(min-width: 761px)');
const defs=[
 ['#method','.methodology-heading .kicker,.methodology-heading h2,.methodology-heading>p,.method-stage,.method-detail'],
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
