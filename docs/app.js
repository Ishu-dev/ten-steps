import { defaults, job, play } from './odds.js';
const $ = id => document.getElementById(id), el = (t, x) => { const e = document.createElement(t); if (x != null) e.textContent = x; return e; }, still = matchMedia('(prefers-reduced-motion:reduce)').matches;
const o = { ...defaults }, pc = v => Math.round(v * 100) + '%', of100 = v => { const n = v * 100; return n > 0 && n < 1 ? 'under 1' : n > 99 && n < 100 ? 'over 99' : String(Math.round(n)); };
const knobs = { right: ['Each step is right', .5, 1, .005, v => (v * 100).toFixed(v * 1000 % 10 > .01 && v * 1000 % 10 < 9.99 ? 1 : 0) + '%', 'main'], steps: ['Steps in a job', 1, 20, 1, String, 'main'], catches: ['Mistakes the check catches', 0, 1, .05, pc, 'more'], retries: ['Extra tries after a catch', 0, 5, 1, String, 'more'], repeat: ['Mistakes that come back every time', 0, 1, .05, pc, 'more'], alarm: ['Good work it sends back', 0, .3, .01, pc, 'more'] };
const sets = { 'Plain agent': {}, 'Better model': { right: .98 }, 'Check, then stop': { check: true, retries: 0 }, 'Check and retry': { check: true } };
for (const [k, [name, min, max, stepBy, , where]] of Object.entries(knobs)) { const d = el('div'), h = el('div'), l = el('label', name), v = el('output'), r = el('input'); d.className = 'knob'; Object.assign(r, { type: 'range', id: k, min, max, step: stepBy }); l.htmlFor = k; v.id = k + '-v'; v.htmlFor = k; r.oninput = () => { o[k] = +r.value; changed(); }; h.append(l, v); d.append(h, r); $(where).append(d); }
for (const [n, s] of Object.entries(sets)) { const b = el('button', n); b.type = 'button'; b.onclick = () => { Object.assign(o, defaults, s); changed(0); }; $('sets').append(b); }
$('check').onchange = e => { o.check = e.target.checked; changed(0); };

let timer; function changed(wait = 260) {
  for (const k in knobs) { $(k).value = o[k]; $(k + '-v').textContent = knobs[k][4](o[k]); } $('check').checked = o.check; $('more').hidden = !o.check;
  const j = job(o), span = (c, t) => { const s = el('span', t); s.className = c; return s; };
  $('say').replaceChildren('Of 100 jobs, ', span('g', `${of100(j.right)} come out right`), ', ', span('r', `${of100(j.wrong)} are wrong and nobody notices`), ...(o.check ? [', and ', span('s', `${of100(j.stopped)} stop and ask for help`)] : []), '.');
  const none = job({ ...o, check: false }); $('note').textContent = !o.check ? `${knobs.right[4](o.right)} right, ${o.steps} time${o.steps === 1 ? '' : 's'} in a row: ${o.right.toFixed(3).replace(/0+$/, '').replace(/\.$/, '')} to the power ${o.steps} is ${j.right.toFixed(2)}.` : `Without checks: ${of100(none.right)} right, ${of100(none.wrong)} wrong and unnoticed. This uses about ${j.tries.toFixed(1)} tries a job, and a check on each.`;
  [...$('sets').children].forEach(b => { const s = { ...defaults, ...sets[b.textContent] }; b.setAttribute('aria-pressed', Object.keys(defaults).every(k => s[k] === o[k])); });
  clearTimeout(timer); timer = setTimeout(roll, wait);
}

