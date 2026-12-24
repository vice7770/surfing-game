/**
 * The game's surfer as a chain with few numbers, for turning points on a clip into a pose (`pose-fit.ts`).
 * Always a REGULAR surfer (left foot in front, facing the board's -x): a goofy clip is mirrored before it comes in.
 *
 * Three frames. Camera: x right, y up, z to the lens; `close` is one over the lens' distance, 1/m (0: a far lens, no perspective). World: y up. Heading: the world turned so that z is the
 * board's nose, levelled. A body part's turn is `D`: from the rest skeleton's axes (x its left, y up, z its front) to the heading frame.
 */
import { Quaternion, Vector3 } from 'three';
import { readGlbSkeleton } from '../../../../../src/scene/rig/glbSkeleton';
import { BONES } from '../../../../../src/scene/rig/humanoidBones';
import { BOARD_CENTRE, BOARD_LENGTH, deckAt, railHalfWidth } from '../../../../../src/scene/rig/boardDeck';

export type V = [number, number, number];
export type Q = [number, number, number, number];
export const DEG = Math.PI / 180;
export const add = (a: V, b: V): V => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const sub = (a: V, b: V): V => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const mul = (a: V, k: number): V => [a[0] * k, a[1] * k, a[2] * k];
export const dot = (a: V, b: V) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a: V, b: V): V => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const len = (a: V) => Math.sqrt(dot(a, a));
export const unit = (a: V): V => { const l = len(a) || 1e-12; return [a[0] / l, a[1] / l, a[2] / l]; };
export const qmul = (a: Q, b: Q): Q => [
  a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0],
  a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]];
export const qinv = (q: Q): Q => [-q[0], -q[1], -q[2], q[3]];
export const turn = (q: Q, v: V): V => {
  const tx = 2 * (q[1] * v[2] - q[2] * v[1]), ty = 2 * (q[2] * v[0] - q[0] * v[2]), tz = 2 * (q[0] * v[1] - q[1] * v[0]);
  return [v[0] + q[3] * tx + q[1] * tz - q[2] * ty, v[1] + q[3] * ty + q[2] * tx - q[0] * tz, v[2] + q[3] * tz + q[0] * ty - q[1] * tx];
};
/** The turn of a rotation vector (its length the angle), and back. */
export const qexp = (v: V): Q => {
  const a = len(v);
  const k = a < 1e-9 ? 0.5 : Math.sin(a / 2) / a;
  return [v[0] * k, v[1] * k, v[2] * k, Math.cos(a / 2)];
};
export const qlog = (q: Q): V => {
  const s = q[3] < 0 ? -1 : 1;
  const l = Math.sqrt(q[0] * q[0] + q[1] * q[1] + q[2] * q[2]);
  const k = l < 1e-9 ? 2 * s : (2 * s * Math.atan2(l, s * q[3])) / l;
  return [q[0] * k, q[1] * k, q[2] * k];
};
export const qnorm = (q: Q): Q => { const l = Math.hypot(...q); return [q[0] / l, q[1] / l, q[2] / l, q[3] / l]; };
/** The turn that carries the right-handed axes (a, b, a x b) from one pair to the other; b square to a. */
const fromAxes = (x: V, y: V): Q => {
  const z = cross(x, y);
  const [m00, m10, m20] = x, [m01, m11, m21] = y, [m02, m12, m22] = z;
  const tr = m00 + m11 + m22;
  if (tr > 0) { const s = 2 * Math.sqrt(tr + 1); return [(m21 - m12) / s, (m02 - m20) / s, (m10 - m01) / s, s / 4]; }
  if (m00 > m11 && m00 > m22) { const s = 2 * Math.sqrt(1 + m00 - m11 - m22); return [s / 4, (m01 + m10) / s, (m02 + m20) / s, (m21 - m12) / s]; }
  if (m11 > m22) { const s = 2 * Math.sqrt(1 + m11 - m00 - m22); return [(m01 + m10) / s, s / 4, (m12 + m21) / s, (m02 - m20) / s]; }
  const s = 2 * Math.sqrt(1 + m22 - m00 - m11); return [(m02 + m20) / s, (m12 + m21) / s, s / 4, (m10 - m01) / s];
};

