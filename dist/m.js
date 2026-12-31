// 모바일 전용 화면 동작: 경력 자동 계산, 쌓이는 카드, 아래에서 올라오는 창, 첫 화면 점 격자.
import {profileAt,seoulCalendar} from './profile-dates.js';
const $=(s,p=document)=>p.querySelector(s),$$=(s,p=document)=>[...p.querySelectorAll(s)],calm=matchMedia('(prefers-reduced-motion: reduce)');
document.documentElement.classList.add('js');
const career=profileAt().careerText;$$('[data-live-career]').forEach(e=>e.textContent=career);
const span=m=>[m>=12?`${Math.floor(m/12)}년`:'',m%12?`${m%12}개월`:''].filter(Boolean).join(' ');
const live=p=>$$('[data-live-since]',p).forEach(e=>{const [y,m]=e.dataset.liveSince.split('.').map(Number),c=seoulCalendar();e.textContent=span((c.year-y)*12+c.month-m+1)});live(document);

// 위쪽 막대: 배경과 진행 표시(지금 영역 색)
const bar=$('.bar'),areas=$$('section,footer');let q=0;
const onScroll=()=>{q=0;const y=scrollY,max=document.documentElement.scrollHeight-innerHeight;bar.classList.toggle('on',y>24);bar.style.setProperty('--p',max>0?Math.min(1,y/max):0);
 const now=areas.filter(a=>a.getBoundingClientRect().top<innerHeight*.5).pop();if(now)bar.style.setProperty('--now',getComputedStyle(now).getPropertyValue('--ac'))};
addEventListener('scroll',()=>{if(!q)q=requestAnimationFrame(onScroll)},{passive:true});onScroll();

// 등장
const rise=$$('.exp li,.sum,.awards li,.intern,.edu-main,.edu-why li,.edu-sub,.steps li,.fl h3,.all,.contact');
if('IntersectionObserver' in window&&!calm.matches){const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{rootMargin:'0px 0px -6% 0px'});rise.forEach(e=>{e.classList.add('rise');io.observe(e)})}

// 자세한 내용은 웹 화면(index.html)에서 읽어 옵니다: 문구를 두 번 관리하지 않기 위함입니다.
let source;const web=()=>source||(source=fetch('index.html').then(r=>{if(!r.ok)throw 0;return r.text()}).then(t=>new DOMParser().parseFromString(t,'text/html')).catch(e=>{source=null;throw e}));
const el=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e};
const tx=e=>e?e.textContent.replace(/[^\S\u00a0]+/g,' ').trim():'';
const caseView=(doc,id)=>{const c=doc.getElementById(id);live(c);const h=$('h3',c),en=$('.cert-en',h),role=tx(en);en&&en.remove();const box=el('div','s-body');
 box.append(el('p','s-meta',[...(/[가-힣]/.test(role)?[role]:[]),...[...$('.cert-inline',c).children].map(tx)].map(s=>s.replace(/ /g,'\u00a0')).join(' · ')));
 const k=$('.ov-kpi',c);if(k){const b=el('b'),u=$('strong span',k),ut=tx(u);u&&u.remove();b.append(tx($('strong',k)),el('i','',ut));const w=el('div','s-kpi'),s=el('span');s.append(el('strong','',tx($('div b',k))),el('br'),tx($('div span',k)));w.append(b,s);box.append(w)}
 const f=el('dl','s-facts');$$('.ov-facts>div',c).forEach(d=>{const r=el('div');r.append(el('dt','',tx($('dt',d))),el('dd','',tx($('dd',d))));f.append(r)});box.append(f);
 const ps=$$('.cert-explanation>p',c);if(ps.length){box.append(el('h3','s-sub',tx($('.cert-definition-label',c))));const u=el('ul');ps.forEach(p=>u.append(el('li','',tx(p))));box.append(u)}
 const ch=$('.ov-chain',c);if(ch){box.append(el('h3','s-sub',tx($('.ov-chain-label',ch))));const u=el('ul');$$('.ov-chain-row>*:not(.ov-arrow)',ch).forEach(x=>u.append(el('li','',tx(x))));box.append(u)}
 return [tx(h),box]};
