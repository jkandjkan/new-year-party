// 유튜브 재생(가짜 유튜브 API로), 기본 거래 화면, 크게 보기, 내 사진 넣기
const B=require('./broker'),{make}=require('./build'),{chromium}=require('playwright'),a=require('assert'),http=require('http'),fs=require('fs');
const API=`window.YT={Player:function(el,o){window.__yo=o;const d=document.getElementById(el);d.textContent='VIDEO '+o.videoId+' '+o.playerVars.start+' '+document.referrer.length;d.style.cssText='color:#fff;font-size:20px';this.playVideo=()=>{window.__p=(window.__p||0)+1;o.events.onStateChange({data:1})};this.pauseVideo=()=>o.events.onStateChange({data:2});setTimeout(()=>o.videoId=='BLOCKED0000'?o.events.onError({data:150}):o.events.onReady(),200)}};onYouTubeIframeAPIReady()`;
(async()=>{await B.start(9601);const o=make(['ws://127.0.0.1:9601/mqtt']);fs.writeFileSync('/tmp/h6.html',o.host);http.createServer((q,s)=>{s.setHeader('content-type','text/html;charset=utf-8');s.end(o.phone)}).listen(9610);
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--use-gl=swiftshader']});const errs=[];
const c=await b.newContext({viewport:{width:1600,height:900}});c.setDefaultTimeout(9000);await c.route(/fonts\.g/,r=>r.abort());await c.route('https://www.youtube.com/iframe_api',r=>r.fulfill({contentType:'text/javascript',body:API}));
const pg=async u=>{const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));await p.goto(u);return p};
const H=await pg('file:///tmp/h6.html');await H.fill('#pin','0108');await H.click('.go');await H.waitForSelector('text=휴대폰 연결 가능');
const S=n=>H.screenshot({path:'y_'+n+'.png'}),url='http://localhost:9610/#'+await H.evaluate(()=>roomKey());
const L=n=>H.locator('[data-m=link]').nth(n),T=n=>H.locator('[data-d=ytest]').nth(n).click();
await H.click('[data-a=g]');await H.waitForSelector('[data-m=link]');
await L(0).fill('https://youtu.be/AAAAAAAAAAA?t=42');await T(0);await H.waitForSelector('text=먼저 [QR 주소]');
await H.evaluate(()=>writeBig_('joinUrl',{url:'http://localhost:9610/'}));
await T(0);await H.waitForSelector('text=잘 재생됩니다');const f=H.frames().find(x=>x.url().includes('#player'));a.equal((await f.innerText('#ytp')).slice(0,20),'VIDEO AAAAAAAAAAA 42');await L(0).scrollIntoViewIfNeeded();await S('set');await H.locator('[data-m=title]').nth(0).fill('새로운 곡/New Song');await H.locator('[data-m=singer]').nth(0).fill('아무개');await H.click('[data-d=sadd]');a.equal(await L(5).count(),1);await H.locator('[data-m=title]').nth(5).fill('여섯째');await H.locator('[data-d=sup]').nth(5).click();a.equal(await H.locator('[data-m=title]').nth(4).inputValue(),'여섯째');const dl=H.locator('[data-d=sdel]').nth(4);await dl.click();await dl.click();a.equal(await L(4).count(),1);a.equal(await L(5).count(),0);
await L(1).fill('https://www.youtube.com/watch?v=BLOCKED0000');await T(1);await H.waitForSelector('text=재생할 수 없게 막혀');
await L(1).fill('아무거나');await T(1);await H.waitForSelector('text=유튜브 영상 링크를 넣어');await H.click('[data-d=gsave]');await H.waitForSelector('text=링크가 맞는지');
await L(1).fill('https://www.youtube.com/watch?v=BLOCKED0000');await H.click('[data-d=gsave]');await H.waitForSelector('text=설정을 저장');a.equal(await H.locator('.yt').count(),0);
// 노래 라운드까지 바로 이동
const ph=[];for(const n of ['가팀','나팀']){const x=await b.newContext({viewport:{width:390,height:780}});await x.route(/fonts/,r=>r.abort());const p=await x.newPage();p.on('pageerror',e=>errs.push(e.message));await p.goto(url);await p.fill('#nm',n);await p.click('.go');await p.waitForSelector('text=접속 완료!');ph.push(p)}
const next=()=>H.click('footer .go');await H.waitForSelector('text=현재 2팀');await next();await H.waitForSelector('.names');await next();await H.click('[data-a=g1start]');await H.waitForSelector('.theme');
// 노래와 틀린 곳 찾기 라운드로 바로 이동(테스트에서만)
const jump=async i=>{await H.evaluate(i=>{change_(s=>{g1open_(s,i);return {}})},i);await H.waitForSelector('.theme');await next();await H.waitForSelector('.pop');await next()};
const yf=()=>H.frames().find(x=>x.url().includes('#player'));
await jump(3);await H.waitForSelector('.yt.cover');await H.waitForSelector('text=들을 준비가');a.equal(await H.locator('.yt.on').count(),0);
await H.click('text=음악 듣기');await H.waitForSelector('.yt.on');await S('song');a.equal(await yf().evaluate(()=>window.__p),1);
a(!(await ph[0].content()).includes('AAAAAAAAAAA'));
await ph[0].fill('#so','new song');await ph[0].click('.go');await H.waitForSelector('text=팀이 맞혔습니다');await H.waitForSelector('.yt:not(.cover)');await S('songR');
await next();await H.waitForSelector('text=2번째 노래');await H.waitForSelector('text=재생할 수 없게 막혀');await S('blocked');
await jump(4);await H.waitForSelector('#diff');a.equal(await H.locator('.yt').count(),0);a.equal(await H.locator('.mk').count(),5);await S('diff');
await H.click('footer [data-a=zoom]');const q=await H.locator('#diff .im').boundingBox();await H.mouse.move(q.x+q.width*.95,q.y+q.height*.84);await H.waitForTimeout(400);await S('zoom');await H.click('footer [data-a=zoom]');
await H.evaluate(()=>document.querySelectorAll('.mk').forEach(e=>e.classList.add('f')));await S('marks');await H.click('[data-a=dfull]');await H.waitForSelector('.diff.full');await H.waitForTimeout(400);a(await H.evaluate(()=>!!document.fullscreenElement));await S('full');await ph[1].click('.round');await H.waitForSelector('text=나팀 팀 차례');await H.click('.mk[data-n="3"]');await H.waitForSelector('.diff.full .mk.f[data-n="3"]');await ph[0].click('.round');await H.waitForSelector('text=가팀 팀 차례');await S('fullB');const ib=await H.locator('.full .im').boundingBox();console.log(ib);await H.click('.fc [data-a=dfull]');await H.waitForSelector('footer');a.equal(await H.locator('.diff.full').count(),0);a(!await H.evaluate(()=>!!document.fullscreenElement));await H.click('[data-a=dfull]');await H.keyboard.press('Escape');await H.waitForFunction(()=>!document.querySelector('.diff.full'));
const sk=await H.evaluate(()=>new Promise(y=>{const t=performance.now();openRace([1,2,3,4,5,6].map(i=>({id:i,name:'팀'+i})),3,true,r=>{closeRace();y([r,Math.round(performance.now()-t)])});document.querySelector('.rgo .go').click();setTimeout(()=>document.querySelector('.rskip').click(),500)}));console.log('last-mode skip',JSON.stringify(sk));a.equal(new Set(sk[0]).size,6);
a.deepEqual(errs,[]);console.log('yt ok');process.exit()})().catch(async e=>{console.error(e);process.exit(1)});
