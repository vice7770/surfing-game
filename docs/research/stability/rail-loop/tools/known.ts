/**
 * **3.6v's known-plant control** (README §0.4). The linear model's own closed loop (`knownSim.ts`: the shipped
 * controller, his weights, on today's picture or on 3.6q's rail picture Q, at a constant speed, a depth and the 12° cap),
 * kicked as the game's closed twins are (δ × ¼, +1 / −1 / +2, at tS 1.4, 1.6, 1.8 and 2.2 s, the steer from tS 1.0), read
 * by the registered estimators (`loopLib.ESTIMATORS`) over the window W with the game's mask and linearity line. The truth
 * is the closed loop's largest growth, 60 ln|z| per second (`closedLoop`'s eigenvalues).
 *
 *   RAIL_FIT_DIR=docs/research/stability/rail-picture/results/fit [FREE=1] node <s>/known.mjs <out prefix>
 */
import { writeFileSync } from 'node:fs';
import { D, blendOfAt, measF, todayF, MEAS, TODAY } from '../../rail-picture/design/m';
import { closedLoop, eigenvalues, type Factory } from '../../lean-speed/tools/lib';
import type { DesignWeights } from '../../../../../src/physics/predictiveBalance';
import { simSet } from './knownSim';
import { ESTIMATORS, median, unit } from './loopLib';

