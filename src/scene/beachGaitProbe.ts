import { Vector3, type Bone, type Object3D } from 'three';
import type { BeachWalker, BeachWalkerTerrain } from './BeachWalker';
import { BONES } from './rig/humanoidBones';

/**
 * Beach run round 2: the walker's gait measured the way gait labs report a person's (no GPU). Used by the run
 * switch's tests and by the phase 1 measurements in the walk record. The walker walks straight along +Z on flat
 * sand at a fixed stick, and the steady window's numbers are returned.
 */
export interface GaitNumbers {
  /** m/s over the steady window. */
  speed: number;
  /** Steps a second (both feet). */
  cadence: number;
  /** One step, m. */
  stepLength: number;
  /** Hips' and head's up-down travel over a stride, peak to peak, m. */
  hipBounce: number;
  headBounce: number;
  /** Trunk (hips to the neck's base) forward of vertical, mean and peak to peak, deg. */
  trunkLean: number;
  trunkLeanRange: number;
  /** The free (left) hand's fore-aft travel relative to the hips, m, and its elbow's bend (0 = straight), deg. */
  freeHandSwing: number;
  freeElbow: number;
  /** Foot pitch at each landing, toe above heel positive (heel strike), deg (mean). */
  strikePitch: number;
  /** Share of time with no foot touching the sand (a flight). */
  flightShare: number;
  /** Share of time with both feet on the sand. */
  doubleSupport: number;
  /** Head's fore-aft pitch range, deg (head steadiness). */
  headPitchRange: number;
  /**
   * Round 3: one step as the footprints space it (the mean gap between successive prints along +Z), m, and the
   * cadence that gives at the measured speed (steps/s). Not quantized by the window's whole number of steps.
   */
  printStep: number;
  printCadence: number;
}

const DEG = 180 / Math.PI;

export function bonesOf(root: Object3D): (name: string) => Bone {
  const map = new Map<string, Bone>();
  root.traverse((o) => { if ((o as Bone).isBone) map.set(o.name, o as Bone); });
  return (name: string) => map.get(name)!;
}

type Feet = Record<'left' | 'right', { lift: number }>;

