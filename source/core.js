/* 휴대폰 화면 주소. https 주소만 받고 # 뒤는 버립니다. */
function cleanUrl_(u) {
  try {
    var x = new URL(String(u || '').trim());
    return x.protocol === 'https:' && x.hostname.indexOf('.') > 0 ? x.origin + x.pathname : '';
  } catch (e) { return ''; }
}

function api(req) {
  try { return handle_(req || {}); }
  catch (e) { return { error: e && e.user ? e.message : '잠시 문제가 생겼어요. 다시 시도해 주세요.' }; }
}

function fail_(msg) { var e = new Error(msg); e.user = true; throw e; }

function handle_(req) {
  if (req.op === 'poll') {
    var S = load_();
    if (req.v === S.v) return { same: true };
    return playerView_(S, req.tok);
  }
  if (req.op === 'join') return change_(function (S) { join_(S, req); return playerView_(S, req.tok); });
  if (req.op === 'submit') return change_(function (S) { submit_(S, req); return playerView_(S, req.tok); });
  if (req.op === 'g1') return change_(function (S) { g1play_(S, req); return playerView_(S, req.tok); });
  if (req.op === 'host') {
    if (String(req.pin) !== String(HOST_PIN)) return { badPin: true };
    if (req.act === 'poll') {
      var H = load_();
      return req.v === H.v ? { same: true } : hostView_(H);
    }
    if (req.act === 'questions') return { questions: questions_() };
    if (req.act === 'g1cfg') return { cfg: g1cfg_() };
    return change_(function (S) { hostAct_(S, req); return hostView_(S); });
  }
  fail_('알 수 없는 요청입니다.');
}

/* ----- 저장 ----- */
var MEM = {};
function readBig_(key) {
  if (!(key in MEM)) MEM[key] = localStorage.getItem('narak2_' + key);
  return MEM[key] ? JSON.parse(MEM[key]) : null;
}
function writeBig_(key, obj) {
  MEM[key] = JSON.stringify(obj);
  try { localStorage.setItem('narak2_' + key, MEM[key]); } catch (e) {}
}
function fresh_(v) { return { v: v || 1, phase: 'lobby', qi: 0, attempt: 1, seq: 0, teams: [], t: null, g1: null, played: false }; }
/* ----- 타이머 ----- */
function now_() { return Date.now(); }
function timer_(sec) { return { end: now_() + sec * 1000, left: null, sec: sec }; }
function left_(S) { return !S.t ? 0 : S.t.left !== null ? S.t.left : Math.max(0, S.t.end - now_()); }
/* 시간이 다 되면 마감합니다. 휴대폰이 적던 답을 보낼 수 있게 조금 기다립니다. */
function tick_() {
  var S = load_();
  if (!S.t || S.t.left !== null || now_() < S.t.end + 1500) return;
  change_(function (S) { if (S.phase === 'question') settle_(S, true); else if (S.phase === 'g1') g1show_(S); return {}; });
}
/* 진행자 화면을 새로 열면 타이머를 멈춰 둡니다. */
function pauseAfterReload_() {
  var S = load_();
  if (S.t && S.t.left === null) change_(function (S) { S.t.left = Math.max(10000, S.t.end - now_()); return {}; });
}
function at_(S) { return [S.phase, S.qi, S.attempt].concat(S.phase === 'g1' ? [S.g1.i, S.g1.st, S.g1.k, S.g1.sub, S.g1.pid] : []).join(':'); }
function load_() { return readBig_('state') || fresh_(1); }
function questions_() { return readBig_('questions') || DEFAULT_QUESTIONS; }
function change_(fn) {
  var S = load_(), before = JSON.stringify(S);
  S.v++;
  var out = fn(S);
  if (JSON.stringify(S) === before.replace('"v":' + (S.v - 1), '"v":' + S.v)) { S.v--; out.v = S.v; }
  else { writeBig_('state', S); changed_(S.v); }
  return out;
}

