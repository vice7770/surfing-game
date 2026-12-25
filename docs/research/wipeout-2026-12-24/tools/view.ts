/**
 * What the player sees after a fall, and why the loose board stands up (row 4 and 5 of the design's test).
 * The falls are the count's (`count.ts`: same address, seas, places, styles); the camera is the game's own (`SpectatorCamera`,
 * the front view, 16 to 9), fed as `PhysicalMode` feeds it, from the pop-up on. Two questions, two groups of copies:
 *  - `seen`: the fall with the get-up key held from 1 s on, until 2 s after the surfer lies: each step, is a part of the surfer
 *    or of the board in the picture, above the water, and not behind a wave?
 *  - the board alone for 3 s, no keys: as it is (`still`), then with one thing taken away at a time: the leash, the push of
 *    the body on the board, the spin it had at the fall.
 *    Each push of the body on the board is written down with the part and the place.
 * The water is only read. The heights are the solver's at the point; the page draws the same heights from its picture of them.
 * Env as `count.ts`: SWELL SEED PERIODS MAX STARTS STYLES KEYS ADDRESS OUT.
 *
 * With `ARM` the process asks only how the board lies, with one thing in the physics changed for every surfer after the fall
 * (`today` changes nothing); one process an arm, so all of them ride the same falls in the same order. Each fall is lived
 * twice: 3 s without keys, and with the get-up key until the surfer lies.
 *  - `middle`: the hold pulls as hard as today, but near the board's middle (20 cm to either side) in place of the nearest point.
 *  - `nolegs`: the legs do not touch the board in the first 0.3 s. Only the upper bound: a body that passes through a board is no cure.
 *  - `softlegs`: a leg gives way over 4 cm instead of being stopped within one step, so a step passes on only the share v·dt / 8 cm of its push.
 *  - `softbody`: the same for every part.
 */
import '../../../../scripts/stability-location';
import { appendFileSync, readFileSync, writeFileSync } from 'node:fs';
import { Vector3 } from 'three';
import { surfZoneConfigFor } from '../../../../src/game/PhysicalMode';
import { physicalSettingsFor } from '../../../../src/game/SurfConditions';
import { RIDER_PARTS } from '../../../../src/physics/riderPosture';
import { RideSession } from '../../../../src/physics/RideSession';
import { createWaterSample } from '../../../../src/physics/SurfWater';
import { WaveFrameGauge } from '../../../../src/physics/waveFrame';
import { SpectatorCamera, type FollowTarget } from '../../../../src/scene/SpectatorCamera';
import { foamFelt } from '../../../../src/wave/testWave';
import { SurfZoneRunner } from '../../../../src/wave/SurfZoneRunner';
import { rideLineupAlong, rideLineupOffset } from '../../../../src/wave/SurfZoneSimulation';
import { backKeys, copyFall, copyInto, copyRide, makeWater, STEP } from './common';
import { makeRide, type Surfer } from './drive';

type Any = any;
const E = process.env, emit = (o: unknown) => appendFileSync(E.OUT!, `${JSON.stringify(o)}\n`), DEG = 180 / Math.PI;
const r = (v: number | undefined, n = 2) => (v === undefined || !Number.isFinite(v) ? null : Number(v.toFixed(n)));
writeFileSync(E.OUT!, '');
(globalThis as Any).location = { search: readFileSync(E.ADDRESS!, 'utf8').trim() };
const SWELL = E.SWELL ?? 'medium', SEED = Number(E.SEED ?? 1), MAX = Number(E.MAX ?? 200);
const config: Any = { ...(surfZoneConfigFor(physicalSettingsFor('canyon', { swell: SWELL, tide: 'mid', wind: 'calm', time: 'midday' } as Any, { stage: 2, compute: 'auto' } as Any) as Any, SEED, true) as Any) };
const opts: Any = {}; for (const key of readFileSync(E.KEYS!, 'utf8').trim().split(',')) if (config[key] !== undefined) opts[key] = config[key];
const runner: Any = new SurfZoneRunner(config, { contact: true }), sim = runner.simulation, water = makeWater(runner.water), CUE = config.cueLater === 'on', way = -1;
runner.setSprayEnabled?.(false);
const focus = sim.breakPoint(), game = { x: focus.x + rideLineupAlong(config), z: focus.z - rideLineupOffset(config) };
const starts = (E.STARTS ?? 'today').split(',').map((s) => { if (s === 'today') return game; const [x, z] = s.split(':').map(Number); return { x, z }; });
const STYLES = (E.STYLES ?? 'along,left').split(',');
emit({ kind: 'control', swell: SWELL, seed: SEED, t: sim.solver.time, line: config.canyonLine, address: config.climbWater ?? 'today', opts, starts, styles: STYLES });

