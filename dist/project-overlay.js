// 상세 프로젝트 전체 화면 팝업: 목록에서 상세가 있는 행을 누르면 페이지를 옮기지 않고 화면 전체를 덮는 팝업으로 상세를 보여 줍니다.
// 빠르게 열리도록 본문을 다 불러온 뒤(첫 화면 연출이 끝난 뒤 쉬는 시간에 하나씩) 상세 페이지를 숨겨 둔 팝업 안에 미리 불러 둡니다. 누르면 숨김만 풀어 바로 보여 줍니다.
// 열 때마다 상세 페이지에 'pj-reset'을 보내 맨 위·처음 상태로 되돌립니다(같은 iframe을 다시 쓰므로 방문 기록도 쌓이지 않음).
// 닫으면(× 버튼·목록으로 이동·Esc·브라우저 뒤로 가기) 효과 없이 바로 숨기고, 본문은 처음 있던 스크롤 위치 그대로입니다.
// 상세 페이지 주소(project-*.html)는 그대로 열어도 단독 페이지로 동작합니다.
(()=>{const links=[...document.querySelectorAll('a.mp-link[href^="project-"]')];if(!links.length)return;
 const root=document.documentElement,frames=new Map();let cur=null,from=null,pushed=false,closing=false;
 const host=document.createElement('div');host.className='pj-overlay';host.setAttribute('role','dialog');host.setAttribute('aria-modal','true');host.setAttribute('aria-label','프로젝트 상세');document.body.appendChild(host);
 // 미리 불러오기: 링크마다 iframe 하나(숨김 상태로 화면 크기에 맞춰 그려 둠)
 const load=href=>{if(frames.has(href))return frames.get(href);const f=document.createElement('iframe');f.title='프로젝트 상세';f.src=href+(href.includes('?')?'&':'?')+'embed=1';f.tabIndex=-1;host.appendChild(f);const rec={f,ready:false};f.addEventListener('load',()=>{rec.ready=true},{once:true});frames.set(href,rec);return rec};
 // 2026-12-10: 한꺼번에 불러오면 첫 화면 연출(배경 점 격자가 숨 쉬기 시작하는 구간)이 끊겨 보여, 연출이 끝난 뒤 쉬는 시간에 하나씩 차례로 불러옵니다.
 const idle=fn=>window.requestIdleCallback?requestIdleCallback(fn,{timeout:2000}):setTimeout(fn,200);
 const preload=()=>{const q=[...new Set(links.map(a=>a.getAttribute('href')))];const next=()=>{const href=q.shift();if(!href)return;if(frames.has(href))return next();const rec=load(href);const go=()=>setTimeout(()=>idle(next),250);if(rec.ready)go();else rec.f.addEventListener('load',go,{once:true})};idle(next)};
 // 2026-12-18: 처음 접속할 때 배경 영상 받기·스크롤 전환과 겹치지 않도록, 배경 영상을 다 받은 뒤('bg-videos-ready') 시작합니다. 주요 프로젝트 목록이 가까워지면 기다리지 않고 바로 시작하고, 행에 마우스를 올리면 그 상세를 먼저 불러옵니다.
 let began=false;const begin=()=>{if(began)return;began=true;preload()};
 const start=()=>{if(window.__bgVideosReady)setTimeout(begin,500);else{addEventListener('bg-videos-ready',()=>setTimeout(begin,500),{once:true});setTimeout(begin,30000)}
  const sec=document.querySelector('#project-records');if(sec&&window.IntersectionObserver){const io=new IntersectionObserver(es=>{if(es.some(e=>e.isIntersecting)){io.disconnect();begin()}},{rootMargin:'100% 0px'});io.observe(sec)}};
 links.forEach(a=>a.addEventListener('pointerenter',()=>load(a.getAttribute('href')),{once:true}));
 if(document.readyState==='complete')start();else addEventListener('load',start,{once:true});
 const others=()=>[...document.body.children].filter(n=>n!==host&&n.tagName!=='SCRIPT');
 // 보여 주기: 상세 페이지에 처음 상태로 되돌리라고 알리고, 되돌렸다는 답('pj-ready')을 받으면 숨김을 풉니다(답이 없으면 0.2초 뒤).
 const reveal=rec=>{let done=false;const on=()=>{if(done||cur!==rec)return;done=true;host.classList.remove('is-wait');rec.f.classList.add('is-on');host.classList.add('is-open');rec.f.focus()};rec.on=on;rec.f.contentWindow&&rec.f.contentWindow.postMessage('pj-reset','*');setTimeout(on,200)};
 // 스크롤 막대 자리(팝업이 덮지 못하는 오른쪽 띠)를 그 순간 화면 배경에 어두운 여백을 겹친 색으로 칠해, 밝은 영역·어두운 영역 어디서 열어도 여백과 이어져 보이게 합니다.
 const gutter=()=>{let el=document.elementFromPoint(Math.max(0,root.clientWidth-30),innerHeight/2),c=[247,247,247];while(el){const m=getComputedStyle(el).backgroundColor.match(/[\d.]+/g);if(m&&(m.length<4||+m[3]>.5)){c=m.slice(0,3).map(Number);break}el=el.parentElement}root.style.setProperty('--pj-gutter','rgb('+c.map((v,i)=>Math.round(v*.4+[10,11,14][i]*.6)).join(',')+')')};
 const open=(href,link)=>{from=link;closing=false;gutter();const rec=load(href);cur=rec;root.classList.add('pj-lock');others().forEach(n=>n.inert=true);
  try{history.pushState({pjOverlay:1},'');pushed=true}catch(e){pushed=false}
  if(rec.ready)reveal(rec);else{host.classList.add('is-wait');rec.f.addEventListener('load',()=>{if(cur===rec)reveal(rec)},{once:true})}};
 const finish=()=>{if(!cur)return;host.classList.remove('is-open','is-wait');cur.f.classList.remove('is-on');cur=null;others().forEach(n=>n.inert=false);root.classList.remove('pj-lock');from&&from.focus({preventScroll:true})};
 // 닫기 요청: 열 때 넣어 둔 기록이 있으면 뒤로 가기로 지워(popstate에서 닫힘) 브라우저 뒤로 가기와 동작을 맞춥니다.
 const close=()=>{if(closing||!cur)return;closing=true;if(pushed){pushed=false;history.back()}else finish()};
 addEventListener('popstate',()=>{if(cur){pushed=false;closing=true;finish()}});
 links.forEach(a=>{const href=a.getAttribute('href');a.addEventListener('pointerenter',()=>load(href),{once:true});a.addEventListener('focus',()=>load(href),{once:true});
  a.addEventListener('click',e=>{if(e.metaKey||e.ctrlKey||e.shiftKey||e.button!==0)return;e.preventDefault();open(href,a)})});
 host.addEventListener('click',e=>{if(e.target===host&&cur)close()}); // 팝업 바깥의 어두운 여백을 누르면 닫힘
 addEventListener('keydown',e=>{if(cur&&e.key==='Escape'){e.preventDefault();close()}});
 addEventListener('message',e=>{if(!cur||e.source!==cur.f.contentWindow)return;if(e.data==='pj-close')close();else if(e.data==='pj-ready'&&cur.on)cur.on()});
})();
