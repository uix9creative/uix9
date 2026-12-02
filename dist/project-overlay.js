// 상세 프로젝트 전체 화면 팝업: 목록에서 상세가 있는 행을 누르면 페이지를 옮기지 않고 전체 화면 팝업 안에 상세 페이지를 띄웁니다.
// 닫으면(닫기 버튼·Esc·브라우저 뒤로 가기) 본문은 처음 있던 스크롤 위치 그대로 남아 있습니다.
// 상세 페이지 주소(project-*.html)는 그대로 열어도 단독 페이지로 동작합니다.
(()=>{const links=[...document.querySelectorAll('a.mp-link[href^="project-"]')];if(!links.length)return;
 const dlg=document.createElement('dialog');dlg.className='pj-overlay';dlg.setAttribute('aria-label','프로젝트 상세');
 document.body.appendChild(dlg);
 // iframe은 열 때마다 새로 만들고 닫을 때 지웁니다(같은 iframe의 주소를 바꾸면 브라우저 방문 기록이 쌓여 뒤로 가기·닫기가 어긋남).
 let frame=null,from=null,pushed=false,closing=false;
 const root=document.documentElement;
 const open=(href,link)=>{from=link;closing=false;frame=document.createElement('iframe');frame.title='프로젝트 상세';frame.src=href+(href.includes('?')?'&':'?')+'embed=1&t='+Date.now();/* 매번 새 주소로 열어 이전 스크롤 위치가 복원되지 않게 함 */dlg.appendChild(frame);
  // 팝업은 바로 열되 상세 페이지가 다 그려질 때까지 투명하게 두었다가, 준비되면 효과 없이 한 번에 보여 줍니다
  // (빈 화면이 먼저 보였다가 바뀌며 번쩍이는 현상 방지. 늦어지면 1초 뒤에는 보임). 열린 상태에서 그려지므로 상세 페이지가 화면 크기를 정상으로 잽니다.
  dlg.classList.add('is-loading');root.classList.add('pj-lock');dlg.showModal();try{history.pushState({pjOverlay:1},'');pushed=true}catch(e){pushed=false}
  const reveal=()=>dlg.classList.remove('is-loading');frame.addEventListener('load',()=>requestAnimationFrame(reveal),{once:true});setTimeout(reveal,1000)};
 const finish=()=>{if(!dlg.open)return;dlg.close();frame&&frame.remove();frame=null;root.classList.remove('pj-lock');from&&from.focus({preventScroll:true})};
 // 닫기 요청: 팝업을 열 때 넣어 둔 기록이 있으면 뒤로 가기로 지워(popstate에서 닫힘) 브라우저 뒤로 가기와 동작을 맞춥니다.
 const close=()=>{if(closing)return;closing=true;if(pushed){pushed=false;history.back()}else finish()};
 addEventListener('popstate',()=>{if(dlg.open){pushed=false;closing=true;finish()}});
 links.forEach(a=>a.addEventListener('click',e=>{if(e.metaKey||e.ctrlKey||e.shiftKey||e.button!==0)return;e.preventDefault();open(a.getAttribute('href'),a)}));
 dlg.addEventListener('cancel',e=>{e.preventDefault();close()});
 addEventListener('message',e=>{if(frame&&e.source===frame.contentWindow&&e.data==='pj-close')close()});
})();
