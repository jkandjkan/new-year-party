/* ================= 마블 룰렛 ================= */
/* 물리 계산만 하는 부분. 화면 없이도 돌릴 수 있습니다. */
function makeRace(balls, rnd01) {
  const W = 640, segs = [], pegs = [], spins = [];
  const seg = (x1, y1, x2, y2) => segs.push({ x1: x1, y1: y1, x2: x2, y2: y2 });
  let y = 260;
  const funnel = (gap, h, at) => { seg(0, y, at - gap / 2, y + h); seg(W, y, at + gap / 2, y + h); y += h + 60; };
  const field = (rows, dy) => { for (let r = 0; r < rows; r++) { const o = r % 2 ? 40 : 0; for (let x = o; x <= W; x += 80) pegs.push({ x: x, y: y, r: 9, k: .55 }); y += dy; } y += 40; };
  const spinRow = (xs, len, v) => { xs.forEach((x, i) => spins.push({ x: x, y: y + len, l: len, a: i, w: i % 2 ? -v : v })); y += len * 2 + 50; };
  field(6, 72); funnel(110, 170, 320); spinRow([320], 120, 2.4); spinRow([150, 490], 105, 3);
  for (let i = 0; i < 4; i++) { if (i % 2) seg(W, y, 190, y + 110); else seg(0, y, W - 190, y + 110); y += 175; }
  field(5, 74); funnel(100, 190, 220);
  for (let i = 0; i < 9; i++) pegs.push({ x: 80 + (i * 197) % 500, y: y + 30 + i * 62, r: 26, k: 1.15 }); y += 640;
  spinRow([110, 320, 530], 88, 3.4); field(4, 74); funnel(76, 210, 420); spinRow([420], 92, 4.2); y += 120;
  const finish = y;
  const B = balls.map((b, i) => Object.assign({ x: 60 + (i % 12) * 47 + rnd01() * 8, y: 40 + Math.floor(i / 12) * 32 + rnd01() * 6, vx: (rnd01() - .5) * 60, vy: 0, r: 13, best: 0, idle: 0, done: 0 }, b));
  for (let i = B.length - 1; i > 0; i--) { const j = Math.floor(rnd01() * (i + 1)), a = B[i].x, c = B[i].y; B[i].x = B[j].x; B[i].y = B[j].y; B[j].x = a; B[j].y = c; }
  const order = [];
  function hitSeg(b, x1, y1, x2, y2, k, mvx, mvy) {
    const dx = x2 - x1, dy = y2 - y1, u = Math.max(0, Math.min(1, ((b.x - x1) * dx + (b.y - y1) * dy) / (dx * dx + dy * dy)));
    const px = x1 + dx * u, py = y1 + dy * u; let nx = b.x - px, ny = b.y - py; const d = Math.hypot(nx, ny), R = b.r + 5;
    if (d >= R || d === 0) return;
    nx /= d; ny /= d; b.x = px + nx * R; b.y = py + ny * R;
    const sx = mvx ? mvx(px, py) : 0, sy = mvy ? mvy(px, py) : 0, vn = (b.vx - sx) * nx + (b.vy - sy) * ny;
    if (vn < 0) { b.vx -= (1 + k) * vn * nx; b.vy -= (1 + k) * vn * ny; }
  }
  function step(dt) {
    spins.forEach(s => { s.a += s.w * dt; });
    for (const b of B) {
      if (b.done) continue;
      b.vy += 620 * dt; const damp = 1 - .28 * dt; b.vx *= damp; b.vy *= damp; b.x += b.vx * dt; b.y += b.vy * dt;
      if (b.x < b.r) { b.x = b.r; b.vx = Math.abs(b.vx) * .6; } if (b.x > W - b.r) { b.x = W - b.r; b.vx = -Math.abs(b.vx) * .6; }
      for (const p of pegs) {
        const dx = b.x - p.x, dy = b.y - p.y, R = b.r + p.r; if (dx > R || dx < -R || dy > R || dy < -R) continue;
        const d = Math.hypot(dx, dy) || .01; if (d >= R) continue;
        const nx = dx / d, ny = dy / d, vn = b.vx * nx + b.vy * ny; b.x = p.x + nx * R; b.y = p.y + ny * R;
        if (vn < 0) { b.vx -= (1 + p.k) * vn * nx; b.vy -= (1 + p.k) * vn * ny; } b.vx += (rnd01() - .5) * 26;
      }
      for (const s of segs) if (b.y > s.y1 - 30 && b.y < s.y2 + 30) hitSeg(b, s.x1, s.y1, s.x2, s.y2, .3);
      for (const s of spins) if (Math.abs(b.y - s.y) < s.l + 30) { const c = Math.cos(s.a) * s.l, q = Math.sin(s.a) * s.l; hitSeg(b, s.x - c, s.y - q, s.x + c, s.y + q, .35, (px, py) => -s.w * (py - s.y), (px, py) => s.w * (px - s.x)); }
      if (b.y > b.best + 24) { b.best = b.y; b.idle = 0; } else if ((b.idle += dt) > 2.2) { b.idle = 1; b.vx = (rnd01() - .5) * 620; b.vy = -160 - rnd01() * 200; }
      if (b.y > finish) { b.done = order.push(b); }
    }
    for (let i = 0; i < B.length; i++) for (let j = i + 1; j < B.length; j++) {
      const a = B[i], b = B[j]; if (a.done || b.done) continue; const dx = b.x - a.x, dy = b.y - a.y, R = a.r + b.r; if (dx > R || dx < -R || dy > R || dy < -R) continue;
      const d = Math.hypot(dx, dy) || .01; if (d >= R) continue; const nx = dx / d, ny = dy / d, o = (R - d) / 2; a.x -= nx * o; a.y -= ny * o; b.x += nx * o; b.y += ny * o;
      const v = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny; if (v < 0) { const m = v * .9; a.vx += m * nx; a.vy += m * ny; b.vx -= m * nx; b.vy -= m * ny; }
    }
  }
  return { W: W, H: finish, segs: segs, pegs: pegs, spins: spins, balls: B, order: order, step: step };
}
/* 순위를 팀 순서로 바꿉니다. last 이면 구슬이 마지막까지 남은 팀이 1등입니다. */
function raceTeams(order, last) {
  const seen = []; (last ? order.slice().reverse() : order).forEach(b => { if (seen.indexOf(b.team) < 0) seen.push(b.team); });
  return seen;
}
let raceOn = null;
function closeRace() { if (raceOn) { raceOn.stop = true; raceOn.el.remove(); raceOn = null; } }
function openRace(T, count, last, onDone) {
  closeRace();
  const el = document.createElement('div'); el.className = 'race';
  el.innerHTML = '<canvas></canvas><div class="rk"><h2>' + (last ? '마지막까지 남으면 승리' : '먼저 도착하면 승리') + '</h2><ol></ol></div><button class="rskip">결과 바로 보기</button><div class="rgo"><button class="go">출발!</button></div>';
  document.body.append(el);
  const me = raceOn = { el: el, stop: false }, cv = el.querySelector('canvas'), cx = cv.getContext('2d'), list = el.querySelector('ol'), go = el.querySelector('.rgo');
  const balls = []; for (let k = 0; k < count; k++) T.forEach((t, i) => balls.push({ team: t.id, name: t.name, c: COLORS[i % COLORS.length] }));
  const W = makeRace(balls, Math.random); let run = false, cam = 0, prev = 0, acc = 0, listAt = 0, over = 0;
  go.firstChild.onclick = () => { go.hidden = true; run = true; };
  const left = () => W.balls.filter(b => !b.done).sort((a, b) => b.y - a.y);
  const ended = L => W.order.length >= (last ? W.balls.length : 1) || (last && L.length && new Set(L.map(b => b.team)).size === 1);
  /* 남은 경주를 화면 없이 끝까지 계산해서 바로 결과로 갑니다. 구슬이 가던 길 그대로라 결과를 새로 뽑는 것이 아닙니다. */
  el.querySelector('.rskip').onclick = () => {
    if (me.stop) return; me.stop = true;
    for (let i = 0; i < 240 * 240 && !ended(left()); i++) W.step(1 / 240);
    onDone(raceTeams(W.order.concat(left()), last));
  };
  function frame(now) {
    if (me.stop) return;
    const w = cv.clientWidth, h = cv.clientHeight, d = Math.min(2, devicePixelRatio || 1); if (cv.width !== Math.round(w * d)) { cv.width = Math.round(w * d); cv.height = Math.round(h * d); }
    acc += Math.min(.05, (now - prev) / 1000 || 0); prev = now;
    if (run) while (acc > 1 / 240) { W.step(1 / 240); acc -= 1 / 240; } else acc = 0;
    const alive = left(), s = Math.min(w / W.W, h / 760) * d, vh = cv.height / s;
    const end = ended(alive);
    const f = end && !last ? W.order[0] : last ? alive[alive.length - 1] : alive[0];
    const aim = Math.max(-40, Math.min(W.H - vh + 120, (f ? f.y : W.H) - vh * .5)); cam += (aim - cam) * .07;
    cx.setTransform(1, 0, 0, 1, 0, 0); cx.fillStyle = '#2b070b'; cx.fillRect(0, 0, cv.width, cv.height);
    cx.setTransform(s, 0, 0, s, (cv.width - W.W * s) / 2, -cam * s); cx.fillStyle = '#e2321c'; cx.fillRect(0, cam, W.W, vh);
    cx.fillStyle = '#fff'; for (let i = 0; i < 16; i++) for (let j = 0; j < 2; j++) { cx.fillStyle = (i + j) % 2 ? '#fff' : '#2b070b'; cx.fillRect(i * 40, W.H + 14 + j * 20, 40, 20); }
    cx.lineCap = 'round'; cx.lineWidth = 10; cx.strokeStyle = '#2b070b'; W.segs.forEach(g => { cx.beginPath(); cx.moveTo(g.x1, g.y1); cx.lineTo(g.x2, g.y2); cx.stroke(); });
    cx.strokeStyle = '#fff4dc'; W.spins.forEach(g => { const a = Math.cos(g.a) * g.l, b = Math.sin(g.a) * g.l; cx.beginPath(); cx.moveTo(g.x - a, g.y - b); cx.lineTo(g.x + a, g.y + b); cx.stroke(); });
    W.pegs.forEach(p => { cx.fillStyle = p.r > 20 ? '#ffcf1f' : '#fff4dc'; cx.beginPath(); cx.arc(p.x, p.y, p.r, 0, 7); cx.fill(); });
    cx.textAlign = 'center'; cx.font = '900 17px "Noto Sans KR",sans-serif'; cx.lineWidth = 4;
    W.balls.forEach(b => { if (b.done) return; cx.fillStyle = b.c; cx.strokeStyle = '#2b070b'; cx.lineWidth = 3; cx.beginPath(); cx.arc(b.x, b.y, b.r, 0, 7); cx.fill(); cx.stroke(); cx.lineWidth = 5; cx.strokeText(b.name, b.x, b.y - 19); cx.fillStyle = '#fff'; cx.fillText(b.name, b.x, b.y - 19); });
    if (now - listAt > 200) { listAt = now; const seq = W.order.concat(alive); list.innerHTML = raceTeams(seq, last).map(id => { const t = T.find(o => o.id === id); return '<li><i style="background:' + COLORS[T.indexOf(t) % COLORS.length] + '"></i>' + esc(t.name) + '</li>'; }).join(''); }
    if (end && !over) {
      over = 1; const rank = raceTeams(W.order.concat(alive), last), win = T.find(t => t.id === rank[0]);
      setTimeout(() => { if (me.stop) return; go.hidden = false; go.innerHTML = '<div class="big">' + esc(win.name) + '</div><p>' + (last ? '마지막까지 살아남았습니다!' : '가장 먼저 도착했습니다!') + '</p><button class="go">결과 확인</button>'; go.querySelector('button').onclick = () => onDone(rank); }, 1100);
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
