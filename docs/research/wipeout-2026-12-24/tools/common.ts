/** What the two sink probes share: a fall copied into another session, the keys after a fall, and a row of depths and forces. */
import { Quaternion, Vector3 } from 'three';
import { deckHeight, RIDER_PARTS } from '../../../../src/physics/riderPosture';
import type { RideSession } from '../../../../src/physics/RideSession';
import { createWaterSample, type SurfWater } from '../../../../src/physics/SurfWater';

type Any = any;
export const STEP = 1 / 60, G = 9.81, SEA = 1025, L = 1.778;
export const r = (v: number, n = 3) => (Number.isFinite(v) ? Number(v.toFixed(n)) : null);

/** Copies every number, flag and vector of `src` into `dst`, an object built the same way. References already known go to their own twins. */
export function copyInto(src: Any, dst: Any, twins: Map<object, Any>, used = new Set<object>()): void {
  twins.set(src, dst); used.add(dst);
  if (ArrayBuffer.isView(src)) { (dst as Any).set(src); return; }
  if (Array.isArray(src)) dst.length = src.length;
  for (const key of Object.keys(src)) {
    const v = src[key];
    if (typeof v === 'function') continue;
    if (v === null || typeof v !== 'object') { try { dst[key] = v; } catch { /* a getter */ } continue; }
    if (twins.has(v)) { try { dst[key] = twins.get(v); } catch { /* fixed */ } continue; }
    let d = dst[key];
    if (v instanceof Set) { d.clear(); for (const x of v) d.add(x); continue; }
    if (v instanceof Map) { if (v.size) throw new Error(`copyInto: a filled map, ${key}`); continue; }
    if (!d || typeof d !== 'object' || used.has(d) || d.constructor !== v.constructor || (ArrayBuffer.isView(v) && (d as Any).length !== (v as Any).length)) {
      d = ArrayBuffer.isView(v) ? new (v as Any).constructor((v as Any).length) : Array.isArray(v) ? [] : Object.create(Object.getPrototypeOf(v));
      dst[key] = d;
    }
    copyInto(v, d, twins, used);
  }
}

/** `to` (freshly built, with its own options) carries on from `from`'s fall: the board, the fallen body, the leash, the breath and the hands. */
export function copyFall(from: Any, to: Any, water: SurfWater): void {
  const p = from.board.position;
  to.place({ x: p.x, z: p.z, heading: 0, speed: 0, phase: 'prone' }, water);
  to.rider.stance = from.rider.stance;
  to.separate('balance');
  const twins = new Map<object, object>([[from, to], [from.rider, to.rider], [from.surfer, to.surfer], [from.board, to.board]]);
  copyInto(from.surfer, to.surfer, twins); copyInto(from.board, to.board, twins);
  for (const key of ['leash', 'breath', 'recovery', 'reserve']) copyInto(from[key], to[key], twins);
  to.time = from.time; to.field = undefined; to.fieldWater = undefined;
}

/** `to` (freshly built with the same options) carries on `from`'s ride from this moment, every number of it. Checked by a twin that must go on alike to the last bit (`count.ts`, row `twin`). */
export function copyRide(from: Any, to: Any, water: SurfWater): void {
  const p = from.board.position;
  to.place({ x: p.x, z: p.z, heading: 0, speed: 0, phase: 'prone' }, water);
  // The water is shared, and its view for a fallen body is made anew when it is needed.
  const twins = new Map<object, Any>([[from, to], [water, water]]); if (from.field) twins.set(from.field, undefined);
  // The session's own parts first find each other (the body its board, the leash its plug), then each is copied.
  const parts = Object.keys(from).filter((k) => from[k] && typeof from[k] === 'object' && !twins.has(from[k]) && to[k] && to[k].constructor === from[k].constructor);
  for (const k of parts) twins.set(from[k], to[k]);
  const used = new Set<object>(parts.map((k) => to[k])); used.add(to);
  for (const k of parts) copyInto(from[k], to[k], twins, used);
  copyInto(from, to, twins, used); to.field = undefined; to.fieldWater = undefined;
}

