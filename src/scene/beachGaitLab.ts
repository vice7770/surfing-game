import { Quaternion, Vector3, type Bone, type Object3D } from 'three';
import type { BeachWalker, BeachWalkerTerrain } from './BeachWalker';
import { bonesOf } from './beachGaitProbe';
import { BONES } from './rig/humanoidBones';

/**
 * Walk round 4: the walker's walk measured as a gait lab reports a person's (no GPU), against the smooth-walk reference
 * (docs/research/new-rider/beach/walk-ref/2026-12-13-smooth-walk-reference.md). The walker walks straight along +Z on
 * flat sand; the steady window is cut into strides at the left heel's contacts (0 %) and every channel is averaged
 * over the strides on a 0-100 % grid. Angles in degrees. Frames: the walker's (X its left, Y up, Z forward).
 *
 * Joint conventions, as a gait lab's:
 * - knee: flexion, 0 straight;
 * - ankle: dorsiflexion +, plantarflexion -, 0 at the avatar's bind pose (standing);
 * - thigh and upper arm: from vertical, + forward;
 * - pelvis turn: + left hip forward; pelvis drop: + left hip up (so the left leg's swing drops it -);
 * - shoulders' turn: + left shoulder forward.
 */
export interface StrideCurves {
  /** 0-100 % of the stride from the left heel's contact, 101 samples each. */
  knee: Record<'left' | 'right', number[]>;
  ankle: Record<'left' | 'right', number[]>;
  thigh: Record<'left' | 'right', number[]>;
  footPitch: Record<'left' | 'right', number[]>;
  /** The lowest point of the foot (heel or toes' tip) above the sand, m. */
  footLow: Record<'left' | 'right', number[]>;
  ankleLift: Record<'left' | 'right', number[]>;
  pelvisTurn: number[];
  pelvisDrop: number[];
  shoulderTurn: number[];
  trunkLean: number[];
  headY: number[];
  headX: number[];
  headYaw: number[];
  headPitch: number[];
  headRoll: number[];
  freeArm: number[];
  freeElbow: number[];
  hipY: number[];
}

export interface GaitReport {
  height: number;
  speed: number;
  /** Steps a minute, and one step as a share of the body's height. */
  cadence: number;
  stepOverH: number;
  doubleSupport: number;
  toeOff: number;
  knee: { contact: number; load: number; loadAt: number; midStance: number; toeOff: number; peak: number; peakAt: number };
  ankle: { contact: number; dorsiPeak: number; toeOff: number; plantarPeak: number; plantarAt: number };
  /** The foot in the room: toes up at contact (deg), foot flat from (% and s after contact), heel off (%). */
  roll: { contactPitch: number; flatAt: number; flatAfter: number; heelOffAt: number };
  /** The swing foot's lowest point at mid-swing (cm), and the ankle's highest lift (cm). */
  clearance: number;
  ankleLiftPeak: number;
  thigh: { contact: number; extension: number; flexionPeak: number };
  pelvis: { turn: number; drop: number; dropOnSwingSide: boolean; leftForwardAt: number };
  trunkLean: number;
  shoulders: { turn: number; against: number };
  head: { bob: number; bobPerStride: number; sway: number; swayPerStride: number; yaw: number; pitch: number; roll: number; highAt: number; leftAt: number };
  arm: { range: number; forward: number; back: number; forwardAt: number; elbowForward: number; elbowBack: number };
  /** Joint speed continuity: the largest frame-to-frame change of any joint's angular speed (rad/s), and where. */
  snap: { worst: number; where: string };
  /** The jerk of the head's and the hips' paths, m/s^3: RMS, peak and 99th percentile, and when the hips' peak came. */
  jerk: { head: number; hips: number; headPeak: number; headP99: number; hipsPeak: number; hipsP99: number; peakAt: number };
}

const DEG = 180 / Math.PI;
const SIDES = ['left', 'right'] as const;
type Side = typeof SIDES[number];
type Stepper = { state: Record<Side, { stance: boolean }>; feet: Record<Side, { pitch: number; lift: number }> };

