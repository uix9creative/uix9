// 첫 화면 배경: 거의 안 보이는 촘촘한 점 격자.
// 1) 가만히 있을 때: 5~8초마다 AX 글자 안의 한 점에서 옅은 붉은 잔물결(메인 영역 색)이 퍼집니다(AX가 신호를 내보내는 중심).
//    격자를 따라 흐르던 직선 신호는 AGENTS=0으로 꺼 두었습니다.
// 2) 사진 왼쪽에 큰 AX 글자가 점으로 은은하게 새겨져 있고, 인물과 겹친 부분은 사진 뒤로 숨습니다.
//    (ANCHOR=true로 바꾸면) 사진 뒤에 가상의 마우스가 있는 것처럼 인물 둘레로 점들이 은은하게 밀려나 배경과 사진이 이어져 보입니다.
// 3) 마우스가 다가오면 둘레의 점들이 스프링처럼 밀려나고(가운데 점은 제자리), 마우스 바로 아래 점들은 옅은 붉은 빛으로 커져 가운데가 비어 보이지 않습니다.
//    떠나면 출렁이며 제자리로 돌아옵니다. 물결은 처음에 진하고 퍼질수록 빠르게 옅어집니다.
// 4) 처음에는 AX 글자 정가운데에 마우스가 올라가 있는 상태로 보이고, 마우스가 들어오면 그때부터 마우스 위치에 효과가 적용됩니다.
// 첫 화면이 보일 때만 움직이고, 동작 줄이기 설정에서는 정적인 격자만 그립니다.
const host=document.querySelector('.hero-profile'),canvas=document.querySelector('.hero-dot-grid');
if(host&&canvas){const ctx=canvas.getContext('2d');const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const GAP=12,BASE=.05,PEAK=.22,CORE_R=95,R=290,PUSH=40,PUSH_A=30,RIP=380,ANCHOR=false,LETTER=.3,K=.11,DAMP=.8,AGENTS=0,STEP_MS=150;
 let core=0,w=0,h=0,cols=0,rows=0,ox=0,oy=0,mx=-9999,my=-9999,active=false,user=false,axC=null,raf=0,visible=true,dots=[],heat=new Float32Array(0),agents=[],ripples=[],nextRipple=0,last=0;
 const idx=(i,j)=>j*cols+i;
 const portraitAnchor=()=>{const pt=host.querySelector('.hero-portrait img');if(!pt||!pt.naturalWidth)return null;const c=canvas.getBoundingClientRect(),r=pt.getBoundingClientRect(),sc=Math.min(r.width/pt.naturalWidth,r.height/pt.naturalHeight),iw=pt.naturalWidth*sc,ih=pt.naturalHeight*sc;return {x:r.left-c.left+r.width/2,y:r.top-c.top+r.height-ih*.62,r:Math.max(iw,ih*.55)*.95}};
 const build=()=>{cols=Math.ceil(w/GAP);rows=Math.ceil(h/GAP);ox=(w-(cols-1)*GAP)/2;oy=(h-(rows-1)*GAP)/2;dots=[];for(let j=0;j<rows;j++)for(let i=0;i<cols;i++)dots.push({x:ox+i*GAP,y:oy+j*GAP,dx:0,dy:0,vx:0,vy:0});heat=new Float32Array(dots.length);markLetters();
  agents=Array.from({length:AGENTS},()=>({i:Math.floor(Math.random()*cols),j:Math.floor(Math.random()*rows),di:Math.random()<.5?1:-1,dj:0,t:Math.random()*STEP_MS}))};
 // 사진 왼쪽 빈 공간에서 인물과 겹치도록 큰 "AX" 글자를 점으로 표현(글자 안의 점만 조금 더 밝게). 인물에 가려진 부분은 사진 뒤에 있는 것처럼 보입니다.
 const markLetters=()=>{const pt=host.querySelector('.hero-portrait img');for(const d of dots)d.l=0;if(!pt||!pt.naturalWidth||!w)return;const c=canvas.getBoundingClientRect(),r=pt.getBoundingClientRect(),sc=Math.min(r.width/pt.naturalWidth,r.height/pt.naturalHeight),ih=pt.naturalHeight*sc;
  const size=Math.round(Math.min(340,ih*.5)),cx=r.left-c.left+r.width/2,cy=r.top-c.top+r.height-ih*.6;const off=document.createElement('canvas');off.width=Math.ceil(w);off.height=Math.ceil(h);const o=off.getContext('2d');
  o.font=`800 ${size}px 'Pretendard Variable',Pretendard,sans-serif`;o.textBaseline='middle';o.textAlign='left';o.fillStyle='#fff';const wa=o.measureText('A').width,wx=o.measureText('X').width,tr=-size*.09,x0=cx-size*.02-(wa+tr+wx);o.fillText('A',x0,cy);o.fillText('X',x0+wa+tr,cy);axC={x:x0+(wa+tr+wx)/2,y:cy};if(!user){mx=axC.x;my=axC.y;active=true}const img=o.getImageData(0,0,off.width,off.height).data;
  for(const d of dots){const x=Math.round(d.x),y=Math.round(d.y);if(x>=0&&y>=0&&x<off.width&&y<off.height)d.l=img[(y*off.width+x)*4+3]>128?1:0}};
 const DIRS=[[1,0],[-1,0],[0,1],[0,-1]];
 const moveAgent=a=>{if(Math.random()<.28){const turn=DIRS.filter(d=>d[0]!==-a.di||d[1]!==-a.dj);[a.di,a.dj]=turn[Math.floor(Math.random()*turn.length)]}
  a.i+=a.di;a.j+=a.dj;if(a.i<0||a.i>=cols){a.di*=-1;a.i=Math.max(0,Math.min(cols-1,a.i))}if(a.j<0||a.j>=rows){a.dj*=-1;a.j=Math.max(0,Math.min(rows-1,a.j))}heat[idx(a.i,a.j)]=1};
 const mask=()=>{const pt=host.querySelector('.hero-portrait img');if(!pt||!pt.complete||!pt.naturalWidth)return;const c=canvas.getBoundingClientRect(),r=pt.getBoundingClientRect(),sc=Math.min(r.width/pt.naturalWidth,r.height/pt.naturalHeight),iw=pt.naturalWidth*sc,ih=pt.naturalHeight*sc;ctx.save();ctx.globalCompositeOperation='destination-out';ctx.drawImage(pt,r.left-c.left+(r.width-iw)/2,r.top-c.top+r.height-ih,iw,ih);ctx.restore()};
 const draw=()=>{ctx.clearRect(0,0,w,h);const plain=new Path2D(),letter=new Path2D(),rP=.7,rL=1.1;
  for(let n=0;n<dots.length;n++){const d=dots[n],m=Math.min(1,Math.hypot(d.dx,d.dy)/PUSH),hq=heat[n],c=core>.01?core*Math.max(0,1-Math.hypot(d.x-mx,d.y-my)/CORE_R)**1.5:0;
   // 변화가 없는 점은 한 번에 모아 그려 성능을 아낍니다(점 간격이 촘촘해져 개수가 많기 때문).
   if(m<.01&&hq<.01&&c<.01){const P=d.l?letter:plain,r=d.l?rL:rP;P.moveTo(d.x+d.dx+r,d.y+d.dy);P.arc(d.x+d.dx,d.y+d.dy,r,0,6.2832);continue}
   const q=Math.max(hq,.55*c),a=BASE+LETTER*d.l+(PEAK-BASE)*m+.75*hq+.14*c,r=.7+.4*d.l+.8*m+1.1*hq+.6*c;
   const cg=Math.round(255-165*q),cb=Math.round(255-175*q);ctx.fillStyle=`rgba(255,${cg},${cb},${Math.min(1,a).toFixed(3)})`;/* 메인 영역 색(빨강 밝은 톤 #ff5a4f) 쪽으로 물듦 */ctx.beginPath();ctx.arc(d.x+d.dx,d.y+d.dy,r,0,6.2832);ctx.fill()}
  ctx.fillStyle=`rgba(255,255,255,${BASE})`;ctx.fill(plain);ctx.fillStyle=`rgba(255,255,255,${BASE+LETTER})`;ctx.fill(letter);mask()};
 const frame=now=>{raf=0;const dt=Math.min(64,now-(last||now));last=now;core+=((active?1:0)-core)*.1;
  if(!reduced.matches){
   for(const a of agents){a.t+=dt;while(a.t>=STEP_MS){a.t-=STEP_MS;moveAgent(a)}}
   if(now>nextRipple){const L=dots.filter(d=>d.l),src=L.length?L[Math.floor(Math.random()*L.length)]:{x:ox+Math.random()*(w-2*ox),y:oy+Math.random()*(h-2*oy)};ripples.push({x:src.x,y:src.y,r:0});nextRipple=now+5000+Math.random()*3000}
   const decay=Math.pow(.955,dt/16.7);for(let n=0;n<heat.length;n++)heat[n]*=decay;
   for(const rp of ripples){rp.r+=dt*.2;const amp=(1-rp.r/RIP)**2;if(amp<=0)continue;const i0=Math.max(0,Math.floor((rp.x-rp.r-16-ox)/GAP)),i1=Math.min(cols-1,Math.ceil((rp.x+rp.r+16-ox)/GAP)),j0=Math.max(0,Math.floor((rp.y-rp.r-16-oy)/GAP)),j1=Math.min(rows-1,Math.ceil((rp.y+rp.r+16-oy)/GAP));
    for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const n=idx(i,j),dd=Math.abs(Math.hypot(dots[n].x-rp.x,dots[n].y-rp.y)-rp.r);if(dd<14)heat[n]=Math.min(1,Math.max(heat[n],amp*(1-dd/14)))}}
   ripples=ripples.filter(rp=>rp.r<RIP);
   // 사진 뒤의 가상 마우스: 인물 상반신 쪽을 중심으로 점들이 항상 은은하게 밀려나 있고, 천천히 숨 쉬듯 커졌다 작아집니다.
   const pr=ANCHOR?portraitAnchor():null,breath=.85+.15*Math.sin(now/1500);
   for(const d of dots){let tx=0,ty=0;if(active){const ex=d.x-mx,ey=d.y-my,dist=Math.hypot(ex,ey);if(dist<R&&dist>.01){const t=dist/R,sn=Math.sin(Math.PI*t),f=PUSH*1.25*sn*sn*(1-t)**.5;tx=ex/dist*f;ty=ey/dist*f}}
    if(pr){const ex=d.x-pr.x,ey=(d.y-pr.y)*.7,dist=Math.hypot(ex,ey),ra=pr.r*breath;if(dist<ra&&dist>.01){const f=PUSH_A*(1-dist/ra)**1.6;tx+=ex/dist*f;ty+=ey/dist*f/.7*.7}}
    if(tx||ty||d.dx||d.dy||d.vx||d.vy){d.vx=(d.vx+(tx-d.dx)*K)*DAMP;d.vy=(d.vy+(ty-d.dy)*K)*DAMP;d.dx+=d.vx;d.dy+=d.vy;if(!tx&&!ty&&Math.abs(d.dx)<.02&&Math.abs(d.dy)<.02&&Math.abs(d.vx)<.02&&Math.abs(d.vy)<.02){d.dx=d.dy=d.vx=d.vy=0}}}}
  draw();if(visible&&!document.hidden&&!reduced.matches)raf=requestAnimationFrame(frame)};
 const run=()=>{if(!raf&&visible&&!document.hidden&&!reduced.matches){last=0;raf=requestAnimationFrame(frame)}};
 const resize=()=>{const r=canvas.getBoundingClientRect();w=r.width;h=r.height;const ratio=Math.min(devicePixelRatio||1,2);canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);ctx.setTransform(ratio,0,0,ratio,0,0);build();draw()};
 // 기본 상태: AX 글자 정가운데에 가상의 마우스가 놓인 것처럼 효과를 보여 주고, 실제 마우스가 들어오면 그 위치를 따라갑니다. 마우스가 나가면 다시 AX 가운데로 돌아갑니다.
 host.addEventListener('pointermove',e=>{const r=canvas.getBoundingClientRect();mx=e.clientX-r.left;my=e.clientY-r.top;user=true;active=true;run()},{passive:true});
 host.addEventListener('pointerleave',()=>{user=false;if(axC){mx=axC.x;my=axC.y;active=true}else active=false;run()});
 new IntersectionObserver(es=>{visible=es[0].isIntersecting;if(visible)run()},{threshold:0}).observe(host);
 document.addEventListener('visibilitychange',run);
 new ResizeObserver(resize).observe(canvas);const pi=host.querySelector('.hero-portrait img');const relayout=()=>{markLetters();draw()};if(pi&&!pi.complete)pi.addEventListener('load',relayout,{once:true});addEventListener('load',relayout);document.fonts&&document.fonts.ready.then(relayout);setTimeout(relayout,9500);resize();run()}
