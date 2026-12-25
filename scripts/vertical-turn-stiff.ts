/**
 * Dev only: the board alone on the steep strip, with a surfer who can't fall (`src/dev/stiffRide.ts`). A search as in `scripts/vertical-turn.ts`: draws plans, keeps the best, tries small changes.
 *   env ADDRESS=<file> PLAN=<json file> PART=0/3 OUT=<f> node dist/scripts/vertical-turn-stiff.mjs
 * (`SEARCH=<the address itself>` in place of `ADDRESS` where no file may be read: `vertical-turn-night.ts`.)
 * With `WAVE=<module>,<file>` (`vertical-turn-wave.ts`) on a recorded wave; `moment` is then where in the recording a ride begins, s.
 */
import './stability-location';
import { readAddress } from './stability-address';
import { appendFileSync, readFileSync, writeFileSync } from 'node:fs';
import { Vector3 } from 'three';
import { surfZoneConfigFor } from '../src/game/PhysicalMode';
import { physicalSettingsFor } from '../src/game/SurfConditions';
import { createWaterSample } from '../src/physics/SurfWater';
import { RIDER_KEYS } from '../src/dev/faceRide';
import { StiffRide, type StiffSpec } from '../src/dev/stiffRide';
import { recordedWave } from './vertical-turn-wave';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = any;
const DEG = 180 / Math.PI, STEP = 1 / 60, r = (x: number, d = 2): number => Math.round(x * 10 ** d) / 10 ** d;
const search = process.env.SEARCH ?? readAddress(process.env.ADDRESS!, process.env.EXTRA ?? '');
(globalThis as { location?: { search: string } }).location = { search };
const config = surfZoneConfigFor(physicalSettingsFor('canyon', { swell: 'big', tide: 'mid', wind: 'calm', time: 'midday' }, { stage: 2, compute: 'cpu' }), 1, false) as Any;
const options: Record<string, unknown> = {};
for (const key of RIDER_KEYS) if (config[key] !== undefined) options[key] = config[key];
const nose = new Vector3(), up = new Vector3(), middle = new Vector3(), w = createWaterSample();
const wave = await recordedWave();

/** Between the fins, in the board's own frame, m. */
const TAIL = new Vector3(0, 0, -0.7), tail = new Vector3(), moves = new Vector3(), sideways = new Vector3();
/** Half a board, m: its middle that far from the foam, all of it is on clean wall. */
const HALF = 0.9;
/** A climb is on the water while the board's middle is no further off it than this, m. */
export const OFF = 0.12;
/** `clean`: the turn is to be made beside the broken part and the way down in front of it: the highest nose `from` m from the foam or more, and all of the board on clean wall for `for` s after it. More nose than `nose` degrees earns nothing. `before`: coming down before the
 * foam's line passes is the aim, not staying clear of it: 0.7 s or later after the highest nose, low on the wave and well ahead of its crest. `legs`: the most weight the legs can hold, body weights; a ride that asks for 0.4 more is worth half. `climb`: only a real climb is worth
 * something, one from the foot of the wall with the tail going forward through the water; a board that the rushing water carries up sideways or backward is not climbing.
 * `clip`: worth something is what the clips show (`clip` in the ride's line): the nose up on the wall itself, the board going where it points until its highest nose, round in the 0.6 s after and down in front of the foam; each in the measure it is there, all four together. */
