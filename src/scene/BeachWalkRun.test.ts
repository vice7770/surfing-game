import { readFileSync } from 'node:fs';
import { Group, Quaternion, Vector3, type Object3D } from 'three';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Controls } from '../game/Controls';
import { DEFAULT_BINDINGS, type PadState } from '../game/Bindings';
import { DEFAULT_SURFER, SURFER_BODIES, type SurferBody } from '../game/SurferChoice';
import { BeachWalker } from './BeachWalker';
import { barLayout } from './CanyonBar';
import { beachWalkMode } from './beachWalkSwitch';
import { paceToSpeed, runGait, createRunGait, TOP_SPEED, WALK_PACE } from './beachRunGait';
import { bonesOf, measureGait, measureStartStop } from './beachGaitProbe';
import { SkinnedSurfer } from './character/SkinnedSurfer';
import { BONES } from './rig/humanoidBones';
import { readGlbSkeleton } from './rig/glbSkeleton';

/**
 * Beach run round 2 (`?beachWalk=run`): the walk-to-run gait's evidence, as numbers (no GPU). Set PRINT_BEACH_RUN=1
 * to log the tables the walk record quotes.
 */
const print = (...args: unknown[]) => { if (process.env.PRINT_BEACH_RUN) console.log(...args); };
const DEG = 180 / Math.PI;
const BODIES = SURFER_BODIES.map(({ id }) => id);
afterEach(() => vi.restoreAllMocks());

async function runner(id: SurferBody = 'surfer1') {
  const { root } = readGlbSkeleton(Uint8Array.from(readFileSync(`public/assets/surfers/${id}.glb`)).buffer);
  const group = new Group().add(root);
  vi.spyOn(SkinnedSurfer, 'load').mockResolvedValue({ group, setOutfit() {} } as unknown as SkinnedSurfer);
  // WALK_GAIT=ref or smooth measures that walk (?walkGait=); the default is the round-3 walk.
  const walker = new (BeachWalker as unknown as new (mode: string, gait?: string) => BeachWalker)('run', process.env.WALK_GAIT);
  await walker.setSurfer({ ...DEFAULT_SURFER, body: id });
  vi.restoreAllMocks();
  return { walker, root, bone: bonesOf(root) };
}
const flat = { heightAt: () => 0, canWalk: () => true };
type Stepper = { state: Record<'left' | 'right', { stance: boolean }> };
const stance = (walker: BeachWalker) => (side: 'left' | 'right') => (walker.runner as unknown as Stepper).state[side].stance;

describe('the switch', () => {
  it('reads ?beachWalk=run, keeps ?beachWalk=full, and is off by default', () => {
    expect(beachWalkMode('?beachWalk=run', true)).toBe('run');
    expect(beachWalkMode('?beachWalk=RUN', true)).toBe('run');
    expect(beachWalkMode('?beachWalk=full', true)).toBe('full');
    expect(beachWalkMode('', true)).toBe('codex');
    expect(beachWalkMode('?beachWalk=run', false)).toBe('codex');
  });
});