/** The keys the film sends after a fall (`filmKeys.ts` on `claude/fall-film`): the get-up key held from 1 s on until the board is in the hands, let go, pressed once more. */
export function backKeys() {
  let down = false, heldAt: number | undefined, again = false;
  return (since: number, attached: boolean, holding: boolean) => {
    if (attached || since < 1) return { popUp: false, reel: false };
    if (!holding) { const press = !down; down = true; heldAt = undefined; again = false; return { popUp: press, reel: true }; }
    down = false; heldAt ??= since;
    if (again || since - heldAt < 0.2) return { popUp: false, reel: false };
    again = true; return { popUp: true, reel: false };
  };
}

/** The impulses the hands and the leash gave the board in a step, N·s: read around the two calls, nothing changed. */
export function watchHands(session: Any): { hands: Vector3; leash: Vector3; clear(): void } {
  const out = { hands: new Vector3(), leash: new Vector3(), clear() { this.hands.set(0, 0, 0); this.leash.set(0, 0, 0); } };
  for (const [part, sum] of [[session.recovery, out.hands], [session.leash, out.leash]] as [Any, Vector3][]) {
    const step = part.step.bind(part);
    part.step = (...args: Any[]) => {
      const { board } = session, push = board.applyImpulse.bind(board);
      board.applyImpulse = (j: Vector3, at: Vector3) => { sum.add(j); push(j, at); };
      try { return step(...args); } finally { delete board.applyImpulse; }
    };
  }
  return out;
}

const fraction = (above: number, radius: number) => { if (above <= -radius) return 0; if (above >= radius) return 1; const d = above + radius; return (d * d * (3 * radius - d)) / (4 * radius ** 3); };
const sample = createWaterSample(), a = new Vector3(), b = new Vector3(), up = new Vector3(), nose = new Vector3();

export class Reader {
  private last?: Vector3;
  private readonly momentum = new Vector3();
  constructor(readonly session: Any, readonly water: SurfWater, readonly hands = watchHands(session)) {}

