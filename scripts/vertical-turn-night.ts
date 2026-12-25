/**
 * Dev only: one job of the long search for a real climb (step 3, D). It needs node and nothing else, reads no file and steers itself by its own results.
 *   env STATION=medium-2.6 SEED=1 HOURS=1.5 OUT=<file> node vertical-turn-night.mjs
 * It looks for the climb of the clips: the nose past 45 degrees while the board is still under three quarters of the wall, the board within 45 degrees of its own way through the water until its highest nose, round by 120 degrees or more in the 0.6 s after, and down in front of the foam.
 * `STATION`: the wall, by the wave it is made after and how fast the water runs through its crest, m/s. `SEED`: where the draws begin. `HOURS`: when to stop. `SURFER`: `feet` (or none), the weight at the deck and the board on springs like ankles; `deck`, one stiff
 * piece with the board. `WAVE=<module>,<file>` (`vertical-turn-wave.ts`; not elsewhere, the recordings don't travel) with `MOMENT=29.9,32.8`: a recorded wave in place of the station's wall, the rides begun between these two moments of it, s. `HIPS=off`: without the hips' twist (the whole body turns with the board). `LEGS`: the most the legs may carry, body weights (2.1). `OUT` is written anew, one line of JSON each: the job; every cycle with its counts and its ten best plans; plans that count, three hundred at most; and `done`.
 */
import './vertical-turn-night-address';
import { appendFileSync, writeFileSync } from 'node:fs';
import { ride, OFF } from './vertical-turn-stiff';
import type { StiffSpec } from '../src/dev/stiffRide';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = any;
const G = 9.81, r3 = (x: number): number => Math.round(x * 1000) / 1000;
/** A wave that keeps its shape with that height and that much water through its crest, m/s: its pace, and from it the depth; the foam's line as fast against the pace as on the recorded wave. */
function wall(height: number, through: number, white: number, points: readonly (readonly [number, number])[]): Any {
  const pace = Math.sqrt(through * through + 2 * G * height);
  return { height, depth: r3((pace * pace) / G - height), peel: r3(pace * white), points, reach: 21 };
}
const BIG = [[0, 76], [3.15, 74], [4.5, 70], [8, 55], [12.61, 34], [18.91, 22]] as const, HIGH = [[0, 79], [3.15, 76], [4.5, 72], [8, 57], [12.61, 36], [18.91, 24]] as const, MEDIUM = [[0, 65], [2, 65], [4, 63], [6.3, 56], [12.6, 31], [18.9, 20]] as const;
/** The speed a ride begins with, m/s, is what our surfer has on these waves (`docs/research/stability/speed-budget`): on Big 5.0 after a turn to 9.7 in it, on Medium 3.6 to 7.2. */
const fast = { speed: [4.5, 10], ahead: [3, 8] }, slow = { speed: [3.5, 7.5], ahead: [2, 6.5] };
const STATIONS: Record<string, { strip?: Any; speed: number[]; ahead: number[] }> = {
  // The recorded walls themselves (`WAVE`).
  'big-own': fast, 'medium-own': slow,
  'big-5.3': { strip: wall(1.85, 5.3, 0.96, BIG), ...fast }, 'big-4.3': { strip: wall(1.85, 4.3, 1.01, BIG), ...fast }, 'big-3.4': { strip: wall(1.85, 3.4, 1.01, BIG), ...fast }, 'big-2.4': { strip: wall(1.85, 2.4, 1.01, BIG), ...fast }, 'big-1.0': { strip: wall(1.85, 1, 1.01, BIG), ...fast },
  // Medium's own wall between 31.2 and 34.0 s of the recorded sea, 0.5 to 12 m ahead of the white (28 readings a place), with the flow the slower wall gives it (`?steepPace=half`): the kindest piece of wave the Canyon has.
  'spell-1.4': { strip: wall(1.46, 1.4, 1, [[0, 67], [3, 67], [4, 66], [6, 57.5], [8, 39], [10, 25], [12, 20]]), ...slow },
  'high-2.5': { strip: wall(2.1, 2.5, 1.01, HIGH), ...fast }, 'high-0.7': { strip: wall(2.4, 0.7, 0.87, HIGH), ...fast },
  'medium-3.5': { strip: wall(1.3, 3.5, 1.05, MEDIUM), ...slow }, 'medium-2.6': { strip: wall(1.3, 2.6, 1.05, MEDIUM), ...slow }, 'medium-1.5': { strip: wall(1.3, 1.5, 1.05, MEDIUM), ...slow },
};
const env = process.env, name = env.STATION ?? 'medium-2.6', station = STATIONS[name], OUT = env.OUT!, seed = Number(env.SEED ?? 1), hours = Number(env.HOURS ?? 1.5), legs = Number(env.LEGS ?? 2.1);
if (!station) throw new Error(`no such STATION: ${name}; there are ${Object.keys(STATIONS).join(', ')}`);
if (!OUT) throw new Error('OUT names the file to write');
const hips = env.HIPS !== 'off' && env.SURFER !== 'deck';
const moment = env.MOMENT?.split(',').map(Number);
if (!station.strip !== !!env.WAVE || !!env.WAVE !== !!moment) throw new Error('medium-own and big-own, WAVE and MOMENT belong together');
const base = { shape: 'round', side: 1, ...(station.strip ? { strip: station.strip } : {}), room: 0.13, stand: env.SURFER === 'deck' ? 'deck' : 'feet', ...(hips ? { coil: { lower: 1.24, upper: 1.96, torque: 100, range: 50 } } : {}) } as const;
const clean = { from: 3, for: 2, nose: 75, before: true, legs, climb: true, clip: true };
const START: Record<string, number[]> = { speed: station.speed, heading: [0, 90], ahead: station.ahead, along: [3, 12], ...(moment ? { moment } : {}) };
// Every ride begins with half a second straight ahead and rolls into the low turn no faster than a body that stood can fall into it.
const TWO: Record<string, number[]> = { at: [0.5, 1], pace1: [80, 160], turn: [20, 170], rest: [0, 0.5], high: [0.2, 0.95], back: [20, 180], roll1: [10, 60], roll2: [-20, 30], roll3: [10, 60], trim0: [2, 10], trim1: [2, 14], trim2: [2, 35], trim3: [-10, 35], low: [0.05, 0.9], roll4: [0, 55], run: [40, 100], ...(hips ? { coil0: [-50, 50], coil1: [-50, 50], coil2: [-50, 50], coilHigh: [0.2, 1] } : {}) };
const keys = [...Object.keys(START), ...Object.keys(TWO)], bound = keys.map((k) => START[k] ?? TWO[k]);
const specOf = (x: number[]): StiffSpec => { const one: Any = { ...base }, two: Any = {}; keys.forEach((k, i) => { (k in START ? one : two)[k] = r3(bound[i][0] + x[i] * (bound[i][1] - bound[i][0])); }); return { ...one, two }; };

