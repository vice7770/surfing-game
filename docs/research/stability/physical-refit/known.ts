/**
 * **3.6n's known-plant control** (README §0.4; it must pass before any game fit counts). The true plant is 3.6e's
 * `buildPlant` with known multipliers, re-evaluated at each tick's own speed along the fitting set's own kick windows
 * (Big seeds 1–5, the open sets passing over 1.0 s at ≥ 4 m/s; the depth and the rail held at the kick tick's, as the
 * fit holds them); its open-loop response is the synthetic twin (for a linear plant the twins' difference is exactly the
 * plant's time-varying impulse response, whatever the controller). It is fitted by **the same code, bins, σ rule and
 * starts** as the game (`refitLib.ts`): R1 on the unperturbed truth and on p*; R2's branch search on the unperturbed
 * truth and on p* with the bin's flagged scales negated; a bound test (reported); R3's identity.
 *
 *   npx rolldown docs/research/stability/physical-refit/known.ts -o <s>/known.mjs --format esm --platform node
 *   (prepend `globalThis.location = { search: '' };`) node <s>/known.mjs <stance script> <out.json> <fit36e dir> <ltv36e dir> <data dir>...
 */
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { ARGS_PRE, SPEED_FLOOR, W_OPEN, binOf, disc, fitSets, loadRuns, scalesOf, type FitSet, type Mult } from '../board-fit/fitLib';
import { EDGES, HELD, LABEL, R2_FLAGS, R3_IDENTITY_TOL, coupling14, fitBounded, fmt, ltvResp, r1Params, r2Branches, respL, respL14, type BoundedFit, type Param } from './refitLib';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = any;
const [script, outPath, fitDir, ltvDir, ...dirs] = process.argv.slice(2);
const label = LABEL[script];
const log = (s: string) => console.error(`[known ${label} ${new Date().toISOString().slice(11, 19)}] ${s}`);
const files = dirs.flatMap((d) => readdirSync(d).filter((f) => f.endsWith('.jsonl')).sort().map((f) => join(d, f)));
const runs = loadRuns(files, false);
runs.kicks = runs.kicks.filter((k) => k.script === script);
runs.kbases = runs.kbases.filter((k) => k.script === script);
const open = fitSets(runs).all.filter((s) => s.mode === 'open' && s.set.pass60 && s.v >= SPEED_FLOOR);
const edges = EDGES[label];
const reg = JSON.parse(readFileSync(join(fitDir, `fit-${label}.json`), 'utf8'));
const ltv = JSON.parse(readFileSync(join(ltvDir, `fit-${label}.json`), 'utf8'));
/** 3.6e's p*, restricted to R1's free parameters (every other multiplier 1). */
const P_STAR: Mult = { rollN: 1.6, rollY: 0.7, rollK: 2.2, slipN: 0.5, slipY: 1.4, slipK: 0.8, yawN: 1.9, yawY: 0.6, yawK: 1.3, rateN: 0.75, rateY: 1.5, rateK: 2.5, kt: 0.7, ct: 1.5 };
/** The bound test's truth (reported, no pass line): p* with one scale above the box and one below. */
const P_OUT: Mult = { ...P_STAR, slipN: 8, rateK: 0.1 };

