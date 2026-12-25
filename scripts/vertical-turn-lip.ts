/**
 * Dev only: who turns the board round at the lip. The clean rides of the surfer who can't fall (`src/dev/stiffRide.ts`) once more, with every turning effort on the pair booked by where it comes from.
 *   env ADDRESS=<file> RIDES=<jsonl> OUT=<jsonl> [CUT=none|roll|feet|all|fins] [EARLY=<s before the highest nose, in place of the light moment>] node dist/scripts/vertical-turn-lip.mjs
 *
 * **How the turn is shared out.** Whatever turns the pair adds to its spin's momentum (I w). From the moment of the highest nose on, the momentum it had then and what each source has added since are kept apart; at every step
 * each gives its own part of the spin (I⁻¹ L), and with it its own part of the way the nose's tip goes. The parts add up to the whole way. A part under nothing went against the turn.
 */
import './stability-location';
import { readAddress } from './stability-address';
import { appendFileSync, readFileSync, writeFileSync } from 'node:fs';
import { Vector3 } from 'three';
import { surfZoneConfigFor } from '../src/game/PhysicalMode';
import { physicalSettingsFor } from '../src/game/SurfConditions';
import { BoardBody } from '../src/physics/BoardBody';
import { FaceRide, RIDER_KEYS, type FaceSpec } from '../src/dev/faceRide';
import { StiffRide, compressed, type StiffSpec } from '../src/dev/stiffRide';
import { createWaterSample } from '../src/physics/SurfWater';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = any;
const W = 73 * 9.81, DEG = 180 / Math.PI, STEP = 1 / 60, r = (x: number, d = 2): number => Math.round(x * 10 ** d) / 10 ** d;
const search = readAddress(process.env.ADDRESS!, '');
(globalThis as { location?: { search: string } }).location = { search };
const config = surfZoneConfigFor(physicalSettingsFor('canyon', { swell: 'big', tide: 'mid', wind: 'calm', time: 'midday' }, { stage: 2, compute: 'cpu' }), 1, false) as Any;
const options: Record<string, unknown> = {};
for (const key of RIDER_KEYS) if (config[key] !== undefined) options[key] = config[key];
/** The water's entries of the ledgers, gathered. */
const WATER: Record<string, string[]> = { hull: ['buoyancy', 'pressure', 'suction', 'friction', 'rails'], fins: ['fins'], 'moved water': ['addedMass', 'radiation'] };
const names = [...Object.keys(WATER), 'hand', 'feet', 'throw'];