/* ----- 팀 ----- */
function squash_(s) {
  return String(s == null ? '' : s).normalize('NFKC').replace(/[\s\u200b\ufeff]+/g, '').toLowerCase();
}
function byTok_(S, tok) {
  if (!tok) return null;
  for (var i = 0; i < S.teams.length; i++) if (S.teams[i].tok === tok) return S.teams[i];
  return null;
}
function join_(S, req) {
  var tok = String(req.tok || ''), name = String(req.name || '').replace(/\s+/g, ' ').trim().slice(0, 14);
  if (tok.length < 12 || tok.length > 80) fail_('화면을 새로 열어 주세요.');
  if (byTok_(S, tok)) return;
  if (!name) fail_('팀 이름을 적어 주세요.');
  for (var i = 0; i < S.teams.length; i++) {
    if (squash_(S.teams[i].name) !== squash_(name)) continue;
    if (S.teams[i].tok) fail_('이미 접속한 팀 이름이에요. 다른 이름을 적어 주세요.');
    S.teams[i].tok = tok;
    return;
  }
  if (S.phase !== 'lobby' && S.phase !== 'teams' && S.phase !== 'hub') fail_('게임이 이미 시작됐어요. 진행자에게 말씀해 주세요.');
  if (S.teams.length >= 30) fail_('최대 30팀까지 참여할 수 있어요.');
  S.teams.push({ id: ++S.seq, tok: tok, name: name, score: 0, ans: null, ok: null });
}

/* ----- 채점: 띄어쓰기·대소문자·순서는 무시, 오타는 오답 ----- */
function items_(s) {
  return String(s).replace(/[，、\n]/g, ',').split(',').map(squash_).filter(function (x) { return x; });
}
function correct_(q, ans) {
  if (q.type === '객관식') return squash_(ans) === squash_(q.answer);
  var got = items_(ans), want = String(q.answer).split(',').map(function (a) {
    return a.split('/').map(squash_).filter(function (x) { return x; });
  }).filter(function (a) { return a.length; });
  if (got.length !== want.length) return false;
  if (q.ordered) return want.every(function (w, i) { return w.indexOf(got[i]) >= 0; });
  return want.every(function (w) {
    return got.filter(function (g) { return w.indexOf(g) >= 0; }).length === 1;
  });
}
function answerText_(q) {
  if (q.type === '객관식') return q.answer;
  return String(q.answer).split(',').map(function (a) {
    var p = a.split('/').map(function (x) { return x.trim(); });
    var sym = p.slice(1).filter(function (x) { return /^[A-Za-z0-9]+$/.test(x); });
    return p[0] + (sym.length ? '(' + sym.join(', ') + ')' : '');
  }).join(', ');
}

function submit_(S, req) {
  var t = byTok_(S, req.tok);
  if (!t) fail_('접속이 끊어졌어요. 팀 이름을 다시 적어 주세요.');
  if (S.phase !== 'question' || req.qi !== S.qi || req.attempt !== S.attempt) return;
  if (t.ans !== null) return;
  var a = String(req.ans == null ? '' : req.ans).trim().slice(0, 150);
  if (!a) fail_('답을 적어 주세요.');
  var q = questions_()[S.qi];
  if (q.type === '객관식' && q.options.indexOf(a) < 0) fail_('보기에서 골라 주세요.');
  t.ans = a;
  settle_(S, false);
}
/* 모두 냈으면 채점합니다. force 이면 안 낸 팀은 오답으로 처리합니다. */
function settle_(S, force) {
  if (S.phase !== 'question' || !S.teams.length) return;
  if (!force && S.teams.some(function (t) { return t.ans === null; })) return;
  var q = questions_()[S.qi], any = false;
  S.teams.forEach(function (t) { t.ok = t.ans !== null && correct_(q, t.ans); any = any || t.ok; });
  S.phase = any ? 'reveal' : 'nobody'; S.t = null;
  if (any && !q.practice) S.teams.forEach(function (t) { if (t.ok) t.score++; });
}
function ask_(S, qi, attempt) {
  S.phase = 'question'; S.qi = qi; S.attempt = attempt;
  S.teams.forEach(function (t) { t.ans = null; t.ok = null; });
  S.t = timer_(questions_()[qi].sec || 60);
}

