// AX 설계·개발 과정: 01~05 단계를 4.5초마다 차례로 강조하고, 아래 상세 영역에 해당 단계의 적용 사례를 바꿔 보여줍니다(반복).
// 화면에 보일 때만 돌고, 마우스를 올리면 멈춤, 단계를 누르거나 키보드로 선택하면 그 단계부터 다시 돕니다. 동작 줄이기 설정에서는 자동으로 돌지 않습니다.
// 적용 사례 문구는 페이지 안 AIOps 사례 자료(PoC 결과 포함)에 있는 사실만 사용합니다.
const sec=document.querySelector('#method'),steps=[...document.querySelectorAll('#method .method-step')],panel=document.querySelector('#method .method-panel');
if(sec&&steps.length&&panel){
 const DATA=[
  ['현업 인터뷰로 현행 업무와 불편을 파악하고, 자동화 후보와 판단 기준을 정리했습니다.','운영 Task 2,552건과 참고 문서 111개를 분석 대상으로 삼았습니다.'],
  ['업로드·검사 → 분류·정형화 → 데이터 진단 → 매핑·보완 → 전환 진단의 5단계 처리 흐름을 정의했습니다.','문서 근거 → 운영 기준 → 대화·메일 정황 → 유사 업무 통계 순의 근거 우선순위 정책을 세웠습니다.','업무 분류체계를 1,589종에서 178종으로 정규화했습니다(PoC).'],
  ['화면설계서 v0.3을 작성했습니다. IA와 업로드·데이터 진단·AI 보완·Task 분석·전환 과제 추천 화면을 포함합니다.','Figma에서 IA·서비스 플로우·정책·화면 디자인을 직접 수행했습니다.'],
  ['HTML/JS·Electron 데스크톱 앱과 Python 데이터 처리를 구현하고, 분석·생성·검증 모델을 분리해 AI API를 연동했습니다.','그룹핑 평가를 18.5%에서 88.2%로 개선하고, 자동 테스트 2,783건을 통과했습니다(PoC).'],
  ['PoC 1회 처리시간 9분 40초, LLM 사용비용 약 $0.23을 측정했습니다.','상위 10개 과제·자동화율 80%를 가정해 연간 19.4 M/M 절감 가능성을 추정했습니다.']];
 const DUR=4500,reduced=matchMedia('(prefers-reduced-motion: reduce)');let cur=0,timer=null,visible=false,hover=false;
 const title=panel.querySelector('.mpn-title'),stepEl=panel.querySelector('.mpn-step'),list=panel.querySelector('.mpn-points');
 sec.style.setProperty('--ms-dur',DUR+'ms');
 function show(i){cur=(i+steps.length)%steps.length;steps.forEach((s,k)=>{s.classList.toggle('is-active',k===cur);s.setAttribute('aria-current',k===cur?'step':'false');s.classList.remove('is-run')});void steps[cur].offsetWidth;if(timer)steps[cur].classList.add('is-run');
  panel.classList.add('is-swap');setTimeout(()=>{stepEl.textContent='STEP '+String(cur+1).padStart(2,'0');title.textContent=steps[cur].querySelector('h3').textContent;list.innerHTML=DATA[cur].map(t=>`<li>${t}</li>`).join('');panel.classList.remove('is-swap')},180)}
 function stop(){clearInterval(timer);timer=null;steps.forEach(s=>s.classList.remove('is-run'))}
 function start(){stop();if(reduced.matches||!visible||hover)return;timer=setInterval(()=>show(cur+1),DUR);void steps[cur].offsetWidth;steps[cur].classList.add('is-run')}
 steps.forEach((s,k)=>{s.addEventListener('click',()=>{show(k);start()});s.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();show(k);start()}if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();const n=(k+(e.key==='ArrowRight'?1:-1)+steps.length)%steps.length;steps[n].focus();show(n);start()}})});
 sec.addEventListener('mouseenter',()=>{hover=true;stop()});sec.addEventListener('mouseleave',()=>{hover=false;start()});
 new IntersectionObserver(es=>{const was=visible;visible=es[0].isIntersecting;if(visible&&!was){show(0);start()}else if(!visible)stop()},{threshold:.35}).observe(sec);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();else start()});reduced.addEventListener('change',start);
 sec.classList.add('is-cycle');show(0);
}
