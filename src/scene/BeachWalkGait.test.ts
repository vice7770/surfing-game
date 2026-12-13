import { readFileSync } from 'node:fs';
import { Group, Vector3, type Object3D } from 'three';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { DEFAULT_SURFER, SURFER_BODIES, SURFER_HEIGHTS, type SurferBody } from '../game/SurferChoice';
import { BeachWalker } from './BeachWalker';
import { footOf, measureStartStop, measureWalk, standAt, type GaitReport } from './beachGaitLab';
import { BONES } from './rig/humanoidBones';
import { SkinnedSurfer } from './character/SkinnedSurfer';
import { readGlbSkeleton } from './rig/glbSkeleton';

/**
 * Walk round 4 (`?walkGait=ref`): the walk measured as a gait lab would, against the smooth-walk reference. Set
 * PRINT_WALK_GAIT=1 to log the tables the walk record quotes.
 */
const print = (...args: unknown[]) => { if (process.env.PRINT_WALK_GAIT) console.log(...args); };
const BODIES = SURFER_BODIES.map(({ id }) => id);
afterEach(() => vi.restoreAllMocks());

async function walkerFor(id: SurferBody, gait: 'today' | 'ref' | 'smooth' = 'today') {
  const { root } = readGlbSkeleton(Uint8Array.from(readFileSync(`public/assets/surfers/${id}.glb`)).buffer);
  vi.spyOn(SkinnedSurfer, 'load').mockResolvedValue({ group: new Group().add(root), setOutfit() {} } as unknown as SkinnedSurfer);
  const walker = new (BeachWalker as unknown as new (mode: string, gait?: string) => BeachWalker)('run', gait);
  await walker.setSurfer({ ...DEFAULT_SURFER, body: id });
  vi.restoreAllMocks();
  return { walker, root };
}

const f = (x: number, d = 0) => x.toFixed(d);
export function row(r: GaitReport): string {
  return [
    `${f(r.speed, 2)} m/s, ${f(r.cadence)} steps/min, step ${f(r.stepOverH, 2)} H, both feet ${f(r.doubleSupport * 100)} %, toe-off ${f(r.toeOff * 100)} %`,
    `knee contact ${f(r.knee.contact)}, load ${f(r.knee.load)} at ${r.knee.loadAt} %, mid-stance ${f(r.knee.midStance)}, toe-off ${f(r.knee.toeOff)}, swing peak ${f(r.knee.peak)} at ${r.knee.peakAt} %`,
    `ankle contact ${f(r.ankle.contact)}, dorsi peak ${f(r.ankle.dorsiPeak)}, at toe-off ${f(r.ankle.toeOff)}, plantar peak ${f(r.ankle.plantarPeak)} at ${r.ankle.plantarAt} %`,
    `foot at contact ${f(r.roll.contactPitch)} toes up, flat at ${r.roll.flatAt} % (${f(r.roll.flatAfter, 2)} s), heel off at ${r.roll.heelOffAt} %; clearance ${f(r.clearance, 1)} cm, ankle lift ${f(r.ankleLiftPeak, 1)} cm`,
    `thigh contact ${f(r.thigh.contact)}, extension ${f(r.thigh.extension)}, flexion peak ${f(r.thigh.flexionPeak)}`,
    `pelvis turn ${f(r.pelvis.turn, 1)} p-p, left hip forward at ${r.pelvis.leftForwardAt} %, drop ${f(r.pelvis.drop, 1)} p-p (${r.pelvis.dropOnSwingSide ? 'swing side' : 'STANCE side'}); trunk ${f(r.trunkLean, 1)}; shoulders ${f(r.shoulders.turn, 1)} p-p, against pelvis r=${f(r.shoulders.against, 2)}`,
    `head bob ${f(r.head.bob, 2)} % H (${r.head.bobPerStride}x/stride, high at ${r.head.highAt} %), sway ${f(r.head.sway, 2)} % H (${r.head.swayPerStride}x, most left at ${r.head.leftAt} %), yaw ${f(r.head.yaw, 1)}, pitch ${f(r.head.pitch, 1)}, roll ${f(r.head.roll, 1)} p-p`,
    `free arm ${f(r.arm.range)} p-p (${f(r.arm.forward)} fwd at ${r.arm.forwardAt} %, ${f(r.arm.back)} back), elbow ${f(r.arm.elbowForward)} fwd / ${f(r.arm.elbowBack)} back`,
    `snap ${f(r.snap.worst, 2)} rad/s (${r.snap.where}); jerk head rms ${f(r.jerk.head)} p99 ${f(r.jerk.headP99)} peak ${f(r.jerk.headPeak)}, hips rms ${f(r.jerk.hips)} p99 ${f(r.jerk.hipsP99)} peak ${f(r.jerk.hipsPeak)} m/s^3 (hips peak at ${f(r.jerk.peakAt, 3)} s)`,
  ].join('\n    ');
}

