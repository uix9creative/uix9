// 첫 화면 배경: 거의 안 보이는 점 격자. 왼쪽 메뉴처럼 마우스 바로 아래 점은 커지고 밝아지며,
// 그 둘레의 점들은 작아지고 흐려지면서 바깥으로 살짝 밀려나(렌즈처럼) 마우스를 따라 움직입니다.
// 움직임이 없으면 다시 그리지 않습니다. 동작 줄이기 설정에서는 정적인 격자만 그립니다.
const host=document.querySelector('.hero-profile'),canvas=document.querySelector('.hero-dot-grid');
if(host&&canvas){const ctx=canvas.getContext('2d');const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const GAP=28,BASE=.05,PEAK=.72,R=230,CORE=80,PUSH=16;let w=0,h=0,ratio=1,mx=-9999,my=-9999,tx=-9999,ty=-9999,glow=0,target=0,raf=0;
 const draw=()=>{ctx.clearRect(0,0,w,h);const ox=(w%GAP)/2,oy=(h%GAP)/2,g=glow;
  for(let y=oy;y<h;y+=GAP){for(let x=ox;x<w;x+=GAP){let px=x,py=y,a=BASE,r=1;
   if(g>.001){const dx=x-mx,dy=y-my,d=Math.hypot(dx,dy);if(d<R){const t=d/R,near=Math.max(0,1-d/CORE)**1.4,ring=Math.sin(Math.PI*t);
    const push=g*PUSH*ring;if(d>0){px+=dx/d*push;py+=dy/d*push}
    const shrink=g*.55*ring*(1-near);r=1+2.3*near*g-shrink*.6;a=BASE*(1-shrink)+(PEAK-BASE)*near*g}}
   ctx.fillStyle=`rgba(255,255,255,${Math.max(0,a).toFixed(3)})`;ctx.beginPath();ctx.arc(px,py,Math.max(.35,r),0,6.2832);ctx.fill()}}
  // 사진(배경 제거된 인물) 뒤에 있는 것처럼: 인물 모양만큼 점을 지웁니다(사진이 반투명해도 점이 비치지 않게).
  const pt=host.querySelector('.hero-portrait img');if(pt&&pt.complete&&pt.naturalWidth){const c=canvas.getBoundingClientRect(),r=pt.getBoundingClientRect(),sc=Math.min(r.width/pt.naturalWidth,r.height/pt.naturalHeight),iw=pt.naturalWidth*sc,ih=pt.naturalHeight*sc;ctx.save();ctx.globalCompositeOperation='destination-out';ctx.drawImage(pt,r.left-c.left+(r.width-iw)/2,r.top-c.top+r.height-ih,iw,ih);ctx.restore()}};
 const step=()=>{raf=0;mx+=(tx-mx)*.16;my+=(ty-my)*.16;glow+=(target-glow)*.1;draw();if(Math.abs(tx-mx)>.3||Math.abs(ty-my)>.3||Math.abs(target-glow)>.005)raf=requestAnimationFrame(step)};
 const kick=()=>{if(!raf&&!reduced.matches)raf=requestAnimationFrame(step)};
 const resize=()=>{const r=canvas.getBoundingClientRect();w=r.width;h=r.height;ratio=Math.min(devicePixelRatio||1,2);canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);ctx.setTransform(ratio,0,0,ratio,0,0);draw()};
 host.addEventListener('pointermove',e=>{const r=canvas.getBoundingClientRect();tx=e.clientX-r.left;ty=e.clientY-r.top;if(mx<-999){mx=tx;my=ty}target=1;kick()},{passive:true});
 host.addEventListener('pointerleave',()=>{target=0;kick()});
 new ResizeObserver(resize).observe(canvas);const pi=host.querySelector('.hero-portrait img');if(pi&&!pi.complete)pi.addEventListener('load',draw,{once:true});addEventListener('load',draw);resize()}
