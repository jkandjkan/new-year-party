/* ================= 휴대폰: 게임 1 ================= */
let gd = { k: '', v: {} }, swT;
function g1Key() { const g = P.g1, m = P.me.g; return [g.pid, g.st, g.k, g.sub, m.ready, !!m.val, m.miss, m.ms != null, m.buzz, m.win].join('~'); }
function g1Send(kind, val, btn) {
  const er = document.getElementById('er') || document.createElement('p');
  return send({ op: 'g1', tok: tok, pid: P.g1.pid, k: P.g1.k, kind: kind, val: val }, er, btn);
}
function drawG1() {
  const g = P.g1, m = P.me.g, k = [g.pid, g.k].join(':'); clearInterval(swT);
  if (gd.k !== k) gd = { k: k, v: {} };
  const mid = (mood, h, t) => '<div class="mid">' + guy(1, mood) + '<h2>' + h + '</h2>' + (t ? '<p>' + t + '</p>' : '') + '</div>';
  const set = (b, c) => { app.innerHTML = shell('g1 ' + (c || ''), b); };
  if (g.st === 'final') return set(mid('happy', '게임 1 최종 ' + m.rank + '위', m.pts + '점을 얻었습니다.'), m.rank === 1 ? 'good' : '');
  if (g.st === 'theme') {
    if (m.ready) return set(mid('happy', '앞에서 기다려 주세요', '모두 나오면 어떤 게임인지 공개합니다.'));
    set('<p>우리 팀에서</p><h2>' + esc(g.theme) + '</h2><p>한 명을 뽑아 주세요. 뽑힌 분이 이 휴대폰을 들고 앞으로 나갑니다.</p><p class="err" id="er"></p><button class="go">앞으로 나왔어요</button>');
    app.querySelector('.go').onclick = e => g1Send('ready', 1, e.target); return;
  }
  if (g.st === 'reveal') return set(mid('happy', esc(g.name), esc(g.desc)));
  if (g.st === 'result') return set(mid(m.win ? 'happy' : 'calm', m.win ? '승리! +' + g.pts + '점' : '이번에는 아쉬워요', '현재 ' + m.pts + '점 · ' + m.rank + '위'), m.win ? 'good' : '');
  if (g.type === 'price') {
    if (m.val) return set(mid('happy', '제출 완료', '다른 팀을 기다리는 중입니다.'));
    set('<h2>예상 종가를 적어 주세요</h2><form id="pf" class="opts">' + g.items.map((it, i) => '<label><b>' + esc(it.label) + ' (' + esc(it.unit) + ')</b><input id="pr' + i + '" inputmode="decimal" autocomplete="off" value="' + esc(gd.v[i] || '') + '"></label>').join('') + '<p class="hint">제출하면 수정할 수 없습니다.</p><p class="err" id="er"></p><button class="go">제출하기</button></form>');
    const I = Array.from(app.querySelectorAll('input')); I.forEach((e, i) => { e.oninput = () => { gd.v[i] = e.value; }; });
    document.getElementById('pf').onsubmit = e => { e.preventDefault(); g1Send('price', I.map(x => x.value), app.querySelector('.go')); };
  } else if (g.type === 'quiz') {
    if (g.sub === 'shown') return set(mid(m.ok ? 'happy' : 'shock', m.ok ? '정답!' : m.val ? '땡!' : '시간 초과', '‘' + esc(g.word) + '’: ' + esc(g.answer)), m.ok ? 'good' : '');
    if (m.val) return set(mid('calm', '선택 완료', esc(m.val)));
    set('<div class="tm" id="tm"></div><h2>‘' + esc(g.word) + '’의 뜻은?</h2><p class="hint">누르면 바로 제출됩니다.</p><div class="opts">' + g.options.map((o, i) => '<button class="opt" data-i="' + i + '"><i>' + NUM[i] + '</i><span>' + esc(o) + '</span></button>').join('') + '</div><p class="err" id="er"></p>');
    app.querySelectorAll('.opt').forEach(b => { b.onclick = () => { if (!busy) { b.classList.add('sel'); g1Send('pick', g.options[b.dataset.i], b); } }; });
  } else if (g.type === 'song') {
    if (g.sub === 'shown') return set(mid(m.ok ? 'happy' : 'calm', m.ok ? '우리 팀 정답!' : '정답 공개', (g.singer ? esc(g.singer) + ' - ' : '') + esc(g.answer)), m.ok ? 'good' : '');
    set('<h2>노래 제목은?</h2><p>앞 화면에서 나오는 노래를 듣고 적어 주세요.</p><form id="sf" class="opts"><input id="so" maxlength="60" autocomplete="off" autocorrect="off" aria-label="노래 제목" value="' + esc(gd.v.t || '') + '"><p class="err" id="er"></p><button class="go">정답!</button></form>');
    const so = document.getElementById('so'); so.oninput = () => { gd.v.t = so.value; }; if (m.miss) document.getElementById('er').textContent = '땡! ‘' + m.miss + '’ 아니에요. 다시 적어 주세요.';
    document.getElementById('sf').onsubmit = e => { e.preventDefault(); if (!so.value.trim()) return; const v = so.value; gd.v.t = ''; g1Send('song', v, app.querySelector('.go')); };
  } else if (g.type === 'diff') {
    const b = m.buzz; if (b >= 0) return set(mid('happy', b === 0 ? '우리 팀 차례!' : b + '팀 뒤에 말할 수 있어요', b === 0 ? '앞 화면에서 틀린 곳을 가리켜 주세요.' : '조금만 기다려 주세요.'), b === 0 ? 'good' : '');
    set('<div class="mid"><p>틀린 곳을 찾으면 누르세요</p><button class="round">찾았다!</button><p class="err" id="er"></p></div>');
    app.querySelector('.round').onclick = e => g1Send('buzz', 1, e.target);
  } else if (g.type === 'marble') set(mid('happy', '우리 팀 구슬을 응원해 주세요!', '앞 화면을 봐 주세요.'));
  else if (g.type === 'stop') {
    if (m.ms != null) return set(mid('calm', '멈췄습니다', '기록은 앞 화면에서 공개합니다.'));
    const key = 'narak_sw' + g.pid; let t0 = Number(store.get(key)); if (!t0) { t0 = Date.now() + 3000; store.set(key, t0); }
    let done = Number(store.get(key + 'e')) || 0;
    set('<div class="mid"><p>' + g.sec + '초라고 생각될 때 누르세요</p><div class="clock" id="sw"></div><button class="round" disabled>멈춤</button><p class="err" id="er"></p></div>');
    const sw = document.getElementById('sw'), B = app.querySelector('.round');
    const push = () => g1Send('stop', done, B);
    const tick = () => { const e = (Date.now() - t0) / 1000; sw.textContent = done ? '멈춤!' : e < 0 ? Math.ceil(-e) : e < 5 ? e.toFixed(1) : '?'; if (e >= 0) B.disabled = busy; };
    const hit = e => { e.preventDefault(); if (Date.now() < t0 || busy) return; if (!done) { done = Date.now() - t0; store.set(key + 'e', done); tick(); } push(); };
    B.addEventListener('pointerdown', hit); B.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') hit(e); });
    tick(); swT = setInterval(tick, 50); if (done) push();
  }
}
/* 남은 시간. 0이 되면 적던 답을 자동으로 냅니다. */
let PT = null, autoK = '';
function phoneClock() {
  const e = document.getElementById('tm'); if (!e || !PT) return;
  const l = PT.paused ? PT.left : Math.max(0, PT.end - Date.now()), s = Math.ceil(l / 1000);
  e.textContent = s; e.className = 'tm' + (PT.paused ? ' ps' : s <= 10 ? ' hot' : '');
  if (l > 0 || PT.paused || P.phase !== 'question' || !P.me || P.me.ans !== null || busy) return;
  const k = [P.qi, P.attempt].join(':'); if (autoK === k || draft.k !== k || !draft.v.trim()) return;
  autoK = k; const b = app.querySelector('#act .go'), er = document.getElementById('er');
  if (b) send({ op: 'submit', tok: tok, qi: P.qi, attempt: P.attempt, ans: draft.v }, er, b);
}
setInterval(phoneClock, 200);
