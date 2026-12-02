// 주요 프로젝트 안내 문구 강조: 화면에 보이는 동안 약 5초마다 아이콘 → 글자가 왼쪽부터 차례로 살짝 튀어 오르며 영역 색으로 물들고(물결),
// 물결이 끝나는 순간 상세가 있는 행의 화살표가 오른쪽으로 두 번 툭툭 움직여 '클릭하면 상세가 열린다'는 것을 알려 줍니다.
// 동작 줄이기 설정·모바일에서는 움직이지 않습니다.
(()=>{const hint=document.querySelector('#project-records .mp-hint');if(!hint)return;const txt=hint.querySelector('.mp-hint-text');if(!txt)return;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)'),wide=matchMedia('(min-width: 761px)');
 // 글자를 한 글자씩 나눠 순서 번호를 붙임(띄어쓰기는 그대로)
 const chars=[...txt.textContent];txt.textContent='';txt.setAttribute('aria-label',chars.join(''));
 chars.forEach((c,i)=>{const s=document.createElement('span');s.className='mh-c';s.textContent=c;s.setAttribute('aria-hidden','true');s.style.setProperty('--i',i+1);txt.appendChild(s)});
 const rows=[...document.querySelectorAll('#project-records .mp-row.has-page')];const STEP=32,DUR=(chars.length+1)*STEP+420;
 let timer=0,visible=false;
 const play=()=>{if(reduced.matches||!wide.matches||document.hidden||!visible)return;hint.classList.remove('is-wave');void hint.offsetWidth;hint.classList.add('is-wave');
  setTimeout(()=>{rows.forEach(r=>{r.classList.remove('is-nudge');void r.offsetWidth;r.classList.add('is-nudge')})},DUR-200)};
 const start=()=>{if(timer)return;play();timer=setInterval(play,5200)};const stop=()=>{clearInterval(timer);timer=0};
 hint.style.setProperty('--mh-step',STEP+'ms');
 new IntersectionObserver(es=>{visible=es[0].isIntersecting;visible?start():stop()},{threshold:.6}).observe(hint);
 document.addEventListener('visibilitychange',()=>{document.hidden?stop():visible&&start()});
})();
