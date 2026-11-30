const hero=document.querySelector('.hero-revised');
if(hero){
 const facts=hero.querySelector('.identity-line'),reduced=matchMedia('(prefers-reduced-motion: reduce)');let queued=false;
 function update(){queued=false;const portrait=hero.querySelector('.hero-portrait');if(portrait&&facts){const bottom=portrait.offsetTop+portrait.offsetHeight,line=facts.offsetTop;hero.style.setProperty('--portrait-rule-trim',`${Math.max(0,bottom-line)}px`)}const progress=Math.min(1,Math.max(0,scrollY)/Math.max(1,hero.offsetHeight*.7));hero.style.setProperty('--hero-blur',`${reduced.matches?0:progress*8}px`)}
 function request(){if(!queued){queued=true;requestAnimationFrame(update)}}
 if(facts)new ResizeObserver(()=>{hero.style.setProperty('--hero-facts-height',`${facts.offsetHeight}px`);request()}).observe(facts);
 addEventListener('scroll',request,{passive:true});addEventListener('resize',request,{passive:true});addEventListener('pageshow',request);reduced.addEventListener('change',request);request();
}