  /** Call after every step. */
  read(t: number): Any {
    const { session, water, hands } = this, { board, rider, surfer } = session, on = rider.attached;
    const deep = (p: Vector3) => water.surfaceAt(p.x, p.z) - p.y;
    nose.set(0, 0, 1).applyQuaternion(board.orientation); up.set(0, 1, 0).applyQuaternion(board.orientation);
    const part = (i: number, out: Vector3): Vector3 => (on ? rider.partPosition(i, out) : out.copy(surfer.nodes[i].position));
    const end = (side: number) => deep(a.copy(nose).multiplyScalar((side * L) / 2).add(board.centerOfMass));
    const row: Any = {
      t: r(t), on, climb: Boolean(on && rider.climbingOn), phase: session.phase, held: session.recovery.state, x: r(board.centerOfMass.x, 2), z: r(board.centerOfMass.z, 2),
      head: r(on ? deep(session.renderPoint(2, a)) : deep(part(2, a))), chest: r(deep(part(1, a))), hips: r(deep(part(0, a))), nose: r(end(1)), mid: r(deep(board.centerOfMass)), tail: r(end(-1)),
      pitch: r((Math.asin(Math.max(-1, Math.min(1, nose.y))) * 180) / Math.PI, 1), up: r(up.y),
    };
    // The body's lift part by part, as the game works it out, and what it would be without air and without the share counted as board.
    let volume = 0, lift = 0, liftClear = 0, cutLift = 0, air = 0, flow = 0, middle = 0, alongDeck = 0, mass = 0;
    const airs: number[] = [];
    for (let i = 0; i < RIDER_PARTS.length; i += 1) {
      part(i, a);
      const V = on ? rider.partVolumes[i] : surfer.nodes[i].volume, m = on ? rider.partMasses[i] : surfer.nodes[i].mass, R = Math.cbrt((3 * V) / (4 * Math.PI)), rho = on ? SEA : 1000;
      const s = water.sampleAt(a.x, a.y, a.z, sample), alpha = s.voidFraction ?? 0;
      let wet = s.wet && !s.outsideDomain ? fraction(s.surfaceY - a.y, R) : 0, cut = 0;
      board.toLocal(a, b);
      alongDeck += m * b.z; mass += m;
      if (on && !rider.upright) {
        const z = rider.parts[i * 3 + 2], x = rider.parts[i * 3];
        if (Math.abs(z) < L / 2 && (!rider.climbing || Math.abs(x) <= rider.halfWidth(z))) {
          const deck = board.toWorld({ x, y: deckHeight(board.shape, z), z }, b).y;
          cut = Math.min(wet, fraction(Math.min(s.surfaceY, deck) - a.y, R));
        }
      }
      volume += V; const full = rho * G * V;
      lift += full * (wet - cut) * (1 - alpha); liftClear += full * (wet - cut); cutLift += full * cut * (1 - alpha);
      air += V * alpha; flow += m * s.flowY; middle += m * a.y; airs.push(r(alpha, 2)!);
    }
    const B = board.samples as Any[]; let boardAir = 0, boardFlow = 0; b.set(0, 0, 0);
    for (const s of B) { boardAir += s.voidFraction ?? 0; boardFlow += s.flowY; b.x += s.flowX / B.length; b.y += s.flowY / B.length; b.z += s.flowZ / B.length; }
    // How fast the water goes past the board, m/s: square to the deck (+ onto the bottom) and toward the nose.
    b.sub(board.velocity); row.past = [r(b.dot(up), 2), r(b.dot(nose), 2)];
    const f = board.forces;
    Object.assign(row, { alongDeck: r(alongDeck / mass), airBody: r(air / volume), airs, airBoard: r(boardAir / B.length), flowBody: r(flow / mass), flowBoard: r(boardFlow / B.length) });
    // Newtons, up positive.
    row.N = {
      bodyWeight: r(-(on ? rider.mass : surfer.mass) * G, 1), boardWeight: r(-board.mass * G, 1),
      boardLift: r(f.buoyancy.y, 1), boardLiftClear: r(board.submergedVolume * SEA * G, 1), boardWater: r(f.pressure.y + f.suction.y + f.addedMass.y + f.radiation.y + f.friction.y + f.fins.y + f.rails.y + f.froth.y, 1),
      bodyLift: r(on ? rider.buoyancy.y : surfer.lastForces.buoyancy.y, 1), bodyLiftRead: r(lift, 1), bodyLiftClear: r(liftClear, 1), bodyCut: r(cutLift, 1),
      bodyDrag: r(on ? rider.waterForce.y - rider.buoyancy.y : surfer.lastForces.drag.y, 1),
      contact: r(on ? rider.contact.force.y : surfer.lastContacts.board.y / STEP, 1),
      hands: r(-hands.hands.y / STEP, 1), leash: r(-hands.leash.y / STEP, 1), tension: r(session.leash.tension, 1),
    };
    row.onBoard = Object.fromEntries(['pressure', 'suction', 'addedMass', 'radiation', 'friction', 'fins', 'rails', 'froth'].map((k) => [k, r(f[k].y, 1)]));
    // What is left over: the pair's own change of momentum.
    this.momentum.copy(board.velocity).multiplyScalar(board.mass);
    if (on) this.momentum.addScaledVector(rider.velocity, rider.mass); else for (const n of surfer.nodes) this.momentum.addScaledVector(n.velocity, n.mass);
    row.N.change = this.last ? r((this.momentum.y - this.last.y) / STEP, 1) : null;
    this.last = this.momentum.clone(); hands.clear();
    row.vy = r(on ? rider.velocity.y : a.set(0, 0, 0) && surfer.nodes.reduce((s: number, n: Any) => s + n.velocity.y * n.mass, 0) / surfer.mass); row.boardVy = r(board.velocity.y);
    return row;
  }
}
export const makeWater = (physical: Any): SurfWater => ({ sampleAt: (x, y, z, o) => physical.sampleAt(x, y, z, o), surfaceAt: (x, z) => physical.surfaceAt(x, z), addReaction: () => {}, setSampleTime: (o: number) => physical.setSampleTime(o) });
/** The same water with none of its air. */
export const noAir = (water: SurfWater): SurfWater => ({ ...water, sampleAt: (x, y, z, o) => { const s = water.sampleAt(x, y, z, o); s.voidFraction = 0; return s; }, setSampleTime: (o: number) => (water as Any).setSampleTime?.(o) });