describe('phase 1: the walk measured', () => {
  it.each(BODIES)('%s', async (id) => {
    const gait = process.env.WALK_GAIT === 'ref' || process.env.WALK_GAIT === 'smooth' ? process.env.WALK_GAIT : 'today';
    for (const [name, pace] of [['slow walk', 0.3], ['walk (keys, 1.35 m/s)', 0.45]] as const) {
      const { walker, root } = await walkerFor(id, gait);
      const r = measureWalk(walker, root, pace, SURFER_HEIGHTS[id]);
      const s = measureStartStop(walker, pace);
      print(`${id} ${name}:\n    ${row(r)}\n    start ${s.startSteps} steps ${f(s.startTime, 2)} s (first ${f(s.firstStep, 2)} m of ${f(s.steadyStep, 2)}), stop ${s.stopSteps} steps ${f(s.stopTime, 2)} s`);
      expect(r.speed).toBeGreaterThan(0.5);
    }
  }, 120000);
});

describe('phase 1: starts, stops and the walk-to-jog change', () => {
  it.each(BODIES)('%s', async (id) => {
    const gait = process.env.WALK_GAIT === 'ref' || process.env.WALK_GAIT === 'smooth' ? process.env.WALK_GAIT : 'today';
    const { Vector3 } = await import('three');
    const drives: [string, (t: number) => InstanceType<typeof Vector3>, number][] = [
      ['start, 4 s walk, stop', (t) => new Vector3(0, 0, t < 4 ? 0.45 : 0), 6],
      ['walk to jog and back', (t) => new Vector3(0, 0, t < 2 ? 0.45 : t < 5 ? 0.45 + (0.78 - 0.45) * Math.min(1, (t - 2) / 2) : 0.45), 9],
      ['steady jog', () => new Vector3(0, 0, 0.78), 6],
    ];
    for (const [name, input, seconds] of drives) {
      const { walker, root } = await walkerFor(id, gait);
      const s = (await import('./beachGaitLab')).measureSmoothness(walker, root, input, seconds, 1 / 240, name === 'steady jog' ? 3 : 0);
      print(`${id} ${name}: snap ${f(s.worst, 2)} rad/s (${s.where}); jerk head rms ${f(s.jerkHead)} p99 ${f(s.headP99)} peak ${f(s.headPeak)}, hips rms ${f(s.jerkHips)} p99 ${f(s.hipsP99)} peak ${f(s.hipsPeak)} m/s^3`);
      expect(s.worst).toBeGreaterThanOrEqual(0);
    }
  }, 120000);
});

