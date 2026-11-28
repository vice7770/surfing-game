/**
 * 3.6l item 3 (README §0.2 item 3): what sets the pace — one piece at a time on the picture, the bench's ask, rail 0.
 *
 *   npx rolldown docs/research/stability/lean-speed/tools/diag.ts -o <s>/diag.mjs --format esm && node <s>/diag.mjs <out.json> > results/diag.md
 */
import { writeFileSync } from 'node:fs';
import { H, HIS, PredictiveController, Replica, WOBBLE, blendOf, factory, scheduledDesign, shipped, type Any, type Controller } from './lib';
import { SHIPPED, SUMMARY_HEAD, evaluate, summary, type Config } from './evalLib';

const say = (s = '') => console.log(s);
const ship = evaluate(SHIPPED);
const all: Any = { shipped: ship };
const configs: Config[] = [];
const wcfg = (name: string, w: Any): Config => ({ name, make: () => shipped(w), loop: (d, v, r) => blendOf(factory(w), v, d, r) });
// The weights, one at a time.
const NAMES = ['φ', 'φ̇', 'θ', 'θ̇', 'r', 'β', 'θ_t', 'ω_u'];
for (let i = 0; i < 8; i += 1) for (const f of [0.5, 2]) configs.push(wcfg(`stateScale ${NAMES[i]} × ${f}`, { ...HIS, stateScale: HIS.stateScale.map((v, j) => (j === i ? v * f : v)) }));
for (const f of [0.5, 2]) configs.push(wcfg(`ρ × ${f}`, { ...HIS, rho: HIS.rho * f }));
configs.push(wcfg('ankle commandScale × 0.5', { ...HIS, commandScale: [HIS.commandScale[0] * 0.5, HIS.commandScale[1]] }));
configs.push(wcfg('ankle commandScale at 0.25 (its range)', { ...HIS, commandScale: [0.25, HIS.commandScale[1]] }));
for (const f of [0.5, 2]) configs.push(wcfg(`twist commandScale × ${f}`, { ...HIS, commandScale: [HIS.commandScale[0], HIS.commandScale[1] * f] }));
// The reference's shape.
configs.push({ name: 'R1 the ask as a step (the 0.05 s easing only)', make: () => shipped(), spec: { step: true } });
configs.push({ name: 'R2 the ask at 2 × LEAN_IN_RATE (diagnostic)', make: () => shipped(), spec: { rate: 2.8 } });
configs.push({ name: 'R3 the linear steady turn', make: () => { const c: Any = new PredictiveController(HIS, 'linear'); return { tick: (s, x, l) => c.tick(s, x.speed, x.depth, -x.ask, 0, l, x.rail), get raw() { return c.raw; }, get predicted() { return c.predicted; }, design: () => c.blendedDesign }; } });
configs.push({
  name: 'R4 the reference\'s own rates', make: () => {
    let prev: number[] | undefined;
    return new Replica(factory(HIS), { reference: (ref) => { const x = ref.x.slice(); if (prev) { x[3] = (ref.x[2] - prev[2]) / H; x[1] = (ref.x[0] - prev[0]) / H; } prev = ref.x.slice(); return { x, u: ref.u }; } });
  },
});
configs.push({ name: 'R5 the turn in the reference at nothing (r, β, ω_u)', make: () => new Replica(factory(HIS), { reference: (ref) => { const x = ref.x.slice(); x[4] = 0; x[5] = 0; x[7] = 0; return { x, u: ref.u }; } }) });
configs.push({
  name: 'R6 the turn in the reference at the prediction (no feedback on it; diagnostic)',
  make: () => new Replica(factory(HIS), { reference: (ref, _d, xh) => { const x = ref.x.slice(); x[4] = xh[4]; x[5] = xh[5]; x[7] = xh[4]; return { x, u: ref.u }; } }),
  loop: (d, v, r) => { const b: Any = blendOf(factory(HIS), v, d, r); const k = b.k.map((row: number[]) => row.slice()); for (const q of [0, 1]) { k[q][4] = -b.k[q][7]; k[q][5] = 0; } return { ...b, k }; },
});
// The matched delay, on the shipped controller itself.
for (const ticks of [0, 3, 9]) {
  const around = <T>(f: () => T): T => { const d0 = WOBBLE.designDelay; WOBBLE.designDelay = ticks; try { return f(); } finally { WOBBLE.designDelay = d0; } };
  configs.push({ name: `delay ${ticks} ticks, design and senses together`, make: () => shipped(), around, loop: (d, v, r) => blendOf((s, dd, rr) => scheduledDesign(s, dd, rr, HIS), v, d, r) });
}
// The muscle lag, the plant and the design together.
for (const lag of [0.025, 0.1]) configs.push({ name: `muscle lag ${lag} s (plant and design)`, make: () => new Replica(factory(HIS, { lag }, `lag${lag}`)), loop: (d, v, r) => blendOf(factory(HIS, { lag }, `lag${lag}`), v, d, r) });
// The feet's strength in the plant.
for (const s of [1, 0.5]) configs.push({ name: `the feet's strength in the plant × ${s}`, make: () => shipped(), spec: { strength: s } });
// The hips (model-only).
for (const hip of [200, 400]) configs.push({ name: `hip ${hip} N·m/rad (plant and design)`, make: () => new Replica(factory(HIS, { plant: (y) => { y.hip = hip; } }, `hip${hip}`)), loop: (d, v, r) => blendOf(factory(HIS, { plant: (y) => { y.hip = hip; } }, `hip${hip}`), v, d, r) });
// The feed-forward.
for (const f of [0, 2]) configs.push({ name: `the feed-forward × ${f}`, make: () => new Replica(factory(HIS), { reference: (ref) => ({ x: ref.x, u: ref.u.map((u) => u * f) }) }) });

say('# 3.6l item 3: what sets the pace (the picture, the bench\'s ask, rail 0, the 12 points)');
say('');
say('*Per stance over 6, 7, 8, 9.5 m/s: the range of θ(+0.5 s) and θ(+1.0 s) over the shipped design\'s; the worst change in the wrong way (negative = more wrong way) of the yaw rate (deg/s) and the heading (deg), 0–0.5 s; the largest raw ankle command (rad) and the clamp ticks summed; the largest |T| / the feet\'s bound and the ticks over, summed; the least ζ of the loop with the delay at rail 0 ("shipped" where the loop is the shipped one).*');
say('');
say(SUMMARY_HEAD);
say(summary('**shipped**', ship, ship));
for (const c of configs) {
  const t0 = Date.now();
  const rows = evaluate(c);
  all[c.name] = rows;
  say(summary(c.name, rows, ship));
  console.error(`${c.name}: ${((Date.now() - t0) / 1000).toFixed(1)} s`);
}
writeFileSync(process.argv[2] ?? '/dev/null', JSON.stringify(all));
void (null as unknown as Controller);
