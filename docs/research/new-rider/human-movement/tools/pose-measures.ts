/**
 * One measure for clip and game: the same numbers from a fitted pose (`frameOf`) and from a drawn frame of a ride (`draw-rides.ts`).
 * Regular; a goofy surfer is mirrored first. Angles in degrees; places in body heights from the middle of the feet, in the board's
 * levelled heading frame.
 */
import { Vector3 } from 'three';
import { BONES } from '../../../../../src/scene/rig/humanoidBones';
import { StanceGauge } from '../../../../../src/scene/rig/stanceGauge';
import { DEG, HEIGHT, I, STEP, moved, NAMES, REST_WORLD, add, body, dot, mul, qinv, qmul, skeleton, sub, turn, unit, type Q, type V } from './pose-body';

const bones = skeleton();
const gauge = new StanceGauge(bones);
const PARENT = NAMES.map((n) => NAMES.indexOf(bones.get(n)!.parent!.name));

/** The game's own build: the clip's surfer with our limbs' lengths, on the same feet. */
export function ours(x: Float64Array): Float64Array {
  const y = new Float64Array(x);
  const b = body(x);
  y[I.trunkLong] = y[I.armLong] = y[I.legLong] = 1;
  const feet = mul(add(b.p.ankleF, b.p.ankleR), 0.5);
  const p = add(feet, mul(sub(b.p.pelvis, feet), 1 / x[I.legLong]));
  y[I.px] = p[0]; y[I.py] = p[1]; y[I.pz] = p[2];
  return y;
}

/** A fitted picture as `draw-rides.ts` writes a frame: the game's skeleton posed, and read by the game's own gauge. */
export function frameOf(x: Float64Array) {
  const b = body(ours(x));
  const world = b.D.map((d, i) => qmul(d, REST_WORLD[i]));
  const local = world.map((w, i) => (PARENT[i] < 0 ? w : qmul(qinv(world[PARENT[i]]), w)));
  NAMES.forEach((n, i) => bones.get(n)!.quaternion.fromArray(local[i]));
  bones.get(BONES.hips)!.position.fromArray(b.p.pelvis);
  const j = gauge.joints();
  const boardInv = qinv(b.board);
  const v = new Vector3();
  const line = (a: Vector3, c: Vector3) => { const d = c.clone().sub(a); return [Math.atan2(d.x, d.y) / DEG, Math.atan2(d.z, d.y) / DEG, Math.acos(d.y / d.length()) / DEG]; };
  const yaw = (d: Vector3) => Math.atan2(d.x, d.z) / DEG;
  const across = turn(b.board, [1, 0, 0]), nose = turn(b.board, [0, 0, 1]);
  return {
    local, world, hips: b.p.pelvis,
    place: NAMES.map((n) => turn(boardInv, bones.get(n)!.getWorldPosition(v).toArray() as V)),
    quaternion: b.board,
    board: { roll: -Math.asin(across[1]) / DEG, pitch: Math.asin(nose[1]) / DEG, heading: x[I.yaw] / DEG },
    drawn: { trunk: line(j.spine, j.neck), pelvisYaw: yaw(j.pelvisFacing), chestYaw: yaw(j.chestFacing), headYaw: yaw(j.headFacing), headPitch: Math.asin(Math.max(-1, Math.min(1, j.headFacing.y))) / DEG },
  };
}
export type Frame = Pick<ReturnType<typeof frameOf>, 'place' | 'quaternion' | 'board' | 'drawn'>;

export const MEASURES: string[] = [
  'board roll to toes', 'board nose up', 'board heading',
  'hips height', 'hips to nose', 'hips to toes', 'head height', 'head to nose', 'head to toes',
  'trunk to nose', 'trunk to toes', 'trunk from upright', 'spine bend', 'pelvis from nose', 'chest from nose', 'head from nose', 'head up',
  ...['front', 'rear'].flatMap((w) => ['knee', 'hip', 'ankle', 'elbow', 'arm from trunk', 'hand height', 'hand to nose', 'hand to toes'].map((n) => `${w} ${n}`)),
];
export const isPlace = (m: string) => /hand|height|hips to|head to/.test(m);

