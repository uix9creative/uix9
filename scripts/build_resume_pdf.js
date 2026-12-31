// 이력서 다운로드 파일 dist/resume.pdf를 resume.html에서 만듭니다. 총경력은 만든 날 기준이므로 달이 바뀌면 다시 실행합니다.
// 사용: python3 -m http.server 4173 --directory dist 실행 후 node scripts/build_resume_pdf.js
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');
const dist=path.join(__dirname,'../dist');
(async()=>{const b=await chromium.launch(),p=await (await b.newContext({timezoneId:'Asia/Seoul'})).newPage();
await p.goto('http://localhost:4173/resume.html',{waitUntil:'networkidle'});await p.evaluate(()=>document.fonts.ready);
const pdf=await p.pdf({preferCSSPageSize:true,printBackground:true});await b.close();
const pages=(pdf.toString('latin1').match(/\/Type\s*\/Page\b(?!s)/g)||[]).length;
if(pages>4)throw new Error(`이력서가 ${pages}쪽입니다(기준 4쪽 이내)`);
fs.writeFileSync(path.join(dist,'resume.pdf'),pdf);
// check_static.py가 원본(resume.html·resume.css)이 바뀌었는데 PDF를 다시 만들지 않은 경우를 찾는 기준값
const src=['resume.html','resume.css'].map(f=>fs.readFileSync(path.join(dist,f),'utf8').replace(/\?v=\d+/g,'')).join('');
fs.writeFileSync(path.join(__dirname,'resume_pdf.sha256'),require('crypto').createHash('sha256').update(src).digest('hex')+'\n');
console.log('resume.pdf',pages+'쪽',Math.round(pdf.length/1024)+'KB')})().catch(e=>{console.error(e.message);process.exit(1)});
