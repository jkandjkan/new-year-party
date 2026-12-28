/* =============== 게임 1: 일단 나와! =============== */
var DEFAULT_G1 = {
  title: '일단 나와!', pts: 10,
  rounds: [
    { id: 'price', type: 'price', on: true, theme: '투자(주식·코인)를 가장 잘 아는 사람', name: '종가 맞히기',
      desc: '엔비디아와 삼성전자의 가장 최근 종가를 원화로 적어 주세요. 두 종목의 평균 오차가 가장 작은 팀이 이깁니다.',
      items: [{ label: '엔비디아', unit: '원', answer: '' }, { label: '삼성전자', unit: '원', answer: '' }] },
    { id: 'marble', type: 'marble', on: true, theme: '당첨운이 가장 좋은 사람', name: '마블 룰렛',
      desc: '팀 구슬이 가장 먼저 바닥에 닿으면 이깁니다. 실력은 필요 없습니다. 운만 믿으세요!', count: 3, last: false },
    { id: 'slang', type: 'quiz', on: true, theme: '가장 영크크한 사람', name: '신조어 뜻 맞히기',
      desc: '신조어의 뜻을 보기에서 고르세요. 많이 맞힌 팀이 이기고, 같으면 더 빨리 고른 팀이 이깁니다.', sec: 20,
      items: [
        ['밤티', '촌스럽고 어설픈 모습', '밤늦게 마시는 차', '밤새워 노는 파티', '밤마다 입는 티셔츠'],
        ['느좋', '느낌이 좋다', '느려도 좋다', '느끼해서 좋다', '느닷없이 좋다'],
        ['야르', '신나고 좋을 때 내는 감탄사', '남을 약 올릴 때 하는 말', '야식을 먹자는 말', '몹시 졸릴 때 내는 소리'],
        ['샤라웃', '누군가를 공개적으로 칭찬하거나 언급함', '조용히 하라고 외침', '모임에서 말없이 사라짐', '샤워하고 바로 나감'],
        ['L을 가져가', '패배를 인정해라', '큰 사이즈로 바꿔라', '왼쪽 자리에 앉아라', '사랑을 받아 줘라']
      ] },
    { id: 'song', type: 'song', on: true, theme: '가장 늙크크한 사람', name: '8090 노래 맞히기',
      desc: '노래를 듣고 제목을 휴대폰에 적어 주세요. 가장 먼저 맞힌 팀이 그 문제를 가져갑니다. 틀려도 다시 적을 수 있습니다.',
      items: [
        { id: '어젯밤이야기', title: '어젯밤 이야기', singer: '소방차', link: '' },
        { id: '붉은노을', title: '붉은 노을', singer: '이문세', link: '' },
        { id: '잘못된만남', title: '잘못된 만남', singer: '김건모', link: '' },
        { id: '쿵따리샤바라', title: '쿵따리 샤바라/꿍따리 샤바라', singer: '클론', link: '' },
        { id: '캔디', title: '캔디/Candy', singer: 'H.O.T.', link: '' }
      ] },
    { id: 'diff', type: 'diff', on: true, theme: '빗썸 거래소를 가장 잘 아는 사람', name: '틀린 곳 찾기',
      desc: '거래 화면에서 실제와 다른 곳 다섯 군데를 찾으세요. 휴대폰의 [찾았다!]를 먼저 누른 팀이 말할 수 있습니다.', spots: [] },
    { id: 'stop', type: 'stop', on: true, theme: '가장 J스러운 사람', name: '17초 맞히기',
      desc: '마음속으로 17초를 센 뒤 휴대폰의 [멈춤]을 누르세요. 17초에 가장 가까운 팀이 이깁니다.', sec: 17 }
  ]
};
function g1cfg_() { return g1old_(readBig_('g1')) || DEFAULT_G1; }
/* 예전 버전에서 저장한 설정을 지금 모양으로 바꿉니다. 달러로 적어 둔 종가는 비웁니다. */
function g1old_(c) {
  if (!c) return c;
  c.rounds.forEach(function (r) {
    if (r.type === 'price') { r.items.forEach(function (it) { if (it.unit === '달러') { it.unit = '원'; it.answer = ''; } }); r.desc = r.desc.replace('최근 종가를 적어', '최근 종가를 원화로 적어'); }
    if (r.type === 'song' && Array.isArray(r.items[0])) {
      r.items = r.items.map(function (a) { var id = squash_(a[0].split('/')[0]); return { id: id, title: a[0], singer: a[3] || '', link: (r.links || {})['song:' + id] || '' }; }); delete r.links;
      r.desc = r.desc.replace(/^노래 제목을 휴대폰에/, '노래를 듣고 제목을 휴대폰에');
    }
    if (r.type === 'diff') r.desc = r.desc.replace('오른쪽 화면에서 틀린 곳', '거래 화면에서 실제와 다른 곳');
  });
  return c;
}
function g1rounds_() { return g1cfg_().rounds.filter(function (r) { return r.on; }); }
function num_(s) { var n = Number(String(s == null ? '' : s).replace(/[^\d.]/g, '')); return n > 0 && isFinite(n) ? n : 0; }
function x_(S, t) { return S.g1.x[t.id] || (S.g1.x[t.id] = {}); }
function mix_(a) {
  var h = 7, o = a.slice(); a.join('').split('').forEach(function (c) { h = (h * 31 + c.charCodeAt(0)) >>> 0; });
  for (var i = o.length - 1; i > 0; i--) { h = (h * 1103515245 + 12345) >>> 0; var j = (h >>> 8) % (i + 1), t = o[i]; o[i] = o[j]; o[j] = t; }
  return o;
}
function g1open_(S, i) {
  S.phase = 'g1'; S.t = null;
  var old = S.g1 || { log: {} };
  S.g1 = { i: i, st: 'theme', k: 0, sub: 'open', x: {}, buzz: [], found: {}, pid: S.v, log: old.log, detail: null };
}
function g1item_(S, k) {
  var r = g1rounds_()[S.g1.i];
  S.g1.k = k; S.g1.sub = 'open'; S.g1.won = null; S.g1.t0 = now_();
  S.teams.forEach(function (t) { var x = x_(S, t); x.val = null; x.miss = null; });
  S.t = r.type === 'quiz' ? timer_(r.sec || 20) : null;
}
function g1show_(S) {
  var g = S.g1, r = g1rounds_()[g.i]; g.sub = 'shown'; S.t = null;
  if (r.type === 'quiz') S.teams.forEach(function (t) {
    var x = x_(S, t); x.ok = x.val === r.items[g.k][1];
    if (x.ok) { x.hits = (x.hits || 0) + 1; x.tms = (x.tms || 0) + x.ms; }
  });
}
/* 라운드를 끝내고 이긴 팀을 정합니다. 진행자가 결과 화면에서 바꿀 수 있습니다. */
function g1settle_(S) {
  var g = S.g1, r = g1rounds_()[g.i], best = null, win = [], rows;
  rows = S.teams.map(function (t) {
    var x = x_(S, t), key = null, text = '참여 안 함';
    if (r.type === 'price' && x.val) {
      key = x.val.reduce(function (s, v, i) { var a = num_(r.items[i].answer); return s + Math.abs(v - a) / a; }, 0) / x.val.length;
      text = x.val.map(function (v, i) { return r.items[i].label + ' ' + v.toLocaleString('ko-KR') + r.items[i].unit; }).join(', ') + ' (평균 오차 ' + (key * 100).toFixed(2) + '%)';
    } else if (r.type === 'stop' && x.ms != null) {
      key = Math.abs(x.ms - r.sec * 1000); text = (x.ms / 1000).toFixed(2) + '초 (' + (key / 1000).toFixed(2) + '초 차이)';
    } else if (r.type === 'quiz') {
      text = (x.hits || 0) + '개 정답' + (x.hits ? ' (고르는 데 ' + (x.tms / 1000).toFixed(1) + '초)' : ''); if (x.hits) key = -x.hits * 1e9 + x.tms;
    } else if (r.type === 'song' || r.type === 'diff') { text = (x.hits || 0) + '개'; if (x.hits) key = -x.hits; }
    else if (r.type === 'marble') { var p = (g.order || []).indexOf(t.id); text = p < 0 ? '-' : (p + 1) + '등'; if (p === 0) key = 0; }
    if (key !== null && (best === null || key < best)) best = key;
    return { id: t.id, text: text, key: key };
  });
  rows.forEach(function (w) { if (w.key !== null && w.key === best) win.push(w.id); });
  rows.sort(function (a, b) { return (a.key === null ? 1e18 : a.key) - (b.key === null ? 1e18 : b.key); });
  g.detail = rows.map(function (w) { return { id: w.id, text: w.text }; });
  g.log[r.id] = win; g.st = 'result'; S.t = null;
}
function g1pts_(S, t) {
  var c = g1cfg_(), log = (S.g1 && S.g1.log) || {}, n = 0;
  Object.keys(log).forEach(function (k) { if (log[k].indexOf(t.id) >= 0) n++; });
  return n * c.pts + (t.adj || 0);
}
/* ----- 휴대폰에서 온 요청 ----- */
function g1play_(S, req) {
  var t = byTok_(S, req.tok); if (!t) fail_('접속이 끊어졌어요. 팀 이름을 다시 적어 주세요.');
  var g = S.g1; if (S.phase !== 'g1' || req.pid !== g.pid || req.k !== g.k) return;
  var r = g1rounds_()[g.i], x = x_(S, t), all = function (f) { return S.teams.every(function (o) { return f(x_(S, o)); }); };
  if (req.kind === 'ready' && g.st === 'theme') { x.ready = true; return; }
  if (g.st !== 'play') return;
  if (req.kind === 'price' && r.type === 'price' && !x.val) {
    var v = (Array.isArray(req.val) ? req.val : []).slice(0, r.items.length).map(num_);
    if (v.length !== r.items.length || v.some(function (n) { return !n; })) fail_('숫자로 모두 적어 주세요.');
    x.val = v; if (all(function (o) { return o.val; })) g1settle_(S);
  } else if (req.kind === 'pick' && r.type === 'quiz' && g.sub === 'open' && !x.val) {
    if (r.items[g.k].slice(1).indexOf(req.val) < 0) fail_('보기에서 골라 주세요.');
    x.val = req.val; x.ms = r.sec * 1000 - left_(S); if (all(function (o) { return o.val; })) g1show_(S);
  } else if (req.kind === 'song' && r.type === 'song' && g.sub === 'open') {
    var s = squash_(String(req.val || '').slice(0, 60)); if (!s) fail_('노래 제목을 적어 주세요.');
    if (r.items[g.k].title.split('/').map(squash_).indexOf(s) >= 0) { x.hits = (x.hits || 0) + 1; g.won = t.id; g1show_(S); }
    else x.miss = String(req.val).trim().slice(0, 30);
  } else if (req.kind === 'buzz' && r.type === 'diff' && g.buzz.indexOf(t.id) < 0) g.buzz.push(t.id);
  else if (req.kind === 'stop' && r.type === 'stop' && x.ms == null) {
    var m = Math.round(Number(req.val)); if (!(m >= 0 && m < 600000)) return;
    x.ms = m; if (all(function (o) { return o.ms != null; })) g1settle_(S);
  }
}
/* ----- 진행자 버튼 ----- */
function g1host_(S, req) {
  var act = req.act, g = S.g1, R = g1rounds_(), r = R[g.i];
  if (act === 'g1reveal' && g.st === 'theme') g.st = 'reveal';
  else if (act === 'g1play' && g.st === 'reveal') {
    if (r.type === 'price' && r.items.some(function (it) { return !num_(it.answer); })) fail_('[게임 1 설정]에서 종가 정답을 먼저 넣어 주세요.');
    g.st = 'play'; g1item_(S, 0);
  } else if (act === 'g1close' && g.st === 'play') {
    if ((r.type === 'quiz' || r.type === 'song') && g.sub === 'open') g1show_(S); else g1settle_(S);
  }
  else if (act === 'g1item' && g.st === 'play' && g.sub === 'shown') { if (g.k + 1 < r.items.length) g1item_(S, g.k + 1); else g1settle_(S); }
  else if (act === 'g1wrong' && g.st === 'play') g.buzz.shift();
  else if (act === 'g1found' && g.st === 'play' && r.type === 'diff') {
    if (!g.buzz.length) fail_('먼저 [찾았다!]를 누른 팀이 있어야 해요.');
    var n = Number(req.n), who = g.buzz[0]; if (g.found[n]) return;
    var t = S.teams.filter(function (o) { return o.id === who; })[0]; if (!t) { g.buzz.shift(); return; }
    g.found[n] = who; x_(S, t).hits = (x_(S, t).hits || 0) + 1; g.buzz = [];
  } else if (act === 'g1marble' && g.st === 'play' && r.type === 'marble') { g.order = req.order; g1settle_(S); }
  else if (act === 'g1next' && g.st === 'result') { if (g.i + 1 < R.length) g1open_(S, g.i + 1); else { g.st = 'final'; } }
  else if (act === 'g1again' && g.st !== 'theme') { delete g.log[r.id]; g1open_(S, g.i); }
  else if (act === 'g1skip' && g.st !== 'final') { if (g.i + 1 < R.length) g1open_(S, g.i + 1); else g.st = 'final'; }
}
function g1view_(S, host) {
  var c = g1cfg_(), R = g1rounds_(), g = S.g1, r = R[g.i] || {}, o = { title: c.title, i: g.i, n: R.length, st: g.st, k: g.k, sub: g.sub, pid: g.pid };
  if (g.st === 'final') return o;
  o.theme = r.theme;
  if (g.st === 'theme') return o;
  o.type = r.type; o.name = r.name; o.desc = r.desc; o.sec = r.sec; o.pts = c.pts;
  if (g.st === 'play') {
    if (r.type === 'price') o.items = r.items.map(function (it) { return { label: it.label, unit: it.unit }; });
    if (r.type === 'quiz') { o.word = r.items[g.k][0]; o.options = mix_(r.items[g.k].slice(1)); o.kn = r.items.length; if (g.sub === 'shown') o.answer = r.items[g.k][1]; }
    if (r.type === 'song') {
      var m = r.items[g.k]; o.kn = r.items.length;
      if (g.sub === 'shown') { o.answer = m.title.split('/')[0].trim(); o.singer = m.singer; }
      if (host) { o.song = m.id; o.link = m.link || ''; }
    }
    if (r.type === 'diff') { o.buzz = g.buzz; if (host) { o.found = g.found; o.spots = r.spots; } }
    if (r.type === 'marble' && host) { o.count = r.count; o.last = r.last; }
    if (r.type === 'stop' && host) o.t0 = g.t0;
  }
  if (g.st === 'result') {
    o.win = g.log[r.id] || []; if (host) { o.detail = g.detail; o.lastRound = g.i + 1 >= R.length; }
    if (r.type === 'price') o.answer = r.items.map(function (it) { return it.label + ' ' + num_(it.answer).toLocaleString('ko-KR') + it.unit; }).join(', ');
  }
  return o;
}
/* 유튜브 링크에서 영상 번호와 시작 시간(초)을 꺼냅니다. */
function ytParse_(s) {
  try {
    var u = new URL(String(s || '').trim()), h = u.hostname.replace(/^(www|m|music)\./, ''), id = '';
    if (h === 'youtu.be') id = u.pathname.split('/')[1];
    else if (h === 'youtube.com' || h === 'youtube-nocookie.com') id = u.searchParams.get('v') || (u.pathname.match(/^\/(?:shorts|embed|live)\/([^/]+)/) || [])[1];
    if (!/^[\w-]{11}$/.test(id || '')) return null;
    var t = String(u.searchParams.get('t') || u.searchParams.get('start') || ''), m = t.match(/^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s?)?$/) || [];
    return { id: id, start: Math.min(36000, (Number(m[1]) || 0) * 3600 + (Number(m[2]) || 0) * 60 + (Number(m[3]) || 0)) };
  } catch (e) { return null; }
}
function g1check_(c) {
  var s = function (v, n) { return String(v == null ? '' : v).trim().slice(0, n); };
  var o = { title: s(c.title, 20) || '일단 나와!', pts: Math.max(1, Math.min(1000, Math.round(num_(c.pts)) || 10)), rounds: c.rounds.map(function (r) {
    var no = '[' + s(r.name, 30) + '] ', q = { id: r.id, type: r.type, on: !!r.on, theme: s(r.theme, 60), name: s(r.name, 30), desc: s(r.desc, 200) };
    if (!q.theme || !q.name) fail_('테마와 게임 이름을 모두 적어 주세요.');
    if (r.type === 'price') q.items = r.items.map(function (it) { return { label: s(it.label, 20), unit: s(it.unit, 6), answer: s(it.answer, 20) }; });
    if (r.type === 'marble') { q.count = Math.max(1, Math.min(10, Math.round(num_(r.count)) || 3)); q.last = !!r.last; }
    if (r.type === 'quiz') { q.sec = Math.max(5, Math.min(600, num_(r.sec) || 20)); q.items = r.items; if (!q.items.length || q.items.some(function (a) { return a.length < 3 || a.some(function (v) { return !v; }); })) fail_(no + '한 줄에 [단어 | 정답 | 오답 | 오답 | 오답] 순서로 적어 주세요.'); }
    if (r.type === 'song') {
      q.items = r.items.slice(0, 40).map(function (m) { return { id: s(m.id, 60), title: s(m.title, 80), singer: s(m.singer, 40), link: s(m.link, 300) }; }).filter(function (m) { return m.title || m.link || m.singer; });
      if (!q.items.length) fail_(no + '노래를 하나 이상 넣어 주세요.');
      q.items.forEach(function (m, i) { if (!squash_(m.title.split('/')[0])) fail_(no + (i + 1) + '번째 노래의 제목을 적어 주세요.'); if (m.link && !ytParse_(m.link)) fail_(no + m.title.split('/')[0] + ': 유튜브 영상 링크가 맞는지 확인해 주세요.'); });
    }
    if (r.type === 'diff') q.spots = (r.spots || []).slice(0, 5);
    if (r.type === 'stop') q.sec = Math.max(3, Math.min(120, num_(r.sec) || 17));
    return q;
  }) };
  if (!o.rounds.some(function (r) { return r.on; })) fail_('게임을 하나 이상 켜 주세요.');
  return o;
}
