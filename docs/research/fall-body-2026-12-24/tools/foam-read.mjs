// Reads foam.ts's rows. node foam-read.mjs <rows.jsonl> [name style]
import { readFileSync } from 'node:fs';
const rows = readFileSync(process.argv[2], 'utf8').trim().split('\n').map((l) => JSON.parse(l));
const falls = []; for (const r of rows) { if (r.kind === 'fall') falls.push({ ...r, rows: [], slices: [] }); else if (r.kind === 'slice') falls.at(-1).slices.push(r); else falls.at(-1).rows.push(r); }
const M = [20, 23, 5, 5, 5, 7.5, 7.5], T = 73, NAMES = ['hips', 'chest', 'head', 'armL', 'armR', 'legL', 'legR'];
const sub = (a, b) => a.map((x, i) => x - b[i]), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], len = (a) => Math.hypot(...a), cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const mean = (parts, f) => parts.reduce((s, p, i) => f(p).map((x, k) => s[k] + (x * M[i]) / T), [0, 0, 0]);
const angle = (a, b) => (Math.acos(Math.max(-1, Math.min(1, dot(a, b) / (len(a) * len(b))))) * 180) / Math.PI;
const f = (x, n = 2) => (x === null || x === undefined || !Number.isFinite(x) ? '-' : x.toFixed(n)).padStart(7);
for (const fall of falls) {
  if (process.argv[3] && `${fall.name} ${fall.style}` !== process.argv.slice(3).join(' ') && fall.name !== process.argv[3]) continue;
  console.log(`\n== ${fall.name} ${fall.style}: ${fall.cause}, ${fall.stood?.toFixed(2)} s after the stand`);
  console.log('     t |  v body: x      y      z |  water: x     y      z | spread of the water over the parts, m/s: own  eddies | air  wet | trunk up°, turn °/s | head-hips-legs° | torque drag, lift N·m (about the across axis) | deep: hips chest head | drawn head: over phys. head');
  let last; const eddies = [];
  for (const r of fall.rows) {
    const p = r.parts, trunk = sub(p[1].p, p[0].p), up = 90 - angle(trunk, [0, 1, 0]);
    const rate = last ? angle(trunk, last) * 60 : 0; last = trunk;
    if (r.on) { if (r.t > -0.36 && Math.round(r.t * 60) % 3 === 0) console.log(f(r.t), `riding, reserve ${f(r.reserve)}, trunk up ${f(up, 0)}, drawn trunk up ${f(90 - angle(sub(r.drawn.neck, r.drawn.hips), [0, 1, 0]), 0)}, points' trunk ${f(90 - angle(sub(r.seven[1], r.seven[0]), [0, 1, 0]), 0)}; head over hips ${f(p[2].p[1] - p[0].p[1])}, drawn ${f(r.drawn.head[1] - r.drawn.hips[1])}`); continue; }
    const v = mean(p, (q) => q.v), w = mean(p, (q) => q.flow), e = mean(p, (q) => q.eddy), c = mean(p, (q) => q.p);
    const spread = (g, m) => Math.sqrt(p.reduce((s, q, i) => s + (M[i] / T) * len(sub(g(q), m)) ** 2, 0));
    let td = [0, 0, 0], tl = [0, 0, 0]; p.forEach((q) => { const a = sub(q.p, c); td = td.map((x, k) => x + cross(a, q.drag)[k]); tl = tl.map((x, k) => x + cross(a, [0, q.lift, 0])[k]); });
    eddies.push(p[1].eddy);
    if (Math.round(r.t * 60) % (r.t < 1.2 ? 3 : 12) && r.t > 0.05) continue;
    const legs = p[5].p.map((x, k) => (x + p[6].p[k]) / 2);
    console.log(f(r.t), '|', ...v.map((x) => f(x)), '|', ...w.map((x) => f(x)), '|', f(spread((q) => q.flow, w)), f(spread((q) => q.eddy, e)), '|', f(p.reduce((s, q, i) => s + (M[i] / T) * q.air, 0)), f(p.reduce((s, q, i) => s + (M[i] / T) * q.wet, 0)), '|', f(up, 0), f(rate, 0), '|', f(angle(sub(p[1].p, p[0].p), sub(legs, p[0].p)), 0), '|', f(td[0], 0), f(tl[0], 0), '|', f(p[0].deep), f(p[1].deep), f(p[2].deep), '|', f(r.drawn.head[1] - p[2].p[1]), r.leash ? `leash ${r.leash} N` : '', r.phase === 'fallen' ? '' : r.phase);
  }
  // How long the eddy one part feels stays the same: its own likeness with itself later (1: the same; 0: nothing in common).
  const live = eddies.filter((x) => len(x) > 0.05).slice(0, 90);
  if (live.length > 30) console.log('eddy at the chest, its likeness after 0.05, 0.1, 0.2, 0.3, 0.5 s:', [3, 6, 12, 18, 30].map((k) => { let a = 0, b = 0; for (let i = 0; i + k < live.length; i += 1) { a += dot(live[i], live[i + k]); b += (dot(live[i], live[i]) + dot(live[i + k], live[i + k])) / 2; } return (a / b).toFixed(2); }).join(' '), 'mean size', (live.reduce((s, x) => s + len(x), 0) / live.length).toFixed(2), 'm/s');
}
