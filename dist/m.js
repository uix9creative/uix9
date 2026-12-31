// 모바일 전용 화면 동작: 경력 자동 계산, 쌓이는 카드, 아래에서 올라오는 창, 첫 화면 점 격자.
import {profileAt,seoulCalendar} from './profile-dates.js';
import {detailBody,keyOf} from './project-details.js';
const $=(s,p=document)=>p.querySelector(s),$$=(s,p=document)=>[...p.querySelectorAll(s)],calm=matchMedia('(prefers-reduced-motion: reduce)');
document.documentElement.classList.add('js');
// 높이 기준 고정: 카톡 등 내장 브라우저는 위아래 메뉴가 숨고 나타날 때마다 화면 높이(vh·svh·lvh)가 바뀌어 본문 전체가 밀립니다. 처음 높이를 px로 고정하고 화면 폭이 바뀔 때(회전)만 다시 잽니다.
// 배경은 메뉴가 숨어 화면이 길어져도 비지 않게 기기 화면 높이까지 넉넉히 덮습니다. 마무리 화면은 실제로 본 가장 큰 높이를 채웁니다(맨 끝이라 위쪽이 밀리지 않음).
{const root=document.documentElement,probe=document.createElement('div');let w0=0,big=0;probe.style.cssText='position:absolute;visibility:hidden;width:0;pointer-events:none';
 const px=v=>{probe.style.height=v;return probe.getBoundingClientRect().height};
 const lock=()=>{const set=(k,v)=>root.style.setProperty(k,v+'px');if(innerWidth===w0){if(innerHeight>big+1){big=innerHeight;set('--lh',big)}return}
  w0=innerWidth;['--sh','--lh','--bg-h'].forEach(k=>root.style.removeProperty(k));document.body.append(probe);const s=px('var(--sh)'),l=px('var(--lh)');probe.remove();big=Math.max(l,innerHeight);
  const wide=innerWidth>innerHeight,full=Math[wide?'min':'max'](screen.width,screen.height),same=Math.abs(l-s)<2&&matchMedia('(pointer:coarse)').matches;set('--sh',s);set('--lh',big);set('--bg-h',same?Math.max(big,full):big)};
 lock();addEventListener('resize',lock)}
const career=profileAt().careerText;$$('[data-live-career]').forEach(e=>e.textContent=career);
const span=m=>[m>=12?`${Math.floor(m/12)}년`:'',m%12?`${m%12}개월`:''].filter(Boolean).join(' ');
const live=p=>$$('[data-live-since]',p).forEach(e=>{const [y,m]=e.dataset.liveSince.split('.').map(Number),c=seoulCalendar();e.textContent=span((c.year-y)*12+c.month-m+1)});live(document);

// 위쪽 막대: 배경과 진행 표시(지금 영역 색)
const bar=$('.bar'),areas=$$('section,footer');let q=0;
// 페이지 바탕색: 카카오톡 같은 내장 브라우저는 도구 막대가 사라져 화면이 커질 때 아래쪽이 그려지기 전 바탕색을 잠깐 보여 줍니다. 화면 맨 아래에 걸린 영역과 같은 색으로 맞춰 검은 띠가 보이지 않게 합니다(2026-12-31).
let paper='';const tint=()=>{const h=innerHeight,a=areas.filter(e=>e.getBoundingClientRect().top<h-24).pop();if(!a)return;const hd=a.classList.contains('light')&&$('.sec-head',a),c=hd?(hd.getBoundingClientRect().bottom>h?getComputedStyle(a).getPropertyValue('--ac').trim():'#f7f7f7'):'#111';if(c!==paper)document.body.style.backgroundColor=paper=c};
const onScroll=()=>{q=0;const y=scrollY,max=document.documentElement.scrollHeight-innerHeight;bar.classList.toggle('on',y>24);bar.style.setProperty('--p',max>0?Math.min(1,y/max):0);
 const now=areas.filter(a=>a.getBoundingClientRect().top<innerHeight*.3).pop();if(now)bar.style.setProperty('--now',getComputedStyle(now).getPropertyValue('--ac'));tint()};