export interface Clean { from: number; for: number; nose?: number; before?: boolean; legs?: number; climb?: boolean; clip?: boolean }
export function ride(spec: StiffSpec, seconds: number, keep: boolean, clean?: Clean): Any {
  const run = new StiffRide(spec, options, wave), { board, face, water } = run, rows: Any[] = [];
  let end = 'time';
  for (let n = 0; n < seconds * 60; n += 1) {
    run.step();
    const c = board.position, v = board.velocityAt(c, middle).clone();
    water.sampleAt(c.x, c.y, c.z, w);
    nose.set(0, 0, 1).applyQuaternion(board.orientation); up.set(0, 1, 0).applyQuaternion(board.orientation);
    const N = Math.max(0.05, w.normalY), deep = (w.surfaceY - c.y) / N;
    const row = { t: run.time, d: run.ahead, s: run.along, y: c.y, high: run.high, pitch: Math.asin(Math.max(-1, Math.min(1, nose.y))) * DEG, head: run.turned, n: [nose.x, nose.y, nose.z], slope: Math.acos(Math.min(1, w.normalY)) * DEG, vg: Math.hypot(v.x, v.z), vy: v.y,
      vw: Math.hypot(v.x - w.flowX, v.y - w.flowY, v.z - w.flowZ), roll: run.roll, asked: run.asked, square: up.x * w.normalX + up.y * w.normalY + up.z * w.normalZ, deep, wet: board.wettedArea, load: run.load, lean: run.lean, room: run.room, across: run.across, place: run.place, stage: run.stage, under: 0, slip: 0, skid: 0, spin: board.angularVelocity.dot(up) * DEG, coil: run.coil, hips: run.coilPush, legs: 0, body: [0, 0, 0], tall: face.highAt?.(c.x) ?? face.height };
    // Which way the board itself goes through the water, deg from where it points (`skid`, at its middle; slower than a walk it has no way), and its tail (`slip`: past about 18 the fins have lost their grip, past 90 it goes backward).
    moves.set(v.x - w.flowX, v.y - w.flowY, v.z - w.flowZ); sideways.crossVectors(up, nose); if (row.vw > 1) row.skid = Math.atan2(Math.abs(moves.dot(sideways)), moves.dot(nose)) * DEG;
    board.toWorld(TAIL, tail); board.velocityAt(tail, moves); water.sampleAt(tail.x, tail.y, tail.z, w); moves.set(moves.x - w.flowX, moves.y - w.flowY, moves.z - w.flowZ); row.slip = Math.atan2(Math.abs(moves.dot(sideways.crossVectors(up, nose))), moves.dot(nose)) * DEG; if (!Number.isFinite(row.slip)) row.slip = 0;
    middle.copy(run.body); water.sampleAt(middle.x, middle.y, middle.z, w); row.under = (w.surfaceY - middle.y) / Math.max(0.05, w.normalY); row.body = [middle.x, middle.y, middle.z];
    rows.push(row);
    if (row.d < -3) { end = 'over the back'; break; }
    if (row.deep > 0.8) { end = 'swallowed'; break; }
    if (row.square < 0.17) { end = 'turned over'; break; }
    if (row.high > 1 + 1.5 / face.height) { end = 'thrown'; break; }
    if (row.s < -1.5) { end = 'in the foam'; break; }
    if (face.over) { end = 'the recording ends'; break; }
  }
  // What the legs would carry with the body's middle over the deck, in line with the push and at one length, body weights: from its own path, a twentieth of a second to either side. On a hollow wall that is less than the weight on the deck, as the middle goes round the smaller circle. Where the push swings round
  // quickly that body would be flung about, which no surfer does; there the weight on the deck counts.
  for (let i = 0; i < rows.length; i += 1) {
    const a = rows[Math.max(0, i - 3)], b = rows[Math.min(rows.length - 1, i + 3)], whole = i >= 3 && i + 3 < rows.length;
    rows[i].legs = whole ? Math.hypot(...[0, 1, 2].map((k) => (a.body[k] - 2 * rows[i].body[k] + b.body[k]) / (3 * STEP) ** 2 / 9.81 + (k === 1 ? 1 : 0))) : rows[i].load;
    rows[i].legs = Math.min(rows[i].legs, Math.max(0, rows[i].load));
  }
  const angle = (a: number[], b: number[]): number => Math.acos(Math.max(-1, Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2]))) * DEG;
  const good = (o: Any): boolean => o.d > -0.1 && o.deep < 0.15 && o.deep > -0.35 && o.square >= 0.5 && o.under < 0, brief = (o: Any): Any => (o ? { t: r(o.t), s: r(o.s, 1), high: r(o.high), nose: r(o.pitch, 0), head: r(o.head, 0), vg: r(o.vg, 1), vy: r(o.vy, 1), vw: r(o.vw, 1), slope: r(o.slope, 0), load: r(o.load), across: r(o.across), place: r(o.place), ...(wave ? { tall: r(o.tall) } : {}) } : null);
  let best: Any, near = 0;
  const worth = (o: Any): number => Math.min(1, Math.max(0, o.pitch) / (clean?.nose ?? 78)) * Math.min(1, o.high / 0.75) * (clean ? Math.max(0.3, Math.min(1, o.s / clean.from)) : 1);
  for (const o of rows) if (good(o)) { const p = worth(o); if (p > near) { near = p; best = o; } }
  // Where more nose earns nothing, the highest nose among the places that are as good.
  if (clean?.nose) for (const o of rows) if (good(o) && worth(o) >= near - 0.02 && (!best || o.pitch > best.pitch)) best = o;
  const at = rows.indexOf(best), from = rows.findIndex((o) => o.stage >= 3);
  let quick = 0, half = 0, down = Number.NaN, after = 0, clear = 0, sixty = Number.NaN, forty = Number.NaN, rode = 0, passes = Number.NaN, nosePass = Number.NaN, pass: Any = null;
  if (at >= 0) for (let i = at; i < rows.length; i += 1) {
    if (i + 6 < rows.length) quick = Math.max(quick, angle(rows[i].n, rows[i + 6].n) / 0.1);
    if (rows[i].t - best.t <= 0.5001) half = Math.max(half, angle(best.n, rows[i].n));
    // The nose at the beach and down the face again.
    if (!Number.isFinite(down) && rows[i].pitch < 0 && Math.abs(rows[i].head) <= 60) down = rows[i].t - best.t;
  }
  // After the highest nose, s: how long the whole board stays on the clean part of the wall (`clear`); when the foam's line passes its middle (`passes`), and where the nose is then, how high up it is and how far ahead of the crest, m; how long it rides on, on the front of the wave
  // and right way up (`rode`); and when its nose is 40 and 60 degrees below level (`forty`, `sixty`).
  if (at >= 0) for (let i = at; i < rows.length; i += 1) {
    if (!Number.isFinite(sixty) && rows[i].pitch <= -60 && rows[i].d > -0.1) sixty = rows[i].t - best.t;
    if (!Number.isFinite(forty) && rows[i].pitch <= -40 && rows[i].d > -0.1) forty = rows[i].t - best.t;
    if (i === at || rows[i].t - best.t > 2.0001) continue;
    const t = rows[i].t - best.t, was = rows[i - 1].t - best.t;
    if (rode === was && rows[i].d > -0.1 && rows[i].square > 0.2 && rows[i].deep < 0.3) rode = t;
    if (clear === was && rode === t && rows[i].s > HALF) clear = t;
    if (!Number.isFinite(passes) && rode === t && rows[i].s <= 0) { passes = t; nosePass = rows[i].pitch; pass = rows[i]; }
  }
  if (Number.isFinite(down)) for (const o of rows) if (o.t > best.t + down && o.t <= best.t + down + 1 && good(o)) after += STEP;
  const foot = rows.slice(0, at >= 0 ? at : rows.length).reduce((a: Any, o) => (o.t > spec.two.at && (!a || o.high < a.high) ? o : a), undefined);
  // How far off the board's middle line the push would have to work, m, from the climb's start to the nose down again: the share of that time past the feet's edge, and the most, both while the deck carries a third of a body weight.
  const span = foot && at >= 0 ? rows.filter((o) => o.t >= foot.t && o.t <= best.t + (Number.isFinite(down) ? down : 0.5) && o.load > 0.33) : [];
  const past = span.length ? span.filter((o) => Math.abs(o.across) > 0.135).length / span.length : 0, most = span.reduce((m, o) => Math.max(m, Math.abs(o.across)), 0);
  // The least the deck pushes back from the highest nose to a second after the nose is down, body weights: under nothing, the hand holds the board to the feet, which feet can't.
  const low = at >= 0 ? rows.filter((o) => o.t >= best.t && o.t <= best.t + (Number.isFinite(down) ? down + 1 : 0.5)).reduce((m, o) => Math.min(m, o.load), 9) : 0;
  // The most the legs carry from the start (once the board has settled) until a second after the highest nose or until the foam's line passes, body weights, and when, s from the highest nose; and the most weight on the deck.
  const carried = at >= 0 ? rows.filter((o) => o.t >= 0.3 && o.t <= best.t + Math.min(1, Number.isFinite(passes) ? passes : 1)).reduce((a: Any, o) => (!a || o.legs > a.legs ? o : a), undefined) : undefined, heavy = carried?.legs ?? 0, deck = at >= 0 ? rows.filter((o) => o.t >= 0.3 && o.t <= best.t + 0.5).reduce((m, o) => Math.max(m, o.load), 0) : 0, bears = clean?.legs ? 1 / (1 + (Math.max(0, heavy - clean.legs) / 0.4) ** 2) : 1;
  // The climb, from the lowest point until 0.15 s before the highest nose (from there on the tail may go): the share of it with the tail within 30 degrees of forward, and what the climb is worth.
  const up2 = foot && at >= 0 ? rows.filter((o) => o.t >= foot.t && o.t <= best.t - 0.15) : [], fore = up2.length ? up2.filter((o) => o.slip <= 30).length / up2.length : 0, goes = up2.length ? up2.reduce((a, o) => a + Math.max(0, Math.min(1, (o.slip - 20) / 70)), 0) / up2.length : 1;
  // How long before the highest nose the tail lets go for good, s; the nose 0.15 s before it, deg; and the least weight on the deck from the foot to the highest nose (under nothing: the deck would have to pull at the feet).
  const climbed = foot && at >= 0 ? rows.filter((o) => o.t >= foot.t && o.t <= best.t) : [], held = climbed.reduce((t, o) => (o.slip <= 30 ? o.t : t), foot?.t ?? 0), lets = best ? best.t - held : 0, before = at >= 9 ? rows[at - 9].pitch : Number.NaN, light = climbed.reduce((m, o) => Math.min(m, o.load), 9);
  // What the clips show, read from the highest nose of all on the way up (`peak`), whatever the height: the most nose while the board is still under three quarters of the wall (`stand`); how far its own way through the water comes from where it points until then (`skid`); how far
  // its nose comes round in the 0.6 s after (`round`, between its two directions; `turns`, about the board's own upright); and when the foam's line passes after it (`white`), and the nose then. `off`: how far the board's middle came off the water on the way up, m: in the hollow in front of the wall this
  // wave knows nothing of the water but the nearest surface, now the wall's, now the flat's, and throws a board about that has left it.
  const peak = climbed.reduce((a: Any, o) => (good(o) && o.deep > -OFF && (!a || o.pitch > a.pitch) ? o : a), undefined), k0 = peak ? rows.indexOf(peak) : -1, way = peak ? climbed.filter((o) => o.t <= peak.t) : [], then = peak ? rows.slice(k0 + 1).filter((o) => o.t <= peak.t + 0.6001) : [];
  // The same turn as a lens on the beach sees it (`seen`), the way the clips are read: the nose's way round in the picture, in the 0.6 s after, deg; not followed while the board points nearly at the lens or away from it.
  let seen = 0, was = peak ? Math.atan2(peak.n[1], run.side * peak.n[0]) : 0, most6 = 0;
  for (const o of then) { const x = run.side * o.n[0], y = o.n[1]; if (Math.hypot(x, y) < 0.25) continue; const now = Math.atan2(y, x), step = now - was; seen += (step - 2 * Math.PI * Math.round(step / (2 * Math.PI))) * DEG; was = now; most6 = Math.max(most6, Math.abs(seen)); }
  const clip = peak ? { t: peak.t, nose: peak.pitch, high: peak.high, stand: way.reduce((m, o) => (o.high <= 0.75 ? Math.max(m, o.pitch) : m), -90), skid: way.reduce((m, o) => Math.max(m, o.skid), 0), round: then.reduce((m, o) => Math.max(m, angle(peak.n, o.n)), 0), turns: Math.abs(then.reduce((a, o) => a + o.spin * STEP, 0)), seen: most6, off: way.reduce((m, o) => Math.max(m, -o.deep), 0),
    white: pass ? pass.t - peak.t : null, down: pass ? pass.pitch : null } : null;
  // The hips in that turn: their twist at the highest nose and a second after it (a turn that ends twisted is not finished), deg; the most they push the board, N m, and what they give it in all toward the turn, N m s, from 0.2 s before to 0.6 s after; and the weight on the feet in the 0.6 s after, in the middle and at its least,
  // body weights: the feet pass on 203 N m for each.
  const near2 = peak ? rows.filter((o) => o.t > peak.t - 0.2 && o.t <= peak.t + 0.6001) : [], later = peak ? rows.reduce((a: Any, o) => (o.t <= peak.t + 1.0001 ? o : a), peak) : null, loads = then.map((o) => o.load).sort((a, b) => a - b);
  const hips = peak && spec.coil ? { top: r(peak.coil, 0), later: r(later.coil, 0), after: r(later.t - peak.t), most: r(near2.reduce((m, o) => Math.max(m, Math.abs(o.hips)), 0), 0), gave: r(near2.reduce((a, o) => a - o.hips * STEP, 0), 1), feet: r(loads[loads.length >> 1] ?? 0), least: r(loads[0] ?? 0) } : null;
  const real = clean?.climb ? (0.1 + 0.9 * (1 - goes)) * (0.2 + 0.8 * Math.max(0, Math.min(1, (0.65 - (foot?.high ?? 1)) / 0.4))) : 1;
  // `front`: how long the board is in front of the foam's line; 0.6 s and more with the nose down counts as coming down in front of it.
  const front = Number.isFinite(passes) ? passes * (nosePass < 0 ? 1 : 0.5) : clean && rode < clean.for - 0.03 ? rode / 2 : rode;
  const turn = Math.min(1, half / 120) / 2 + (down <= 0.7 ? 0.5 : Number.isFinite(down) ? 0.25 : 0) + (sixty <= 0.7 ? 1 : Number.isFinite(sixty) ? 0.4 : 0), stay = clean ? 2 * Math.min(1, front / 0.6) + (2 * Math.min(clean.for, clear)) / clean.for : 0;
  const swift = Math.min(1, half / 120) / 2 + (down <= 0.35 ? 0.5 : Number.isFinite(down) ? 0.25 : 0) + (forty <= 0.45 ? 1 : forty <= 0.7 ? 0.7 : Number.isFinite(forty) ? 0.4 : 0), below = pass ? Math.max(0, Math.min(1, pass.d / 1.5)) : clean && rode >= clean.for - 0.03 ? 1 : 0;
  const cleanly = near > 0.4 ? near * (clean?.before ? swift + 2 * Math.min(1, front / 0.7) + below : turn + stay) * (low < 0.1 ? 0.85 : 1) * (1 - 0.3 * past) * bears * real : 0;
  const sum = clean ? 2 * near * (clean.climb ? real * bears : 1) + (low < -0.1 ? 0.5 : 1) * cleanly : 2 * near + (low < -0.1 ? 0.5 : 1) * (near > 0.5 ? near * (Math.min(1, half / 120) + (Number.isFinite(down) ? Math.max(0, 1 - down / 1.5) + after : 0)) : 0);
  // How far the hips had to twist, deg, up to a second after the highest nose; past their range the body is not ours.
  const wound = rows.filter((o) => !best || o.t <= best.t + 1).reduce((m, o) => Math.max(m, Math.abs(o.coil)), 0), part = (x: number): number => 0.1 + 0.9 * Math.max(0, Math.min(1, x));
  const as = clip ? part((0.7 * Math.min(45, clip.stand)) / 45 + 0.3 * Math.max(0, Math.min(1, (clip.stand - 45) / 20))) * part((110 - clip.skid) / 70) * part((0.7 * Math.min(120, clip.round)) / 120 + 0.3 * Math.max(0, (clip.round - 120) / 60)) * part(front / 0.7) : 0;
  const clips = 0.2 * near + 10 * as * (0.5 + 0.5 * Math.min(1, (clip?.high ?? 0) / 0.7)) * real * bears * (low < -0.1 ? 0.5 : 1) * (1 - 0.3 * past) / (1 + Math.max(0, wound - 55) / 10) / (1 + (Math.max(0, (clip?.off ?? 0) - 0.08) / 0.04) ** 2);
  const total = clean?.clip ? clips : sum, score = Number.isFinite(total) ? total : 0;
  return { spec, ...(wave ? { height: r(face.height), way: run.side } : {}), end, lastT: r(rows[rows.length - 1].t), near: r(near, 3), score: r(score, 3), foot: brief(foot), best: brief(best), back: from >= 0 ? brief(rows[from]) : null, quick: r(quick, 0), half: r(half, 0), down: Number.isFinite(down) ? r(down) : null, clear: r(clear), rode: r(rode), passes: Number.isFinite(passes) ? r(passes) : null, nosePass: Number.isFinite(nosePass) ? r(nosePass, 0) : null, highPass: pass ? r(pass.high) : null, aheadPass: pass ? r(pass.d) : null, sixty: Number.isFinite(sixty) ? r(sixty) : null, forty: Number.isFinite(forty) ? r(forty) : null, after: r(after), past: r(past), most: r(most), low: r(low), heavy: r(heavy), deck: r(deck), heavyAt: carried ? r(carried.t - best.t) : null, fore: r(fore), slip: best ? r(best.slip, 0) : null, climbs: foot && at >= 0 ? r(best.t - foot.t) : null, lets: r(lets), nose15: Number.isFinite(before) ? r(before, 0) : null, light: climbed.length ? r(light) : null, wound: r(wound, 0), hips, clip: clip && Object.fromEntries(Object.entries(clip).map(([k, v]) => [k, v === null ? null : r(v, k === 't' || k === 'high' || k === 'white' || k === 'off' ? 2 : 0)])),
    ...(keep ? { rows } : {}) };
}

