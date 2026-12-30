/**
 * The found turns of 27 December, ridden again from the same kept entry with another address (order of 30 December 2026, 06:06 UTC): `readdress.ts` gives the surfer taken over the new address's switches at the take-over tick.
 *   env ADDRESS=<file> [WAS=<the address of the keep> WHEN=start] SEA=… WHO=… KEEPWAVE=… SWELL=big SEED=2 LINES=27,29,31 OUT=<json> node again.mjs
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { valueAt, type Part } from '../../../../src/dev/bodyPlan';
import { exactSea } from './exactSea';
import { physics } from './physics';
import { STEP, rideOf, wallOf, type Any } from './wholeRide';

const E = process.env, sea = exactSea()!, still = (sea.sea.sim as Any).solver.restLevel as number, all = readFileSync(E.RIDES ?? 'docs/research/stability/wall-turn/rides/real.jsonl', 'utf8').trim().split('\n').map((l) => JSON.parse(l) as Any).filter((x) => x.spec), out: Any[] = [], n = (x: Any, d = 2): string => (typeof x === 'number' && Number.isFinite(x) ? x.toFixed(d) : '–');
const PARTS: Part[] = ['across', 'legs', 'along', 'hip', 'twist', 'lean', 'shoulders'];
console.log('| ride | readings | highest nose, deg | at (share of the wall) | s after the take-over | nose every 0.05 s from there | 45 below after, s | feet at 0, 0.1, 0.2, 0.3 s, body weights | body up at -0.2, 0, 0.2 s, m/s | climb, m | through the water at -0.3, 0, 0.3 s, m/s | the game first lets go | falls |\n| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |');
for (const line of (E.LINES ?? '27,29,31').split(',').map(Number)) for (const reads of ['axis body roll', '']) {
  const one = all[line], o = rideOf(one.spec); o.enter = { tick: o.enter!.tick, ...(o.enter!.free ? { free: 1 as const } : {}), ...(reads ? { reads } : {}) };
  const name = String(one.name).replace(/-turn$/, ''); let q: ReturnType<typeof physics>;
  try { q = physics(o, wallOf(one), still, 1.4); } catch (x) { console.log(`| ${name} | ${reads || 'none'} | ${(x as Error).message} |`); out.push({ line, name, reads, none: (x as Error).message }); continue; }
  const at = (t: number): Any => q.ticks.find((x) => Math.abs(x.t - t) < STEP / 2 + 1e-6), end = Math.min(q.fell ?? 9, q.lets?.t ?? 9), row = Array.from({ length: 13 }, (_, k) => at(k * 0.05)).map((x) => (x && x.t < (q.fell ?? 9) ? Math.round(x.nose) : null)), down = q.ticks.find((x) => x.t > 0 && x.nose <= -45), before = q.ticks.filter((x) => x.t >= -1.2 && x.t <= 0), low = Math.min(...before.map((x) => x.over)), high = Math.max(...q.ticks.filter((x) => x.t <= Math.min(1, q.fell ?? 9)).map((x) => x.over));
  const late = down && down.t > end; console.log(`| ${name} | ${reads || 'none'} | ${n(at(0).nose, 1)} | ${n(q.snap.high)} | ${n(q.top - o.enter!.tick * STEP)} | ${row.map((v) => v ?? '–').join(' ')} | ${down ? `${n(down.t)}${late ? ' (after it is lost)' : ''}` : 'never'} | ${[0, 0.1, 0.2, 0.3].map((t) => n(at(t)?.load)).join(', ')} | ${[-0.2, 0, 0.2].map((t) => n(at(t)?.up, 1)).join(', ')} | ${n(high - low)} | ${[-0.3, 0, 0.3].map((t) => n(at(t)?.water, 1)).join(', ')} | ${q.lets ? `${n(q.lets.t)} s (${q.lets.why})` : 'not'} | ${q.fell === undefined ? 'not within 1.4 s' : `${n(q.fell)} s (${q.why})`} |`);
  const curve = Array.from({ length: 25 }, (_, k) => -0.6 + 0.05 * k).map((t) => { const x = at(t); if (!x) return null; const T = q.top + x.t; return { t: Number(t.toFixed(2)), nose: x.nose, high: x.high, body: x.over - still, rise: x.up, water: x.water, load: x.load, lean: x.tilt, off: x.lean, deck: x.deck, swing: x.swing, coil: x.coil, spin: x.spin, legs: x.legs, back: x.aback, front: x.front, over: x.floats, left: x.left, limit: x.least, asked: Object.fromEntries(PARTS.map((p) => [p, valueAt((o.plan as Any)[p], o.plan, T) ?? null])) }; });
  const way = Array.from({ length: 14 }, (_, k) => 0.1 * k).map((after) => { const x = q.ticks.find((y) => Math.abs(y.t + q.top - o.enter!.tick * STEP - after) < STEP / 2 + 1e-6) as Any; return x ? { after: Number(after.toFixed(1)), nose: x.nose, high: x.high, water: x.water, rise: x.up, load: x.load, deck: x.deck, lean: x.tilt, angle: x.angle, over: x.floats, wet: x.wet, bank: x.bank } : null; });
  out.push({ line, name, reads, way, top: q.top, high: q.snap.high, down: down?.t ?? null, lets: q.lets ?? null, fell: q.fell ?? null, why: q.why, told: q.told, row, curve });
}
if (E.OUT) writeFileSync(E.OUT, JSON.stringify({ address: readFileSync(E.ADDRESS!, 'utf8').trim(), was: E.WAS ? readFileSync(E.WAS, 'utf8').trim() : null, when: E.WHEN ?? 'take-over', rides: out }));
