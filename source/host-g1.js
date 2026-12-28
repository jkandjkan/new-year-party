/* ================= 앞 화면: 게임 1 ================= */
/* 음악과 화면 사진은 이 컴퓨터의 브라우저에만 저장합니다. */
const media = {};
const idb = () => new Promise((y, n) => { const r = indexedDB.open('sinnyeon', 1); r.onupgradeneeded = () => r.result.createObjectStore('f'); r.onsuccess = () => y(r.result); r.onerror = () => n(r.error); });
async function putFile(k, f) {
  const db = await idb(); await new Promise((y, n) => { const t = db.transaction('f', 'readwrite'); if (f) t.objectStore('f').put(f, k); else t.objectStore('f').delete(k); t.oncomplete = y; t.onerror = () => n(t.error); });
  if (media[k]) URL.revokeObjectURL(media[k]); if (f) media[k] = URL.createObjectURL(f); else delete media[k];
}
async function loadFiles() {
  try { const db = await idb(), s = db.transaction('f').objectStore('f'); s.openCursor().onsuccess = e => { const c = e.target.result; if (c) { media[c.key] = URL.createObjectURL(c.value); c.continue(); } }; } catch (e) {}
}
const songKey = id => 'song:' + id;
const player = new Audio(); let playing = '';
function stopSong() { player.pause(); ytSend('pause'); yt.want = false; playing = ''; }

/* ----- 유튜브 ----- */
/* 유튜브는 인터넷 주소가 있는 페이지에서만 재생되므로, 올려 둔 휴대폰 화면을 재생기로 빌려 씁니다. */
const yt = { el: null, id: '', ready: false, want: false, t: 0, cb: null };
function ytSend(op, x) { if (yt.el) yt.el.querySelector('iframe').contentWindow.postMessage(Object.assign({ narak: op }, x || {}), '*'); }
function ytClose() { clearTimeout(yt.t); if (yt.el) yt.el.remove(); yt.el = null; yt.id = ''; yt.ready = yt.want = false; yt.cb = null; }
function ytOpen(link, cb) {
  const v = ytParse_(link), u = (readBig_('joinUrl') || {}).url; if (!v) return false;
  if (!u) { cb('먼저 [QR 주소]에 휴대폰 화면 주소를 넣어 주세요.'); return false; }
  yt.cb = cb; if (yt.id === v.id + v.start && yt.el) return true;
  const want = yt.want; ytClose(); yt.cb = cb; yt.want = want; yt.id = v.id + v.start;
  yt.el = document.createElement('div'); yt.el.className = 'yt cover';
  yt.el.innerHTML = '<iframe allow="autoplay; encrypted-media" title="노래 재생기"></iframe><div class="cv"><b></b><b></b><b></b><b></b><span>노래를 준비하는 중</span></div>';
  yt.el.querySelector('iframe').src = u + '#player-' + v.id + '-' + v.start; (dlg.open ? dlg : document.body).append(yt.el);
  yt.t = setTimeout(() => ytFail('재생기를 열지 못했어요. 새 휴대폰 화면 파일을 올리고 QR 주소를 바꿨는지 확인해 주세요.'), 15000);
  return true;
}
function ytLabel(t) { if (yt.el) yt.el.querySelector('span').textContent = t; }
function ytFail(t) { clearTimeout(yt.t); const f = yt.cb; ytLabel('재생할 수 없음'); playing = ''; if (f) f(t); }
addEventListener('message', e => {
  if (!yt.el || e.source !== yt.el.querySelector('iframe').contentWindow || !e.data) return;
  const m = e.data;
  if (m.yt === 'ready') { clearTimeout(yt.t); yt.ready = true; ytLabel('들을 준비가 됐어요'); if (yt.want) ytSend('play'); }
  if (m.yt === 'state') { yt.el.classList.toggle('on', m.v === 1); if (m.v === 1) ytLabel('노래가 나오는 중'); if (m.v === 2) ytLabel('멈춤'); if (m.v === 0) { playing = ''; ytLabel('노래가 끝났어요'); } if (m.v === 1 && yt.cb) yt.cb(''); }
  if (m.yt === 'error') ytFail(m.v === 101 || m.v === 150 ? '이 영상은 다른 사이트에서 재생할 수 없게 막혀 있어요. 다른 영상 링크를 넣어 주세요.' : m.v === 100 ? '없거나 비공개인 영상이에요. 링크를 확인해 주세요.' : '이 영상을 재생할 수 없어요. 다른 링크를 넣어 주세요. (오류 ' + m.v + ')');
});
function songFail(t) { if (t) { toast(t); drawHost(); } }
/* 노래 문제가 나올 때 미리 불러 두고, 정답을 공개하면 가린 영상을 보여 줍니다. */
function ytSync() {
  const g = H.phase === 'g1' && H.g1, on = g && g.type === 'song' && g.st === 'play' && g.link && !media[songKey(g.song)];
  if (!on) { if (yt.el && !yt.test) ytClose(); return; }
  if (yt.el || ytParse_(g.link)) ytOpen(g.link, songFail);
  if (yt.el) yt.el.classList.toggle('cover', g.sub !== 'shown');
}
function songToggle() {
  if (playing) { stopSong(); drawHost(); return; }
  const g = H.g1, f = media[songKey(g.song)]; playing = g.song;
  if (f) { player.src = f; player.play().catch(() => toast('음악을 재생하지 못했어요.')); }
  else { yt.want = true; if (ytOpen(g.link, songFail)) ytSend('play'); else playing = ''; }
  drawHost();
}