/**
 * Trials for the copies only, never the game: (1) the share of a lying body's part that counts as board is the slice of its ball that lies within the board's thickness, measured square to the
 * deck (as shipped it is everything of the ball below the height of the deck's point, whichever way the board points); (2) the lying surfer moves `by` m toward the nose in 1 s once the climb is over.
 */
export function trueSlice(session: Any, climbOnly = false): void {
  const rider = session.rider, { board } = session, ship = rider.applyWater.bind(rider), at = new Vector3(), n = new Vector3();
  rider.applyWater = (slot: number, water: Any, radius: number, volume: number, area: number, h: number, shelter: number, deckY = -Infinity) => {
    let y = deckY;
    if ((!climbOnly || rider.climbing) && Number.isFinite(deckY) && slot < RIDER_PARTS.length) {
      const z = rider.parts[slot * 3 + 2]; board.toWorld({ x: rider.parts[slot * 3], y: deckHeight(board.shape, z), z }, at);
      n.set(0, 1, 0).applyQuaternion(board.orientation);
      const p = rider.partWorld as Vector3, d = (p.x - at.x) * n.x + (p.y - at.y) * n.y + (p.z - at.z) * n.z, thick = board.shape.curves.thickness(z / board.shape.length + 0.5);
      const c = Math.max(0, fraction(-d, radius) - fraction(-d - thick, radius));
      if (c <= 0) y = -Infinity; else { let lo = -radius, hi = radius; for (let k = 0; k < 40; k += 1) { const m = (lo + hi) / 2; if (fraction(m, radius) < c) lo = m; else hi = m; } y = p.y + (lo + hi) / 2; }
    }
    ship(slot, water, radius, volume, area, h, shelter, y);
  };
}
export function moveForward(session: Any, by: number): void {
  const rider = session.rider, ship = rider.updatePosture.bind(rider); let since = 0;
  const advance = rider.advancePhase.bind(rider);
  rider.advancePhase = (h: number, ...rest: Any[]) => { since = rider.attached && rider.phase === 'prone' && !rider.climbing ? since + h : 0; advance(h, ...rest); };
  rider.updatePosture = () => {
    ship();
    if (!(since > 0) || rider.phase !== 'prone' || rider.climbing) return;
    const s = Math.min(1, since), dz = by * s * s * s * (10 - 15 * s + 6 * s * s);
    for (let i = 0; i < RIDER_PARTS.length; i += 1) rider.parts[i * 3 + 2] += dz;
    rider.localCenter.z += dz; rider.postureRate.z += s < 1 ? by * 30 * s * s * (1 - s) * (1 - s) : 0;
  };
}
/** (3) The climb waits, hands on the board, until the board's middle is no deeper than `depth` m. */
export function waitForSurface(session: Any, water: SurfWater, depth = 0.25): void {
  const { recovery } = session, ship = recovery.step.bind(recovery);
  recovery.step = (dt: number, board: Any) => {
    const state = ship(dt, board), p = board.centerOfMass;
    if (state === 'climb-ready' && water.surfaceAt(p.x, p.z) - p.y > depth) { recovery.state = 'holding'; return 'holding'; }
    return state;
  };
}
/** (4) The climb asks what it asks after a duck-dive (`RideSession.backOver`): the board less than 0.45 m under, and with `chest` the chest over the deck. */
export function likeTheDive(session: Any, water: SurfWater, chest: boolean): void {
  const { recovery, surfer } = session, ship = recovery.step.bind(recovery), deck = new Vector3(), own = new Vector3();
  recovery.step = (dt: number, board: Any) => {
    const state = ship(dt, board);
    if (state !== 'climb-ready') return state;
    board.toWorld({ x: 0, y: deckHeight(board.shape, 0), z: 0 }, deck);
    let good = water.surfaceAt(deck.x, deck.z) - deck.y <= 0.45;
    if (good && chest) { board.toLocal(surfer.getPartPosition('torso', own), own); const above = own.y - deckHeight(board.shape, own.z); good = above > -0.05 && above < 0.45 && Math.abs(own.x) < board.shape.maxWidth / 2 + 0.1 && Math.abs(own.z) < L / 2; }
    if (!good) { recovery.state = 'holding'; return 'holding'; }
    return state;
  };
}