const out = process.argv[2] ?? 'known';
const CAP = 12 / D;
const KICKS = [24, 36, 48, 72]; // tS 1.4, 1.6, 1.8, 2.2 with the steer from tS 1.0
const WS = [20, 30, 40, 60, 90];
const NOISE = 0.05, DRAWS = 20;
/** Beside (deciding nothing): `FREE=1` lifts the controller's clamps, so the purely linear loop is read at every window. */
const FREE = process.env.FREE === '1';
const STANCES = [{ name: 'Compress', depth: 0.3 }, { name: 'tuck', depth: 0.45 }, { name: 'tall', depth: 0 }];
const SPEEDS = [6, 7, 8, 9.5];
// A seeded normal generator (mulberry32 + Box–Muller).
function rng(seed: number): () => number {
  let a = seed >>> 0;
  const u = () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  return () => Math.sqrt(-2 * Math.log(u() + 1e-300)) * Math.cos(2 * Math.PI * u());
}
interface KRow { d: Record<string, number[]>; mAf: number[]; mTf: number[]; delta: number }
const L: string[] = [];
const say = (s = '') => { L.push(s); console.log(s); };
const json: Record<string, unknown>[] = [];
say(`# 3.6v: the known-plant control (README §0.4)${FREE ? ' — beside: the clamps lifted (FREE=1), deciding nothing' : ''}`);
say('');
say('*The linear closed loop: the shipped controller (his weights, the \'tan\' aim, the 0.1 s line) on a picture\'s board at a constant speed and the 12° cap, the bench\'s ask (a full stick from tS 1.0 for 1 s); closed twins kicked by δ × ¼ (1.25 × 10⁻³ rad, 0.25 N·m) at tS 1.4, 1.6, 1.8, 2.2 s on the ankle and the twist (+1, −1, +2); each set read by 3.6q\'s mask (here the controller\'s clamp, the only clamp the model has) and 3.6d\'s linearity line over the window; Ω (world up, −r) and the bank (y0) per unit model-sign command, each at unit RMS over the window. λ per second (> 0 grows). Truth: the closed loop\'s largest 60 ln|z|. A cell\'s estimate is the median over its read sets (and, with noise, over 20 draws of Gaussian noise at 5 % of each signal\'s RMS).*');
say('');
interface Cell { stance: string; v: number; pic: string; truth: number; sets: { ch: string; k0: number; read: boolean; x: Record<number, Float64Array[]> }[] }
const cells: Cell[] = [];
for (const st of STANCES) for (const v of SPEEDS) for (const [pic, board, w] of [['today', todayF, TODAY], ['Q', measF, MEAS]] as [string, Factory, DesignWeights][]) {
  const dt = blendOfAt(TODAY, v, st.depth, CAP), dp = blendOfAt(w, v, st.depth, CAP);
  const ev = eigenvalues(closedLoop(dp.phi, dp.gamma, dt.steps, dt), { balance: true, maxIterations: 600 });
  const truth = Math.max(...ev.map((z) => 60 * Math.log(Math.hypot(z.re, z.im))));
  const cell: Cell = { stance: st.name, v, pic, truth, sets: [] };
  for (const k0 of KICKS) for (const ch of ['ankle', 'twist'] as const) {
    const rows = simSet({ board, speed: v, depth: st.depth, rail: CAP, kickTick: k0, window: 90, free: FREE }, ch).rows as unknown as KRow[];
    const [p, m, p2] = rows;
    const kappa = -p.delta;
    const resp = (k: string, W: number) => Float64Array.from({ length: W + 1 }, (_, mm) => (p.d[k][mm + 2] - m.d[k][mm + 2]) / (2 * kappa));
    const x: Record<number, Float64Array[]> = {};
    let read = true;
    const readW: Record<number, boolean> = {};
    for (const W of WS) {
      const masked = rows.some((r) => r.mAf.slice(2, W + 3).some((b) => b !== 0) || r.mTf.slice(2, W + 3).some((b) => b !== 0));
      // 3.6d's linearity on y0–y6 and Ω over m = 1 … W.
      let s2 = 0, d2 = 0, t2 = 0;
      for (const k of ['y0', 'y1', 'y2', 'y3', 'y4', 'y5', 'y6', 'Om']) for (let mm = 1; mm <= W; mm += 1) {
        const a = p.d[k][mm + 2], b = m.d[k][mm + 2], c = p2.d[k][mm + 2];
        s2 += (a + b) ** 2; d2 += (a - b) ** 2; t2 += (c - (a - b)) ** 2;
      }
      const lin = Math.sqrt(s2 / d2) <= 0.05 && Math.sqrt(t2 / d2) <= 0.10;
      readW[W] = !masked && lin;
      x[W] = [unit(resp('Om', W), 1, W), unit(resp('y0', W), 1, W)];
    }
    read = readW[20];
    cell.sets.push({ ch, k0, read, x, readW } as never);
  }
  cells.push(cell);
}
const fx = (x: number, n = 2) => (Number.isFinite(x) ? x.toFixed(n) : '—');
const within = (est: number, truth: number) => Number.isFinite(est) && Math.sign(est) === Math.sign(truth) && Math.abs(est - truth) <= 0.25 * Math.abs(truth);
const verdict: Record<string, Record<number, { clean: boolean; noisy: boolean }>> = {};
for (const W of WS) {
  say(`## W = ${W} ticks (${fx(W / 60)} s)${W === 20 ? ' — the registered window (clean / with noise)' : ' — beside, deciding nothing (clean only)'}`);
  say('');
  say('| estimator | ' + cells.filter((c) => c.stance === 'Compress' && c.v !== 9.5).map((c) => `${c.pic} ${c.v} (truth ${fx(c.truth)})`).join(' | ') + ' | Compress 6–8: passes clean / with noise |');
  say('| --- | ' + cells.filter((c) => c.stance === 'Compress' && c.v !== 9.5).map(() => '---').join(' | ') + ' | --- |');
  for (const [ei, est] of ESTIMATORS.entries()) {
    const cellsOut: string[] = [];
    let clean = true, noisy = true;
    for (const c of cells) {
      const sets = c.sets.filter((s) => (s as never as { readW: Record<number, boolean> }).readW[W]);
      const vals = sets.map((s) => est.read(s.x[W], W).lambda);
      const g = rng(36 + ei * 1000 + W);
      const nv: number[] = [];
      const noisyHere = W === 20 && c.stance === 'Compress' && c.v !== 9.5;
      if (noisyHere) for (const s of sets) for (let dr = 0; dr < DRAWS; dr += 1) {
        const xs = s.x[W].map((xx) => Float64Array.from(xx, (q, mm) => (mm === 0 ? q : q + NOISE * g())));
        nv.push(est.read(xs, W).lambda);
      }
      const e = median(vals), en = median(nv);
      json.push({ W, est: est.name, stance: c.stance, v: c.v, pic: c.pic, truth: c.truth, n: sets.length, of: c.sets.length, median: e, noisy: en, sets: vals });
      if (c.stance === 'Compress' && c.v !== 9.5) {
        const ok = within(e, c.truth), okn = W === 20 ? within(en, c.truth) : ok;
        clean &&= ok; noisy &&= okn;
        cellsOut.push(`${fx(e)} / ${fx(en)} (${sets.length}/${c.sets.length})${ok && okn ? ' ✓' : ''}`);
      }
    }
    (verdict[est.name] ??= {})[W] = { clean, noisy };
    say(`| ${est.name} | ${cellsOut.join(' | ')} | ${clean ? '**yes**' : 'no'} / ${noisy ? '**yes**' : 'no'} |`);
  }
  say('');
}
const passing = ESTIMATORS.filter((e) => verdict[e.name][20].clean && verdict[e.name][20].noisy).map((e) => e.name);
say(`**The registered control (W = 20): ${passing.length ? `passes for ${passing.join(', ')}; the first in order is used` : 'no estimator passes'}.**`);
for (const W of WS.slice(1)) {
  const p = ESTIMATORS.filter((e) => verdict[e.name][W].clean && verdict[e.name][W].noisy).map((e) => e.name.split(' ')[0]);
  say(`- beside, W = ${W}: ${p.length ? p.join(', ') : 'none'}`);
}
say('');
say('## Beside: every cell (median, clean; read sets of 8), W = 20 and 60');
say('');
say('| stance | speed | picture | truth | ' + ESTIMATORS.map((e) => e.name.split(' ')[0]).join(' | ') + ' |');
say('| --- | --- | --- | --- | ' + ESTIMATORS.map(() => '---').join(' | ') + ' |');
for (const W of [20, 60]) for (const c of cells) {
  const r = json.filter((j) => j.W === W && j.stance === c.stance && j.v === c.v && j.pic === c.pic);
  say(`| ${c.stance} | ${c.v} | ${c.pic}, W ${W} | ${fx(c.truth)} | ${r.map((j) => `${fx(j.median as number)} (${j.n})`).join(' | ')} |`);
}
writeFileSync(`${out}.md`, L.join('\n') + '\n');
writeFileSync(`${out}.json`, JSON.stringify({ verdict, passing, rows: json }));