describe('the stick sets the pace', () => {
  const pad = (x: number, y: number): PadState => ({ id: 'gamepad:0', kind: 'standard', buttons: [], axes: [x, y, 0, 0] });
  const controls = (pads: PadState[] = []) => {
    const target = new EventTarget();
    const c = new Controls(() => DEFAULT_BINDINGS, { retry() {}, camera() {}, pause() {} }, { target, pads: () => pads });
    return { c, target };
  };
  it('a round dead zone, then the tilt is the pace, the same on a diagonal', () => {
    const pads = [pad(0.1, -0.1)];
    const { c } = controls(pads);
    c.poll();
    expect(Math.hypot(c.beachMove(WALK_PACE).right, c.beachMove(WALK_PACE).forward)).toBe(0);
    pads[0] = pad(0, -1);
    c.poll();
    expect(c.beachMove(WALK_PACE).forward).toBeCloseTo(1, 6);
    pads[0] = pad(Math.SQRT1_2, -Math.SQRT1_2);
    c.poll();
    const diagonal = c.beachMove(WALK_PACE);
    expect(Math.hypot(diagonal.right, diagonal.forward)).toBeCloseTo(1, 6);
    pads[0] = pad(0, -0.575);
    c.poll();
    // Half the travel past the 0.15 dead zone is half the pace.
    expect(c.beachMove(WALK_PACE).forward).toBeCloseTo(0.5, 2);
  });
  it('the keys walk; Shift (the crouch binding) runs', () => {
    const { c, target } = controls();
    const key = (type: string, code: string) => target.dispatchEvent(Object.assign(new Event(type), { code }));
    key('keydown', 'ArrowUp');
    expect(c.beachMove(WALK_PACE)).toEqual({ right: 0, forward: WALK_PACE, run: false });
    key('keydown', 'ShiftLeft');
    expect(c.beachMove(WALK_PACE)).toEqual({ right: 0, forward: 1, run: true });
    key('keydown', 'ArrowRight');
    const both = c.beachMove(WALK_PACE);
    expect(Math.hypot(both.right, both.forward)).toBeCloseTo(1, 6);
    // The default walk's axes are untouched.
    expect(c.beachAxes()).toEqual({ right: 1, forward: 1 });
  });
  it('speed rises with the pace: a walk at the keys, the walk-to-run change near 2 m/s, a run at full tilt', () => {
    const speeds = [0, 0.1, 0.2, 0.45, 0.6, 0.7, 0.8, 0.9, 1].map(paceToSpeed);
    for (let i = 1; i < speeds.length; i += 1) expect(speeds[i]).toBeGreaterThan(speeds[i - 1]);
    expect(paceToSpeed(WALK_PACE)).toBeCloseTo(1.35, 2);
    expect(paceToSpeed(1)).toBe(TOP_SPEED);
    const g = createRunGait();
    expect(runGait(1.35, g).run).toBe(0);
    expect(runGait(1.35, g).duty).toBeGreaterThan(0.5);
    expect(runGait(3.6, g).run).toBe(1);
    expect(runGait(3.6, g).duty).toBeLessThan(0.45);
  });
});

describe('the gait, game against the references (walk, jog, run)', () => {
  it.each(BODIES)('%s', async (id) => {
    const rows: string[] = [];
    for (const [name, pace] of [['slow walk', 0.2], ['walk', WALK_PACE], ['brisk', 0.62], ['jog', 0.78], ['run', 1]] as const) {
      const { walker, root } = await runner(id);
      const g = measureGait(walker, root, pace, { grounded: stance(walker) });
      const s = measureStartStop(walker, pace, g.speed);
      rows.push(`${name} (pace ${pace}): ${g.speed.toFixed(2)} m/s, ${g.cadence.toFixed(2)} steps/s, step ${g.stepLength.toFixed(2)} m, `
        + `hips ${(g.hipBounce * 100).toFixed(1)} cm, head ${(g.headBounce * 100).toFixed(1)} cm, lean ${g.trunkLean.toFixed(1)} deg, `
        + `free hand ${(g.freeHandSwing * 100).toFixed(0)} cm, elbow ${g.freeElbow.toFixed(0)} deg, landing foot ${g.strikePitch.toFixed(1)} deg, `
        + `flight ${(g.flightShare * 100).toFixed(0)} %, double support ${(g.doubleSupport * 100).toFixed(0)} %, `
        + `90 % speed in ${s.start.toFixed(2)} s, stops in ${s.stop.toFixed(2)} s over ${s.stopDistance.toFixed(2)} m and ${s.stopSteps} steps`);
      if (name === 'walk') {
        expect(g.speed).toBeCloseTo(1.35, 1);
        expect(g.cadence).toBeGreaterThan(1.7);
        expect(g.cadence).toBeLessThan(2.1);
        expect(g.flightShare).toBe(0);
        expect(g.doubleSupport).toBeGreaterThan(0.15);
        expect(g.hipBounce).toBeGreaterThan(0.03);
        expect(g.hipBounce).toBeLessThan(0.075);
        expect(s.start).toBeGreaterThan(0.3);
        expect(s.stopSteps).toBeGreaterThanOrEqual(1);
      }
      if (name === 'run') {
        expect(g.speed).toBeCloseTo(TOP_SPEED, 1);
        expect(g.cadence).toBeGreaterThan(2.6);
        expect(g.cadence).toBeLessThan(3.1);
        expect(g.flightShare).toBeGreaterThan(0.1);
        expect(g.doubleSupport).toBe(0);
        expect(g.hipBounce).toBeGreaterThan(0.04);
        expect(g.hipBounce).toBeLessThan(0.11);
        expect(g.freeElbow).toBeGreaterThan(70);
        expect(s.start).toBeGreaterThan(1);
        expect(s.stopSteps).toBeGreaterThanOrEqual(2);
      }
    }
    print(id, 'gait:\n  ' + rows.join('\n  '));
  }, 60000);
});

