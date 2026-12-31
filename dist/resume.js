import {profileAt,seoulCalendar} from './profile-dates.js';
// 총경력·재직 기간은 본문과 같은 방식으로 오늘 날짜 기준 계산
const career=profileAt().careerText;document.querySelectorAll('[data-live-career]').forEach(e=>e.textContent=career);
document.querySelectorAll('[data-live-since]').forEach(e=>{const [y,m]=e.dataset.liveSince.split('.').map(Number),c=seoulCalendar(),n=(c.year-y)*12+c.month-m+1;if(n>0)e.textContent=[n>=12?Math.floor(n/12)+'년':'',n%12?n%12+'개월':''].filter(Boolean).join(' ')});
const kakao=/KAKAOTALK/i.test(navigator.userAgent),phone=matchMedia('(max-device-width:760px)').matches;
const ready=()=>Promise.all([document.fonts.ready,...[...document.images].map(i=>i.decode().catch(()=>{}))]);
// 카카오톡 안에서는 인쇄가 되지 않아 휴대폰의 기본 브라우저로 넘김
const run=async()=>{if(kakao){location.href='kakaotalk://web/openExternal?url='+encodeURIComponent(location.href.split('#')[0]);return}await ready();window.print()};
document.querySelector('.print').addEventListener('click',run);
// PC에서 이력서 인쇄 버튼으로 들어오면 인쇄 창을 바로 엶
if(location.hash==='#print'&&!phone&&!kakao){history.replaceState(null,'',location.pathname);addEventListener('load',run)}
