// 공유용 요약 페이지의 다운로드 파일 summary/public/profile.pdf를 만듭니다(A4 2쪽, 원본 summary/print/). 총경력은 만든 날 기준이므로 달이 바뀌면 다시 실행합니다.
// 사용: node scripts/build_share_pdf.js  (서버를 따로 켤 필요 없음)
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),http=require('http');
const root=path.join(__dirname,'../summary/public'),print=path.join(__dirname,'../summary/print'),types={'.html':'text/html','.css':'text/css','.js':'text/javascript','.webp':'image/webp','.svg':'image/svg+xml','.woff2':'font/woff2'};
const html=fs.readFileSync(path.join(print,'index.html'),'utf8');
// 공유용에 들어가면 안 되는 정보
for(const x of ['010-','resume.uix9','병역','43명','2,551'])if(html.includes(x)){console.error('공유용 금지 정보 포함: '+x);process.exit(1)}
const srv=http.createServer((q,r)=>{const u=decodeURIComponent(q.url.split('?')[0]).replace(/\/$/,'/index.html'),f=[print,root].map(d=>path.join(d,u)).find(f=>fs.existsSync(f))||'';if(!(f.startsWith(root)||f.startsWith(print))||!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':types[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)});
srv.listen(0,async()=>{let b;try{b=await chromium.launch();const p=await(await b.newContext({timezoneId:'Asia/Seoul',reducedMotion:'reduce'})).newPage();
await p.goto(`http://localhost:${srv.address().port}/`,{waitUntil:'networkidle'});await p.evaluate(()=>document.fonts.ready);
const pdf=await p.pdf({preferCSSPageSize:true,printBackground:true}),n=(pdf.toString('latin1').match(/\/Type\s*\/Page\b(?!s)/g)||[]).length;
if(n!==2)throw new Error(`공유용 PDF가 ${n}쪽입니다(기준 2쪽)`);
fs.writeFileSync(path.join(root,'profile.pdf'),pdf);console.log('profile.pdf',n+'쪽',Math.round(pdf.length/1024)+'KB')}catch(e){console.error(e.message);process.exitCode=1}finally{b&&await b.close();srv.close()}});
