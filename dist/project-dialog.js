// 웹: 전체 프로젝트 목록에서 프로젝트명을 누르면 목록 위로 상세 창을 엽니다. 닫기 버튼·바깥 누르기·Esc·뒤로 가기로 닫고, 보던 목록 위치는 그대로 둡니다.
import {DETAILS,detailBody,keyOf} from './project-details.js';
const list=document.querySelector('#project-records .main-projects');
if(list){const root=document.documentElement,tx=e=>e?e.textContent.trim():'';let dlg,from,pushed=false;
 const build=()=>{dlg=document.createElement('dialog');dlg.className='pd-dialog';dlg.setAttribute('aria-labelledby','pd-title');
  dlg.innerHTML='<div class="pd-head"><div><p class="pd-client"></p><h2 id="pd-title"></h2></div><button type="button" class="pd-close" aria-label="닫기"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"/></svg></button></div><div class="pd-body" tabindex="-1"></div>';
  document.body.append(dlg);dlg.querySelector('.pd-close').onclick=close;dlg.addEventListener('click',e=>{if(e.target===dlg)close()});dlg.addEventListener('cancel',e=>{e.preventDefault();close()})};
 const shut=()=>{if(!dlg||!dlg.open)return;dlg.close();root.style.overflow='';document.body.style.paddingRight='';from&&from.focus({preventScroll:true})};
 function close(){if(pushed){pushed=false;history.back()}shut()}
 addEventListener('popstate',()=>{pushed=false;shut()});
 const open=(r,b)=>{if(!r||!DETAILS[r.dataset.d])return;if(!dlg)build();from=b;
  dlg.style.setProperty('--ac',getComputedStyle(b).getPropertyValue('--section-accent'));dlg.querySelector('.pd-client').textContent=tx(r.querySelector('.mp-client'));dlg.querySelector('h2').textContent=tx(r.querySelector('.mp-open'));
  const body=dlg.querySelector('.pd-body');body.replaceChildren(detailBody(r.dataset.d,{tag:tx(r.querySelector('.mp-tags')),role:tx(r.querySelector('.mp-role'))}));
  const gap=innerWidth-root.clientWidth;root.style.overflow='hidden';if(gap)document.body.style.paddingRight=gap+'px';dlg.showModal();body.scrollTop=0;body.focus({preventScroll:true});try{history.pushState({pd:1},'');pushed=true}catch(x){pushed=false}};
 list.addEventListener('click',e=>{const b=e.target.closest('.mp-open');if(b)open(b.closest('.mp-row'),b)});
 // 대표 프로젝트 탭: 제목 줄 오른쪽 버튼으로 전체 프로젝트와 같은 상세 창을 엽니다.
 document.querySelectorAll('#certifications-2 .lead-case').forEach(c=>{const k=keyOf(c.id),r=k&&list.querySelector(`[data-d="${k}"]`);if(!r)return;const b=document.createElement('button');b.type='button';b.className='lead-more';b.setAttribute('aria-haspopup','dialog');b.textContent='프로젝트 자세히 보기';b.addEventListener('click',()=>open(r,b));c.append(b)})}
