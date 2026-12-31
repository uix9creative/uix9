// 전체 프로젝트 상세 내용(웹·모바일 공용). 키는 index.html 전체 프로젝트 행의 data-d 값입니다.
// 이름·클라이언트·구분·역할은 목록에서 읽고, 여기에는 기간·설명·성과·이미지만 둡니다. 이미지는 [파일, 가로, 세로, 설명]이며 assets/p/에 있습니다.
export const DETAILS={
 thehealth:{period:'2023.09 – 2025.07',desc:'AI 헬스케어 모바일앱 더헬스의 기획·디자인을 총괄했습니다. 호흡만으로 분석하는 AI 수면 관리, 모션인식 운동 코칭, 음식 사진 식사 기록 기능을 고도화하고 앱 운영까지 맡았습니다.',
  result:['출시 2년 회원 수 100만명 돌파','스마트앱어워드 2025 헬스케어 분야 최우수상','브랜딩·UX 고도화안 보고로 추가 투자 3억원 승인'],
  img:[['thehealth-1.webp',1440,810,'더헬스 앱 홈 화면과 워치 화면'],['thehealth-2.webp',1300,731,'더헬스 건강등급·홈·수면 분석 화면'],['thehealth-3.webp',1320,660,'건강활동과 보상이 순환하는 더헬스 서비스 구조도']]},
 mpop:{period:'2025.08 – 2026.01',desc:'삼성증권 모바일주식거래시스템 mPOP의 UX/UI 개선 프로젝트를 총괄했습니다. 해외주식·발행어음 신규 화면을 설계하고 연금·이체·뉴스 화면을 개편했으며, 프로토타입 검증과 디자인·개발 검수를 진행했습니다.',
  result:['주요 UX 개선 화면 360여개 (신규 화면 50여개)','공통 UI 스타일 가이드 제작'],
  img:[['mpop-1.webp',1120,630,'mPOP 연금·국내·상품/연금 화면'],['mpop-2.webp',1360,585,'mPOP 완료 화면 공통 UI 스타일 가이드']]},
 welstory:{period:'2020.10 – 2021.09',desc:'삼성 임직원이 쓰는 식사·건강관리 앱 Welstory+의 구축과 운영을 총괄했습니다. 신규 통합회원 체계, AI 식사추천, 모바일 주문·예약(스마트오더) 기능을 개발하고 외부 헬스케어·커머스 서비스를 연계했습니다.',
  result:['AI 기능 확장안 임원 보고로 추가 투자 6억원 승인','80 M/M 규모 구축 프로젝트 총괄 (투입 인원 16명)','구축 이후 운영 조직 5명 리딩'],
  img:[['welstory-1.webp',1600,900,'Welstory+ 식단·건강 기록 화면']]}
};
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
// 상세 본문: 기간·구분·역할 → 프로젝트 설명 → 주요 성과 → 이미지
export const detailBody=(id,{tag,role})=>{const d=DETAILS[id],box=el('div','pd'),dl=el('dl','pd-facts');
 [['프로젝트 기간',d.period],['프로젝트 구분',tag],['담당 역할',role]].forEach(([k,v])=>{if(!v)return;const r=el('div');r.append(el('dt','',k),el('dd','',v));dl.append(r)});
 const tw=el('div','pd-text'),a=el('div'),b=el('div'),u=el('ul');a.append(el('h3','','프로젝트 설명'),el('p','',d.desc));tw.append(a);
 if(d.result&&d.result.length){d.result.forEach(x=>u.append(el('li','',x)));b.append(el('h3','','주요 성과'),u);tw.append(b)}
 box.append(dl,tw);
 if(d.img&&d.img.length){const g=el('div','pd-img');d.img.forEach(([f,w,h,alt])=>{const i=el('img');i.width=w;i.height=h;i.alt=alt;i.decoding='async';i.src='assets/p/'+f;g.append(i)});box.append(g)}
 return box};
