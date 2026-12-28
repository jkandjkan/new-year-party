/* ================= 조장 휴대폰 ================= */
let tok = store.get('narak_tok');
if (!tok) {
  tok = Array.from(crypto.getRandomValues(new Uint8Array(12)), b => b.toString(16).padStart(2, '0')).join('');
  store.set('narak_tok', tok);
}
let P = { v: 0 }, pKey = '', busy = false;

function phone() {
  app.innerHTML = '<div class="phone"><main><div class="mid"><p>진행자 화면에 접속하는 중…</p></div></main></div>';
  P = { v: 0 }; pKey = '';
  loop(async () => {
    const was = P.v, r = await call({ op: 'poll', tok: tok, v: was });
    if (r.error) throw r;
    if (!r.same && !(r.v < P.v)) { setP(r); drawPhone(); }
  }, 4000);
}
function setP(r) { P = r; PT = r.t ? { end: Date.now() + r.t.left, left: r.t.left, paused: r.t.paused } : null; }
function shell(cls, body) {
  return '<div class="phone ' + cls + '"><header><b>' + esc(P.phase === 'g1' && P.g1 ? P.g1.title : ['question', 'nobody', 'reveal', 'final'].indexOf(P.phase) >= 0 ? '기획실 나락퀴즈쇼' : '기획실 신년회') + '</b><span>' + esc(P.me ? P.me.name : '') + '</span></header><main>' + body + '</main></div>';
}
function drawPhone(force) {
  const me = P.me, sent = me && me.ans !== null;
  const key = [me ? me.name : '-', P.phase, P.qi, P.attempt, sent, me && P.g1 ? g1Key() : ''].join('|');
  if (key === pKey && !force) return;
  const fresh = key !== pKey; pKey = key; clearTimeout(holdT);
  if (!me) return drawJoin();
  if (P.phase === 'g1') { drawG1(); phoneClock(); return; }
  if (P.phase === 'lobby' || P.phase === 'teams' || P.phase === 'hub')
    app.innerHTML = shell('', '<div class="mid">' + guy(1, 'happy') + '<h2>접속 완료!</h2><p>앞 화면을 보며 잠시 기다려 주세요.<br>곧 게임이 시작됩니다.</p><p class="hint">이 화면을 닫지 말아 주세요.</p></div>');
  else if (P.phase === 'question' && !sent) drawAnswer();
  else if (P.phase === 'question')
    app.innerHTML = shell('', '<div class="mid">' + guy(1, 'calm') + '<h2>제출 완료</h2><div class="mine">' + esc(me.ans) + '</div><p>모든 팀이 제출하면 앞 화면에서<br>정답을 공개합니다.</p></div>');
  else if (P.phase === 'nobody' || P.phase === 'reveal') {
    const show = () => {
      if (P.phase === 'nobody') app.innerHTML = shell('bad', '<div class="mid">' + guy(1, 'shock') + '<h2>맞힌 팀이 없어요!</h2><p>한 번 더 답할 기회가 주어집니다.<br>잠시 기다려 주세요.</p></div>');
      else app.innerHTML = shell(me.ok ? 'good' : 'bad', '<div class="mid">' + guy(1, me.ok ? 'happy' : 'shock') + '<h2>' + (me.ok ? '정답! 살아남았습니다' : '나락으로 떨어졌습니다') + '</h2>'
        + '<div class="mine">우리 팀 답: ' + esc(me.ans === null ? '미제출' : me.ans) + '</div><div class="mine">정답: ' + esc(P.q.answer) + '</div>'
        + (P.q.practice ? '<p class="hint">연습 문제는 점수에 들어가지 않아요.</p>' : '<p>현재 ' + me.rank + '위 · ' + me.score + '점</p>') + '</div>');
    };
    if (fresh) {
      app.innerHTML = shell('', '<div class="mid">' + guy(1, 'calm') + '<h2>앞 화면을 봐 주세요!</h2><p>결과를 공개하고 있습니다.</p></div>');
      holdT = setTimeout(show, 5000);
    } else show();
  } else if (P.phase === 'final')
    app.innerHTML = shell(me.rank === 1 ? 'good' : '', '<div class="mid">' + guy(1, 'happy') + '<h2>최종 ' + me.rank + '위</h2><p>' + me.score + '문제를 맞혔습니다.<br>수고하셨습니다!</p></div>');
}
function drawJoin() {
  const late = P.phase !== 'lobby' && P.phase !== 'teams' && P.phase !== 'hub';
  app.innerHTML = shell('', '<h2>팀 이름을 적어 주세요</h2><p>조장 한 분만 접속하면 됩니다.</p>'
    + (late ? '<p class="hint">게임이 진행 중입니다. 접속이 끊겼다면 진행자에게 재접속을 요청한 뒤, 같은 팀 이름을 적어 주세요.</p>' : '')
    + '<form id="jf" class="opts"><input id="nm" maxlength="14" autocomplete="off" placeholder="예) 기획의 신" aria-label="팀 이름"><p class="err" id="er" role="alert"></p><button class="go">입장하기</button></form>');
  document.getElementById('jf').onsubmit = async e => {
    e.preventDefault();
    const name = document.getElementById('nm').value.trim(), er = document.getElementById('er');
    if (!name) { er.textContent = '팀 이름을 적어 주세요.'; return; }
    await send({ op: 'join', tok: tok, name: name }, er, e.target.querySelector('button'));
  };
}
async function send(req, er, btn) {
  if (busy) return; busy = true; btn.disabled = true; er.textContent = '';
  const label = btn.textContent; btn.textContent = '보내는 중…';
  try {
    const r = await call(req);
    if (r.error) er.textContent = r.error; else if (!(r.v < P.v)) { setP(r); drawPhone(); }
  } catch (e) { er.textContent = '전송하지 못했어요. 다시 눌러 주세요.'; }
  busy = false; btn.disabled = false; btn.textContent = label;
}
let draft = { k: '', v: '' };
function drawAnswer() {
  const q = P.q, mc = q.type === '객관식', k = [P.qi, P.attempt].join(':');
  if (draft.k !== k) draft = { k: k, v: '' };
  app.innerHTML = shell('', '<div class="tm" id="tm"></div>' + tags(q) + (P.attempt > 1 ? '<p class="err">다시 도전! ' + P.attempt + '번째 기회입니다.</p>' : '')
    + '<p class="q">' + esc(q.text) + '</p>' + (q.hint ? '<p class="hint">' + esc(q.hint) + '</p>' : '')
    + (mc ? '<div class="opts">' + q.options.map((o, i) => '<button class="opt" data-i="' + i + '" aria-pressed="false"><i>' + NUM[i] + '</i>' + esc(o) + '</button>').join('') + '</div>'
      : '<textarea id="an" maxlength="150" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" placeholder="여기에 답을 적어 주세요" aria-label="답"></textarea><p class="hint">띄어쓰기는 상관없지만, 오타가 있으면 오답입니다. 시간이 끝나면 적어 둔 답이 자동으로 제출됩니다.</p>')
    + '<p class="err" id="er" role="alert"></p><div id="act" class="opts"></div>');
  const act = document.getElementById('act'), er = document.getElementById('er'), an = document.getElementById('an');
  const first = () => {
    act.innerHTML = '<button class="go">답 제출하기</button>';
    act.firstChild.onclick = () => {
      if (!draft.v.trim()) { er.textContent = mc ? '보기를 하나 골라 주세요.' : '답을 적어 주세요.'; return; }
      er.textContent = '';
      act.innerHTML = '<p><b>제출하면 수정할 수 없습니다. 이대로 낼까요?</b></p><div class="mine">' + esc(draft.v) + '</div><button class="go">네, 제출합니다</button><button class="sub">다시 볼게요</button>';
      act.querySelector('.sub').onclick = first;
      const go = act.querySelector('.go');
      go.onclick = () => send({ op: 'submit', tok: tok, qi: P.qi, attempt: P.attempt, ans: draft.v }, er, go);
      go.scrollIntoView({ block: 'nearest' });
    };
  };
  const pick = () => app.querySelectorAll('.opt').forEach((b, i) => { const s = q.options[i] === draft.v; b.classList.toggle('sel', s); b.setAttribute('aria-pressed', s); });
  app.querySelectorAll('.opt').forEach((b, i) => { b.onclick = () => { if (busy) return; draft.v = q.options[i]; er.textContent = ''; pick(); first(); }; });
  if (an) { an.value = draft.v; an.oninput = () => { draft.v = an.value; if (act.querySelector('.sub')) first(); }; }
  if (mc) pick();
  first(); phoneClock();
}

