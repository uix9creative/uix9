// 첫 화면 배경: 거의 안 보이는 촘촘한 점 격자.
// 1) 가만히 있을 때: 데이터 신호처럼 옅은 푸른 빛 몇 개가 격자를 따라 이리저리 흐르며 짧은 꼬리를 남기고,
//    가끔 한 점에서 잔물결이 퍼집니다(신경망 신호·연산을 은유).
// 2) 마우스가 다가오면 점들이 스프링처럼 밀려났다가, 떠나면 출렁이며 제자리로 돌아옵니다.
// 첫 화면이 보일 때만 움직이고, 동작 줄이기 설정에서는 정적인 격자만 그립니다.
const host=document.querySelector('.hero-profile'),canvas=document.querySelector('.hero-dot-grid');
if(host&&canvas){const ctx=canvas.getContext('2d');const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const GAP=16,BASE=.05,PEAK=.45,R=290,PUSH=40,K=.11,DAMP=.8,AGENTS=4,STEP_MS=150;
 let w=0,h=0,cols=0,rows=0,ox=0,oy=0,mx=-9999,my=-9999,active=false,raf=0,visible=true,dots=[],heat=new Float32Array(0),agents=[],ripples=[],nextRipple=0,last=0;
 const idx=(i,j)=>j*cols+i;
 const build=()=>{cols=Math.ceil(w/GAP);rows=Math.ceil(h/GAP);ox=(w-(cols-1)*GAP)/2;oy=(h-(rows-1)*GAP)/2;dots=[];for(let j=0;j<rows;j++)for(let i=0;i<cols;i++)dots.push({x:ox+i*GAP,y:oy+j*GAP,dx:0,dy:0,vx:0,vy:0});heat=new Float32Array(dots.length);
  agents=Array.from({length:AGENTS},()=>({i:Math.floor(Math.random()*cols),j:Math.floor(Math.random()*rows),di:Math.random()<.5?1:-1,dj:0,t:Math.random()*STEP_MS}))};
 const DIRS=[[1,0],[-1,0],[0,1],[0,-1]];
 const moveAgent=a=>{if(Math.random()<.28){const turn=DIRS.filter(d=>d[0]!==-a.di||d[1]!==-a.dj);[a.di,a.dj]=turn[Math.floor(Math.random()*turn.length)]}
  a.i+=a.di;a.j+=a.dj;if(a.i<0||a.i>=cols){a.di*=-1;a.i=Math.max(0,Math.min(cols-1,a.i))}if(a.j<0||a.j>=rows){a.dj*=-1;a.j=Math.max(0,Math.min(rows-1,a.j))}heat[idx(a.i,a.j)]=1};
 const mask=()=>{const pt=host.querySelector('.hero-portrait img');if(!pt||!pt.complete||!pt.naturalWidth)return;const c=canvas.getBoundingClientRect(),r=pt.getBoundingClientRect(),sc=Math.min(r.width/pt.naturalWidth,r.height/pt.naturalHeight),iw=pt.naturalWidth*sc,ih=pt.naturalHeight*sc;ctx.save();ctx.globalCompositeOperation='destination-out';ctx.drawImage(pt,r.left-c.left+(r.width-iw)/2,r.top-c.top+r.height-ih,iw,ih);ctx.restore()};
 const draw=()=>{ctx.clearRect(0,0,w,h);for(let n=0;n<dots.length;n++){const d=dots[n],m=Math.min(1,Math.hypot(d.dx,d.dy)/PUSH),q=heat[n];
   const a=BASE+(PEAK-BASE)*m+.5*q,r=.8+1.1*m+.9*q;
   const cr=Math.round(255-115*q),cg=Math.round(255-75*q);ctx.fillStyle=`rgba(${cr},${cg},255,${Math.min(1,a).toFixed(3)})`;ctx.beginPath();ctx.arc(d.x+d.dx,d.y+d.dy,r,0,6.2832);ctx.fill()}mask()};
 const frame=now=>{raf=0;const dt=Math.min(64,now-(last||now));last=now;
  if(!reduced.matches){
   for(const a of agents){a.t+=dt;while(a.t>=STEP_MS){a.t-=STEP_MS;moveAgent(a)}}
   if(now>nextRipple){ripples.push({x:ox+Math.random()*(w-2*ox),y:oy+Math.random()*(h-2*oy),r:0});nextRipple=now+1500+Math.random()*1700}
   const decay=Math.pow(.955,dt/16.7);for(let n=0;n<heat.length;n++)heat[n]*=decay;
   for(const rp of ripples){rp.r+=dt*.12;const amp=.7*(1-rp.r/260);if(amp<=0)continue;const i0=Math.max(0,Math.floor((rp.x-rp.r-12-ox)/GAP)),i1=Math.min(cols-1,Math.ceil((rp.x+rp.r+12-ox)/GAP)),j0=Math.max(0,Math.floor((rp.y-rp.r-12-oy)/GAP)),j1=Math.min(rows-1,Math.ceil((rp.y+rp.r+12-oy)/GAP));
    for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const n=idx(i,j),dd=Math.abs(Math.hypot(dots[n].x-rp.x,dots[n].y-rp.y)-rp.r);if(dd<10)heat[n]=Math.max(heat[n],amp*(1-dd/10))}}
   ripples=ripples.filter(rp=>rp.r<260);
   for(const d of dots){let tx=0,ty=0;if(active){const ex=d.x-mx,ey=d.y-my,dist=Math.hypot(ex,ey);if(dist<R&&dist>.01){const f=PUSH*(1-dist/R)**2;tx=ex/dist*f;ty=ey/dist*f}}
    if(tx||ty||d.dx||d.dy||d.vx||d.vy){d.vx=(d.vx+(tx-d.dx)*K)*DAMP;d.vy=(d.vy+(ty-d.dy)*K)*DAMP;d.dx+=d.vx;d.dy+=d.vy;if(!tx&&!ty&&Math.abs(d.dx)<.02&&Math.abs(d.dy)<.02&&Math.abs(d.vx)<.02&&Math.abs(d.vy)<.02){d.dx=d.dy=d.vx=d.vy=0}}}}
  draw();if(visible&&!document.hidden&&!reduced.matches)raf=requestAnimationFrame(frame)};
 const run=()=>{if(!raf&&visible&&!document.hidden&&!reduced.matches){last=0;raf=requestAnimationFrame(frame)}};
 const resize=()=>{const r=canvas.getBoundingClientRect();w=r.width;h=r.height;const ratio=Math.min(devicePixelRatio||1,2);canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);ctx.setTransform(ratio,0,0,ratio,0,0);build();draw()};
 host.addEventListener('pointermove',e=>{const r=canvas.getBoundingClientRect();mx=e.clientX-r.left;my=e.clientY-r.top;active=true;run()},{passive:true});
 host.addEventListener('pointerleave',()=>{active=false});
 new IntersectionObserver(es=>{visible=es[0].isIntersecting;if(visible)run()},{threshold:0}).observe(host);
 document.addEventListener('visibilitychange',run);
 new ResizeObserver(resize).observe(canvas);const pi=host.querySelector('.hero-portrait img');if(pi&&!pi.complete)pi.addEventListener('load',draw,{once:true});addEventListener('load',draw);resize();run()}