// ---------- the marble run
const cv = $('c'), g = cv.getContext('2d'); let W = 0, H = 0, R = 9, lay, marbles = [], jars, t = 0, dirty = true, blink = [];
const wood = ['#e8402f', '#ffd23f', '#2f8fe0', '#24b07e', '#ff8a3c'], glass = { good: ['#8ff0cd', '#1fa37a', '#0b6046'], bad: ['#ff9c9c', '#dc2f3f', '#7d0a1a'], stop: ['#ffe7a1', '#e39a13', '#7e4e00'] };
function layout() {
  const dpr = Math.min(2, devicePixelRatio); W = cv.clientWidth; H = cv.clientHeight; if (W < 200 || H < 300) return false; cv.width = W * dpr; cv.height = H * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0);
  const per = W < 560 ? 4 : 5, rows = Math.ceil(o.steps / per), top = W < 560 ? 74 : 66, jarH = Math.min(250, H * (rows > 2 ? .27 : .36)), jarY = H - jarH - 44, room = jarY - top - 34, drop = Math.min(170, room / rows), pad = 40, pitch = (W - pad * 2) / per, tilt = Math.min(20, drop * .13); R = Math.max(5.5, Math.min(11, drop * .1, pitch * .085));
  const gates = []; for (let i = 0; i < o.steps; i++) { const r = Math.floor(i / per), c = i % per, dir = r % 2 ? -1 : 1, x = dir > 0 ? pad + pitch * (c + .5) : W - pad - pitch * (c + .5); gates.push({ x, y: top + r * drop + tilt * (c + .5) / per + R, r, dir }); }
  const path = [{ x: pad * .5, y: 14 }, { x: pad * .5, y: top - 6 }], ramps = [];
  for (let r = 0; r < rows; r++) { const dir = r % 2 ? -1 : 1, x0 = dir > 0 ? 14 : W - 14, x1 = W - x0, last = r === rows - 1, n = last ? o.steps - r * per : per, xe = last ? (dir > 0 ? pad + pitch * n : W - pad - pitch * n) : x1, f = Math.abs(xe - x0) / (W - 28), y0 = top + r * drop + R * 2, y1 = y0 + tilt * f; ramps.push([x0 - dir * 8, y0, xe - (last ? 0 : dir * 30), y1, dir]); path.push({ x: x0 + dir * 8, y: y0 - R }, { x: xe - (last ? 0 : dir * 26), y: y1 - R }); if (!last) path.push({ x: x1 - dir * 4, y: y1 + drop * .45 }); }
  let s = 0; path.forEach((p, i) => { if (i) s += Math.hypot(p.x - path[i - 1].x, p.y - path[i - 1].y); p.s = s; });
  for (const q of gates) { const i = 2 + q.r * 3, a = path[i], b = path[i + 1]; q.s = a.s + (q.x - a.x) / (b.x - a.x) * (b.s - a.s); }
  const gap = W < 560 ? 12 : 30, jw = Math.min(230, (W - gap * 2) / 3), x0 = (W - jw * 3 - gap * 2) / 2; jars = {}; ['right', 'wrong', 'stopped'].forEach((k, i) => { jars[k] = { x: x0 + i * (jw + gap), y: jarY, w: jw, h: jarH, n: jars[k]?.n ?? 0 }; });
  const mr = Math.min((jw - 16) / 20, (jarH - 12) / 18.2); lay = { gates, path, ramps, end: path.at(-1).s, mr, drop }; dirty = true; return true;
}
const at = s => { const p = lay.path; let i = 1; while (i < p.length - 1 && p[i].s < s) i++; const a = p[i - 1], b = p[i], f = Math.min(1, Math.max(0, (s - a.s) / (b.s - a.s || 1))); return [a.x + (b.x - a.x) * f, a.y + (b.y - a.y) * f]; };
const seat = (j, n) => { const m = lay.mr, row = Math.floor(n / 10), c = n % 10; return [j.x + j.w / 2 + (c - 4.5) * m * 2 + (row % 2 ? m * .5 : -m * .5) * .9, j.y + j.h - 7 - m - row * m * 1.78]; };
function roll() { if (!layout()) return; jars = Object.fromEntries(Object.entries(jars).map(([k, j]) => [k, { ...j, n: 0 }])); t = 0; blink = []; const speed = lay.end / Math.max(3.2, o.steps * .52);
  marbles = Array.from({ length: 100 }, (_, i) => { const p = play(o), end = p.end, seq = []; let bad = false, s = 0, at0 = i * .115; // a list of timed moves, so any moment can be drawn directly
    p.steps.forEach((st, k) => { const q = lay.gates[k]; seq.push({ k: 'roll', a: s, b: q.s, d: (q.s - s) / speed, bad }); s = q.s; for (let b = 0; b < st.back; b++) seq.push({ k: 'hop', g: k, d: .42, bad }); if (st.left === 'bad') bad = true; });
    if (end === 'stopped') seq.push({ k: 'fall', g: p.steps.length - 1, d: .95, jar: end, bad }); else seq.push({ k: 'roll', a: s, b: lay.end, d: (lay.end - s) / speed, bad }, { k: 'fall', d: .7, jar: end, bad });
    return { at0, seq, i: 0, base: at0, end, done: false }; });
  if (still) for (const m of marbles) { m.done = true; m.slot = jars[m.end].n++; } dirty = true; }
