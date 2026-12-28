/* 휴대폰 -> 진행자 화면. 답이 올 때까지 같은 요청을 다시 보냅니다. */
const me_ = rnd(8), wait_ = new Map();
let R = null;
function call(req) {
  return new Promise((yes, no) => {
    const id = rnd(8); let n = 0, t;
    const end = f => v => { clearInterval(t); wait_.delete(id); f(v); };
    const go = () => { if (n++ > 4) end(no)(new Error('timeout')); else if (R) R.send('q', { id: id, n: n, c: me_, req: req }); };
    wait_.set(id, end(yes)); t = setInterval(go, 2200); go();
  });
}
/* 앞 화면이 노래 재생기로 쓸 때: 유튜브 영상 하나만 띄웁니다. */
function playerMode(id, from) {
  const tell = (k, v) => parent.postMessage({ yt: k, v: v }, '*'); let p;
  app.innerHTML = '<div id="ytp"></div>'; document.body.className = 'ytb';
  window.onYouTubeIframeAPIReady = () => {
    p = new YT.Player('ytp', { width: '100%', height: '100%', videoId: id, playerVars: { start: from, playsinline: 1, rel: 0, origin: location.origin },
      events: { onReady: () => tell('ready'), onStateChange: e => tell('state', e.data), onError: e => tell('error', e.data) } });
  };
  addEventListener('message', e => {
    if (e.source !== parent || !e.data || !p || !p.playVideo) return;
    if (e.data.narak === 'play') p.playVideo(); if (e.data.narak === 'pause') p.pauseVideo();
  });
  const s = document.createElement('script'); s.src = 'https://www.youtube.com/iframe_api'; s.onerror = () => tell('error', 'net'); document.head.append(s);
}
async function start() {
  const k = location.hash.slice(1), vid = k.match(/^player-([\w-]{11})-(\d+)$/);
  if (vid && parent !== window) return playerMode(vid[1], Number(vid[2]));
  const stop = t => { app.innerHTML = '<div class="phone"><header><b>기획실 신년회</b><span></span></header><main><div class="mid">' + guy(1, 'calm') + '<h2>' + t + '</h2></div></main></div>'; };
  if (!/^[\w-]{22}$/.test(k)) return stop('앞 화면의 QR 코드를<br>찍어서 접속해 주세요');
  if (!window.crypto || !crypto.subtle) return stop('이 브라우저에서는 열 수 없어요.<br>사파리나 크롬으로 열어 주세요');
  app.innerHTML = '<div class="phone"><main><div class="mid"><p>접속하는 중…</p></div></main></div>';
  R = await room(k, ['r/' + me_, 'b'], (sub, m) => {
    if (sub === 'b') { if (m.v !== P.v) setTimeout(poke, Math.random() * 200); }
    else { const f = wait_.get(m.id); if (f) f(m.res); }
  }, n => { if (n === 1) poke(); });
  phone();
}
addEventListener('hashchange', () => location.reload());
start();
