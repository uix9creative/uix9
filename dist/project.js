// 상세 프로젝트 페이지 공통 동작
// 1) 등장 효과 없음: 내용은 스크롤과 관계없이 처음부터 보입니다(왼쪽 구역 제목 고정만 유지).
// 2) 상단 막대(처음부터 흰색): 프로젝트 제목이 상단 막대 뒤로 지나가면 왼쪽 문구가 '프로젝트 상세' → 프로젝트 제목으로 바뀝니다.
// 3) 화면 확대: 갤러리 이미지를 누르면 원본 크기로 크게 보여 주고, Esc·바깥 클릭·닫기 버튼으로 닫습니다.
// 4) 본문 팝업 안(?embed=1): 본문이 미리 불러 두었다가 보여 주므로, 열 때마다 'pj-reset' 신호를 받아 맨 위·처음 상태로 되돌립니다.
//    닫기(×)·'목록으로 이동'·Esc는 부모 페이지에 'pj-close'를 보내 팝업을 닫습니다. 단독으로 열면 목록 페이지로 이동합니다.
(()=>{const root=document.documentElement;root.classList.add('js');
 try{history.scrollRestoration='manual'}catch(e){}
 const top=()=>scrollTo({top:0,behavior:'instant'});top();addEventListener('pageshow',top);
 const embed=window.parent!==window&&new URLSearchParams(location.search).has('embed');
 const closeMsg=e=>{if(!embed)return;if(e)e.preventDefault();parent.postMessage('pj-close','*')};
 if(embed){root.classList.add('is-embed');
  document.querySelectorAll('.pj-x,.pj-list').forEach(a=>a.addEventListener('click',closeMsg));
  addEventListener('keydown',e=>{if(e.key==='Escape'&&!document.querySelector('.pj-zoom[open]'))closeMsg(e)})}
 // 기간: data-period-from(YYYY.MM)부터 오늘이 속한 달까지 자동 표시 (예: 2026.05 – 2026.12)
 document.querySelectorAll('[data-period-from]').forEach(el=>{const d=new Date(),now=d.getFullYear()+'.'+String(d.getMonth()+1).padStart(2,'0');el.textContent=el.dataset.periodFrom+' – '+now});
 // 등장 효과 없음: 스크롤해도 내용은 처음부터 그대로 보입니다(.rv 클래스는 표시용으로만 남김)
 const setup=()=>{};
 // 상단 막대
 const bar=document.querySelector('.pj-bar'),ttl=document.querySelector('.pj-title');
 const onScroll=()=>bar&&ttl&&bar.classList.toggle('is-titled',ttl.getBoundingClientRect().bottom<bar.offsetHeight);addEventListener('scroll',onScroll,{passive:true});onScroll();
 // 화면 확대
 const dlg=document.querySelector('.pj-zoom');if(dlg){const img=dlg.querySelector('img');let from=null;
  document.querySelectorAll('.pj-shot button').forEach(b=>b.addEventListener('click',()=>{const i=b.querySelector('img');img.src=i.currentSrc||i.src;img.alt=i.alt;from=b;dlg.showModal()}));
  dlg.addEventListener('click',e=>{if(e.target===dlg||e.target.closest('.pj-zoom-close'))dlg.close()});
  dlg.addEventListener('close',()=>{img.removeAttribute('src');from&&from.focus()})}
 // 팝업에서 다시 열 때: 맨 위로, 확대 닫기, 등장 효과·상단 막대를 처음 상태로
 addEventListener('message',e=>{if(e.source!==parent||e.data!=='pj-reset')return;if(dlg&&dlg.open)dlg.close();top();setup();onScroll();requestAnimationFrame(()=>parent.postMessage('pj-ready','*'))});
})();
