// aimrand.ts: the aim with the push over random states: how often it stops far short of the level aim, or flips between two neighbours a tick apart; for several ways of finding it
import { readFileSync } from 'node:fs';
import { scheduledDesign, DEFAULT_WEIGHTS, steadyTurn } from '../../../../../src/physics/predictiveBalance';
import { lawAt, missing, smoothed, faced, turnAt, slope, letIn as letInNew } from '../curved';
const D = 180 / Math.PI, A = JSON.parse(readFileSync(process.argv[2], 'utf8')), arm = A.lgp.curved, N = Number(process.argv[3] ?? 400);
const W: any = { ...DEFAULT_WEIGHTS, plantFloor: 6, railRows: 'G12b', riderBody: 'two', twistLegs: 'braced' }, law = arm.face.law;
let seed = 7; const rnd = (): number => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
let calls = 0;
type Way = (c: any, d: any, bank: number, twist: number, v: number, push: (x: readonly number[]) => { z: number[]; s: number[][] }) => { x: number[]; u: number[]; lean: number };
const now: Way = (c, d, b, tw, v, push) => turnAt(c, d, b, tw, v, 1, undefined, arm.face.slide, push, true);
const damped: Way = (c, d, b, tw, v, push) => turnAt(c, d, b, tw, v, 1, undefined, arm.face.slide, push, false);
const letIn: Way = (c, d, b, tw, v, push) => { const flat = turnAt(c, d, b, tw, v, 1); return { ...letInNew(c, d, flat, tw, v, 1, push), lean: flat.lean }; };
const ways: [string, Way][] = [['now', now], ['damped', damped], ['letIn', letIn]];
const got = ways.map(() => ({ short: 0, deeper: 0, flip: 0, roll: 0, ms: 0, worst: [] as string[], dr: [] as number[] }));
for (let i = 0; i < N; i += 1) {
  const near = process.argv[4] === 'near', v = near ? 4.5 + 2 * rnd() : 3.5 + 9 * rnd(), depth = near ? 0.3 : [0, 0.1, 0.195, 0.3][Math.floor(4 * rnd())], twist = (near ? 60 * rnd() - 30 : 90 * rnd() - 45) / D, side = rnd() < 0.5 ? -1 : 1, ask = (near ? 25 + 15 * rnd() : 8 + 37 * rnd()) / D * side, tf = (near ? side * (13 + 7 * rnd()) : 50 * rnd() - 25) / D;
  const run = (way: Way, dv: number, dt: number): { x: number[]; u: number[]; lean: number } => { const d = smoothed((s) => scheduledDesign(Math.max(4, s), depth, twist, W), v + dv), c = lawAt(arm, v + dv, depth); const t0 = performance.now(); const r = way(c, d, ask, twist, v + dv, (x) => faced(law, x, v + dv, 1, tf + dt)); tm += performance.now() - t0; return r; };
  let tm = 0; const d0 = smoothed((s) => scheduledDesign(Math.max(4, s), depth, twist, W), v), c0 = lawAt(arm, v, depth), flat = turnAt(c0, d0, ask, twist, v, 1);
  ways.forEach(([, way], k) => { tm = 0; const g = got[k], a = run(way, 0, 0), b = run(way, 0.02, 0.2 / D); g.ms += tm / 2;
    const la = Math.abs(a.lean) * D, lf = Math.abs(flat.lean) * D; if (la < lf - 3) { g.short += 1; if (g.worst.length < 12) g.worst.push(`${v.toFixed(1)} m/s depth ${depth} twist ${(twist * D).toFixed(0)} ask ${(ask * D).toFixed(0)} tilt ${(tf * D).toFixed(0)}: ${la.toFixed(0)} for ${lf.toFixed(0)}`); }
    if (la > lf + 3) g.deeper += 1; if (Math.abs(a.lean - b.lean) * D > 3) g.flip += 1; if (Math.abs(a.x[0] - b.x[0]) * D > 3) g.roll += 1; g.dr.push(Math.abs(a.x[0] - b.x[0]) * D); });
}
ways.forEach(([name], k) => { const g = got[k]; g.dr.sort((a, b) => a - b); console.log(`${name.padEnd(8)} of ${N}: stops 3 deg or more short of the level aim ${g.short}, goes 3 deeper ${g.deeper}; a neighbour (0.02 m/s, 0.2 deg of tilt): the lean flips by 3 deg ${g.flip}, the roll by 3 ${g.roll}, the roll goes by 95% ${g.dr[Math.floor(0.95 * N)].toFixed(2)} most ${g.dr[N - 1].toFixed(1)}; ${(g.ms / N).toFixed(3)} ms`); });
got[0].worst.forEach((w) => console.log('  now:', w)); got[2].worst.forEach((w) => console.log('  letIn:', w));
