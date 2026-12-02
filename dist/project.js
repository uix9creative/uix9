// 상세 프로젝트 페이지 공통 동작
// 1) 등장 효과: .rv 요소가 화면 88% 지점까지 올라오면 아래 40px에서 떠오릅니다. 같은 순간에 들어온 요소는 75ms 간격으로 차례로 재생합니다(본문 페이지와 같은 값).
// 2) 상단 막대: 프로젝트 제목이 상단 막대 뒤로 지나가면 왼쪽 문구가 '프로젝트 상세' → 프로젝트 제목으로 바뀝니다.
// 3) 화면 확대: 갤러리 이미지를 누르면 원본 크기로 크게 보여 주고, Esc·바깥 클릭·닫기 버튼으로 닫습니다.
(()=>{const root=document.documentElement;root.classList.add('js');
 // 0) 다시 열어도 항상 맨 위부터 보이도록 브라우저의 스크롤 위치 복원을 끕니다.
 try{history.scrollRestoration='manual'}catch(e){}scrollTo({top:0,behavior:'instant'});addEventListener('pageshow',()=>scrollTo({top:0,behavior:'instant'}));
 // 4) 본문의 전체 화면 팝업 안에서 열렸을 때(?embed=1): '목록' 링크를 '닫기'로 바꾸고, 누르거나 Esc를 누르면 팝업을 닫도록 부모 페이지에 알립니다.
 const embed=window.parent!==window&&new URLSearchParams(location.search).has('embed');
 if(embed){root.classList.add('is-embed');const closeMsg=e=>{if(e)e.preventDefault();parent.postMessage('pj-close','*')};
  const back=document.querySelector('.pj-back');if(back){back.innerHTML='닫기<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';back.setAttribute('role','button');back.addEventListener('click',closeMsg)}
  document.querySelectorAll('.pj-foot a[href^="index.html"]').forEach(a=>a.addEventListener('click',closeMsg));
  addEventListener('keydown',e=>{if(e.key==='Escape'&&!document.querySelector('.pj-zoom[open]'))closeMsg(e)})}
 const reduced=matchMedia('(prefers-reduced-motion: reduce)'),wide=matchMedia('(min-width: 761px)');
 const els=[...document.querySelectorAll('.rv')];let next=0;
 const show=list=>{const now=performance.now();if(next<now)next=now;list.forEach(e=>{const d=Math.min(next-now,900);e.style.setProperty('--rv-d',Math.round(d)+'ms');e.classList.add('on');next=now+d+75})};
 if(reduced.matches||!wide.matches||!('IntersectionObserver'in window)){els.forEach(e=>e.classList.add('on'))}
 else{/* 처음 열었을 때 화면 안에 보이는 요소는 떠오르는 효과 없이 바로 보여 줍니다(스크롤되는 것처럼 보이지 않게). 아래로 내려 새로 들어오는 요소만 효과 */
  els.filter(e=>e.getBoundingClientRect().top<innerHeight).forEach(e=>{e.style.transition='none';e.classList.add('on');requestAnimationFrame(()=>requestAnimationFrame(()=>e.style.transition=''))});
  const io=new IntersectionObserver(es=>{const hit=es.filter(x=>x.isIntersecting).map(x=>x.target).sort((a,b)=>a.getBoundingClientRect().top-b.getBoundingClientRect().top);hit.forEach(e=>io.unobserve(e));if(hit.length)show(hit)},{rootMargin:'0px 0px -12% 0px'});els.filter(e=>!e.classList.contains('on')).forEach(e=>io.observe(e))}
 const bar=document.querySelector('.pj-bar'),ttl=document.querySelector('.pj-title');if(bar&&ttl){const onScroll=()=>bar.classList.toggle('is-titled',ttl.getBoundingClientRect().bottom<bar.offsetHeight);addEventListener('scroll',onScroll,{passive:true});onScroll()}
 const dlg=document.querySelector('.pj-zoom');if(dlg){const img=dlg.querySelector('img');let from=null;
  document.querySelectorAll('.pj-shot button').forEach(b=>b.addEventListener('click',()=>{const i=b.querySelector('img');img.src=i.currentSrc||i.src;img.alt=i.alt;from=b;dlg.showModal()}));
  dlg.addEventListener('click',e=>{if(e.target===dlg||e.target.closest('.pj-zoom-close'))dlg.close()});
  dlg.addEventListener('close',()=>{img.removeAttribute('src');from&&from.focus()})}
})();
