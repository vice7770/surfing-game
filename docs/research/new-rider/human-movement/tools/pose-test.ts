/**
 * Does the fit get a known pose back? The game's own drawn rides (`draw-rides.ts`) are seen by a made-up far lens, their points moved by
 * 1.5 % of body height, some hidden, and fitted (`pose-solve.ts`). Or `FIT=<fit.json>`: a fitted clip's own poses, lens and hidden points.
 *   env DRAWN=<drawn.json> node dist/scripts/pose-test.mjs
 */
import '../../../../../scripts/stability-location';
import { readFileSync, writeFileSync } from 'node:fs';
import { DEG, HEIGHT, I, REST, REST_WORLD, add, body, neutral, qexp, qinv, qmul, seen, sub, toCamera, turn, type Q, type V } from './pose-body';
import { MARKS, fitClip, type Picture, type Setup } from './pose-solve';
import { MEASURES, frameOf, isPlace, measures, spread, type Frame } from './pose-measures';

let seed = Number(process.env.SEED ?? 1);
const random = () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; };
const normal = () => Math.sqrt(-2 * Math.log(random() + 1e-12)) * Math.cos(2 * Math.PI * random());
const NOISE = Number(process.env.NOISE ?? 0.015);
const share = (xs: number[], k: number) => [...xs].sort((a, b) => a - b)[Math.floor(xs.length * k)];
type Marks = Record<string, [number, number]>;
const withRails = (m: Marks): Marks => { const r = [m.railToes, m.railHeels].sort((a, c) => a[0] - c[0]); return { ...m, railL: r[0], railR: r[1] }; };

/** The points of a drawn frame. */
function marks(f: any, cam: Q, px: number): Marks {
  const q = f.quaternion as Q;
  const D = f.world.map((w: Q, i: number) => qmul(w, qinv(REST_WORLD[i])));
  const p = f.place.map((v: V) => turn(q, v)) as V[];
  const head = (v: V) => add(p[5], turn(D[5], sub(v, REST.head)));
  const out: Record<string, V> = { crown: head(REST.crown), nose: head(REST.nose), chin: head(REST.chin), neck: p[4] };
  ['F', 'R'].forEach((s, k) => {
    const o = 9 * k, r = REST.side[k];
    out[`shoulder${s}`] = p[7 + o]; out[`elbow${s}`] = p[8 + o]; out[`wrist${s}`] = p[9 + o]; out[`fingers${s}`] = add(p[9 + o], turn(D[9 + o], sub(r.fingers, r.wrist)));
    out[`hip${s}`] = p[11 + o]; out[`knee${s}`] = p[12 + o]; out[`ankle${s}`] = p[13 + o]; out[`toes${s}`] = add(p[14 + o], turn(D[14 + o], sub(r.toe, r.ball)));
  });
  const flat = body(neutral());
  for (const k of ['boardNose', 'boardTail', 'railToes', 'railHeels']) out[k] = turn(q, flat.p[k]);
  return withRails(Object.fromEntries(Object.entries(out).map(([k, v]) => { const c = turn(cam, v); return [k, [500 + px * c[0], 500 - px * c[1]] as [number, number]]; })));
}
/** Moved by the reader's error; hips are read through clothes, so twice that. */
const spoil = (m: Marks, size: number, sure: (k: string) => number): Picture['p'] => Object.fromEntries(MARKS.map((k) => {
  const s = sure(k), e = NOISE * size * (/^hip/.test(k) ? 2 : 1);
  return [k, s ? [m[k][0] + normal() * e, m[k][1] + normal() * e, s] : null];
}));