/** One ride; the ledger's two axes are turned to the board's left and up (`first`) or to its nose. */
function run(spec: StiffSpec, first: boolean, seconds: number, finsOff = Infinity): Any[] {
  BoardBody.rollLedger = BoardBody.pitchLedger = true;
  const ride = new StiffRide(spec, options), board = ride.board as Any, middle = new Vector3(), was = new Vector3(), now = new Vector3(), w = createWaterSample(), rows: Any[] = [];
  const along = (c: number) => (x: number, y: number, z: number): number => x * board.rotation[c] + y * board.rotation[c + 3] + z * board.rotation[c + 6];
  board.rollOf = along(first ? 0 : 2); board.pitchOf = along(1);
  let roll = 0, nod = 0, thrown = 0;
  for (let n = 0; n < seconds * 60; n += 1) {
    if (ride.time >= finsOff) board.foils.splice(0, board.foils.length, ...board.foils.filter((f: Any) => f.kind !== 'fin'));
    board.toWorld(ride.middle, middle); board.velocityAt(middle, was);
    ride.step();
    board.toWorld(ride.middle, middle); board.velocityAt(middle, now);
    const q = board.orientation, axes = [new Vector3(1, 0, 0), new Vector3(0, 1, 0), new Vector3(0, 0, 1)].map((a) => a.applyQuaternion(q)), I = board.worldInertia as Float64Array, o = board.angularVelocity as Vector3, c = board.position;
    ride.water.sampleAt(c.x, c.y, c.z, w);
    const sum = (book: Any, keys: string[]): number => keys.reduce((s, k) => s + book[k], 0);
    const fins = board.foils.map((f: Any, k: number) => (f.kind === 'fin' ? k : -1)).filter((k: number) => k >= 0), through = board.velocity.clone().sub(new Vector3(w.flowX, w.flowY, w.flowZ));
    rows.push({ through, wetFins: fins.filter((k: number) => board.foilDamping[k] > 0).length / Math.max(1, fins.length), side: (board.forces.fins.x * axes[0].x + board.forces.fins.y * axes[0].y + board.forces.fins.z * axes[0].z) / W, felt: now.clone().sub(was).divideScalar(STEP).add(new Vector3(0, 9.81, 0)), t: ride.time, axes, I: [...I], L: new Vector3(I[0] * o.x + I[1] * o.y + I[2] * o.z, I[3] * o.x + I[4] * o.y + I[5] * o.z, I[6] * o.x + I[7] * o.y + I[8] * o.z), w: o.clone(), pitch: Math.asin(Math.max(-1, Math.min(1, axes[2].y))) * DEG,
      one: Object.fromEntries(Object.entries(WATER).map(([k, v]) => [k, sum(board.roll, v)])), two: Object.fromEntries(Object.entries(WATER).map(([k, v]) => [k, sum(board.pitch, v)])), hand: (ride.gave.roll - roll) / STEP, feet: (ride.gave.nod - nod) / STEP, throw: (ride.gave.throw - thrown) / STEP,
      load: ride.load, room: ride.room, roll: ride.roll, asked: ride.asked, wet: board.wettedArea, stage: ride.stage, d: ride.ahead, s: ride.along, y: c.y, deep: (w.surfaceY - c.y) / Math.max(0.05, w.normalY), square: axes[1].x * w.normalX + axes[1].y * w.normalY + axes[1].z * w.normalZ, inner: [...board.bodyInverseInertia] });
    roll = ride.gave.roll; nod = ride.gave.nod; thrown = ride.gave.throw;
  }
  return rows;
}
/** The body's own inertia about its middle in the board's frame, kg m2: left-left, left-up, left-nose, up-up, up-nose, nose-nose. The masses are points, as in the game's surfer. */
const BODY = ((): number[] => {
  const g = compressed(options), m = g.reduce((s, o) => s + o.mass, 0), y = g.reduce((s, o) => s + o.mass * o.point.y, 0) / m, z = g.reduce((s, o) => s + o.mass * o.point.z, 0) / m;
  return g.reduce((I, o) => { const b = o.point.y - y, c = o.point.z - z; return [I[0] + o.mass * (b * b + c * c), 0, 0, I[3] + o.mass * c * c, I[4] - o.mass * b * c, I[5] + o.mass * b * b]; }, [0, 0, 0, 0, 0, 0]);
})();
const angle = (a: Vector3, b: Vector3): number => Math.acos(Math.max(-1, Math.min(1, a.dot(b)))) * DEG;
/** I⁻¹ L in the world, by Cramer. */
function spin(I: number[], L: Vector3): Vector3 {
  const [a, b, c, d, e, f, g, h, i] = I, det = a * (e * i - f * h) - b * (d * i - f * g) + c * (d * h - e * g);
  return new Vector3(((e * i - f * h) * L.x + (c * h - b * i) * L.y + (b * f - c * e) * L.z) / det, ((f * g - d * i) * L.x + (a * i - c * g) * L.y + (c * d - a * f) * L.z) / det, ((d * h - e * g) * L.x + (b * g - a * h) * L.y + (a * e - b * d) * L.z) / det);
}

/**
 * `SURFER=1`: the same question of rides with the game's own surfer (specs of `vertical-turn.ts`), and only about the board. What turns the board with the legs on it about the deck's up, and what lifts or drops its nose:
 * the fins, the hull, the water moved along, the throw (what the hips send), what the twist gives back by itself (its spring, its brake and the hold of the legs), and the feet by where they press. The board and the legs under the knee share
 * one inertia about the deck's up; about the board's left it is the board's own.
 */
