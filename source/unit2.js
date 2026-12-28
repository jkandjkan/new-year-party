module.exports=(ctx,a)=>{
let clock=1e12;ctx.now_=()=>clock;const P='0108',view=()=>ctx.api({op:'host',pin:P,act:'poll',v:-1}),h=(act,x={})=>{const r=ctx.api({op:'host',pin:P,act,at:view().at,...x});if(r.error)throw Error(act+': '+r.error);return r};
const bad=(act,x={})=>ctx.api({op:'host',pin:P,act,at:view().at,...x}).error;
h('reset');const T=[...'abcdef'].map(c=>'team-token-'+c),pv=i=>ctx.api({op:'poll',tok:T[i],v:-1});
T.forEach((t,i)=>ctx.api({op:'join',tok:t,name:'팀'+i}));h('teams');h('hub');
const ids=view().teams.map(t=>t.id),g=(i,kind,val)=>{const v=pv(i);return ctx.api({op:'g1',tok:T[i],pid:v.g1.pid,k:v.g1.k,kind,val})};
const st=()=>view().g1.st,win=()=>[...view().g1.win].map(id=>ids.indexOf(id)).join();
h('g1start');a.equal(view().g1.type,undefined);a(!JSON.stringify(pv(0)).includes('종가'));
for(let i=0;i<6;i++)g(i,'ready',1);a(view().teams.every(t=>t.ready));h('g1reveal');
a(bad('g1play'));const cfg=JSON.parse(JSON.stringify(ctx.g1cfg_()));cfg.rounds[0].items[0].answer='270,500';cfg.rounds[0].items[1].answer='70,000';h('g1save',{cfg});h('g1play');
a(!JSON.stringify(pv(0)).includes('270'));a(g(0,'price',['x','1']).error);
[[285000,70000],['270,500','70,100'],[100,100],[270000,60000],[271000,75000],[300000,70000]].forEach((v,i)=>g(i,'price',v));a.equal(st(),'result');a.equal(win(),'1');a.equal(view().teams[1].pts,10);
h('g1toggle',{id:ids[2]});a.equal(view().teams[2].pts,10);h('g1toggle',{id:ids[2]});
h('g1next');h('g1reveal');h('g1play');h('g1marble',{order:[ids[3],ids[0]]});a.equal(win(),'3');
h('g1next');h('g1reveal');h('g1play');const R=ctx.g1rounds_();
for(let k=0;k<5;k++){clock+=2000;const it=R[2].items[k];a(!JSON.stringify(pv(0)).includes('answer'));g(1,'pick',it[1]);clock+=1000;[0,2].forEach(i=>g(i,'pick',it[1]));[3,4].forEach(i=>g(i,'pick',it[2]));if(k%2)g(5,'pick',it[2]);else{clock+=16000;ctx.tick_();a.equal(view().g1.sub,'open');clock+=3000;ctx.tick_()}a.equal(view().g1.sub,'shown');h('g1item')}
a.equal(st(),'result');a.equal(win(),'1');
h('g1next');h('g1reveal');h('g1play');
for(let k=0;k<5;k++){a(!JSON.stringify(pv(0)).includes(R[3].items[k].title.split('/')[0]));const m=g(0,'song','아무거나');a.equal(m.me.g.miss,'아무거나');a.equal(view().g1.year,undefined);a.deepEqual(Object.keys(pv(0).g1).filter(q=>/clue|cho|hint|singer|link|song/.test(q)),[]);g(k<3?4:2,'song',' '+R[3].items[k].title.split('/').pop().toUpperCase());a.equal(view().g1.sub,'shown');h('g1item')}
a.equal(win(),'4');h('g1next');h('g1reveal');h('g1play');
a(bad('g1found',{n:1}));g(5,'buzz');g(0,'buzz');a.equal(pv(0).me.g.buzz,1);h('g1wrong');a.equal(pv(0).me.g.buzz,0);h('g1found',{n:'1'});g(5,'buzz');h('g1found',{n:'1'});h('g1found',{n:'2'});g(5,'buzz');h('g1found',{n:'3'});h('g1close');a.equal(win(),'5');
h('g1next');h('g1reveal');h('g1play');[16000,17300,16800,25000,17200,null].forEach((v,i)=>v&&g(i,'stop',v));a.equal(st(),'play');h('g1close');a.equal(win(),'2,4');
h('g1next');a.equal(st(),'final');a.deepEqual([...view().teams].map(t=>t.pts),[0,20,10,10,20,10]);h('adj',{id:ids[0],d:5});a.equal(view().teams[0].pts,5);
h('hub');h('setTimes',{secs:[60,30,90]});h('start');let v=view();a.equal(v.t.left,60000);clock+=59000;ctx.tick_();a.equal(view().phase,'question');h('more',{d:10});clock+=5000;ctx.tick_();a.equal(view().phase,'question');
h('pause');clock+=99999;ctx.tick_();a.equal(view().phase,'question');h('pause');a.equal(view().t.left,6000);
ctx.api({op:'submit',tok:T[0],qi:0,attempt:1,ans:ctx.questions_()[0].answer});clock+=7600;ctx.tick_();v=view();a.equal(v.phase,'reveal');a.equal(v.teams[1].ok,false);a.equal(v.t,undefined);
h('next');a.equal(view().t.left,30000);clock+=32000;ctx.tick_();a.equal(view().phase,'nobody');h('retry');a.equal(view().t.left,30000);h('home');a.equal(view().phase,'hub');a.equal(view().teams[1].pts,20);
a(!bad('saveQuestions',{questions:JSON.parse(JSON.stringify(ctx.questions_()))}));a.equal(ctx.questions_()[2].sec,90);const y=s=>{const r=ctx.ytParse_(s);return r?r.id+r.start:null},I='dQw4w9WgXcQ';
a.equal(y('https://www.youtube.com/watch?v='+I+'&list=x&t=1m30s'),I+90);a.equal(y('https://youtu.be/'+I+'?si=ab&t=30'),I+30);a.equal(y('https://m.youtube.com/shorts/'+I),I+0);a.equal(y('https://music.youtube.com/watch?v='+I),I+0);a.equal(y('https://evil.com/watch?v='+I),null);a.equal(y('https://www.youtube.com/results?search_query=a'),null);a.equal(y('javascript:alert(1)'),null);
const c2=JSON.parse(JSON.stringify(ctx.g1cfg_())),m0=c2.rounds[3].items[0];m0.link='nope';a(bad('g1save',{cfg:c2}));m0.link='https://youtu.be/'+I;m0.title='새 노래/New';c2.rounds[3].items.push({id:'s1',title:'',singer:'',link:''});a(!bad('g1save',{cfg:c2}));a.equal(ctx.g1cfg_().rounds[3].items[0].link,'https://youtu.be/'+I);a.equal(ctx.g1cfg_().rounds[3].items.length,5);
// 예전 설정 바꾸기
const old={title:'t',pts:10,rounds:[{type:'price',on:true,desc:'엔비디아와 삼성전자의 가장 최근 종가를 적어 주세요.',items:[{label:'엔비디아',unit:'달러',answer:'180'},{label:'삼성전자',unit:'원',answer:'70000'}]},{type:'song',on:true,desc:'',items:[['캔디/Candy','1996','힌트','H.O.T.']],links:{'song:캔디':'https://youtu.be/'+I}}]},nw=JSON.parse(JSON.stringify(ctx.g1old_(old)));
a.deepEqual(nw.rounds[0].items,[{label:'엔비디아',unit:'원',answer:''},{label:'삼성전자',unit:'원',answer:'70000'}]);a(nw.rounds[0].desc.includes('원화로'));a.deepEqual(nw.rounds[1].items,[{id:'캔디',title:'캔디/Candy',singer:'H.O.T.',link:'https://youtu.be/'+I}]);a.deepEqual(JSON.parse(JSON.stringify(ctx.g1old_(nw))),nw);
console.log('game1 + timer unit ok');
};