// 상단 바 제목: 첫 화면과 마무리에서만 이름을 보여 주고, 그 사이에는 번호와 화면 제목을 계속 보여 줍니다. 다음 화면이 큰 제목 자리까지 올라오면 이전 제목은 위로, 새 제목은 아래에서 바뀝니다.
const heads=$$('.nav-full ol a').map(a=>{const s=$(a.hash);return {s,h:$('h2',s),name:$('strong',a).textContent,no:$('b',a).textContent}}),tail=$('.closing'),nowBox=$('.b-now'),barA=$('.bar a');let here=null;
const headline=()=>{let o=null,m=innerHeight*.3;for(const x of heads){const r=x.h.getBoundingClientRect(),y=calm.matches?innerHeight*.3:r.top+r.height/2;if(x.s.getBoundingClientRect().top<y){o=x;m=y}}
 if(tail.getBoundingClientRect().top<m)o=null;if(o===here)return;const swap=here&&o&&!calm.matches;here=o;bar.classList.toggle('named',!!o);if(!o){barA.removeAttribute('aria-label');return}
 if(swap){$$('.b-old',barA).forEach(e=>e.remove());const old=nowBox.cloneNode(true);old.classList.add('b-old');barA.append(old);old.animate([{opacity:1,translate:'0 0'},{opacity:0,translate:'0 -20px'}],{duration:350,easing:'ease',fill:'forwards'}).onfinish=()=>old.remove();nowBox.animate([{opacity:0,translate:'0 20px'},{opacity:1,translate:'0 0'}],{duration:500,easing:'cubic-bezier(.16,1,.3,1)'})}
 const c=getComputedStyle(o.s);nowBox.style.setProperty('--no',c.getPropertyValue('--ac-t')||c.getPropertyValue('--ac'));$('i',nowBox).textContent=o.no;$('b',nowBox).textContent=o.name;barA.setAttribute('aria-label',`${o.name}, 이 화면 처음으로 이동`)};
addEventListener('scroll',()=>{if(!q)q=requestAnimationFrame(()=>{onScroll();headline()})},{passive:true});onScroll();headline();

// 등장: 흰 화면·어두운 화면의 모든 항목이 같은 방식으로 아래에서 떠오릅니다(거리·속도는 m.css의 .rise).
// 화면 아래쪽 10% 선을 넘으면 시작하고, 함께 들어온 항목은 75ms씩 이어집니다. 화면 아래로 완전히 벗어나면 되돌려, 다시 내려올 때도 이어집니다.
const rise=$$('.exp li,.sum li,.career li,.intern,.card,.pj li,.all,.steps li,.fl,.edu-main,.edu-why,.edu-sub,.closing h2,.closing .roles,.flow,.contact,.closing .cv-down');
if('IntersectionObserver' in window&&!calm.matches){let last=0;
 const io=new IntersectionObserver(es=>es.forEach(e=>{const c=e.target.classList;if(!e.isIntersecting||c.contains('in'))return;const t=performance.now(),at=Math.min(Math.max(t,last+75),t+375);last=at;e.target.style.setProperty('--d',Math.round(at-t)+'ms');c.add('in')}),{rootMargin:'0px 0px -10% 0px'});
 // 되돌리기는 스크롤이 멈춘 뒤 한 번만 계산합니다(메뉴로 건너뛴 경우 포함).
 let ot=0;addEventListener('scroll',()=>{clearTimeout(ot);ot=setTimeout(()=>{const h=innerHeight;rise.filter(e=>e.classList.contains('in')&&e.getBoundingClientRect().top>=h).forEach(e=>e.classList.remove('in'))},120)},{passive:true});
 // 다운로드 버튼은 화면 맨 아래라 10% 선에 닿지 않는 휴대폰이 있어, 저작권 문구가 보이면 나타납니다.
 const down=$('.closing .cv-down');new IntersectionObserver(es=>{if(es.some(e=>e.isIntersecting))down.classList.add('in')}).observe($('.closing>small'));
 rise.forEach(e=>{e.classList.add('rise');if(e!==down)io.observe(e)})}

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
 const data=$$(`#${proj?'project-records':'awards'} .mp-row`,doc).map(r=>{year=tx($('.mp-year',r))||year;return {doc,d:r.dataset.d,year,name:tx($('.mp-name',r)),who:tx($('.mp-client',r)),tag:tx($('.mp-tags',r)),role:tx($('.mp-role',r))}});
 const kindOf=d=>proj?d.tag:d.who;
 const draw=f=>{out.replaceChildren();let y='';const shown=data.filter(d=>!f||f[1](d));shown.forEach(d=>{if(d.year!==y){y=d.year;out.append(el('h3','l-year',y))}const i=el('div','l-item'),s=el('small');if(d.d){const n=el('button','l-open',d.name);n.type='button';n.setAttribute('aria-haspopup','dialog');n.onclick=()=>openDetail(shown.filter(x=>x.d),d,true);i.append(n)}else i.append(el('b','',d.name));if(kindOf(d))s.append(el('span','t',kindOf(d)),' · ');s.append(d.role);i.append(s);out.append(i)})};
 // 프로젝트 분류는 웹(resume-sections.js)과 같은 기준·순서: 전체 / AX·AI / DX / UX / PM·PL. 한 프로젝트가 여러 분류에 들어갈 수 있습니다.
 const kinds=proj?[['AX/AI',d=>d.tag==='AX/AI'],['DX',d=>d.tag==='DX'],['UX',d=>/UX/.test(d.role)],['PM/PL',d=>/P[ML]/.test(d.role)]]:[...new Set(data.map(kindOf).filter(Boolean))].map(k=>[k,d=>kindOf(d)===k]);
 [null,...kinds].forEach((f,i)=>{const b=el('button','',f?f[0]:'전체');b.append(el('i','',f?data.filter(f[1]).length:data.length));b.type='button';b.setAttribute('aria-pressed',String(!i));b.onclick=()=>{$$('button',chips).forEach(x=>x.setAttribute('aria-pressed',String(x===b)));draw(f);sheetBody.scrollTop=0};chips.append(b)});
 draw(null);box.append(chips,out);return [`${proj?'전체 프로젝트':'수상 · 자격 · 강의 · 교육'} (${data.length})`,box]};

