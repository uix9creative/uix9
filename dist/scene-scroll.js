// 장면 단위 스크롤(2026-12-04 사용자 요청, 데스크톱 전용)
// - 휠·터치패드·키보드로 한 번 내리면 다음 장면(흰 화면 → 어두운 화면 → 다음 흰 화면 …)까지 자동으로 이동합니다.
// - 이동하는 동안과, 이동이 끝난 뒤에도 스크롤 신호가 0.12초(2026-12-23 사용자 지시로 0.2초에서 단축) 동안 완전히 멈출 때까지는 추가 입력을 무시합니다(터치패드 관성으로 두 칸씩 넘어가는 것 방지).
// - '더보기'로 펼친 긴 장면 안에서는 일반 스크롤로 읽습니다. 끝(또는 맨 위)에 닿으면 반드시 그 자리에서 멈추고, 스크롤을 0.35초 멈췄다가 다시 굴려야 다음 장면으로 넘어갑니다(2026-12-23: 끝 내용을 못 보고 넘어가던 문제).
// - 모바일·태블릿(760px 이하)·동작 줄이기·터치 전용 기기에서는 동작하지 않습니다(일반 스크롤 유지).
// - 되돌리기: index.html에서 이 스크립트 태그 한 줄을 빼면 이전 방식으로 돌아갑니다(백업 커밋 ef051ec).
(()=>{
 const QUIET=120,READ_QUIET=350,MIN_MS=750,MAX_MS=1100;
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
   const fg=st.querySelector('.stage-fg')||st.firstElementChild,extra=st.querySelector('section.is-open,section.is-tall')?Math.max(0,(fg?fg.offsetHeight:0)-vh):0;
   stops.push(A);if(extra>40){free.push([A,A+extra]);stops.push(A+extra)}if(rev>0)stops.push(A+rev)});
  stops.push(M);
  const s=[...new Set(stops.map(v=>Math.round(Math.max(0,Math.min(M,v)))))].sort((a,b)=>a-b).filter((v,i,a)=>!i||v-a[i-1]>40);
  return {stops:s,free}};
 let heldAt=0,low=1e9,quiet=QUIET,want=0,locked=false,animating=false,lastInput=-1e9,raf=0,endY=0;
 // 멈춘 자리에서 손을 떼지 않고 계속 굴리면 잠금이 영원히 풀리지 않던 문제(2026-12-31 수정): 멈춘 지 HOLD가 지나면 새로 굴린 입력은 받습니다.
 // 새 입력 판단: 휠 칸(신호 간격 60ms 이상, 이동량 50px 이상) 또는 터치패드에서 줄어들던 신호가 다시 커진 경우. 관성은 간격이 짧고 계속 작아지므로 걸러집니다.
 const HOLD=650,hold=()=>{heldAt=performance.now();low=1e9};
 const ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
 // 잠금 풀기(2026-12-31): 타이머가 아니라 '다음 입력이 실제로 들어온 시각(event.timeStamp)'의 간격으로 판단합니다.
 // 화면 처리가 밀려 신호가 늦게 처리되면 한 번 굴린 스크롤이 여러 번으로 계산되어 첫 화면까지 연달아 넘어가던 문제의 수정입니다. 관성 끝의 아주 작은 신호(4px 이하)도 새 입력으로 보지 않습니다.
 const go=y=>{const from=scrollY,dist=y-from;quiet=QUIET;if(Math.abs(dist)<2){locked=false;return}
  const dur=Math.min(MAX_MS,Math.max(MIN_MS,MIN_MS+Math.abs(dist)/innerHeight*120)),t0=performance.now();locked=true;animating=true;cancelAnimationFrame(raf);
  // 이동 중에 다른 코드가 화면 위치를 옮기면(펼친 영역이 지나간 뒤 자동으로 접히며 문서 길이가 줄어드는 경우) 그만큼 기준을 함께 옮겨, 예전 좌표로 덮어써서 화면이 튀는 일을 막습니다.
  // 문서 길이가 바뀐 때만 옮깁니다. 길이가 그대로인데 위치만 달라진 것은 터치패드 관성이므로 무시합니다(관성이 더해져 멀리 튀는 것 방지).
  let last=from,shift=0,H=document.documentElement.scrollHeight;endY=y;
  const step=now=>{const cur=scrollY;const nh=document.documentElement.scrollHeight;if(nh!==H){H=nh;if(Math.abs(cur-last)>2)shift+=cur-last}const t=Math.min(1,(now-t0)/dur);scrollTo({top:Math.round(from+shift+dist*ease(t)),behavior:'instant'});last=scrollY;if(t<1)raf=requestAnimationFrame(step);else{animating=false;endY=scrollY;hold()}};
  raf=requestAnimationFrame(step)};
 const target=dir=>{const {stops}=layout(),y=scrollY;if(dir>0){for(const s of stops)if(s>y+2)return s;return null}for(let i=stops.length-1;i>=0;i--)if(stops[i]<y-2)return stops[i];return null};
 const freeZone=dir=>{const y=scrollY;return layout().free.find(([a,b])=>dir>0?(y>=a-1&&y<b-1):(y>a+1&&y<=b+1))};
 // 펼친 장면 읽기: 브라우저 기본 스크롤은 한 번 시작하면 중간에 막을 수 없어(크롬) 끝을 지나 다음 화면까지 밀려갑니다. 그래서 이 구간은 입력량만큼 직접 옮기고, 끝에서 정확히 멈춥니다.
 let rr=0,rt=0;
 const read=(dir,e,px,[a,b])=>{e&&e.preventDefault();const now=performance.now();if(!rr||(want-scrollY)*dir<0)want=scrollY;want=Math.max(a,Math.min(b,want+dir*px));
  if(rr)return;let pos=scrollY;rt=now;
  const step=t=>{const dt=Math.min(50,Math.max(0,t-rt));rt=t;if(Math.abs(scrollY-Math.round(pos))>2){rr=0;return} // 메뉴 클릭 등 다른 이동이 끼어들면 그만둠
   pos+=(want-pos)*(1-Math.exp(-dt/70));const done=Math.abs(want-pos)<.6;if(done)pos=want;scrollTo({top:Math.round(pos),behavior:'instant'});pos=done?want:pos;
   if(!done){rr=requestAnimationFrame(step);return}rr=0;if(want<=a||want>=b){quiet=READ_QUIET;locked=true;endY=scrollY;hold()}};
  rr=requestAnimationFrame(step)};
 const blocked=e=>{if(document.querySelector('.pj-overlay.is-open,dialog[open]'))return true;
  // 안쪽에 따로 스크롤되는 상자가 있으면 그 상자가 먼저 스크롤되도록 둡니다.
  for(let n=e.target instanceof Element?e.target:null;n&&n!==document.body;n=n.parentElement){const cs=getComputedStyle(n);if(/(auto|scroll)/.test(cs.overflowY)&&n.scrollHeight>n.clientHeight+1){const d=e.deltaY||0;if((d>0&&n.scrollTop+n.clientHeight<n.scrollHeight-1)||(d<0&&n.scrollTop>0))return true}}return false};
 const move=(dir,e,px)=>{const ts=e.timeStamp,gap=ts-lastInput,tail=e.type==='wheel'&&px<=4&&gap<600;if(!tail||gap<quiet)lastInput=ts;/* 멈춘 뒤의 아주 작은 신호는 시각을 갱신하지 않아, 이어지는 진짜 입력은 바로 받습니다 */if(locked&&!animating&&!tail&&gap>=quiet)locked=false;if(locked&&!animating&&!tail){if(ts-heldAt>=HOLD&&(gap>=60&&px>=50||px>=low*2.5+10))locked=false;low=Math.min(low,px)}
  if(locked&&!animating&&quiet===READ_QUIET&&freeZone(dir))locked=false // 끝에서 반대로 되돌아 읽는 것은 바로 허용
  if(locked){if(e.cancelable)e.preventDefault();else if(!animating)requestAnimationFrame(()=>{if(locked&&!animating)scrollTo({top:endY,behavior:'instant'})});return}
  if(document.querySelector('section.is-open[style*="max-height"]')){e&&e.preventDefault();return} // 펼쳐지는 중(약 0.7초)에는 넘어가지 않음
  const zone=freeZone(dir);if(rr&&!zone){e&&e.preventDefault();return}if(zone){read(dir,e,px,zone);return} // 펼친 긴 장면 안: 일반 스크롤
  const y=target(dir);if(y==null)return;e&&e.preventDefault();go(y)};
 addEventListener('wheel',e=>{if(!on()||e.ctrlKey)return;if(blocked(e))return;
  // 살짝 옆으로 시작한 동작도 막아 둡니다. 첫 신호를 놓치면 크롬이 그 동작 전체를 기본 스크롤로 처리해 장면 이동과 겹칩니다(크게 옆으로 미는 뒤로 가기 동작은 그대로 둠).
  if(Math.abs(e.deltaX)>Math.abs(e.deltaY)||!e.deltaY){if(e.cancelable&&Math.abs(e.deltaX)<=12)e.preventDefault();return}move(Math.sign(e.deltaY),e,Math.abs(e.deltaY)*(e.deltaMode===1?34:e.deltaMode===2?innerHeight:1))},{passive:false});
 addEventListener('keydown',e=>{if(!on()||e.altKey||e.ctrlKey||e.metaKey)return;const t=e.target;if(t&&(t.isContentEditable||/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)||t.closest('[role=tablist]')))return;if(document.querySelector('.pj-overlay.is-open,dialog[open]'))return;
  let dir=0;if(e.key==='PageDown'||e.key==='ArrowDown'||(e.key===' '&&!e.shiftKey))dir=1;else if(e.key==='PageUp'||e.key==='ArrowUp'||(e.key===' '&&e.shiftKey))dir=-1;if(!dir)return;
  if(t&&t.tagName==='BUTTON'&&e.key===' ')return;move(dir,e,/Arrow/.test(e.key)?40:innerHeight*.9)});
 // 메뉴 클릭·맨 위로 등 다른 방식으로 이동하면 진행 중인 자동 이동을 멈춥니다.
 addEventListener('mousedown',()=>{if(animating){cancelAnimationFrame(raf);animating=false;locked=false}},{passive:true});
})();