function surfer(old: Any): Any {
  BoardBody.rollLedger = BoardBody.pitchLedger = true;
  const ride = new FaceRide(old.spec as FaceSpec, options), board = ride.session.board as Any, rd = ride.session.rider as Any, rows: Any[] = [], w = createWaterSample(), side = ride.side;
  const along = (c: number) => (x: number, y: number, z: number): number => x * board.rotation[c] + y * board.rotation[c + 3] + z * board.rotation[c + 6];
  board.rollOf = along(1); board.pitchOf = (x: number, y: number, z: number): number => -along(0)(x, y, z);
  const own = 1 / board.bodyInverseInertia[4], lift = 1 / board.bodyInverseInertia[0];
  while (ride.time < old.lastT - 1e-6 && rd.attached) {
    const before = rd.twistBody.upper as number;
    ride.step();
    const q = board.orientation, axes = [new Vector3(1, 0, 0), new Vector3(0, 1, 0), new Vector3(0, 0, 1)].map((a) => a.applyQuaternion(q)), o = board.angularVelocity as Vector3, c = board.position, tb = rd.twistBody, f = rd.contact.force;
    ride.water.sampleAt(c.x, c.y, c.z, w);
    const sum = (book: Any, keys: string[]): number => keys.reduce((s, k) => s + book[k], 0), given = tb.coupled ? (tb.inertia * (before - tb.upper)) / STEP : 0, through = board.velocity.clone().sub(new Vector3(w.flowX, w.flowY, w.flowZ));
    rows.push({ t: ride.time, axes, yaw: o.dot(axes[1]), nod: -o.dot(axes[0]), lower: Math.max(0, rd.yawInertia - (tb.coupled ? tb.beta : 0)), up: Object.fromEntries(Object.entries(WATER).map(([k, v]) => [k, sum(board.roll, v)])), nose: Object.fromEntries(Object.entries(WATER).map(([k, v]) => [k, sum(board.pitch, v)])), feetUp: board.roll.rider, feetNose: board.pitch.rider,
      throw: tb.coupled ? tb.active : 0, back: given - (tb.coupled ? tb.active : 0), twist: tb.angle * DEG * side, shoulders: tb.upper * DEG * side, load: Math.hypot(f.x, f.y, f.z) / W, depth: -(rd.leg?.rest ?? 0), through, slip: Math.atan2(side * through.dot(axes[0]), through.dot(axes[2])) * DEG, side: (board.forces.fins.x * axes[0].x + board.forces.fins.y * axes[0].y + board.forces.fins.z * axes[0].z) * side });
  }
  const at = (t: number): number => Math.max(0, Math.min(rows.length - 1, Math.round(t * 60) - 1)), top = at(old.flatT), end = Math.min(rows.length - 1, top + 30);
  const share = (from: number, to: number): Any => {
    const keys = [...Object.keys(WATER), 'feet', 'throw', 'twist back'], yaw: Record<string, number> = { already: rows[from].yaw }, nod: Record<string, number> = { already: rows[from].nod }, way: Record<string, number> = { already: 0 };
    for (const k of keys) yaw[k] = nod[k] = way[k] = 0;
    let whole = 0, missYaw = 0;
    for (let i = from + 1; i <= to; i += 1) {
      const a = rows[i], p = rows[i - 1], J = own + a.lower;
      for (const k of Object.keys(WATER)) { yaw[k] += (a.up[k] * STEP) / J; nod[k] += (a.nose[k] * STEP) / lift; }
      yaw.throw += (a.throw * STEP) / J; yaw['twist back'] += (a.back * STEP) / J;
      // What the feet give by where they press is what is left of the surfer's part once the twist and the legs' own inertia are out.
      yaw.feet += ((a.feetUp - a.throw - a.back) * STEP + a.lower * (a.yaw - p.yaw)) / J; nod.feet += (a.feetNose * STEP) / lift;
      const goes = a.axes[2].clone().sub(p.axes[2]), far = goes.length(); if (far < 1e-9) continue;
      goes.divideScalar(far); const l = a.axes[0].dot(goes), u = a.axes[1].dot(goes);
      for (const k of Object.keys(way)) way[k] += (yaw[k] * l + nod[k] * u) * STEP * DEG;
      whole += far * DEG; missYaw = Math.max(missYaw, Math.abs(Object.values(yaw).reduce((s, x) => s + x, 0) - a.yaw) * DEG);
    }
    return { whole: r(whole, 1), swing: r(angle(rows[from].axes[2], rows[to].axes[2]), 1), missYaw: r(missYaw, 0), left: r(whole - Object.values(way).reduce((s, x) => s + x, 0), 1), ...Object.fromEntries(Object.entries(way).map(([k, v]) => [k, r(v, 1)])) };
  };
  const brief = (i: number): Any => { const o = rows[i]; return { t: r(o.t), load: r(o.load), depth: r(o.depth), twist: r(o.twist, 0), shoulders: r(o.shoulders, 0), yaw: r(o.yaw * DEG * side, 0), slip: r(o.slip, 0), vw: r(o.through.length(), 1), fins: r(o.side, 0) }; };
  // From the throw's start (or the highest nose, when that is earlier or nothing is thrown), so that a throw before the highest nose is in the sum.
  const start = old.spec.trials?.throw ? Math.min(top, at(old.spec.trials.throw.from)) : top;
  return { spec: old.spec, share: share(top, end), whole: { from: r(rows[start].t - rows[top].t), ...share(start, end) }, top: brief(top), end: brief(end), thrown: old.spec.trials?.throw ? brief(at(old.spec.trials.throw.from)) : null, wayTurns: r(angle(rows[top].through.clone().normalize(), rows[end].through.clone().normalize()), 0), legs: [r(Math.min(...rows.slice(top, end + 1).map((o) => o.depth))), r(Math.max(...rows.slice(top, end + 1).map((o) => o.depth)))] };
}