// 아래에서 올라오는 창: 닫기 버튼·바깥 누르기·아래로 끌기·뒤로 가기로 닫힙니다.
const sheet=$('.sheet'),sheetBody=$('.sheet-body'),title=$('#sheet-title');let token=0,pushed=false,after=null;
// 상세 화면의 이전·다음(2026-12-31): 창 아래에 고정. 목록 순서대로 이동하고, 더 없으면 흐리게 표시하고 눌리지 않습니다.
const navBar=el('div','s-nav'),navCount=el('span'),navBtn=(t,p)=>{const b=el('button');b.type='button';b.setAttribute('aria-label',t);b.innerHTML=`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${p}"/></svg>`;return b},navPrev=navBtn('이전 프로젝트','M15 4l-8 8 8 8'),navNext=navBtn('다음 프로젝트','M9 4l8 8-8 8');navBar.append(navPrev,navCount,navNext);navBar.hidden=true;sheet.append(navBar);
const show=(name,node,ac)=>{navBar.hidden=true;title.textContent=name;sheetBody.replaceChildren(node);sheetBody.scrollTop=0;if(ac)sheet.style.setProperty('--ac',ac);if(!sheet.open){sheet.style.removeProperty('--drag');sheet.classList.remove('closing-now');sheet.showModal();document.documentElement.style.overflow='hidden';try{history.pushState({sheet:1},'');pushed=true}catch(e){pushed=false}}};
const shut=()=>{if(!sheet.open||sheet.classList.contains('closing-now'))return;token++;const end=()=>{sheet.close();sheet.classList.remove('closing-now');sheet.style.removeProperty('--drag');document.documentElement.style.overflow='';const f=after;after=null;f&&f()};if(calm.matches)end();else{sheet.classList.add('closing-now');setTimeout(end,200)}};
const hide=()=>{if(pushed){pushed=false;history.back()}shut()};
addEventListener('popstate',()=>{pushed=false;shut()});
sheet.addEventListener('cancel',e=>{e.preventDefault();hide()});sheet.addEventListener('click',e=>{if(e.target===sheet)hide()});$('.close').onclick=hide;
let y0=null,dy=0;['.grab','.sheet-head'].forEach(s=>{const g=$(s);g.addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;y0=e.clientY;dy=0;g.setPointerCapture(e.pointerId)});g.addEventListener('pointermove',e=>{if(y0==null)return;dy=Math.max(0,e.clientY-y0);sheet.style.setProperty('--drag',dy+'px')});['pointerup','pointercancel'].forEach(t=>g.addEventListener(t,()=>{if(y0==null)return;y0=null;if(dy>90)hide();else sheet.style.removeProperty('--drag')}))});
const load=async(btn,name,make)=>{const t=++token,ac=getComputedStyle(btn).getPropertyValue('--ac');show(name,el('p','s-msg','불러오는 중입니다.'),ac);try{const [n,node]=make((await web()).cloneNode(true));if(t===token&&sheet.open)show(n,node)}catch(e){if(t===token)sheetBody.replaceChildren(el('p','s-msg','내용을 불러오지 못했습니다. 잠시 후 다시 눌러 주세요.'))}};
// 대표 프로젝트의 '자세히'는 전체 프로젝트와 같은 상세 내용을 엽니다. 조직 리더·대표 수상은 기존 요약 창을 씁니다.
$$('[data-case]').forEach(b=>b.addEventListener('click',()=>{const key=keyOf(b.dataset.case);if(key){detailOf(b,key,true);return}sheet.classList.remove('tall');load(b,tx($('.card-title',b.closest('.card'))),d=>caseView(d,b.dataset.case))}));
$$('[data-list]').forEach(b=>b.addEventListener('click',()=>{sheet.classList.add('tall');load(b,b.dataset.name||b.textContent,d=>listView(d,b.dataset.list))}));
// 전체 프로젝트 상세: 목록(본문 또는 전체 목록 창)에서 프로젝트명을 누르면 같은 창에 보여 줍니다. 목록 창에서 열었을 때는 '목록으로'를 누르면 보던 위치로 돌아갑니다.
const rowOf=(r,doc)=>({doc,d:r.dataset.d,name:tx($('.mp-name',r)),who:tx($('.mp-client',r)),tag:tx($('.mp-tags',r)),role:tx($('.mp-role',r))});
const openDetail=(set,d,inList)=>{let i=Math.max(0,set.indexOf(d)),back=null;if(inList){const list=sheetBody.firstChild,name=title.textContent,y=sheetBody.scrollTop;back=()=>{navBar.hidden=true;title.textContent=name;sheetBody.replaceChildren(list);sheetBody.scrollTop=y}}
 const draw=n=>{i+=n;const d=set[i],box=el('div','s-body');if(back){const b=el('button','l-back','목록으로');b.type='button';b.onclick=back;box.append(b)}box.append(el('p','s-meta',d.who),detailBody(d.d,{tag:d.tag,role:d.role,doc:d.doc}));
  show(d.name,box);navBar.hidden=set.length<2;navCount.textContent=`${i+1} / ${set.length}`;navPrev.disabled=i<=0;navNext.disabled=i>=set.length-1;if(n&&!calm.matches)box.animate([{opacity:0,translate:`${n*24}px 0`},{opacity:1,translate:'0 0'}],{duration:260,easing:'cubic-bezier(.16,1,.3,1)'})};
 navPrev.onclick=()=>{if(i>0)draw(-1)};navNext.onclick=()=>{if(i<set.length-1)draw(1)};draw(0)};