/* ----- 진행자 ----- */
function hostAct_(S, req) {
  var act = req.act, Q = questions_();
  if (act === 'remove') {
    S.teams = S.teams.filter(function (t) { return t.id !== req.id; });
    settle_(S, false);
    return;
  }
  if (act === 'release') {
    S.teams.forEach(function (t) { if (t.id === req.id) t.tok = null; });
    return;
  }
  if (act === 'reset') {
    var f = fresh_(S.v);
    f.seq = S.seq;
    Object.keys(f).forEach(function (k) { S[k] = f[k]; });
    return;
  }
  if (act === 'home') { if (S.phase !== 'lobby') { S.phase = 'hub'; S.t = null; } return; }
  if (act === 'adj') { S.teams.forEach(function (t) { if (t.id === req.id) t.adj = (t.adj || 0) + req.d; }); return; }
  if (act === 'g1save') {
    if (S.phase === 'g1' && S.g1.st !== 'theme' && S.g1.st !== 'reveal') fail_('게임 중에는 바꿀 수 없어요. 이 라운드가 끝난 뒤에 고쳐 주세요.');
    var was = g1rounds_().length, cfg = g1check_(req.cfg);
    if (S.phase === 'g1' && cfg.rounds.filter(function (r) { return r.on; }).length !== was) fail_('게임을 켜고 끄는 것은 게임 1을 시작하기 전에만 할 수 있어요.');
    writeBig_('g1', cfg); return;
  }
  if (act === 'setTimes') {
    writeBig_('questions', Q.map(function (q, i) { var c = JSON.parse(JSON.stringify(q)); c.sec = sec_(req.secs[i]); return c; }));
    return;
  }
  if (act === 'pause' && S.t) { if (S.t.left === null) S.t.left = left_(S); else { S.t.end = now_() + S.t.left; S.t.left = null; } return; }
  if (act === 'more' && S.t) { if (S.t.left === null) S.t.end = Math.max(now_(), S.t.end) + req.d * 1000; else S.t.left = Math.max(1000, S.t.left + req.d * 1000); return; }
  if (act === 'g1toggle' && S.phase === 'g1' && S.g1.st === 'result') {
    var id = g1rounds_()[S.g1.i].id, w = S.g1.log[id], p = w.indexOf(req.id);
    if (p < 0) w.push(req.id); else w.splice(p, 1);
    return;
  }
  if (act === 'saveQuestions') {
    if (S.phase !== 'lobby' && S.phase !== 'teams' && S.phase !== 'hub') fail_('문제는 게임을 시작하기 전에만 고칠 수 있어요.');
    writeBig_('questions', checkQuestions_(req.questions));
    return;
  }
  if (act === 'setUrl') {
    var u = cleanUrl_(req.url);
    if (!u) fail_('https:// 로 시작하는 주소를 붙여 넣어 주세요.');
    writeBig_('joinUrl', { url: u });
    return;
  }
  /* 두 번 눌러서 단계를 건너뛰는 일을 막습니다. */
  if (req.at !== at_(S)) return;
  if (S.phase === 'g1' && act !== 'hub') { g1host_(S, req); return; }
  if (act === 'teams' && S.phase === 'lobby') {
    if (!S.teams.length) fail_('아직 접속한 팀이 없어요.');
    S.phase = 'teams';
  } else if (act === 'lobby' && S.phase === 'teams') S.phase = 'lobby';
  else if (act === 'hub' && (S.phase === 'teams' || S.phase === 'final' || (S.phase === 'g1' && S.g1.st === 'final'))) S.phase = 'hub';
  else if (act === 'g1start' && S.phase === 'hub') {
    if (!S.teams.length) fail_('아직 접속한 팀이 없어요.');
    S.g1 = null; S.teams.forEach(function (t) { t.adj = 0; }); g1open_(S, 0);
  } else if (act === 'start' && S.phase === 'hub') {
    if (!S.teams.length) fail_('아직 접속한 팀이 없어요.');
    S.teams.forEach(function (t) { t.score = 0; }); S.played = true;
    ask_(S, 0, 1);
  } else if (act === 'close' && S.phase === 'question') settle_(S, true);
  else if (act === 'retry' && S.phase === 'nobody') ask_(S, S.qi, S.attempt + 1);
  else if (act === 'giveup' && S.phase === 'nobody') S.phase = 'reveal';
  else if (act === 'next' && S.phase === 'reveal') {
    if (S.qi + 1 < Q.length) ask_(S, S.qi + 1, 1); else S.phase = 'final';
  }
}
function sec_(v) { return Math.max(5, Math.min(600, Math.round(Number(v)) || 60)); }
function checkQuestions_(list) {
  if (!Array.isArray(list) || !list.length || list.length > 60) fail_('문제가 1개 이상 있어야 해요.');
  return list.map(function (q, i) {
    var no = (i + 1) + '번째 문제: ', o = {
      type: q.type === '객관식' ? '객관식' : '주관식', practice: !!q.practice,
      text: String(q.text || '').trim().slice(0, 300), hint: String(q.hint || '').trim().slice(0, 200),
      answer: String(q.answer || '').trim().slice(0, 500), ordered: !!q.ordered, sec: sec_(q.sec)
    };
    if (!o.text) fail_(no + '질문이 비어 있어요.');
    if (!squash_(o.answer.replace(/[,/]/g, ''))) fail_(no + '정답이 비어 있어요.');
    if (o.type === '객관식') {
      o.options = (q.options || []).map(function (x) { return String(x).trim().slice(0, 80); }).filter(function (x) { return x; });
      if (o.options.length < 2) fail_(no + '보기가 2개 이상 있어야 해요.');
      if (o.options.indexOf(o.answer) < 0) fail_(no + '정답이 보기 중 하나와 똑같아야 해요.');
    }
    return o;
  });
}

