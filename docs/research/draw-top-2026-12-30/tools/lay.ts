/**
 * Dev only: lays a stored ride (`record.ts`) under the drawn surfer in node, as the page draws it (`PosedBody`, the surfer's own
 * skeleton), and measures every picture: the drawn feet against their places on the deck, the hips against the physics' hips, the
 * joints. `lay(file, plan)`: with parts of the drawing taken out, or a switch turned on.
 */
import { readFileSync } from 'node:fs';
import { Quaternion, Vector3, type Bone } from 'three';
import { standRiseGentle, standRiseTime } from '../../../../src/physics/AttachedRider';
import { HELD } from '../../../../src/scene/rig/feetHeld';
import { readGlbSkeleton } from '../../../../src/scene/rig/glbSkeleton';
import { levelHeading } from '../../../../src/scene/rig/boardFrame';
import { BONES } from '../../../../src/scene/rig/humanoidBones';
import { PosedBody, type PosedBodyOptions } from '../../../../src/scene/rig/posedBody';
import { RiderMotion } from '../../../../src/scene/rig/riderMotion';
import { NO_STROKE, NO_WHITE, POINT, createRiderVisualState, readRiderSnapshot } from '../../../../src/scene/rig/riderVisualState';
import { RIG_SWITCHES, type RigSwitches } from '../../../../src/scene/rig/stanceBlend';

