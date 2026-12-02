// 첫 화면 배경: 거의 안 보이는 촘촘한 점 격자. 마우스가 다가오면 점들이 스프링처럼 밀려났다가
// 마우스가 떠나면 출렁이며 제자리로 돌아옵니다. 많이 밀려난 점일수록 크고 밝아집니다.
// 움직임이 멈추면 다시 그리지 않습니다. 동작 줄이기 설정에서는 정적인 격자만 그립니다.
const host=document.querySelector('.hero-profile'),canvas=document.querySelector('.hero-dot-grid');
if(host&&canvas){const ctx=canvas.getContext('2d');const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const GAP=16,BASE=.05,PEAK=.45,R=290,PUSH=40,K=.11,DAMP=.8;let w=0,h=0,ratio=1,mx=-9999,my=-9999,active=false,raf=0,dots=[];
 const build=()=>{dots=[];const ox=(w%GAP)/2,oy=(h%GAP)/2;for(let y=oy;y<h;y+=GAP)for(let x=ox;x<w;x+=GAP)dots.push({x,y,dx:0,dy:0,vx:0,vy:0})};
 const mask=()=>{const pt=host.querySelector('.hero-portrait img');if(!pt||!pt.complete||!pt.naturalWidth)return;const c=canvas.getBoundingClientRect(),r=pt.getBoundingClientRect(),sc=Math.min(r.width/pt.naturalWidth,r.height/pt.naturalHeight),iw=pt.naturalWidth*sc,ih=pt.naturalHeight*sc;ctx.save();ctx.globalCompositeOperation='destination-out';ctx.drawImage(pt,r.left-c.left+(r.width-iw)/2,r.top-c.top+r.height-ih,iw,ih);ctx.restore()};
 const draw=()=>{ctx.clearRect(0,0,w,h);for(const d of dots){const m=Math.min(1,Math.hypot(d.dx,d.dy)/PUSH),a=BASE+(PEAK-BASE)*m,r=.8+1.1*m;ctx.fillStyle=`rgba(255,255,255,${a.toFixed(3)})`;ctx.beginPath();ctx.arc(d.x+d.dx,d.y+d.dy,r,0,6.2832);ctx.fill()}mask()};
 const step=()=>{raf=0;let moving=false;for(const d of dots){let tx=0,ty=0;if(active){const ex=d.x-mx,ey=d.y-my,dist=Math.hypot(ex,ey);if(dist<R&&dist>.01){const f=PUSH*(1-dist/R)**2;tx=ex/dist*f;ty=ey/dist*f}}
   d.vx=(d.vx+(tx-d.dx)*K)*DAMP;d.vy=(d.vy+(ty-d.dy)*K)*DAMP;d.dx+=d.vx;d.dy+=d.vy;if(Math.abs(d.vx)>.02||Math.abs(d.vy)>.02||Math.abs(tx-d.dx)>.05||Math.abs(ty-d.dy)>.05)moving=true}
  draw();if(moving)raf=requestAnimationFrame(step)};
 const kick=()=>{if(!raf&&!reduced.matches)raf=requestAnimationFrame(step)};
 const resize=()=>{const r=canvas.getBoundingClientRect();w=r.width;h=r.height;ratio=Math.min(devicePixelRatio||1,2);canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);ctx.setTransform(ratio,0,0,ratio,0,0);build();draw()};
 host.addEventListener('pointermove',e=>{const r=canvas.getBoundingClientRect();mx=e.clientX-r.left;my=e.clientY-r.top;active=true;kick()},{passive:true});
 host.addEventListener('pointerleave',()=>{active=false;kick()});
 new ResizeObserver(resize).observe(canvas);const pi=host.querySelector('.hero-portrait img');if(pi&&!pi.complete)pi.addEventListener('load',draw,{once:true});addEventListener('load',draw);resize()}
