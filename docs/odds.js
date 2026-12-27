// The odds that a many-step job ends well, worked out exactly, and the same job played out by chance.
// right: chance one step is right first time. repeat: share of mistakes that come back however often you retry.
// check: is every step checked. catches: share of wrong results the check spots. alarm: share of right results it wrongly rejects. retries: extra tries.
export const defaults = { right: .95, steps: 10, check: false, catches: .8, alarm: .03, retries: 2, repeat: .3 };
function parts(o) { const stuck = (1 - o.right) * o.repeat; return { stuck, p: stuck < 1 ? o.right / (1 - stuck) : 0 }; }

export function step(o) {
  if (!o.check) return { good: o.right, bad: 1 - o.right, stop: 0, tries: 1 };
  const { stuck, p } = parts(o), one = q => { // q: chance of a right result on each try
    const again = q * o.alarm + (1 - q) * o.catches; let sum = 0; for (let k = 0; k <= o.retries; k++) sum += again ** k;
    return { good: q * (1 - o.alarm) * sum, bad: (1 - q) * (1 - o.catches) * sum, stop: again ** (o.retries + 1), tries: sum }; }, a = one(p), b = one(0), r = {};
  for (const k in a) r[k] = (1 - stuck) * a[k] + stuck * b[k]; return r;
}
export function job(o) {
  const s = step(o), on = s.good + s.bad, right = s.good ** o.steps, through = on ** o.steps; let tries = 0; for (let i = 0; i < o.steps; i++) tries += on ** i * s.tries;
  return { right, wrong: Math.max(0, through - right), stopped: Math.max(0, 1 - through), tries };
}
// One job by chance: for each step, how many times it was sent back and how it left.
export function play(o, rnd = Math.random) {
  const { stuck, p } = parts(o), out = []; let bad = false;
  for (let i = 0; i < o.steps; i++) {
    if (!o.check) { const ok = rnd() < o.right; bad ||= !ok; out.push({ back: 0, left: ok ? 'good' : 'bad' }); continue; }
    const q = rnd() < stuck ? 0 : p; let back = 0, left = 'stop';
    for (let k = 0; k <= o.retries; k++) { const ok = rnd() < q, sent = rnd() < (ok ? o.alarm : o.catches); if (!sent) { left = ok ? 'good' : 'bad'; break; } if (k < o.retries) back++; }
    out.push({ back, left }); if (left === 'stop') return { steps: out, end: 'stopped' }; if (left === 'bad') bad = true;
  }
  return { steps: out, end: bad ? 'wrong' : 'right' };
}