const listView=(doc,kind)=>{const proj=kind==='projects',box=el('div'),chips=el('div','chips'),out=el('div');let year='';
 const data=$$(`#${proj?'project-records':'awards'} .mp-row`,doc).map(r=>{year=tx($('.mp-year',r))||year;return {year,name:tx($('.mp-name',r)),who:tx($('.mp-client',r)),tag:tx($('.mp-tags',r)),role:tx($('.mp-role',r))}});
 const kindOf=d=>proj?d.tag:d.who;
 const draw=f=>{out.replaceChildren();let y='';data.filter(d=>!f||kindOf(d)===f).forEach(d=>{if(d.year!==y){y=d.year;out.append(el('h3','l-year',y))}const i=el('div','l-item'),s=el('small');i.append(el('b','',d.name));if(kindOf(d))s.append(el('span','t',kindOf(d)),' · ');s.append(d.role);i.append(s);out.append(i)})};
 ['',...new Set(data.map(kindOf).filter(Boolean))].forEach((f,i)=>{const b=el('button','',f||'전체');b.type='button';b.setAttribute('aria-pressed',String(!i));b.onclick=()=>{$$('button',chips).forEach(x=>x.setAttribute('aria-pressed',String(x===b)));draw(f);sheetBody.scrollTop=0};chips.append(b)});
 draw('');box.append(chips,out);return [`${proj?'전체 프로젝트':'수상 · 자격 · 강의 · 교육'} (${data.length})`,box]};

// 아래에서 올라오는 창: 닫기 버튼·바깥 누르기·아래로 끌기·뒤로 가기로 닫힙니다.
const sheet=$('.sheet'),sheetBody=$('.sheet-body'),title=$('#sheet-title');let token=0,pushed=false,after=null;
const show=(name,node,ac)=>{title.textContent=name;sheetBody.replaceChildren(node);sheetBody.scrollTop=0;if(ac)sheet.style.setProperty('--ac',ac);if(!sheet.open){sheet.style.removeProperty('--drag');sheet.classList.remove('closing-now');sheet.showModal();document.documentElement.style.overflow='hidden';try{history.pushState({sheet:1},'');pushed=true}catch(e){pushed=false}}};
const shut=()=>{if(!sheet.open||sheet.classList.contains('closing-now'))return;token++;const end=()=>{sheet.close();sheet.classList.remove('closing-now');sheet.style.removeProperty('--drag');document.documentElement.style.overflow='';const f=after;after=null;f&&f()};if(calm.matches)end();else{sheet.classList.add('closing-now');setTimeout(end,200)}};
const hide=()=>{if(pushed){pushed=false;history.back()}shut()};
addEventListener('popstate',()=>{pushed=false;shut()});
sheet.addEventListener('cancel',e=>{e.preventDefault();hide()});sheet.addEventListener('click',e=>{if(e.target===sheet)hide()});$('.close').onclick=hide;
let y0=null,dy=0;['.grab','.sheet-head'].forEach(s=>{const g=$(s);g.addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;y0=e.clientY;dy=0;g.setPointerCapture(e.pointerId)});g.addEventListener('pointermove',e=>{if(y0==null)return;dy=Math.max(0,e.clientY-y0);sheet.style.setProperty('--drag',dy+'px')});['pointerup','pointercancel'].forEach(t=>g.addEventListener(t,()=>{if(y0==null)return;y0=null;if(dy>90)hide();else sheet.style.removeProperty('--drag')}))});
const load=async(btn,name,make)=>{const t=++token,ac=getComputedStyle(btn).getPropertyValue('--ac');show(name,el('p','s-msg','불러오는 중입니다.'),ac);try{const [n,node]=make((await web()).cloneNode(true));if(t===token&&sheet.open)show(n,node)}catch(e){if(t===token)sheetBody.replaceChildren(el('p','s-msg','내용을 불러오지 못했습니다. 잠시 후 다시 눌러 주세요.'))}};
$$('[data-case]').forEach(b=>b.addEventListener('click',()=>load(b,tx($('.aw-t b',b)||$('.card-title',b.closest('.card')||b)),d=>caseView(d,b.dataset.case))));
$$('[data-list]').forEach(b=>b.addEventListener('click',()=>load(b,b.textContent,d=>listView(d,b.dataset.list))));
// 전체 화면 메뉴: 닫기 버튼·뒤로 가기·항목 선택으로 닫힙니다.
const nav=$('.nav-full'),links=$$('ol a',nav);let goTo=null;
const navShut=()=>{if(!nav.open||nav.classList.contains('closing-now'))return;const end=()=>{nav.close();nav.classList.remove('closing-now');document.documentElement.style.overflow='';const t=goTo;goTo=null;t&&t.scrollIntoView({behavior:calm.matches?'auto':'smooth'})};if(calm.matches)setTimeout(end,80);else{nav.classList.add('closing-now');setTimeout(end,310)}};
const navHide=()=>{if(pushed){pushed=false;history.back()}navShut()};
$('.menu-btn').onclick=()=>{const half=innerHeight*.5,topOf=id=>document.getElementById(id).getBoundingClientRect().top;let now=-1;links.forEach((a,i)=>{const id=a.hash.slice(1);if(topOf(id)<half)now=i});if(topOf('closing')<half)now=-1;
 links.forEach((a,i)=>{a.classList.toggle('now',i===now);if(i===now)a.setAttribute('aria-current','true');else a.removeAttribute('aria-current')});
 nav.showModal();document.documentElement.style.overflow='hidden';try{history.pushState({sheet:1},'');pushed=true}catch(e){pushed=false}};