// 본문에서 열 때: 전체 프로젝트는 전체 목록 순서, 대표 프로젝트 카드는 대표 프로젝트 순서로 이동합니다.
const leadKeys=$$('[data-case]').map(b=>keyOf(b.dataset.case)).filter(Boolean);
const detailOf=async(b,key,lead)=>{sheet.classList.add('tall');const t=++token;show(tx($('.card-title',b.closest('.card')||b))||b.textContent,el('p','s-msg','불러오는 중입니다.'),getComputedStyle(b).getPropertyValue('--ac'));try{const doc=(await web()).cloneNode(true);if(t!==token||!sheet.open)return;let set=$$('#project-records .mp-row[data-d]',doc).map(r=>rowOf(r,doc));if(lead)set=leadKeys.map(k=>set.find(x=>x.d===k)).filter(Boolean);openDetail(set,set.find(x=>x.d===key))}catch(e){if(t===token)sheetBody.replaceChildren(el('p','s-msg','내용을 불러오지 못했습니다. 잠시 후 다시 눌러 주세요.'))}};
$$('[data-detail]').forEach(b=>b.addEventListener('click',()=>detailOf(b,b.dataset.detail)));
// 전체 화면 메뉴: 닫기 버튼·뒤로 가기·항목 선택으로 닫힙니다.
const nav=$('.nav-full'),links=$$('ol a',nav);let goTo=null;
const navShut=()=>{if(!nav.open||nav.classList.contains('closing-now'))return;const end=()=>{nav.close();nav.classList.remove('closing-now');document.documentElement.style.overflow='';const t=goTo;goTo=null;t&&t.scrollIntoView({behavior:calm.matches?'auto':'smooth'})};if(calm.matches)setTimeout(end,80);else{nav.classList.add('closing-now');setTimeout(end,310)}};
const navHide=()=>{if(pushed){pushed=false;history.back()}navShut()};
$('.menu-btn').onclick=()=>{const half=innerHeight*.5,topOf=id=>document.getElementById(id).getBoundingClientRect().top;let now=-1;links.forEach((a,i)=>{const id=a.hash.slice(1);if(topOf(id)<half)now=i});if(topOf('closing')<half)now=-1;
 links.forEach((a,i)=>{a.classList.toggle('now',i===now);if(i===now)a.setAttribute('aria-current','true');else a.removeAttribute('aria-current')});
 nav.showModal();document.documentElement.style.overflow='hidden';try{history.pushState({sheet:1},'');pushed=true}catch(e){pushed=false}};
