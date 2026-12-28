// groups.mjs <run ...>: today's body, 12 cm forward, and without the two kicks, on the same waves and starts.
import { load, DT, q, mean } from './lib.mjs';
import { motion } from './smooth.mjs';
const G = { today: /^none(12|24)?$/, 'today, two nearer starts': /^none(12|24)$/, forward: /^none(12|24)?f$/, 'no kicks, two nearer starts': /^none(12|24)s$/ };
const f = (x, d = 2) => (Number.isFinite(x) ? x.toFixed(d) : '-');
const segs = process.argv.slice(2).flatMap((p) => load(p).segs.map((s) => Object.assign(s, { run: p.split('/').at(-1) })));
for (const [name, re] of Object.entries(G)) {
  const e = segs.filter((s) => re.test(s.name)), pop = e.filter((s) => s.popAt != null), st = e.filter((s) => s.standAt != null), at = (s, t) => s.c('t').findIndex((x) => x >= t - 1e-6);
  const v = st.map((s) => { const i = at(s, s.standAt); return Math.hypot(s.c('bv.x')[i], s.c('bv.z')[i]); });
  const inPush = pop.filter((s) => s.standAt == null && s.fellAt != null).length, late = st.filter((s) => s.fellAt != null && s.fellAt - s.standAt < 1).length, all5 = st.filter((s) => s.fellAt == null || s.fellAt - s.standAt >= 5).length;
  console.log(`${name}: rides ${e.length}, pop-ups ${pop.length}, stands ${st.length}, fell in the push or landing ${inPush}, fell in the first second ${late}, up at 5 s (or at the end) ${all5}, speed at the stand median ${f(q(v, 0.5), 1)} (${f(Math.min(...v), 1)}-${f(Math.max(...v), 1)}) m/s`);
  for (const [k, from] of [[1, 'lying > push'], [2, 'push > landing'], [3, 'landing > standing']]) {
    const H = [], Bd = [], C = []; let broke = 0, m = 0;
    for (const s of pop) { const ph = s.c('phase'), mo = motion(s); const i = ph.indexOf(k); if (i < 3 || i > s.n - 5) continue; m += 1; const near = (x, a = -2, b = 2) => { let y = 0; for (let j = i + a; j <= i + b; j += 1) if (s.c('att')[j + 1] && Number.isFinite(x[j])) y = Math.max(y, x[j]); return y; }; H.push(near(mo.head.dv)); C.push(near(mo.chest.dv)); Bd.push(near(mo.board.dv)); }
    console.log(`   ${from} (${m}): head median ${f(q(H, 0.5))} 90 % ${f(q(H, 0.9))} largest ${f(Math.max(...H))} | chest ${f(q(C, 0.5))} ${f(q(C, 0.9))} ${f(Math.max(...C))} | board ${f(q(Bd, 0.5))} ${f(q(Bd, 0.9))} ${f(Math.max(...Bd))}`);
  }
  let let_ = 0, n = 0; for (const s of pop) { const ph = s.c('phase'), a = s.c('apart'); let any = 0, seen = false; for (let i = 0; i < s.n; i += 1) if (ph[i] === 1) { seen = true; any += a[i]; } if (seen) { n += 1; if (any > 4) let_ += 1; } }
  console.log(`   the hold on the deck let go during the push in ${let_} of ${n}`);
}
