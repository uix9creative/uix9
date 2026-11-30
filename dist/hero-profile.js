import {profileAt} from './profile-dates.js';
let lastDay='';
function refreshProfile(){const p=profileAt(),key=`${p.calendar.year}-${p.calendar.month}-${p.calendar.day}`;if(key===lastDay)return;lastDay=key;const careers=document.querySelectorAll('[data-live-career]'),age=document.querySelector('[data-live-age]');careers.forEach(career=>career.textContent=p.careerText);if(age)age.textContent=p.ageText.replace(/[()]/g,'')}
refreshProfile();addEventListener('pageshow',refreshProfile);document.addEventListener('visibilitychange',()=>{if(!document.hidden)refreshProfile()});setInterval(()=>{if(!document.hidden)refreshProfile()},60000);
const host=document.querySelector('.hero-profile'),canvas=document.querySelector('.profile-neural-field');
if(host&&canvas){
 const ctx=canvas.getContext('2d');if(ctx){
  const reduced=matchMedia('(prefers-reduced-motion: reduce)'),small=matchMedia('(max-width:760px)');let width=0,height=0,frame=0,visible=true,lastFrame=0;
  const strands=Array.from({length:28},(_,i)=>({phase:Math.random()*Math.PI*2,speed:(i%3===0?.009+Math.random()*.009:i%3===1?.035+Math.random()*.02:.08+Math.random()*.025),cycle:.16+Math.random()*.2,offset:Math.random(),base:i>=22?.77+Math.random()*.18:.12+Math.random()*.76,drift:.08+Math.random()*.16,direction:Math.random()<.5?-1:1}));
  const pointer={x:0,y:0};host.addEventListener('pointermove',e=>{const r=host.getBoundingClientRect();pointer.x=((e.clientX-r.left)/r.width-.5)*12;pointer.y=((e.clientY-r.top)/r.height-.5)*10},{passive:true});host.addEventListener('pointerleave',()=>{pointer.x=0;pointer.y=0});
  function draw(time=0){ctx.clearRect(0,0,width,height);const t=reduced.matches?0:time/2000;
   // Layered organic neural filaments, with traveling signals rather than a mesh.
   const count=small.matches?18:28,steps=80,foreground=[];
   for(let strand=0;strand<count;strand++){
    const config=strands[small.matches&&strand>=12?strand+10:strand],points=[],phase=config.phase;
    for(let j=0;j<=steps;j++){const u=j/steps,angle=u*Math.PI*2;
     const envelope=Math.sin(Math.PI*u);
     const x=width*(-.15+1.3*u)+Math.sin(angle*2+t*config.drift+phase)*width*.055*envelope+pointer.x;
     const y=height*(config.base+.15*Math.sin(angle+phase*.38))+Math.sin(angle*3-t*(config.drift*1.3)+phase)*height*.075+Math.cos(angle*1.5+t*(config.drift*.8)+phase)*height*.07+pointer.y;
     points.push({x,y});
    }
    ctx.beginPath();points.forEach((p,j)=>j?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));ctx.lineWidth=strand%4===0?1.1:.65;ctx.strokeStyle=`rgba(170,193,224,${(.35+.65*(.5+.5*Math.sin(t*config.cycle*.65+phase)))*(strand%4===0?.22:.12)})`;ctx.stroke();
    // Smooth individual cycles: fast and diffuse, then slower and brighter.
    const wave=Math.sin(t*config.cycle+phase),motion=t*config.speed+.72*config.speed/config.cycle*(Math.cos(phase)-Math.cos(t*config.cycle+phase));
    const pulse=((config.offset+config.direction*motion)%1+1)%1,index=Math.min(steps-1,Math.floor(pulse*steps)),f=pulse*steps-index,a=points[index],b=points[index+1],x=a.x+(b.x-a.x)*f,y=a.y+(b.y-a.y)*f;
    const softness=(wave+1)/2,radius=7+softness*27,brightness=.75-softness*.48;
    const glow=ctx.createRadialGradient(x,y,0,x,y,radius);glow.addColorStop(0,`rgba(150,193,255,${brightness})`);glow.addColorStop(.2,`rgba(140,180,240,${brightness*.3})`);glow.addColorStop(1,'rgba(140,180,240,0)');ctx.fillStyle=glow;ctx.beginPath();ctx.arc(x,y,radius,0,Math.PI*2);ctx.fill();ctx.fillStyle=`rgba(210,228,255,${brightness})`;ctx.beginPath();ctx.arc(x,y,.8+3.1*(1-softness),0,Math.PI*2);ctx.fill();
    if(strand%4===0)foreground.push({x,y,radius,brightness,size:.8+3.1*(1-softness)});
   }
   // Erase particles only beneath the cutout alpha, never its rectangular box.
   const portrait=host.querySelector('.hero-portrait img');
   if(portrait?.complete&&portrait.naturalWidth){const c=canvas.getBoundingClientRect(),r=portrait.getBoundingClientRect(),scale=Math.min(r.width/portrait.naturalWidth,r.height/portrait.naturalHeight),w=portrait.naturalWidth*scale,h=portrait.naturalHeight*scale;ctx.save();ctx.globalCompositeOperation='destination-out';ctx.drawImage(portrait,r.left-c.left+(r.width-w)/2,r.top-c.top+r.height-h,w,h);ctx.restore()}
   // A sparse front layer crosses the portrait, connecting it to the scene.
   foreground.forEach(p=>{const glow=ctx.createRadialGradient(p.x,p.y,0,p.x,p.y,p.radius);glow.addColorStop(0,`rgba(170,205,255,${p.brightness*.55})`);glow.addColorStop(1,'rgba(150,190,245,0)');ctx.fillStyle=glow;ctx.beginPath();ctx.arc(p.x,p.y,p.radius,0,Math.PI*2);ctx.fill();ctx.fillStyle=`rgba(220,235,255,${p.brightness*.75})`;ctx.beginPath();ctx.arc(p.x,p.y,p.size,0,Math.PI*2);ctx.fill()});

  }
  function resize(){const r=canvas.getBoundingClientRect();width=r.width;height=r.height;const ratio=Math.min(devicePixelRatio||1,1.5);canvas.width=Math.round(width*ratio);canvas.height=Math.round(height*ratio);ctx.setTransform(ratio,0,0,ratio,0,0);draw(performance.now())}
  function tick(t){frame=0;if(!visible||document.hidden||reduced.matches)return;if(t-lastFrame>32){draw(t);lastFrame=t}frame=requestAnimationFrame(tick)}
  function start(){if(!frame&&visible&&!document.hidden&&!reduced.matches)frame=requestAnimationFrame(tick)}
  function pause(){if(frame)cancelAnimationFrame(frame);frame=0}
  new ResizeObserver(resize).observe(canvas);resize();
  new IntersectionObserver(es=>{visible=es[0].isIntersecting;if(visible)start();else pause()},{rootMargin:'50px'}).observe(host);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();else start()});reduced.addEventListener('change',()=>{pause();draw();start()});start();
 }
}