/**
 * Between the hands on the board and the climb (`BoardRecovery.step`): each grab, and how long each of the conditions for the climb was not met and when it was last not met, s after the grab.
 * First the hands turn the board (`yaw` within 25 degrees of the swimmer's heading, `up` past 0.7, `turning` under 2 rad/s: `align`), then bring it under the chest (`under`) until the climb may start:
 * `up` past 0.85, `turning` under 1.5 rad/s, `far` (the chest within 1 m), `apart` (body and board under 1.5 m/s), `body` (the body's control back past half), and either the chest and the body's centre over
 * the deck (`chestSide`, `chestHeight`, `chestEnds`, `centre`) or half a second since the board was turned (`wait`). Read right after the step, nothing changed.
 */
export interface Grab { from: number; end?: number; how?: string; turned?: number; again: number; start?: Any; atTurned?: Any; first: Record<string, [number, number]>; then: Record<string, [number, number]> }
export function watchGrab(session: Any, now: () => number): Grab[] {
  const { recovery: rec, surfer, board } = session, step = rec.step.bind(rec), grabs: Grab[] = [], up = new Vector3(), nose = new Vector3(), p = new Vector3(), v = new Vector3(), q = new Quaternion(), D = 180 / Math.PI;
  let g: Grab | undefined;
  rec.step = (dt: number, b: Any) => {
    const was = rec.aligned, state = step(dt, b), t = now(); if (!g) grabs.push((g = { from: t, again: 0, first: {}, then: {} }));
    const half = b.halfExtents, turning = b.angularVelocity.length(), torso = surfer.nodes[1]; q.copy(b.orientation).invert(); up.set(0, 1, 0).applyQuaternion(b.orientation); nose.set(0, 0, 1).applyQuaternion(b.orientation);
    const d = surfer.heading - Math.atan2(nose.x, nose.z), yaw = Math.abs(Math.atan2(Math.sin(d), Math.cos(d))) * D;
    const chest = p.subVectors(torso.position, b.position).applyQuaternion(q).clone(), centre = surfer.centerOfMass(p).sub(b.position).applyQuaternion(q).clone();
    rec.nearestPoint(b, torso.position, p); const far = p.distanceTo(torso.position); b.velocityAt(p, v); const apart = v.distanceTo(torso.velocity);
    const seen = { yaw: Math.round(yaw), up: +up.y.toFixed(2), turning: +turning.toFixed(1), far: +far.toFixed(2), apart: +apart.toFixed(2), x: +chest.x.toFixed(2), y: +chest.y.toFixed(2), z: +chest.z.toFixed(2), centreX: +centre.x.toFixed(2) };
    g.start ??= seen;
    const note = (into: Record<string, [number, number]>, bad: Record<string, boolean>) => { for (const k in bad) if (bad[k]) { const e = (into[k] ??= [0, 0]); e[0] += dt; e[1] = t - g!.from; } };
    if (!was && rec.aligned) { if (g.turned === undefined) { g.turned = t; g.atTurned = seen; } else g.again += 1; }
    if (!rec.aligned) note(g.first, { yaw: yaw >= 25, up: up.y <= 0.7, turning: turning >= 2 });
    else note(g.then, { up: up.y <= 0.85, turning: turning >= 1.5, far: far > 1, apart: apart > 1.5, body: surfer.controlGain < 0.5, wait: rec.underFor < 0.5,
      chestSide: Math.abs(chest.x) > 0.1, chestHeight: chest.y < half.y - 0.05 || chest.y > half.y + 0.45, chestEnds: Math.abs(chest.z) > half.z, centre: Math.abs(centre.x) > half.x || Math.abs(centre.z) > half.z });
    if (state !== 'holding') { g.end = t; g.how = state === 'free' ? 'lost' : rec.chestOver(b) ? 'over' : 'wait'; g = undefined; }
    return state;
  };
  void board; return grabs;
}

