// 웹: 전체 프로젝트 목록에서 프로젝트명을 누르면 목록 위로 상세 창을 엽니다. 닫기 버튼·바깥 누르기·Esc·뒤로 가기로 닫고, 보던 목록 위치는 그대로 둡니다.
// 창 좌우의 흰색 화살표(키보드 ←·→)로 이전·다음 프로젝트를 봅니다. 목록에서 열면 지금 고른 분류의 목록 순서, 대표 프로젝트 탭에서 열면 대표 프로젝트 순서이며, 더 없으면 흐리게 표시하고 눌리지 않습니다(2026-12-31).
import {DETAILS,detailBody,keyOf} from './project-details.js';
const list=document.querySelector('#project-records .main-projects');
if(list){const root=document.documentElement,tx=e=>e?e.textContent.trim():'';let dlg,from,pushed=false,order=[],at=0;const leads=[],arrow=(c,t,d)=>`<button type="button" class="pd-nav ${c}" aria-label="${t}"><svg viewBox="0 0 48 120" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg></button>`;
 const build=()=>{dlg=document.createElement('dialog');dlg.className='pd-layer';dlg.setAttribute('aria-labelledby','pd-title');
  dlg.innerHTML=arrow('pd-prev','이전 프로젝트','M44 4 4 60l40 56')+'<div class="pd-dialog"><div class="pd-head"><div><p class="pd-client"></p><h2 id="pd-title"></h2></div><button type="button" class="pd-close" aria-label="닫기"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"/></svg></button></div><div class="pd-body" tabindex="-1"></div></div>'+arrow('pd-next','다음 프로젝트','M4 4l40 56L4 116');
  document.body.append(dlg);dlg.querySelector('.pd-close').onclick=close;dlg.querySelector('.pd-prev').onclick=()=>step(-1);dlg.querySelector('.pd-next').onclick=()=>step(1);dlg.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();step(e.key==='ArrowLeft'?-1:1)}});dlg.addEventListener('click',e=>{if(e.target===dlg)close()});dlg.addEventListener('cancel',e=>{e.preventDefault();close()})};
 const shut=()=>{if(!dlg||!dlg.open)return;dlg.close();root.style.overflow='';document.body.style.paddingRight='';from&&from.focus({preventScroll:true})};
 function close(){if(pushed){pushed=false;history.back()}shut()}
 addEventListener('popstate',()=>{pushed=false;shut()});
 const fill=()=>{const r=order[at];dlg.querySelector('.pd-client').textContent=tx(r.querySelector('.mp-client'));dlg.querySelector('h2').textContent=tx(r.querySelector('.mp-open'));
  const body=dlg.querySelector('.pd-body');body.replaceChildren(detailBody(r.dataset.d,{tag:tx(r.querySelector('.mp-tags')),role:tx(r.querySelector('.mp-role'))}));
  body.scrollTop=0;dlg.querySelector('.pd-prev').disabled=at<=0;dlg.querySelector('.pd-next').disabled=at>=order.length-1;return body};
 const step=n=>{if(!order[at+n])return;at+=n;const body=fill();if(document.activeElement===document.body||document.activeElement.disabled)body.focus({preventScroll:true});
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches)dlg.querySelectorAll('.pd-head>div,.pd-body').forEach(x=>x.animate([{opacity:0,translate:`${n*28}px 0`},{opacity:1,translate:'0 0'}],{duration:320,easing:'cubic-bezier(.16,1,.3,1)'}))};
 const open=(r,b,set)=>{if(!r||!DETAILS[r.dataset.d])return;if(!dlg)build();from=b;order=set;at=Math.max(0,set.indexOf(r));dlg.style.setProperty('--ac',getComputedStyle(b).getPropertyValue('--section-accent'));const body=fill();
  const gap=innerWidth-root.clientWidth;root.style.overflow='hidden';if(gap)document.body.style.paddingRight=gap+'px';dlg.showModal();body.scrollTop=0;body.focus({preventScroll:true});try{history.pushState({pd:1},'');pushed=true}catch(x){pushed=false}};
 list.addEventListener('click',e=>{const b=e.target.closest('.mp-open');if(b)open(b.closest('.mp-row'),b,[...list.querySelectorAll('.mp-row[data-d]:not(.is-out)')].filter(x=>DETAILS[x.dataset.d]))});
 // 대표 프로젝트 탭: 제목 줄 오른쪽 버튼으로 전체 프로젝트와 같은 상세 창을 엽니다.
 document.querySelectorAll('#certifications-2 .lead-case').forEach(c=>{const k=keyOf(c.id),r=k&&list.querySelector(`[data-d="${k}"]`);if(!r)return;leads.push(r);const b=document.createElement('button');b.type='button';b.className='lead-more';b.setAttribute('aria-haspopup','dialog');b.textContent='프로젝트 자세히 보기';b.addEventListener('click',()=>open(r,b,leads));c.append(b)})}