links.forEach(a=>a.onclick=e=>{e.preventDefault();goTo=document.getElementById(a.hash.slice(1));navHide()});$('.nf-close').onclick=navHide;nav.addEventListener('cancel',e=>{e.preventDefault();navHide()});addEventListener('popstate',navShut);
addEventListener('load',()=>setTimeout(()=>web().catch(()=>{}),1500));

// 기술 스택: 모든 줄이 같은 방향으로 천천히 흐릅니다. 손가락으로 옆으로 밀 수 있습니다.
if(!calm.matches){const box=$('.flowing'),rows=$$('.fl-row').map((e,i)=>{const u=e.firstElementChild;for(let k=0;k<2;k++){const c=u.cloneNode(true);c.setAttribute('aria-hidden','true');e.append(c)}return {e,u,x:0,w:0,v:0,hold:null}});let on=false,raf=0,last=0;
 const size=()=>rows.forEach(r=>{r.w=r.u.offsetWidth}),tick=t=>{raf=0;const dt=Math.min(50,t-(last||t));last=t;for(const r of rows){if(r.hold==null){r.x+=-.012*dt+r.v;r.v*=.94}r.x=((r.x%r.w)-r.w)%r.w;r.e.style.transform=`translate3d(${r.x.toFixed(1)}px,0,0)`}if(on&&!document.hidden)raf=requestAnimationFrame(tick)};
 const go=()=>{if(on&&!raf){last=0;raf=requestAnimationFrame(tick)}};rows.forEach((r,i)=>{r.x=-i*70;r.e.addEventListener('pointerdown',e=>{r.hold=e.clientX;r.v=0});r.e.addEventListener('pointermove',e=>{if(r.hold==null)return;r.v=e.clientX-r.hold;r.x+=r.v;r.hold=e.clientX});['pointerup','pointercancel','pointerleave'].forEach(n=>r.e.addEventListener(n,()=>{r.hold=null}))});
 size();addEventListener('resize',size);document.fonts&&document.fonts.ready.then(size);document.addEventListener('visibilitychange',go);new IntersectionObserver(e=>{on=e[0].isIntersecting;if(on)size();go()}).observe(box)}

