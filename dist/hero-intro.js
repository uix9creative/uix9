// 첫 진입 시 비주얼 영역 등장 연출: 배경 → 모래 입자가 날아와 제목 글자를 이룸 → 실제 글자로 교체 → 사진 → 역할·인적 사항.
// <head>의 짧은 스크립트가 html에 hero-intro 클래스를 붙여 첫 화면을 숨겨 두며, 스크립트가 실패해도 CSS가 5초 뒤 모두 보이게 합니다.
const root=document.documentElement;
const h1=document.querySelector('.hero-revised .hero-statement');
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const add=c=>root.classList.add(c);
function finish(){root.classList.remove('hero-intro','intro-bg','intro-text','intro-portrait','intro-role','intro-facts')}
// 제목의 글자를 화면과 같은 위치·글꼴·색으로 그려 입자 목표점을 뽑습니다.
function sample(){
 const box=h1.getBoundingClientRect(),pad=8,W=Math.ceil(box.width)+pad*2,H=Math.ceil(box.height)+pad*2;
 const c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d',{willReadFrequently:true});
 const walker=document.createTreeWalker(h1,NodeFilter.SHOW_TEXT);let n;
 while((n=walker.nextNode())){if(!n.textContent.trim())continue;const cs=getComputedStyle(n.parentElement),r=document.createRange();r.selectNodeContents(n);const rect=r.getBoundingClientRect();
  g.font=`${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;if('letterSpacing' in g)g.letterSpacing=cs.letterSpacing;g.fillStyle=cs.color;g.textBaseline='alphabetic';
  const m=g.measureText(n.textContent),asc=m.fontBoundingBoxAscent??parseFloat(cs.fontSize)*.88,desc=m.fontBoundingBoxDescent??parseFloat(cs.fontSize)*.12;
  g.fillText(n.textContent,rect.left-box.left+pad,rect.top-box.top+pad+(rect.height-asc-desc)/2+asc)}
 const dot=h1.querySelector('.ax-dot');if(dot){const r=dot.getBoundingClientRect();g.fillStyle=getComputedStyle(dot).backgroundColor;g.beginPath();g.arc(r.left-box.left+pad+r.width/2,r.top-box.top+pad+r.height/2,r.width/2,0,Math.PI*2);g.fill()}
 const step=innerWidth<761?1:2,data=g.getImageData(0,0,W,H).data,groups=new Map();
 for(let y=0;y<H;y+=step)for(let x=0;x<W;x+=step){const i=(y*W+x)*4;if(data[i+3]<80)continue;const q=v=>Math.min(255,Math.round(v/48)*48);const key=`rgb(${q(data[i])},${q(data[i+1])},${q(data[i+2])})`;if(!groups.has(key))groups.set(key,[]);groups.get(key).push({tx:box.left-pad+x+(Math.random()-.5)*1.2,ty:box.top-pad+y+(Math.random()-.5)*1.2})}
 return {groups,box,step};
}
async function sand(){
 const {groups,box,step}=sample();const dpr=Math.min(2,devicePixelRatio||1),cv=document.createElement('canvas');cv.className='hero-intro-sand';cv.setAttribute('aria-hidden','true');cv.width=innerWidth*dpr;cv.height=innerHeight*dpr;document.body.appendChild(cv);
 const g=cv.getContext('2d');g.scale(dpr,dpr);const startY=scrollY,size=innerWidth<761?1.1:1.6,spread=Math.max(240,innerWidth*.45);
 const lines=[...h1.children].filter(e=>e.tagName==='SPAN').map(e=>e.getBoundingClientRect().bottom);
 const sets=[...groups].map(([color,list])=>[color,list.map(p=>{const line=Math.max(0,lines.findIndex(b=>p.ty<b));const a=Math.random()*Math.PI*.9-Math.PI*.55;const d=spread*(.45+Math.random()*.75);
  return {...p,sx:p.tx+Math.cos(a)*d+spread*.35,sy:p.ty+Math.sin(a)*d*.7+40,delay:(p.tx-box.left)/box.width*450+line*100+Math.random()*160,swirl:(Math.random()-.5)*60}})]);
 const DUR=820,TOTAL=450+300+160+DUR,ease=t=>1-Math.pow(1-t,3),t0=performance.now();
 await new Promise(done=>{function frame(now){const el=now-t0,dy=scrollY-startY;g.clearRect(0,0,innerWidth,innerHeight);
  for(const [color,list] of sets){g.fillStyle=color;for(const p of list){const k=Math.min(1,Math.max(0,(el-p.delay)/DUR));if(k<=0)continue;const e=ease(k);g.globalAlpha=Math.min(1,k*3);g.fillRect(p.sx+(p.tx-p.sx)*e+Math.sin(e*Math.PI)*p.swirl,p.sy+(p.ty-p.sy)*e-dy,size,size)}}
  g.globalAlpha=1;if(el<TOTAL)requestAnimationFrame(frame);else done()}requestAnimationFrame(frame)});
 add('intro-text');cv.classList.add('is-out');setTimeout(()=>cv.remove(),700);
}
async function run(){
 add('intro-bg');
 try{await Promise.race([document.fonts?.ready,sleep(500)])}catch{}
 await sleep(80);
 const portrait=sleep(1000).then(()=>add('intro-portrait'));
 if(h1&&!reduced)await sand();else add('intro-text');
 await sleep(150);add('intro-role');await sleep(250);add('intro-facts');await portrait;await sleep(1200);finish();
}
if(root.classList.contains('hero-intro')){if(reduced||!h1)finish();else run().catch(()=>finish())}