/* 틀린 곳 찾기: 2026년 12월 27일 거래 화면이 기본이고, 설정에서 다른 사진으로 바꿀 수 있습니다. */
const DIFF_SPOTS = [{ x: 24.2, y: 2.4 }, { x: 5, y: 26.2 }, { x: 88.3, y: 80.7 }, { x: 95, y: 84.6 }, { x: 65.1, y: 80 }];
let zoomOn = false, fullOn = false, wasFull = false, zx = 50, zy = 50;
/* 틀린 화면만 보여 줍니다. fullOn 이면 거래 화면이 화면 전체를 덮습니다. */
function diffPanels(g, who) {
  const own = media.imgB && g.spots && g.spots.length;
  const marks = (own ? g.spots : DIFF_SPOTS).map((p, i) => '<button class="mk' + (g.found[i + 1] ? ' f' : '') + '" data-n="' + (i + 1) + '" style="left:' + p.x + '%;top:' + p.y + '%" aria-label="틀린 곳 ' + (i + 1) + '"></button>').join('');
  return '<div class="diff' + (zoomOn ? ' zoom' : '') + (fullOn ? ' full' : '') + '" id="diff" style="--ox:' + zx + '%;--oy:' + zy + '%"><div class="im"><div class="zm"><img src="' + (own ? media.imgB : IMG_B) + '" alt="틀린 곳이 있는 거래 화면">' + marks + '</div></div>'
    + (fullOn ? '<div class="fc">' + (who ? '<p><b>' + esc(who.name) + '</b> 팀 차례</p>' + btn('g1wrong', '땡! 다음 팀') : '') + btn('zoom', zoomOn ? '돋보기 끄기' : '돋보기') + btn('dfull', '닫기') + '</div>' : '') + '</div>';
}
function diffFull(on) {
  const d = document; if (on === fullOn) return; fullOn = on;
  if (on) { wasFull = !!d.fullscreenElement; if (!wasFull) d.documentElement.requestFullscreen().catch(() => {}); }
  else if (!wasFull && d.fullscreenElement) d.exitFullscreen();
  if (H) drawHost();
}
document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement) diffFull(false); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') diffFull(false); });
/* 돋보기: 마우스가 있는 곳이 커집니다. */
document.addEventListener('mousemove', e => {
  const im = zoomOn && e.target.closest && e.target.closest('#diff .im'); if (!im) return;
  const r = im.getBoundingClientRect(), d = document.getElementById('diff');
  zx = Math.max(0, Math.min(100, (e.clientX - r.left) / r.width * 100)); zy = Math.max(0, Math.min(100, (e.clientY - r.top) / r.height * 100));
  d.style.setProperty('--ox', zx + '%'); d.style.setProperty('--oy', zy + '%');
});
function g1Header() { const g = H.g1; return g.st === 'final' ? '<span>게임 1 최종 결과</span>' : '<div><span class="tag">' + (g.i + 1) + ' / ' + g.n + '</span>' + (g.name ? '<span class="tag">' + esc(g.name) + '</span>' : '') + '</div>'; }
function crew1(f) {
  return '<div class="stage flat" style="--n:' + Math.max(H.teams.length, 5) + '"><div class="floor"></div><div class="crew">' + H.teams.map((t, i) => { const [mood, st, y] = f(t); return '<div class="man">' + guy(i, mood) + '<span class="nm">' + esc(t.name) + '</span>' + (st ? '<span class="st ' + (y || '') + '">' + st + '</span>' : '') + '</div>'; }).join('') + '</div></div>';
}
const timerBox = () => H.t ? '<div class="tm" id="tm"></div>' : '';
const timerBtns = () => H.t ? btn('pause', H.t.paused ? '타이머 계속' : '타이머 멈춤') + btn('m10', '-10초') + btn('p10', '+10초') : '';
function steps(list, key, unit) {
  const top = Math.max(1, list.length ? key(list[0]) : 1), low = list.length ? list[list.length - 1].r : 1;
  return '<div class="steps">' + list.map(t => { const i = H.teams.findIndex(o => o.id === t.id), last = t.r === low && low > 1; return '<div>' + guy(i, last ? 'shock' : 'happy') + '<div class="col' + (t.r === 1 ? ' p1' : last ? ' low' : '') + '" style="height:' + (28 + Math.round(40 * Math.max(0, key(t)) / top)) + '%"><strong>' + t.r + '위</strong><b>' + esc(t.name) + '</b><span>' + unit(t) + '</span></div></div>'; }).join('') + '</div>';
}
function winText(l) { return l.length > 3 ? '공동 우승 ' + l.length + '팀!' : (l.length > 1 ? '공동 우승 ' : '우승 ') + l.map(t => esc(t.name)).join(', ') + '!'; }
function ranked(key) { return H.teams.map(t => Object.assign({}, t, { r: 1 + H.teams.filter(o => key(o) > key(t)).length })).sort((a, b) => a.r - b.r || a.id - b.id); }

