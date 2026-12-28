/* 중계: 공개 MQTT 서버 여러 곳에 동시에 연결해 한 곳이 멈춰도 이어집니다.
   내용은 모두 QR에 든 열쇠로 암호화(AES-GCM)하므로 중계 서버는 읽을 수 없습니다. */
const BROKERS = ['wss://mqtt.eclipseprojects.io:443/mqtt', 'wss://broker.emqx.io:8084/mqtt', 'wss://broker.hivemq.com:8884/mqtt', 'wss://test.mosquitto.org:8081/mqtt'];
const utf = new TextEncoder(), unutf = new TextDecoder();
const rnd = n => Array.from(crypto.getRandomValues(new Uint8Array(n)), b => b.toString(16).padStart(2, '0')).join('');
const b64 = u => btoa(String.fromCharCode.apply(null, u)).replace(/[+]/g, '-').replace(/[/]/g, '_').replace(/=/g, '');
const unb64 = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));

function packet(head, parts) {
  let n = 0; parts.forEach(p => { n += p.length; });
  const len = []; let x = n;
  do { let b = x % 128; x = Math.floor(x / 128); if (x) b |= 128; len.push(b); } while (x);
  const out = new Uint8Array(1 + len.length + n); out[0] = head; out.set(len, 1);
  let at = 1 + len.length; parts.forEach(p => { out.set(p, at); at += p.length; });
  return out;
}
const str = s => { const u = utf.encode(s); return [Uint8Array.of(u.length >> 8, u.length & 255), u]; };

/* 서버 하나와의 연결. 끊기면 스스로 다시 붙습니다. */
function link(url, topics, onMsg, onState) {
  let ws, buf = new Uint8Array(0), ping, retry, wait = 1000, seen = 0, up = false;
  const set = v => { if (up !== v) { up = v; onState(); } };
  const down = w => { if (w !== ws) return; ws = null; clearInterval(ping); set(false); clearTimeout(retry); retry = setTimeout(open, wait); wait = Math.min(wait * 1.7, 12000); };
  function open() {
    clearTimeout(retry);
    let w; try { w = new WebSocket(url, 'mqtt'); } catch (e) { return; }
    ws = w; buf = new Uint8Array(0); w.binaryType = 'arraybuffer'; seen = Date.now();
    const slow = setTimeout(() => { if (!up && w === ws) { try { w.close(); } catch (e) {} down(w); } }, 9000);
    w.onopen = () => w.send(packet(0x10, [].concat(str('MQTT'), [Uint8Array.of(4, 2, 0, 40)], str('nq' + rnd(9)))));
    w.onmessage = e => {
      if (w !== ws) return; seen = Date.now();
      const add = new Uint8Array(e.data), all = new Uint8Array(buf.length + add.length); all.set(buf); all.set(add, buf.length); buf = all;
      while (buf.length > 1) {
        let n = 0, m = 1, i = 1, b;
        do { if (i >= buf.length) return; b = buf[i++]; n += (b & 127) * m; m *= 128; } while (b & 128 && i < 5);
        if (buf.length < i + n) return;
        const type = buf[0] >> 4, qos = buf[0] >> 1 & 3, body = buf.slice(i, i + n); buf = buf.slice(i + n);
        if (type === 2) {
          if (body[1] !== 0) { w.close(); return; }
          w.send(packet(0x82, [Uint8Array.of(0, 1)].concat(...topics.map(t => str(t).concat([Uint8Array.of(0)])))));
        } else if (type === 9) {
          clearTimeout(slow); wait = 1000; set(true);
          clearInterval(ping);
          ping = setInterval(() => { if (Date.now() - seen > 45000) { w.close(); down(w); } else if (w.readyState === 1) w.send(Uint8Array.of(0xc0, 0)); }, 18000);
        } else if (type === 3) {
          const t = body[0] << 8 | body[1];
          onMsg(unutf.decode(body.slice(2, 2 + t)), body.slice(2 + t + (qos ? 2 : 0)));
        }
      }
    };
    w.onclose = w.onerror = () => { clearTimeout(slow); down(w); };
  }
  open();
  return {
    get up() { return up; },
    send(topic, data) { if (up && ws.readyState === 1) { ws.send(packet(0x30, str(topic).concat([data]))); return true; } return false; },
    wake() { if (!ws) { wait = 1000; open(); } else if (Date.now() - seen > 25000) { const w = ws; try { w.close(); } catch (e) {} wait = 300; down(w); } }
  };
}

/* 암호화된 방 하나 */
async function room(keyText, subs, onMsg, onState) {
  const raw = unb64(keyText);
  const key = await crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['encrypt', 'decrypt']);
  const h = new Uint8Array(await crypto.subtle.digest('SHA-256', raw));
  const base = 'nq/' + b64(h).slice(0, 24) + '/';
  const links = BROKERS.map(u => link(u, subs.map(s => base + s), async (topic, data) => {
    let msg;
    try { msg = JSON.parse(unutf.decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: data.slice(0, 12), additionalData: utf.encode(topic) }, key, data.slice(12)))); } catch (e) { return; }
    onMsg(topic.slice(base.length), msg);
  }, () => onState(links.filter(l => l.up).length)));
  const wake = () => { if (!document.hidden) links.forEach(l => l.wake()); };
  document.addEventListener('visibilitychange', wake); addEventListener('online', wake); addEventListener('pageshow', wake);
  return {
    async send(sub, msg) {
      const iv = crypto.getRandomValues(new Uint8Array(12)), topic = base + sub;
      const c = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv: iv, additionalData: utf.encode(topic) }, key, utf.encode(JSON.stringify(msg))));
      const out = new Uint8Array(12 + c.length); out.set(iv); out.set(c, 12);
      return links.filter(l => l.send(topic, out)).length;
    }
  };
}
async function stayAwake() { try { if (!document.hidden) await navigator.wakeLock.request('screen'); } catch (e) {} }
document.addEventListener('visibilitychange', stayAwake); document.addEventListener('click', stayAwake);