interface Case { name: string; frames: Frame[]; pics: Picture[]; set: Setup }
const cases: Case[] = [];
if (process.env.DRAWN) {
  const { rides } = JSON.parse(readFileSync(process.env.DRAWN, 'utf8'));
  // The board's heading in the picture at the start: -90 is nose to the left, the surfer's back to the lens; 90 the front.
  const list = process.env.CASES ? JSON.parse(process.env.CASES) : [['turn-left-back', 9, 1.4, -90], ['turn-right-back', 9, 1.4, -90], ['pump', 11, 1.5, -60], ['compress-on', 9, 4.6, 90], ['snap-right', 11, 1.4, -120]];
  for (const [script, wave, from, bearing] of list as [string, number, number, number][]) {
    const ride = rides.find((r: any) => r.script === script && r.wave === wave);
    const all = ride.frames.filter((f: any) => f.t >= from - 1e-3 && f.t < from + 1.95 && f.phase === 'standing').filter((_: any, i: number) => i % 4 === 0);
    const px = 330, first = all[0].board.heading;
    const cam = qmul(qexp([8 * DEG, 0, 0]), qexp([0, (bearing - first) * DEG, 0]));
    const gone: Record<string, [number, number]> = { wristR: [8, 15], fingersR: [8, 15], ankleR: [18, 29], kneeR: [22, 29], toesR: [0, 29], boardTail: [0, 29], railL: [0, 9], railR: [0, 9] };
    const pics = all.map((f: any, i: number) => ({ t: f.t, p: spoil(marks(f, cam, px), px * HEIGHT, (k) => ((gone[k] && i >= gone[k][0] && i <= gone[k][1]) || random() < 0.05 ? 0 : /^hip/.test(k) ? 1 : 2)) }));
    cases.push({ name: `${script}/${wave}, board at ${bearing}`, frames: all.map((f: any) => ({ ...f, board: { ...f.board, heading: f.board.heading - first + bearing } })), pics, set: { tilt: [6, 6], yaw: [[bearing + 15, 30]], hints: [], error: NOISE } });
  }
} else {
  const { xs, pics, set } = JSON.parse(readFileSync(process.env.FIT!, 'utf8'));
  const states = xs.map((x: number[]) => new Float64Array(x)) as Float64Array[];
  const size = Math.exp(states[0][I.scale]) * HEIGHT;
  for (let n = 0; n < Number(process.env.TIMES ?? 3); n += 1) cases.push({
    name: `the clip's own poses, round ${n + 1}`, frames: states.map(frameOf), set,
    pics: states.map((x, t) => { const b = body(x), cam = toCamera(x); return { t: pics[t].t, p: spoil(withRails(Object.fromEntries(Object.entries(b.p).map(([k, v]) => [k, seen(x, cam, v)]))), size, (k) => pics[t].p[k]?.[2] ?? 0) }; }),
  });
}
const every: Record<string, number[]> = {}, against: Record<string, number[]> = {};
for (const c of cases) {
  const t0 = Date.now();
  const fit = fitClip(c.pics, c.set, process.env.TALK ? console.log : undefined);
  const wrong: Record<string, number[]> = Object.fromEntries(MEASURES.map((m) => [m, []]));
  fit.xs.forEach((x, t) => {
    const a = measures(c.frames[t]), b = measures(frameOf(x));
    const sd = spread(x, fit.cover![t]);
    for (const m of MEASURES) wrong[m].push(Math.abs(isPlace(m) ? b[m] - a[m] : ((b[m] - a[m] + 540) % 360) - 180));
    for (const m of MEASURES) (against[m] ??= []).push(wrong[m].at(-1)! / Math.max(1e-6, sd[m]));
  });
  for (const m of MEASURES) (every[m] ??= []).push(...wrong[m]);
  const deg = MEASURES.filter((m) => !isPlace(m)).flatMap((m) => wrong[m]), pl = MEASURES.filter(isPlace).flatMap((m) => wrong[m]);
  console.log(`${c.name}: ${c.pics.length} pictures, ${((Date.now() - t0) / 1000).toFixed(0)} s, cost ${fit.cost.toFixed(0)}. Angles off: half under ${share(deg, 0.5).toFixed(1)}, 9 in 10 under ${share(deg, 0.9).toFixed(0)} deg; places ${(share(pl, 0.5) * 100).toFixed(1)} and ${(share(pl, 0.9) * 100).toFixed(1)} % of height`);
}
console.log('\nevery measure, all cases: half under, 9 in 10 under; the last number: the error against the one the fit names itself (1: honest)');
const honest = (m: string) => Math.max(share(against[m], 0.5) / 0.67, share(against[m], 0.9) / 1.64);
for (const m of MEASURES) { const k = isPlace(m) ? 100 : 1; console.log(m.padEnd(24), (share(every[m], 0.5) * k).toFixed(1).padStart(6), (share(every[m], 0.9) * k).toFixed(1).padStart(6), (isPlace(m) ? '% of height' : 'deg').padEnd(12), honest(m).toFixed(1)); }
if (process.env.OUT) writeFileSync(process.env.OUT, JSON.stringify(Object.fromEntries(MEASURES.map((m) => [m, [share(every[m], 0.5), share(every[m], 0.9), honest(m)]]))));
