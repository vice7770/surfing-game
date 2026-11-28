/**
 * 3.6l: one configuration run at the 12 points on the picture (README §0.2 items 3 and 5), and the gate (§0.3) against the
 * shipped design.
 */
import { continuousPlant, type Design } from '../../../../../src/physics/predictiveBalance';
import { D, HIS, SPEEDS, STANCES, blendOf, factory, hisPlant, loopDamping, measure, run, shipped, type AskKind, type Controller, type Measures, type RunSpec } from './lib';

export interface Config {
  name: string;
  /** A fresh controller for a run at (stance depth, speed). */
  make: (depth: number, speed: number) => Controller;
  /** The design whose loop the damping reads at (depth, speed, rail), or undefined when the loop is the shipped one. */
  loop?: (depth: number, speed: number, rail: number) => Design;
  /** Run options: the ask's pace, a step, the feet's strength in the plant. */
  spec?: Partial<RunSpec>;
  /** Called around each run (e.g. to set a diagnostic knob). */
  around?: <T>(f: () => T) => T;
}
export interface Row { stance: string; speed: number; rail: 'zero' | 'schedule'; m: Measures; zeta?: { rail0: number; cap: number; radius0: number; radiusCap: number } }
export function evaluate(c: Config, rails: ('zero' | 'schedule')[] = ['zero'], ask: AskKind = 'bench'): Row[] {
  const rows: Row[] = [];
  const wrap = c.around ?? (<T>(f: () => T) => f());
  for (const st of STANCES) for (const v of SPEEDS) {
    let zeta: Row['zeta'];
    if (c.loop) {
      const a = wrap(() => loopDamping(c.loop!(st.depth, v, 0))), b = wrap(() => loopDamping(c.loop!(st.depth, v, 12 / D)));
      zeta = { rail0: a.damping, cap: b.damping, radius0: a.maxRadius, radiusCap: b.maxRadius };
    }
    for (const rail of rails) {
      const extra: Partial<RunSpec> = { ...c.spec };
      if (extra.strength !== undefined) { const p = hisPlant(v, st.depth, 0); extra.plantAB = continuousPlant(p.y, p.t); }
      const tr = wrap(() => run({ depth: st.depth, speed: v, ask, rail, ...extra }, c.make(st.depth, v)));
      rows.push({ stance: st.name, speed: v, rail, m: measure(tr), zeta });
    }
  }
  return rows;
}
export const SHIPPED: Config = { name: 'shipped', make: () => shipped(), loop: (d, v, r) => blendOf(factory(HIS), v, d, r) };
export interface GateCase { stance: string; speed: number; rail: string; ratio: number; faster: boolean; wrongYaw: boolean; wrongHead: boolean; ankle: boolean; feet: boolean; damping: boolean; settled: boolean; pass: boolean }
/** The gate (README §0.3), case by case, against the shipped rows at the same case. */
export function gate(cand: Row[], ship: Row[]): GateCase[] {
  return cand.map((r) => {
    const s = ship.find((x) => x.stance === r.stance && x.speed === r.speed && x.rail === r.rail)!;
    const ratio = r.m.bank['0.5'] / s.m.bank['0.5'];
    const faster = ratio >= 1.5;
    const wrongYaw = r.m.minYaw05 >= s.m.minYaw05 - 0.05;
    const wrongHead = r.m.minHead05 >= s.m.minHead05 - 0.005;
    const ankle = r.m.clampTicks <= s.m.clampTicks;
    const feet = r.m.overBound <= s.m.overBound;
    let damping = true;
    if (r.zeta && s.zeta) {
      damping = r.zeta.rail0 >= s.zeta.rail0 - 0.005 && r.zeta.cap >= s.zeta.cap - 0.005
        && (!(s.zeta.radius0 < 1) || r.zeta.radius0 < 1) && (!(s.zeta.radiusCap < 1) || r.zeta.radiusCap < 1);
    }
    const settled = !(s.m.settled <= 1e-3) || r.m.settled <= 1e-3;
    return { stance: r.stance, speed: r.speed, rail: r.rail, ratio, faster, wrongYaw, wrongHead, ankle, feet, damping, settled, pass: faster && wrongYaw && wrongHead && ankle && feet && damping && settled };
  });
}
export const f1 = (x: number, n = 1) => (Number.isFinite(x) ? x.toFixed(n) : '—');
/** One line per configuration: per stance the mean θ(+0.5)/shipped, the wrong way's worst change, the ankle, the feet, ζ. */
export function summary(c: string, rows: Row[], ship: Row[]): string {
  const parts: string[] = [];
  for (const st of STANCES) {
    const mine = rows.filter((r) => r.stance === st.name && r.rail === 'zero');
    const sh = (r: Row) => ship.find((x) => x.stance === r.stance && x.speed === r.speed && x.rail === r.rail)!;
    const r05 = mine.map((r) => r.m.bank['0.5'] / sh(r).m.bank['0.5']);
    const r10 = mine.map((r) => r.m.bank['1.0'] / sh(r).m.bank['1.0']);
    const dy = Math.min(...mine.map((r) => r.m.minYaw05 - sh(r).m.minYaw05));
    const dh = Math.min(...mine.map((r) => r.m.minHead05 - sh(r).m.minHead05));
    const ank = Math.max(...mine.map((r) => r.m.maxAnkle));
    const clamp = mine.reduce((s, r) => s + r.m.clampTicks, 0);
    const tb = Math.max(...mine.map((r) => r.m.maxTorqueRatio));
    const over = mine.reduce((s, r) => s + r.m.overBound, 0);
    const z = mine[0].zeta ? Math.min(...mine.map((r) => r.zeta!.rail0)) : Number.NaN;
    const unset = mine.filter((r) => r.m.settled > 1e-3).length;
    parts.push(`${f1(Math.min(...r05), 2)}–${f1(Math.max(...r05), 2)} / ${f1(Math.min(...r10), 2)}–${f1(Math.max(...r10), 2)}; ${f1(dy)}, ${f1(dh, 2)}; ${f1(ank, 3)} (${clamp}); ${f1(tb, 2)} (${over}); ${Number.isFinite(z) ? f1(z, 3) : 'shipped'}${unset ? `; ${unset} unsettled` : ''}`);
  }
  return `| ${c} | ${parts.join(' | ')} |`;
}
export const SUMMARY_HEAD = '| configuration | tall: θ(+0.5)/shipped, θ(+1.0)/shipped (range over 6–9.5 m/s); worst Δ wrong way r deg/s, ψ deg; largest raw ankle (clamp ticks); largest T/bound (ticks over); least ζ rail 0 | Compress (same) | tuck (same) |\n| --- | --- | --- | --- |';