/** Bones whose speed continuity is checked. */
const SMOOTH_BONES = [BONES.hips, ...BONES.spine, BONES.neck, BONES.head, BONES.upLeg.left, BONES.leg.left, BONES.foot.left,
  BONES.upLeg.right, BONES.leg.right, BONES.foot.right, BONES.arm.left, BONES.foreArm.left, BONES.arm.right, BONES.foreArm.right];

interface Frame {
  t: number;
  stance: Record<Side, boolean>;
  knee: Record<Side, number>;
  ankle: Record<Side, number>;
  thigh: Record<Side, number>;
  footPitch: Record<Side, number>;
  footLow: Record<Side, number>;
  ankleLift: Record<Side, number>;
  pelvisTurn: number;
  pelvisDrop: number;
  shoulderTurn: number;
  trunkLean: number;
  head: Vector3;
  headYaw: number;
  headPitch: number;
  headRoll: number;
  freeArm: number;
  freeElbow: number;
  hips: Vector3;
}

const v = () => new Vector3();
const sag = (from: Vector3, to: Vector3) => Math.atan2(to.z - from.z, from.y - to.y) * DEG;

/** The body's angles this frame (the walker's group's world matrices up to date), heading +Z. */
export class GaitSampler {
  private readonly bone: (name: string) => Bone;
  private readonly restAlpha: Record<Side, number> = { left: 0, right: 0 };
  private readonly restBeta: Record<Side, number> = { left: 0, right: 0 };
  private readonly p = { a: v(), b: v(), c: v(), d: v(), e: v() };
  private readonly q = new Quaternion();

  constructor(root: Object3D, private readonly foot: { ankleHeight: number; ballForward: number; heelBack: number }) {
    this.bone = bonesOf(root);
    root.updateWorldMatrix(true, true);
    for (const side of SIDES) {
      const knee = this.bone(BONES.leg[side]).getWorldPosition(v());
      const ankle = this.bone(BONES.foot[side]).getWorldPosition(v());
      const toe = this.bone(BONES.toe[side]).getWorldPosition(v());
      this.restAlpha[side] = Math.atan2(knee.z - ankle.z, knee.y - ankle.y);
      this.restBeta[side] = Math.atan2(ankle.y - toe.y, toe.z - ankle.z);
    }
  }

