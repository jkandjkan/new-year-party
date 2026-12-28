// 다른 거래 화면 사진 두 장을 넣고 틀린 곳을 직접 찍기
const {make}=require('./build'),{chromium}=require('playwright'),a=require('assert'),fs=require('fs');
(async()=>{fs.writeFileSync('/tmp/h8.html',make(['ws://127.0.0.1:1/x']).host);const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
const p=await b.newPage({viewport:{width:1600,height:900}});p.setDefaultTimeout(8000);const errs=[];p.on('pageerror',e=>errs.push(e.message));await p.goto('file:///tmp/h8.html');await p.fill('#pin','0108');await p.click('.go');await p.click('[data-a=g]');
await p.setInputFiles('[data-file=imgB]','y_songR.png');await p.waitForSelector('.pick img');
for(let i=1;i<=5;i++){await p.locator('.pick').click({position:{x:60*i,y:40*i}});await p.waitForFunction(i=>document.querySelectorAll('.pick .mk').length===i,i)}
await p.screenshot({path:'y_pick.png'});await p.click('[data-d=gsave]');await p.waitForSelector('text=설정을 저장');await p.reload();await p.fill('#pin','0108');await p.click('.go');await p.waitForTimeout(800);
const h=await p.evaluate(()=>{const g={spots:g1cfg_().rounds.find(r=>r.type==='diff').spots,found:{}};return diffPanels(g)});a.equal((h.match(/class="mk/g)||[]).length,5);a((h.match(/src="blob:/g)||[]).length===1);
a.deepEqual(errs,[]);console.log('img ok');process.exit()})().catch(e=>{console.error(e);process.exit(1)});