// --- The rest skeleton -------------------------------------------------------------------------------------------------
// In the sheets' page the model is inside the page (`window.MODEL`, a data address); elsewhere it is the game's file.
const inPage = (globalThis as any).MODEL as string | undefined;
const bytes: Uint8Array = inPage ? Uint8Array.from(atob(inPage.split(',')[1]), (c) => c.charCodeAt(0)) : process.getBuiltinModule('node:fs').readFileSync(process.env.GLB ?? 'public/assets/surfers/surfer1.glb');
export const skeleton = () => readGlbSkeleton(bytes.slice().buffer as ArrayBuffer).bones;
const rest = skeleton();
const at = (name: string): V => rest.get(name)!.getWorldPosition(new Vector3()).toArray() as V;
/** Every bone the fit poses, a parent before its child. */
export const NAMES: string[] = [
  BONES.hips, ...BONES.spine, BONES.neck, BONES.head,
  ...(['left', 'right'] as const).flatMap((s) => [BONES.shoulder[s], BONES.arm[s], BONES.foreArm[s], BONES.hand[s], BONES.fingers[s][2][0], BONES.upLeg[s], BONES.leg[s], BONES.foot[s], BONES.toe[s]]),
];
export const REST_WORLD: Q[] = NAMES.map((n) => rest.get(n)!.getWorldQuaternion(new Quaternion()).toArray() as Q);
/** Crown to sole at rest, m: the body height every length is divided by. */
export const HEIGHT = 1.654;
const R = {
  hips: at(BONES.hips), spine: BONES.spine.map(at), neck: at(BONES.neck), head: at(BONES.head),
  // Off the skin's mesh: the crown, the tips of nose, chin, toes and fingers.
  crown: [0, 1.654, 0.03] as V, nose: [0, 1.51, 0.155] as V, chin: [0, 1.44, 0.115] as V,
  side: (['left', 'right'] as const).map((s, i) => {
    const m = (v: V): V => (i ? [-v[0], v[1], v[2]] : v);
    const r = { clavicle: at(BONES.shoulder[s]), shoulder: at(BONES.arm[s]), elbow: at(BONES.foreArm[s]), wrist: at(BONES.hand[s]), knuckle: at(BONES.fingers[s][2][0]), fingers: m([0.505, 0.888, 0.252]), hip: at(BONES.upLeg[s]), knee: at(BONES.leg[s]), ankle: at(BONES.foot[s]), ball: at(BONES.toe[s]) };
    const toe: V = [r.ball[0], 0.012, 0.197];
    const upper = unit(sub(r.elbow, r.shoulder)), fore = unit(sub(r.wrist, r.elbow)), thigh = unit(sub(r.knee, r.hip)), shin = unit(sub(r.ankle, r.knee));
    const elbowAxis = unit(cross(upper, fore)), kneeAxis = unit(cross(thigh, shin));
    return {
      ...r, toe, upperLength: len(sub(r.elbow, r.shoulder)), foreLength: len(sub(r.wrist, r.elbow)), thighLength: len(sub(r.knee, r.hip)), shinLength: len(sub(r.ankle, r.knee)),
      upperBack: qinv(fromAxes(upper, elbowAxis)), foreBack: qinv(fromAxes(fore, elbowAxis)), thighBack: qinv(fromAxes(thigh, kneeAxis)), shinBack: qinv(fromAxes(shin, kneeAxis)), foreAxis: fore,
    };
  }),
};
export const REST = R;

// --- The board ---------------------------------------------------------------------------------------------------------
const DECK = Array.from({ length: 401 }, (_, i) => deckAt((i / 400 - 0.5) * BOARD_LENGTH));
/** The deck's height `z` m along from mid-length, from a table. */
export const deck = (z: number) => { const x = Math.max(0, Math.min(399.999, (z / BOARD_LENGTH + 0.5) * 400)); const i = Math.floor(x); return DECK[i] + (DECK[i + 1] - DECK[i]) * (x - i); };
export { BOARD_LENGTH, railHalfWidth };
/** The game holds a board by its centre of mass: `place` in this file is against that point. */
export const CENTRE: V = [BOARD_CENTRE.x, BOARD_CENTRE.y, BOARD_CENTRE.z];
const WIDEST = -0.03 * BOARD_LENGTH;

