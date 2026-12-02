// 기술 스택 도구 목록을 칸 너비에 꽉 차게: 가장 긴 줄이 오른쪽 끝에 닿도록 글자 크기를 화면 폭에 맞춰 자동 계산합니다.
// (1920 기준으로 타이포그래피가 가득 차 보이게 하고, 1440처럼 좁은 화면에서는 같은 비율로 줄어듭니다. 최소 28px · 최대 64px)
// 1100px 이하(태블릿·모바일)에서는 계산하지 않고 기존 반응형 규칙을 따릅니다.
(()=>{const wall=document.querySelector('#tech-stack .skill-wall');if(!wall)return;
 const rows=[...wall.querySelectorAll('.sw-tools')];if(!rows.length)return;const BASE=40,MIN=28,MAX=64;
 const natural=r=>{const c=r.cloneNode(true);c.style.cssText='position:absolute;left:-9999px;top:0;visibility:hidden;white-space:nowrap;width:auto;display:block';c.querySelectorAll('.sw-tool').forEach(e=>e.style.setProperty('font-size',BASE+'px','important'));r.parentNode.appendChild(c);const w=c.getBoundingClientRect().width;c.remove();return w};
 const fit=()=>{if(innerWidth<=1100){wall.style.removeProperty('--sw-fs');return}
  const avail=Math.min(...rows.map(r=>r.clientWidth));const widest=Math.max(...rows.map(natural));if(!avail||!widest)return;
  const fs=Math.max(MIN,Math.min(MAX,Math.floor(BASE*avail/widest-.2)));/* 소수점 없이 정수(내림) */wall.style.setProperty('--sw-fs',fs+'px')};
 fit();addEventListener('resize',fit,{passive:true});document.fonts&&document.fonts.ready.then(fit);addEventListener('load',fit)})();