function paintG1() {
  const g = H.g1, T = H.teams, n = T.length, o = { body: '', st: '', main: '', side: '', info: g1Header(), sh: '' };
  if (g.st === 'final') {
    const L = ranked(t => t.pts);
    o.body = '<div class="fin" style="--n:' + Math.max(n, 5) + '"><h2>' + winText(L.filter(t => t.r === 1)) + '</h2>' + steps(L, t => t.pts, t => t.pts + '점') + '</div>';
    o.main = ['hub', '게임 선택 화면으로']; o.sh = '0px'; return o;
  }
  if (g.st === 'theme') {
    const d = T.filter(t => t.ready).length;
    o.body = '<div class="theme"><p>우리 팀에서</p><h2>' + esc(g.theme) + '</h2><p>한 명을 뽑아 주세요. 팀 휴대폰을 들고 앞으로 나와 주세요!</p></div>';
    o.st = crew1(t => t.ready ? ['happy', '나왔어요', 'y'] : ['calm', '고르는 중']);
    o.main = ['g1reveal', '무슨 게임인지 공개하기']; o.side = btn('g1skip', '건너뛰기', 1) + btn('g', '게임 1 설정') + '<b>나온 팀 ' + d + ' / ' + n + '</b>';
  } else if (g.st === 'reveal') {
    o.body = '<div class="theme"><p>' + esc(g.theme) + ', 이번 게임은…</p><h2 class="pop">' + esc(g.name) + '</h2><p>' + esc(g.desc) + '</p><p class="pt">이기면 ' + g.pts + '점</p></div>';
    o.st = crew1(() => ['happy']); o.main = ['g1play', '게임 시작']; o.side = btn('g1skip', '건너뛰기', 1) + btn('g', '게임 1 설정');
    if (g.type === 'song') { const no = g1rounds_()[g.i].items.filter(m => !m.link && !media[songKey(m.id)]).length; if (no) o.side += '<b>음악이 없는 노래 ' + no + '곡</b>'; }
  } else if (g.st === 'play') {
    const shown = g.sub === 'shown', lastItem = g.k + 1 >= g.kn;
    o.side = btn('g1again', '이 게임 다시', 1);
    if (g.type === 'price') {
      o.body = '<div class="card c"><div class="big">' + g.items.map(i => esc(i.label)).join(' · ') + ' 종가는?</div><p>휴대폰에 예상 종가를 원화로 적어 주세요. 평균 오차가 가장 작은 팀이 이깁니다.</p></div>';
      o.st = crew1(t => t.sent ? ['happy', '제출 완료', 'y'] : ['calm', '생각 중']); o.side += btn('g1close', '안 낸 팀 빼고 마감', 1);
    } else if (g.type === 'quiz') {
      o.body = '<div class="card c">' + timerBox() + '<p>' + (g.k + 1) + ' / ' + g.kn + '</p><div class="big">‘' + esc(g.word) + '’의 뜻은?</div><div class="grid4">' + g.options.map((v, i) => '<div class="' + (shown ? v === g.answer ? 'yes' : 'dim' : '') + '"><i>' + NUM[i] + '</i>' + esc(v) + '</div>').join('') + '</div></div>';
      o.st = crew1(t => shown ? [t.ok ? 'happy' : 'shock', (t.ok ? '정답' : '오답') + ' · ' + t.hits + '개', t.ok ? 'o' : ''] : t.sent ? ['happy', '선택 완료', 'y'] : ['calm', '고르는 중']);
      if (shown) o.main = ['g1item', lastItem ? '결과 보기' : '다음 신조어']; else o.side += timerBtns() + btn('g1close', '바로 마감', 1);
    } else if (g.type === 'song') {
      const has = media[songKey(g.song)] || g.link, win = shown && T.find(t => t.ok);
      o.body = '<div class="card c' + (g.link && !media[songKey(g.song)] ? ' hasyt' : '') + '"><p>' + g.kn + '곡 중 ' + (g.k + 1) + '번째 노래</p><div class="big">' + (shown ? esc(g.answer) : '이 노래의 제목은?') + '</div>' + (g.singer ? '<p><b>가수: ' + esc(g.singer) + '</b></p>' : '')
        + (shown ? '<p class="pt">' + (win ? esc(win.name) + ' 팀이 맞혔습니다!' : '맞힌 팀이 없습니다') + '</p>' : '') + (!has && !shown ? '<p>아직 음악이 없습니다. [게임 1 설정]에서 유튜브 링크를 넣어 주세요.</p>' : '') + (has ? '<p><button class="ply" data-a="song">' + (playing === g.song ? '음악 멈추기' : '음악 듣기') + '</button></p>' : '') + '</div>';
      o.st = crew1(t => shown ? [t.ok ? 'happy' : 'calm', t.hits + '개', t.ok ? 'o' : ''] : t.miss ? ['shock', '땡! ' + esc(t.miss)] : ['calm', t.hits + '개']);
      if (shown) o.main = ['g1item', lastItem ? '결과 보기' : '다음 노래']; else o.side += btn('g1close', '정답 공개', 1);
    } else if (g.type === 'diff') {
      const who = T.find(t => t.id === g.buzz[0]), f = Object.keys(g.found).length;
      o.body = diffPanels(g, who); o.sh = '15vh';
      o.st = '<div class="buzz">' + (who ? '<p><b>' + esc(who.name) + '</b> 팀이 말할 차례입니다. 맞으면 틀린 곳을 눌러 주세요.' + btn('g1wrong', '땡! 다음 팀') + '</p>' : '<span>틀린 곳을 찾은 팀은 휴대폰의 [찾았다!]를 눌러 주세요.</span>') + '<div>' + T.map(t => '<span class="chip">' + esc(t.name) + ' ' + t.hits + '</span>').join('') + '</div></div>';
      o.side += btn('dfull', '거래 화면만 전체 화면') + btn('zoom', zoomOn ? '돋보기 끄기' : '돋보기') + btn('spots', '정답 위치 보기', 1) + '<b>찾은 곳 ' + f + ' / 5</b>'; o.main = ['g1close', '결과 보기'];
    } else if (g.type === 'marble') {
      o.body = '<div class="theme"><h2>마블 룰렛</h2><p>구슬 화면이 닫혔다면 아래 버튼으로 다시 열 수 있습니다.</p></div>'; o.st = crew1(() => ['happy']); o.main = ['race', '구슬 화면 열기'];
    } else if (g.type === 'stop') {
      o.body = '<div class="card c"><div class="big">' + g.sec + '초에 가장 가깝게 멈추세요</div><div class="clock" id="ck">준비</div><p>5초가 지나면 시계가 가려집니다. 기록은 각자의 휴대폰에서 잽니다.</p></div>';
      o.st = crew1(t => t.sent ? ['happy', '멈춤 완료', 'y'] : ['calm', '세는 중']); o.side += btn('g1close', '안 누른 팀 빼고 마감', 1);
    }
  } else {
    const W = T.filter(t => g.win.indexOf(t.id) >= 0);
    o.body = '<div class="rev" style="--n:' + Math.max(n, 5) + '"><div class="ans"><p>' + esc(g.name) + (g.answer ? ' · 정답: ' + esc(g.answer) : '') + '</p><div class="big">' + (W.length ? W.map(t => esc(t.name)).join(', ') + ' 승리! +' + g.pts + '점' : '이번에는 이긴 팀이 없습니다') + '</div></div><div class="two"><div class="list res"><h3>이번 게임 결과 (팀을 누르면 승리를 바꿀 수 있어요)</h3><ol>'
      + (g.detail || []).filter(d => T.some(t => t.id === d.id)).map(d => { const w = g.win.indexOf(d.id) >= 0; return '<li data-a="tog" data-id="' + d.id + '" class="' + (w ? 'w' : '') + '"><b>' + (w ? '승' : '') + '</b><b>' + esc(T.find(t => t.id === d.id).name) + '</b><span>' + esc(d.text) + '</span></li>'; }).join('')
      + '</ol></div><div class="list rank"><h3>게임 1 점수</h3><ol>' + ranked(t => t.pts).map((t, i, a) => '<li><b>' + t.r + '위</b><b>' + esc(t.name) + '</b><div class="bar"><i style="width:' + Math.max(0, Math.round(100 * t.pts / Math.max(1, a[0].pts))) + '%"></i></div><b>' + t.pts + '점</b></li>').join('') + '</ol></div></div></div>';
    o.st = crew1(t => g.win.indexOf(t.id) >= 0 ? ['happy', '승리', 'o'] : ['calm', '']); o.sh = '25vh';
    o.main = ['g1next', g.lastRound ? '게임 1 최종 결과' : '다음 테마']; o.side = btn('g1again', '이 게임 다시', 1);
  }
  return o;
}
function clockTick() {
  const S = load_(), tm = document.getElementById('tm'), ck = document.getElementById('ck');
  if (tm && S.t) { const l = left_(S), s = Math.ceil(l / 1000); tm.textContent = s; tm.className = 'tm' + (S.t.left !== null ? ' ps' : s <= 10 ? ' hot' : ''); tm.style.setProperty('--p', Math.min(100, l / 10 / (S.t.sec || 60)) + '%'); }
  if (ck && S.g1) { const e = (Date.now() - S.g1.t0) / 1000 - 3; ck.textContent = e < 0 ? Math.ceil(-e) : e < 5 ? e.toFixed(1) : '?'; }
}
/* ----- 게임 1 설정 ----- */
let G = null;
async function g1Dlg() { const r = await hostDo('g1cfg'); if (!r || !r.cfg) return; G = r.cfg; drawG(); if (!dlg.open) dlg.showModal(); }
const lines = a => esc(a.map(v => v.join(' | ')).join(String.fromCharCode(10)));
function drawG() {
  dlg.innerHTML = '<h2>게임 1 설정</h2><p><b class="x">정답이 보이는 화면입니다.</b> 앞 화면에 띄우기 전에 고쳐 주세요.</p><div class="row"><label>게임 이름<input data-g="title" value="' + esc(G.title) + '"></label><label>승리 점수<input data-g="pts" inputmode="numeric" value="' + G.pts + '"></label></div>'
    + G.rounds.map((r, i) => {
      let x = '';
      if (r.type === 'price') x = '<div class="row">' + r.items.map((it, j) => '<label>' + esc(it.label) + ' 종가 (' + esc(it.unit) + (j ? '' : ', 원화로 환산한 금액') + ')<input data-p="' + j + '" inputmode="decimal" value="' + esc(it.answer) + '" placeholder="행사 직전에 입력"></label>').join('') + '</div>';
      if (r.type === 'marble') x = '<div class="row"><label>팀당 구슬 수<input data-f="count" inputmode="numeric" value="' + r.count + '"></label><label class="c"><input type="checkbox" data-f="last"' + (r.last ? ' checked' : '') + '>마지막까지 남은 팀이 승리</label></div>';
      if (r.type === 'quiz') x = '<label>한 줄에 하나씩: 단어 | 정답 | 오답 | 오답 | 오답 (보기 순서는 자동으로 섞입니다)<textarea rows="6" data-f="items">' + lines(r.items) + '</textarea></label><label>단어마다 제한 시간(초)<input data-f="sec" inputmode="numeric" value="' + r.sec + '"></label>';
      if (r.type === 'song') x = '<p>제목, 가수, 유튜브 링크를 바꾸면 그 노래가 나옵니다. 제목의 다른 표기도 정답으로 하려면 빗금(/)으로 이어 적어 주세요. 예) 캔디/Candy. 원하는 부분부터 틀려면 링크 끝에 ?t=30 처럼 초를 붙이세요. 링크를 넣은 뒤 [들어 보기]로 꼭 확인해 주세요.</p>' + r.items.map((m, n) => { const k = songKey(m.id), f = (key, ph) => '<input data-m="' + key + '" data-n="' + n + '" value="' + esc(m[key]) + '" placeholder="' + ph + '" aria-label="' + (n + 1) + '번째 노래 ' + ph + '">', b = (d, t, arm) => '<button class="l" data-d="' + d + '" data-n="' + n + '" data-k="' + esc(k) + '"' + (arm ? ' data-arm="1"' : '') + '>' + t + '</button>';
        return '<div class="song"><b>' + (n + 1) + '</b>' + f('title', '제목') + f('singer', '가수') + f('link', '유튜브 링크') + '<div>' + b('ytest', '들어 보기') + '<label class="file">' + (media[k] ? '음악 파일 있음 (링크보다 먼저 재생)' : '또는 음악 파일') + '<input type="file" accept="audio/*" data-file="' + esc(k) + '"></label>' + (media[k] ? b('nofile', '파일 빼기') : '') + b('sup', '위로') + b('sdel', '삭제', 1) + '</div></div>'; }).join('') + '<div class="row"><button class="l" data-d="sadd">노래 추가</button></div>';
      if (r.type === 'diff') x = '<p>12월 27일 거래 화면이 들어 있습니다. 틀린 곳: 위쪽 메뉴의 자산과 입출금 순서, 이더리움 심볼(ETC), 매도와 매수 호가의 배경색, 25%와 50% 버튼 순서, 최소 주문 금액(50,000원). 앞 화면에는 틀린 화면만 나옵니다. 다른 사진을 쓰려면 틀린 화면을 넣고 사진에서 틀린 곳 다섯 군데를 눌러 주세요.</p><div class="row"><label>틀린 화면' + (media.imgB ? ' (있음)' : '') + '<input type="file" accept="image/*" data-file="imgB"></label></div>' + (media.imgB ? '<div class="im pick" data-d="spot"><img src="' + media.imgB + '" alt="틀린 화면">' + r.spots.map(p => '<i class="mk f" style="left:' + p.x + '%;top:' + p.y + '%"></i>').join('') + '</div><div class="row"><b>표시한 곳 ' + r.spots.length + ' / 5</b><button class="l" data-d="nospot">표시 지우기</button><button class="l" data-d="noimg">사진 빼기</button></div>' : '');
      if (r.type === 'stop') x = '<label>맞힐 시간(초)<input data-f="sec" inputmode="numeric" value="' + r.sec + '"></label>';
      return '<fieldset data-r="' + i + '"><div class="row"><b>' + (i + 1) + '번째</b><label class="c"><input type="checkbox" data-f="on"' + (r.on ? ' checked' : '') + '>사용</label><button class="l" data-d="gup" data-i="' + i + '">위로</button></div><div class="row two2"><label>테마<input data-f="theme" value="' + esc(r.theme) + '"></label><label>게임<input data-f="name" value="' + esc(r.name) + '"></label></div><label>설명<input data-f="desc" value="' + esc(r.desc) + '"></label>' + x + '</fieldset>';
    }).join('') + '<div class="row acts"><button data-d="gsave">저장하기</button><button class="l" data-d="x">저장하지 않고 닫기</button></div>';
}
function takeG() {
  G.title = dlg.querySelector('[data-g=title]').value; G.pts = dlg.querySelector('[data-g=pts]').value;
  dlg.querySelectorAll('fieldset[data-r]').forEach(f => {
    const r = G.rounds[f.dataset.r];
    f.querySelectorAll('[data-f]').forEach(e => { r[e.dataset.f] = e.type === 'checkbox' ? e.checked : e.dataset.f === 'items' ? e.value.split(String.fromCharCode(10)).filter(l => l.trim()).map(l => l.split('|').map(v => v.trim())) : e.value; });
    if (r.type === 'song') f.querySelectorAll('[data-m]').forEach(e => { r.items[e.dataset.n][e.dataset.m] = e.value.trim(); });
    f.querySelectorAll('[data-p]').forEach(e => { r.items[e.dataset.p].answer = e.value; });
  });
}
function redrawG() { const s = dlg.scrollTop; drawG(); dlg.scrollTop = s; }
dlg.addEventListener('change', async e => {
  const k = e.target.dataset.file; if (!k || !e.target.files[0]) return;
  takeG(); try { await putFile(k, e.target.files[0]); } catch (x) { toast('파일을 저장하지 못했어요.'); }
  if (k === 'imgB') G.rounds.find(r => r.type === 'diff').spots = [];
  redrawG();
});
async function g1Click(d, b, e) {
  const D = G && G.rounds.find(r => r.type === 'diff'), Sg = G && G.rounds.find(r => r.type === 'song');
  if (d === 'gsave') { takeG(); const r = await hostDo('g1save', { cfg: G }); if (r && !r.error) { dlg.close(); toast('게임 1 설정을 저장했습니다.'); } else if (r) err(r.error); return; }
  takeG();
  if (d === 'gup') { const i = Number(b.dataset.i); if (i) G.rounds.splice(i - 1, 0, G.rounds.splice(i, 1)[0]); }
  if (d === 'spot' && D.spots.length < 5) { const q = b.querySelector('img').getBoundingClientRect(); D.spots.push({ x: Math.round((e.clientX - q.left) / q.width * 1000) / 10, y: Math.round((e.clientY - q.top) / q.height * 1000) / 10 }); }
  if (d === 'sadd') Sg.items.push({ id: 's' + Date.now(), title: '', singer: '', link: '' });
  if (d === 'sdel') Sg.items.splice(Number(b.dataset.n), 1);
  if (d === 'sup') { const n = Number(b.dataset.n); if (n) Sg.items.splice(n - 1, 0, Sg.items.splice(n, 1)[0]); }
  if (d === 'nofile') await putFile(b.dataset.k, null);
  if (d === 'ytest') {
    const link = Sg.items[b.dataset.n].link;
    if (yt.el) { ytClose(); yt.test = false; } if (!ytParse_(link)) { err('유튜브 영상 링크를 넣어 주세요.'); return; }
    err('불러오는 중…'); yt.test = true; yt.want = true; const ok = ytOpen(link, t => { err(t || '잘 재생됩니다. 다시 누르면 처음부터 들려요.'); }); if (yt.el) yt.el.classList.remove('cover'); if (!ok) yt.test = false; return;
  }
  if (d === 'nospot') D.spots = [];
  if (d === 'noimg') { D.spots = []; await putFile('imgA', null); await putFile('imgB', null); }
  redrawG();
}
/* ----- 나락퀴즈쇼 타이머 설정: 질문과 정답은 보이지 않습니다. ----- */
async function timeDlg() {
  const r = await hostDo('questions'); if (!r || !r.questions) return; let no = 0;
  dlg.innerHTML = '<h2>타이머 설정</h2><p>문제마다 제한 시간을 초 단위로 정합니다. 진행 중인 문제에는 적용되지 않고, 다음에 나오는 문제부터 적용됩니다.</p><div class="row"><label>모든 문제를 한 번에<input id="allsec" inputmode="numeric" value="60"></label><button class="l" data-d="allt">모두 적용</button></div><div class="tgrid">'
    + r.questions.map((q, i) => '<label>' + (q.practice ? '연습 문제' : '문제 ' + (++no)) + ' (' + q.type + ')<input data-s="' + i + '" id="sec' + i + '" inputmode="numeric" value="' + (q.sec || 60) + '"></label>').join('') + '</div><div class="row acts"><button data-d="tsave">저장하기</button><button class="l" data-d="x">닫기</button></div>';
  if (!dlg.open) dlg.showModal();
}
async function timeClick(d) {
  const L = Array.from(dlg.querySelectorAll('[data-s]'));
  if (d === 'allt') L.forEach(e => { e.value = document.getElementById('allsec').value; });
  else { const r = await hostDo('setTimes', { secs: L.map(e => e.value) }); if (r && !r.error) { dlg.close(); toast('타이머를 저장했습니다.'); } }
}