export const DEG = 180 / Math.PI;
const UP = new Vector3(0, 1, 0), SIDES = ['left', 'right'] as const;
type Side = (typeof SIDES)[number];
export interface Plan { options?: PosedBodyOptions; switches?: Record<string, unknown>; /** `none`: the feet are not held; `all`: whatever the distance. */ held?: 'none' | 'all'; body?: string; every?: number; /** As the film tool hands them on: nothing held but the stick. */ filmed?: boolean }
/** One picture: angles in degrees, lengths in m, speeds in m/s and rad/s. */
export interface Picture {
  t: number; n: number; load: number; phase: string;
  /** The board's nose up, its deck's normal from plumb, how fast it turns, rad/s. */
  nose: number; deck: number; spin: number;
  /** Per foot (left, right): from its place on the deck after the rig's solve, after the bones' smoothing, and as drawn; the gap under the sole and the sole against the deck as drawn. */
  /** The ankles (left, right) and the hips on the board: to its left, off its deck, toward its nose; the same of the physics' feet and pelvis. */
  on: { feet: [Vector3, Vector3]; hips: Vector3; rideFeet: [Vector3, Vector3]; rideHips: Vector3; solved: [Vector3, Vector3] };
  /** The shins off the deck, 0 lying on it; the foot's line (ankle to ball) against the deck, the heel up positive. */
  shin: [number, number]; heel: [number, number];
  smoothed: [number, number]; off: [number, number]; gap: [number, number]; sole: [number, number];
  /** The hips: over the deck along its normal by the physics, by the solve, as drawn; and the drawn ones from the physics' and from the solve's. */
  high: [number, number, number]; hips: number; hipsLag: number;
  /** The physics' line from the feet to the hips from plumb; the drawn one; the drawn trunk (hips to neck) and the head's up from plumb; the trunk on the thighs' mean line. */
  ride: number; legs: number; trunk: number; head: number; fold: number;
  /** Knees (180 straight), left and right; the hips' place between the feet along the board (0 rear, 1 front). */
  knee: [number, number]; along: number;
  /** The fastest joint and its speed, rad/s: hips, back, neck, thighs on the pelvis, knees, ankles, shoulders, elbows. */
  fast: Record<string, number>;
  joints: Record<string, [number, number, number, number]>;
  at: Record<string, [number, number, number]>;
  /** How far each of those places is under the water as the page draws it, m, square to the surface (+ under): with a ride that has its water (`deep-body-2026-12-30/tools/record.ts`). */
  under?: Record<string, number>;
  /** The physics' own points, the same: its two hands (left, right), and the hand it has in the water. */
  ride2?: { hands: [number, number]; reach?: number; side?: number };
  /** As the clips' traced poses measure (POSES.md): degrees and body heights, places from the middle of the ankles, `nose` and `toes` of the board's level heading. */
  as: Record<string, number>;
  /** Per arm (left, right), on the chest: how far the upper arm is from hanging, how far behind the chest's side-to-side plane it points, how far behind the back the wrist is, m; the collar bone's rise and its way back from rest; how far the upper arm is turned about its length from the straight swing out of rest, degrees; the elbow's bend, 0 straight. */
  arm: { from: number; behind: number; wrist: number; rise: number; back: number; turn: number; bend: number }[];
  /** Per foot (left, right), degrees: how far the drawn sole tips (toes up +) and rolls (its big toe's side up +) on the deck; the toes on it; the shin over the foot (0 square to it, forward over the toes +) and out to the little toe's side (+); how far the shin turns the foot out; and the heel's and the ball's height over their flat place, m. */
  foot: { tip: number; roll: number; toes: number; over: number; out: number; heel: number; ball: number }[];
  /** Which of the clips' shapes the drawing takes: how much of the body is in the turn at the top (`LipTurn`), and how folded and how laid out. */
  lip: Record<string, number>;
}
/** The drawn surfer's height, m: the hips' joint to the neck, the head and both leg bones as the skeleton stands. */
const tall = (at: (name: string) => Vector3) => at(BONES.head).y - (at(BONES.foot.left).y + at(BONES.foot.right).y) / 2 + 0.3;
const cache = new Map<string, any>();
export const statesOf = (file: string) => { if (!cache.has(file)) cache.set(file, JSON.parse(readFileSync(file, 'utf8'))); return cache.get(file); };
/** The rig's switches as the page sets them from this address and config (`PhysicalMode`). */
export function switchesOf(states: any): RigSwitches {
  const q = new URLSearchParams(states.address), is = (k: string, v: string) => q.get(k) === v;
  return {
    ...(is('bodyMoves', 'clips') ? { bodyMoves: 'clips' } : {}), ...(is('backShape', 'human') ? { backShape: 'human' } : {}), ...(is('duckDrawn', 'trail') ? { duckDrawn: 'trail' } : {}),
    ...(is('fallStart', 'slow') ? { fallStart: 'slow' } : {}), ...(is('surfers', 'new') ? { turnOver: 'together' } : {}), ...(is('fallUp', 'on') ? { fallUp: 'on' } : {}), ...(is('fallBody', 'muscles') ? { fallBody: 'muscles' } : {}),
    ...(states.config.rider === 'new' ? { twistHips: 'whole' } : {}), ...(states.config.trunk === 'mass' ? { trunk: 'mass' } : {}), ...(states.config.flows === 'three' ? { turnLead: 'on', turnTrunk: 'into' } : {}),
  } as RigSwitches;
}
/** The water a ride brings along (`[x0, z0, heights in mm …]`, 21 x 21 at 0.2 m), as the page's `heightAt`. */
export function waterOf(water: number[]): (x: number, z: number) => number {
  const N = 21, GAP = 0.2, [x0, z0] = water;
  return (x, z) => {
    const u = Math.max(0, Math.min(N - 1.001, (x - x0) / GAP)), v = Math.max(0, Math.min(N - 1.001, (z - z0) / GAP)), i = Math.floor(u), k = Math.floor(v), a = u - i, b = v - k, h = (p: number, q: number) => water[2 + q * N + p] / 1000;
    return (h(i, k) * (1 - a) + h(i + 1, k) * a) * (1 - b) + (h(i, k + 1) * (1 - a) + h(i + 1, k + 1) * a) * b;
  };
}
/** How far a place is under it, m, square to the surface. */
export function depthOf(water: (x: number, z: number) => number, [x, y, z]: number[]): number {
  const d = 0.1, sx = (water(x + d, z) - water(x - d, z)) / (2 * d), sz = (water(x, z + d) - water(x, z - d)) / (2 * d);
  return (water(x, z) - y) / Math.hypot(1, sx, sz);
}
const angle = (a: Vector3, b: Vector3) => a.angleTo(b) * DEG, between = (a: Quaternion, b: Quaternion) => 2 * Math.acos(Math.min(1, Math.abs(a.dot(b))));
const JOINTS: [string, string, string][] = [
  ['back', BONES.hips, BONES.spine[2]], ['neck', BONES.spine[2], BONES.head],
  ...SIDES.flatMap((s) => [[`thigh ${s}`, BONES.hips, BONES.upLeg[s]], [`knee ${s}`, BONES.upLeg[s], BONES.leg[s]], [`ankle ${s}`, BONES.leg[s], BONES.foot[s]], [`shoulder ${s}`, BONES.spine[2], BONES.arm[s]], [`elbow ${s}`, BONES.arm[s], BONES.foreArm[s]]] as [string, string, string][]),
];