links.forEach(a=>a.onclick=e=>{e.preventDefault();goTo=document.getElementById(a.hash.slice(1));navHide()});$('.nf-close').onclick=navHide;nav.addEventListener('cancel',e=>{e.preventDefault();navHide()});addEventListener('popstate',navShut);
addEventListener('load',()=>setTimeout(()=>web().catch(()=>{}),1500));

// 스크롤 연출: 스크롤 위치를 CSS 변수로만 넘깁니다. 화면 밖 요소는 건너뜁니다.
const hero=$('.hero'),hc=$('.hero-copy'),hp=$('.hero-photo img'),wins=$$('.win').map(e=>({e,x:e.firstElementChild,all:e.classList.contains('win-all')})),clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
const lit=$$('.steps li'),stacks=$$('.stack').map(e=>({e,c:[...e.children]}));let sq=0,vh=innerHeight,hh=0;
// 역량별 핵심 성과: 카드가 보이면 숫자가 0에서 한 번 세어 올라갑니다.
if(!calm.matches){const io=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;io.unobserve(e.target);const o=e.target,n=+o.dataset.n,t0=performance.now(),f=t=>{const p=Math.min(1,Math.max(0,(t-t0)/800));o.textContent=Math.round(n*(1-(1-p)**3));if(p<1)requestAnimationFrame(f)};requestAnimationFrame(f)}),{threshold:1});$$('.sum [data-n]').forEach(e=>io.observe(e))}
const steps=$('.steps'),lastStep=steps.lastElementChild;let sl=0;
const sizeUp=()=>{vh=innerHeight;sl=lastStep.offsetTop;steps.style.setProperty('--len',sl+'px');hh=hero.offsetHeight;hero.style.setProperty('--hero-top',Math.min(0,vh-hh)+'px');stacks.forEach(({c})=>c.forEach((x,i)=>{x.h=x.offsetHeight;x.style.setProperty('--top',Math.min(96,Math.max(60,vh-x.h-14))+'px')}))};
const scene=()=>{sq=0;const y=scrollY;if(calm.matches)wins.forEach(w=>w.e.classList.add('on'));else{
 if(y<hh+50){const p=clamp(y/hh);hc.style.translate=`0 ${-p*70}px`;hc.style.opacity=1-p*1.1;hp.style.translate=`${p*14}px ${p*36}px`}
 // 창문: 화면 아래에서 들어와 위로 나갈 때까지를 0~1로 넘깁니다. 어두운 영역은 카드가 올라오면 제목이 물러납니다.
 for(const {e,x,all} of wins){const r=e.getBoundingClientRect(),on=r.bottom>-60&&r.top<Math.max(vh,innerHeight)+60;e.classList.toggle('on',on);if(!on)continue;const h=all?vh*.8:r.height;x.style.setProperty('--t',clamp((vh-r.top)/(vh+h)).toFixed(4));if(all){const p=clamp((-r.top/vh-.1)/.26),hd=$('.sec-head',x).getBoundingClientRect(),c=e.nextElementSibling.getBoundingClientRect().top,k=clamp((vh*.7-c)/(vh*.7-hd.bottom));/* 제목은 카드가 닿을 때까지 40%로 옅어진 채 남고, 카드가 글자를 모두 덮은 뒤에만 지웁니다(카드 사이 틈으로 비치지 않게). */x.style.setProperty('--o',c<hd.top-20?0:(1-.6*k).toFixed(3));x.style.setProperty('--dim',(.74+.1*p).toFixed(3))}}
 for(const {e,c} of stacks){const r=e.getBoundingClientRect();if(r.bottom<0||r.top>vh)continue;const t=c.map(x=>x.getBoundingClientRect().top);c.forEach((x,i)=>{if(i<c.length-1)x.style.setProperty('--c',clamp((x.h*1.05-t[i+1]+t[i])/(x.h*.5)).toFixed(3))})}}
 // AX 프로세스의 선: 화면 70% 높이를 따라 내려가며, 선 끝이 닿는 순간 그 단계의 번호가 켜집니다.
 {const t=steps.getBoundingClientRect().top;if(t<vh&&t+sl>-50)steps.style.setProperty('--p',calm.matches?1:clamp((vh*.7-t-13)/sl).toFixed(4))}
 for(const e of lit){const r=e.getBoundingClientRect();if(r.top<vh&&r.bottom>0)e.classList.toggle('lit',calm.matches||r.top<vh*.7)}};