describe('walk round 4: `?walkGait=ref` at the walk', () => {
  // Regression guards on the rebuilt walk at the keys' pace (1.35 m/s), on every body. The bands are the reference's
  // (docs/research/new-rider/beach/walk-ref) as the walk record's round-4 table states them; the snap and jerk lines
  // are this round's measured worst with a margin (the brief's 1 rad/s line is not met: see the record).
  it.each(BODIES)('%s', async (id) => {
    const { walker, root } = await walkerFor(id, 'ref');
    const r = measureWalk(walker, root, 0.45, SURFER_HEIGHTS[id]);
    expect(r.cadence).toBeGreaterThan(110);
    expect(r.cadence).toBeLessThan(126);
    expect(r.stepOverH).toBeGreaterThan(0.36);
    expect(r.stepOverH).toBeLessThan(0.45);
    expect(r.toeOff).toBeGreaterThan(0.59);
    expect(r.toeOff).toBeLessThan(0.66);
    expect(r.knee.contact).toBeLessThan(11);
    expect(r.knee.load).toBeGreaterThan(10);
    expect(r.knee.load).toBeLessThan(20);
    expect(r.knee.midStance).toBeLessThan(8);
    expect(r.knee.toeOff).toBeGreaterThan(28);
    expect(r.knee.peak).toBeLessThan(64);
    expect(r.roll.heelOffAt).toBeGreaterThanOrEqual(44);
    expect(r.roll.heelOffAt).toBeLessThanOrEqual(51);
    expect(r.pelvis.dropOnSwingSide).toBe(true);
    expect(r.pelvis.drop).toBeGreaterThan(5);
    expect(r.shoulders.against).toBeLessThan(-0.9);
    expect(r.head.bobPerStride).toBe(2);
    expect(r.head.bob).toBeGreaterThan(2.8);
    expect(r.head.bob).toBeLessThan(5);
    expect(r.head.swayPerStride).toBe(1);
    expect(Math.abs(r.head.yaw) + Math.abs(r.head.pitch) + Math.abs(r.head.roll)).toBeLessThan(0.5);
    expect(r.arm.forwardAt).toBeGreaterThanOrEqual(45);
    expect(r.arm.forwardAt).toBeLessThanOrEqual(55);
    expect(r.snap.worst).toBeLessThan(2.5);
    expect(r.jerk.hipsP99).toBeLessThan(10000);
  }, 120000);
});

describe('walk round 4: surfer1 across a left toe-off (the trace the record quotes)', () => {
  it.each(['today', 'ref', 'smooth'] as const)('%s', async (gait) => {
    const { walker, root } = await walkerFor('surfer1', gait);
    const terrain = { heightAt: () => 0, canWalk: () => true };
    standAt(walker);
    const bones = new Map<string, Object3D>();
    root.traverse((o) => bones.set(o.name, o));
    const stepper = walker.runner as unknown as { phase: number; feet: Record<'left' | 'right', { x: number; z: number; lift: number }>; state: Record<'left' | 'right', { stance: boolean }> };
    const rig = (walker as unknown as { runRig: { legs: Record<'left' | 'right', { restEnd: Vector3 }> } }).runRig;
    void footOf;
    const dt = 1 / 240;
    let wasStance = true;
    let printed = 0;
    let toeOffAt = -1;
    const rows: string[] = [];
    const history: string[] = [];
    for (let i = 0; i < 8 / dt && printed < 16; i += 1) {
      walker.update(dt, new Vector3(0, 0, 0.45), terrain);
      walker.group.updateMatrixWorld(true);
      const t = (i + 1) * dt;
      const hip = bones.get(BONES.upLeg.left)!.getWorldPosition(new Vector3());
      const knee = bones.get(BONES.leg.left)!.getWorldPosition(new Vector3());
      const ankle = bones.get(BONES.foot.left)!.getWorldPosition(new Vector3());
      const angle = new Vector3().subVectors(knee, hip).normalize().angleTo(new Vector3().subVectors(ankle, knee).normalize()) * 180 / Math.PI;
      const foot = stepper.feet.left;
      const target = new Vector3(foot.x, rig.legs.left.restEnd.y + foot.lift, foot.z);
      const line = `${t.toFixed(4)}  ${stepper.phase.toFixed(3)}  ${stepper.state.left.stance ? 'stance' : 'swing '}  knee ${angle.toFixed(1).padStart(5)}  hips ${bones.get(BONES.hips)!.getWorldPosition(new Vector3()).y.toFixed(4)}  ankle error ${(target.distanceTo(ankle) * 1000).toFixed(1).padStart(5)} mm`;
      if (t > 3 && toeOffAt < 0 && wasStance && !stepper.state.left.stance) { toeOffAt = t; rows.push(...history.slice(-8)); }
      history.push(line);
      if (toeOffAt > 0) { rows.push(line); printed += 1; }
      wasStance = stepper.state.left.stance;
    }
    print(`surfer1 ${gait} across a left toe-off (every 1/240 s frame):\n    ${rows.join('\n    ')}`);
    expect(toeOffAt).toBeGreaterThan(0);
  }, 60000);
});