  sample(t: number, stance: Record<Side, boolean>, ground = 0): Frame {
    const b = this.bone;
    const { a, c, d, e } = this.p;
    const f = {} as Frame;
    f.t = t;
    f.stance = { ...stance };
    f.knee = { left: 0, right: 0 };
    f.ankle = { left: 0, right: 0 };
    f.thigh = { left: 0, right: 0 };
    f.footPitch = { left: 0, right: 0 };
    f.footLow = { left: 0, right: 0 };
    f.ankleLift = { left: 0, right: 0 };
    for (const side of SIDES) {
      const hip = b(BONES.upLeg[side]).getWorldPosition(a);
      const knee = b(BONES.leg[side]).getWorldPosition(c);
      const ankle = b(BONES.foot[side]).getWorldPosition(d);
      const toe = b(BONES.toe[side]).getWorldPosition(e);
      const thighDir = knee.clone().sub(hip).normalize();
      const shankDir = ankle.clone().sub(knee).normalize();
      f.knee[side] = Math.acos(Math.max(-1, Math.min(1, thighDir.dot(shankDir)))) * DEG;
      f.thigh[side] = sag(hip, knee);
      const alpha = Math.atan2(knee.z - ankle.z, knee.y - ankle.y);
      const beta = Math.atan2(ankle.y - toe.y, toe.z - ankle.z);
      f.ankle[side] = ((this.restBeta[side] - beta) + (alpha - this.restAlpha[side])) * DEG;
      // The foot in the room, toes up +, from its bind pitch.
      f.footPitch[side] = (this.restBeta[side] - beta) * DEG;
      // The sole's heel, ball and toes' tip, from the ankle turned with the foot (toes down p), as the stepper places them.
      const p = beta - this.restBeta[side];
      const { ankleHeight: ah, ballForward: bf, heelBack: hb } = this.foot;
      const heelY = ankle.y + hb * Math.sin(p) - ah * Math.cos(p);
      const ballY = ankle.y - bf * Math.sin(p) - ah * Math.cos(p);
      const tipY = ankle.y - (bf + 0.06) * Math.sin(p) - ah * Math.cos(p);
      f.footLow[side] = Math.min(tipY, heelY, ballY) - ground;
      f.ankleLift[side] = ankle.y - ground;
    }
    const lh = b(BONES.upLeg.left).getWorldPosition(a);
    const rh = b(BONES.upLeg.right).getWorldPosition(c);
    f.pelvisTurn = Math.atan2(lh.z - rh.z, lh.x - rh.x) * DEG;
    f.pelvisDrop = Math.atan2(lh.y - rh.y, Math.hypot(lh.x - rh.x, lh.z - rh.z)) * DEG;
    const ls = b(BONES.arm.left).getWorldPosition(a);
    const rs = b(BONES.arm.right).getWorldPosition(c);
    f.shoulderTurn = Math.atan2(ls.z - rs.z, ls.x - rs.x) * DEG;
    const hips = b(BONES.hips).getWorldPosition(v());
    f.hips = hips;
    const neck = b(BONES.neck).getWorldPosition(d);
    f.trunkLean = Math.atan2(neck.z - hips.z, neck.y - hips.y) * DEG;
    f.head = b(BONES.head).getWorldPosition(v());
    // The head's facing: its bind forward turned by its world rotation against bind.
    const hq = b(BONES.head).getWorldQuaternion(this.q);
    const fwd = new Vector3(0, 0, 1).applyQuaternion(hq.clone().multiply(this.headRestInv));
    const up = new Vector3(0, 1, 0).applyQuaternion(hq.clone().multiply(this.headRestInv));
    f.headYaw = Math.atan2(fwd.x, fwd.z) * DEG;
    f.headPitch = Math.atan2(-fwd.y, Math.hypot(fwd.x, fwd.z)) * DEG;
    f.headRoll = Math.atan2(up.x, up.y) * DEG;
    const shoulder = b(BONES.arm.left).getWorldPosition(a);
    const elbow = b(BONES.foreArm.left).getWorldPosition(c);
    const hand = b(BONES.hand.left).getWorldPosition(d);
    f.freeArm = sag(shoulder, elbow);
    const u1 = elbow.clone().sub(shoulder).normalize();
    const u2 = hand.clone().sub(elbow).normalize();
    f.freeElbow = Math.acos(Math.max(-1, Math.min(1, u1.dot(u2)))) * DEG;
    return f;
  }

  private headRestInv = new Quaternion();
  /** Call once with the avatar at bind (before the walker poses it). */
  captureHeadRest(): void {
    this.headRestInv.copy(this.bone(BONES.head).getWorldQuaternion(new Quaternion())).invert();
  }

  /** Each smooth bone's world rotation now. */
  rotations(): Quaternion[] {
    return SMOOTH_BONES.map((name) => this.bone(name).getWorldQuaternion(new Quaternion()));
  }
}

export const SMOOTH_BONE_NAMES = SMOOTH_BONES;

/** The angular velocity (rad/s, world) that takes `a` to `b` in `dt`. */
export function angularVelocity(a: Quaternion, b: Quaternion, dt: number, out = new Vector3()): Vector3 {
  const d = b.clone().multiply(a.clone().invert());
  if (d.w < 0) { d.x = -d.x; d.y = -d.y; d.z = -d.z; d.w = -d.w; }
  const s = Math.sqrt(d.x * d.x + d.y * d.y + d.z * d.z);
  const angle = 2 * Math.atan2(s, d.w);
  if (s < 1e-12) return out.set(0, 0, 0);
  return out.set(d.x / s, d.y / s, d.z / s).multiplyScalar(angle / dt);
}

/** The run rig's foot (the ankle's rest height over the sand, the ball ahead of it, the heel behind it), m. */
export function footOf(walker: BeachWalker): { ankleHeight: number; ballForward: number; heelBack: number } {
  return (walker as unknown as { runRig: { ankleHeight: number; ballForward: number; heelBack: number } }).runRig;
}

/** Stand the walker at the origin facing +Z, feet set for that heading (the walker's reset faces it -Z). */
export function standAt(walker: BeachWalker): void {
  walker.reset(new Vector3(0, 0, 0));
  walker.heading = 0;
  walker.runner?.reset(walker.position, 0);
}