/** Every measure of a frame. Turns: 0 faces the nose, 90 the toes' rail, 180 the tail. Joint angles: 180 is straight. */
export function measures(f: Frame): Record<string, number> {
  const q = f.quaternion as Q;
  const n = turn(q, [0, 0, 1]);
  const h = Math.atan2(n[0], n[2]), cos = Math.cos(h), sin = Math.sin(h);
  // Everything in the board's levelled heading frame.
  const at = (i: number): V => { const w = turn(q, f.place[i] as V); return [w[0] * cos - w[2] * sin, w[1], w[0] * sin + w[2] * cos]; };
  const side = (k: number) => ({ shoulder: at(7 + k), elbow: at(8 + k), wrist: at(9 + k), hip: at(11 + k), knee: at(12 + k), ankle: at(13 + k), ball: at(14 + k) });
  const F = side(0), R = side(9);
  const neck = at(4), hips = mul(add(F.hip, R.hip), 0.5), feet = mul(add(F.ball, R.ball), 0.5);
  const angle = (a: V, b: V) => Math.acos(Math.max(-1, Math.min(1, dot(unit(a), unit(b))))) / DEG;
  const from = (yaw: number) => (-yaw < -120 ? 360 - yaw : -yaw);
  const { trunk, pelvisYaw, chestYaw, headYaw, headPitch } = f.drawn;
  const out: Record<string, number> = {
    'board roll to toes': -f.board.roll, 'board nose up': f.board.pitch, 'board heading': f.board.heading,
    'trunk to nose': trunk[1], 'trunk to toes': -trunk[0], 'trunk from upright': trunk[2], 'spine bend': angle(sub(at(2), at(1)), sub(neck, at(3))),
    'pelvis from nose': from(pelvisYaw), 'chest from nose': from(chestYaw), 'head from nose': from(headYaw), 'head up': headPitch,
  };
  const place = (name: string, v: V) => { const d = mul(sub(v, feet), 1 / HEIGHT); out[`${name} height`] = d[1]; out[`${name} to nose`] = d[2]; out[`${name} to toes`] = -d[0]; };
  place('hips', hips); place('head', at(5));
  for (const [w, s] of [['front', F], ['rear', R]] as const) {
    out[`${w} knee`] = angle(sub(s.hip, s.knee), sub(s.ankle, s.knee));
    out[`${w} hip`] = angle(sub(neck, hips), sub(s.knee, s.hip));
    out[`${w} ankle`] = angle(sub(s.knee, s.ankle), sub(s.ball, s.ankle));
    out[`${w} elbow`] = angle(sub(s.shoulder, s.elbow), sub(s.wrist, s.elbow));
    out[`${w} arm from trunk`] = angle(sub(s.elbow, s.shoulder), sub(hips, neck));
    place(`${w} hand`, s.wrist);
  }
  return out;
}

/** How far each measure can be off (one usual error), from the fit's own spread (`Fit.cover`) of one picture. */
export function spread(x: Float64Array, cover: ArrayLike<number>): Record<string, number> {
  const base = measures(frameOf(x)), d = new Float64Array(STEP), J: Record<string, number>[] = [];
  const less = (a: number, b: number, m: string) => (isPlace(m) ? a - b : ((a - b + 540) % 360) - 180);
  for (let k = 0; k < STEP; k += 1) { d[k] = 1e-3; const n = measures(frameOf(moved(x, d))); d[k] = 0; J.push(Object.fromEntries(MEASURES.map((m) => [m, less(n[m], base[m], m) / 1e-3]))); }
  return Object.fromEntries(MEASURES.map((m) => {
    let v = 0;
    for (let a = 0; a < STEP; a += 1) { const ja = J[a][m]; if (ja) for (let b = 0; b < STEP; b += 1) v += ja * J[b][m] * cover[a * STEP + b]; }
    return [m, Math.sqrt(Math.max(0, v))];
  }));
}
