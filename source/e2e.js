const B=require('./broker'),{make}=require('./build'),{chromium}=require('playwright'),a=require('assert'),http=require('http'),fs=require('fs');
(async()=>{const t0=Date.now();
const b1=await B.start(9301),b2=await B.start(9302);const o=make(['ws://127.0.0.1:9301/mqtt','ws://127.0.0.1:9302/mqtt','ws://127.0.0.1:9399/mqtt']);
fs.writeFileSync('/tmp/h3.html',o.host);http.createServer((q,s)=>{s.setHeader('content-type','text/html;charset=utf-8');s.end(o.phone)}).listen(9310);
const b=await chromium.launch({timeout:15000,executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});const errs=[];
const pg=async(w,h,url,ctx)=>{const c=ctx||await b.newContext({viewport:{width:w,height:h}});c.setDefaultTimeout(9000);if(!ctx)await c.route(/fonts\.g/,r=>r.abort());const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));await p.goto(url);return p};
const host=await pg(1600,900,'file:///tmp/h3.html');const login=async p=>{await p.fill('#pin','0108');await p.click('.go')};
await host.fill('#pin','1');await host.click('.go');await host.waitForSelector('text=맞지 않습니다');await login(host);await host.waitForSelector('.noqr');
await host.click('[data-a=u]');await host.fill('#ju','https://narak-quiz.example.workers.dev/');await host.click('text=저장하기');await host.waitForSelector('.qr svg');await host.waitForSelector('text=휴대폰 연결 가능');await host.waitForTimeout(3600);
await host.screenshot({path:'h1.png'});const key=await host.evaluate(()=>roomKey());
const url='http://localhost:9310/#'+key;
const none=await pg(390,780,'http://localhost:9310/');await none.waitForSelector('text=앞 화면의 QR');
const names=['기획의 신','떡상가즈아','존버는 승리한다','나락방지위원회','용감한 상품팀','야근요정'];
const ph=await Promise.all(names.map(async n=>{const p=await pg(390,780,url);await p.fill('#nm',n);await p.click('.go');await p.waitForSelector('text=접속 완료!');return p}));
await host.waitForSelector('text=현재 6팀 접속');
// remote cannot use host ops
a.equal(await ph[0].evaluate(()=>Promise.race([call({op:'host',pin:'0108',act:'questions'}).then(()=>'leak',()=>'no'),new Promise(r=>setTimeout(()=>r('no'),1500))])),'no');
const next=()=>host.click('footer .go');await next();await host.waitForSelector('.names');await next();await host.waitForSelector('.hub');await host.screenshot({path:'hub.png'});await host.click('[data-a=start]');await host.waitForSelector('.card');
const Q=await host.evaluate(()=>DEFAULT_QUESTIONS);const good=q=>q.answer.replace(/\/[^,]*/g,'');
const answer=async(p,q,v)=>{await p.waitForSelector(q.options?'.opt':'#an');if(q.options)await p.click('.opt:has-text("'+v+'")');else await p.fill('#an',v);await p.click('#act .go');await p.click('text=네, 제출합니다');};
await ph[3].waitForSelector('#an');await ph[3].fill('#an','회원');
await Promise.all([0,1,2].map(i=>answer(ph[i],Q[0],'모름팀')));await host.waitForSelector('text=제출 3 / 6');
await ph[3].waitForTimeout(4300);a.equal(await ph[3].inputValue('#an'),'회원');
await ph[1].reload();await ph[1].waitForSelector('text=제출 완료');
await host.reload();await login(host);await host.waitForSelector('text=제출 3 / 6');await host.click('text=타이머 계속');await host.click('[data-a=p10]');await host.screenshot({path:'q.png'});await ph[3].screenshot({path:'pq.png'});
await Promise.all([3,4,5].map(i=>answer(ph[i],Q[0],'회원팀')));await host.waitForSelector('text=전원 나락');await next();
await Promise.all(ph.map(p=>p.waitForSelector('text=다시 도전')));
for(let q=0;q<Q.length;q++){
 if(q==1){await host.waitForSelector('.tm');for(let i=0;i<5;i++)await host.click('[data-a=m10]');await ph[0].waitForSelector('.opt');await ph[0].click('.opt:has-text("'+good(Q[q])+'")');await host.waitForSelector('.rev',{timeout:15000});await host.waitForTimeout(1500);await host.screenshot({path:'to.png'});a.equal(await host.locator('.list li b.o').count(),1);await next();continue}
 if(q==2){b1.stop();console.log('broker 1 killed')}
 await host.waitForSelector('.card');
 await Promise.all(ph.map((p,i)=>answer(p,Q[q],i==0||(q+i)%3?good(Q[q]):Q[q].options?Q[q].options.find(o=>o!==Q[q].answer):'새이')));
 await host.waitForSelector('.rev');if(q==3){await host.waitForTimeout(1500);await host.screenshot({path:'r3.png'})}
 await next();}
await host.waitForSelector('.fin h2');await ph[0].waitForSelector('text=최종');await host.screenshot({path:'fin.png'});
// nothing readable on the wire
for(const p of [...b1.log,...b2.log])a(!/"phase"|"qi"|"req"|"name"/.test(p.payload.toString('utf8')));console.log('msgs',b1.log.length,b2.log.length,'max bytes',Math.max(...b2.log.map(p=>p.payload.length)));
// second host window takes over
const h2=await pg(0,0,'file:///tmp/h3.html',host.context());await login(h2);await host.waitForSelector('text=다른 창에서');await h2.waitForSelector('.fin');
// all relays down, then back
b2.stop();await h2.waitForSelector('text=연결 안 됨');const b3=await B.start(9302);await h2.waitForSelector('text=휴대폰 연결 가능');
await h2.click('text=팀 관리');await h2.click('text=게임 처음부터');await h2.click('text=한 번 더');await ph[0].waitForSelector('#nm');
console.log('errs',errs,(Date.now()-t0)/1000);process.exit()
})().catch(e=>{console.error(e);process.exit(1)});