/** The game's camera and what it follows, for one surfer. */
class Eye {
  readonly rig = new SpectatorCamera();
  private readonly last = new Vector3();
  private readonly at = new Vector3();
  private readonly look = new Vector3();
  private readonly before = new Vector3();
  private started = false;
  readonly follow: FollowTarget = { position: { x: 0, y: 0, z: 0 }, heading: 0, velocity: { x: 0, y: 0, z: 0 } };
  /** How far the picture turned in this step, degrees. */
  turned = 0;
  constructor() { this.rig.setView('front'); this.rig.resize(16 / 9); }
  copy(from: Eye): this {
    const a = from.rig as Any, b = this.rig as Any;
    b.lean.copy(a.lean); for (const k of ['settled', 'followHeight', 'following']) b[k] = a[k];
    b.camera.position.copy(a.camera.position); b.camera.quaternion.copy(a.camera.quaternion);
    this.last.copy(from.last); this.before.copy(from.before); this.started = from.started; return this;
  }
  update(session: Any, f: Any): void {
    const p = session.rider.attached ? this.at.copy(session.board.position) : session.renderPoint(0, this.at), { follow } = this, v = follow.velocity!;
    if (this.started) { v.x = (p.x - this.last.x) / STEP; v.y = (p.y - this.last.y) / STEP; v.z = (p.z - this.last.z) / STEP; }
    this.last.copy(p); this.started = true; Object.assign(follow.position, { x: p.x, y: p.y, z: p.z });
    follow.crest = f?.valid ? { x: p.x - f.aheadOfCrest * f.directionX, y: water.surfaceAt(p.x, p.z) + (1 - f.faceFraction) * f.faceHeight, z: p.z - f.aheadOfCrest * f.directionZ } : undefined;
    this.rig.update({ heightAt: (x, z) => water.surfaceAt(x, z), bedAt: () => -9 }, focus, STEP, follow);
    this.rig.camera.updateMatrixWorld(); this.rig.camera.getWorldDirection(this.look);
    this.turned = this.before.lengthSq() ? Math.acos(Math.min(1, this.look.dot(this.before))) * DEG : 0; this.before.copy(this.look);
  }
  private readonly ndc = new Vector3();
  /** 'out' of the picture, 'under' the water, 'behind' a wave, or 'seen'. */
  sees(p: Vector3, radius: number): 'out' | 'under' | 'behind' | 'seen' {
    const c = this.rig.camera, n = this.ndc.copy(p).project(c);
    if (!(Math.abs(n.x) <= 1 && Math.abs(n.y) <= 1 && n.z < 1)) return 'out';
    if (water.surfaceAt(p.x, p.z) > p.y + radius) return 'under';
    const a = c.position;
    for (let i = 1; i < 30; i += 1) { const s = i / 31, y = a.y + (p.y + radius - a.y) * s; if (water.surfaceAt(a.x + (p.x - a.x) * s, a.z + (p.z - a.z) * s) > y + 0.05) return 'behind'; }
    return 'seen';
  }
}
/** The design's camera, only its place: from the shore side, 45 degrees down on the point of the water between surfer and board, 7 m from it. */
function high(s: Any): Vector3 {
  const h = s.renderPoint(0, new Vector3()), b = s.board.centerOfMass, m = h.add(b).multiplyScalar(0.5); m.y = water.surfaceAt(m.x, m.z);
  const c = m.clone().add(new Vector3(-2.4, 4.95, 4.33)); c.y = Math.max(c.y, water.surfaceAt(c.x, c.z) + 1.2); return c;
}
/** How much water the light goes through from a point to the eye, m: bent at the surface, on level water; 0 above it. */
function through(eye: Vector3, p: Vector3, radius: number): number {
  const deep = water.surfaceAt(p.x, p.z) - p.y - radius; if (deep <= 0) return 0;
  const down = Math.atan2(Math.hypot(eye.x - p.x, eye.z - p.z), eye.y - p.y - radius); return deep / Math.cos(Math.asin(Math.sin(Math.min(1.5, down)) / 1.34));
}
const ORDER = ['out', 'under', 'behind', 'seen'];
const v = new Vector3(), nose = new Vector3(), up = new Vector3(), sample = createWaterSample();
const best = (eye: Eye, points: [Vector3, number][]) => ORDER[Math.max(...points.map(([p, radius]) => ORDER.indexOf(eye.sees(p, radius))))];
const surfer = (s: Any): [Vector3, number][] => Array.from({ length: RIDER_PARTS.length }, (_, i) => [s.renderPoint(i, new Vector3()), i < 3 ? 0.1 : 0.05]);
const deck = (s: Any): [Vector3, number][] => [-0.85, -0.45, 0, 0.45, 0.85].map((z) => [s.board.toWorld({ x: 0, y: 0.03, z }, new Vector3()), 0.03]);
/** The board against the level and against the water under it, degrees; how deep its ends are, m. */
function lies(s: Any): { nose: number; tilt: number; ends: [number, number] } {
  const { board } = s, p = board.centerOfMass, h = 0.5; nose.set(0, 0, 1).applyQuaternion(board.orientation); up.set(0, 1, 0).applyQuaternion(board.orientation);
  const gx = (water.surfaceAt(p.x + h, p.z) - water.surfaceAt(p.x - h, p.z)) / (2 * h), gz = (water.surfaceAt(p.x, p.z + h) - water.surfaceAt(p.x, p.z - h)) / (2 * h), n = Math.hypot(gx, 1, gz);
  const end = (z: number) => { board.toWorld({ x: 0, y: 0, z }, v); return water.surfaceAt(v.x, v.z) - v.y; };
  return { nose: Math.asin(Math.max(-1, Math.min(1, nose.y))) * DEG, tilt: Math.acos(Math.max(-1, Math.min(1, Math.abs((-up.x * gx + up.y - up.z * gz) / n)))) * DEG, ends: [end(0.85), end(-0.85)] };
}