/** Record a straight walk at `pace` and report it. The walker must have been built from `root`; `height` in m. */
export function measureWalk(walker: BeachWalker, root: Object3D, pace: number, height: number, opts: {
  seconds?: number; from?: number; dt?: number; terrain?: BeachWalkerTerrain;
  /** Collects every frame's joint-speed changes over `threshold` (rad/s), with the left foot's share of the stride. */
  events?: { t: number; bone: string; jump: number; phase: number }[]; threshold?: number;
} = {}): GaitReport {
  const { seconds = 9, from = 3, dt = 1 / 240 } = opts;
  const terrain = opts.terrain ?? { heightAt: () => 0, canWalk: () => true };
  standAt(walker);
  walker.update(1e-6, new Vector3(), terrain);
  walker.group.updateMatrixWorld(true);
  const sampler = new GaitSampler(root, footOf(walker));
  // The head's rest facing: the avatar's bind, read before any pose. The walker's reset posed it standing, so read the
  // bind from a fresh skeleton is not possible here; standing faces forward, level, which is what we compare against.
  sampler.captureHeadRest();
  const stepper = walker.runner as unknown as Stepper;
  const input = new Vector3(0, 0, pace);
  const frames: Frame[] = [];
  let startZ = 0;
  let prevRot: Quaternion[] | undefined;
  let prevOmega: Vector3[] | undefined;
  let snap = 0;
  let where = '';
  const omega = SMOOTH_BONES.map(() => new Vector3());
  for (let i = 0, n = Math.round(seconds / dt); i < n; i += 1) {
    const t = (i + 1) * dt;
    walker.update(dt, input, terrain);
    walker.group.updateMatrixWorld(true);
    if (t < from) { startZ = walker.position.z; continue; }
    const stance = { left: stepper.state.left.stance, right: stepper.state.right.stance };
    frames.push(sampler.sample(t, stance, 0));
    const rot = sampler.rotations();
    if (prevRot) {
      rot.forEach((q, k) => angularVelocity(prevRot![k], q, dt, omega[k]));
      if (prevOmega) {
        omega.forEach((w, k) => {
          const jump = w.distanceTo(prevOmega![k]);
          if (opts.events && jump > (opts.threshold ?? 1)) {
            opts.events.push({ t, bone: SMOOTH_BONES[k].replace('mixamorig', ''), jump, phase: (stepper as unknown as { phase: number }).phase });
          }
          if (jump > snap) { snap = jump; where = `${SMOOTH_BONES[k].replace('mixamorig', '')} at ${t.toFixed(3)} s`; }
        });
      }
      prevOmega = omega.map((w) => w.clone());
    }
    prevRot = rot;
  }
  const time = frames.length * dt;
  const speed = (walker.position.z - startZ) / time;
  return analyse(frames, height, speed, dt, { worst: snap, where });
}

function strides(frames: Frame[]): [number, number][] {
  const contacts: number[] = [];
  for (let i = 1; i < frames.length; i += 1) if (frames[i].stance.left && !frames[i - 1].stance.left) contacts.push(i);
  const out: [number, number][] = [];
  for (let k = 1; k < contacts.length; k += 1) out.push([contacts[k - 1], contacts[k]]);
  return out;
}

function average(frames: Frame[], cuts: [number, number][], get: (f: Frame) => number): number[] {
  const out = new Array(101).fill(0);
  for (const [a, b] of cuts) {
    for (let k = 0; k <= 100; k += 1) {
      const x = a + (b - a) * k / 100;
      const i = Math.floor(x);
      const w = x - i;
      const y0 = get(frames[i]);
      const y1 = get(frames[Math.min(frames.length - 1, i + 1)]);
      out[k] += (y0 + (y1 - y0) * w) / cuts.length;
    }
  }
  return out;
}

/** The share of a curve's swing in its first and second harmonics over the stride (once and twice per stride). */
function harmonics(y: number[]): [number, number] {
  const n = y.length - 1;
  const amp = (h: number) => {
    let c = 0;
    let s = 0;
    for (let k = 0; k < n; k += 1) { c += y[k] * Math.cos(2 * Math.PI * h * k / n); s += y[k] * Math.sin(2 * Math.PI * h * k / n); }
    return 2 * Math.hypot(c, s) / n;
  };
  return [amp(1), amp(2)];
}

