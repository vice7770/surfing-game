// changes.mjs <run ...> [rows]: the step in speed at each change of phase, beside the sliding speed that is dropped there and the board's roll.
import { load, DT, DEG, q, max, angles } from './lib.mjs';
import { motion } from './smooth.mjs';
const args = process.argv.slice(2), rows = args.includes('rows');
const N = { 1: 'lying > push', 2: 'push > landing', 3: 'landing > standing' }, all = { 1: [], 2: [], 3: [] };
for (const path of args.filter((a) => a !== 'rows')) for (const s of load(path).segs) {
  if (s.n < 10) continue;
  const m = motion(s), a = angles(s, 'bq'), b = angles(s, 'rq'), ph = s.c('phase');
  for (let i = 3; i < s.n - 4; i += 1) if (ph[i] !== ph[i - 1] && N[ph[i]] && ph[i - 1] === ph[i] - 1 && s.c('att')[i + 3]) {
    const near = (x) => Math.max(...[-1, 0, 1].map((k) => x[i + k]).filter(Number.isFinite)), before = Math.max(...[-6, -5, -4, -3].map((k) => m.head.dv[i + k]).filter(Number.isFinite));
    all[ph[i]].push({ run: path.split('/').at(-1), seg: s.seg, name: s.name, t: s.c('t')[i], board: near(m.board.dv), pelvis: near(m.pelvis.dv), chest: near(m.chest.dv), head: near(m.head.dv), before, slide: Math.abs(s.c('shiftRate')[i - 1]), roll: Math.abs(a.roll[i] * DEG), tilt: Math.hypot(a.roll[i] - b.roll[i], a.pitch[i] - b.pitch[i]) * DEG, load: s.c('load')[i], speed: Math.hypot(s.c('bv.x')[i], s.c('bv.z')[i]) });
  }
}
const corr = (x, y) => { const mx = x.reduce((a, v) => a + v, 0) / x.length, my = y.reduce((a, v) => a + v, 0) / y.length; let a = 0, b = 0, c = 0; for (let i = 0; i < x.length; i += 1) { a += (x[i] - mx) * (y[i] - my); b += (x[i] - mx) ** 2; c += (y[i] - my) ** 2; } return a / Math.sqrt(b * c); };
const f = (x, d = 2) => (Number.isFinite(x) ? x.toFixed(d) : '-');
for (const k of [1, 2, 3]) { const v = all[k]; if (!v.length) continue; const g = (n) => v.map((e) => e[n]);
  console.log(`${N[k]} (${v.length}): median, largest | board ${f(q(g('board'), 0.5))}, ${f(max(g('board')))} | chest ${f(q(g('chest'), 0.5))}, ${f(max(g('chest')))} | head ${f(q(g('head'), 0.5))}, ${f(max(g('head')))} (0.05-0.1 s before: ${f(q(g('before'), 0.5))}) | goes with: sliding speed dropped r=${f(corr(g('slide'), g('board')))} (median ${f(q(g('slide'), 0.5))} m/s), board against body angle r=${f(corr(g('tilt'), g('head')))} (median ${f(q(g('tilt'), 0.5), 0)}, largest ${f(max(g('tilt')), 0)} deg), roll r=${f(corr(g('roll'), g('head')))}`);
  if (rows) for (const e of v) console.log(`   ${e.run}/${e.seg} ${e.name} t ${f(e.t)} board ${f(e.board)} chest ${f(e.chest)} head ${f(e.head)} slide ${f(e.slide)} roll ${f(e.roll, 0)} tilt ${f(e.tilt, 0)} load ${f(e.load)} v ${f(e.speed, 1)}`); }
