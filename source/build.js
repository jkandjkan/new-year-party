const fs=require('fs'),r=f=>fs.readFileSync(__dirname+'/'+f,'utf8');
const page=(js,extra)=>`<!DOCTYPE html>
<html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><meta name="referrer" content="strict-origin-when-cross-origin"><title>기획실 신년회</title>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Black+Han+Sans&family=Noto+Sans+KR:wght@400;700;900&display=swap">
<style>${r('style.css')}</style></head><body>
<div id="app"></div><div id="net" class="net" role="status" hidden></div><dialog id="dlg"></dialog>
${extra}<script>
${js}
</script></body></html>
`;
const img=(n,f)=>'const IMG_'+n+" = 'data:image/webp;base64,"+fs.readFileSync(__dirname+'/'+f).toString('base64')+"';\n";
exports.make=(brokers)=>{const relay=brokers?r('relay.js').replace(/const BROKERS = .*;/,()=>'const BROKERS = '+JSON.stringify(brokers)+';'):r('relay.js');
return{phone:page([r('common.js'),relay,r('phone.js'),r('phone-g1.js'),r('phone-main.js')].join('\n'),''),
host:page([img('B','Z.webp'),r('questions.js').replace('__PIN__','0108'),r('core.js'),r('g1-core.js'),r('common.js'),relay,r('race.js'),r('host-g1.js'),r('host.js'),r('host-main.js')].join('\n'),'<script>'+r('qr.min.js').trim()+'</script>\n')}};
if(require.main===module){const o=exports.make();fs.mkdirSync(__dirname+'/out',{recursive:true});fs.writeFileSync(__dirname+'/out/휴대폰화면.html',o.phone);fs.writeFileSync(__dirname+'/out/진행자화면.html',o.host);
const ans=['회원기획팀','ATOM','최유리','63,729','0.04%','Limit Order','0108','어젯밤 이야기','느낌이 좋다'].filter(x=>o.phone.includes(x));if(ans.length)throw 'answers in phone page: '+ans;console.log('built',o.phone.length,o.host.length)}