const OUT = process.env.OUT!, cut = process.env.CUT ?? 'none';
writeFileSync(OUT, '');
const [first, last] = (process.env.FROM ?? '0:9999').split(':').map(Number);
for (const line of readFileSync(process.env.RIDES!, 'utf8').trim().split('\n').slice(first, last)) {
  const old = JSON.parse(line) as Any;
  if (process.env.SURFER) { appendFileSync(OUT, `${JSON.stringify(surfer(old))}\n`); continue; }
  if (process.env.EARLY) old.from = old.best.t - Number(process.env.EARLY);
  const best = Math.round(old.best.t * 60) - 1;
  if (cut !== 'none') {
    // The same ride with the hand let go from the light moment on, or held to the feet: what is lost?
    const spec = cut === 'fins' ? old.spec : { ...old.spec, after: { from: old.from, ...(cut === 'roll' ? { room: 0 } : cut === 'feet' ? { room: 0.13 } : { room: 0, reach: 0 }) } } as StiffSpec;
    const rows = run(spec, true, 5, cut === 'fins' ? old.from : Infinity);
    let half = 0, came = Number.NaN, after = 0, low = 9;
    for (let i = best; i < rows.length; i += 1) {
      const o = rows[i], good = o.d > -0.1 && o.deep < 0.15 && o.deep > -0.35 && o.square >= 0.5;
      if (i <= best + 30) half = Math.max(half, angle(rows[best].axes[2], o.axes[2]));
      if (!Number.isFinite(came) && o.pitch < 0) came = o.t - rows[best].t;
      if (Number.isFinite(came) && o.t > rows[best].t + came && o.t <= rows[best].t + came + 1 && good) after += STEP;
      if (i <= best + 60) low = Math.min(low, o.load);
    }
    appendFileSync(OUT, `${JSON.stringify({ spec, half: r(half, 0), down: Number.isFinite(came) ? r(came) : null, after: r(after), low: r(low), was: { half: old.half, down: old.down, after: old.after } })}\n`);
    continue;
  }
  const A = run(old.spec, true, 5), B = run(old.spec, false, 5);
  // Light: the feet carry under 0.3 of the weight, the longest such stretch from 0.3 s before the highest nose to 0.8 s after it.
  let light: [number, number] | undefined;
  for (let i = Math.max(0, best - 18), from = -1; i <= Math.min(A.length - 1, best + 48); i += 1) {
    const is = A[i].load < 0.3;
    if (is && from < 0) from = i;
    if (from >= 0 && (!is || i === best + 48) && (!light || i - from > light[1] - light[0])) light = [from, i];
    if (!is) from = -1;
  }
  const back = A.findIndex((o) => o.stage >= 3);
  // Who moves the nose's tip, in degrees of its way, over the half second from the highest nose.
  const share = (from: number, to: number): Any => {
    const parts: Record<string, Vector3> = { 'turning already': A[from].L.clone() }, way: Record<string, number> = { 'turning already': 0 };
    for (const k of names) { parts[k] = new Vector3(); way[k] = 0; }
    let whole = 0, miss = 0;
    for (let i = from + 1; i <= to; i += 1) {
      const a = A[i], b = B[i], p = A[i - 1], mid = a.axes.map((x: Vector3, k: number) => x.clone().add(p.axes[k]).normalize());
      const give = (k: string, l: number, u: number, n: number): void => { parts[k].addScaledVector(mid[0], l * STEP).addScaledVector(mid[1], u * STEP).addScaledVector(mid[2], n * STEP); };
      for (const k of Object.keys(WATER)) give(k, a.one[k], a.two[k], b.one[k]);
      give('hand', 0, 0, a.hand); give('feet', a.feet, 0, 0); give('throw', 0, a.throw, 0);
      const goes = a.axes[2].clone().sub(p.axes[2]), far = goes.length(); if (far < 1e-9) continue;
      goes.divideScalar(far);
      const sum = new Vector3();
      for (const k of Object.keys(parts)) { way[k] += spin(a.I, parts[k]).cross(a.axes[2]).dot(goes) * STEP * DEG; sum.add(parts[k]); }
      whole += far * DEG; miss = Math.max(miss, sum.sub(a.L).length() / Math.max(1, a.L.length()));
    }
    return { whole: r(whole, 1), swing: r(angle(A[from].axes[2], A[to].axes[2]), 1), miss: r(miss, 3), ...Object.fromEntries(Object.entries(way).map(([k, v]) => [k, r(v, 1)])) };
  };
  const effort = (from: number, to: number): Any => {
    const g = A.slice(Math.max(0, from), Math.max(0, to)); if (!g.length) return null;
    const past = g.map((o) => Math.max(0, Math.abs(o.hand) - 0.13 * Math.max(0, o.load) * W)), side = old.spec.side;
    return { t: r(g.length * STEP), hand: r(g.reduce((s, o) => s - side * o.hand * STEP, 0), 1), most: r(g.reduce((m, o) => (Math.abs(o.hand) > Math.abs(m) ? -side * o.hand : m), 0), 0), past: r(past.reduce((s, x) => s + x * STEP, 0), 1), pastFor: r(past.filter((x) => x > 5).length * STEP), feet: r(g.reduce((s, o) => s + o.feet * STEP, 0), 1), throw: r(g.reduce((s, o) => s - side * o.throw * STEP, 0), 1), feetMost: r(g.reduce((m, o) => (Math.abs(o.feet) > Math.abs(m) ? o.feet : m), 0), 0),
      load: r(g.reduce((s, o) => s + o.load, 0) / g.length), wet: r(g.reduce((s, o) => s + o.wet, 0) / g.length, 3) };
  };
  /**
   * The body alone over the light stretch: how much its own spin's momentum changes about the board's three lines, what feet kept on the deck can give in that time (0.13 m across, 0.31 m along, a grip of 0.9 at 0.315 m),
   * and how far "up", the way the feet are pushed, goes round from just before the light stretch to just after it: that is how far the body has to have gone round to stand on its feet again.
   */
  const alone = (from: number, to: number): Any => {
    const own = (i: number): Vector3 => { const o = A[i], n = BODY; const l = o.w.dot(o.axes[0]), u = o.w.dot(o.axes[1]), k = o.w.dot(o.axes[2]); return new Vector3().addScaledVector(o.axes[0], n[0] * l + n[1] * u + n[2] * k).addScaledVector(o.axes[1], n[1] * l + n[3] * u + n[4] * k).addScaledVector(o.axes[2], n[2] * l + n[4] * u + n[5] * k); };
    const mid = A[Math.floor((from + to) / 2)].axes as Vector3[], change = own(to).sub(own(from)), side = old.spec.side, carried = A.slice(from + 1, to + 1).reduce((s, o) => s + Math.max(0, o.load) * W * STEP, 0);
    const mean = (g: Any[]): Vector3 => g.reduce((s: Vector3, o) => s.add(o.felt), new Vector3()).normalize();
    const pre = mean(A.slice(from - 6, from)); let land = to; while (land < A.length - 7 && A[land].load < 0.3) land += 1;
    const post = mean(A.slice(land, land + 6)), over = angle(pre, post), axis = pre.clone().cross(post).normalize(), time = (land - from + 6) * STEP, body = own(from), w = A[from].w;
    return { nod: r(-change.dot(mid[0]), 1), yaw: r(-side * change.dot(mid[1]), 1), roll: r(-side * change.dot(mid[2]), 1), carried: r(carried, 1), canRoll: r(0.13 * carried, 1), canNod: r(0.31 * carried, 1), canYaw: r(0.9 * 0.315 * carried, 1),
      over: r(over, 0), time: r(time), rate: r(over / time, 0), has: r(w.dot(axis) * DEG, 0), spin: r(body.dot(axis), 1), off: r(angle(A[from].axes[1], pre), 0), offAfter: r(angle(A[land].axes[1], post), 0), square: r(angle(A[from].axes[1], A[land].axes[1]), 0),
      about: [r(-axis.dot(mid[0])), r(-side * axis.dot(mid[1])), r(-side * axis.dot(mid[2]))] };
  };
  /** The way the board goes through the water: how far it turns, and how far the nose is from it in the deck's plane, + when the nose is ahead of it in the turn. */
  const way = (from: number, to: number): Any => {
    const flat = (i: number): number => { const o = A[i], t = o.through as Vector3; return Math.atan2(-old.spec.side * t.dot(o.axes[0]), t.dot(o.axes[2])) * -DEG; };
    return { turns: r(angle(A[from].through.clone().normalize(), A[to].through.clone().normalize()), 0), nose: r(angle(A[from].axes[2], A[to].axes[2]), 0), slip: r(flat(from), 0), slipAfter: r(flat(to), 0), speed: r(A[from].through.length(), 1), speedAfter: r(A[to].through.length(), 1),
      wetFins: r(A.slice(from, to).reduce((s, o) => s + o.wetFins, 0) / (to - from)), side: r(-old.spec.side * A.slice(from, to).reduce((s, o) => s + o.side, 0) / (to - from)) };
  };
  const end = Math.min(A.length - 1, best + 30), spins = (i: number): Any => ({ nod: r(-A[i].w.dot(A[i].axes[0]) * DEG, 0), yaw: r(-old.spec.side * A[i].w.dot(A[i].axes[1]) * DEG, 0), roll: r(-old.spec.side * A[i].w.dot(A[i].axes[2]) * DEG, 0), L: r(A[i].L.length(), 1) });
  const inverse = A[0].inner, moments = [1 / inverse[0], 1 / inverse[4], 1 / inverse[8]].map((x) => r(x, 1));
  appendFileSync(OUT, `${JSON.stringify({ spec: old.spec, best: old.best, half: old.half, after: old.after, moments, from: light ? r(A[light[0]].t, 4) : null, light: light ? { from: r(A[light[0]].t - old.best.t), t: r((light[1] - light[0]) * STEP), least: r(Math.min(...A.slice(light[0], light[1] + 1).map((o) => o.load))), in: spins(light[0]), out: spins(light[1]), swing: share(light[0], light[1]) } : null,
    shareBefore: share(Math.max(0, best - 18), best), way: way(best, end), wayLight: light ? way(light[0], light[1]) : null, wayBefore: way(Math.max(0, best - 18), best), back: back < 0 ? null : r(A[back].t - old.best.t), at: spins(best), share: share(best, end), before: effort(light ? light[0] - 18 : best - 18, light ? light[0] : best), during: light ? effort(light[0], light[1]) : null, alone: light && light[0] >= 6 ? alone(light[0], light[1]) : null, later: light ? effort(light[1], light[1] + 24) : null })}\n`);
}
console.log('done', BODY.map((x) => r(x)).join(' '));