// --- The numbers of one picture ----------------------------------------------------------------------------------------
/**
 * One picture's numbers. `quat` ones are kept as quaternions and changed by three small turns.
 * step: how far a trial step goes. calm: the usual size of the second derivative (per s^2). stiff: how far it may wander, per root second
 * (for what should stay put: lens, feet, the surfer's build).
 */
interface Entry { name: string; quat?: boolean; calm?: number; stiff?: number }
export const LAYOUT: Entry[] = [
  { name: 'scale', stiff: 0.03 }, { name: 'tx' }, { name: 'ty' }, { name: 'tilt', stiff: 2 * DEG }, { name: 'level', stiff: 1 * DEG }, { name: 'close', stiff: 0.02 }, { name: 'boardScale', stiff: 0.002 },
  { name: 'yaw', calm: 26 }, { name: 'pitch', calm: 22 }, { name: 'roll', calm: 26 },
  { name: 'px', calm: 9 }, { name: 'py', calm: 9 }, { name: 'pz', calm: 9 }, { name: 'pelvis', quat: true, calm: 22 },
  { name: 'flex', calm: 18 }, { name: 'twist', calm: 18 }, { name: 'side', calm: 14 }, { name: 'head', quat: true, calm: 30 },
  { name: 'trunkLong', stiff: 0.002 }, { name: 'armLong', stiff: 0.002 }, { name: 'legLong', stiff: 0.002 },
  ...['F', 'R'].flatMap((s) => [
    { name: `lift${s}`, calm: 14 }, { name: `forward${s}`, calm: 14 }, { name: `arm${s}`, quat: true, calm: 45 }, { name: `elbow${s}`, calm: 45 }, { name: `palm${s}`, calm: 25 }, { name: `wrist${s}`, calm: 25 },
    { name: `knee${s}`, calm: 20 }, { name: `heel${s}`, calm: 20 }, { name: `footX${s}`, stiff: 0.01 }, { name: `footZ${s}`, stiff: 0.01 }, { name: `footTurn${s}`, stiff: 3 * DEG },
  ]),
];
/** Where each number sits in a state (`at`, quaternions take 4) and in a step (`d`, quaternions take 3). */
export const I: Record<string, number> = {};
export const D: Record<string, number> = {};
export let STATE = 0;
export let STEP = 0;
for (const e of LAYOUT) { I[e.name] = STATE; D[e.name] = STEP; STATE += e.quat ? 4 : 1; STEP += e.quat ? 3 : 1; }
export const quat = (x: Float64Array, name: string): Q => { const i = I[name]; return [x[i], x[i + 1], x[i + 2], x[i + 3]]; };
export function setQuat(x: Float64Array, name: string, q: Q) { x.set(qnorm(q), I[name]); }
export function moved(x: Float64Array, d: ArrayLike<number>, from = 0): Float64Array {
  const y = new Float64Array(x);
  for (const e of LAYOUT) {
    const i = I[e.name], k = from + D[e.name];
    if (!e.quat) y[i] += d[k];
    else if (d[k] || d[k + 1] || d[k + 2]) y.set(qnorm(qmul([x[i], x[i + 1], x[i + 2], x[i + 3]], qexp([d[k], d[k + 1], d[k + 2]]))), i);
  }
  return y;
}

