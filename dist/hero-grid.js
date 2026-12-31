// 첫 화면 배경: 거의 안 보이는 촘촘한 점 격자.
// 1) 가만히 있을 때: 3~5초마다 AX 글자 안의 한 점에서 옅은 푸른 잔물결이 퍼집니다(AX가 신호를 내보내는 중심). 일정한 속도로 퍼지고 끝부분만 조금 더 빨리 옅어집니다.
//    격자를 따라 흐르던 직선 신호는 AGENTS=0으로 꺼 두었습니다.
// 2) 사진 왼쪽에 큰 AX 글자가 점으로 은은하게 새겨져 있고, 인물과 겹친 부분은 사진 뒤로 숨습니다.
//    (ANCHOR=true로 바꾸면) 사진 뒤에 가상의 마우스가 있는 것처럼 인물 둘레로 점들이 은은하게 밀려나 배경과 사진이 이어져 보입니다.
// 3) 마우스가 다가오면 둘레의 점들이 스프링처럼 밀려나고(가운데 점은 제자리), 마우스 바로 아래 점들은 옅은 푸른 빛으로 커져 가운데가 비어 보이지 않습니다.
//    떠나면 출렁이며 제자리로 돌아옵니다. 물결은 처음에 진하고 퍼질수록 빠르게 옅어집니다.
// 4) 클릭하면 누른 자리에서 물결이 퍼지며 점들이 바깥으로 출렁입니다.
// 6) 첫 진입 연출 뒤의 시작 물결은 제거했습니다(이후 연출과 겹침). 진입 연출이 끝나고 3초 뒤부터 AX 반복 물결이 시작됩니다.
// 5) 처음에는 AX 글자 정가운데에 마우스가 올라가 있는 상태로 보이고, 마우스가 들어오면 그때부터 마우스 위치에 효과가 적용됩니다.
// 성능: 사진 뒤 숨김은 미리 계산, 멈춰 있을 땐 다시 그리지 않음, 색 문자열 재사용, 거리 계산은 가까운 점만.
// 첫 화면이 보일 때만 움직이고, 동작 줄이기 설정에서는 정적인 격자만 그립니다.
const host=document.querySelector('.hero-profile'),canvas=document.querySelector('.hero-dot-grid');
if(host&&canvas){
 // 2026-12-31: 점 약 14,000개를 매 프레임 원으로 하나씩 그리던 2D 방식이 마우스 이동 중 끊김의 원인이라, 점 정보를 한 번에 넘겨 그래픽카드가 그리게 합니다(모양·색·밝기 계산은 그대로).
 // 그래픽 가속을 쓸 수 없는 환경에서는 이전 2D 방식으로 그립니다.
 const gl=canvas.getContext('webgl',{alpha:true,premultipliedAlpha:true,antialias:false,depth:false,stencil:false,powerPreference:'high-performance',failIfMajorPerformanceCaveat:true}),ctx=gl?null:canvas.getContext('2d');
 let G=null,buf=new Float32Array(0),ratioNow=1;
 const initGL=()=>{const sh=(t,src)=>{const o=gl.createShader(t);gl.shaderSource(o,src);gl.compileShader(o);return o},pr=gl.createProgram();
  gl.attachShader(pr,sh(gl.VERTEX_SHADER,'attribute vec4 p;attribute float a;uniform vec3 v;varying mediump float r;varying mediump vec4 c;varying mediump float s;void main(){float R=p.z*v.z;r=sqrt(max(R*R-.0833,.01));s=ceil(2.*R+2.);gl_PointSize=s;gl_Position=vec4(p.x/v.x*2.-1.,1.-p.y/v.y*2.,0.,1.);c=vec4(vec3(1.-.45098*p.w,1.-.29412*p.w,1.)*a,a);}'));
  gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,'precision mediump float;varying float r;varying vec4 c;varying float s;void main(){float d=length((gl_PointCoord-.5)*s);gl_FragColor=c*clamp(r+.5-d,0.,1.);}'));
  gl.linkProgram(pr);gl.useProgram(pr);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());const lp=gl.getAttribLocation(pr,'p'),la=gl.getAttribLocation(pr,'a');gl.enableVertexAttribArray(lp);gl.enableVertexAttribArray(la);gl.vertexAttribPointer(lp,4,gl.FLOAT,false,20,0);gl.vertexAttribPointer(la,1,gl.FLOAT,false,20,16);
  gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.clearColor(0,0,0,0);G={v:gl.getUniformLocation(pr,'v')}};
 if(gl){initGL();canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();G=null});canvas.addEventListener('webglcontextrestored',()=>{initGL();dirty=true;run()})}
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const GAP=12,BASE=.05,PEAK=.22,CORE_R=95,R=290,PUSH=40,PUSH_A=30,RIP=380,CLICK_RIP=520,BIG_RIP=760,BIG_GAIN=1.3,BREATH_MS=4000,BREATH=.15,PLX_P=6,PLX_G=3,WAVE=10,ANCHOR=false,LETTER=.3,K=.11,DAMP=.8,AGENTS=0,STEP_MS=150;
 let calmF=1,calmUntil=0,appear=0,mask=null,mW=0,mH=0,heatOn=false,core=0,w=0,h=0,cols=0,rows=0,ox=0,oy=0,mx=-9999,my=-9999,active=false,user=false,axC=null,raf=0,visible=true,dots=[],heat=new Float32Array(0),agents=[],waved=[],ripples=[],nextRipple=document.documentElement.classList.contains('hero-intro')?Infinity:0,last=0,idleB=1,orbitT0=0,pX=0,pY=0,plx=0,ply=0,tpx=0,tpy=0,relX=0,relY=0;
 const portraitBox=host.querySelector('.hero-portrait'),finePointer=matchMedia('(hover:hover) and (pointer:fine)');
 const idx=(i,j)=>j*cols+i;
 // 사진·캔버스 위치는 화면상 크기(진입 연출의 사진 축소·마우스 깊이감 이동 포함)가 아니라 원래 배치 기준으로 잽니다.
 // 진입 중 사진이 1.04배에서 1배로 줄어드는 동안 AX 글자·사진 뒤 숨김이 계산되면, 연출이 끝난 뒤 다시 계산할 때 글자·효과 중심이 툭 움직였기 때문입니다.
 const lay=e=>{let x=0,y=0;for(let n=e;n;n=n.offsetParent){x+=n.offsetLeft;y+=n.offsetTop}const t=getComputedStyle(e).translate.split(' ').map(parseFloat);if(t[0])x+=t[0];if(t[1])y+=t[1];/* 요소 자신의 고정 위치 보정(사진 translate 0 −10px)은 반영 */return {left:x,top:y,width:e.offsetWidth,height:e.offsetHeight}};
 // 첫 등장: 점 격자가 나타나기 시작할 때부터 1.8초 동안 밀려난 원·빛을 0에서 서서히 키웁니다(처음부터 다 밀려난 상태로 툭 나타나지 않게).
 const introOn=()=>document.documentElement.classList.contains('hero-intro');let appearT0=0;
 const rmax=rp=>rp.big?BIG_RIP:rp.k?CLICK_RIP:RIP; // big: 첫 진입 연출 뒤 AX 물결(클릭보다 크고 진함)
 const portraitAnchor=()=>{const pt=host.querySelector('.hero-portrait img');if(!pt||!pt.naturalWidth)return null;const c=lay(canvas),r=lay(pt),sc=Math.min(r.width/pt.naturalWidth,r.height/pt.naturalHeight),iw=pt.naturalWidth*sc,ih=pt.naturalHeight*sc;return {x:r.left-c.left+r.width/2,y:r.top-c.top+r.height-ih*.62,r:Math.max(iw,ih*.55)*.95}};
 const build=()=>{cols=Math.ceil(w/GAP);rows=Math.ceil(h/GAP);ox=(w-(cols-1)*GAP)/2;oy=(h-(rows-1)*GAP)/2;dots=[];for(let j=0;j<rows;j++)for(let i=0;i<cols;i++)dots.push({x:ox+i*GAP,y:oy+j*GAP,dx:0,dy:0,vx:0,vy:0,wv:0,wx:0,wy:0});heat=new Float32Array(dots.length);waved=[];markLetters();markMask();letters=dots.filter(d=>d.l&&!d.hid);setAx();dirty=true;moving=true;moving=true;
  agents=Array.from({length:AGENTS},()=>({i:Math.floor(Math.random()*cols),j:Math.floor(Math.random()*rows),di:Math.random()<.5?1:-1,dj:0,t:Math.random()*STEP_MS}))};
 // 사진 왼쪽 빈 공간에서 인물과 겹치도록 큰 "AX" 글자를 점으로 표현(글자 안의 점만 조금 더 밝게). 인물에 가려진 부분은 사진 뒤에 있는 것처럼 보입니다.
 // 효과의 기준점(AX 중심)은 화면에 실제로 보이는 AX 점들(인물에 가려진 부분 제외)의 상하좌우 끝 가운데로 잡습니다.
 const setAx=()=>{if(!letters.length)return;let x1=1e9,x2=-1e9,y1=1e9,y2=-1e9;for(const d of letters){if(d.x<x1)x1=d.x;if(d.x>x2)x2=d.x;if(d.y<y1)y1=d.y;if(d.y>y2)y2=d.y}axC={x:(x1+x2)/2,y:(y1+y2)/2};if(!user){mx=axC.x;my=axC.y;active=true}};
 const markLetters=()=>{const pt=host.querySelector('.hero-portrait img');for(const d of dots)d.l=0;if(!pt||!pt.naturalWidth||!w)return;const c=lay(canvas),r=lay(pt),sc=Math.min(r.width/pt.naturalWidth,r.height/pt.naturalHeight),ih=pt.naturalHeight*sc;
  const size=Math.round(Math.min(340,ih*.5)),cx=r.left-c.left+r.width/2,cy=r.top-c.top+r.height-ih*.6;const off=document.createElement('canvas');off.width=Math.ceil(w);off.height=Math.ceil(h);const o=off.getContext('2d');
  o.font=`800 ${size}px 'Pretendard Variable',Pretendard,sans-serif`;o.textBaseline='middle';o.textAlign='left';o.fillStyle='#fff';const wa=o.measureText('A').width,wx=o.measureText('X').width,tr=-size*.09,x0=cx-size*.02-(wa+tr+wx);o.fillText('A',x0,cy);o.fillText('X',x0+wa+tr,cy);const img=o.getImageData(0,0,off.width,off.height).data;
  // AX 중심은 글자 폭 계산값이 아니라 실제로 그려진 글자 모양의 상하좌우 끝을 재서 그 가운데로 잡습니다(글자 여백·기준선 차이로 어긋나지 않게).
  let x1=1e9,x2=-1,y1=1e9,y2=-1;const W=off.width,X0=Math.max(0,Math.floor(x0-size*.2)),X1=Math.min(W-1,Math.ceil(x0+wa+wx+size*.2)),Y0=Math.max(0,Math.floor(cy-size)),Y1=Math.min(off.height-1,Math.ceil(cy+size));for(let y=Y0;y<=Y1;y++)for(let x=X0;x<=X1;x++)if(img[(y*W+x)*4+3]>128){if(x<x1)x1=x;if(x>x2)x2=x;if(y<y1)y1=y;if(y>y2)y2=y}
  axC=x2>=0?{x:(x1+x2)/2,y:(y1+y2)/2}:{x:x0+(wa+tr+wx)/2,y:cy};if(!user){mx=axC.x;my=axC.y;active=true}
  for(const d of dots){const x=Math.round(d.x),y=Math.round(d.y);if(x>=0&&y>=0&&x<off.width&&y<off.height)d.l=img[(y*off.width+x)*4+3]>128?1:0}};
 const DIRS=[[1,0],[-1,0],[0,1],[0,-1]];
 const moveAgent=a=>{if(Math.random()<.28){const turn=DIRS.filter(d=>d[0]!==-a.di||d[1]!==-a.dj);[a.di,a.dj]=turn[Math.floor(Math.random()*turn.length)]}
  a.i+=a.di;a.j+=a.dj;if(a.i<0||a.i>=cols){a.di*=-1;a.i=Math.max(0,Math.min(cols-1,a.i))}if(a.j<0||a.j>=rows){a.dj*=-1;a.j=Math.max(0,Math.min(rows-1,a.j))}heat[idx(a.i,a.j)]=1};
 // 사진 뒤 숨김: 매 프레임 사진을 지우개로 덮던 방식(무거움) 대신, 크기·배치가 바뀔 때만 점마다 '사진 뒤인지'를 미리 계산해 둡니다.
 const markMask=()=>{const pt=host.querySelector('.hero-portrait img');for(const d of dots)d.hid=0;mask=null;if(!pt||!pt.complete||!pt.naturalWidth||!w)return;
  const c=lay(canvas),r=lay(pt),sc=Math.min(r.width/pt.naturalWidth,r.height/pt.naturalHeight),iw=pt.naturalWidth*sc,ih=pt.naturalHeight*sc;
  const off=document.createElement('canvas');off.width=Math.ceil(w);off.height=Math.ceil(h);const o=off.getContext('2d',{willReadFrequently:true});o.drawImage(pt,r.left-c.left+(r.width-iw)/2,r.top-c.top+r.height-ih,iw,ih);
  const img=o.getImageData(0,0,off.width,off.height).data;mW=off.width;mH=off.height;mask=new Uint8Array(mW*mH);for(let k=0;k<mask.length;k++)mask[k]=img[k*4+3]>40?255:0;
  // 2026-12-10: 가장자리를 부드럽게(가로·세로 각 ±5px 평균). 숨 쉬는 원에 밀려 인물 윤곽을 넘나드는 점이 켜졌다 꺼졌다 깜빡이던 문제를, 윤곽에 가까울수록 서서히 옅어지게 바꿔 해결합니다.
  {const B=5,tmp=new Uint8Array(mW*mH),win=2*B+1;for(let y=0;y<mH;y++){let sum=0;const o0=y*mW;for(let x=-B;x<=B;x++)sum+=mask[o0+Math.min(mW-1,Math.max(0,x))];for(let x=0;x<mW;x++){tmp[o0+x]=sum/win;sum+=mask[o0+Math.min(mW-1,x+B+1)]-mask[o0+Math.max(0,x-B)]}}
   for(let x=0;x<mW;x++){let sum=0;for(let y=-B;y<=B;y++)sum+=tmp[Math.min(mH-1,Math.max(0,y))*mW+x];for(let y=0;y<mH;y++){mask[y*mW+x]=sum/win;sum+=tmp[Math.min(mH-1,y+B+1)*mW+x]-tmp[Math.max(0,y-B)*mW+x]}}}
  for(const d of dots){const x=Math.round(d.x),y=Math.round(d.y);if(x>=0&&y>=0&&x<mW&&y<mH)d.hid=mask[y*mW+x]>=128?1:0}};
 // 그릴 때는 밀려난 '현재 위치'가 사진(인물) 위인지로 판단합니다. 원래 자리만 보면, 마우스에 밀리거나 커진 점이 인물 위로 넘어가 사진 위에 그려지는 문제가 있었습니다.
 // 보이는 정도(0~1): 인물 위는 0, 윤곽 바깥 몇 px 구간은 서서히 1로(소수점 위치까지 이어지게 주변 4칸을 섞어 읽음).
 const vis=(x,y)=>{if(!mask)return 1;const xi=Math.floor(x),yi=Math.floor(y);if(xi<0||yi<0||xi>=mW-1||yi>=mH-1)return 1;const fx=x-xi,fy=y-yi,k=yi*mW+xi,sv=(mask[k]*(1-fx)+mask[k+1]*fx)*(1-fy)+(mask[k+mW]*(1-fx)+mask[k+mW+1]*fx)*fy;return sv>=128?0:sv<=8?1:1-(sv-8)/120};
 // 색 문자열 재사용(매 프레임 새 문자열을 만들지 않아 메모리 정리로 인한 끊김을 줄임)
 const colorCache=new Map();const color=(q,a)=>{const k=Math.round(q*40)*1000+Math.round(Math.min(1,a)*200);let v=colorCache.get(k);if(!v){const qq=Math.round(q*40)/40,aa=Math.round(Math.min(1,a)*200)/200;v=`rgba(${Math.round(255-115*qq)},${Math.round(255-75*qq)},255,${aa})`;colorCache.set(k,v)}return v};
 const PLAIN=`rgba(255,255,255,${BASE})`,LETT=`rgba(255,255,255,${BASE+LETTER})`;
 const draw=()=>{if(gl&&!G)return;let m0=0;if(gl){if(buf.length<dots.length*5)buf=new Float32Array(dots.length*5)}else ctx.clearRect(0,0,w,h);const put=(x,y,r,q,a)=>{buf[m0++]=x;buf[m0++]=y;buf[m0++]=r;buf[m0++]=q;buf[m0++]=a>1?1:a};const plain=gl?null:new Path2D(),letter=gl?null:new Path2D(),rP=.7,rL=1.1,coreOn=core>.01;
  for(let n=0;n<dots.length;n++){const d=dots[n];const px=d.x+d.dx,py=d.y+d.dy;if(d.hid&&!d.dx&&!d.dy&&!relX&&!relY)continue;const vz=vis(px-relX,py-relY);if(vz<=0)continue;const ddx=d.dx,ddy=d.dy,mm=ddx*ddx+ddy*ddy,ww=d.wx||d.wy?Math.min(1,Math.hypot(d.wx,d.wy)/WAVE):0,m=Math.max(mm>0?Math.min(1,Math.sqrt(mm)/PUSH):0,ww),/* 물결이 미는 점은 마무리 장면과 같은 기준(10px=최대)으로 밝게 */hq=d.wv>heat[n]?d.wv:heat[n];
   let c=0;if(coreOn){const ex=d.x-mx,ey=d.y-my;if(ex>-CORE_R&&ex<CORE_R&&ey>-CORE_R&&ey<CORE_R){const dist=Math.sqrt(ex*ex+ey*ey);if(dist<CORE_R)c=core*idleB*(1-dist/CORE_R)**1.5}}
   // 변화가 없는 점은 한 번에 모아 그려 성능을 아낍니다(점 간격이 촘촘해져 개수가 많기 때문).
   if(m<.01&&hq<.01&&c<.01&&vz>=1){if(gl){put(px,py,d.l?rL:rP,0,d.l?BASE+LETTER:BASE);continue}const P=d.l?letter:plain,r=d.l?rL:rP;P.moveTo(px+r,py);P.arc(px,py,r,0,6.2832);continue}
   const q=Math.max(hq,.55*c),a=(BASE+LETTER*d.l+(PEAK-BASE)*m+.75*hq+.14*c)*vz,r=.7+.4*d.l+.8*m+1.1*hq+.6*c;
   if(gl){put(px,py,r,q,a);continue}
   ctx.fillStyle=color(q,a);ctx.beginPath();ctx.arc(px,py,r,0,6.2832);ctx.fill()}
  if(gl){gl.viewport(0,0,canvas.width,canvas.height);gl.uniform3f(G.v,w,h,ratioNow);gl.clear(gl.COLOR_BUFFER_BIT);gl.bufferData(gl.ARRAY_BUFFER,buf.subarray(0,m0),gl.DYNAMIC_DRAW);gl.drawArrays(gl.POINTS,0,m0/5);return}
  ctx.fillStyle=PLAIN;ctx.fill(plain);ctx.fillStyle=LETT;ctx.fill(letter)};
 let letters=[],dirty=true,moving=true;/* moving: 마우스가 움직였거나 점이 아직 출렁이는 중일 때만 스프링 계산 */
 // 스크롤로 화면이 넘어가는 동안에는 점 격자를 마지막 모습 그대로 멈춥니다(2026-12-31). 전체 화면 캔버스를 매 프레임 다시 그려 첫 화면 → 전문 역량 전환이 끊기던 원인입니다. 멈춘 시간만큼 숨쉬기 시계도 늦춰 이어질 때 튀지 않습니다.
 let hold=0,skipped=0,prevY=scrollY;
 const frame=now=>{raf=0;const dt=Math.min(64,now-(last||now));if(performance.now()<hold){skipped+=last?now-last:0;last=now;raf=requestAnimationFrame(frame);return}last=now;const pc=core;core+=((active?1:0)-core)*.1;if(Math.abs(core-pc)>.001)dirty=true;
  if(!reduced.matches){
   // 숨쉬기: 밀려난 원의 중심은 기준점(마우스가 있으면 마우스 위치, 없으면 AX 정가운데)에 그대로 두고, 크기·밝기만 4초 주기로 숨 쉬듯 변합니다(맴돌기 없음).
   const cen=user?{x:pX,y:pY}:axC;
   if(cen){if(!orbitT0)orbitT0=now;const ramp=Math.min(1,(now-orbitT0)/3000);mx=cen.x;my=cen.y;idleB=1+BREATH*ramp*Math.sin((now-skipped)*6.2832/BREATH_MS);active=true;moving=true;dirty=true}else{orbitT0=0;idleB=1}
   // 첫 물결이 퍼지는 동안(1.8초)은 숨 쉬는 원을 15%로 줄였다가 다시 키워, 마무리 장면 도착 물결과 같은 모습으로 보이게 합니다.
   {const ct=now<calmUntil?.15:1;if(Math.abs(ct-calmF)>.002){calmF+=(ct-calmF)*(1-Math.pow(.88,dt/16.7));moving=true;dirty=true}else calmF=ct;idleB*=calmF}
   if(appear<1){const html=document.documentElement.classList;if(!appearT0&&(!introOn()||html.contains('intro-bgfade')))appearT0=now;const t=appearT0?Math.min(1,(now-appearT0)/1800):0;appear=t*t*(3-2*t);idleB*=appear;moving=true;dirty=true}
   if(nextRipple===Infinity&&!introOn())nextRipple=now+3000;
   // 마우스 깊이감: 사진은 마우스 쪽으로 최대 6px, 점 격자는 반대로 3px 천천히 따라갑니다. 사진 판별 위치도 같은 만큼 옮깁니다.
   const kp=1-Math.pow(.94,dt/16.7);plx+=(tpx-plx)*kp;ply+=(tpy-ply)*kp;if(Math.abs(tpx-plx)<.001)plx=tpx;if(Math.abs(tpy-ply)<.001)ply=tpy;const nX=plx*(PLX_P+PLX_G),nY=ply*(PLX_P+PLX_G);
   if(nX!==relX||nY!==relY){relX=nX;relY=nY;if(portraitBox)portraitBox.style.translate=`${(plx*PLX_P).toFixed(2)}px ${(ply*PLX_P).toFixed(2)}px`;canvas.style.translate=`${(-plx*PLX_G).toFixed(2)}px ${(-ply*PLX_G).toFixed(2)}px`;dirty=true}
   for(const a of agents){a.t+=dt;while(a.t>=STEP_MS){a.t-=STEP_MS;moveAgent(a)}}
   if(now>nextRipple){const src=letters.length?letters[Math.floor(Math.random()*letters.length)]:{x:ox+Math.random()*(w-2*ox),y:oy+Math.random()*(h-2*oy)};ripples.push({x:src.x,y:src.y,r:0});nextRipple=now+3000+Math.random()*2000}
   if(ripples.length||heatOn){const decay=Math.pow(.955,dt/16.7);let any=false;for(let n=0;n<heat.length;n++){if(heat[n]>.001){heat[n]*=decay;any=true}else heat[n]=0}heatOn=any;if(any)dirty=true}
   // 클릭 물결(rp.k): 고리 모양으로만 밝게 빛나며(잔상 없이) 바깥으로 퍼지고, 고리가 지나가는 점을 잠깐 바깥으로 밀었다 놓아 수면처럼 출렁입니다.
   if(waved.length){for(const d of waved){d.wv=0;d.wx=0;d.wy=0}waved=[];dirty=true;moving=true}
   for(const rp of ripples){const max=rmax(rp);rp.r+=dt*(rp.big?.34:rp.k?.32:.2);const amp=Math.max(0,1-rp.r/max)**(rp.big?1.8:rp.k?1.1:2.4);/* 주기 잔물결: 일정한 속도(물방울처럼 퍼짐), 끝부분만 조금 더 빨리 옅어짐(지수 2→2.4) *//* 첫 물결(big): 처음엔 천천히, 퍼질수록 빨라지며 더 빨리 옅어짐(2026-12-04) */if(amp<=0)continue;dirty=true;const band=rp.big?24:rp.k?22:14,i0=Math.max(0,Math.floor((rp.x-rp.r-band-ox)/GAP)),i1=Math.min(cols-1,Math.ceil((rp.x+rp.r+band-ox)/GAP)),j0=Math.max(0,Math.floor((rp.y-rp.r-band-oy)/GAP)),j1=Math.min(rows-1,Math.ceil((rp.y+rp.r+band-oy)/GAP));if(!rp.k)heatOn=true;else moving=true;
    for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const n=idx(i,j),d=dots[n],ex=d.x-rp.x,ey=d.y-rp.y,dist=Math.sqrt(ex*ex+ey*ey),dd=Math.abs(dist-rp.r);if(dd>=band)continue;const f=1-dd/band;
     if(!rp.k){heat[n]=Math.min(1,Math.max(heat[n],amp*f));continue}
     const v=amp*f*f*(rp.big?BIG_GAIN:1);if(!d.wv)waved.push(d);if(v>(d.wv||0))d.wv=v;if(dist>.01){const o=WAVE*v;d.wx=(d.wx||0)+ex/dist*o;d.wy=(d.wy||0)+ey/dist*o}}}
   if(ripples.length)ripples=ripples.filter(rp=>rp.r<rmax(rp));
   // 사진 뒤의 가상 마우스: 인물 상반신 쪽을 중심으로 점들이 항상 은은하게 밀려나 있고, 천천히 숨 쉬듯 커졌다 작아집니다.
   const pr=ANCHOR?portraitAnchor():null,breath=.85+.15*Math.sin(now/1500);
   if(moving||pr){let anyMove=false;for(const d of dots){let tx=0,ty=0;if(active){const ex=d.x-mx,ey=d.y-my;if(ex>-R*1.2&&ex<R*1.2&&ey>-R*1.2&&ey<R*1.2){const dist=Math.sqrt(ex*ex+ey*ey),Rb=R*idleB;if(dist<Rb&&dist>.01){const t=dist/Rb,sn=Math.sin(Math.PI*t),f=PUSH*1.25*idleB*sn*sn*(1-t)**.5;tx=ex/dist*f;ty=ey/dist*f}}}
    if(d.wx||d.wy){tx+=d.wx;ty+=d.wy}
    if(pr){const ex=d.x-pr.x,ey=(d.y-pr.y)*.7,dist=Math.hypot(ex,ey),ra=pr.r*breath;if(dist<ra&&dist>.01){const f=PUSH_A*(1-dist/ra)**1.6;tx+=ex/dist*f;ty+=ey/dist*f/.7*.7}}
    if(d.vx||d.vy||tx!==d.dx||ty!==d.dy){const nvx=(d.vx+(tx-d.dx)*K)*DAMP,nvy=(d.vy+(ty-d.dy)*K)*DAMP;if(Math.abs(nvx)<.005&&Math.abs(nvy)<.005&&Math.abs(tx-d.dx)<.02&&Math.abs(ty-d.dy)<.02){d.vx=d.vy=0;d.dx=tx;d.dy=ty;dirty=true}else{d.vx=nvx;d.vy=nvy;d.dx+=nvx;d.dy+=nvy;dirty=true;anyMove=true}}}moving=anyMove}}
  // 바뀐 것이 없으면(멈춰 있는 상태) 다시 그리지 않아 쉬는 동안 부담이 거의 없습니다.
  if(dirty){draw();dirty=false}if(visible&&!document.hidden&&!reduced.matches)raf=requestAnimationFrame(frame)};
 const run=()=>{if(!raf&&visible&&!document.hidden&&!reduced.matches){last=0;raf=requestAnimationFrame(frame)}};
 // 마우스 위치 기준값은 스크롤·크기 변경 때만 다시 잽니다(움직일 때마다 화면 배치를 다시 계산하지 않게).
 let base=null;const origin=()=>{if(!base){const r=canvas.getBoundingClientRect(),b=host.getBoundingClientRect();base={x:r.left+plx*PLX_G,y:r.top+ply*PLX_G,l:b.left,t:b.top,w:b.width,h:b.height}}return base};
 const resize=()=>{const r=canvas.getBoundingClientRect();w=r.width;h=r.height;const ratio=Math.min(devicePixelRatio||1,2);canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);ratioNow=ratio;if(ctx)ctx.setTransform(ratio,0,0,ratio,0,0);base=null;build();draw()};
 // 기본 상태: AX 글자 정가운데에 가상의 마우스가 놓인 것처럼 효과를 보여 주고, 실제 마우스가 들어오면 그 위치를 따라갑니다. 마우스가 나가면 다시 AX 가운데로 돌아갑니다.
 host.addEventListener('pointermove',e=>{const o=origin();mx=pX=e.clientX-o.x+plx*PLX_G;my=pY=e.clientY-o.y+ply*PLX_G;user=true;if(finePointer.matches){tpx=Math.max(-1,Math.min(1,(e.clientX-o.l)/o.w*2-1));tpy=Math.max(-1,Math.min(1,(e.clientY-o.t)/o.h*2-1))}active=true;moving=true;run()},{passive:true});
 // 클릭(누르기)하면 그 자리에서 물결이 퍼집니다. 동작 줄이기 설정에서는 동작하지 않습니다.
 host.addEventListener('pointerdown',e=>{if(reduced.matches||e.button>0)return;const r=canvas.getBoundingClientRect();ripples.push({x:e.clientX-r.left,y:e.clientY-r.top,r:0,k:1});if(ripples.length>6)ripples.shift();moving=true;dirty=true;run()},{passive:true});
 // 첫 진입 연출이 끝나면(hero-intro.js의 hero-intro-done) AX 글자 가운데에서 클릭 물결보다 크고(반경 760px, 클릭 520px) 진한(밝기 1.6배) 물결이 한 번 번집니다(2026-12-04 사용자 지시).
 document.addEventListener('hero-intro-done',()=>{if(reduced.matches)return;const c=axC||{x:w/2,y:h/2};nextRipple=performance.now()+3000;/* 2026-12-04 사용자 지시: 첫 화면의 시작 물결은 이후 연출과 겹쳐 제거. 진입 연출이 끝나고 3초 뒤부터 AX 반복 물결 */setTimeout(relayout,900)});/* 사진 확대 연출이 끝난 뒤 AX 기준점을 한 번 더 확정해, 이후에는 위치가 바뀌지 않게 합니다 */
 host.addEventListener('pointerleave',()=>{user=false;orbitT0=0;tpx=tpy=0;if(axC){mx=axC.x;my=axC.y;active=true}else active=false;moving=true;run()});
 // 첫 화면은 고정(sticky)돼 있어 본문이 위를 다 덮은 뒤에도 '보임'으로 판정됩니다. 스크롤이 첫 화면 높이를 지나면 멈춰, 다른 화면의 움직임이 끊기지 않게 합니다(2026-12-30).
 let heroH=host.offsetHeight;addEventListener('resize',()=>{heroH=host.offsetHeight},{passive:true});addEventListener('load',()=>{heroH=host.offsetHeight});
 const seen=()=>{if(scrollY!==prevY){prevY=scrollY;base=null;hold=performance.now()+160}visible=scrollY<heroH;if(visible)run()};addEventListener('scroll',seen,{passive:true});addEventListener('resize',seen,{passive:true});addEventListener('pageshow',seen);seen();
 document.addEventListener('visibilitychange',run);
 new ResizeObserver(resize).observe(canvas);const pi=host.querySelector('.hero-portrait img');const relayout=()=>{markLetters();markMask();letters=dots.filter(d=>d.l&&!d.hid);setAx();dirty=true;moving=true;draw()};if(pi&&!pi.complete)pi.addEventListener('load',relayout,{once:true});addEventListener('load',relayout);document.fonts&&document.fonts.ready.then(relayout);setTimeout(relayout,9500);resize();run()}