const range = (y: number[]) => Math.max(...y) - Math.min(...y);
const argmax = (y: number[], from = 0, to = y.length - 1) => { let k = from; for (let i = from; i <= to; i += 1) if (y[i] > y[k]) k = i; return k; };
const argmin = (y: number[], from = 0, to = y.length - 1) => { let k = from; for (let i = from; i <= to; i += 1) if (y[i] < y[k]) k = i; return k; };

export function curvesOf(frames: Frame[]): StrideCurves {
  const cuts = strides(frames);
  const both = <T>(f: (side: Side) => T) => ({ left: f('left'), right: f('right') });
  return {
    knee: both((s) => average(frames, cuts, (f) => f.knee[s])),
    ankle: both((s) => average(frames, cuts, (f) => f.ankle[s])),
    thigh: both((s) => average(frames, cuts, (f) => f.thigh[s])),
    footPitch: both((s) => average(frames, cuts, (f) => f.footPitch[s])),
    footLow: both((s) => average(frames, cuts, (f) => f.footLow[s])),
    ankleLift: both((s) => average(frames, cuts, (f) => f.ankleLift[s])),
    pelvisTurn: average(frames, cuts, (f) => f.pelvisTurn),
    pelvisDrop: average(frames, cuts, (f) => f.pelvisDrop),
    shoulderTurn: average(frames, cuts, (f) => f.shoulderTurn),
    trunkLean: average(frames, cuts, (f) => f.trunkLean),
    headY: average(frames, cuts, (f) => f.head.y),
    headX: average(frames, cuts, (f) => f.head.x),
    headYaw: average(frames, cuts, (f) => f.headYaw),
    headPitch: average(frames, cuts, (f) => f.headPitch),
    headRoll: average(frames, cuts, (f) => f.headRoll),
    freeArm: average(frames, cuts, (f) => f.freeArm),
    freeElbow: average(frames, cuts, (f) => f.freeElbow),
    hipY: average(frames, cuts, (f) => f.hips.y),
  };
}

/** The jerk (third difference) of a path sampled every `dt`, m/s^3, each sample. */
function jerks(path: Vector3[], dt: number): number[] {
  const out: number[] = [];
  const j = new Vector3();
  for (let i = 3; i < path.length; i += 1) {
    j.copy(path[i]).addScaledVector(path[i - 1], -3).addScaledVector(path[i - 2], 3).sub(path[i - 3]);
    out.push(j.length() / dt ** 3);
  }
  return out;
}

/** RMS, peak, 99th percentile and the peak's sample index of a path's jerk. */
export function jerkStats(path: Vector3[], dt: number): { rms: number; peak: number; p99: number; peakIndex: number } {
  const all = jerks(path, dt);
  let peak = 0;
  let peakIndex = 0;
  all.forEach((x, i) => { if (x > peak) { peak = x; peakIndex = i + 3; } });
  const sorted = [...all].sort((a, b) => a - b);
  return {
    rms: Math.sqrt(all.reduce((sum, x) => sum + x * x, 0) / Math.max(1, all.length)),
    peak, p99: sorted[Math.floor(0.99 * (sorted.length - 1))] ?? 0, peakIndex,
  };
}