/** Facing the toes' rail: the rest skeleton's front turned from the nose to -x. */
export const TO_TOES: Q = qexp([0, -90 * DEG, 0]);
export function neutral(): Float64Array {
  const x = new Float64Array(STATE);
  x[I.scale] = Math.log(300); x[I.boardScale] = 1; x[I.trunkLong] = 1; x[I.armLong] = 1; x[I.legLong] = 1;
  x[I.py] = 0.68; x[I.pz] = -0.25;
  setQuat(x, 'pelvis', qmul(qexp([0, 25 * DEG, 0]), qmul(TO_TOES, qexp([15 * DEG, 0, 0]))));
  x[I.flex] = 22 * DEG;
  setQuat(x, 'head', qexp([-15 * DEG, 45 * DEG, 0]));
  setQuat(x, 'armF', qmul(qexp([-30 * DEG, 0, 40 * DEG]), qexp([0, -20 * DEG, 0])));
  setQuat(x, 'armR', qmul(qexp([-10 * DEG, 0, -40 * DEG]), qexp([0, 20 * DEG, 0])));
  x[I.elbowF] = x[I.elbowR] = 40 * DEG;
  x[I.footZF] = 0.05; x[I.footZR] = -0.6; x[I.footTurnF] = 25 * DEG; x[I.footTurnR] = 5 * DEG; x[I.kneeR] = 10 * DEG;
  return x;
}

export interface Body {
  /** Joints and marks in the heading frame, against the board's centre of mass, m. */
  p: Record<string, V>;
  /** Each bone's turn from rest (`NAMES`' order), heading frame. */
  D: Q[];
  board: Q;
  /** What the rules of the body read (`pose-fit.ts`), rad or m. */
  m: Record<string, number>;
}
const E = [0, 0, 0] as V;