const ask=()=>{if(!sq)sq=requestAnimationFrame(scene)};addEventListener('scroll',ask,{passive:true});let sw=0;const re=()=>{if(innerWidth!==sw||Math.abs(innerHeight-vh)>140){sw=innerWidth;sizeUp()}ask()};addEventListener('resize',re);re();
document.fonts&&document.fonts.ready.then(()=>{sizeUp();ask()});$('.bar a').onclick=e=>{e.preventDefault();const behavior=calm.matches?'auto':'smooth';here?here.s.scrollIntoView({behavior}):scrollTo({top:0,behavior})};

// 배경 영상: 세로 화면용으로 줄인 파일을 가까워질 때 받아 보이는 동안만 재생합니다. 서버가 부분 전송을 지원하지 않아 통째로 받은 뒤 재생합니다(사파리 대응).
// 동작 줄이기·데이터 절약 설정이거나 자동 재생이 막히면 정지 화면이 그대로 보입니다.
if(!calm.matches&&!(navigator.connection&&navigator.connection.saveData)){const vs=$$('video[data-src]').map(v=>({v,w:v.closest('.win'),on:false,got:0}));
 const sync=o=>{if(o.on&&o.got===2&&!document.hidden)o.v.play().then(()=>o.v.classList.add('on')).catch(()=>{});else o.v.pause()};
 const near=new IntersectionObserver(es=>es.forEach(e=>{const o=vs.find(x=>x.w===e.target);if(!e.isIntersecting||o.got)return;o.got=1;fetch(o.v.dataset.src).then(r=>{if(!r.ok)throw 0;return r.blob()}).then(b=>{o.v.muted=true;o.v.src=URL.createObjectURL(b);o.got=2;sync(o)}).catch(()=>{o.got=0})}),{rootMargin:'120% 0px'});
 const see=new IntersectionObserver(es=>es.forEach(e=>{const o=vs.find(x=>x.w===e.target);o.on=e.isIntersecting;sync(o)}));vs.forEach(o=>{near.observe(o.w);see.observe(o.w)});
 document.addEventListener('visibilitychange',()=>vs.forEach(sync));addEventListener('touchend',()=>vs.forEach(o=>{if(o.on&&o.v.paused)sync(o)}),{passive:true})}

