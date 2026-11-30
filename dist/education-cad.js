// Original CAD-like study: a quiet rotating product volume, not archival footage.
const canvas=document.querySelector('.education-cad');
if(canvas){const ctx=canvas.getContext('2d'),reduced=matchMedia('(prefers-reduced-motion: reduce)');let w=0,h=0,frame=0,visible=false,last=0;
function draw(t=0){ctx.clearRect(0,0,w,h);const angle=reduced.matches?.45:t*.000045,c=Math.cos(angle),s=Math.sin(angle),cx=w*.35,cy=h*.65,scale=Math.min(w,h)*.25;
const project=([x,y,z])=>{const X=x*c+z*s,Z=z*c-x*s,Y=y*.9-Z*.3;return[cx+X*scale,cy+Y*scale]};ctx.lineWidth=.7;ctx.strokeStyle='#7b8492';
for(let k=0;k<=12;k++){const z=-1+k/6,points=[[-1,-.5,z],[1,-.5,z],[1,.5,z],[-1,.5,z],[-1,-.5,z]].map(project);ctx.beginPath();points.forEach((p,i)=>i?ctx.lineTo(...p):ctx.moveTo(...p));ctx.stroke()}
ctx.strokeStyle='#444d5a';for(let j=0;j<=8;j++){const x=-1+j/4,a=project([x,.5,-1]),b=project([x,.5,1]);ctx.beginPath();ctx.moveTo(...a);ctx.lineTo(...b);ctx.stroke()}}
function tick(t){frame=0;if(!visible||document.hidden||reduced.matches)return;if(t-last>50){draw(t);last=t}frame=requestAnimationFrame(tick)}
function sync(){if(frame)cancelAnimationFrame(frame);frame=0;if(visible&&!document.hidden&&!reduced.matches)frame=requestAnimationFrame(tick);else draw()}
new ResizeObserver(()=>{w=canvas.clientWidth;h=canvas.clientHeight;const d=Math.min(devicePixelRatio||1,1.5);canvas.width=w*d;canvas.height=h*d;ctx.setTransform(d,0,0,d,0,0);draw()}).observe(canvas);
new IntersectionObserver(es=>{visible=es[0].isIntersecting;sync()}).observe(canvas);document.addEventListener('visibilitychange',sync);reduced.addEventListener('change',sync)}