/* ----- 화면에 보낼 내용. 정답은 공개 단계에서만 나갑니다. ----- */
function base_(S) {
  var Q = questions_(), out = { v: S.v, phase: S.phase, qi: S.qi, attempt: S.attempt }, q = Q[S.qi];
  if (S.phase === 'question' || S.phase === 'nobody' || S.phase === 'reveal') {
    var extra = Q.slice(0, S.qi + 1).filter(function (x) { return x.practice; }).length;
    out.q = { type: q.type, text: q.text, hint: q.hint || '', options: q.type === '객관식' ? q.options : null,
      practice: !!q.practice, no: S.qi + 1 - extra, total: Q.filter(function (x) { return !x.practice; }).length };
    if (S.phase === 'reveal') { out.q.answer = answerText_(q); out.q.last = S.qi + 1 >= Q.length; }
  }
  if (S.t) out.t = { left: left_(S), paused: S.t.left !== null };
  return out;
}
function rankOf_(S, t) { return 1 + S.teams.filter(function (x) { return x.score > t.score; }).length; }
function hostView_(S) {
  var out = base_(S), saved = S.phase === 'lobby' ? readBig_('joinUrl') : null, show = S.phase === 'reveal', done = S.phase === 'final';
  out.at = at_(S); out.played = S.played; out.played1 = !!S.g1;
  if (S.phase === 'g1') out.g1 = g1view_(S, true);
  out.teams = S.teams.map(function (t) {
    var r = { id: t.id, name: t.name, on: !!t.tok, done: t.ans !== null, score: t.score, rank: rankOf_(S, t) };
    if (S.g1) r.pts = g1pts_(S, t);
    if (S.phase === 'g1') { var x = S.g1.x[t.id] || {}; r.ready = !!x.ready; r.sent = !!x.val || x.ms != null && out.g1.type === 'stop'; r.hits = x.hits || 0; r.miss = x.miss || ''; r.ok = out.g1.sub === 'shown' && (x.ok || S.g1.won === t.id); }
    if (show) { r.ans = t.ans; r.ok = t.ok; }
    return r;
  });
  if (saved) out.joinUrl = saved.url;
  if (done) out.total = questions_().filter(function (x) { return !x.practice; }).length;
  return out;
}
function playerView_(S, tok) {
  var out = base_(S), t = byTok_(S, tok);
  if (!t) return { v: S.v, phase: S.phase, me: null };
  out.me = { name: t.name, ans: t.ans, score: t.score };
  if (S.phase === 'reveal') out.me.ok = t.ok;
  if (S.phase === 'g1') {
    out.g1 = g1view_(S, false); var x = S.g1.x[t.id] || {};
    out.me.g = { ready: !!x.ready, val: x.val || null, ms: x.ms, miss: x.miss || null, ok: out.g1.sub === 'shown' && !!(x.ok || S.g1.won === t.id),
      buzz: S.g1.buzz.indexOf(t.id), pts: g1pts_(S, t), rank: 1 + S.teams.filter(function (o) { return g1pts_(S, o) > g1pts_(S, t); }).length, win: out.g1.win ? out.g1.win.indexOf(t.id) >= 0 : false };
    delete out.g1.win; delete out.g1.buzz;
  }
  if (S.phase === 'reveal' || S.phase === 'final') { out.me.rank = rankOf_(S, t); out.teamCount = S.teams.length; }
  return out;
}