interface Seen { key: string; fell: number; session: Any; eye: Eye; gauge: WaveFrameGauge; keys: ReturnType<typeof backKeys>; rows: Any[]; lay?: number }
interface Loose { key: string; arm: string; fell: number; session: Any; rows: Any[]; tight?: number; pushes: Any[] }
const still = (s: Any) => { s.leash.step = () => { s.leash.tension = 0; }; }, clear = (s: Any) => { s.surfer.resolveBoardContact = () => {}; };
const ARMS: Record<string, (s: Any) => void> = {
  still: () => {}, noleash: still, nobody: clear, alone: (s) => { still(s); clear(s); },
  nospin: (s) => { s.board.angularVelocity.set(0, 0, 0); },
};
const ARM = E.ARM, LEGS = [5, 6], GIVE = 0.04, MIDDLE = 0.2;
/** The push of a part on the board, spread over `GIVE`: what is held back stays with the part. */
function soften(s: Any, parts: number[]): void {
  const { surfer } = s, contact = surfer.resolveBoardContact.bind(surfer), n = new Vector3(), back = new Vector3();
  surfer.resolveBoardContact = (b: Any) => {
    const push = b.applyImpulse.bind(b); let share = 1, normal = true, was = new Vector3(NaN);
    b.applyImpulse = (j: Vector3, at: Vector3) => {
      let part = 0; surfer.nodes.forEach((o: Any, i: number) => { if (o.position.distanceTo(at) - o.radius < surfer.nodes[part].position.distanceTo(at) - surfer.nodes[part].radius) part = i; });
      if (!parts.includes(part)) { push(j, at); return; }
      // The contact's two calls at one place: first along the normal, then the rubbing.
      normal = !was.equals(at); was.copy(at);
      const node = surfer.nodes[part], size = j.length();
      if (normal && size > 0) { const speed = size * (1 / node.mass + b.inverseEffectiveMass(at, n.copy(j).divideScalar(size))) / 1.05; share = Math.min(1, speed * STEP / (2 * GIVE)); }
      node.velocity.addScaledVector(back.copy(j), (1 - share) / node.mass); push(back.multiplyScalar(share), at);
    };
    try { return contact(b); } finally { delete b.applyImpulse; }
  };
}
const CHANGES: Record<string, (s: Any) => void> = {
  today: () => {},
  middle: (s) => {
    const { recovery } = s, hold = recovery.hold.bind(recovery), local = new Vector3();
    recovery.hold = (dt: number, b: Any) => {
      const push = b.applyImpulse.bind(b);
      b.applyImpulse = (j: Vector3, at: Vector3) => { b.toLocal(at, local); local.z = Math.max(-MIDDLE, Math.min(MIDDLE, local.z)); push(j, b.toWorld(local, local)); };
      try { hold(dt, b); } finally { delete b.applyImpulse; }
    };
  },
  nolegs: (s) => {
    const { surfer } = s, contact = surfer.resolveBoardContact.bind(surfer), fell = sim.solver.time;
    surfer.resolveBoardContact = (b: Any) => {
      if (sim.solver.time - fell > 0.3) return contact(b);
      const { nodes } = surfer; surfer.nodes = nodes.slice(0, LEGS[0]); try { return contact(b); } finally { surfer.nodes = nodes; }
    };
  },
  softlegs: (s) => soften(s, LEGS), softbody: (s) => soften(s, [0, 1, 2, 3, 4, 5, 6]),
};
if (ARM && !CHANGES[ARM]) throw new Error(`No arm ${ARM}`);
interface Kept { key: string; fell: number; session: Any; keys: ReturnType<typeof backKeys>; rows: Any[]; lay?: number }
let kept: Kept[] = [];
/** The way back with the keys: how the board lies at every step. */
function keep(q: Kept): boolean {
  const { session } = q, since = sim.solver.time - STEP - q.fell, t = since + STEP;
  session.step(STEP, water, { paddle: false, steer: 0, ...q.keys(since, session.rider.attached, session.recovery.state !== 'free') });
  const on = session.rider.attached, l = lies(session); if (on && !session.rider.climbingOn) q.lay ??= t; else q.lay = undefined;
  q.rows.push([r(t), r(l.nose, 1), r(l.tilt, 1), session.recovery.state, on ? 1 : 0, r(session.leash.tension, 0)]);
  const end = session.board.outsideDomain || t >= 14 || (q.lay !== undefined && t >= q.lay + 2);
  if (end) emit({ kind: 'kept', fall: q.key, arm: ARM, lay: r(q.lay), columns: ['t', 'nose', 'tilt', 'hands', 'on', 'tension'], rows: q.rows });
  return end;
}
let riders: (Surfer & { eye: Eye })[] = [], seen: Seen[] = [], loose: Loose[] = [], falls = 0; const known = new Set<string>();
const ride = makeRide(water, () => sim.solver.time, CUE, way);