function ball(x, y, r, c) { const [hi, mid, lo] = glass[c], f = g.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); f.addColorStop(0, hi); f.addColorStop(.55, mid); f.addColorStop(1, lo); g.fillStyle = f; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.fillStyle = '#ffffffd0'; g.beginPath(); g.arc(x - r * .36, y - r * .4, r * .2, 0, 7); g.fill(); if (c === 'bad') { g.strokeStyle = '#fff'; g.lineWidth = Math.max(1.2, r * .2); g.beginPath(); g.moveTo(x - r * .3, y - r * .05); g.lineTo(x + r * .35, y + r * .55); g.moveTo(x + r * .35, y - r * .05); g.lineTo(x - r * .3, y + r * .55); g.stroke(); } }
const box = (x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
function draw() {
  g.clearRect(0, 0, W, H); const L = lay, live = [];
  for (const [x0, y0, x1, y1] of L.ramps) { g.lineCap = 'round'; g.strokeStyle = '#1d2a96'; g.lineWidth = 11; g.beginPath(); g.moveTo(x0, y0 + 9); g.lineTo(x1, y1 + 9); g.stroke(); g.strokeStyle = '#2f3fc4'; g.lineWidth = 9; g.beginPath(); g.moveTo(x0, y0 + 5); g.lineTo(x1, y1 + 5); g.stroke(); }
  g.fillStyle = '#2f3fc4'; box(5, -12, 32, 34, 9); g.fill();
  for (const m of marbles) { if (m.done || t < m.at0) continue; let st = m.seq[m.i]; while (st && t >= m.base + st.d) { m.base += st.d; if (st.k === 'fall') { m.done = true; m.slot = jars[m.end].n++; st = null; break; } st = m.seq[++m.i]; } if (!st) continue; const f = (t - m.base) / st.d; let x, y;
    if (st.k === 'roll') [x, y] = at(st.a + (st.b - st.a) * f);
    if (st.k === 'hop') { const q = L.gates[st.g], a = f * Math.PI * 2; x = q.x - q.dir * Math.sin(a) * R * 3.1; y = q.y - (1 - Math.cos(a)) * Math.min(26, L.drop * .27); blink[st.g] = t; }
    if (st.k === 'fall') { const [a, b] = st.g != null ? [L.gates[st.g].x, L.gates[st.g].y] : [L.path.at(-1).x, L.path.at(-1).y], [c, d] = seat(jars[st.jar], jars[st.jar].n); if (st.g != null) blink[st.g] = t; x = a + (c - a) * f; y = b + (d - b) * f * f - Math.sin(f * Math.PI) * 26; }
    live.push([x, y, st.jar === 'stopped' ? 'stop' : st.bad ? 'bad' : 'good', st.k === 'fall']); }
  L.gates.forEach((q, i) => { const w = R * 4.6, h = Math.min(48, L.drop * .34), y = q.y + R + 6; g.fillStyle = '#2a123826'; box(q.x - w / 2 + 3, y + 5, w, h, 8); g.fill(); g.fillStyle = wood[i % 5]; box(q.x - w / 2, y, w, h, 8); g.fill(); g.fillStyle = i % 5 === 1 ? '#2a1238' : '#fff'; if (i % 5 === 3 || i % 5 === 4 || i % 5 === 2) g.fillStyle = '#2a1238'; g.font = `400 ${Math.min(25, h * .66)}px "Bagel Fat One",system-ui`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(i + 1, q.x, y + h / 2 + 1); });
  for (const m of live) if (!m[3]) ball(m[0], m[1], R, m[2]);
  if (o.check) L.gates.forEach((q, i) => { const r = R * 1.25, ey = q.y - R * 3.1, on = t - (blink[i] ?? -9) < .3; let near = null, nd = 1e9; for (const m of live) { const d = Math.hypot(m[0] - q.x, m[1] - q.y); if (d < nd) { nd = d; near = m; } } const a = near && nd < 170 ? Math.atan2(near[1] - ey, near[0] - q.x) : Math.PI / 2; // a pair of eyes that follow the nearest marble
    for (const s of [-1, 1]) { const ex = q.x + s * r * 1.02; g.fillStyle = on ? '#ffd23f' : '#fff'; g.strokeStyle = '#2a1238'; g.lineWidth = 2; g.beginPath(); g.arc(ex, ey, r, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#2a1238'; g.beginPath(); g.arc(ex + Math.cos(a) * r * .42, ey + Math.sin(a) * r * .42, r * .46, 0, 7); g.fill(); } });
  const names = W < 560 ? { right: 'Right', wrong: 'Unnoticed', stopped: 'Asked' } : { right: 'Right', wrong: 'Wrong, unnoticed', stopped: 'Stopped to ask' }, tint = { right: '#0a5c43', wrong: '#a01222', stopped: '#5a3a00' }, kind = { right: 'good', wrong: 'bad', stopped: 'stop' };
  for (const k in jars) { const j = jars[k]; g.fillStyle = '#ffffff70'; box(j.x, j.y, j.w, j.h, [6, 6, 24, 24]); g.fill(); for (let i = 0; i < j.n; i++) { const [x, y] = seat(j, i); ball(x, y, L.mr * .97, kind[k]); } g.strokeStyle = '#ffffff'; g.lineWidth = 4; box(j.x, j.y, j.w, j.h, [6, 6, 24, 24]); g.stroke(); g.fillStyle = '#ffffff90'; g.fillRect(j.x + 9, j.y + 10, 5, j.h * .6);
    g.fillStyle = tint[k]; g.textAlign = 'left'; g.textBaseline = 'alphabetic'; g.font = '400 27px "Bagel Fat One",system-ui'; g.fillText(j.n, j.x + 4, H - 12); const nw = g.measureText(j.n).width; g.font = `600 ${W < 560 ? 14.5 : 16}px Figtree,system-ui`; g.fillText(names[k], j.x + nw + 11, H - 13); }
  for (const m of live) if (m[3]) ball(m[0], m[1], R, m[2]);
}
let last = 0; function loop(now) { const dt = Math.min(.05, (now - last) / 1000); last = now; const busy = marbles.some(m => !m.done); if ((busy || dirty) && !document.hidden && lay) { if (busy) t += dt; dirty = false; draw(); if (!marbles.some(m => !m.done)) dirty = busy; } $('go').textContent = busy ? 'Rolling' : 'Roll 100 more'; requestAnimationFrame(loop); }
$('go').onclick = roll; let seen = ''; new ResizeObserver(() => { const k = cv.clientWidth + 'x' + cv.clientHeight; if (k !== seen) { if (seen || !lay) { clearTimeout(timer); timer = setTimeout(roll, 200); } seen = k; } }).observe(cv);
document.fonts.ready.then(() => { dirty = true; }); changed(0); requestAnimationFrame(loop);
