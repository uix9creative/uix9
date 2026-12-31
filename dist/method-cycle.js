// AX 설계·개발 과정: 01~06 단계를 4초마다 차례로 강조하고, 아래 상세 영역에 해당 단계의 적용 사례를 바꿔 보여줍니다(반복).
// 시간 순서로 진행합니다. 단계에 마우스를 올리면 그 단계 내용으로 바뀌며 멈추고, 마우스를 빼면 그 단계부터 다시 진행합니다.
// 화면에 보일 때만 돌고, 동작 줄이기 설정에서는 자동으로 돌지 않습니다.
// 적용 사례 문구는 페이지 안 AIOps 사례 자료(PoC 결과 포함)에 있는 사실만 사용합니다.
const sec=document.querySelector('#method'),steps=[...document.querySelectorAll('#method .method-step')],panel=document.querySelector('#method .method-panel');
if(sec&&steps.length&&panel){
 const DATA=[
  ['현업 인터뷰를 통한 현행 운영 프로세스, 반복 작업, 페인포인트 파악','운영 Task 2,551건, 참고 문서 111개 기반 분석 데이터셋 정리 및 자동화 후보 발굴'],
  ['자동화 후보 판단 기준 정의 및 기준별 전환 우선순위 수립','진단 결과 기반 Agent 후보·전환 과제 추천 및 PoC 우선 검증 대상 선정'],
  ['업로드·검사 → 분류·정형화 → 데이터 진단 → 매핑·보완 → 전환 진단의 5단계 처리 흐름 및 단계별 입출력 정의','문서 근거 → 운영 기준 → 대화·메일 정황 → 유사 업무 통계 순 근거 우선순위 수립, 근거 유형별 신뢰도 기준 및 반영 조건 설계','업무 분류체계 정규화(1,595종 → 237종)를 통한 진단 기준 데이터 정비 (PoC)'],
  ['Figma 기반 IA·서비스 플로우·화면 정책 정의 및 UI 디자인 직접 수행','업로드·데이터 진단·AI 보완·Task 분석·전환 과제 추천 화면의 화면설계서 v0.3 작성','AI 보완 결과의 근거 강도·신뢰도·확인 필요 상태 판단을 지원하는 UI 설계'],
  ['HTML/JavaScript·Electron 데스크톱 앱 및 Python 데이터 처리 구현, AI API 직접 연동','분석·검증 모델 역할 분리, 충돌·모순 결과의 자동 반영을 차단하는 검증 단계 설계','PoC 그룹핑 평가 18.5% → 88.2% 개선, 자동 테스트 2,783건 통과'],
  ['Docker 기반 실행 환경 구성, GitHub·Render 기반 서비스 배포','배포 초기 Datadog 기반 오류·응답 시간·사용 로그 모니터링, 장애·성능 이슈 우선 대응을 통한 서비스 안정화','안정화 이후 사용자 피드백·운영 지표 기반 기능 개선 과제 도출 및 반복 릴리스']];
 const DUR=2500,reduced=matchMedia('(prefers-reduced-motion: reduce)');let cur=0,timer=null,visible=false,hover=false;
 const title=panel.querySelector('.mpn-title'),stepEl=panel.querySelector('.mpn-step'),list=panel.querySelector('.mpn-points');
 sec.style.setProperty('--ms-dur',DUR+'ms');
 // 노란 선은 단계 머리(점·번호·영문) 끝에서 바로 채워지기 시작하도록, 머리 폭을 단계마다 재서 넘겨줍니다.
 const headW=()=>steps.forEach(s=>s.style.setProperty('--ms-head',Math.ceil(s.querySelector('.ms-head').getBoundingClientRect().width)+'px'));headW();addEventListener('resize',headW,{passive:true});document.fonts&&document.fonts.ready.then(headW);
 function show(i){cur=(i+steps.length)%steps.length;steps.forEach((s,k)=>{s.classList.toggle('is-active',k===cur);s.setAttribute('aria-current',k===cur?'step':'false');s.classList.remove('is-run','is-paused')});void steps[cur].offsetWidth;
  arrow();
  panel.classList.add('is-swap');setTimeout(()=>{stepEl.textContent='STEP '+String(cur+1).padStart(2,'0');title.textContent=steps[cur].querySelector('h3').textContent;list.innerHTML=DATA[cur].map(t=>`<li>${t}</li>`).join('');panel.classList.remove('is-swap')},180)}
 // 상세 박스 위쪽 말풍선 꼬리: 지금 단계 칸의 가운데로 이동
 function arrow(){const pr=panel.getBoundingClientRect(),sr=steps[cur].getBoundingClientRect();panel.style.setProperty('--mpn-arrow',Math.round(sr.left+sr.width/2-pr.left)+'px')}
 addEventListener('resize',()=>arrow(),{passive:true});
 // 진행선은 남은 시간(remain)을 기억합니다. 마우스를 올리면 그 자리에서 멈추고, 내리면 멈춘 위치부터 이어서 채운 뒤 다음 단계로 넘어갑니다.
 let remain=DUR,t0=0;
 function pause(){if(timer){clearTimeout(timer);timer=null;remain=Math.max(0,remain-(performance.now()-t0))}steps[cur].classList.add('is-paused')}
 function stop(){clearTimeout(timer);timer=null;remain=DUR;steps.forEach(s=>s.classList.remove('is-run','is-paused'))}
 function start(){if(timer||reduced.matches||!visible||hover||document.hidden)return;const e=steps[cur];if(!e.classList.contains('is-run')){void e.offsetWidth;e.classList.add('is-run')}e.classList.remove('is-paused');t0=performance.now();timer=setTimeout(()=>{timer=null;remain=DUR;show(cur+1);start()},remain)}
  steps.forEach((s,k)=>{s.addEventListener('mouseenter',()=>{hover=true;pause();if(k!==cur){show(k);remain=DUR;steps[k].classList.add('is-run','is-paused')}});s.addEventListener('mouseleave',()=>{hover=false;start()})});
 new IntersectionObserver(es=>{const was=visible;visible=es[0].isIntersecting;if(visible&&!was){stop();show(0);start()}else if(!visible)stop()},{threshold:.15}).observe(sec);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();else start()});reduced.addEventListener('change',()=>{if(reduced.matches)stop();else start()});
 sec.classList.add('is-cycle');show(0);
}