// 스크롤 연출: 스크롤 위치를 CSS 변수로만 넘깁니다. 화면 밖 요소는 건너뜁니다.
const hero=$('.hero'),hc=$('.hero-copy'),hp=$('.hero-photo img'),wins=$$('.win').map(e=>({e,x:e.firstElementChild,all:e.classList.contains('win-all')})),clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
const lit=$$('.exp li,.career li,.steps li'),stacks=$$('.stack').map(e=>({e,c:[...e.children]}));let sq=0,vh=innerHeight,hh=0;
// 역량별 핵심 성과: 멈춘 화면에서 스크롤한 만큼 다음 줄을 펼칩니다. 누르면 그 줄 위치로 이동합니다.
const ks=$('.ks'),kl=$$('.sum li'),kTop=()=>ks.getBoundingClientRect().top-parseFloat(getComputedStyle(ks.firstElementChild).top),kRun=()=>ks.offsetHeight-ks.firstElementChild.offsetHeight;let kn=0;
const kSet=n=>{if(n===kn)return;kl[kn].classList.remove('now');kl[n].classList.add('now');kn=n};
kl.forEach((e,i)=>{e.firstElementChild.onclick=()=>{if(ks.classList.contains('pin'))scrollTo({top:scrollY+kTop()+kRun()*(i+.5)/kl.length,behavior:'smooth'})}});
const sizeUp=()=>{vh=innerHeight;ks.classList.toggle('pin',!calm.matches&&vh>=560);hh=hero.offsetHeight;hero.style.setProperty('--hero-top',Math.min(0,vh-hh)+'px');stacks.forEach(({c})=>c.forEach((x,i)=>{x.h=x.offsetHeight;x.style.setProperty('--top',Math.min(96,Math.max(60,vh-x.h-14))+'px')}))};
const scene=()=>{sq=0;const y=scrollY;if(calm.matches)wins.forEach(w=>w.e.classList.add('on'));else{
 if(y<hh+50){const p=clamp(y/hh);hc.style.translate=`0 ${-p*70}px`;hc.style.opacity=1-p*1.1;hp.style.translate=`${p*14}px ${p*36}px`}
 // 창문: 화면 아래에서 들어와 위로 나갈 때까지를 0~1로 넘깁니다. 어두운 영역은 카드가 올라오면 제목이 물러납니다.
 for(const {e,x,all} of wins){const r=e.getBoundingClientRect(),on=r.bottom>-60&&r.top<vh+60;e.classList.toggle('on',on);if(!on)continue;const h=all?vh*.8:r.height;x.style.setProperty('--t',clamp((vh-r.top)/(vh+h)).toFixed(4));if(all){const p=clamp((-r.top/vh-.1)/.26);x.style.setProperty('--o',(1-p).toFixed(3));x.style.setProperty('--dim',(.74+.1*p).toFixed(3))}}
 for(const {e,c} of stacks){const r=e.getBoundingClientRect();if(r.bottom<0||r.top>vh)continue;const t=c.map(x=>x.getBoundingClientRect().top);c.forEach((x,i)=>{if(i<c.length-1)x.style.setProperty('--c',clamp((x.h*1.05-t[i+1]+t[i])/(x.h*.5)).toFixed(3))})}}
 if(ks.classList.contains('pin')){const r=ks.getBoundingClientRect();if(r.top<vh&&r.bottom>0)kSet(Math.min(kl.length-1,Math.floor(clamp(-kTop()/kRun())*kl.length)))}
 for(const e of lit){const r=e.getBoundingClientRect();if(r.top<vh&&r.bottom>0)e.classList.toggle('lit',calm.matches||r.top<vh*(e.parentElement.className==='career'?.9:.7))}};