describe('walks rounds 5-7: `?walkGait=smooth` at the walk and the slow walk', () => {
  // The round-4 bands still hold, and the smooth walk's own lines as this round measured them (with a margin): the
  // worst joint snap and the hips' jerk well under the round-4 walk's (1.2-1.7 rad/s and 5100-6600 m/s^3 at the walk),
  // and the women's head bob inside the footage's 3-4 % of height.
  it.each(BODIES)('%s', async (id) => {
    const { walker, root } = await walkerFor(id, 'smooth');
    const r = measureWalk(walker, root, 0.45, SURFER_HEIGHTS[id]);
    expect(r.cadence).toBeGreaterThan(110);
    expect(r.cadence).toBeLessThan(126);
    expect(r.stepOverH).toBeGreaterThan(0.36);
    expect(r.stepOverH).toBeLessThan(0.45);
    expect(r.toeOff).toBeGreaterThan(0.59);
    expect(r.toeOff).toBeLessThan(0.66);
    expect(r.knee.contact).toBeLessThan(11);
    expect(r.knee.load).toBeGreaterThan(10);
    expect(r.knee.load).toBeLessThan(20);
    expect(r.knee.midStance).toBeLessThan(8);
    expect(r.knee.toeOff).toBeGreaterThan(28);
    expect(r.knee.peak).toBeLessThan(64);
    expect(r.roll.heelOffAt).toBeGreaterThanOrEqual(44);
    expect(r.roll.heelOffAt).toBeLessThanOrEqual(51);
    expect(r.pelvis.dropOnSwingSide).toBe(true);
    expect(r.pelvis.drop).toBeGreaterThan(5);
    expect(r.shoulders.against).toBeLessThan(-0.9);
    expect(r.head.bobPerStride).toBe(2);
    expect(r.head.bob).toBeGreaterThan(id === 'surfer1' || id === 'surfer2' ? 3 : 2.8);
    expect(r.head.bob).toBeLessThan(id === 'surfer1' || id === 'surfer2' ? 4 : 5);
    expect(r.head.swayPerStride).toBe(1);
    expect(Math.abs(r.head.yaw) + Math.abs(r.head.pitch) + Math.abs(r.head.roll)).toBeLessThan(0.5);
    expect(r.arm.forwardAt).toBeGreaterThanOrEqual(45);
    expect(r.arm.forwardAt).toBeLessThanOrEqual(55);
    // Walk round 7: the brief's lines at the walk, now met on every body (snap 1.0, hips and head jerk p99 300 m/s^3,
    // the ankle at contact within 5 deg; measured 0.87-0.96, 275-300 and -1.3 to -4.5; round 6: 1.06, 310, 6.5).
    expect(r.snap.worst).toBeLessThan(1);
    expect(r.jerk.hipsP99).toBeLessThan(300);
    expect(r.jerk.headP99).toBeLessThan(300);
    expect(Math.abs(r.ankle.contact)).toBeLessThan(5);
    const slow = measureWalk(walker, root, 0.3, SURFER_HEIGHTS[id]);
    expect(slow.snap.worst).toBeLessThan(1);
    expect(slow.jerk.hipsP99).toBeLessThan(240);
  }, 120000);
});

