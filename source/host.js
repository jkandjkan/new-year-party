/* ================= 진행자(앞 화면) ================= */
let pin = '', H = { v: 0 }, hKey = '', hostBusy = false;
function login() {
  stopLoop();
  app.innerHTML = '<div class="phone"><header><b>기획실 신년회</b><span>진행자</span></header><main><h2>진행자 비밀번호</h2><form id="lf" class="opts"><input id="pin" type="password" inputmode="numeric" autocomplete="off" aria-label="진행자 비밀번호"><p class="err" id="er" role="alert"></p><button class="go">앞 화면 열기</button></form></main></div>';
  document.getElementById('pin').focus();
  document.getElementById('lf').onsubmit = async e => {
    e.preventDefault();
    const b = e.target.querySelector('button'), er = document.getElementById('er'); b.disabled = true;
    pin = document.getElementById('pin').value.trim();
    try {
      const r = await call({ op: 'host', pin: pin, act: 'poll', v: -1 });
      if (r.badPin) er.textContent = '비밀번호가 맞지 않습니다.';
      else if (r.error) er.textContent = r.error;
      else { H = r; hKey = ''; drawHost(); openRoom(); loop(hostPoll, 1000); return; }
    } catch (x) { er.textContent = '연결하지 못했어요. 다시 눌러 주세요.'; }
    b.disabled = false;
  };
}
function call(req) { return Promise.resolve(JSON.parse(JSON.stringify(api(req)))); }
async function hostPoll() {
  const r = await call({ op: 'host', pin: pin, act: 'poll', v: H.v });
  if (r.error || r.badPin) throw r;
  if (!r.same && !(r.v < H.v)) { H = r; drawHost(); }
}
async function hostDo(act, extra) {
  if (hostBusy) return; hostBusy = true;
  try {
    const r = await call(Object.assign({ op: 'host', pin: pin, act: act, at: H.at }, extra || {}));
    if (r.error) toast(r.error); else if (r.phase && !(r.v < H.v)) { H = r; drawHost(); }
    return r;
  } catch (e) { toast('연결이 불안정해요. 다시 눌러 주세요.'); }
  finally { hostBusy = false; }
}
function qrSvg(text) {
  const q = qrcode(0, 'M'); q.addData(text); q.make();
  const n = q.getModuleCount(); let d = '';
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (q.isDark(r, c)) d += 'M' + (c + 2) + ' ' + (r + 2) + 'h1v1h-1z';
  return '<svg viewBox="0 0 ' + (n + 4) + ' ' + (n + 4) + '" shape-rendering="crispEdges" role="img" aria-label="접속 QR 코드"><path fill="#fff" d="M0 0h' + (n + 4) + 'v' + (n + 4) + 'H0z"/><path d="' + d + '"/></svg>';
}
function stage(mode) {
  const T = H.teams;
  return '<div class="stage" style="--n:' + Math.max(T.length, 5) + '"><div class="ledge"></div><div class="pit"></div><div class="crew">' + T.map((t, i) => {
    let cls = '', mood = 'calm', st = '';
    if (mode === 'ask') { st = t.done ? '<span class="st y">제출 완료</span>' : '<span class="st">' + (t.on ? '생각 중' : '접속 끊김') + '</span>'; if (t.done) mood = 'happy'; }
    if (mode === 'nobody') { cls = 'fall'; mood = 'shock'; st = '<span class="st">오답</span>'; }
    if (mode === 'reveal') { cls = t.ok ? 'up' : 'fall'; mood = t.ok ? 'happy' : 'shock'; st = t.ok ? '<span class="st o">생존</span>' : '<span class="st">나락</span>'; }
    if (mode === 'join') mood = 'happy';
    return '<div class="man ' + cls + '">' + (cls === 'fall' ? '<div class="gap" style="position:absolute"></div>' : '') + guy(i, mood) + '<span class="nm">' + esc(t.name) + '</span>' + st + '</div>';
  }).join('') + '</div></div>';
}
const byRank = () => H.teams.slice().sort((a, b) => a.rank - b.rank || a.id - b.id);
function drawHost() {
  const ph = H.phase, q = H.q, T = H.teams, n = T.length;
  const step = H.at;
  if (ph !== 'g1' || H.g1.type !== 'marble' || H.g1.st !== 'play') closeRace();
  if (fullOn && (ph !== 'g1' || H.g1.type !== 'diff' || H.g1.st !== 'play')) { diffFull(false); return; }
  if (ph !== 'g1' || H.g1.type !== 'song' || H.g1.st !== 'play' || step !== hKey && H.g1.sub === 'open') stopSong();
  if (hKey && step !== hKey && (ph === 'reveal' || ph === 'nobody') && hKey.indexOf('question') === 0) {
    hKey = step;
    app.innerHTML = '<div class="host" style="grid-template-rows:1fr"><div class="hold"><div class="big">' + (T.every(t => t.done) ? '모든 답이 도착했습니다' : '제출 마감!') + '</div><p>과연 살아남은 팀은?</p></div></div>';
    clearTimeout(holdT); holdT = setTimeout(paint, 2200);
    return;
  }
  const same = step === hKey; hKey = step;
  if (same && (ph === 'reveal' || ph === 'nobody')) { if (app.querySelector('.hold')) return; }
  else clearTimeout(holdT);
  paint(same);

  function paint(still) {
    let body = '', st = '', main = '', side = '', sh = '';
    let info = q ? tags(q) : '<span>' + (ph === 'final' ? '최종 결과' : n + '팀 접속') + '</span>';
    if (ph === 'lobby') {
      const url = H.joinUrl ? H.joinUrl + '#' + roomKey() : '';
      body = '<div class="lobby"><div><h1><small>기획실</small>신년회</h1><p>조장은 휴대폰 카메라로 QR 코드를 찍고<br>팀 이름을 적어 주세요.</p></div><div class="qr">' + (url ? qrSvg(url) : '<div class="noqr">QR에 넣을 주소가 없어요.<br>아래 [QR 주소 넣기]에<br>휴대폰 화면을 올리고 받은 주소를<br>붙여 넣어 주세요.</div>') + '<div style="margin-top:.4em">' + (n ? '현재 ' + n + '팀 접속' : '첫 번째 팀을 기다리는 중') + '</div></div></div>';
      st = stage('join');
      main = ['teams', '접속 완료, 팀 소개하기'];
      side = btn('g', '게임 1 설정') + btn('q', '게임 2 문제') + btn('time', '타이머 설정') + btn('u', url ? 'QR 주소 확인' : 'QR 주소 넣기');
    } else if (ph === 'teams') {
      body = '<div class="names' + (n > 10 ? ' many' : '') + '"><h2>오늘의 도전자 ' + n + '팀</h2><div>' + T.map(t => '<span>' + esc(t.name) + '</span>').join('') + '</div></div>';
      st = stage('join'); main = ['hub', '게임 선택하기'];
      side = btn('lobby', '접속 화면으로');
    } else if (ph === 'hub') {
      const sum = (k, u) => '<span class="mini">' + ranked(k).slice(0, 3).map(t => t.r + '위 ' + esc(t.name) + ' ' + k(t) + u).join(' · ') + '</span>';
      body = '<div class="hub"><button data-a="g1start"' + (H.played1 ? ' data-arm="1"' : '') + '><small>게임 1</small><b>' + esc(g1cfg_().title) + '</b><span>테마에 맞는 대표를 먼저 뽑고, 무슨 게임인지는 나중에 공개합니다.</span>' + (H.played1 ? sum(t => t.pts, '점') : '') + '</button><button data-a="start" class="two2"' + (H.played ? ' data-arm="1"' : '') + '><small>게임 2</small><b>나락퀴즈쇼</b><span>제한 시간 안에 정답을 내지 못하면 나락으로 떨어집니다.</span>' + (H.played ? sum(t => t.score, '점') : '') + '</button></div>';
      st = stage('join'); info = '<span>하고 싶은 게임을 눌러 주세요</span>';
      side = btn('g', '게임 1 설정') + btn('q', '게임 2 문제') + btn('time', '타이머 설정');
    } else if (ph === 'g1') {
      const o = paintG1(); body = o.body; st = o.st; main = o.main; side = o.side; sh = o.sh; info = o.info;
    } else if (ph === 'question') {
      const d = T.filter(t => t.done).length;
      body = '<div class="card">' + timerBox() + (H.attempt > 1 ? '<p class="x"><b>다시 도전! ' + H.attempt + '번째 기회입니다.</b></p>' : '') + '<div class="big">' + esc(q.text) + '</div>' + (q.hint ? '<p class="hint">' + esc(q.hint) + '</p>' : '')
        + (q.options ? '<div class="grid4">' + q.options.map((o, i) => '<div><i>' + NUM[i] + '</i>' + esc(o) + '</div>').join('') + '</div>' : '') + '</div>';
      st = stage('ask'); side = timerBtns() + btn('close', '안 낸 팀 빼고 마감', 1) + '<b style="margin-left:auto">제출 ' + d + ' / ' + n + '팀</b>';
    } else if (ph === 'nobody') {
      body = '<div class="hold"><div class="big">전원 나락!</div><p>맞힌 팀이 하나도 없습니다. 한 번 더 기회를 드립니다.</p></div>';
      st = stage('nobody'); main = ['retry', '다시 도전하기']; side = btn('giveup', '그냥 정답 공개하기', 1) + btn('time', '타이머 설정');
    } else if (ph === 'reveal') {
      const max = Math.max(1, q.practice ? 1 : q.no); sh = '25vh';
      body = '<div class="rev" style="--n:' + Math.max(n, 5) + '"><div class="ans"><p>' + esc(q.text) + '</p><div class="big">정답: ' + esc(q.answer) + '</div></div><div class="two"><div class="list"><h3>팀별 제출 답안</h3><ol>'
        + T.map(t => '<li><b class="' + (t.ok ? 'o">O' : 'x">X') + '</b><b>' + esc(t.name) + '</b><span>' + esc(t.ans === null ? '미제출' : t.ans) + '</span></li>').join('')
        + '</ol></div><div class="list rank"><h3>실시간 랭킹' + (q.practice ? ' (연습 문제는 점수 제외)' : '') + '</h3><ol>'
        + byRank().map(t => '<li><b>' + t.rank + '위</b><b>' + esc(t.name) + '</b><div class="bar"><i style="width:' + Math.round(100 * t.score / max) + '%"></i></div><b>' + t.score + '점</b></li>').join('') + '</ol></div></div></div>';
      st = stage('reveal'); main = ['next', q.last ? '최종 순위 발표' : q.practice ? '본 게임 시작하기' : '다음 문제']; side = btn('time', '타이머 설정');
    } else {
      const R = byRank(), low = R.length ? R[R.length - 1].rank : 1, win = R.filter(t => t.rank === 1);
      body = '<div class="fin" style="--n:' + Math.max(n, 5) + '"><h2>' + (win.length > 3 ? '공동 우승 ' + win.length + '팀!' : (win.length > 1 ? '공동 우승 ' : '우승 ') + win.map(t => esc(t.name)).join(', ') + '!') + '</h2><div class="steps">'
        + R.map(t => { const i = T.indexOf(t), last = t.rank === low && low > 1; return '<div>' + guy(i, last ? 'shock' : 'happy') + '<div class="col' + (t.rank === 1 ? ' p1' : last ? ' low' : '') + '" style="height:' + (22 + Math.round(46 * t.score / Math.max(1, R[0].score))) + '%"><strong>' + t.rank + '위</strong><b>' + esc(t.name) + '</b><span>' + t.score + ' / ' + H.total + '</span></div></div>'; }).join('') + '</div></div>';
      main = ['hub', '게임 선택 화면으로']; sh = '0px';
    }
    app.innerHTML = '<div class="host' + (ph === 'g1' ? ' g1' : '') + '"' + (sh ? ' style="--sh:' + sh + '"' : '') + '><header><b>' + (ph === 'lobby' ? '' : ph === 'g1' ? esc(H.g1.title) : ph === 'hub' || ph === 'teams' ? '기획실 신년회' : '기획실 나락퀴즈쇼') + '</b><div class="inf"><span class="lk" id="lk"></span>' + info + '</div></header><section>' + body + '</section>' + (st || '<div></div>')
      + '<footer>' + btn('t', '팀 관리') + side + btn('full', '전체 화면') + (main ? '<button class="go" data-a="' + main[0] + '">' + main[1] + '</button>' : '') + '</footer></div>';
    app.querySelectorAll('.list').forEach(l => { const o = l.querySelector('ol'); let f = parseFloat(getComputedStyle(o).fontSize); while (l.scrollHeight > l.clientHeight + 1 && f > 9) { f -= .5; o.style.fontSize = f + 'px'; } });
    drawLink(); clockTick(); ytSync();
    if (ph === 'g1' && H.g1.st === 'play' && H.g1.type === 'marble' && !raceOn && !still) startRace();
    if (still === true) app.querySelectorAll('.man svg,.gap').forEach(e => { e.style.animationDelay = '-9s'; });
  }
}
function btn(a, label, arm) { return '<button class="s" data-a="' + a + '"' + (arm ? ' data-arm="1"' : '') + '>' + label + '</button>'; }
/* 되돌릴 수 없는 버튼은 두 번 눌러야 실행됩니다. */
function armed(b) {
  if (!b.dataset.arm || b.classList.contains('arm')) return true;
  const was = b.innerHTML; b.classList.add('arm'); b.textContent = '한 번 더 누르면 실행';
  setTimeout(() => { b.classList.remove('arm'); b.innerHTML = was; }, 3000);
  return false;
}
app.addEventListener('click', e => {
  const sp = e.target.closest('#diff [data-n]'); if (sp) { hostDo('g1found', { n: sp.dataset.n }); return; }
  const b = e.target.closest('[data-a]'); if (!b || !armed(b)) return;
  const a = b.dataset.a;
  if (a === 'full') { const d = document; if (d.fullscreenElement) d.exitFullscreen(); else d.documentElement.requestFullscreen().catch(() => toast('브라우저 메뉴에서 전체 화면을 켜 주세요. (F11)')); }
  else if (a === 't') teamDlg();
  else if (a === 'q') questionDlg();
  else if (a === 'u') urlDlg();
  else if (a === 'g') g1Dlg();
  else if (a === 'time') timeDlg();
  else if (a === 'm10' || a === 'p10') hostDo('more', { d: a === 'p10' ? 10 : -10 });
  else if (a === 'tog') hostDo('g1toggle', { id: Number(b.dataset.id) });
  else if (a === 'race') startRace();
  else if (a === 'spots') { const d = document.getElementById('diff'); if (d) d.classList.add('all'); }
  else if (a === 'song') songToggle();
  else if (a === 'dfull') diffFull(!fullOn);
  else if (a === 'zoom') { zoomOn = !zoomOn; drawHost(); }
  else hostDo(a);
});
document.addEventListener('keydown', e => {
  if (dlg.open || e.repeat || (e.key !== 'ArrowRight' && e.key !== 'PageDown')) return;
  const g = app.querySelector('.host footer .go'); if (g) g.click();
});
function startRace() { openRace(H.teams, H.g1.count, H.g1.last, rank => { closeRace(); hostDo('g1marble', { order: rank }); }); }
function teamDlg() {
  dlg.innerHTML = '<h2>팀 관리</h2><p>휴대폰이 꺼지거나 바뀐 팀은 [재접속 허용]을 누른 뒤, 새 휴대폰에서 같은 팀 이름으로 들어오면 점수가 이어집니다.</p>'
    + H.teams.map(t => '<div class="row team"><b>' + esc(t.name) + (t.on ? '' : ' (재접속 대기)') + '</b><span class="row">' + (t.pts == null ? '' : '게임 1: ' + t.pts + '점 <button class="l" data-d="adj" data-v="-5" data-id="' + t.id + '">-5</button><button class="l" data-d="adj" data-v="5" data-id="' + t.id + '">+5</button>') + '<button class="l" data-d="release" data-id="' + t.id + '">재접속 허용</button><button class="l" data-arm="1" data-d="remove" data-id="' + t.id + '">내보내기</button></span></div>').join('')
    + '<div class="row acts"><button data-d="x">닫기</button><button class="l" data-arm="1" data-d="home">하던 게임을 멈추고 게임 선택으로</button><button class="l" data-arm="1" data-d="reset">게임 처음부터 (팀·점수 모두 삭제)</button></div>';
  if (!dlg.open) dlg.showModal();
}
function urlDlg() {
  dlg.innerHTML = '<h2>QR 주소</h2><p>[휴대폰화면.html]을 올리고 받은 주소를 붙여 넣으면 QR이 만들어집니다. 주소는 https:// 로 시작해야 합니다.</p><label>휴대폰 화면 주소<textarea rows="3" id="ju" spellcheck="false">' + esc(H.joinUrl || '') + '</textarea></label><div class="row acts"><button data-d="url">저장하기</button><button class="l" data-d="x">닫기</button></div>';
  dlg.showModal();
}
let Q = [];
async function questionDlg() {
  dlg.innerHTML = '<h2>게임 2 문제</h2><p>불러오는 중…</p>'; dlg.showModal();
  const r = await hostDo('questions');
  if (!r || !r.questions) { dlg.close(); return; }
  Q = r.questions.map(q => Object.assign({}, q)); drawQ();
}
function drawQ() {
  dlg.innerHTML = '<h2>게임 2 문제</h2><p><b class="x">정답이 보이는 화면입니다.</b> 앞 화면에 띄우기 전에 고쳐 주세요. 정답이 여러 개면 쉼표(,)로, 같은 답의 다른 표기는 빗금(/)으로 구분합니다. 예) 이더리움/ETH, 세이/SEI</p>'
    + Q.map((q, i) => '<fieldset data-i="' + i + '"><div class="row"><b>' + (i + 1) + '번째</b><select data-f="type" style="width:auto" aria-label="문제 유형"><option' + (q.type === '주관식' ? ' selected' : '') + '>주관식</option><option' + (q.type === '객관식' ? ' selected' : '') + '>객관식</option></select><label class="c"><input type="checkbox" data-f="practice"' + (q.practice ? ' checked' : '') + '>연습 문제</label>'
      + (q.type === '주관식' ? '<label class="c"><input type="checkbox" data-f="ordered"' + (q.ordered ? ' checked' : '') + '>적은 순서도 채점</label>' : '')
      + '<button class="l" data-d="up" data-i="' + i + '">위로</button><button class="l" data-arm="1" data-d="del" data-i="' + i + '">삭제</button></div><label>질문<textarea rows="2" data-f="text">' + esc(q.text) + '</textarea></label><label>안내 문구<input data-f="hint" value="' + esc(q.hint) + '"></label>'
      + (q.type === '객관식' ? '<label>보기 (한 줄에 하나씩)<textarea rows="4" data-f="options">' + esc((q.options || []).join(String.fromCharCode(10))) + '</textarea></label>' : '')
      + '<label>정답<input data-f="answer" value="' + esc(q.answer) + '"></label><label>제한 시간(초)<input data-f="sec" inputmode="numeric" value="' + (q.sec || 60) + '"></label></fieldset>').join('')
    + '<div class="row acts"><button data-d="save">저장하기</button><button class="l" data-d="add">문제 추가</button><button class="l" data-d="x">저장하지 않고 닫기</button></div>';
}
function takeQ() {
  dlg.querySelectorAll('fieldset[data-i]').forEach(f => {
    const q = Q[f.dataset.i];
    f.querySelectorAll('[data-f]').forEach(e => { q[e.dataset.f] = e.type === 'checkbox' ? e.checked : e.dataset.f === 'options' ? e.value.split(String.fromCharCode(10)) : e.value; });
  });
}
dlg.addEventListener('change', e => { if (e.target.dataset.f === 'type') { takeQ(); const s = dlg.scrollTop; drawQ(); dlg.scrollTop = s; } });
dlg.addEventListener('click', async e => {
  const b = e.target.closest('[data-d]'); if (!b || !armed(b)) return;
  const d = b.dataset.d, i = Number(b.dataset.i), s = dlg.scrollTop;
  if (d === 'x') dlg.close();
  else if (['gsave', 'gup', 'spot', 'nospot', 'noimg', 'ytest', 'nofile', 'sadd', 'sdel', 'sup'].indexOf(d) >= 0) g1Click(d, b, e);
  else if (d === 'allt' || d === 'tsave') timeClick(d);
  else if (d === 'adj') { await hostDo('adj', { id: Number(b.dataset.id), d: Number(b.dataset.v) }); teamDlg(); }
  else if (d === 'home') { await hostDo('home'); dlg.close(); }
  else if (d === 'release' || d === 'remove') { await hostDo(d, { id: Number(b.dataset.id) }); teamDlg(); }
  else if (d === 'reset') { await hostDo('reset'); dlg.close(); }
  else if (d === 'url') { b.disabled = true; const r = await hostDo('setUrl', { url: document.getElementById('ju').value }); b.disabled = false; if (r && !r.error) { dlg.close(); toast('QR 주소를 바꿨습니다.'); } else if (r) err(r.error); }
  else if (d === 'save') { takeQ(); b.disabled = true; const r = await hostDo('saveQuestions', { questions: Q }); b.disabled = false; if (r && !r.error) { dlg.close(); toast('문제를 저장했습니다.'); } else if (r) err(r.error); }
  else {
    takeQ();
    if (d === 'del') Q.splice(i, 1);
    if (d === 'up' && i > 0) Q.splice(i - 1, 0, Q.splice(i, 1)[0]);
    if (d === 'add') Q.push({ type: '주관식', text: '', hint: '', answer: '', sec: 60 });
    drawQ(); dlg.scrollTop = d === 'add' ? dlg.scrollHeight : s;
  }
});
function err(t) { let p = dlg.querySelector('.acts .err'); if (!p) { p = document.createElement('p'); p.className = 'err'; dlg.querySelector('.acts').append(p); } p.textContent = t; }


dlg.addEventListener('close', () => { if (yt.test) { yt.test = false; ytClose(); } });