function watch(q: Seen): boolean {
  const { session, eye } = q, since = sim.solver.time - STEP - q.fell, on = session.rider.attached;
  session.step(STEP, water, { paddle: false, steer: 0, ...q.keys(since, on, session.recovery.state !== 'free') });
  const body0 = session.rider.attached ? session.board : undefined, t = since + STEP;
  // As the game measures it: the board's wave, and off the board the body's.
  const f = q.gauge.update(water, body0 ? body0.centerOfMass : session.surfer.centerOfMass(v), body0 ? body0.velocity : session.surfer.linearMomentum(nose).divideScalar(session.surfer.mass), STEP, 55);
  eye.update(session, f);
  if (session.rider.attached && !session.rider.climbingOn) q.lay ??= t; else q.lay = undefined;
  const c = eye.rig.camera.position, body = surfer(session), l = lies(session), head = body[2][0];
  water.sampleAt(head.x, water.surfaceAt(head.x, head.z) - 0.05, head.z, sample);
  const over = high(session), all = deck(session), clear = (points: [Vector3, number][], from: Vector3) => Math.min(...points.map(([p, radius]) => through(from, p, radius)));
  const p = session.board.centerOfMass, white = sample.voidFraction ?? 0; water.sampleAt(p.x, water.surfaceAt(p.x, p.z) - 0.05, p.z, sample);
  const more = [r(sample.voidFraction ?? 0), r(clear(body, c)), r(clear(all, c)), r(clear(body, over)), r(clear(all, over)), r(over.distanceTo(head), 1)];
  q.rows.push([r(t), best(eye, body), best(eye, deck(session)), r(water.surfaceAt(head.x, head.z) - head.y), r(white), r(c.y - water.surfaceAt(c.x, c.z)), r(eye.turned, 1), r(l.nose, 0), r(l.tilt, 0), r(session.leash.tension, 0), session.recovery.state, on ? 1 : 0, r(head.distanceTo(session.board.centerOfMass)), r(c.distanceTo(head), 1), ...more]);
  const end = session.board.outsideDomain || t >= 14 || (q.lay !== undefined && t >= q.lay + 2);
  if (end) emit({ kind: 'seen', fall: q.key, lay: r(q.lay), columns: ['t', 'surfer', 'board', 'headDeep', 'white', 'camOver', 'turned', 'nose', 'tilt', 'tension', 'hands', 'on', 'apart', 'far', 'whiteBoard', 'surferWater', 'boardWater', 'surferWaterHigh', 'boardWaterHigh', 'farHigh'], rows: q.rows });
  return end;
}
/** Every push of the body on the board: the part, where on the board (x across, z to the nose), along the deck's normal (+ from below), how it tips the nose, N·m·s, and whether the place lies outside the board's outline. */
function listen(q: Loose): void {
  const { session } = q, { board, surfer } = session, contact = surfer.resolveBoardContact.bind(surfer);
  surfer.resolveBoardContact = (b: Any) => {
    const push = b.applyImpulse.bind(b), side = new Vector3(1, 0, 0).applyQuaternion(b.orientation), out = new Vector3(0, 1, 0).applyQuaternion(b.orientation);
    b.applyImpulse = (j: Vector3, at: Vector3) => {
      const local = b.toLocal(at, new Vector3()), about = at.clone().sub(b.centerOfMass).cross(j).dot(side);
      let part = 0; surfer.nodes.forEach((n: Any, i: number) => { if (n.position.distanceTo(at) < surfer.nodes[part].position.distanceTo(at)) part = i; });
      q.pushes.push([r(sim.solver.time - q.fell), RIDER_PARTS[part], r(local.x), r(local.z), r(j.dot(out), 1), r(-about, 1), Math.abs(local.x) > session.rider.halfWidth(local.z) + 0.02 ? 1 : 0]); push(j, at);
    };
    try { return contact(b); } finally { delete b.applyImpulse; }
  };
}
function drift(q: Loose): boolean {
  const { session } = q, t = sim.solver.time - q.fell; session.step(STEP, water, { paddle: false, popUp: false, reel: false, steer: 0 });
  if (session.leash.tension > 0) q.tight ??= t;
  const l = lies(session); q.rows.push([r(t), r(l.nose, 1), r(l.tilt, 1), r(l.ends[0]), r(l.ends[1]), r(session.leash.tension, 0), r(session.leash.distance)]);
  const end = t >= 3 || session.board.outsideDomain; if (end) emit({ kind: 'loose', fall: q.key, arm: q.arm, tight: r(q.tight), columns: ['t', 'nose', 'tilt', 'noseDeep', 'tailDeep', 'tension', 'cord'], rows: q.rows, pushes: q.pushes });
  return end;
}