export function lay(file: string, plan: Plan = {}): Picture[] {
  const states = statesOf(file), before = { ...RIG_SWITCHES }, held = { ...HELD };
  for (const key of Object.keys(RIG_SWITCHES)) delete (RIG_SWITCHES as any)[key];
  Object.assign(RIG_SWITCHES, switchesOf(states), plan.switches ?? {});
  if (plan.held === 'all') Object.assign(HELD as any, { lets: 1e3, gone: 2e3 });
  const bytes = readFileSync(plan.body ?? `${process.env.ROOT ?? '.'}/public/assets/surfers/new/surfer1.glb`);
  const { root, bones } = readGlbSkeleton(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer);
  void root;
  const body = new PosedBody(bones, plan.options), rig: any = body.rig, inertia: any = (body as any).inertia, state = createRiderVisualState(), motion = new RiderMotion();
  if (plan.held === 'none') rig.holdFeet = () => undefined;
  state.rise = standRiseTime(states.config.standRise); state.riseGentle = standRiseGentle(states.config.standRise);
  const bone = (name: string) => bones.get(name) as Bone, at = (name: string) => bone(name).getWorldPosition(new Vector3()), turn = (name: string) => bone(name).getWorldQuaternion(new Quaternion());
  const height = tall(at);
  const chestRest = turn(BONES.spine[2]).invert(), armRest = SIDES.map((s) => ({ way: at(BONES.foreArm[s]).sub(at(BONES.arm[s])).normalize(), turn: turn(BONES.arm[s]), collar: at(BONES.arm[s]).sub(at(BONES.shoulder[s])).normalize() }));
  const armNow = (s: Side, i: number) => {
    // The chest's own axes: x to its left, y up, z out of its front, as the skeleton stands at rest.
    const chest = turn(BONES.spine[2]).multiply(chestRest).invert(), rest = armRest[i], to = (a: string, b: string) => at(b).sub(at(a)).applyQuaternion(chest), way = to(BONES.arm[s], BONES.foreArm[s]).normalize(), collar = to(BONES.shoulder[s], BONES.arm[s]).normalize(), out = i === 0 ? 1 : -1;
    const now = chest.clone().multiply(turn(BONES.arm[s])), swung = new Quaternion().setFromUnitVectors(rest.way, way).multiply(rest.turn), spin = now.multiply(swung.invert()), about = 2 * Math.atan2(new Vector3(spin.x, spin.y, spin.z).dot(way), spin.w) * DEG;
    const wrist = to(BONES.spine[2], BONES.hand[s]), low = to(BONES.foreArm[s], BONES.hand[s]).normalize();
    return { from: Math.acos(Math.max(-1, Math.min(1, -way.y))) * DEG, behind: Math.asin(Math.max(-1, Math.min(1, -way.z))) * DEG, wrist: -wrist.z, rise: (Math.asin(collar.y) - Math.asin(rest.collar.y)) * DEG, back: (Math.atan2(-collar.z, collar.x * out) - Math.atan2(-rest.collar.z, rest.collar.x * out)) * DEG, turn: about > 180 ? about - 360 : about < -180 ? about + 360 : about, bend: angle(way, low) };
  };
  const footRest = SIDES.map((s) => { const ahead = at(BONES.toe[s]).sub(at(BONES.foot[s])).setY(0).normalize(); return { foot: turn(BONES.foot[s]).invert(), toe: turn(BONES.toe[s]).invert(), ahead, big: new Vector3().crossVectors(UP, ahead).multiplyScalar(s === 'left' ? -1 : 1).normalize(), ankle: at(BONES.foot[s]).y, ball: at(BONES.toe[s]).y }; });
  const footNow = (s: Side, i: number, deck: Vector3, place: Vector3) => {
    const rest = footRest[i], by = (name: string, inverse: Quaternion, v: Vector3) => v.clone().applyQuaternion(inverse).applyQuaternion(turn(name)), up = by(BONES.foot[s], rest.foot, UP), ahead = by(BONES.foot[s], rest.foot, rest.ahead), big = by(BONES.foot[s], rest.foot, rest.big), shin = at(BONES.leg[s]).sub(at(BONES.foot[s])).normalize();
    const sine = (x: number) => Math.asin(Math.max(-1, Math.min(1, x))) * DEG, over = (v: Vector3) => v.sub(place).dot(deck);
    return { tip: sine(ahead.dot(deck)), roll: sine(big.dot(deck)), toes: sine(by(BONES.toe[s], rest.toe, rest.ahead).dot(deck)), over: Math.atan2(shin.dot(ahead), shin.dot(up)) * DEG, out: -Math.atan2(shin.dot(big), shin.dot(up)) * DEG, heel: over(at(BONES.foot[s])) - rest.ankle, ball: over(at(BONES.toe[s])) - rest.ball };
  };
  // Where the rig's own solve has the feet and the hips, before any smoothing: taken as the solve ends.
  let solved: any, smoothed: any;
  const note = () => { bone(BONES.hips).updateWorldMatrix(true, true); return { hips: at(BONES.hips), ankle: SIDES.map((s) => at(BONES.foot[s])), sole: SIDES.map((s) => turn(BONES.foot[s])) }; };
  const solve = rig.solve.bind(rig); rig.solve = (...a: unknown[]) => { solve(...a); solved = note(); smoothed = undefined; };
  if (inertia) { const apply = inertia.apply.bind(inertia); inertia.apply = (...a: unknown[]) => { apply(...a); smoothed = note(); }; }
  const out: Picture[] = [], boardWas = new Quaternion(), local = new Map<string, Quaternion>();
  let last = Number.NaN;
  states.frames.forEach((frame: any, n: number) => {
    if (n % (plan.every ?? 1)) return;
    readRiderSnapshot(frame.rider.map((x: number | null) => x ?? Number.NaN), frame.board, state);
    state.separation = frame.sep ?? undefined; state.stance = states.stance ?? 'regular'; state.look = states.config.flows === 'three' ? frame.look ?? 0 : 0; state.steer = states.config.flows === 'three' ? state.look : frame.held[0];
    Object.assign(state.held, { stick: frame.held[0], crouch: plan.filmed ? 0 : frame.held[1], compress: plan.filmed ? 0 : frame.held[2] });
    state.touch[0] = frame.touch?.[0] ?? 0; state.touch[1] = frame.touch?.[1] ?? 0; state.pumpSwing = frame.pump ?? 0;
    state.phaseBegan = RIG_SWITCHES.bodyMoves === 'clips' && frame.phase === state.phase ? frame.began ?? Number.NaN : Number.NaN;
    state.ownRise = RIG_SWITCHES.bodyMoves === 'clips' ? frame.own ?? undefined : undefined;
    Object.assign(state.stroke, frame.stroke ?? NO_STROKE); Object.assign(state.white, frame.white ? { time: frame.white.time ?? Infinity, from: frame.white.from } : NO_WHITE);
    motion.update(state, frame.t);
    state.stroking = frame.asked && state.phase === 'prone' ? 1 : 0; state.clock = frame.t;
    const raw = state.points.map((p) => p.clone());
    if (frame.water) state.water = waterOf(frame.water); else state.water = undefined;
    body.update(state);
    bone(BONES.hips).updateWorldMatrix(true, true);
    const dt = frame.t - last; last = frame.t;
    const deckUp = UP.clone().applyQuaternion(state.boardQuaternion), nose = new Vector3(0, 0, 1).applyQuaternion(state.boardQuaternion);
    const drawn = note(), smooth = smoothed ?? solved, feet = [raw[POINT.leftFoot], raw[POINT.rightFoot]], middle = feet[0].clone().add(feet[1]).multiplyScalar(0.5);
    const over = (p: Vector3) => p.clone().sub(middle).dot(deckUp), pair = (f: (i: 0 | 1) => number): [number, number] => [f(0), f(1)];
    const neck = at(BONES.neck), knee = (s: Side) => 180 - angle(at(BONES.leg[s]).sub(at(BONES.upLeg[s])), at(BONES.foot[s]).sub(at(BONES.leg[s])));
    const thighs = at(BONES.leg.left).add(at(BONES.leg.right)).sub(at(BONES.upLeg.left)).sub(at(BONES.upLeg.right));
    const span = feet[0].clone().sub(feet[1]).dot(nose);
    const joints: Picture['joints'] = {}, fast: Picture['fast'] = {};
    for (const [name, above, below] of JOINTS) {
      const now = turn(above).invert().multiply(turn(below)), was = local.get(name);
      if (was && dt > 0) fast[name] = between(now, was) / dt;
      local.set(name, now); joints[name] = now.toArray() as [number, number, number, number];
    }
    const back = state.boardQuaternion.clone().invert(), on = (p: Vector3) => p.clone().sub(state.boardPosition).applyQuaternion(back);
    const places: Picture['at'] = {};
    for (const [name, b] of [['hips', BONES.hips], ['neck', BONES.neck], ['head', BONES.head], ...SIDES.flatMap((s) => [[`hip ${s}`, BONES.upLeg[s]], [`knee ${s}`, BONES.leg[s]], [`ankle ${s}`, BONES.foot[s]], [`toe ${s}`, BONES.toe[s]], [`shoulder ${s}`, BONES.arm[s]], [`elbow ${s}`, BONES.foreArm[s]], [`hand ${s}`, BONES.hand[s]], [`palm ${s}`, BONES.hand[s].replace('Hand', 'HandMiddle1')], [`tip ${s}`, BONES.hand[s].replace('Hand', 'HandMiddle3')]])] as [string, string][]) places[name] = at(b).toArray();
    const ahead = levelHeading(state.boardQuaternion, true, new Vector3()), toes = new Vector3().crossVectors(ahead, UP), right = new Vector3(-1, 0, 0).applyQuaternion(state.boardQuaternion);
    const under = drawn.ankle[0].clone().add(drawn.ankle[1]).multiplyScalar(0.5), place = (v: Vector3) => v.clone().sub(under).divideScalar(height), off = (v: Vector3) => Math.atan2(v.dot(toes), v.dot(ahead)) * DEG;
    const facing = (l: string, r: string, up: Vector3) => at(l).sub(at(r)).cross(up), line = neck.clone().sub(drawn.hips).normalize(), tilt = Math.acos(line.y) * DEG, level = Math.hypot(line.dot(ahead), line.dot(toes)) || 1;
    const [ph, fh, rh] = [drawn.hips, at(BONES.hand.left), at(BONES.hand.right)].map(place), look = new Vector3(0, 0, 1).applyQuaternion(rig.neckRests[2]).applyQuaternion(turn(BONES.head));
    const as = {
      roll: -Math.atan2(right.y, deckUp.y) * DEG, nose: Math.asin(nose.y) * DEG, 'hips up': ph.y, 'hips out': -ph.dot(toes), 'trunk nose': (tilt * line.dot(ahead)) / level, 'trunk toes': (tilt * line.dot(toes)) / level, trunk: tilt,
      pelvis: off(facing(BONES.upLeg.left, BONES.upLeg.right, line)), chest: off(facing(BONES.arm.left, BONES.arm.right, line)), head: off(look), 'head up': Math.asin(look.y) * DEG,
      'front knee': knee('left'), 'rear knee': knee('right'), 'front hand up': fh.y, 'front hand out': -fh.dot(toes), 'front hand nose': fh.dot(ahead), 'rear hand up': rh.y, 'rear hand out': -rh.dot(toes), 'rear hand nose': rh.dot(ahead),
    };
    const { lip } = rig.bodyMoves as any;
    out.push({ as, lip: { share: rig.bodyMoves.atLip, stands: lip.stands.value, laid: lip.laid.value, round: lip.round, up: lip.up, top: lip.top, most: lip.most.top, into: lip.into.body.value, steep: lip.steepness.value, climbs: lip.climbs.value },
      t: frame.t, n, load: frame.load, phase: state.phase, nose: Math.asin(nose.y) * DEG, deck: angle(deckUp, UP), spin: dt > 0 ? between(state.boardQuaternion, boardWas) / dt : 0,
      on: { feet: [on(drawn.ankle[0]), on(drawn.ankle[1])], hips: on(drawn.hips), rideFeet: [on(feet[0]), on(feet[1])], rideHips: on(raw[POINT.pelvis]), solved: [on(solved.ankle[0]), on(solved.ankle[1])] },
      shin: pair((i) => 90 - angle(at(BONES.leg[SIDES[i]]).sub(drawn.ankle[i]), deckUp)), heel: pair((i) => 90 - angle(drawn.ankle[i].clone().sub(at(BONES.toe[SIDES[i]])), deckUp)),
      smoothed: pair((i) => smooth.ankle[i].distanceTo(solved.ankle[i])), off: pair((i) => drawn.ankle[i].distanceTo(solved.ankle[i])),
      gap: pair((i) => drawn.ankle[i].clone().sub(solved.ankle[i]).dot(deckUp)),
      sole: pair((i) => angle(deckUp.clone().applyQuaternion(solved.sole[i].clone().invert()).applyQuaternion(drawn.sole[i]), deckUp)),
      high: [over(raw[POINT.pelvis]), over(solved.hips), over(drawn.hips)], hips: drawn.hips.distanceTo(raw[POINT.pelvis]), hipsLag: drawn.hips.distanceTo(solved.hips),
      ride: angle(raw[POINT.pelvis].clone().sub(middle), UP), legs: angle(drawn.hips.clone().sub(middle), UP), trunk: angle(neck.clone().sub(drawn.hips), UP),
      head: angle(new Vector3(0, 1, 0).applyQuaternion(rig.neckRests[2]).applyQuaternion(turn(BONES.head)), UP), fold: 180 - angle(neck.clone().sub(drawn.hips), thighs),
      knee: [knee('left'), knee('right')], along: raw.length && Math.abs(span) > 0.1 ? drawn.hips.clone().sub(feet[1]).dot(nose) / span : Number.NaN, fast, joints, at: places, arm: SIDES.map(armNow), foot: SIDES.map((s, i) => footNow(s, i, deckUp, feet[i])),
      ...(frame.water ? { under: Object.fromEntries(Object.entries(places).map(([k, p]) => [k, depthOf(waterOf(frame.water), p)])), ride2: { hands: [depthOf(waterOf(frame.water), raw[POINT.leftHand].toArray()), depthOf(waterOf(frame.water), raw[POINT.rightHand].toArray())], ...(frame.reach ? { reach: depthOf(waterOf(frame.water), frame.reach.slice(1, 4)), side: frame.reach[0] } : {}) } } : {}),
    });
    boardWas.copy(state.boardQuaternion);
  });
  for (const key of Object.keys(RIG_SWITCHES)) delete (RIG_SWITCHES as any)[key];
  Object.assign(RIG_SWITCHES, before); Object.assign(HELD as any, held);
  return out;
}
