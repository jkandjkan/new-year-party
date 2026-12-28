// 30 phones at once on a file:// host, relay delay realistic
const B=require('./broker'),{make}=require('./build'),{chromium}=require('playwright'),a=require('assert'),http=require('http'),fs=require('fs');
(async()=>{await B.start(9401);const o=make(['ws://127.0.0.1:9401/mqtt']);fs.writeFileSync('/tmp/h4.html',o.host);http.createServer((q,s)=>{s.setHeader('content-type','text/html;charset=utf-8');s.end(o.phone)}).listen(9410);
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});const c=await b.newContext({viewport:{width:1920,height:1080}});c.setDefaultTimeout(9000);await c.route(/fonts\.g/,r=>r.abort());const h=await c.newPage();await h.goto('file:///tmp/h4.html');await h.fill('#pin','0108');await h.click('.go');await h.waitForSelector('text=휴대폰 연결 가능');
const key=await h.evaluate(()=>roomKey());const p=await c.newPage();await p.goto('http://localhost:9410/#'+key);await p.waitForSelector('#nm');
const J=await p.evaluate(()=>Promise.all(Array.from({length:30},(_,i)=>{const t=performance.now();return call({op:'join',tok:'crowd-token-'+i,name:'팀'+i}).then(r=>[r.me&&r.me.name,Math.round(performance.now()-t)])})));
a.equal(new Set(J.map(x=>x[0])).size,30);console.log('30 joins, slowest ms',Math.max(...J.map(x=>x[1])));
await h.click('footer .go');await h.click('footer .go');await h.click('[data-a=start]');await h.waitForSelector('.card');
await p.evaluate(()=>Promise.all(Array.from({length:30},(_,i)=>call({op:'submit',tok:'crowd-token-'+i,qi:0,attempt:1,ans:'상품운영팀,상품기획팀,거래기획팀,회원기획팀'}))));await h.waitForSelector('.rev');a.equal(await h.locator('.list li b.o').count(),30);console.log('crowd ok');process.exit()})().catch(e=>{console.error(e);process.exit(1)});