/**
 * Hansen's evolution strategy (CMA-ES): draws `many` tries a round around a middle, moves the middle to the better half of them and learns which numbers have to change together. `f` is to be made as large as it goes; every
 * number runs from 0 to 1. `like`: how much the first steps of any two numbers go together (1 on the diagonal); `each`: told the middle after every round, ends the climb with true.
 */
export function climb(f: (x: number[]) => number, from: number[], wide: number, many: number, rounds: number, next: () => number, like?: number[][], each?: (middle: number[], size: number, round: number) => boolean | void): void {
  const n = from.length, half = many >> 1, raw = Array.from({ length: half }, (_, i) => Math.log(half + 0.5) - Math.log(i + 1)), all = raw.reduce((a, b) => a + b, 0), W = raw.map((x) => x / all), eff = 1 / W.reduce((a, b) => a + b * b, 0);
  const cs = (eff + 2) / (n + eff + 5), ds = 1 + 2 * Math.max(0, Math.sqrt((eff - 1) / (n + 1)) - 1) + cs, cc = (4 + eff / n) / (n + 4 + (2 * eff) / n), c1 = 2 / ((n + 1.3) ** 2 + eff), cm = Math.min(1 - c1, (2 * (eff - 2 + 1 / eff)) / ((n + 2) ** 2 + eff)), usual = Math.sqrt(n) * (1 - 1 / (4 * n) + 1 / (21 * n * n));
  const gauss = (): number => Math.sqrt(-2 * Math.log(Math.max(1e-12, next()))) * Math.cos(2 * Math.PI * next());
  let m = from.slice(), size = wide, C = like?.map((x) => x.slice()) ?? Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i === j ? 1 : 0))), ps = new Array<number>(n).fill(0), pc = new Array<number>(n).fill(0);
  for (let g = 0; g < rounds; g += 1) {
    // The square root of C by its own axes (Jacobi).
    const A = C.map((x) => x.slice()), V: number[][] = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i === j ? 1 : 0)));
    for (let sweep = 0; sweep < 12; sweep += 1) {
      let off = 0; for (let i = 0; i < n; i += 1) for (let j = i + 1; j < n; j += 1) off += A[i][j] ** 2;
      if (off < 1e-16) break;
      for (let i = 0; i < n; i += 1) for (let j = i + 1; j < n; j += 1) {
        if (Math.abs(A[i][j]) < 1e-14) continue;
        const th = (A[j][j] - A[i][i]) / (2 * A[i][j]), t = Math.sign(th || 1) / (Math.abs(th) + Math.sqrt(th * th + 1)), c = 1 / Math.sqrt(t * t + 1), q = t * c;
        for (let k = 0; k < n; k += 1) { const a = A[k][i], b = A[k][j]; A[k][i] = c * a - q * b; A[k][j] = q * a + c * b; }
        for (let k = 0; k < n; k += 1) { const a = A[i][k], b = A[j][k]; A[i][k] = c * a - q * b; A[j][k] = q * a + c * b; }
        for (let k = 0; k < n; k += 1) { const a = V[k][i], b = V[k][j]; V[k][i] = c * a - q * b; V[k][j] = q * a + c * b; }
      }
    }
    const D = A.map((x, i) => Math.sqrt(Math.max(1e-12, x[i])));
    const tries = Array.from({ length: many }, () => {
      const z = Array.from({ length: n }, gauss), y = V.map((row) => row.reduce((a, v, k) => a + v * D[k] * z[k], 0)), x = m.map((v, i) => v + size * y[i]), held = x.map((v) => Math.max(0, Math.min(1, v)));
      return { y, held, worth: f(held) - x.reduce((a, v, i) => a + (v - held[i]) ** 2, 0) };
    }).sort((a, b) => b.worth - a.worth);
    const step = m.map((_, i) => W.reduce((a, w, k) => a + w * tries[k].y[i], 0));
    m = m.map((v, i) => Math.max(-0.1, Math.min(1.1, v + size * step[i])));
    const white = V[0].map((_, k) => V.reduce((a, row, i) => a + row[k] * step[i], 0) / D[k]), turned = V.map((row) => row.reduce((a, v, k) => a + v * white[k], 0));
    ps = ps.map((v, i) => (1 - cs) * v + Math.sqrt(cs * (2 - cs) * eff) * turned[i]);
    const long = Math.hypot(...ps), on = long / Math.sqrt(1 - (1 - cs) ** (2 * (g + 1))) < (1.4 + 2 / (n + 1)) * usual ? 1 : 0;
    pc = pc.map((v, i) => (1 - cc) * v + on * Math.sqrt(cc * (2 - cc) * eff) * step[i]);
    C = C.map((row, i) => row.map((v, j) => (1 - c1 - cm) * v + c1 * (pc[i] * pc[j] + (1 - on) * cc * (2 - cc) * v) + cm * W.reduce((a, w, k) => a + w * tries[k].y[i] * tries[k].y[j], 0)));
    size = Math.min(0.3, size * Math.exp((cs / ds) * (long / usual - 1)));
    if (size < 0.002 || each?.(m, size, g + 1)) break;
  }
}