/** Walk `seconds` at `stick` straight ahead (+Z), measure from `from` s. `extra` adds keys per frame (run key). */
export function measureGait(walker: BeachWalker, root: Object3D, stick: number, opts: {
  seconds?: number; from?: number; dt?: number; terrain?: BeachWalkerTerrain;
  input?: (t: number) => Vector3; grounded?: (side: 'left' | 'right') => boolean;
} = {}): GaitNumbers {
  const { seconds = 8, from = 3, dt = 1 / 60 } = opts;
  const terrain = opts.terrain ?? { heightAt: () => 0, canWalk: () => true };
  const bone = bonesOf(root);
  const input = new Vector3(0, 0, stick);
  walker.reset(new Vector3(0, 0, 0));
  walker.heading = 0;
  const p = new Vector3();
  const q = new Vector3();
  const hips: number[] = [];
  const heads: number[] = [];
  const leans: number[] = [];
  const hands: number[] = [];
  const elbows: number[] = [];
  const headPitch: number[] = [];
  const strikes: number[] = [];
  const prints: number[] = [];
  let steps = 0;
  let flight = 0;
  let both = 0;
  let frames = 0;
  let startZ = 0;
  const feet = (walker as unknown as { feet: Feet }).feet;
  const grounded = opts.grounded ?? ((side: 'left' | 'right') => (walker as unknown as { feet: Feet }).feet[side].lift < 0.004);
  for (let i = 0, n = Math.round(seconds / dt); i < n; i += 1) {
    const t = i * dt;
    const landed = walker.update(dt, opts.input?.(t) ?? input, terrain);
    if (t < from) { startZ = walker.position.z; continue; }
    void feet;
    walker.group.updateMatrixWorld(true);
    frames += 1;
    steps += landed.length;
    const hipY = bone(BONES.hips).getWorldPosition(p).y;
    const hipZ = p.z;
    hips.push(hipY);
    heads.push(bone(BONES.head).getWorldPosition(q).y);
    const chest = bone(BONES.neck).getWorldPosition(q);
    leans.push(Math.atan2(chest.z - hipZ, chest.y - hipY) * DEG);
    const hand = bone(BONES.hand.left).getWorldPosition(new Vector3());
    hands.push(hand.z - hipZ);
    const shoulder = bone(BONES.arm.left).getWorldPosition(new Vector3());
    const elbow = bone(BONES.foreArm.left).getWorldPosition(new Vector3());
    const a = shoulder.sub(elbow).normalize();
    const b = hand.sub(elbow).normalize();
    elbows.push(180 - Math.acos(Math.max(-1, Math.min(1, a.dot(b)))) * DEG);
    const neck = bone(BONES.neck).getWorldPosition(new Vector3());
    const head = bone(BONES.head).getWorldPosition(new Vector3());
    headPitch.push(Math.atan2(head.z - neck.z, head.y - neck.y) * DEG);
    for (const contact of landed) {
      prints.push(contact.z);
      const side = contact.side;
      const ankle = bone(BONES.foot[side]).getWorldPosition(new Vector3());
      const toe = bone(BONES.toe[side]).getWorldPosition(new Vector3());
      strikes.push(Math.atan2(toe.y - ankle.y, Math.hypot(toe.x - ankle.x, toe.z - ankle.z)) * DEG);
    }
    const l = grounded('left');
    const r = grounded('right');
    if (!l && !r) flight += 1;
    if (l && r) both += 1;
  }
  const time = frames * dt;
  const range = (v: number[]) => Math.max(...v) - Math.min(...v);
  const mean = (v: number[]) => v.reduce((s, x) => s + x, 0) / Math.max(1, v.length);
  const speed = (walker.position.z - startZ) / time;
  const cadence = steps / time;
  return {
    speed, cadence, stepLength: cadence > 0 ? speed / cadence : 0,
    hipBounce: range(hips), headBounce: range(heads),
    trunkLean: mean(leans), trunkLeanRange: range(leans),
    freeHandSwing: range(hands), freeElbow: mean(elbows),
    strikePitch: mean(strikes), flightShare: flight / frames, doubleSupport: both / frames,
    headPitchRange: range(headPitch),
    printStep: prints.length > 1 ? (prints[prints.length - 1] - prints[0]) / (prints.length - 1) : 0,
    printCadence: prints.length > 1 ? speed / ((prints[prints.length - 1] - prints[0]) / (prints.length - 1)) : 0,
  };
}

/** Seconds from standing at `stick` until the root reaches 90 % of the steady speed; and from release until still. */
export function measureStartStop(walker: BeachWalker, stick: number, steady: number, dt = 1 / 60): { start: number; stop: number; stopDistance: number; stopSteps: number } {
  const terrain = { heightAt: () => 0, canWalk: () => true };
  walker.reset(new Vector3(0, 0, 0));
  walker.heading = 0;
  const input = new Vector3(0, 0, stick);
  let start = NaN;
  let lastZ = 0;
  for (let i = 0; i < 6 / dt; i += 1) {
    walker.update(dt, input, terrain);
    const v = (walker.position.z - lastZ) / dt;
    lastZ = walker.position.z;
    if (Number.isNaN(start) && i > 2) {
      // a short average, so a single step's surge does not count
      if (v > 0.9 * steady) start = (i + 1) * dt;
    }
  }
  const zero = new Vector3();
  const z0 = walker.position.z;
  let stop = NaN;
  let still = 0;
  let stopSteps = 0;
  const pose = () => JSON.stringify((walker as unknown as { feet: unknown }).feet);
  let before = pose();
  for (let i = 0; i < 4 / dt; i += 1) {
    stopSteps += walker.update(dt, zero, terrain).length;
    const now = pose();
    if (now === before && Math.abs(walker.position.z - lastZ) < 1e-6) {
      still += 1;
      if (still === 6 && Number.isNaN(stop)) stop = (i - 5) * dt;
    } else still = 0;
    before = now;
    lastZ = walker.position.z;
  }
  return { start, stop, stopDistance: walker.position.z - z0, stopSteps };
}