export function analyse(frames: Frame[], height: number, speed: number, dt: number, snap: { worst: number; where: string }): GaitReport {
  const cuts = strides(frames);
  const c = curvesOf(frames);
  const strideTime = cuts.reduce((s, [a, b]) => s + (b - a), 0) / cuts.length * dt;
  const cadence = 120 / strideTime;
  // Toe-off of the left foot, as a share of its stride.
  const offs: number[] = [];
  for (const [a, b] of cuts) for (let i = a + 1; i < b; i += 1) if (!frames[i].stance.left && frames[i - 1].stance.left) offs.push((i - a) / (b - a));
  const toeOff = offs.reduce((s, x) => s + x, 0) / Math.max(1, offs.length);
  let both = 0;
  for (const f of frames) if (f.stance.left && f.stance.right) both += 1;
  const to = Math.round(toeOff * 100);
  const knee = c.knee.left;
  const ankle = c.ankle.left;
  const peakAt = argmax(knee, 55, 99);
  const loadAt = argmax(knee, 0, 30);
  const plantarAt = argmin(ankle, 45, 85);
  const pitch = c.footPitch.left;
  let flatAt = 0;
  for (let k = 0; k < 40; k += 1) if (Math.abs(pitch[k]) < 2) { flatAt = k; break; }
  let heelOffAt = to;
  for (let k = 20; k < to; k += 1) if (pitch[k] < -3) { heelOffAt = k; break; }
  const [bob1, bob2] = harmonics(c.headY);
  const [sway1, sway2] = harmonics(c.headX);
  const [pt1] = harmonics(c.pelvisTurn);
  void pt1;
  // Shoulders against the pelvis: the correlation of their turns about their means (-1 fully opposite).
  const mean = (y: number[]) => y.reduce((s, x) => s + x, 0) / y.length;
  const mp = mean(c.pelvisTurn);
  const ms = mean(c.shoulderTurn);
  let sxy = 0;
  let sxx = 0;
  let syy = 0;
  for (let k = 0; k < 100; k += 1) { const x = c.pelvisTurn[k] - mp; const y = c.shoulderTurn[k] - ms; sxy += x * y; sxx += x * x; syy += y * y; }
  const against = sxy / Math.sqrt(Math.max(1e-12, sxx * syy));
  // The pelvis drops on the swing side: while the left foot swings (toe-off to 100 %), the left hip is low.
  const dropSwing = mean(c.pelvisDrop.slice(to, 100)) - mean(c.pelvisDrop.slice(0, to));
  const armFwd = argmax(c.freeArm);
  const armBack = argmin(c.freeArm);
  const headPath = frames.map((f) => f.head);
  const hipPath = frames.map((f) => f.hips);
  const swingMid = Math.round(toeOff * 100 + (100 - toeOff * 100) * 0.6);
  return {
    height, speed, cadence, stepOverH: speed / (cadence / 60) / height,
    doubleSupport: both / frames.length,
    toeOff,
    knee: { contact: knee[0], load: knee[loadAt], loadAt, midStance: Math.min(...knee.slice(25, 50)), toeOff: knee[to], peak: knee[peakAt], peakAt },
    ankle: { contact: ankle[0], dorsiPeak: Math.max(...ankle.slice(10, to)), toeOff: ankle[to], plantarPeak: ankle[plantarAt], plantarAt },
    roll: { contactPitch: pitch[0], flatAt, flatAfter: flatAt / 100 * strideTime, heelOffAt },
    clearance: Math.min(...c.footLow.left.slice(swingMid - 8, Math.min(99, swingMid + 8))) * 100,
    ankleLiftPeak: (Math.max(...c.ankleLift.left) - Math.min(...c.ankleLift.left)) * 100,
    thigh: { contact: c.thigh.left[0], extension: Math.min(...c.thigh.left), flexionPeak: Math.max(...c.thigh.left) },
    pelvis: { turn: range(c.pelvisTurn), drop: range(c.pelvisDrop), dropOnSwingSide: dropSwing < 0, leftForwardAt: argmax(c.pelvisTurn) },
    trunkLean: mean(c.trunkLean),
    shoulders: { turn: range(c.shoulderTurn), against },
    head: {
      bob: range(c.headY) / height * 100, bobPerStride: bob2 >= bob1 ? 2 : 1,
      sway: range(c.headX) / height * 100, swayPerStride: sway1 >= sway2 ? 1 : 2,
      yaw: range(c.headYaw), pitch: range(c.headPitch), roll: range(c.headRoll), highAt: argmax(c.headY, 0, 49), leftAt: argmax(c.headX),
    },
    arm: {
      range: range(c.freeArm), forward: c.freeArm[armFwd], back: c.freeArm[armBack], forwardAt: armFwd,
      elbowForward: c.freeElbow[armFwd], elbowBack: c.freeElbow[armBack],
    },
    snap,
    jerk: (() => {
      const h = jerkStats(headPath, dt);
      const p = jerkStats(hipPath, dt);
      return { head: h.rms, hips: p.rms, headPeak: h.peak, headP99: h.p99, hipsPeak: p.peak, hipsP99: p.p99, peakAt: frames[p.peakIndex]?.t ?? 0 };
    })(),
  };
}