/** A route with every kind of change: start, walk, run, a reversal at a run, a stop, turns, a slope. */
function route(t: number): Vector3 {
  const v = new Vector3();
  if (t < 1) return v;
  if (t < 3) return v.set(0, 0, WALK_PACE);
  if (t < 6) return v.set(0, 0, 1);
  if (t < 8) return v.set(0, 0, -1);
  if (t < 9) return v;
  if (t < 11) return v.set(Math.sin(t * 1.3), 0, Math.cos(t * 1.3)).multiplyScalar(0.8);
  if (t < 12) return v.set(1, 0, 0).multiplyScalar(0.3);
  if (t < 14) return v.set(-1, 0, 0.2).normalize();
  return v;
}

describe('contact: planted feet stay put, nothing goes into the sand, the board stays off the body', () => {
  // Round 2's slope, and round 3's beach: the Canyon's 6 % beach with swells of +-3 % on it (9 % at the steepest),
  // soft dry sand and firm wet sand in bands 8 m apart.
  const SLOPE = { heightAt: (x: number, z: number) => 0.06 * z + 0.02 * Math.sin(x), canWalk: () => true };
  const DUNES = {
    heightAt: (x: number, z: number) => 0.06 * z + 0.15 * Math.sin(z / 5) + 0.02 * Math.sin(x),
    canWalk: () => true,
    firmnessAt: (_x: number, z: number) => 0.5 + 0.5 * Math.cos(z / 2.6),
  };
  it.each(BODIES.flatMap((id) => [[id, 'a slope', SLOPE], [id, 'soft and firm sand on swells', DUNES]] as const))('%s over a route with starts, runs, a reversal, stops and turns, on %s', async (id, _name, slope) => {
    const { walker, root, bone } = await runner(id);
    walker.reset(new Vector3(0, slope.heightAt(0, 0), 0));
    const rig = (walker as unknown as { runRig: { ankleHeight: number; ballForward: number; heelBack: number } }).runRig;
    const stepper = walker.runner!;
    const toWorld = new Vector3();
    const last: Record<string, Vector3 | undefined> = {};
    let slide = 0;
    let below = Infinity;
    let reach = 0;
    let jump = 0;
    let prints = 0;
    const prevAnkle: Record<string, Vector3> = {};
    const worst = { reach: '', jump: '', slide: '', below: '' };
    for (let i = 0; i < 60 * 15; i += 1) {
      const t = i / 60;
      prints += walker.update(1 / 60, route(t), slope).length;
      walker.group.updateMatrixWorld(true);
      for (const side of ['left', 'right'] as const) {
        const foot = stepper.feet[side];
        const ankle = bone(BONES.foot[side]).getWorldPosition(new Vector3());
        const toe = bone(BONES.toe[side]).getWorldPosition(new Vector3());
        const ground = (x: number, z: number) => slope.heightAt(x, z);
        // The touching point: the ball rolling to toe-off, the heel after a heel landing, the sole's centre flat.
        const f = new Vector3(Math.sin(foot.heading), 0, Math.cos(foot.heading));
        // The heel on the sand behind a toes-up ankle (the leg reaches its ankle target, checked below).
        const q = -foot.pitch;
        const pivot = toWorld.set(foot.x, 0, foot.z).addScaledVector(f, foot.pitch < -1e-4 ? -(rig.heelBack * Math.cos(q) - rig.ankleHeight * Math.sin(q))
          // The ball of the foot on the sand ahead of a heel-raised ankle.
          : foot.pitch > 1e-4 ? rig.ballForward * Math.cos(foot.pitch) - rig.ankleHeight * Math.sin(foot.pitch) : 0);
        if (stance(walker)(side) && !stepper.idle) {
          const key = `${side}:${foot.pitch > 1e-4 ? 'ball' : foot.pitch < -1e-4 ? 'heel' : 'flat'}`;
          // Only the pivot that holds the foot is checked (the flat sole hands over to the ball or the heel): the ball of
          // the foot when it rolls up onto it, the heel when it lands on it, the ankle when flat.
          const anchor = pivot.clone();
          // Drift from where this pivot first touched (not frame to frame: a slow creep adds up).
          if (last[key]) { const d = Math.hypot(anchor.x - last[key]!.x, anchor.z - last[key]!.z); if (d > slide) { slide = d; worst.slide = `${t.toFixed(2)} s ${key}`; } }
          else last[key] = anchor;
          // The leg reaches its ankle target (it is not left hanging short of the sand).
          const target = new Vector3(foot.x, ground(foot.x, foot.z) + rig.ankleHeight + foot.lift, foot.z);
          if (ankle.distanceTo(target) > reach) { reach = ankle.distanceTo(target); worst.reach = `${t.toFixed(2)} s ${side}`; }
        } else {
          for (const k of Object.keys(last)) if (k.startsWith(side)) last[k] = undefined;
        }
        const low = (what: string, h: number) => { if (h < below) { below = h; worst.below = `${t.toFixed(2)} s ${side} ${what}${stance(walker)(side) ? ' planted' : ' swinging'}`; } };
        low('ball', toe.y - ground(toe.x, toe.z));
        low('ankle', ankle.y - ground(ankle.x, ankle.z) - 0.04);
        // The heel's bottom: behind the ankle along the foot, at the sole.
        // (The rig lays the sole along the slope: its pitch adds to the stepper's.)
        const sole = foot.pitch - Math.atan((ground(foot.x + f.x * 0.1, foot.z + f.z * 0.1) - ground(foot.x - f.x * 0.1, foot.z - f.z * 0.1)) / 0.2);
        const heel = ankle.clone().addScaledVector(f, -rig.heelBack * Math.cos(sole) - rig.ankleHeight * Math.sin(sole)).setY(ankle.y - rig.ankleHeight * Math.cos(sole) + rig.heelBack * Math.sin(sole));
        low('heel', heel.y - ground(heel.x, heel.z));
        if (prevAnkle[side] && ankle.distanceTo(prevAnkle[side]) > jump) { jump = ankle.distanceTo(prevAnkle[side]); worst.jump = `${t.toFixed(2)} s ${side}`; }
        prevAnkle[side] = ankle.clone();
      }
    }
    print(id, _name, `route: planted foot drifts at most ${(slide * 1000).toFixed(1)} mm from where it touched (${worst.slide}); a planted ankle is at most ${(reach * 1000).toFixed(1)} mm off its target; `
      + `lowest point above the sand ${(below * 100).toFixed(1)} cm (${worst.below}); fastest ankle ${(jump * 60).toFixed(1)} m/s; ${prints} footprints (worst reach at ${worst.reach}, fastest at ${worst.jump})`);
    expect(slide).toBeLessThan(0.01);
    expect(reach).toBeLessThan(0.01);
    expect(below).toBeGreaterThan(-0.005);
    // No pops: no ankle moves faster than a sprinter's swinging foot (about 3x the speed).
    expect(jump * 60).toBeLessThan(14);
    expect(prints).toBeGreaterThan(20);
    void root;
  }, 60000);

  /** Body parts as capsules (bone to bone, radius m), as in walk-map round 1's check. */
  const CAPSULES: [string, string, string, number][] = [
    ['torso', BONES.hips, BONES.spine[2], 0.11], ['chest', BONES.spine[2], BONES.neck, 0.12],
    ['left thigh', BONES.upLeg.left, BONES.leg.left, 0.07], ['right thigh', BONES.upLeg.right, BONES.leg.right, 0.07],
    ['left shin', BONES.leg.left, BONES.foot.left, 0.05], ['right shin', BONES.leg.right, BONES.foot.right, 0.05],
    ['right upper arm', BONES.arm.right, BONES.foreArm.right, 0.045], ['left upper arm', BONES.arm.left, BONES.foreArm.left, 0.045],
    ['left forearm', BONES.foreArm.left, BONES.hand.left, 0.04],
  ];
  it.each(BODIES)('%s: the board against the body at walk, jog and run, and its pitch', async (id) => {
    const { walker, root, bone } = await runner(id);
    const board = (walker as unknown as { board: Object3D }).board;
    const rows: string[] = [];
    for (const pace of [WALK_PACE, 0.78, 1]) {
      walker.reset(new Vector3());
      const gaps: Record<string, number> = {};
      let pitch = 0;
      for (let i = 0; i < 60 * 6; i += 1) {
        walker.update(1 / 60, new Vector3(0, 0, pace), flat);
        if (i < 60 * 3) continue;
        walker.group.updateMatrixWorld(true);
        const nose = new Vector3(0, 0, 1).applyQuaternion(board.getWorldQuaternion(new Quaternion()));
        pitch += Math.asin(-nose.y) * DEG / (60 * 3);
        for (const [name, a, b, r] of CAPSULES) {
          gaps[name] = Math.min(gaps[name] ?? Infinity, boardGap(board, bone(a).getWorldPosition(new Vector3()), bone(b).getWorldPosition(new Vector3())) - r);
        }
      }
      rows.push(`pace ${pace}: nose down ${pitch.toFixed(0)} deg; ` + Object.entries(gaps).map(([k, v]) => `${k} ${(v * 1000).toFixed(0)} mm`).join(', '));
      print(id, rows[rows.length - 1]);
      for (const [name, gap] of Object.entries(gaps)) expect(gap, `${name} at pace ${pace}`).toBeGreaterThan(-0.004);
      if (pace === 1) { expect(pitch).toBeGreaterThan(20); expect(pitch).toBeLessThan(40); }
      if (pace === WALK_PACE) expect(Math.abs(pitch)).toBeLessThan(8);
    }
    void root;
  }, 60000);
});

