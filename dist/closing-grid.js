// 마무리 장면 배경(2026-12-04): 메인 첫 화면과 같은 점 격자를 다시 써서 처음과 끝을 같은 언어로 닫습니다(수미상관).
// 1) 배경 점 격자에 화면 가득 큰 "AX" 글자를 점으로 은은하게 새깁니다(메인 첫 화면 AX 글자와 짝, 이름이 묻히지 않도록 메인보다 옅게).
// 2) 장면이 화면에 60% 이상 들어오면 이름·역할·여정·연락처가 차례로 떠오르고, 첫 진입 큰 물결은 없습니다(2026-12-30 사용자 지시). 바로 3)의 반복 신호가 시작됩니다.
//    화면 밖으로 완전히 나가면 다시 숨겨 두었다가 다음에 들어올 때 또 재생합니다.
// 3) 여정 신호: 들어와 있는 동안 빛나는 점이 UX → DX → AX로 선을 따라 부드럽게 이동하고(DX를 지날 때 DX 점 둘레에 고리),
//    AX에 닿는 순간 AX 점에 고리가 퍼지며 배경 점 격자에서 가속형 물결이 번집니다. 약 4.8초마다 반복합니다(2026-12-30, 6초에서 단축).
// 4) 마우스: 메인 첫 화면(hero-grid.js)과 같은 값으로 둘레 점이 밀려나고 바로 아래 점은 푸르게 빛나며, 누르면 물결이 퍼집니다. 나가면 서서히 제자리로 돌아갑니다(2026-12-30 사용자 지시).
// 모바일(760px 이하)·동작 줄이기에서는 정적인 격자(AX 글자 포함)와 내용만 보여 줍니다. 화면에 보일 때만 그립니다.
const host=document.querySelector('.closing-scene'),canvas=host&&host.querySelector('.closing-grid');
if(host&&canvas){const ctx=canvas.getContext('2d');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)'),wide=matchMedia('(min-width: 761px)');
 const anim=()=>wide.matches&&!reduced.matches;
 const GAP=12,BASE=.05,LETTER=.16,K=.11,DAMP=.8,WAVE=10,RIP=380,SIG_RIP=560,SIG_MS=1800,SIG_EVERY=4800,CORE_R=95,R=290,PUSH=40,CLICK_RIP=520,BREATH_MS=4000,BREATH=.15;
 let w=0,h=0,cols=0,rows=0,ox=0,oy=0,dots=[],heat=new Float32Array(0),waved=[],ripples=[],raf=0,last=0,visible=false,dirty=true,moving=false,heatOn=false,nextSignal=0,shown=false,sig=null,mx=0,my=0,user=false,core=0,idle=1,userT=0;
 const idx=(i,j)=>j*cols+i,rmax=rp=>rp.click?CLICK_RIP:rp.k?SIG_RIP:RIP;
 const colorCache=new Map(),color=(q,a)=>{const k=Math.round(q*40)*1000+Math.round(Math.min(1,a)*200);let v=colorCache.get(k);if(!v){const qq=Math.round(q*40)/40,aa=Math.round(Math.min(1,a)*200)/200;v=`rgba(${Math.round(255-115*qq)},${Math.round(255-75*qq)},255,${aa})`;colorCache.set(k,v)}return v};
 const PLAIN=`rgba(255,255,255,${BASE})`,LETT=`rgba(255,255,255,${BASE+LETTER})`;
 // 큰 AX 글자: 화면 가운데에 실제 그려진 글자 모양의 상하좌우 끝 기준으로 정확히 가운데 맞춤
 const markLetters=()=>{for(const d of dots)d.l=0;if(!w||!h)return;const off=document.createElement('canvas');off.width=Math.ceil(w);off.height=Math.ceil(h);const o=off.getContext('2d',{willReadFrequently:true});
  const size=Math.round(Math.min(h*.62,w*.36));o.font=`800 ${size}px 'Pretendard Variable',Pretendard,sans-serif`;o.textAlign='center';o.textBaseline='alphabetic';o.fillStyle='#fff';
  const m=o.measureText('AX'),asc=m.actualBoundingBoxAscent||size*.72,desc=m.actualBoundingBoxDescent||0,lx=m.actualBoundingBoxLeft||0,rx=m.actualBoundingBoxRight||0;
  o.fillText('AX',w/2-(rx-lx)/2,h/2+(asc-desc)/2);const img=o.getImageData(0,0,off.width,off.height).data;
  for(const d of dots){const x=Math.round(d.x),y=Math.round(d.y);if(x>=0&&y>=0&&x<off.width&&y<off.height)d.l=img[(y*off.width+x)*4+3]>128?1:0}};
 const build=()=>{cols=Math.ceil(w/GAP);rows=Math.ceil(h/GAP);ox=(w-(cols-1)*GAP)/2;oy=(h-(rows-1)*GAP)/2;dots=[];for(let j=0;j<rows;j++)for(let i=0;i<cols;i++)dots.push({x:ox+i*GAP,y:oy+j*GAP,dx:0,dy:0,vx:0,vy:0,wv:0,wx:0,wy:0,l:0});heat=new Float32Array(dots.length);waved=[];markLetters();baseOk=false;dirty=true};
 // 기준점: 캔버스 안에서 요소의 가운데
 const centerOf=sel=>{const e=host.querySelector(sel);if(!e)return {x:w/2,y:h/2};const c=canvas.getBoundingClientRect(),r=e.getBoundingClientRect();return {x:r.left-c.left+r.width/2,y:r.top-c.top+r.height/2}};
 // 멈춰 있는 점은 미리 그려 둔 한 장(base)을 재사용하고, 움직이거나 빛나는 점만 밝기·크기 단계별로 묶어 다시 그립니다(2026-12-30, 물결이 퍼질 때 끊기던 문제).
 const base=document.createElement('canvas'),QL=16;let baseOk=false;
 const paintBase=()=>{base.width=canvas.width;base.height=canvas.height;const b=base.getContext('2d'),ratio=w?canvas.width/w:1;b.setTransform(ratio,0,0,ratio,0,0);
  for(const l of [0,1]){b.fillStyle=l?LETT:PLAIN;b.beginPath();for(const d of dots){if(d.l!==l)continue;const r=l?1:.7;b.moveTo(d.x+r,d.y);b.arc(d.x,d.y,r,0,6.2832)}b.fill()}baseOk=true};
 const draw=()=>{if(!w||!h||!canvas.width)return;if(!baseOk)paintBase();ctx.globalCompositeOperation='copy';ctx.drawImage(base,0,0,w,h);ctx.globalCompositeOperation='source-over';
  const groups=new Map(),holes=new Path2D();let any=false;
  for(let n=0;n<dots.length;n++){const d=dots[n],mm=d.dx*d.dx+d.dy*d.dy,m=Math.max(mm>0?Math.min(1,Math.sqrt(mm)/PUSH):0,d.wx||d.wy?Math.min(1,Math.hypot(d.wx,d.wy)/WAVE):0),hq=d.wv>heat[n]?d.wv:heat[n];let c=0;if(core>.01){const ex=d.x-mx,ey=d.y-my;if(ex>-CORE_R&&ex<CORE_R&&ey>-CORE_R&&ey<CORE_R){const dist=Math.sqrt(ex*ex+ey*ey);if(dist<CORE_R)c=Math.min(1,core*idle*(1-dist/CORE_R)**1.5)}}
   if(m<.01&&hq<.01&&c<.01&&mm<.01)continue;
   any=true;holes.rect(d.x-2,d.y-2,4,4);const mk=Math.round(m*QL),hk=Math.round(hq*QL),ck=Math.round(c*QL),key=((mk*(QL+1)+hk)*(QL+1)+ck)*2+d.l;let g=groups.get(key);if(!g){g={p:new Path2D(),c:color(Math.max(hk,.55*ck)/QL,BASE+LETTER*d.l+.17*mk/QL+.75*hk/QL+.14*ck/QL),r:.7+.3*d.l+.6*mk/QL+1.1*hk/QL+.6*ck/QL};groups.set(key,g)}
   const px=d.x+d.dx,py=d.y+d.dy;g.p.moveTo(px+g.r,py);g.p.arc(px,py,g.r,0,6.2832)}
  if(!any)return;ctx.globalCompositeOperation='destination-out';ctx.fillStyle='#000';ctx.fill(holes);ctx.globalCompositeOperation='source-over';for(const g of groups.values()){ctx.fillStyle=g.c;ctx.fill(g.p)}};
 // 여정 신호: 선을 따라 이동하는 빛 점(구간마다 일정 속도, DX 이후 구간이 더 빨라 가속처럼 보임)
 const flow=host.querySelector('.closing-flow'),steps=flow?[...flow.querySelectorAll('li')]:[];
 const dot=flow&&Object.assign(document.createElement('b'),{className:'closing-signal'});if(dot){dot.setAttribute('aria-hidden','true');flow.appendChild(dot)}
 const hit=li=>{if(!li)return;li.classList.remove('hit');void li.offsetWidth;li.classList.add('hit')}; // 점 둘레 고리 1회
 const fire=()=>{if(!dot||sig)return;const L=Math.max(0,flow.offsetWidth-8);
  // 이동은 하나의 부드러운 곡선: 천천히 출발해 점점 빨라지고 AX에 닿기 직전이 가장 빠름(도착 순간 물결로 이어지게). 투명도는 따로 켜고 끕니다.
  dot.animate([{opacity:0},{opacity:1,offset:.1},{opacity:1,offset:.9},{opacity:0}],{duration:SIG_MS});
  sig=dot.animate([{transform:'translateX(0)'},{transform:`translateX(${L}px)`}],{duration:SIG_MS,easing:'cubic-bezier(.35,.1,.75,.55)'});
  const t1=setTimeout(()=>hit(steps[1]),SIG_MS*.66);/* 이 곡선에서 DX(절반 지점)를 지나는 시점 */
  sig.onfinish=()=>{sig=null;hit(steps[steps.length-1]);
   const p=centerOf('.closing-flow .is-now i');ripples.push({x:p.x,y:p.y,r:0,k:1,fade:1.8});moving=true;dirty=true;run()};/* AX 도착 물결: 일정한 속도로 퍼지고 끝부분만 더 빨리 옅어짐 */
  sig.oncancel=()=>{sig=null;clearTimeout(t1)}};
 const frame=now=>{raf=0;const dt=Math.min(64,now-(last||now));last=now;
  if(anim()){
   if(shown&&now>nextSignal){fire();nextSignal=now+SIG_EVERY}
   // 마우스: 들어오고 나갈 때 세기를 서서히 바꾸고, 머무는 동안 4초 주기로 숨 쉬듯 커졌다 작아집니다.
   {const to=user&&shown?1:0;core+=(to-core)*(1-Math.pow(.9,dt/16.7));if(!to&&core<.005)core=0;if(core){idle=1+BREATH*Math.min(1,(now-userT)/3000)*Math.sin((now-userT)*6.2832/BREATH_MS);moving=true;dirty=true}}
   if(ripples.length||heatOn){const decay=Math.pow(.955,dt/16.7);let any=false;for(let n=0;n<heat.length;n++){if(heat[n]>.001){heat[n]*=decay;any=true}else heat[n]=0}heatOn=any;if(any)dirty=true}
   if(waved.length){for(const d of waved){d.wv=0;d.wx=0;d.wy=0}waved=[];dirty=true;moving=true}
   for(const rp of ripples){const max=rmax(rp);rp.r+=dt*(rp.k?.32:.2);const amp=Math.max(0,1-rp.r/max)**(rp.fade||(rp.k?1.1:2));/* 음수의 거듭제곱은 NaN이 되어 그 자리 점이 영영 사라지므로 0에서 멈춤 */if(amp<=0)continue;dirty=true;const band=rp.k?22:14,i0=Math.max(0,Math.floor((rp.x-rp.r-band-ox)/GAP)),i1=Math.min(cols-1,Math.ceil((rp.x+rp.r+band-ox)/GAP)),j0=Math.max(0,Math.floor((rp.y-rp.r-band-oy)/GAP)),j1=Math.min(rows-1,Math.ceil((rp.y+rp.r+band-oy)/GAP));if(!rp.k)heatOn=true;else moving=true;
    for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const n=idx(i,j),d=dots[n],ex=d.x-rp.x,ey=d.y-rp.y,dist=Math.sqrt(ex*ex+ey*ey),dd=Math.abs(dist-rp.r);if(dd>=band)continue;const f=1-dd/band;
     if(!rp.k){heat[n]=Math.min(1,Math.max(heat[n],amp*f));continue}
     const v=amp*f*f;if(!d.wv)waved.push(d);if(v>d.wv)d.wv=v;if(dist>.01){const o=WAVE*v;d.wx+=ex/dist*o;d.wy+=ey/dist*o}}}
   if(ripples.length)ripples=ripples.filter(rp=>rp.r<rmax(rp));
   if(moving){let any=false;const Rb=R*idle;for(const d of dots){let tx=d.wx,ty=d.wy;if(core){const ex=d.x-mx,ey=d.y-my;if(ex>-Rb&&ex<Rb&&ey>-Rb&&ey<Rb){const dist=Math.sqrt(ex*ex+ey*ey);if(dist<Rb&&dist>.01){const t=dist/Rb,sn=Math.sin(Math.PI*t),f=PUSH*1.25*idle*core*sn*sn*(1-t)**.5;tx+=ex/dist*f;ty+=ey/dist*f}}}
     if(d.vx||d.vy||tx!==d.dx||ty!==d.dy){const nvx=(d.vx+(tx-d.dx)*K)*DAMP,nvy=(d.vy+(ty-d.dy)*K)*DAMP;if(Math.abs(nvx)<.005&&Math.abs(nvy)<.005&&Math.abs(tx-d.dx)<.02&&Math.abs(ty-d.dy)<.02){d.vx=d.vy=0;d.dx=tx;d.dy=ty;dirty=true}else{d.vx=nvx;d.vy=nvy;d.dx+=nvx;d.dy+=nvy;dirty=true;any=true}}}moving=any}}
  if(dirty){draw();dirty=false}
  // 멈춰 있어도 보이는 동안에는 주기 신호를 위해 계속 돕니다(바뀐 것이 없으면 다시 그리지 않음).
  if(visible&&!document.hidden&&anim())raf=requestAnimationFrame(frame)};
 const run=()=>{if(!raf&&visible&&!document.hidden&&anim()){last=0;raf=requestAnimationFrame(frame)}};
 const resize=()=>{const r=canvas.getBoundingClientRect();w=r.width;h=r.height;const ratio=Math.min(devicePixelRatio||1,2);canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);ctx.setTransform(ratio,0,0,ratio,0,0);build();draw()};
 // 등장: 요소 순서대로 75ms 간격(가이드 5장 등장 값)
 const items=[...host.querySelectorAll('.cl-item')];items.forEach((e,i)=>e.style.setProperty('--cl-d',`${i*75}ms`));
 const stop=()=>{if(sig)sig.cancel();steps.forEach(li=>li.classList.remove('hit'))};
 const setMode=()=>{host.classList.toggle('cl-anim',anim());if(!anim()){host.classList.remove('is-in');shown=false;user=false;core=0;stop();ripples=[];heat.fill(0);for(const d of dots){d.dx=d.dy=d.vx=d.vy=d.wv=d.wx=d.wy=0}dirty=true;draw()}else run()};
 // 선은 처음부터 채워져 있고, 흐름 선이 떠오르는 즉시 첫 신호가 출발합니다(2026-12-30 사용자 지시).
 const arrive=()=>{if(shown||!anim())return;shown=true;host.classList.add('is-in');nextSignal=performance.now()+500;run();};
 new IntersectionObserver(es=>{for(const e of es){visible=e.isIntersecting;if(e.intersectionRatio>=.6)arrive();else if(!e.isIntersecting&&shown){shown=false;host.classList.remove('is-in');stop()}}if(visible)run()},{threshold:[0,.6]}).observe(host);
 const at=e=>{const r=canvas.getBoundingClientRect();return {x:e.clientX-r.left,y:e.clientY-r.top}};
 host.addEventListener('pointermove',e=>{if(!anim()||e.pointerType==='touch')return;const p=at(e);if(!user){user=true;userT=performance.now()}mx=p.x;my=p.y;run()},{passive:true});
 host.addEventListener('pointerleave',()=>{user=false});
 host.addEventListener('pointerdown',e=>{if(!anim()||e.button>0||e.target.closest('a'))return;const p=at(e);ripples.push({x:p.x,y:p.y,r:0,k:1,click:1});if(ripples.length>6)ripples.shift();moving=true;dirty=true;run()},{passive:true});
 document.addEventListener('visibilitychange',run);reduced.addEventListener('change',setMode);wide.addEventListener('change',setMode);
 new ResizeObserver(resize).observe(canvas);document.fonts&&document.fonts.ready.then(()=>{markLetters();baseOk=false;dirty=true;draw()});resize();setMode()}