describe('walk round 7b: a reused `?walkGait=smooth` walker starts as a new one does', () => {
  // The game keeps one walker and resets it at each beach arrival. Reset after walking, jogging, a slow walk or a stop,
  // `smooth` starts exactly as a new walker (round 7: 13-66 rad/s per frame in the first frames after walking or
  // jogging, from the run pose and the hips' plan kept from the walk before).
  it.each(BODIES)('%s', async (id) => {
    const lab = await import('./beachGaitLab');
    const ss = (t: number) => new Vector3(0, 0, t < 4 ? 0.45 : 0);
    let w = await walkerFor(id, 'smooth');
    const freshStart = lab.measureSmoothness(w.walker, w.root, ss, 1.5).worst;
    w = await walkerFor(id, 'smooth');
    const freshWhole = lab.measureSmoothness(w.walker, w.root, ss, 6).worst;
    const before: [string, (t: number) => Vector3, number][] = [
      ['walking', () => new Vector3(0, 0, 0.45), 3.3],
      ['jogging', () => new Vector3(0, 0, 0.78), 3.3],
      ['a slow walk', () => new Vector3(0, 0, 0.3), 2.1],
      ['a stop', ss, 6],
    ];
    for (const [, drive, seconds] of before) {
      w = await walkerFor(id, 'smooth');
      lab.measureSmoothness(w.walker, w.root, drive, seconds);
      const start = lab.measureSmoothness(w.walker, w.root, ss, 1.5).worst;
      expect(start).toBeLessThan(2.5);
      expect(start).toBeCloseTo(freshStart, 9);
      w = await walkerFor(id, 'smooth');
      lab.measureSmoothness(w.walker, w.root, drive, seconds);
      const whole = lab.measureSmoothness(w.walker, w.root, ss, 6).worst;
      expect(whole).toBeLessThan(4);
      expect(whole).toBeCloseTo(freshWhole, 9);
    }
  }, 120000);
});

describe('walk round 7: `?walkGait=smooth` starting, stopping and between the walk and the jog', () => {
  // The brief's lines, on every body: the start under the 2.5 aim (`ref` 7.9-12.6 rad/s per frame; measured 1.7-2.1),
  // the stop at or under `ref`'s (5.0-7.4; measured 1.8-3.3) and within 2 steps, and the walk-to-jog change no worse
  // than `ref`'s (20.0-31.4; measured 12.1-14.7), with margins for the frame alignment.
  it.each(BODIES)('%s', async (id) => {
    const lab = await import('./beachGaitLab');
    // (A fresh walker for each drive, as phase 1 measures them.)
    const fresh = () => walkerFor(id, 'smooth');
    let w = await fresh();
    expect(lab.measureSmoothness(w.walker, w.root, (t) => new Vector3(0, 0, t < 4 ? 0.45 : 0), 1.5).worst).toBeLessThan(2.5);
    w = await fresh();
    expect(lab.measureSmoothness(w.walker, w.root, (t) => new Vector3(0, 0, t < 4 ? 0.45 : 0), 6).worst).toBeLessThan(4);
    w = await fresh();
    const jog = (t: number) => new Vector3(0, 0, t < 2 ? 0.45 : t < 5 ? 0.45 + (0.78 - 0.45) * Math.min(1, (t - 2) / 2) : 0.45);
    expect(lab.measureSmoothness(w.walker, w.root, jog, 9).worst).toBeLessThan(19);
    w = await fresh();
    expect(measureStartStop(w.walker, 0.45).stopSteps).toBeLessThanOrEqual(2);
  }, 120000);
});