const ask=()=>{if(!sq)sq=requestAnimationFrame(scene)};addEventListener('scroll',ask,{passive:true});let sw=0;const re=()=>{if(innerWidth!==sw||Math.abs(innerHeight-vh)>140){sw=innerWidth;sizeUp()}ask()};addEventListener('resize',re);re();
document.fonts&&document.fonts.ready.then(()=>{sizeUp();ask()});$('.bar a').onclick=e=>{e.preventDefault();scrollTo({top:0,behavior:calm.matches?'auto':'smooth'})};

// 배경 영상: 세로 화면용으로 줄인 파일을 가까워질 때 받아 보이는 동안만 재생합니다. 서버가 부분 전송을 지원하지 않아 통째로 받은 뒤 재생합니다(사파리 대응).
// 동작 줄이기·데이터 절약 설정이거나 자동 재생이 막히면 정지 화면이 그대로 보입니다.
if(!calm.matches&&!(navigator.connection&&navigator.connection.saveData)){const vs=$$('video[data-src]').map(v=>({v,w:v.closest('.win'),on:false,got:0}));
 const sync=o=>{if(o.on&&o.got===2&&!document.hidden)o.v.play().then(()=>o.v.classList.add('on')).catch(()=>{});else o.v.pause()};
 const near=new IntersectionObserver(es=>es.forEach(e=>{const o=vs.find(x=>x.w===e.target);if(!e.isIntersecting||o.got)return;o.got=1;fetch(o.v.dataset.src).then(r=>{if(!r.ok)throw 0;return r.blob()}).then(b=>{o.v.muted=true;o.v.src=URL.createObjectURL(b);o.got=2;sync(o)}).catch(()=>{o.got=0})}),{rootMargin:'120% 0px'});
 const see=new IntersectionObserver(es=>es.forEach(e=>{const o=vs.find(x=>x.w===e.target);o.on=e.isIntersecting;sync(o)}));vs.forEach(o=>{near.observe(o.w);see.observe(o.w)});
 document.addEventListener('visibilitychange',()=>vs.forEach(sync));addEventListener('touchend',()=>vs.forEach(o=>{if(o.on&&o.v.paused)sync(o)}),{passive:true})}