/**
 * The board's distance from a segment, m: the board as its mesh's vertices (a dense sample of its surface), against
 * the bone segment.
 */
function boardGap(board: Object3D, a: Vector3, b: Vector3): number {
  let best = Infinity;
  const p = new Vector3();
  const ab = new Vector3().subVectors(b, a);
  const len = ab.lengthSq();
  board.traverse((o) => {
    const mesh = o as unknown as { isMesh?: boolean; geometry?: { attributes: { position: { count: number; getX(i: number): number; getY(i: number): number; getZ(i: number): number } } }; matrixWorld: import('three').Matrix4 };
    if (!mesh.isMesh || !mesh.geometry) return;
    const pos = mesh.geometry.attributes.position;
    for (let i = 0; i < pos.count; i += 3) {
      p.set(pos.getX(i), pos.getY(i), pos.getZ(i)).applyMatrix4(mesh.matrixWorld);
      const t = Math.max(0, Math.min(1, p.clone().sub(a).dot(ab) / len));
      best = Math.min(best, p.distanceTo(a.clone().addScaledVector(ab, t)));
    }
  });
  return best;
}

describe('footprints', () => {
  it.each([['walk', WALK_PACE], ['jog', 0.78], ['run', 1]] as const)('match the stride at a %s: alternate, one per step, a stride apart', async (_name, pace) => {
    const { walker } = await runner();
    walker.reset(new Vector3());
    const prints: { side: string; z: number; t: number }[] = [];
    for (let i = 0; i < 60 * 8; i += 1) for (const c of walker.update(1 / 60, new Vector3(0, 0, pace), flat)) if (i > 60 * 3) prints.push({ side: c.side, z: c.z, t: i / 60 });
    const speed = paceToSpeed(pace);
    const g = runGait(speed, createRunGait());
    for (let i = 1; i < prints.length; i += 1) expect(prints[i].side).not.toBe(prints[i - 1].side);
    const steps = prints.slice(1).map((p, i) => p.z - prints[i].z);
    const step = speed / g.cadence;
    print(`${_name}: ${prints.length} prints in 5 s, steps ${steps.map((d) => d.toFixed(3)).join(' ')} m (stride step ${step.toFixed(3)} m)`);
    expect(prints.length).toBeGreaterThanOrEqual(Math.floor(g.cadence * 4.9) - 1);
    // Within 2.5 cm of the stride (a landing falls between frames; at a run a frame is 6 cm of travel).
    for (const d of steps) expect(Math.abs(d - step)).toBeLessThan(0.025);
  });
});

