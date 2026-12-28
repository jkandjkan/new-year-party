const m=require('./mock'),{ctx}=m,a=require('assert'),Q=ctx.DEFAULT_QUESTIONS;
const c=(i,s)=>ctx.correct_(Q[i],s);
a(c(0,'상품운영팀,회원 기획팀, 상품기획팀 ,거래기획팀'));a(!c(0,'상품운영팀,회원기획팀,상품기획팀'));a(!c(0,'상품운영,회원기획팀,상품기획팀,거래기획팀'));a(!c(0,'상품운영팀,상품운영팀,회원기획팀,상품기획팀'));a(!c(0,'상품운영팀,회원기획팀,상품기획팀,거래기획팀,디자인팀'));
a(c(3,'ETH, sei, 코스모스,Ada，트론, POL'));a(!c(3,'ETH, 이더리움, sei, 코스모스,Ada,트론'));a(!c(3,'이더리음, 세이, 코스모스, 에이다, 트론, 폴리곤'));a(c(3,'eth\nsei\natom\nada\ntrx\npol'));
a(c(5,'twap,최유리 지정가,빠른 체결,자동,시장가,지정가'));
a(Q.length===9);const al={type:'주관식',answer:'가 나/가'};a(ctx.correct_(al,'가'));a(ctx.correct_(al,'가나'));a(!ctx.correct_(al,'다'));
a(c(8,'limit order,marketorder'));a(c(8,'Market Order, Limit Order'));a(!c(8,'Market Order'));a(!c(8,'Market Order, Limt Order'));a(!ctx.correct_({...Q[8],ordered:true},'Market Order, Limit Order'));
Q.forEach(q=>q.options&&a(q.options.includes(q.answer)&&q.options.length===4));
const P='0108',h=(act,x={})=>{const s=ctx.api({op:'host',pin:P,act:'poll',v:-1});return ctx.api({op:'host',pin:P,act,at:[s.phase,s.qi,s.attempt].join(':'),...x})};
const T=n=>'token-token-'+n,sub=(n,ans,v)=>{const s=ctx.api({op:'poll',tok:T(n),v:-1});return ctx.api({op:'submit',tok:T(n),qi:s.qi,attempt:s.attempt,ans})};
a(ctx.api({op:'host',pin:'1',act:'poll'}).badPin);a(h('teams').error);
for(let i=0;i<30;i++)a(!ctx.api({op:'join',tok:T(i),name:'긴이름의팀입니다정말로'+i}).error);
a(ctx.api({op:'join',tok:T(99),name:'긴이름의팀입니다 정말로1'}).error);
h('teams');let s=h('start');a.equal(s.phase,'question');a(!JSON.stringify(s).includes('회원기획팀'));
for(let r=0;r<2;r++){for(let i=0;i<30;i++){s=sub(i,'오'.repeat(150));a(!JSON.stringify(s).includes('회원기획팀'))}a.equal(s.phase,'nobody');s=h('retry');a.equal(s.attempt,2+r)}
sub(0,Q[0].answer);a.equal(ctx.api({op:'submit',tok:T(0),qi:0,attempt:3,ans:'x'}).me.ans,Q[0].answer);
s=h('close');a.equal(s.phase,'reveal');a.equal(s.teams[0].score,0);a(s.teams[0].ok);
s=ctx.api({op:'host',pin:P,act:'next',at:'question:0:1'});a.equal(s.phase,'reveal');// stale double click
for(let q=1;q<9;q++){s=h('next');a.equal(s.qi,q);m.dropCache();for(let i=0;i<30;i++)s=sub(i,i<=9-q?Q[q].answer.replace(/\/[^,]*/g,''):(Q[q].options?Q[q].options.find(o=>o!==Q[q].answer):'x'));a.equal(s.phase,'reveal')}
h('release',{id:1});a.equal(ctx.api({op:'join',tok:T(77),name:'긴이름의팀입니다정말로0'}).me.score,8);
s=h('next');a.equal(s.phase,'final');a.deepEqual([...s.teams.slice(0,4).map(t=>[t.score,t.rank].join())],['8,1','8,1','7,3','6,4']);
a(h('saveQuestions',{questions:Q}).error);h('reset');s=h('poll',{v:-1});a.equal(s.teams.length,0);
a(!h('saveQuestions',{questions:Q}).error);a(h('saveQuestions',{questions:[{type:'객관식',text:'a',options:['1','2'],answer:'3'}]}).error);
console.log('ok, max prop bytes',m.max());
{const id='AKfycb'+'x'.repeat(40),g='https://script.google.com/macros/s/'+id+'/exec',f=ctx.cleanUrl_;
a.equal(f(g),g);a.equal(f(' https://script.google.com/a/macros/corp.com/s/'+id+'/exec\n'),g);a.equal(f('https://script.google.com/macros/u/1/s/'+id+'/exec?x=1'),g);
a.equal(f(g.replace('exec','dev')),'');a.equal(f('https://evil.com/s/'+id+'/exec'),'');
a(h('setUrl',{url:'abc'}).error);a.equal(h('setUrl',{url:g}).joinUrl,g);console.log('url ok')}
