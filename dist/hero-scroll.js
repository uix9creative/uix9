// 브라우저가 스크롤 연동 애니메이션을 지원하면(style.css의 heroDrift) 스크립트 계산을 건너뜁니다.
const NATIVE=window.CSS&&CSS.supports('animation-timeline: scroll()');
const hero=document.querySelector('.hero-revised');
if(hero){
 const facts=hero.querySelector('.identity-line'),reduced=matchMedia('(prefers-reduced-motion: reduce)');let queued=false;
 function update(){queued=false;const portrait=hero.querySelector('.hero-portrait');if(portrait&&facts){const bottom=portrait.offsetTop+portrait.offsetHeight,line=facts.offsetTop;hero.style.setProperty('--portrait-rule-trim',`${Math.max(0,bottom-line)}px`)}if(NATIVE)return;const y=Math.min(Math.max(0,scrollY),hero.offsetHeight),progress=Math.min(1,y/Math.max(1,hero.offsetHeight*.7));hero.style.setProperty('--hero-shift',`${reduced.matches?0:-(y*.15).toFixed(1)}px`);hero.style.setProperty('--hero-blur',`${reduced.matches?0:(progress*2).toFixed(2)}px`)}
 function request(){if(!queued){queued=true;requestAnimationFrame(update)}}
 if(facts)new ResizeObserver(()=>{hero.style.setProperty('--hero-facts-height',`${facts.offsetHeight}px`);request()}).observe(facts);
 addEventListener('scroll',request,{passive:true});addEventListener('resize',request,{passive:true});addEventListener('pageshow',request);reduced.addEventListener('change',request);request();
}