/** A start from standing and a stop: steps and seconds. */
export function measureStartStop(walker: BeachWalker, pace: number, dt = 1 / 240): {
  startSteps: number; startTime: number; stopSteps: number; stopTime: number; firstStep: number; steadyStep: number;
} {
  const terrain = { heightAt: () => 0, canWalk: () => true };
  standAt(walker);
  const input = new Vector3(0, 0, pace);
  const prints: { t: number; z: number }[] = [];
  let t = 0;
  for (let i = 0; i < 6 / dt; i += 1) {
    t += dt;
    for (const c of walker.update(dt, input, terrain)) prints.push({ t, z: c.z });
  }
  const gaps = prints.slice(1).map((p, i) => p.z - prints[i].z);
  const steady = gaps.slice(-4).reduce((s, x) => s + x, 0) / 4;
  // Steps until a step reaches 90 % of the steady step (the first print is the first step's landing).
  let startSteps = gaps.findIndex((g) => g > 0.9 * steady) + 1;
  if (startSteps <= 0) startSteps = gaps.length;
  const startTime = prints[startSteps]?.t ?? NaN;
  // Stop: release, count landings and the time until the walker stands still.
  const zero = new Vector3();
  let stopSteps = 0;
  let stopTime = NaN;
  const stepper = walker.runner as unknown as { idle: boolean };
  for (let i = 0; i < 4 / dt; i += 1) {
    stopSteps += walker.update(dt, zero, terrain).length;
    if (stepper.idle && Number.isNaN(stopTime)) { stopTime = (i + 1) * dt; break; }
  }
  return { startSteps, startTime, stopSteps, stopTime, firstStep: gaps[0] ?? NaN, steadyStep: steady };
}

/**
 * The largest frame-to-frame change of any checked joint's angular speed (rad/s) over a drive, at `dt` steps, and the
 * RMS jerk of the head's and hips' paths. `input(t)` is the stick in the world.
 */
export function measureSmoothness(walker: BeachWalker, root: Object3D, input: (t: number) => Vector3, seconds: number, dt = 1 / 240, from = 0): {
  worst: number; where: string; jerkHead: number; jerkHips: number; headPeak: number; headP99: number; hipsPeak: number; hipsP99: number;
} {
  const terrain = { heightAt: () => 0, canWalk: () => true };
  standAt(walker);
  const bone = bonesOf(root);
  const sampler = new GaitSampler(root, footOf(walker));
  let prevRot: Quaternion[] | undefined;
  let prevOmega: Vector3[] | undefined;
  const omega = SMOOTH_BONES.map(() => new Vector3());
  let worst = 0;
  let where = '';
  const head: Vector3[] = [];
  const hips: Vector3[] = [];
  for (let i = 0; i < seconds / dt; i += 1) {
    const t = (i + 1) * dt;
    walker.update(dt, input(t), terrain);
    walker.group.updateMatrixWorld(true);
    if (t < from) continue;
    head.push(bone(BONES.head).getWorldPosition(new Vector3()));
    hips.push(bone(BONES.hips).getWorldPosition(new Vector3()));
    const rot = sampler.rotations();
    if (prevRot) {
      rot.forEach((q, k) => angularVelocity(prevRot![k], q, dt, omega[k]));
      if (prevOmega) omega.forEach((w, k) => { const j = w.distanceTo(prevOmega![k]); if (j > worst) { worst = j; where = `${SMOOTH_BONES[k].replace('mixamorig', '')} at ${t.toFixed(3)} s`; } });
      prevOmega = omega.map((w) => w.clone());
    }
    prevRot = rot;
  }
  const h = jerkStats(head, dt);
  const p = jerkStats(hips, dt);
  return { worst, where, jerkHead: h.rms, jerkHips: p.rms, headPeak: h.peak, headP99: h.p99, hipsPeak: p.peak, hipsP99: p.p99 };
}
