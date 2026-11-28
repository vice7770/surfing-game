/**
 * 3.6q Part 2, the known-plant control (README §0.7; mandatory before any game fit counts). On the fitting groups' own
 * rail windows (the readable rail sets' kick ticks and their base's speed and rail tick by tick; no response value is
 * read), the truth is the rail picture with known m12, re-evaluated at each tick's own speed and rail (no
 * interpolation); its exact time-varying impulse response is the synthetic twin, fitted by the same code, σ rule,
 * groups and starts as the game. Truths: 1 m12 = R1's rail-0 values (no change with the rail); 2 p* (3.6n's known
 * water multipliers); 3 the bound test, p* with slipN 8 and rateK 0.1 (reported, no line). It passes if, in every group
 * of every stance, truths 1–2 give every free multiplier within 5 % and a relative residual ≤ 2 × 10⁻³.
 *
 *   node <s>/known.mjs <stance label> <scale> <W> <R1 fit dir> <out dir> <run file>…
 */
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { WATER, type Mult } from '../../board-fit/fitLib';
import { fitRail, multAtRail, railParams, respExact, respR, sigmaOf, type RSet } from './railLib';
import { prepare } from './prep';
import { readSets } from './sets';

const [label, scaleS, WS, r1Dir, outDir, ...files] = process.argv.slice(2);
const scale = Number(scaleS), W = Number(WS);
const { sets, counts } = readSets(files, scale, W);
const P = prepare(label, sets, r1Dir);
const PSTAR = [1.6, 0.7, 2.2, 0.5, 1.4, 0.8, 1.9, 0.6, 1.3, 0.75, 1.5, 2.5];
const pstar: Mult = Object.fromEntries(WATER.map((k, i) => [k, PSTAR[i]]));
const bound: Mult = { ...pstar, slipN: 8, rateK: 0.1 };
const L: string[] = [];
const say = (s = '') => { L.push(s); console.log(s); };
const rows: unknown[] = [];
let pass = true;
say(`# 3.6q known-plant control: ${label} (δ scale ${scale}, W ${W}; readable rail sets per bin ${P.perBin.join(' / ')}; groups ${P.groups.map((g) => g.bins.join('+')).join(', ') || 'none: not fitted'}; the sets' reasons ${JSON.stringify(counts)})`);
say('');
say('| group (sets) | truth | worst multiplier error (which) | relative residual | interpolation: max ‖respR − exact‖ / ‖exact‖ | bounds bound | passes |');
say('| --- | --- | --- | --- | --- | --- | --- |');
for (const g of P.groups) {
  const main = g.bins.slice().sort((a, b) => g.sets.filter((s) => s.bin === b).length - g.sets.filter((s) => s.bin === a).length)[0];
  const m0 = P.m0[main];
  for (const [name, truth] of [['1 no change', m0], ['2 p*', pstar], ['3 bound test', bound]] as [string, Mult][]) {
    let interp = 0;
    const syn: RSet[] = g.sets.map((s) => {
      const pic = (rail: number) => multAtRail(P.m0[s.bin], truth, rail);
      const x = respExact(s, pic, s.w), y = respR(s, pic, s.w);
      let n = 0, d = 0;
      for (let k = 1; k <= s.w; k += 1) for (let o = 0; o < 8; o += 1) { n += (y[k][o] - x[k][o]) ** 2; d += x[k][o] ** 2; }
      interp = Math.max(interp, Math.sqrt(n / d));
      return { ...s, x };
    });
    const sg = { ...g, sets: syn };
    const sig = sigmaOf(syn);
    const ps = railParams(m0);
    const fit = fitRail(sg, ps, sig, [m0, {}]);
    let worst = 0, which = '';
    for (const p of ps) {
      const t = Math.min(4, Math.max(0.25, Math.abs(truth[p.name] ?? 1)));
      const e = Math.abs(Math.abs(fit.m12[p.name]) / t - 1);
      if (e > worst) { worst = e; which = p.name; }
    }
    const lo = ps.filter((p, i) => fit.theta[i] <= p.lo + 1e-9).map((p) => `${p.name}↓`), hi = ps.filter((p, i) => fit.theta[i] >= p.hi - 1e-9).map((p) => `${p.name}↑`);
    const ok = name.startsWith('3') ? true : worst <= 0.05 && fit.relResidual <= 2e-3;
    if (!ok) pass = false;
    rows.push({ group: g.bins, n: g.sets.length, truth: name, m12: fit.m12, worst, which, rel: fit.relResidual, interp, seconds: fit.seconds, ok });
    say(`| ${g.bins.join('+')} (${g.sets.length}) | ${name} | ${(100 * worst).toFixed(2)} % (${which}) | ${fit.relResidual.toExponential(2)} | ${interp.toExponential(2)} | ${[...lo, ...hi].join(' ') || '—'} | ${name.startsWith('3') ? '(reported)' : ok ? 'yes' : '**no**'} |`);
  }
}
say('');
if (!P.fitted) pass = false;
say(`**${label}: the control ${P.fitted ? (pass ? 'passes' : 'fails') : 'has no group (the stance is not fitted)'}.**`);
writeFileSync(join(outDir, `known-${label}.json`), JSON.stringify({ label, scale, W, perBin: P.perBin, pass, rows }));
writeFileSync(join(outDir, `known-${label}.md`), L.join('\n') + '\n');
