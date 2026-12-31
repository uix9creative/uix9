// 공유용 페이지의 다운로드 파일 summary/public/profile.pdf를 summary/public/resume.html(build_share_site.py가 만든 인쇄용 이력서)에서 만듭니다. 총경력은 만든 날 기준이므로 달이 바뀌면 다시 실행합니다.
// 사용: python3 scripts/build_share_site.py 뒤에 node scripts/build_share_pdf.js  (서버를 따로 켤 필요 없음)
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),http=require('http');
const root=path.join(__dirname,'../summary/public'),types={'.html':'text/html','.css':'text/css','.js':'text/javascript','.webp':'image/webp','.svg':'image/svg+xml','.woff2':'font/woff2'};
const srv=http.createServer((q,r)=>{const f=path.join(root,decodeURIComponent(q.url.split('?')[0]));if(!f.startsWith(root)||!fs.existsSync(f)||!fs.statSync(f).isFile()){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':types[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)});
srv.listen(0,async()=>{let b;try{b=await chromium.launch();const p=await(await b.newContext({timezoneId:'Asia/Seoul'})).newPage();
await p.goto(`http://localhost:${srv.address().port}/resume.html`,{waitUntil:'networkidle'});await p.evaluate(()=>document.fonts.ready);
const pdf=await p.pdf({preferCSSPageSize:true,printBackground:true}),n=(pdf.toString('latin1').match(/\/Type\s*\/Page\b(?!s)/g)||[]).length;
if(n>4)throw new Error(`공유용 이력서가 ${n}쪽입니다(기준 4쪽 이내)`);
fs.writeFileSync(path.join(root,'profile.pdf'),pdf);console.log('profile.pdf',n+'쪽',Math.round(pdf.length/1024)+'KB')}catch(e){console.error(e.message);process.exitCode=1}finally{b&&await b.close();srv.close()}});