/** The body and board of one picture. */
export function body(x: Float64Array): Body {
  const p: Record<string, V> = {};
  const m: Record<string, number> = {};
  const parts: Record<string, Q> = {};
  // The board: nose up is +, its left (heel) rail up is +, so + rolls it toward the toes.
  const board = qmul(qexp([-x[I.pitch], 0, 0]), qexp([0, 0, x[I.roll]]));
  const long = x[I.boardScale];
  const onDeck = (bx: number, h: number, z: number): V => turn(board, [bx - CENTRE[0], deck(z) + h - CENTRE[1], z - CENTRE[2]]);
  const half = BOARD_LENGTH / 2;
  p.boardNose = turn(board, [0, deck(half) - CENTRE[1], half * long - CENTRE[2]]);
  p.boardTail = turn(board, [0, deck(-half) - CENTRE[1], -half * long - CENTRE[2]]);
  const wide = railHalfWidth0;
  p.railToes = onDeck(-wide, -0.02, WIDEST); p.railHeels = onDeck(wide, -0.02, WIDEST);

  // The trunk.
  const pelvis = quat(x, 'pelvis');
  const tl = x[I.trunkLong], al = x[I.armLong], ll = x[I.legLong];
  p.pelvis = [x[I.px], x[I.py], x[I.pz]];
  parts.hips = pelvis;
  const bend = qexp([x[I.flex] / 3, x[I.twist] / 3, x[I.side] / 3]);
  let q = pelvis, place = p.pelvis, from = R.hips;
  R.spine.forEach((r, i) => { place = add(place, turn(q, mul(sub(r, from), tl))); q = qmul(q, bend); from = r; p[`spine${i}`] = place; parts[`spine${i}`] = q; });
  const chest = q;
  p.neck = add(place, turn(chest, mul(sub(R.neck, from), tl)));
  const h = quat(x, 'head');
  const hv = qlog(h);
  const neck = qmul(chest, qexp(mul(hv, 0.5)));
  const head = qmul(chest, h);
  parts.neck = neck; parts.head = head;
  p.head = add(p.neck, turn(neck, sub(R.head, R.neck)));
  for (const k of ['crown', 'nose', 'chin'] as const) p[k] = add(p.head, turn(head, sub(R[k], R.head)));
  m.headTurn = hv[1]; m.headNod = hv[0]; m.headSide = hv[2];
  p.chestFacing = turn(chest, [0, 0, 1]); p.pelvisFacing = turn(pelvis, [0, 0, 1]); p.headFacing = turn(head, [0, 0, 1]);

  (['F', 'R'] as const).forEach((s, i) => {
    const r = R.side[i];
    const out = i ? -1 : 1;
    // The arm: collar bone, upper arm (hanging, the elbow bending to the front, is the zero), elbow, palm, wrist.
    const lift = x[I[`lift${s}`]], fwd = x[I[`forward${s}`]];
    const collar = qmul(chest, qexp([0, -out * fwd, out * lift]));
    p[`clavicle${s}`] = add(place, turn(chest, mul(sub(r.clavicle, from), tl)));
    p[`shoulder${s}`] = add(p[`clavicle${s}`], turn(collar, sub(r.shoulder, r.clavicle)));
    const swing = quat(x, `arm${s}`);
    const arm = qmul(collar, swing);
    const u = turn(arm, [0, -1, 0]), a = turn(arm, [-1, 0, 0]), f0 = turn(arm, [0, 0, 1]);
    const el = x[I[`elbow${s}`]];
    const f: V = add(mul(u, Math.cos(el)), mul(f0, Math.sin(el)));
    p[`elbow${s}`] = add(p[`shoulder${s}`], mul(u, r.upperLength * al));
    p[`wrist${s}`] = add(p[`elbow${s}`], mul(f, r.foreLength * al));
    const palm = x[I[`palm${s}`]];
    const fore = qmul(fromAxes(f, a), r.foreBack);
    const hand = qmul(qmul(fore, qexp(mul(r.foreAxis, palm))), qexp(mul(handAxis[i], x[I[`wrist${s}`]])));
    p[`fingers${s}`] = add(p[`wrist${s}`], turn(hand, mul(sub(r.fingers, r.wrist), al)));
    p[`knuckle${s}`] = add(p[`wrist${s}`], turn(hand, mul(sub(r.knuckle, r.wrist), al)));
    p[`palm${s}`] = turn(hand, [0, -1, 0]);
    parts[`shoulder${s}`] = collar; parts[`arm${s}`] = qmul(fromAxes(u, a), r.upperBack); parts[`foreArm${s}`] = qmul(fore, qexp(mul(r.foreAxis, palm / 2))); parts[`hand${s}`] = hand; parts[`knuckle${s}`] = hand;
    // The arm against the chest: its rise from hanging, to the front and out, and its turn about itself (+ inward).
    const w = turn(swing, [0, -1, 0]);
    m[`armRise${s}`] = Math.acos(Math.max(-1, Math.min(1, -w[1])));
    m[`armFront${s}`] = w[2]; m[`armOut${s}`] = w[0] * out;
    const t = Math.atan2(swing[1], swing[3]) * 2;
    m[`armTurn${s}`] = -out * (t > Math.PI ? t - 2 * Math.PI : t < -Math.PI ? t + 2 * Math.PI : t);

    // The foot flat on the deck, its heel lifted about the ball; the leg reaches it from the hip.
    const ft = x[I[`footTurn${s}`]], heel = x[I[`heel${s}`]];
    const flat = qmul(board, qmul(qexp([0, ft, 0]), TO_TOES));
    const foot = qmul(flat, qexp([heel, 0, 0]));
    const sole = onDeck(x[I[`footX${s}`]], 0, x[I[`footZ${s}`]]);
    const base: V = [r.ankle[0], 0, r.ankle[2]];
    p[`ball${s}`] = add(sole, turn(flat, sub(r.ball, base)));
    p[`toes${s}`] = add(sole, turn(flat, sub(r.toe, base)));
    const ankle = add(p[`ball${s}`], turn(foot, sub(r.ankle, r.ball)));
    parts[`foot${s}`] = foot; parts[`toe${s}`] = flat;
    const hip = add(p.pelvis, turn(pelvis, sub(r.hip, R.hips)));
    p[`hip${s}`] = hip;
    const l1 = r.thighLength * ll, l2 = r.shinLength * ll;
    const to = sub(ankle, hip);
    const far = len(to);
    const dir = mul(to, 1 / Math.max(1e-6, far));
    const most = (l1 + l2) * 0.998, least = Math.abs(l1 - l2) + 0.12;
    const reach = far > most ? most : far < least ? least : far;
    m[`over${s}`] = far - reach;
    const front = turn(flat, [0, 0, 1]);
    const e1 = unit(sub(front, mul(dir, dot(front, dir))));
    const e2 = cross(e1, dir);
    const k = x[I[`knee${s}`]];
    const pole: V = add(mul(e1, Math.cos(k)), mul(e2, Math.sin(k)));
    const along = (l1 * l1 - l2 * l2 + reach * reach) / (2 * reach);
    const off = Math.sqrt(Math.max(1e-9, l1 * l1 - along * along));
    p[`knee${s}`] = add(hip, add(mul(dir, along), mul(pole, off)));
    p[`ankle${s}`] = add(hip, mul(dir, reach));
    const axis = unit(cross(pole, dir));
    const th = unit(sub(p[`knee${s}`], hip)), sh = unit(sub(p[`ankle${s}`], p[`knee${s}`]));
    parts[`upLeg${s}`] = qmul(fromAxes(th, axis), r.thighBack); parts[`leg${s}`] = qmul(fromAxes(sh, axis), r.shinBack);
    m[`bend${s}`] = Math.acos(Math.max(-1, Math.min(1, dot(th, sh))));
    // The thigh against the pelvis, and how it turns about itself.
    const inv = qinv(pelvis);
    const tp = turn(inv, th), ap = turn(inv, axis);
    m[`hipFlex${s}`] = Math.atan2(tp[2], -tp[1]); m[`hipOut${s}`] = Math.asin(Math.max(-1, Math.min(1, tp[0] * out)));
    const c = 1 - tp[1];
    // The axis the knee would have with the thigh swung the short way from hanging: the least turn from -y to tp, on x.
    const short: V = [1 - (tp[0] * tp[0]) / c, tp[0], (-tp[0] * tp[2]) / c];
    m[`hipTurn${s}`] = Math.atan2(dot(cross(short, ap), tp), dot(short, ap)) * -out;
    const shinUp = turn(qinv(foot), mul(sh, -1));
    m[`ankleFlex${s}`] = Math.atan2(shinUp[2], shinUp[1]);
  });
  const order = ['hips', 'spine0', 'spine1', 'spine2', 'neck', 'head', ...['F', 'R'].flatMap((s) => ['shoulder', 'arm', 'foreArm', 'hand', 'knuckle', 'upLeg', 'leg', 'foot', 'toe'].map((n) => n + s))];
  // The middle of the weight (Winter's shares, rounded).
  let c: V = E;
  const mass = (k: number, a: V, b: V, t = 0.5) => { c = add(c, add(mul(a, k * (1 - t)), mul(b, k * t))); };
  mass(0.5, p.pelvis, p.neck); mass(0.08, p.head, p.crown);
  for (const s of ['F', 'R']) { mass(0.028, p[`shoulder${s}`], p[`elbow${s}`]); mass(0.022, p[`elbow${s}`], p[`wrist${s}`], 0.7); mass(0.1, p[`hip${s}`], p[`knee${s}`], 0.43); mass(0.0465, p[`knee${s}`], p[`ankle${s}`], 0.43); mass(0.0135, p[`ankle${s}`], p[`ball${s}`]); }
  p.mass = c;
  p.feet = mul(add(p.ballF, p.ballR), 0.5);
  return { p, D: order.map((n) => parts[n]), board, m };
}
const railHalfWidth0 = railHalfWidth(WIDEST);
/** The wrist bends about the hand's own cross axis: square to the hand's length and the rest pose's up. */
const handAxis: V[] = R.side.map((r) => unit(cross([0, 1, 0], unit(sub(r.knuckle, r.wrist)))));

/** From the heading frame to the camera's: the board's heading, then the lens' tilt (+ looks down) and level. */
export const toCamera = (x: Float64Array): Q => qmul(qexp([0, 0, x[I.level]]), qmul(qexp([x[I.tilt], 0, 0]), qexp([0, x[I.yaw], 0])));
/** A place in the heading frame as a point of the picture (y down, as pixels go). */
export const seen = (x: Float64Array, cam: Q, v: V): [number, number] => { const c = turn(cam, v); const s = Math.exp(x[I.scale]) / Math.max(0.2, 1 - x[I.close] * c[2]); return [x[I.tx] + s * c[0], x[I.ty] - s * c[1]]; };
