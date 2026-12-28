/* 진행자 화면이 곧 서버입니다. 문제와 정답은 이 컴퓨터 밖으로 미리 나가지 않습니다. */
let R = null, live = 0, opened = false;
const doneIds = new Map(), tab = rnd(6);
function roomKey() {
  let k = store.get('narak2_key');
  if (!k) { k = b64(crypto.getRandomValues(new Uint8Array(16))); store.set('narak2_key', k); }
  return k;
}
let castT;
function changed_(v) { poke(); clearTimeout(castT); castT = setTimeout(() => { if (R) R.send('b', { v: v }); }, 60); }
function drawLink() {
  const e = document.getElementById('lk'); if (!e) return;
  e.className = 'lk' + (live ? '' : ' off');
  e.textContent = live ? '휴대폰 연결 가능' : '연결 안 됨: 인터넷을 확인해 주세요';
}
async function openRoom() {
  if (opened) return; opened = true; pauseAfterReload_(); loadFiles();
  store.set('narak2_tab', tab);
  addEventListener('storage', e => { if (e.key === 'narak2_tab' && e.newValue && e.newValue !== tab) { closed = true; stopLoop(); closeRace(); stopSong(); ytClose(); dlg.close(); app.innerHTML = '<div class="host" style="grid-template-rows:1fr"><div class="hold"><div class="big">다른 창에서 열렸습니다</div><p>진행자 화면은 한 창에서만 열어 주세요.</p></div></div>'; } });
  let closed = false;
  setInterval(() => { if (!closed) { tick_(); clockTick(); } }, 200);
  R = await room(roomKey(), ['q'], (sub, m) => {
    if (closed || !m || !m.req || !m.id) return;
    const once = m.id + ':' + m.n; if (doneIds.has(once)) return;
    doneIds.set(once, 1); if (doneIds.size > 3000) doneIds.delete(doneIds.keys().next().value);
    if (['poll', 'join', 'submit', 'g1'].indexOf(m.req.op) < 0) return;
    R.send('r/' + m.c, { id: m.id, res: api(m.req) });
  }, n => { live = n; drawLink(); });
}
if (!window.crypto || !crypto.subtle) app.innerHTML = '<div class="phone"><main><div class="mid"><h2>크롬이나 엣지로 열어 주세요</h2><p>파일을 마우스 오른쪽 버튼으로 눌러 [연결 프로그램]에서 고를 수 있습니다.</p></div></main></div>';
else login();