/** The exact time-varying response: the truth at each tick's own speed (no interpolation), depth and rail held. */
function truthResp(s: FitSet, pm: Mult): Float64Array[] {
  const speed = (m: number) => s.kb.args.speed[Math.max(0, Math.min(s.kb.args.speed.length - 1, ARGS_PRE + m))] as number;
  const out: Float64Array[] = [new Float64Array(10)];
  let x = Float64Array.from(disc(speed(0), s.depth, s.rail, pm).gamma.map((row) => row[s.channel]));
  for (let m = 1; m <= W_OPEN; m += 1) {
    out.push(x);
    const d = disc(speed(m), s.depth, s.rail, pm);
    const nx = new Float64Array(10);
    for (let i = 0; i < 10; i += 1) { let sum = 0; for (let j = 0; j < 10; j += 1) sum += d.phi[i][j] * x[j]; nx[i] = sum; }
    x = nx;
  }
  return out;
}
/** The game fit's own starts (README §0.3): 1, and 3.6e's frozen fits of set (c) (registered, speed-following). */
const startsOf = (b: number): Mult[] => [{}, reg.bins[b].nested.c.mult, ltv.bins[b].nested.c.mult];
const errOf = (fit: BoundedFit, truth: Mult) => fit.params.map((p: Param) => {
  const want = truth[p.name] ?? 1;
  return [p.name, fit.mult[p.name], want, Math.abs(fit.mult[p.name] - want) / Math.abs(want)] as [string, number, number, number];
});
/** R2's search: every branch, from 1 (with the branch's signs), the branch-free R1 fit, and 3.6e's two fits. */
function r2Fit(gs: FitSet[], sig: number[][], flags: string[], r1: BoundedFit, b: number): BoundedFit {
  let best: BoundedFit | undefined;
  for (const ps of r2Branches(flags)) {
    const signed: Mult = Object.fromEntries(ps.map((p) => [p.name, p.sign]));
    const fromR1: Mult = Object.fromEntries(ps.map((p) => [p.name, p.sign * Math.abs(r1.mult[p.name])]));
    const f: BoundedFit = ps.every((p) => p.sign > 0) ? { ...r1 } : fitBounded(gs, ps, sig, [signed, fromR1]);
    f.branch = ps.filter((p) => p.sign < 0).map((p) => p.name).join(',') || '+';
    if (!best || f.cost < best.cost) best = f;
  }
  return best!;
}
const res: Any = { script, label, sets: open.length, held: HELD, edges, pStar: P_STAR, pOut: P_OUT, bins: [] };
let pass = true;
for (let b = 0; b < 3; b += 1) {
  const gs0 = open.filter((s) => binOf(s.v, edges) === b);
  const entry: Any = { bin: b, sets: gs0.length, cases: [] };
  const flags = R2_FLAGS[label][b];
  const cases: [string, Mult, 'R1' | 'R2' | 'bound'][] = [['unperturbed', {}, 'R1'], ['p*', P_STAR, 'R1'], ['bound test', P_OUT, 'bound']];
  if (flags.length) {
    cases.push(['unperturbed (R2 search)', {}, 'R2']);
    const neg: Mult = { ...P_STAR };
    for (const k of flags) neg[k] = -(P_STAR[k] as number);
    cases.push([`p* with ${flags.join(', ')} negated (R2 search)`, neg, 'R2']);
  }
  for (const [name, truth, kind] of cases) {
    const t0 = Date.now();
    const gs = gs0.map((s) => ({ ...s, x: truthResp(s, truth) }));
    const sig = scalesOf(gs);
    const r1 = fitBounded(gs, r1Params(), sig, startsOf(b));
    const fit = kind === 'R2' ? r2Fit(gs, sig, flags, r1, b) : r1;
    const err = errOf(fit, truth);
    const worst = err.reduce((x, y) => (y[3] > x[3] ? y : x));
    const ok = kind === 'bound' ? null : worst[3] <= 0.05 && fit.relResidual <= 2e-3 && (kind !== 'R2' || (fit.branch ?? '+') === (flags.filter((k) => (truth[k] ?? 1) < 0).join(',') || '+'));
    if (ok === false) pass = false;
    entry.cases.push({ name, kind, relResidual: fit.relResidual, worst, err, branch: fit.branch, startCosts: fit.startCosts, start: fit.start, iters: fit.iters, ok, seconds: (Date.now() - t0) / 1000 });
    log(`bin ${b} ${name} [${kind}]: ${gs.length} sets, residual ${fmt(fit.relResidual)}, worst ${worst[0]} ${fmt(worst[1], 4)} vs ${worst[2]} (rel ${fmt(worst[3], 4)})${fit.branch ? `, branch ${fit.branch}` : ''}${ok === null ? ' (reported)' : ok ? ' PASS' : ' FAIL'} (${((Date.now() - t0) / 1000).toFixed(0)} s)`);
  }
  // R3's identity: the 14-state plant's eight mechanical states against the ten-state plant's, at 1 and at p*.
  let worst = 0, coup = 0, lv = 0;
  for (const s of gs0) for (const m of [{}, P_STAR]) {
    const a = respL(s, m), c = respL14(s, m), l = ltvResp(s, m);
    let mx = 0, dd = 0;
    for (let k = 1; k <= W_OPEN; k += 1) for (let o = 0; o < 8; o += 1) { mx = Math.max(mx, Math.abs(a[k][o])); dd = Math.max(dd, Math.abs(a[k][o] - c[k][o])); lv = Math.max(lv, Math.abs(a[k][o] - l[k][o]) / Math.max(1e-300, Math.abs(l[k][o]) || 1)); }
    worst = Math.max(worst, dd / Math.max(mx, 1e-300));
    coup = Math.max(coup, coupling14(s.v, s.depth, s.rail, m));
  }
  entry.r3Identity = { maxRel: worst, coupling: coup, identical: coup === 0 && worst <= R3_IDENTITY_TOL, rails: [...new Set(gs0.map((s) => s.rail))] };
  entry.respLvsLtvResp = lv;
  if (!entry.r3Identity.identical) pass = false;
  log(`bin ${b} R3 identity: coupling ${coup}, largest relative difference ${worst.toExponential(2)} (rails at the kick ticks ${JSON.stringify(entry.r3Identity.rails)}); respL against 3.6e's ltvResp ${lv.toExponential(2)}`);
  res.bins.push(entry);
}
res.pass = pass;
writeFileSync(outPath, JSON.stringify(res, null, 1));
log(`done: ${pass ? 'PASS' : 'FAIL'}`);