let state = (seed * 7919 + 12345) >>> 0;
const next = (): number => { state = (Math.imul(state, 1664525) + 1013904223) >>> 0; return state / 4294967296; };
const real = (o: Any): boolean => !!o.best && !!o.foot && o.foot.high <= 0.25 && o.fore >= 0.8 && o.heavy <= legs && o.wound <= 55 && !!o.clip && o.clip.off <= OFF;
/** The four things the clips show, each by itself among the real climbs; `front`: the foam's line passes 0.6 s or later after the highest nose, with the nose below level by then and the feet never pulled at. */
const stand = (o: Any): boolean => !!o.clip && o.clip.stand >= 45, goes = (o: Any): boolean => !!o.clip && o.clip.skid <= 45, round = (o: Any): boolean => !!o.clip && o.clip.round >= 120, front = (o: Any): boolean => !!o.clip && o.clip.white !== null && o.clip.white >= 0.6 && o.clip.down < 0 && o.low >= 0;
const NAMES = ['real', 'stand', 'goes', 'round', 'front', 'stand+goes', 'stand+goes+round', 'stand+goes+front', 'clips', 'nose55', 'nose65'], none = (): Record<string, number> => Object.fromEntries(['rides', ...NAMES].map((k) => [k, 0])), all = none();
const count = (c: Record<string, number>, o: Any): boolean => {
  c.rides += 1; if (!real(o)) return false;
  const a = stand(o), b = goes(o), d = round(o), e = front(o), hit = [true, a, b, d, e, a && b, a && b && d, a && b && e, a && b && d && e, o.best.high >= 0.7 && o.best.nose >= 55, o.best.high >= 0.7 && o.best.nose >= 65];
  NAMES.forEach((k, i) => { if (hit[i]) c[k] += 1; });
  return hit[8];
};

type One = { x: number[]; o: Any };
const began = Date.now(), left = (): number => hours * 3600e3 - (Date.now() - began), write = (line: Any): void => appendFileSync(OUT, `${JSON.stringify(line)}\n`);
writeFileSync(OUT, `${JSON.stringify({ job: { station: name, seed, hours, legs, surfer: base.stand, hips, strip: station.strip, moment } })}\n`);
/** The best of every cycle, for the cycles that go on from them. */
const kept: One[] = []; let shown = 0;
const far = (a: number[], b: number[]): number => Math.hypot(...a.map((v, i) => v - b[i]));
for (let cycle = 0; left() > 0; cycle += 1) {
  const c = none(), again = cycle % 4 === 3; let best: One[] = [];
  const go = (x: number[], turn: number): void => {
    const o = { cycle, turn, ...ride(specOf(x), 4, false, clean) }, hit = count(c, o); count(all, o); best.push({ x, o });
    if (shown < 300 && (hit ? next() < 0.2 : real(o) && stand(o) && goes(o) && front(o) && next() < 0.02)) { shown += 1; write(o); }
  };
  if (again) for (const k of kept) best.push(k);
  else for (let n = 0; n < 1200 && left() > 0; n += 1) go(keys.map(() => next()), 0);
  best.sort((a, b) => b.o.score - a.o.score); best = best.slice(0, 20);
  // Children of the twenty best: half of their numbers moved a little, a lot or hardly; one in five from two parents.
  for (let round = 1; round <= 60 && left() > 0; round += 1) {
    const from = best.slice();
    for (let n = 0; n < 50; n += 1) {
      const a = from[Math.floor(next() * from.length)].x, b = next() < 0.2 ? from[Math.floor(next() * from.length)].x : a, wide = [0.15, 0.05, 0.015][Math.floor(next() * 3)];
      go(a.map((v, i) => { const w = next() < 0.5 ? v : b[i]; return next() < 0.5 ? w : Math.max(0, Math.min(1, w + wide * (next() + next() - 1))); }), round);
    }
    best.sort((p, q) => q.o.score - p.o.score); best = best.slice(0, 20);
  }
  const top: One[] = []; for (const k of best) if (top.length < 10 && top.every((t) => far(t.x, k.x) > 0.05)) top.push(k);
  for (const k of top.slice(0, 3)) kept.push(k);
  kept.sort((a, b) => b.o.score - a.o.score); kept.length = Math.min(kept.length, 40);
  write({ cycle, again, minutes: Math.round((Date.now() - began) / 6000) / 10, ...c, best: top.map((k) => k.o) });
}
write({ done: true, minutes: Math.round((Date.now() - began) / 6000) / 10, ...all, best: kept.slice(0, 20).map((k) => k.o) });
