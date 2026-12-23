// 장면 단위 스크롤(2026-12-04 사용자 요청, 데스크톱 전용)
// - 휠·터치패드·키보드로 한 번 내리면 다음 장면(흰 화면 → 어두운 화면 → 다음 흰 화면 …)까지 자동으로 이동합니다.
// - 빠르게 훑어보기(2026-12-23 사용자 요청): 이동 중에도 새 입력을 바로 받습니다. 서서히 줄어드는 터치패드 관성만 무시합니다.
//   · 반대 방향 → 즉시 되돌아감  · 0.2초 이상 쉬었다가 다시 입력 → 한 장면 더
//   · 마우스 휠을 멈추지 않고 계속 굴림 → 8칸마다 한 장면 더  · 터치패드를 다시 밀거나 계속 끌고 있음 → 한 장면 더
//   · 같은 방향으로 이어서 넘길 때는 장면 사이에 최소 0.45초를 둡니다(2026-12-23: 너무 빨라 어색하다는 의견 반영). 그보다 일찍 들어온 입력은 버리지 않고 하나만 기억했다가 이어 갑니다.
// - '더보기'로 펼친 긴 장면 안에서는 일반 스크롤로 읽고, 끝에 닿으면 다음 장면으로 넘어갑니다.
// - 모바일·태블릿(760px 이하)·동작 줄이기·터치 전용 기기에서는 동작하지 않습니다(일반 스크롤 유지).
// - 되돌리기: index.html에서 이 스크립트 태그 한 줄을 빼면 이전 방식으로 돌아갑니다(백업 커밋 ef051ec).
(()=>{
 const QUIET=200,MIN_MS=750,MAX_MS=1100,FAST_MS=700,NOTCHES=8,GAP_MS=450;
 const wide=matchMedia('(min-width: 761px)'),reduced=matchMedia('(prefers-reduced-motion: reduce)'),fine=matchMedia('(hover:hover) and (pointer:fine)');
 const on=()=>wide.matches&&!reduced.matches&&fine.matches;
 // 붙어 있는(sticky) 장면은 offsetTop이 스크롤에 따라 바뀌므로, 부모 위치 + 앞 형제 높이 합으로 원래 흐름 위치를 구합니다.
 const absTop=e=>{let y=0;for(let n=e;n;n=n.offsetParent)y+=n.offsetTop;return y};
 const flowTop=e=>{let y=absTop(e.parentElement);for(let n=e.parentElement.firstElementChild;n&&n!==e;n=n.nextElementSibling)y+=n.offsetHeight;return y};
 const maxY=()=>Math.max(0,document.documentElement.scrollHeight-innerHeight);
 // 멈춤 지점과 자유 스크롤 구간을 매번 새로 계산합니다(더보기 펼침·창 크기 변경에도 맞도록).
 const layout=()=>{const vh=innerHeight,M=maxY(),stages=[...document.querySelectorAll('.resume-foreground>.expertise-education-stage,.resume-foreground>.shutter-stage')];
  const stops=[0],free=[];
  stages.forEach(st=>{const A=flowTop(st),rev=parseFloat(getComputedStyle(st).getPropertyValue('--rev'))||0;
   // 펼친 장면: 흰 화면 내용이 화면보다 길면 그 끝까지는 일반 스크롤(자유 구간), 이후 어두운 화면이 완전히 드러나는 지점에서 다시 멈춥니다.
   const fg=st.querySelector('.stage-fg')||st.firstElementChild,extra=st.querySelector('section.is-open')?Math.max(0,(fg?fg.offsetHeight:0)-vh):0;
   stops.push(A);if(extra>40){free.push([A,A+extra]);stops.push(A+extra)}if(rev>0)stops.push(A+rev)});
  stops.push(M);
  const s=[...new Set(stops.map(v=>Math.round(Math.max(0,Math.min(M,v)))))].sort((a,b)=>a-b).filter((v,i,a)=>!i||v-a[i-1]>40);
  return {stops:s,free}};
 let animating=false,raf=0,goal=0,goneAt=-1e9;
 const ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2,easeOut=t=>1-Math.pow(1-t,2.4);
 // 이미 이동 중이면(fast) 멈칫하지 않도록 바로 빠르게 출발하는 움직임으로 이어 갑니다.
 const go=y=>{const fast=animating,from=scrollY,dist=y-from;if(Math.abs(dist)<2)return;
  const dur=fast?FAST_MS:Math.min(MAX_MS,Math.max(MIN_MS,MIN_MS+Math.abs(dist)/innerHeight*120)),t0=performance.now(),e=fast?easeOut:ease;goneAt=t0;goal=y;animating=true;cancelAnimationFrame(raf);
  // 이동 중에 다른 코드가 화면 위치를 옮기면(펼친 영역이 지나간 뒤 자동으로 접히며 문서 길이가 줄어드는 경우) 그만큼 기준을 함께 옮겨, 예전 좌표로 덮어써서 화면이 튀는 일을 막습니다.
  let last=from,shift=0;
  const step=now=>{const cur=scrollY;if(Math.abs(cur-last)>2){shift+=cur-last;goal+=cur-last}const t=Math.min(1,Math.max(0,(now-t0)/dur));scrollTo({top:Math.round(from+shift+dist*e(t)),behavior:'instant'});last=scrollY;if(t<1)raf=requestAnimationFrame(step);else animating=false};
  raf=requestAnimationFrame(step)};
 const target=(dir,y)=>{const {stops}=layout();if(dir>0){for(const s of stops)if(s>y+2)return s;return null}for(let i=stops.length-1;i>=0;i--)if(stops[i]<y-2)return stops[i];return null};
 const inFree=(dir)=>{const y=scrollY;return layout().free.some(([a,b])=>dir>0?(y>=a-1&&y<b-1):(y>a+1&&y<=b+1))};
 const blocked=e=>{if(document.querySelector('.pj-overlay.is-open,dialog[open]'))return true;
  // 안쪽에 따로 스크롤되는 상자가 있으면 그 상자가 먼저 스크롤되도록 둡니다.
  for(let n=e.target instanceof Element?e.target:null;n&&n!==document.body;n=n.parentElement){const cs=getComputedStyle(n);if(/(auto|scroll)/.test(cs.overflowY)&&n.scrollHeight>n.clientHeight+1){const d=e.deltaY||0;if((d>0&&n.scrollTop+n.clientHeight<n.scrollHeight-1)||(d<0&&n.scrollTop>0))return true}}return false};
 // 이동: 같은 방향으로 이어 가면 지금 향하던 지점의 다음, 반대 방향이면 지금 위치에서 바로 앞 지점으로 갑니다.
 let dirNow=0,wait=0;
 const move=(dir,e)=>{clearTimeout(wait);const left=GAP_MS-(performance.now()-goneAt);if(animating&&dir===dirNow&&left>0){e&&e.preventDefault();wait=setTimeout(()=>move(dir),left);return}
  if(!animating&&inFree(dir))return; // 펼친 긴 장면 안: 일반 스크롤
  const y=target(dir,animating&&dir===dirNow?goal:scrollY);if(y==null){if(animating)e&&e.preventDefault();return}e&&e.preventDefault();dirNow=dir;go(y)};
 // 휠·터치패드 신호가 '새로 굴린 것'인지 '이어지는 관성'인지 가립니다.
 let lastAt=-1e9,lastDir=0,peak=0,low=0,faded=false,count=0;
 const isMouse=e=>e.deltaMode===1||(e.wheelDeltaY&&Math.abs(e.wheelDeltaY)%120===0&&Math.abs(Math.abs(e.wheelDeltaY)-3*Math.abs(e.deltaY))>1);
 const fresh=(e,dir)=>{/* 화면이 잠시 버벅여도 쉬었다고 오해하지 않도록 실제 입력 시각을 씁니다 */const now=e.timeStamp||performance.now(),mouse=isMouse(e),v=Math.abs(e.deltaY),gap=now-lastAt,since=now-goneAt;
  if(gap>=QUIET||(dir!==lastDir&&(mouse||v>=4))){lastAt=now;lastDir=dir;peak=low=v;faded=false;count=0;return true}
  if(dir!==lastDir)return false;lastAt=now;
  if(mouse){if(++count>=NOTCHES&&since>=GAP_MS){count=0;return true}return false}
  if(faded&&v>=12&&v>low*1.6&&since>=GAP_MS){peak=low=v;faded=false;return true} // 줄어들던 신호가 다시 커짐 = 다시 밀었음
  if(v>peak)peak=v;if(v<peak*.5)faded=true;low=faded?Math.min(low,v):v;
  if(!animating&&!faded&&since>=MIN_MS&&v>=12){goneAt=now;peak=low=v;return true} // 줄지 않고 계속 끌고 있음
  return false};
 addEventListener('wheel',e=>{if(!on()||e.ctrlKey)return;if(Math.abs(e.deltaX)>Math.abs(e.deltaY)||!e.deltaY)return;if(blocked(e))return;
  const dir=Math.sign(e.deltaY);if(!animating&&inFree(dir)&&performance.now()-goneAt>MAX_MS+QUIET){fresh(e,dir);return}
  if(fresh(e,dir))move(dir,e);else e.preventDefault()},{passive:false});
 addEventListener('keydown',e=>{if(!on()||e.altKey||e.ctrlKey||e.metaKey)return;const t=e.target;if(t&&(t.isContentEditable||/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)||t.closest('[role=tablist]')))return;if(document.querySelector('.pj-overlay.is-open,dialog[open]'))return;
  let dir=0;if(e.key==='PageDown'||e.key==='ArrowDown'||(e.key===' '&&!e.shiftKey))dir=1;else if(e.key==='PageUp'||e.key==='ArrowUp'||(e.key===' '&&e.shiftKey))dir=-1;if(!dir)return;
  if(t&&t.tagName==='BUTTON'&&e.key===' ')return;if(e.repeat&&performance.now()-goneAt<GAP_MS){e.preventDefault();return}move(dir,e)});
 // 메뉴 클릭·맨 위로 등 다른 방식으로 이동하면 진행 중인 자동 이동을 멈춥니다.
 addEventListener('mousedown',()=>{clearTimeout(wait);if(animating){cancelAnimationFrame(raf);animating=false}},{passive:true});
})();