// 점 격자(첫 화면·마무리): AX에서 물결이 퍼지며 점을 밀어내고, 보이지 않는 렌즈가 떠다닙니다. 손가락으로 누르면 물결, 끌면 점들이 밀려납니다.
const field=(cv,host,{letters,origin,strength=1})=>{const cx=cv.getContext('2d'),G=7;let D=[],src=[],W=0,H=0,raf=0,seen=false,last=0,next=0,rip=[],tx=0,ty=0,tk=0,down=false,w0=0;
 const build=()=>{const d=Math.min(2,devicePixelRatio||1);W=cv.clientWidth;H=cv.clientHeight;if(!W)return;cv.width=W*d;cv.height=H*d;cx.setTransform(d,0,0,d,0,0);let px=null;
  if(letters){const o=document.createElement('canvas');o.width=W;o.height=H;const c=o.getContext('2d',{willReadFrequently:true}),my=H*.52;c.font=`800 ${Math.min(W*.33,150)}px 'Pretendard Variable',Pretendard,sans-serif`;c.textAlign='left';c.textBaseline='middle';c.fillText('AX',20,my);px=c.getImageData(0,0,W,H).data}
  D=[];for(let y=(H%G)/2;y<H;y+=G)for(let x=(W%G)/2;x<W;x+=G)D.push([x,y,px&&px[((y|0)*(W|0)+(x|0))*4+3]>90?1:0]);src=D.filter(p=>p[2]&&p[0]<W*.55)};
 const wave=(x,y,g)=>{rip.push({x,y,g,t:performance.now()});if(rip.length>5)rip.shift()};
 const draw=t=>{cx.clearRect(0,0,W,H);const s=t/1000,lx=W*(.42+.34*Math.sin(s*.55)),ly=H*(.5+.24*Math.sin(s*.83+1)),R=72+12*Math.sin(s*1.6);tk+=((down?1:0)-tk)*.1;const rs=rip.map(r=>{const a=(t-r.t)/1000;return{x:r.x,y:r.y,r:a*250,g:r.g*Math.max(0,1-a/2.4)}});
  const bk=[];cx.fillStyle='rgba(255,255,255,.085)';/* 밝기 14단계로 묶어 한 번에 그려 휴대폰 부담을 줄임 */for(const [x,y,l] of D){let dx=0,dy=0,q=0;
   if(!calm.matches){let ex=x-lx,ey=y-ly,m=Math.sqrt(ex*ex+ey*ey);if(m<R&&m>.1){const k=(1-m/R)**1.4;dx+=ex/m*k*7;dy+=ey/m*k*7;q+=k*.42}
    if(tk>.02){ex=x-tx;ey=y-ty;m=Math.sqrt(ex*ex+ey*ey);if(m<120&&m>.1){const k=(1-m/120)**1.3*tk;dx+=ex/m*k*15;dy+=ey/m*k*15;q+=k}}
    for(const r of rs){if(r.g<=0)continue;ex=x-r.x;ey=y-r.y;m=Math.sqrt(ex*ex+ey*ey);const b=(m-r.r)/22;if(b>-2.4&&b<2.4&&m>.1){const k=Math.exp(-b*b)*r.g;dx+=ex/m*k*6;dy+=ey/m*k*6;q+=k*.85}}}
   q=Math.min(1,q*strength);const X=x+dx,Y=y+dy;if(q<.03&&!l){cx.fillRect(X-.45,Y-.45,.9,.9);continue}
   const n=Math.round(q*13)*2+l,P=bk[n]||(bk[n]=new Path2D()),z=.5+l*.35+q*.75;if(z<.9)P.rect(X-z*.9,Y-z*.9,z*1.8,z*1.8);else{P.moveTo(X+z,Y);P.arc(X,Y,z,0,7)}}
  bk.forEach((P,n)=>{const l=n&1,q=(n>>1)/13;cx.fillStyle=`rgba(${230-166*q|0},${235-99*q|0},255,${Math.min(1,.07+l*.4+q*.72)})`;cx.fill(P)});
  };
 const loop=t=>{raf=0;if(!seen||document.hidden)return;if(t-last>=15){last=t;if(t>next&&!calm.matches){const o=origin?origin():src.length?src[Math.random()*src.length|0]:[W/2,H/2];wave(o[0],o[1],next?1:1.5);next=t+1900+Math.random()*900}rip=rip.filter(r=>t-r.t<2400);draw(t)}if(!calm.matches)raf=requestAnimationFrame(loop)};
 const wake=()=>{if(!raf&&seen)raf=requestAnimationFrame(loop)};const at=e=>{const r=cv.getBoundingClientRect();tx=e.clientX-r.left;ty=e.clientY-r.top};
 host.addEventListener('pointerdown',e=>{at(e);down=true;wave(tx,ty,1.4)},{passive:true});host.addEventListener('pointermove',e=>{if(down)at(e)},{passive:true});['pointerup','pointercancel','pointerleave'].forEach(n=>host.addEventListener(n,()=>{down=false}));
 const fit=()=>{if(cv.clientWidth===w0)return;w0=cv.clientWidth;build();if(calm.matches)draw(0);wake()};addEventListener('resize',fit);fit();document.fonts&&document.fonts.ready.then(()=>{build();if(calm.matches)draw(0);wake()});document.addEventListener('visibilitychange',wake);
 return v=>{if(v!==seen){seen=v;wake()}}};
const hv=field($('.hero-dots'),hero,{letters:true}),foot=$('.closing'),flow=$('.flow'),cv2=field($('.closing-dots'),foot,{strength:.8,origin:()=>[flow.offsetLeft+flow.offsetWidth-11,flow.offsetTop+4]});
hv(true);addEventListener('scroll',()=>hv(scrollY<hh),{passive:true});new IntersectionObserver(e=>cv2(e[0].isIntersecting)).observe(foot);