describe('the bar', () => {
  // The bar's kiosk and canopies stop the run as they stop the walk (`blocked`, wired into `canWalk` as `startBeach`
  // does). The run brakes before them and keeps its toes out.
  it.each(BODIES)('%s runs into the kiosk and a canopy and stops outside them', async (id) => {
    const ground = { spawn: { x: 75, z: 15.5 }, waterEnd: 30, heightAt: (_x: number, z: number) => 0.06 * z, canWalk: () => true };
    const bar = barLayout(ground as never);
    const terrain = { heightAt: ground.heightAt, canWalk: (x: number, z: number) => !bar.blocked(x, z) };
    const inside = (x: number, z: number) => {
      if (bar.blocked(x, z)) { let d = 0; while (d < 2 && bar.blocked(x - d, z)) d += 0.001; return d; }
      let d = 0; while (d < 2 && !bar.blocked(x + d, z)) d += 0.001; return -d;
    };
    const lines: string[] = [];
    for (const { name, z } of [{ name: 'kiosk', z: bar.z }, { name: 'canopy', z: bar.z - 4.9 }]) {
      for (const pace of [WALK_PACE, 1]) {
        const { walker, bone } = await runner(id);
        walker.reset(new Vector3(bar.x - 14, ground.heightAt(0, z), z));
        let rootIn = -Infinity, ankleIn = -Infinity, toeIn = -Infinity, printIn = -Infinity;
        const point = new Vector3();
        for (let frame = 0; frame < 60 * 10; frame += 1) {
          for (const c of walker.update(1 / 60, new Vector3(pace, 0, 0), terrain)) printIn = Math.max(printIn, inside(c.x, c.z));
          rootIn = Math.max(rootIn, inside(walker.position.x, walker.position.z));
          walker.group.updateMatrixWorld(true);
          for (const side of ['left', 'right'] as const) {
            ankleIn = Math.max(ankleIn, inside(...xz(bone(BONES.foot[side]).getWorldPosition(point))));
            toeIn = Math.max(toeIn, inside(...xz(bone(BONES.toe[side]).getWorldPosition(point))));
          }
        }
        const cm = (v: number) => `${(v * 100).toFixed(1)} cm`;
        lines.push(`${name} at pace ${pace}: stops ${cm(-inside(walker.position.x, walker.position.z))} short; deepest root ${cm(rootIn)}, ankle ${cm(ankleIn)}, ball of the foot ${cm(toeIn)}, footprint centre ${cm(printIn)} (+ in, - short)`);
        expect(-inside(walker.position.x, walker.position.z)).toBeLessThan(0.6);
        expect(rootIn).toBeLessThanOrEqual(0);
        expect(ankleIn).toBeLessThanOrEqual(0);
        expect(toeIn).toBeLessThanOrEqual(0);
      }
    }
    print(id, 'at the bar:\n  ' + lines.join('\n  '));
  }, 60000);
});

function xz(v: Vector3): [number, number] {
  return [v.x, v.z];
}
