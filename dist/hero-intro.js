// 첫 진입 연출(같은 창에서 처음 한 번만): 배경 → 제목 글자가 한 줄씩 흐림에서 선명하게 떠오름 → AX리더 점 → 사진 → 역할·인적 사항.
// <head>의 짧은 스크립트가 처음 방문일 때만 html에 hero-intro 클래스를 붙여 첫 화면을 숨겨 두며, 스크립트가 실패해도 CSS가 5초 뒤 모두 보이게 합니다.
const root=document.documentElement;
const h1=document.querySelector('.hero-revised .hero-statement');
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const add=c=>root.classList.add(c);
function finish(){root.classList.remove('hero-intro','intro-bg','intro-text','intro-portrait','intro-role','intro-facts')}
// 제목 글자를 한 글자씩 감쌉니다(공백은 그대로). 화면 낭독기는 aria-label의 원문을 읽습니다.
function split(){
 h1.setAttribute('aria-label',[...h1.children].filter(e=>e.tagName==='SPAN').map(e=>e.textContent.trim()).join(' '));
 [...h1.children].filter(e=>e.tagName==='SPAN').forEach((line,li)=>{let i=0;
  const walker=document.createTreeWalker(line,NodeFilter.SHOW_TEXT),nodes=[];let n;while((n=walker.nextNode()))nodes.push(n);
  nodes.forEach(node=>{const frag=document.createDocumentFragment();for(const ch of node.textContent){if(/\s/.test(ch)){frag.append(ch);continue}const s=document.createElement('span');s.className='hc';s.setAttribute('aria-hidden','true');s.style.setProperty('--d',`${li*260+i*45}ms`);s.textContent=ch;frag.append(s);i++}node.replaceWith(frag)});
  const dot=line.querySelector('.ax-dot');if(dot)dot.style.setProperty('--d',`${li*260+i*45+380}ms`)});
}
async function run(){
 try{sessionStorage.setItem('heroIntroSeen','1')}catch{}
 add('intro-bg');
 try{await Promise.race([document.fonts?.ready,sleep(500)])}catch{}
 split();void h1.offsetWidth;await sleep(120);
 add('intro-text');
 await sleep(1250);add('intro-portrait');
 await sleep(850);add('intro-role');await sleep(250);add('intro-facts');
 await sleep(1300);finish();
}
if(root.classList.contains('hero-intro')){if(reduced||!h1)finish();else run().catch(()=>{add('intro-text');finish()})}
