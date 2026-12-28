const app = document.getElementById('app'), net = document.getElementById('net'), dlg = document.getElementById('dlg');
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const store = {
  get(k) { try { return localStorage.getItem(k); } catch (e) { return mem[k] || null; } },
  set(k, v) { mem[k] = v; try { localStorage.setItem(k, v); } catch (e) {} }
}, mem = {};
const NUM = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];
const COLORS = ['#2f4bd8', '#2fb5a0', '#ff9ab0', '#5aa7f0', '#fff4dc', '#f58a2a', '#b48be0', '#9ccf3c', '#e8a27c', '#7fd6e8'];

/* 캐릭터: 표정 calm / happy / shock */
function guy(i, mood) {
  const c = COLORS[i % COLORS.length], k = '#2b070b';
  const eyes = mood === 'shock'
    ? '<path d="M34 40l10 10m0-10l-10 10M56 40l10 10m0-10l-10 10" stroke="' + k + '" stroke-width="4" stroke-linecap="round"/>'
    : mood === 'happy'
    ? '<path d="M33 47q6-9 12 0M55 47q6-9 12 0" stroke="' + k + '" stroke-width="4" fill="none" stroke-linecap="round"/>'
    : '<circle cx="39" cy="45" r="5" fill="' + k + '"/><circle cx="61" cy="45" r="5" fill="' + k + '"/>';
  const mouth = mood === 'shock' ? '<ellipse cx="50" cy="65" rx="6" ry="8" fill="' + k + '"/>'
    : mood === 'happy' ? '<path d="M38 57q12 18 24 0z" fill="' + k + '"/>'
    : '<path d="M43 61q7 5 14 0" stroke="' + k + '" stroke-width="4" fill="none" stroke-linecap="round"/>';
  const arms = mood === 'calm' ? 'M22 66q-11 8-9 20M78 66q11 8 9 20' : 'M22 64q-14-8-14-26M78 64q14-8 14-26';
  return '<svg viewBox="0 0 100 120" preserveAspectRatio="xMidYMax meet" aria-hidden="true">'
    + '<path d="' + arms + '" stroke="' + c + '" stroke-width="10" fill="none" stroke-linecap="round"/>'
    + '<path d="M38 98v17M62 98v17" stroke="' + k + '" stroke-width="10" stroke-linecap="round"/>'
    + '<path d="M20 52q0-38 30-38t30 38v34q0 17-17 17H37q-17 0-17-17z" fill="' + c + '"/>'
    + '<path d="M66 18q14 9 14 34v34q0 17-17 17h-6q13-4 13-22V48q0-20-4-30z" fill="' + k + '" opacity=".16"/>'
    + eyes + mouth + '</svg>';
}

let misses = 0;
function online(ok) {
  misses = ok ? 0 : misses + 1;
  if (misses >= 2) { net.textContent = '연결이 불안정해요. 다시 연결하는 중…'; net.hidden = false; net.dataset.k = 'net'; }
  else if (net.dataset.k === 'net') { net.hidden = true; net.dataset.k = ''; }
}
let toastT;
function toast(t) { net.textContent = t; net.hidden = false; net.dataset.k = 'toast'; clearTimeout(toastT); toastT = setTimeout(() => { if (net.dataset.k === 'toast') net.hidden = true; }, 3500); }
let stopLoop = () => {}, poke = () => {};
function loop(fn, ms) {
  let live = true, t, running = false, again = false;
  const go = async () => {
    if (!live) return;
    if (running) { again = true; return; }
    clearTimeout(t); running = true; again = false;
    try { await fn(); online(true); } catch (e) { online(false); }
    running = false;
    if (live) t = setTimeout(go, again ? 50 : ms);
  };
  stopLoop(); stopLoop = () => { live = false; clearTimeout(t); };
  poke = go;
  go();
}

let holdT;
function tags(q) {
  return '<div><span class="tag">' + (q.practice ? '연습 문제' : '문제 ' + q.no + ' / ' + q.total) + '</span><span class="tag">' + q.type + '</span></div>';
}
