// 주요 프로젝트 분류 태그 필터: 제목 오른쪽의 Total · AX/AI · DX · UI/UX · PM/PL 버튼을 누르면 해당 태그가 있는 프로젝트만 보여 줍니다.
// - 필터 중에는 접혀 있던 이전 프로젝트도 함께 펼쳐 찾고, 연도는 보이는 행 기준으로 다시 붙입니다(연도별 위·아래 여백과 구분선 포함).
// - Total을 누르면 원래 목록(접힘 상태 포함)으로 돌아갑니다.
(()=>{const sec=document.getElementById('project-records');if(!sec)return;const list=sec.querySelector('.main-projects'),older=sec.querySelector('#mp-older'),title=sec.querySelector('.resume-title');if(!list||!title)return;
 const rows=[...list.querySelectorAll('.mp-row[data-tags]')];let year='';
 rows.forEach(r=>{const y=r.querySelector('.mp-year');if(y&&y.textContent.trim())year=y.textContent.trim();r.dataset.year=year;if(y)y.dataset.orig=y.textContent});
 const TAGS=['AXAI','DX','UIUX','PMPL'],LAB={AXAI:'AX/AI',DX:'DX',UIUX:'UI/UX',PMPL:'PM/PL',Total:'Total'};const count=t=>rows.filter(r=>r.dataset.tags.split(' ').includes(t)).length;
 const bar=document.createElement('div');bar.className='mp-filter';bar.setAttribute('role','toolbar');bar.setAttribute('aria-label','분류로 프로젝트 보기');
 bar.innerHTML=[['Total',rows.length]].concat(TAGS.map(t=>[t,count(t)])).map(([t,n],i)=>`<button type="button" class="mf-btn mf-${t.toLowerCase()}${i?'':' is-on'}" data-tag="${t}" aria-pressed="${i?'false':'true'}">${LAB[t]}<span>${n}</span></button>`).join('');
 title.appendChild(bar);
 let olderWas=null;
 const apply=tag=>{bar.querySelectorAll('.mf-btn').forEach(b=>{const on=b.dataset.tag===tag;b.classList.toggle('is-on',on);b.setAttribute('aria-pressed',String(on))});
  if(tag==='Total'){list.classList.remove('mp-filtering');sec.classList.remove('is-filtered');rows.forEach(r=>{r.classList.remove('mf-hide','mf-first','mf-last','mf-top');const y=r.querySelector('.mp-year');if(y)y.textContent=y.dataset.orig});if(older&&olderWas!==null){older.hidden=olderWas;olderWas=null}}
  else{if(older&&olderWas===null){olderWas=older.hidden;older.hidden=false}list.classList.add('mp-filtering');sec.classList.add('is-filtered');
   const vis=rows.filter(r=>{const on=r.dataset.tags.split(' ').includes(tag);r.classList.toggle('mf-hide',!on);r.classList.remove('mf-first','mf-last','mf-top');return on});
   vis.forEach((r,i)=>{const y=r.querySelector('.mp-year');const first=i===0||vis[i-1].dataset.year!==r.dataset.year,last=i===vis.length-1||vis[i+1].dataset.year!==r.dataset.year;r.classList.toggle('mf-first',first);r.classList.toggle('mf-last',last);if(y)y.textContent=first?r.dataset.year:''});
   if(vis[0])vis[0].classList.add('mf-top')}
  // 높이가 바뀌므로 더보기 판단·행 등장 효과를 다시 계산
  dispatchEvent(new Event('resize'));dispatchEvent(new Event('scroll'))};
 bar.addEventListener('click',e=>{const b=e.target.closest('.mf-btn');if(b)apply(b.dataset.tag)});
})();
