// 배경 영상(학력·리더십·투자 승인·수상 성과·해외·AX 수상): 그 화면이 실제로 보일 때만 재생하고, 가려지거나 탭이 숨겨지거나 동작 줄이기 설정이면 멈춥니다.
// 2026-12-18 수정 두 가지
// 1) 지나간 화면의 영상이 뒤에서 계속 재생되던 문제: 화면들이 위로 겹쳐 쌓이는 구조라 '화면 안에 있음'만으로는 가려진 영상도 재생됐습니다(끝까지 내려가면 6개 동시 재생).
//    이제 화면의 위에서 아래까지 다섯 지점에서 맨 위에 보이는 영역을 확인해, 그 영역의 영상만 재생합니다.
// 2) 처음 접속할 때 영상 6개(약 13MB)를 한꺼번에 받던 문제: 첫 화면 연출이 끝난 뒤 화면 순서대로 하나씩 끝까지 받고(지금 보이는 영상은 순서와 관계없이 바로),
//    다 받은 영상만 재생해 받는 도중 끊기지 않게 합니다. 모두 받으면 'bg-videos-ready'를 알려 상세 페이지 미리 불러오기(project-overlay.js)가 그 뒤에 시작됩니다.
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const items=[['.education-work-video','#education'],['.cert-work-video','#certifications'],['.cert-work-video-2','#certifications-2'],['.cert-work-video-3','#certifications-3'],['.overseas-work-video','#overseas'],['.award-work-video','#ax-award']].map(([vs,ss])=>({video:document.querySelector(vs),sec:document.querySelector(ss),visible:false,state:0})).filter(it=>it.video&&it.sec);
let busy=false,queued=false,announced=false;
const announce=()=>{if(announced)return;announced=true;window.__bgVideosReady=true;dispatchEvent(new Event('bg-videos-ready'))};
const shown=it=>getComputedStyle(it.video).display!=='none';
const sync=it=>{if(it.visible&&!document.hidden&&!reduced.matches&&it.state===2)it.video.play().catch(()=>{});else it.video.pause()};
// state 0=받기 전, 1=받는 중, 2=재생 가능
const fetchOne=(it,fromQueue)=>{if(it.state)return;it.state=1;const s=it.video.querySelector('source'),src=s?s.getAttribute('src'):it.video.currentSrc;
 const ready=()=>{if(it.state===2)return;it.state=2;sync(it)},next=()=>{if(fromQueue){busy=false;pump()}};
 it.video.addEventListener('canplay',ready,{once:true});
 fetch(src).then(r=>{if(!r.ok)throw 0;return r.blob()}).then(b=>{it.video.src=URL.createObjectURL(b);it.video.load();next()})
  .catch(()=>{it.video.preload='auto';it.video.load();setTimeout(ready,4000);next()})};
const pump=()=>{if(!queued||busy)return;const it=items.find(i=>!i.state&&shown(i));if(!it){setTimeout(announce,300);return}busy=true;fetchOne(it,true)};
// 실제로 보이는 영역 확인(스크롤·크기 변경 때 0.12초 간격으로)
const topSections=()=>{const w=innerWidth,h=innerHeight,s=new Set();[.02,.2,.5,.8,.98].forEach(f=>{const el=document.elementsFromPoint(w/2,h*f).find(e=>e.tagName==='SECTION'&&e.id);if(el)s.add(el)});return s};
let timer=0;
const check=()=>{timer=0;const s=topSections();items.forEach(it=>{const v=s.has(it.sec);if(v===it.visible)return;it.visible=v;if(v&&!reduced.matches)fetchOne(it,false);sync(it)})};
const request=()=>{if(!timer)timer=setTimeout(check,120)};
items.forEach(it=>{it.video.muted=true;it.video.controls=false});
addEventListener('scroll',request,{passive:true});addEventListener('resize',request);
document.addEventListener('visibilitychange',()=>items.forEach(sync));
reduced.addEventListener('change',()=>items.forEach(it=>{if(it.visible&&!reduced.matches)fetchOne(it,false);sync(it)}));
// 순서대로 받기 시작: 첫 화면 연출이 끝난 뒤. 동작 줄이기·데이터 절약 설정에서는 미리 받지 않고 화면에 보일 때만 받습니다.
const conn=navigator.connection;
const start=()=>{check();if(reduced.matches||(conn&&conn.saveData)||!items.length){announce();return}setTimeout(()=>{queued=true;pump()},document.documentElement.classList.contains('hero-intro')?3200:300)};
if(document.readyState==='complete')start();else addEventListener('load',start,{once:true});