const span = Math.round((0.5 * config.peakPeriod) / STEP), history = starts.map(() => [] as number[]), last = starts.map(() => -1e9), wave = starts.map(() => 0);
const end = sim.solver.time + Number(E.PERIODS ?? 6) * config.peakPeriod, wall = Date.now(), strikes = foamFelt(config) && !runner.contactQueries;
while (sim.solver.time < end || riders.length || seen.length || loose.length || kept.length) {
  runner.advance(1, { paddle: false, popUp: false, steer: 0, retry: false }); const t = sim.solver.time;
  runner.water.withSurfaceNodeCache(() => {
    if (t < end && falls < MAX) starts.forEach((at, i) => {
      const h = history[i]; h.push(water.surfaceAt(at.x, at.z - 36)); if (h.length > span) h.shift(); const n = h.length;
      if (!(n >= 3 && h[n - 2] > h[n - 3] && h[n - 2] >= h[n - 1] && h[n - 2] - Math.min(...h) >= 0.3 * config.significantHeight && t - last[i] > 0.4 * config.peakPeriod)) return;
      last[i] = t; wave[i] += 1; const session: Any = new RideSession(opts); session.place({ x: at.x, z: at.z, heading: 0, speed: 0, phase: 'prone' }, water);
      riders.push({ key: `${SWELL}${SEED} w${wave[i]} s${i}`, placed: t, session, gauge: new WaveFrameGauge({ directionX: 0, directionZ: 1 }), style: '', seen: false, sprint: false, eye: new Eye() });
    });
    seen = seen.filter((q) => { const on = !watch(q); if (on && strikes) q.session.strike(sim.lip); return on; });
    loose = loose.filter((q) => { const on = !drift(q); if (on && strikes) q.session.strike(sim.lip); return on; });
    kept = kept.filter((q) => { const on = !keep(q); if (on && strikes) q.session.strike(sim.lip); return on; });
    const born: typeof riders = [];
    riders = riders.filter((q) => {
      const state = ride(q);
      if (!ARM && state === undefined && q.popAt !== undefined) q.eye.update(q.session, (q.gauge as Any).frame);
      if (q.style === '') {
        if (q.popAt === undefined) return state === undefined;
        STYLES.forEach((style, k) => {
          let { session, gauge, eye } = q;
          if (k > 0) { session = new RideSession(opts); copyRide(q.session, session, water); gauge = new WaveFrameGauge({ directionX: 0, directionZ: 1 }); copyInto(q.gauge, gauge, new Map()); eye = new Eye().copy(q.eye); }
          born.push({ ...q, key: `${q.key} ${style}`, style, session, gauge, eye });
        });
        return false;
      }
      if (state === undefined) return true; if (state === 'gone') return false;
      const { session } = q, c = session.board.centerOfMass, same = `${r(c.x, 4)} ${r(c.z, 4)} ${r(t, 3)}`;
      if (known.has(same) || falls >= MAX) return false; known.add(same); falls += 1;
      const l = lies(session), w = session.board.angularVelocity.clone().applyQuaternion(session.board.orientation.clone().invert());
      emit({ kind: 'fall', fall: q.key, t: r(t), placed: r(q.placed), stood: q.standAt === undefined ? null : r(t - q.placed - q.standAt), x: r(c.x), z: r(c.z), cause: session.separation, nose: r(l.nose, 1), tilt: r(l.tilt, 1), ends: l.ends.map((e) => r(e)), spin: w.toArray().map((e: number) => r(e)), speed: r(session.board.velocity.length()) });
      if (ARM) {
        const change = (): Any => { const o: Any = new RideSession(opts); copyFall(session, o, water); CHANGES[ARM](o); return o; };
        kept.push({ key: q.key, fell: t, session: change(), keys: backKeys(), rows: [] }); loose.push({ key: q.key, arm: ARM, fell: t, session: change(), rows: [], pushes: [] }); return false;
      }
      const s: Any = new RideSession(opts); copyFall(session, s, water); seen.push({ key: q.key, fell: t, session: s, eye: q.eye, gauge: q.gauge, keys: backKeys(), rows: [] });
      for (const [arm, change] of Object.entries(ARMS)) { const b: Any = new RideSession(opts); copyFall(session, b, water); change(b); const one: Loose = { key: q.key, arm, fell: t, session: b, rows: [], pushes: [] }; if (arm === 'still') listen(one); loose.push(one); }
      return false;
    }).concat(born);
  });
}
emit({ kind: 'done', falls, wall: (Date.now() - wall) / 1000 });
