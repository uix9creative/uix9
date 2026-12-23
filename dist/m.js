// 모바일 전용 화면 동작: 경력 자동 계산, 카드 넘기기 표시, 아래에서 올라오는 창, 첫 화면 점 격자.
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
const rise=$$('.sec-head,.exp li,.deck,.rows li,.career li,.intern,.edu,.steps li,.tech,.all,.contact');
if('IntersectionObserver' in window&&!calm.matches){const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{rootMargin:'0px 0px -6% 0px'});rise.forEach(e=>{e.classList.add('rise');io.observe(e)})}

// 카드 넘기기 위치 표시
$$('[data-deck]').forEach(d=>{const t=$('.track',d),n=t.children.length,b=$('.pager b',d),l=$('.pager span',d);d.style.setProperty('--w',100/n+'%');
 const f=()=>{const r=t.scrollLeft/Math.max(1,t.scrollWidth-t.clientWidth);b.style.setProperty('--x',r*(n-1)*100+'%');l.textContent=`${Math.round(r*(n-1))+1} / ${n}`};t.addEventListener('scroll',f,{passive:true});f()});

// 자세한 내용은 웹 화면(index.html)에서 읽어 옵니다: 문구를 두 번 관리하지 않기 위함입니다.
let source;const web=()=>source||(source=fetch('index.html').then(r=>{if(!r.ok)throw 0;return r.text()}).then(t=>new DOMParser().parseFromString(t,'text/html')).catch(e=>{source=null;throw e}));
const el=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e};
const tx=e=>e?e.textContent.replace(/\s+/g,' ').trim():'';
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
$$('[data-case]').forEach(b=>b.addEventListener('click',()=>load(b,tx($('.card-title,.row-text b',b)),d=>caseView(d,b.dataset.case))));
$$('[data-list]').forEach(b=>b.addEventListener('click',()=>load(b,b.textContent,d=>listView(d,b.dataset.list))));
$('.menu-btn').onclick=()=>{const n=$('#menu').content.cloneNode(true);$$('a',n).forEach(a=>a.onclick=e=>{e.preventDefault();const to=document.getElementById(a.getAttribute('href').slice(1));after=()=>to.scrollIntoView({behavior:calm.matches?'auto':'smooth'});hide()});show('메뉴',n,'#4088ff')};
addEventListener('load',()=>setTimeout(()=>web().catch(()=>{}),1500));

// 첫 화면 점 격자: 웹 첫 화면과 같은 언어(AX 글자가 점으로 떠오르고 물결이 지나감). 화면에 보일 때만 그립니다.
const cv=$('.hero-dots'),cx=cv.getContext('2d');let dots=[],W=0,H=0,raf=0,seen=true,lastT=0;
const build=()=>{const r=cv.getBoundingClientRect(),d=Math.min(2,devicePixelRatio||1);W=r.width;H=r.height;cv.width=W*d;cv.height=H*d;cx.setTransform(d,0,0,d,0,0);
 const g=12,o=document.createElement('canvas');o.width=W;o.height=H;const c=o.getContext('2d',{willReadFrequently:true}),fs=Math.min(W*.62,260),my=H*.52;c.font=`800 ${fs}px 'Pretendard Variable',Pretendard,sans-serif`;c.textAlign='center';c.textBaseline='middle';c.fillText('AX',W*.42,my);const px=c.getImageData(0,0,W,H).data;dots=[];
 for(let y=g/2;y<H;y+=g)for(let x=g/2;x<W;x+=g){const f=1-Math.hypot((x-W*.45)/(W*.75),(y-my)/(H*.42));if(f<=0)continue;dots.push([x,y,Math.min(1,f*1.6),px[((y|0)*(W|0)+(x|0))*4+3]>90])}};
const draw=t=>{cx.clearRect(0,0,W,H);for(const [x,y,f,on] of dots){const w=calm.matches?0:Math.max(0,Math.sin((x+y*.7)*.012-t*.0011))**6;cx.fillStyle=on?`rgba(${190-90*w|0},${205-40*w|0},255,${f*(.34+.4*w)})`:`rgba(255,255,255,${f*(.07+.07*w)})`;cx.beginPath();cx.arc(x,y,(on?1.35:.9)+w*.5,0,7);cx.fill()}};
const loop=t=>{raf=0;if(t-lastT>32){lastT=t;draw(t)}if(seen&&!calm.matches&&!document.hidden)raf=requestAnimationFrame(loop)};
const wake=()=>{if(!raf)raf=requestAnimationFrame(loop)};
new IntersectionObserver(e=>{seen=e[0].isIntersecting;if(seen)wake()}).observe(cv);document.addEventListener('visibilitychange',wake);
let lw=0;const fit=()=>{if(innerWidth===lw)return;lw=innerWidth;build();draw(0);wake()};addEventListener('resize',fit);fit();document.fonts&&document.fonts.ready.then(()=>{build();wake()});
