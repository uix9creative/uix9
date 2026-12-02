// 첫 화면 배경: 옅은 점 격자. 왼쪽 메뉴 막대처럼 마우스에 가까울수록 점이 더 진하고 크게(최대 지름 약 7px) 바뀌며, 마우스가 떠나면 천천히 원래대로 돌아갑니다.
// 움직임이 없으면 다시 그리지 않습니다. 동작 줄이기 설정에서는 정적인 격자만 그립니다.
const host=document.querySelector('.hero-profile'),canvas=document.querySelector('.hero-dot-grid');
if(host&&canvas){const ctx=canvas.getContext('2d');const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const GAP=28,BASE=.16,PEAK=.7,R=190;let w=0,h=0,ratio=1,mx=-9999,my=-9999,tx=-9999,ty=-9999,glow=0,target=0,raf=0;
 const draw=()=>{ctx.clearRect(0,0,w,h);const ox=(w%GAP)/2,oy=(h%GAP)/2;for(let y=oy;y<h;y+=GAP){for(let x=ox;x<w;x+=GAP){const d=Math.hypot(x-mx,y-my),k=glow*Math.max(0,1-d/R)**1.6,a=BASE+(PEAK-BASE)*k,r=1+2.4*k;ctx.fillStyle=`rgba(255,255,255,${a.toFixed(3)})`;ctx.beginPath();ctx.arc(x,y,r,0,6.2832);ctx.fill()}}};
 const step=()=>{raf=0;mx+=(tx-mx)*.18;my+=(ty-my)*.18;glow+=(target-glow)*.12;draw();if(Math.abs(tx-mx)>.5||Math.abs(ty-my)>.5||Math.abs(target-glow)>.01)raf=requestAnimationFrame(step)};
 const kick=()=>{if(!raf&&!reduced.matches)raf=requestAnimationFrame(step)};
 const resize=()=>{const r=canvas.getBoundingClientRect();w=r.width;h=r.height;ratio=Math.min(devicePixelRatio||1,2);canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);ctx.setTransform(ratio,0,0,ratio,0,0);draw()};
 host.addEventListener('pointermove',e=>{const r=canvas.getBoundingClientRect();tx=e.clientX-r.left;ty=e.clientY-r.top;if(mx<-999){mx=tx;my=ty}target=1;kick()},{passive:true});
 host.addEventListener('pointerleave',()=>{target=0;kick()});
 new ResizeObserver(resize).observe(canvas);resize()}