if (process.env.PLAN) {
  const plan = JSON.parse(readFileSync(process.env.PLAN, 'utf8')) as Any, [part, of] = (process.env.PART ?? '0/1').split('/').map(Number), OUT = process.env.OUT!, R = plan.search;
  writeFileSync(OUT, `${JSON.stringify({ plan })}\n`);
  if (plan.one) appendFileSync(OUT, `${JSON.stringify(ride(plan.one, plan.seconds, true))}\n`);
  // `again: [files]`: every plan of earlier files as it was, under this plan's `clean`.
  else if (plan.again) for (const f of plan.again as string[]) readFileSync(f, 'utf8').trim().split('\n').map((l) => JSON.parse(l) as Any).filter((o) => o.spec).forEach((o, n) => { if (n % of === part) appendFileSync(OUT, `${JSON.stringify({ round: o.round, ...ride(o.spec, plan.seconds, false, plan.clean) })}\n`); });
  else R.sets.forEach(({ ranges, ...set }: Any, n: number) => {
    if (n % of !== part) return;
    // `ranges`: this set's own, in place of the search's. `shift`: the earlier plans are ridden from so many metres further along as well.
    const range = (k: string): [number, number] => ranges?.[k] ?? R[k];
    let state = (R.seed + 7919 * n) >>> 0;
    const next = (): number => { state = (Math.imul(state, 1664525) + 1013904223) >>> 0; return state / 4294967296; };
    const value = ([a, b]: [number, number], old?: number): number => r(Math.max(a, Math.min(b, old === undefined ? a + (b - a) * next() : next() < 0.5 ? old : old + (b - a) * 0.15 * (next() + next() - 1))), 3);
    // `from: [files]`: the best plans of earlier searches on the same shape and side, ridden again under this set's rules.
    let best: Any[] = (R.from ?? []).flatMap((f: string) => readFileSync(f, 'utf8').trim().split('\n').slice(1).map((l) => JSON.parse(l))).filter((o: Any) => o.spec && o.spec.shape === set.shape && o.spec.side === set.side && (!R.climb || JSON.stringify(o.spec.strip) === JSON.stringify(set.strip))).sort((a: Any, b: Any) => b.score - a.score).slice(0, R.take ?? 40)
      .flatMap((o: Any) => ((R.shift ?? [0]) as number[]).map((more) => ({ round: -1, ...ride({ ...o.spec, ...set, along: r(o.spec.along + more, 3) }, plan.seconds, false, R.clean) })));
    for (const o of best) appendFileSync(OUT, `${JSON.stringify(o)}\n`);
    const wall = Date.now();
    // `climb: { starts, wide, many, rounds, apart, skip }`: from the best earlier plans that are not alike (without the first `skip`), each made better by itself.
    if (R.climb) {
      const K = R.climb, start = ['speed', 'heading', 'ahead', 'along', ...(R.moment ? ['moment'] : [])], hands = Object.keys(R.two), keys = [...start, ...hands], bound = keys.map((k, i) => (i < start.length ? range(k) : (R.two[k] as [number, number])));
      const flat = (spec: Any): number[] => keys.map((k, i) => Math.max(0, Math.min(1, (((i < start.length ? spec[k] : spec.two[k]) ?? bound[i][0]) - bound[i][0]) / (bound[i][1] - bound[i][0]))));
      const specOf = (x: number[]): Any => { const one: Any = { ...set }, two: Any = {}; keys.forEach((k, i) => { (i < start.length ? one : two)[k] = r(bound[i][0] + x[i] * (bound[i][1] - bound[i][0]), 4); }); return { ...one, two }; };
      const picked: number[][] = [];
      for (const o of best.sort((a, b) => b.score - a.score)) { const x = flat(o.spec); if (picked.length < K.starts + (K.skip ?? 0) && picked.every((y) => Math.hypot(...y.map((v, i) => v - x[i])) > (K.apart ?? 0.4))) picked.push(x); }
      picked.forEach((x, k) => {
        if (k < (K.skip ?? 0)) return;
        let top = 0;
        climb((y) => { const o = { round: k, ...ride(specOf(y), plan.seconds, false, R.clean) }; appendFileSync(OUT, `${JSON.stringify(o)}\n`); top = Math.max(top, o.score); return o.score; }, x, K.wide, K.many, K.rounds, next);
        console.log(n, 'start', k, 'best', top, ((Date.now() - wall) / 1000).toFixed(0), 's');
      });
      return;
    }
    best.sort((a, b) => b.score - a.score); best = best.slice(0, R.keep);
    for (let round = 0; round <= R.rounds; round += 1) for (let i = 0; i < (round ? R.each : R.first); i += 1) {
      const from = round ? best[Math.floor(next() * best.length)].spec : undefined, two: Any = {}, one: Any = { ...set };
      for (const k of ['speed', 'heading', 'ahead', 'along', ...(R.moment ? ['moment'] : [])]) one[k] = value(range(k), from?.[k]);
      for (const k of Object.keys(R.two)) two[k] = value(R.two[k], from?.two[k]);
      const o = { round, ...ride({ ...one, two }, plan.seconds, false, R.clean) };
      appendFileSync(OUT, `${JSON.stringify(o)}\n`);
      best.push(o); best.sort((a, b) => b.score - a.score); best = best.slice(0, R.keep);
    }
    console.log(JSON.stringify(set), best[0].score, ((Date.now() - wall) / 1000).toFixed(0), 's');
  });
}
