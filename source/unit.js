const vm=require('vm'),fs=require('fs'),a=require('assert'),r=f=>fs.readFileSync(__dirname+'/'+f,'utf8');
const ls={},ctx={console,URL,localStorage:{getItem:k=>ls[k]??null,setItem:(k,v)=>{ls[k]=v}},changed_(){}};vm.createContext(ctx);vm.runInContext(r('questions.js').replace('__PIN__','0108')+r('core.js')+r('g1-core.js'),ctx);
let u=fs.readFileSync(__dirname+'/unit0.js','utf8').replace(/^.*\n/,'const Q=ctx.DEFAULT_QUESTIONS;\n').replace(/m\.dropCache\(\);/,'ctx.MEM={};').replace(/console\.log\('ok[^\n]*/,'').replace(/\n\{const id='AKfy[\s\S]*/,'');
u=u.replace(/at:\[s\.phase,s\.qi,s\.attempt\]\.join\(':'\)/,'at:s.at').replace("h('teams');let s=h('start')","h('teams');h('hub');let s=h('start')");
new Function('ctx','a','m',u)(ctx,a,{});
require('./unit2')(ctx,a);
const f=ctx.cleanUrl_;a.equal(f(' https://a-b.x.workers.dev/#zz '),'https://a-b.x.workers.dev/');a.equal(f('http://a.com'),'');a.equal(f('javascript:1'),'');a.equal(f('abc'),'');
console.log('unit ok, Q',Q=ctx.DEFAULT_QUESTIONS.length);
