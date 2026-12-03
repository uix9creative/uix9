// 주요 프로젝트 상세 연결 강조(2026-12-03 사용자 지시: 안내 문구를 없애고 효과를 프로젝트명으로 옮김):
// 목록이 화면에 보이는 동안 약 5.2초마다, 상세가 있는 프로젝트명의 글자가 왼쪽부터 차례로 3px 튀어 오르며 영역 색으로 물들고(물결),
// 물결이 끝나는 순간 그 행의 화살표가 오른쪽으로 두 번 툭툭 움직여 '클릭하면 상세가 열린다'는 것을 알려 줍니다.
// 동작 줄이기 설정·모바일에서는 움직이지 않습니다.
(()=>{const links=[...document.querySelectorAll('#project-records .mp-row.has-page .mp-link')];if(!links.length)return;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)'),wide=matchMedia('(min-width: 761px)');const STEP=28;let max=0;
 // 글자를 한 글자씩 나눠 순서 번호를 붙임(띄어쓰기는 그대로). 읽기 프로그램에는 원래 이름을 그대로 들려줌
 links.forEach(a=>{const chars=[...a.textContent];a.setAttribute('aria-label',a.textContent);a.textContent='';max=Math.max(max,chars.length);
  chars.forEach((c,i)=>{const s=document.createElement('span');s.className='mh-c';s.textContent=c;s.setAttribute('aria-hidden','true');s.style.setProperty('--i',i);a.appendChild(s)});a.style.setProperty('--mh-step',STEP+'ms')});
 const rows=links.map(a=>a.closest('.mp-row')),DUR=max*STEP+420;let timer=0,visible=false;
 const play=()=>{if(reduced.matches||!wide.matches||document.hidden||!visible)return;
  rows.forEach(r=>{if(r.matches(':hover'))return;r.classList.remove('is-wave','is-nudge');void r.offsetWidth;r.classList.add('is-wave')});
  setTimeout(()=>rows.forEach(r=>{r.classList.remove('is-wave');if(r.matches(':hover'))return;void r.offsetWidth;r.classList.add('is-nudge')}),DUR-200)};
 const start=()=>{if(timer)return;play();timer=setInterval(play,5200)};const stop=()=>{clearInterval(timer);timer=0};
 new IntersectionObserver(es=>{visible=es.some(e=>e.isIntersecting);visible?start():stop()},{threshold:.6}).observe(rows[0]);
 document.addEventListener('visibilitychange',()=>{document.hidden?stop():visible&&start()});
})();
