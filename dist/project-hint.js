// 주요 프로젝트 상세 연결 강조(2026-12-03 사용자 지시: 글자 물결 효과는 없애고, 프로젝트명 오른쪽 12px 옆 파란 원 화살표만 움직임. 12-04 주기 5.2초→3초):
// 목록이 화면에 보이는 동안 약 3초마다, 상세가 있는 행의 화살표가 오른쪽으로 두 번 툭툭 움직여 '클릭하면 상세가 열린다'는 것을 알려 줍니다.
// 동작 줄이기 설정·모바일에서는 움직이지 않습니다.
(()=>{const rows=[...document.querySelectorAll('#project-records .mp-row.has-page')];if(!rows.length)return;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)'),wide=matchMedia('(min-width: 761px)');let timer=0,visible=false;
 const play=()=>{if(reduced.matches||!wide.matches||document.hidden||!visible)return;
  rows.forEach(r=>{r.classList.remove('is-nudge');if(r.matches(':hover'))return;void r.offsetWidth;r.classList.add('is-nudge')})};
 const start=()=>{if(timer)return;play();timer=setInterval(play,3000)};const stop=()=>{clearInterval(timer);timer=0};
 new IntersectionObserver(es=>{visible=es.some(e=>e.isIntersecting);visible?start():stop()},{threshold:.6}).observe(rows[0]);
 document.addEventListener('visibilitychange',()=>{document.hidden?stop():visible&&start()});
})();
