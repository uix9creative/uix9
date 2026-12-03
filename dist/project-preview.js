// 주요 프로젝트 상세 연결 행 마우스 오버: 상세 페이지 대표 이미지를 마우스 오른쪽 아래에 작게 띄워 부드럽게 따라다니게 합니다.
// - 링크의 data-preview 이미지를 사용하고, 마우스가 있는 기기(hover:hover, pointer:fine)에서만 동작합니다.
// - 따라오는 움직임은 매 프레임 남은 거리의 18%씩 다가가는 방식(동작 줄이기 설정이면 바로 그 자리에 표시).
// - 화면 끝에서는 반대쪽으로 넘겨 잘리지 않게 하고, 클릭(상세 팝업 열기)·스크롤 시 바로 숨깁니다.
(()=>{if(!matchMedia('(hover:hover) and (pointer:fine)').matches)return;const links=[...document.querySelectorAll('#project-records .mp-link[data-preview]')];if(!links.length)return;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const box=document.createElement('div');box.className='mp-preview';box.setAttribute('aria-hidden','true');const img=document.createElement('img');img.alt='';img.decoding='async';box.appendChild(img);document.body.appendChild(box);
 // 이미지 미리 불러 두기: 주요 프로젝트 영역에 마우스가 처음 들어올 때 한 번(첫 화면 로딩에는 영향 없음)
 const sec=document.getElementById('project-records');sec&&sec.addEventListener('pointerenter',()=>links.forEach(a=>{const i=new Image();i.src=a.dataset.preview}),{once:true});
 let on=false,raf=0,mx=0,my=0,x=0,y=0;const W=()=>box.offsetWidth,H=()=>box.offsetHeight,GAP=28;
 const target=()=>{let tx=mx+GAP,ty=my+GAP;if(tx+W()>innerWidth-16)tx=mx-GAP-W();if(ty+H()>innerHeight-16)ty=my-GAP-H();return [tx,ty]};
 const tick=()=>{const [tx,ty]=target();const k=reduced.matches?1:.18;x+=(tx-x)*k;y+=(ty-y)*k;box.style.transform=`translate3d(${Math.round(x)}px,${Math.round(y)}px,0)`;raf=on&&(Math.abs(tx-x)>.5||Math.abs(ty-y)>.5)?requestAnimationFrame(tick):0};
 const kick=()=>{if(!raf)raf=requestAnimationFrame(tick)};
 const hide=()=>{on=false;box.classList.remove('is-on')};
 links.forEach(a=>{const row=a.closest('.mp-row')||a;
  row.addEventListener('mouseenter',e=>{img.src=a.dataset.preview;mx=e.clientX;my=e.clientY;if(!on){[x,y]=target()}on=true;box.classList.add('is-on');kick()});
  row.addEventListener('mousemove',e=>{mx=e.clientX;my=e.clientY;kick()});
  row.addEventListener('mouseleave',hide);row.addEventListener('click',hide)});
 addEventListener('scroll',hide,{passive:true});addEventListener('blur',hide)})();
