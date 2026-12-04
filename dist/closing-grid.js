// 마무리 장면 배경(2026-12-04): 메인 첫 화면과 같은 점 격자를 다시 써서 처음과 끝을 같은 언어로 닫습니다(수미상관).
// 1) 장면이 화면에 60% 이상 들어오면 이름 정가운데에서 큰 물결이 한 번 퍼지고, 이름·역할·흐름·연락처가 차례로 떠오릅니다.
//    화면 밖으로 완전히 나가면 다시 숨겨 두었다가 다음에 들어올 때 또 재생합니다.
// 2) 들어와 있는 동안 4~6초마다 UX → DX → AX 흐름의 AX 점에서 옅은 잔물결이 번집니다(AX가 신호를 내보내는 중심, 메인과 같은 방식).
// 3) 마우스 둘레의 점은 스프링처럼 밀려나고 바로 아래 점은 옅은 파랑으로 커지며, 클릭하면 그 자리에서 고리 물결이 퍼집니다.
// 모바일(760px 이하)·동작 줄이기에서는 정적인 격자와 내용만 보여 줍니다. 화면에 보일 때만 그립니다.
const host=document.querySelector('.closing-scene'),canvas=host&&host.querySelector('.closing-grid');
if(host&&canvas){const ctx=canvas.getContext('2d');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)'),wide=matchMedia('(min-width: 761px)'),fine=matchMedia('(hover:hover) and (pointer:fine)');
 const anim=()=>wide.matches&&!reduced.matches;
 const GAP=12,BASE=.05,CORE_R=95,R=260,PUSH=36,K=.11,DAMP=.8,WAVE=10,RIP=380,CLICK_RIP=520,BIG_RIP=760,BIG_GAIN=1.15;
 let w=0,h=0,cols=0,rows=0,ox=0,oy=0,dots=[],heat=new Float32Array(0),waved=[],ripples=[],mx=-9999,my=-9999,active=false,core=0,raf=0,last=0,visible=false,dirty=true,moving=false,heatOn=false,nextRipple=0,shown=false;
 const idx=(i,j)=>j*cols+i,rmax=rp=>rp.big?BIG_RIP:rp.k?CLICK_RIP:RIP;
 const colorCache=new Map(),color=(q,a)=>{const k=Math.round(q*40)*1000+Math.round(Math.min(1,a)*200);let v=colorCache.get(k);if(!v){const qq=Math.round(q*40)/40,aa=Math.round(Math.min(1,a)*200)/200;v=`rgba(${Math.round(255-115*qq)},${Math.round(255-75*qq)},255,${aa})`;colorCache.set(k,v)}return v};
 const PLAIN=`rgba(255,255,255,${BASE})`;
 const build=()=>{cols=Math.ceil(w/GAP);rows=Math.ceil(h/GAP);ox=(w-(cols-1)*GAP)/2;oy=(h-(rows-1)*GAP)/2;dots=[];for(let j=0;j<rows;j++)for(let i=0;i<cols;i++)dots.push({x:ox+i*GAP,y:oy+j*GAP,dx:0,dy:0,vx:0,vy:0,wv:0,wx:0,wy:0});heat=new Float32Array(dots.length);waved=[];dirty=true};
 // 기준점: 캔버스 안에서 요소의 가운데
 const centerOf=sel=>{const e=host.querySelector(sel);if(!e)return {x:w/2,y:h/2};const c=canvas.getBoundingClientRect(),r=e.getBoundingClientRect();return {x:r.left-c.left+r.width/2,y:r.top-c.top+r.height/2}};
 const draw=()=>{ctx.clearRect(0,0,w,h);const plain=new Path2D(),coreOn=core>.01;
  for(let n=0;n<dots.length;n++){const d=dots[n],px=d.x+d.dx,py=d.y+d.dy,mm=d.dx*d.dx+d.dy*d.dy,m=mm>0?Math.min(1,Math.sqrt(mm)/PUSH):0,hq=d.wv>heat[n]?d.wv:heat[n];
   let c=0;if(coreOn){const ex=d.x-mx,ey=d.y-my;if(ex>-CORE_R&&ex<CORE_R&&ey>-CORE_R&&ey<CORE_R){const dist=Math.sqrt(ex*ex+ey*ey);if(dist<CORE_R)c=core*(1-dist/CORE_R)**1.5}}
   if(m<.01&&hq<.01&&c<.01){plain.moveTo(px+.7,py);plain.arc(px,py,.7,0,6.2832);continue}
   const q=Math.max(hq,.55*c),a=BASE+.17*m+.75*hq+.14*c,r=.7+.8*m+1.1*hq+.6*c;ctx.fillStyle=color(q,a);ctx.beginPath();ctx.arc(px,py,r,0,6.2832);ctx.fill()}
  ctx.fillStyle=PLAIN;ctx.fill(plain)};
 const frame=now=>{raf=0;const dt=Math.min(64,now-(last||now));last=now;const pc=core;core+=((active?1:0)-core)*.1;if(Math.abs(core-pc)>.001)dirty=true;
  if(anim()){
   if(shown&&now>nextRipple){const p=centerOf('.closing-flow .is-now i');ripples.push({x:p.x,y:p.y,r:0});nextRipple=now+4000+Math.random()*2000}
   if(ripples.length||heatOn){const decay=Math.pow(.955,dt/16.7);let any=false;for(let n=0;n<heat.length;n++){if(heat[n]>.001){heat[n]*=decay;any=true}else heat[n]=0}heatOn=any;if(any)dirty=true}
   if(waved.length){for(const d of waved){d.wv=0;d.wx=0;d.wy=0}waved=[];dirty=true;moving=true}
   for(const rp of ripples){const max=rmax(rp);rp.r+=dt*(rp.big?.34:rp.k?.32:.2);const amp=(1-rp.r/max)**(rp.k?1.1:2);if(amp<=0)continue;dirty=true;const band=rp.big?24:rp.k?22:14,i0=Math.max(0,Math.floor((rp.x-rp.r-band-ox)/GAP)),i1=Math.min(cols-1,Math.ceil((rp.x+rp.r+band-ox)/GAP)),j0=Math.max(0,Math.floor((rp.y-rp.r-band-oy)/GAP)),j1=Math.min(rows-1,Math.ceil((rp.y+rp.r+band-oy)/GAP));if(!rp.k)heatOn=true;else moving=true;
    for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const n=idx(i,j),d=dots[n],ex=d.x-rp.x,ey=d.y-rp.y,dist=Math.sqrt(ex*ex+ey*ey),dd=Math.abs(dist-rp.r);if(dd>=band)continue;const f=1-dd/band;
     if(!rp.k){heat[n]=Math.min(1,Math.max(heat[n],amp*f));continue}
     const v=amp*f*f*(rp.big?BIG_GAIN:1);if(!d.wv)waved.push(d);if(v>d.wv)d.wv=v;if(dist>.01){const o=WAVE*v;d.wx+=ex/dist*o;d.wy+=ey/dist*o}}}
   if(ripples.length)ripples=ripples.filter(rp=>rp.r<rmax(rp));
   if(moving){let any=false;for(const d of dots){let tx=0,ty=0;if(active){const ex=d.x-mx,ey=d.y-my;if(ex>-R&&ex<R&&ey>-R&&ey<R){const dist=Math.sqrt(ex*ex+ey*ey);if(dist<R&&dist>.01){const t=dist/R,sn=Math.sin(Math.PI*t),f=PUSH*1.25*sn*sn*(1-t)**.5;tx=ex/dist*f;ty=ey/dist*f}}}
     if(d.wx||d.wy){tx+=d.wx;ty+=d.wy}
     if(d.vx||d.vy||tx!==d.dx||ty!==d.dy){const nvx=(d.vx+(tx-d.dx)*K)*DAMP,nvy=(d.vy+(ty-d.dy)*K)*DAMP;if(Math.abs(nvx)<.005&&Math.abs(nvy)<.005&&Math.abs(tx-d.dx)<.02&&Math.abs(ty-d.dy)<.02){d.vx=d.vy=0;d.dx=tx;d.dy=ty;dirty=true}else{d.vx=nvx;d.vy=nvy;d.dx+=nvx;d.dy+=nvy;dirty=true;any=true}}}moving=any}}
  if(dirty){draw();dirty=false}
  // 멈춰 있어도 보이는 동안에는 주기 잔물결을 위해 계속 돕니다(바뀐 것이 없으면 다시 그리지 않음).
  if(visible&&!document.hidden&&anim())raf=requestAnimationFrame(frame)};
 const run=()=>{if(!raf&&visible&&!document.hidden&&anim()){last=0;raf=requestAnimationFrame(frame)}};
 const resize=()=>{const r=canvas.getBoundingClientRect();w=r.width;h=r.height;const ratio=Math.min(devicePixelRatio||1,2);canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);ctx.setTransform(ratio,0,0,ratio,0,0);build();draw()};
 // 등장: 요소 순서대로 75ms 간격(가이드 5장 등장 값)
 const items=[...host.querySelectorAll('.cl-item')];items.forEach((e,i)=>e.style.setProperty('--cl-d',`${i*75}ms`));
 const setMode=()=>{host.classList.toggle('cl-anim',anim());if(!anim()){host.classList.remove('is-in');shown=false;active=false;ripples=[];heat.fill(0);for(const d of dots){d.dx=d.dy=d.vx=d.vy=d.wv=d.wx=d.wy=0}dirty=true;draw()}else run()};
 const arrive=()=>{if(shown||!anim())return;shown=true;host.classList.add('is-in');const p=centerOf('.closing-name');ripples.push({x:p.x,y:p.y,r:0,k:1,big:1});nextRipple=performance.now()+4500;moving=true;dirty=true;run()};
 new IntersectionObserver(es=>{for(const e of es){visible=e.isIntersecting;if(e.intersectionRatio>=.6)arrive();else if(!e.isIntersecting&&shown){shown=false;host.classList.remove('is-in')}}if(visible)run()},{threshold:[0,.6]}).observe(host);
 host.addEventListener('pointermove',e=>{if(!anim()||!fine.matches)return;const r=canvas.getBoundingClientRect();mx=e.clientX-r.left;my=e.clientY-r.top;active=true;moving=true;run()},{passive:true});
 host.addEventListener('pointerleave',()=>{active=false;moving=true;run()});
 host.addEventListener('pointerdown',e=>{if(!anim()||e.button>0||e.target.closest('a'))return;const r=canvas.getBoundingClientRect();ripples.push({x:e.clientX-r.left,y:e.clientY-r.top,r:0,k:1});if(ripples.length>6)ripples.shift();moving=true;dirty=true;run()},{passive:true});
 document.addEventListener('visibilitychange',run);reduced.addEventListener('change',setMode);wide.addEventListener('change',setMode);
 new ResizeObserver(resize).observe(canvas);resize();setMode()}