// 점 격자(첫 화면·마무리): AX에서 물결이 퍼지며 점을 밀어내고, 보이지 않는 렌즈가 떠다닙니다. 손가락으로 누르면 물결, 끌면 점들이 밀려납니다.
const field=(cv,host,{letters,manual,strength=1})=>{const cx=cv.getContext('2d'),G=7;let D=[],src=[],W=0,H=0,raf=0,seen=false,last=0,next=0,rip=[],tx=0,ty=0,tk=0,down=false,w0=0;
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
 const loop=t=>{raf=0;if(!seen||document.hidden)return;if(t-last>=15){last=t;if(!manual&&t>next&&!calm.matches){const o=src.length?src[Math.random()*src.length|0]:[W/2,H/2];wave(o[0],o[1],next?1:1.5);next=t+1900+Math.random()*900}rip=rip.filter(r=>t-r.t<2400);draw(t)}if(!calm.matches)raf=requestAnimationFrame(loop)};
 const wake=()=>{if(!raf&&seen)raf=requestAnimationFrame(loop)};const at=e=>{const r=cv.getBoundingClientRect();tx=e.clientX-r.left;ty=e.clientY-r.top};
 host.addEventListener('pointerdown',e=>{at(e);down=true;wave(tx,ty,1.4)},{passive:true});host.addEventListener('pointermove',e=>{if(down)at(e)},{passive:true});['pointerup','pointercancel','pointerleave'].forEach(n=>host.addEventListener(n,()=>{down=false}));
 const fit=()=>{if(cv.clientWidth===w0)return;w0=cv.clientWidth;build();if(calm.matches)draw(0);wake()};addEventListener('resize',fit);fit();document.fonts&&document.fonts.ready.then(()=>{build();if(calm.matches)draw(0);wake()});document.addEventListener('visibilitychange',wake);
 return Object.assign(v=>{if(v!==seen){seen=v;wake()}},{wave})};
const hv=field($('.hero-dots'),hero,{letters:true}),foot=$('.closing'),flow=$('.flow'),cv2=field($('.closing-dots'),foot,{strength:.8,manual:true});
// 마무리의 여정 신호(웹 closing-grid.js와 같은 값): 빛 점이 UX에서 AX로 점점 빨라지며 이동, DX를 지날 때 고리, AX에 닿는 순간 고리와 배경 물결.
if(!calm.matches){const MS=1800,EVERY=4800,st=[...flow.children],sig=el('b','signal');sig.setAttribute('aria-hidden','true');flow.append(sig);let on=false,timer=0,mid=0,run=null;
 const hit=li=>{li.classList.remove('hit');void li.offsetWidth;li.classList.add('hit')};
 const fire=()=>{timer=setTimeout(fire,EVERY);if(document.hidden)return;sig.animate([{opacity:0},{opacity:1,offset:.1},{opacity:1,offset:.9},{opacity:0}],{duration:MS});
  run=sig.animate([{transform:'translateX(0)'},{transform:`translateX(${flow.offsetWidth-22}px)`}],{duration:MS,easing:'cubic-bezier(.35,.1,.75,.55)'});mid=setTimeout(()=>hit(st[1]),MS*.66);
  run.onfinish=()=>{hit(st[2]);cv2.wave(flow.offsetLeft+flow.offsetWidth-11,flow.offsetTop+4,1.5)}};
 new IntersectionObserver(e=>{const v=e[0].isIntersecting;if(v===on)return;on=v;clearTimeout(timer);clearTimeout(mid);if(on)timer=setTimeout(fire,500);else{run&&run.cancel();st.forEach(li=>li.classList.remove('hit'))}},{rootMargin:'0px 0px -10% 0px'}).observe(flow)}
hv(true);addEventListener('scroll',()=>hv(scrollY<hh),{passive:true});new IntersectionObserver(e=>cv2(e[0].isIntersecting)).observe(foot);
