import { readFileSync } from 'node:fs';
import { Group, Vector3 } from 'three';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { DEFAULT_SURFER, SURFER_BODIES, type SurferBody } from '../game/SurferChoice';
import { BeachWalker, type BeachWalkerTerrain } from './BeachWalker';
import { barLayout } from './CanyonBar';
import { beachFirmness, createRunGait, groundSpeedShare, paceToSpeed, runGait, WALK_PACE } from './beachRunGait';
import { bonesOf, measureGait } from './beachGaitProbe';
import { SkinnedSurfer } from './character/SkinnedSurfer';
import { BONES } from './rig/humanoidBones';
import { readGlbSkeleton } from './rig/glbSkeleton';

/**
 * Beach run round 3 (`?beachWalk=run`): soft sand, hills, the run's lean on every body, the free hand's fingers and the
 * stop at the bar, as numbers (no GPU). Set PRINT_BEACH_RUN=1 to log the tables the walk record quotes.
 */
const print = (...args: unknown[]) => { if (process.env.PRINT_BEACH_RUN) console.log(...args); };
const DEG = 180 / Math.PI;
const BODIES = SURFER_BODIES.map(({ id }) => id);
const PACES = [['walk', WALK_PACE], ['jog', 0.78], ['run', 1]] as const;
afterEach(() => vi.restoreAllMocks());

async function runner(id: SurferBody = 'surfer1') {
  const { root } = readGlbSkeleton(Uint8Array.from(readFileSync(`public/assets/surfers/${id}.glb`)).buffer);
  const group = new Group().add(root);
  vi.spyOn(SkinnedSurfer, 'load').mockResolvedValue({ group, setOutfit() {} } as unknown as SkinnedSurfer);
  const walker = new BeachWalker('run');
  await walker.setSurfer({ ...DEFAULT_SURFER, body: id });
  vi.restoreAllMocks();
  return { walker, root, bone: bonesOf(root) };
}
type Stepper = { state: Record<'left' | 'right', { stance: boolean }> };
const stance = (walker: BeachWalker) => (side: 'left' | 'right') => (walker.runner as unknown as Stepper).state[side].stance;
const sand = (firmness: number, grade = 0): BeachWalkerTerrain => ({ heightAt: (_x, z) => grade * z, canWalk: () => true, firmnessAt: () => firmness });

describe('soft sand', () => {
  it('the wash memory reads as firm sand, dry sand as soft, smoothly between', () => {
    expect(beachFirmness(0, 0.05)).toBe(1);
    expect(beachFirmness(1, -0.05)).toBe(1);
    expect(beachFirmness(0, -0.05)).toBe(0);
    expect(beachFirmness(0.01, -0.05)).toBe(0);
    expect(beachFirmness(Number.NaN, Number.NaN)).toBe(0);
    let last = -1;
    for (let w = 0; w <= 1.0001; w += 0.01) {
      const f = beachFirmness(w, -0.05);
      expect(f).toBeGreaterThanOrEqual(last);
      if (last >= 0) expect(f - last).toBeLessThan(0.06);
      last = f;
    }
  });

  it.each(BODIES)('%s: soft dry sand slows and shortens the stride; firm wet sand rides like round 2', async (id) => {
    const rows: string[] = [];
    for (const [name, pace] of PACES) {
      const { walker, root } = await runner(id);
      const hard = measureGait(walker, root, pace, { terrain: sand(1), grounded: stance(walker) });
      const { walker: w2, root: r2 } = await runner(id);
      const soft = measureGait(w2, r2, pace, { terrain: sand(0), grounded: stance(w2) });
      rows.push(`${name}: firm ${hard.speed.toFixed(2)} m/s, ${hard.printCadence.toFixed(2)} steps/s, step ${hard.printStep.toFixed(2)} m, flight ${(hard.flightShare * 100).toFixed(0)} %, hips ${(hard.hipBounce * 100).toFixed(1)} cm `
        + `| soft ${soft.speed.toFixed(2)} m/s (${((soft.speed / hard.speed - 1) * 100).toFixed(0)} %), ${soft.printCadence.toFixed(2)} steps/s (${((soft.printCadence / hard.printCadence - 1) * 100).toFixed(0)} %), step ${soft.printStep.toFixed(2)} m (${((soft.printStep / hard.printStep - 1) * 100).toFixed(0)} %), `
        + `flight ${(soft.flightShare * 100).toFixed(0)} %, hips ${(soft.hipBounce * 100).toFixed(1)} cm, lean ${soft.trunkLean.toFixed(1)} deg`);
      print(id, rows[rows.length - 1]);
      // Firm sand is round 2's gait.
      expect(hard.speed).toBeCloseTo(paceToSpeed(pace), 1);
      expect(soft.speed).toBeCloseTo(paceToSpeed(pace) * groundSpeedShare(paceToSpeed(pace), { soft: 1, grade: 0 }), 1);
      expect(soft.speed / hard.speed).toBeGreaterThan(0.82);
      expect(soft.speed / hard.speed).toBeLessThan(0.92);
      expect(soft.printStep).toBeLessThan(hard.printStep * 0.95);
      expect(soft.printCadence).toBeLessThan(hard.printCadence);
    }
  }, 60000);

  it('crossing from wet to dry sand changes the stride gradually', async () => {
    const { walker } = await runner();
    // Firm wet sand to z = 4 m, soft dry sand from 8 m, a smooth change between (as the wash memory fades up the beach).
    const terrain: BeachWalkerTerrain = {
      heightAt: () => 0, canWalk: () => true,
      firmnessAt: (_x, z) => beachFirmness(Math.max(0, Math.min(1, (8 - z) / 4)), -0.05),
    };
    walker.reset(new Vector3(0, 0, -12));
    walker.heading = 0;
    let lastSpeed = 0;
    let worst = 0;
    const prints: number[] = [];
    for (let i = 0; i < 60 * 9; i += 1) {
      for (const c of walker.update(1 / 60, new Vector3(0, 0, 1), terrain)) prints.push(c.z);
      const v = walker.runner!.speed;
      if (i > 60 * 3) worst = Math.max(worst, Math.abs(v - lastSpeed) * 60);
      lastSpeed = v;
    }
    const steps = prints.slice(1).map((z, i) => z - prints[i]);
    const jumps = steps.slice(1).map((d, i) => Math.abs(d - steps[i]));
    const late = steps.filter((_, i) => prints[i] > 4 && prints[i] < 16);
    print(`wet to dry at a run: speed ${lastSpeed.toFixed(2)} m/s at the end, fastest speed change ${worst.toFixed(2)} m/s^2, steps ${steps.map((d) => d.toFixed(2)).join(' ')} m, largest change step to step ${(Math.max(...jumps) * 100).toFixed(1)} cm`);
    expect(lastSpeed).toBeCloseTo(3.6 * 0.85, 1);
    expect(worst).toBeLessThan(3.3);
    expect(Math.max(...jumps.slice(4))).toBeLessThan(0.06);
    expect(Math.min(...late)).toBeLessThan(1.2);
  }, 60000);
});

describe('hills', () => {
  it.each(BODIES)('%s leans into a hill and back down it, in proportion to the slope and the speed; uphill steps are shorter', async (id) => {
    const rows: string[] = [];
    const lean: Record<string, number> = {};
    const step: Record<string, number> = {};
    for (const [name, pace] of PACES) {
      for (const grade of [-0.1, -0.06, 0, 0.06, 0.1]) {
        const { walker, root } = await runner(id);
        const g = measureGait(walker, root, pace, { terrain: sand(1, grade), grounded: stance(walker) });
        lean[`${name} ${grade}`] = g.trunkLean;
        rows.push(`${name} at ${(grade * 100).toFixed(0)} %: ${g.speed.toFixed(2)} m/s, ${g.printCadence.toFixed(2)} steps/s, step ${g.printStep.toFixed(2)} m, lean ${g.trunkLean.toFixed(1)} deg, flight ${(g.flightShare * 100).toFixed(0)} %`);
        print(id, rows[rows.length - 1]);
        step[`${name} ${grade}`] = g.printStep;
      }
      expect(step[`${name} 0.06`]).toBeLessThan(step[`${name} 0`]);
      expect(lean[`${name} 0.1`]).toBeGreaterThan(lean[`${name} 0.06`]);
      expect(lean[`${name} 0.06`]).toBeGreaterThan(lean[`${name} 0`]);
      expect(lean[`${name} 0`]).toBeGreaterThan(lean[`${name} -0.06`]);
      expect(lean[`${name} -0.06`]).toBeGreaterThan(lean[`${name} -0.1`]);
    }
    // More lean into the same hill the faster the walker goes.
    expect(lean['run 0.1'] - lean['run 0']).toBeGreaterThan(lean['walk 0.1'] - lean['walk 0'] + 1);
  }, 120000);

  it('the gait at one speed: uphill quicker, shorter steps and a shorter flight; downhill the reverse (Padulo et al. 2013)', () => {
    const level = runGait(3.6, createRunGait());
    const up = runGait(3.6, createRunGait(), { soft: 0, grade: 0.07 });
    const down = runGait(3.6, createRunGait(), { soft: 0, grade: -0.07 });
    const flight = (g: typeof level) => 1 - 2 * g.duty;
    print(`at 3.6 m/s, 7 % grade: cadence ${((up.cadence / level.cadence - 1) * 100).toFixed(1)} %, step ${((level.cadence / up.cadence - 1) * 100).toFixed(1)} %, flight ${((flight(up) / flight(level) - 1) * 100).toFixed(1)} %; `
      + `-7 %: cadence ${((down.cadence / level.cadence - 1) * 100).toFixed(1)} %`);
    expect(up.cadence / level.cadence).toBeCloseTo(1.045, 2);
    expect(flight(up) / flight(level)).toBeGreaterThan(0.82);
    expect(flight(up) / flight(level)).toBeLessThan(0.9);
    expect(down.cadence).toBeLessThan(level.cadence);
  });
});

describe("the run's forward lean on every body", () => {
  it('is the same on all four bodies, about 2 deg at a walk and 7-8 deg at a jog and a run', async () => {
    const rows: string[] = [];
    const targets = { walk: 2.0, jog: 7.3, run: 8.0 };
    for (const [name, pace] of PACES) {
      const leans: number[] = [];
      for (const id of BODIES) {
        const { walker, root } = await runner(id);
        const rig = (walker as unknown as { runRig: { restTrunkLean: number } }).runRig;
        const g = measureGait(walker, root, pace, { grounded: stance(walker) });
        leans.push(g.trunkLean);
        if (name === 'walk') rows.push(`${id} rest trunk line ${(rig.restTrunkLean * DEG).toFixed(1)} deg`);
      }
      rows.push(`${name}: ${leans.map((l, i) => `${BODIES[i]} ${l.toFixed(1)}`).join(', ')} deg (target ${targets[name]})`);
      for (const l of leans) expect(Math.abs(l - targets[name])).toBeLessThan(0.5);
      expect(Math.max(...leans) - Math.min(...leans)).toBeLessThan(0.5);
      if (name === 'run') for (const l of leans) { expect(l).toBeGreaterThan(5); expect(l).toBeLessThan(10); }
    }
    print('lean:\n  ' + rows.join('\n  '));
  }, 60000);

  it('standing keeps each body\'s rest posture', async () => {
    for (const id of BODIES) {
      const { walker, bone } = await runner(id);
      const rig = (walker as unknown as { runRig: { restTrunkLean: number } }).runRig;
      walker.reset(new Vector3());
      for (let i = 0; i < 60; i += 1) walker.update(1 / 60, new Vector3(), sand(1));
      walker.group.updateMatrixWorld(true);
      const h = walker.group.worldToLocal(bone(BONES.hips).getWorldPosition(new Vector3()));
      const n = walker.group.worldToLocal(bone(BONES.neck).getWorldPosition(new Vector3()));
      const line = Math.atan2(n.z - h.z, n.y - h.y);
      expect(Math.abs(line - rig.restTrunkLean) * DEG).toBeLessThan(0.6);
    }
  }, 60000);
});

describe('the free hand', () => {
  /** The middle finger's bend: the angle between the hand's axis (wrist to knuckle) and the last joint's, deg. */
  const bend = (bone: ReturnType<typeof bonesOf>) => {
    const [a, b, c] = BONES.fingers.left[2];
    const wrist = bone(BONES.hand.left).getWorldPosition(new Vector3());
    const knuckle = bone(a).getWorldPosition(new Vector3());
    const middle = bone(b).getWorldPosition(new Vector3());
    const last = bone(c).getWorldPosition(new Vector3());
    const tip = bone(c).children[0]?.getWorldPosition(new Vector3()) ?? last.clone().add(last.clone().sub(middle));
    void middle;
    const hand = knuckle.clone().sub(wrist).normalize();
    const end = tip.clone().sub(last).normalize();
    return Math.acos(Math.max(-1, Math.min(1, hand.dot(end)))) * DEG;
  };
  it.each(BODIES)('%s: relaxed and slightly curled walking, a loose fist running, never flat', async (id) => {
    const rows: string[] = [];
    const { walker, root, bone } = await runner(id);
    root.updateMatrixWorld(true);
    const bends: Record<string, number> = {};
    for (const [name, pace] of PACES) {
      walker.reset(new Vector3());
      let sum = 0;
      for (let i = 0; i < 60 * 5; i += 1) {
        walker.update(1 / 60, new Vector3(0, 0, pace), sand(1));
        if (i < 60 * 3) continue;
        walker.group.updateMatrixWorld(true);
        sum += bend(bone) / (60 * 2);
      }
      bends[name] = sum;
      rows.push(`${name} ${sum.toFixed(0)} deg`);
    }
    print(id, 'free hand, middle finger bent: ' + rows.join(', '));
    expect(bends.walk).toBeGreaterThan(35);
    expect(bends.walk).toBeLessThan(75);
    expect(bends.run).toBeGreaterThan(bends.walk + 50);
    expect(bends.run).toBeLessThan(175);
  }, 60000);
});

describe('the bar', () => {
  const ground = { spawn: { x: 75, z: 15.5 }, waterEnd: 30, heightAt: (_x: number, z: number) => 0.06 * z, canWalk: () => true };
  const bar = barLayout(ground as never);
  const terrain: BeachWalkerTerrain = { heightAt: ground.heightAt, canWalk: (x, z) => !bar.blocked(x, z), obstacleAt: (x, z) => bar.blocked(x, z) };
  /** How far a point is from the nearest blocked place (- outside, + inside, as round 2's test), m, to 2 mm. */
  const gap = (x: number, z: number) => {
    if (bar.blocked(x, z)) {
      for (let r = 0.002; r < 2; r += 0.002) for (let a = 0; a < 32; a += 1) if (!bar.blocked(x + r * Math.cos(a * Math.PI / 16), z + r * Math.sin(a * Math.PI / 16))) return r;
      return 2;
    }
    for (let r = 0.002; r < 2; r += 0.002) for (let a = 0; a < 32; a += 1) if (bar.blocked(x + r * Math.cos(a * Math.PI / 16), z + r * Math.sin(a * Math.PI / 16))) return -r;
    return -2;
  };
  /** The foot's points: the ankle, the ball (the toe bone) and the toes' tip 6 cm on along the foot. */
  const footPoints = (bone: ReturnType<typeof bonesOf>, side: 'left' | 'right') => {
    const ankle = bone(BONES.foot[side]).getWorldPosition(new Vector3());
    const ball = bone(BONES.toe[side]).getWorldPosition(new Vector3());
    const along = ball.clone().sub(ankle).setY(0).normalize();
    return { ankle, ball, tip: ball.clone().addScaledVector(along, 0.06) };
  };

  /** Drive `seconds` with `input(t)`, and record the deepest any foot point went and where it all ended. */
  async function drive(id: SurferBody, start: Vector3, heading: number, input: (t: number) => Vector3, seconds = 10) {
    const { walker, bone } = await runner(id);
    walker.reset(start.clone().setY(ground.heightAt(0, start.z)));
    walker.heading = heading;
    walker.runner!.reset(walker.position, heading);
    let deepest = -Infinity;
    let deepestRoot = -Infinity;
    let moved = 0;
    let fastest = 0;
    let before: Record<string, Vector3> = {};
    // The board's points (every 5th vertex of its meshes), checked every other frame of the drive.
    let board = -Infinity;
    const p = new Vector3();
    const boardPoints = (each: (point: Vector3) => void) => (walker as unknown as { board: import('three').Object3D }).board.traverse((o) => {
      const mesh = o as unknown as { isMesh?: boolean; geometry?: { attributes: { position: { count: number; getX(i: number): number; getY(i: number): number; getZ(i: number): number } } }; matrixWorld: import('three').Matrix4 };
      if (!mesh.isMesh || !mesh.geometry) return;
      const pos = mesh.geometry.attributes.position;
      for (let k = 0; k < pos.count; k += 5) each(p.set(pos.getX(k), pos.getY(k), pos.getZ(k)).applyMatrix4(mesh.matrixWorld));
    });
    for (let i = 0; i < 60 * seconds; i += 1) {
      walker.update(1 / 60, input(i / 60), terrain);
      walker.group.updateMatrixWorld(true);
      deepestRoot = Math.max(deepestRoot, gap(walker.position.x, walker.position.z));
      if (i % 2 === 1) boardPoints((q) => { if (bar.blocked(q.x, q.z)) board = Math.max(board, gap(q.x, q.z)); });
      fastest = Math.max(fastest, walker.runner!.speed);
      const now: Record<string, Vector3> = {};
      for (const side of ['left', 'right'] as const) {
        const p = footPoints(bone, side);
        for (const [k, v] of Object.entries(p)) {
          if (bar.blocked(v.x, v.z)) deepest = Math.max(deepest, gap(v.x, v.z));
          now[`${side} ${k}`] = v;
        }
      }
      // The last 2 s: pushing into the wall, the walker stands still.
      if (i >= 60 * (seconds - 2) && Object.keys(before).length) for (const k of Object.keys(now)) moved = Math.max(moved, now[k].distanceTo(before[k]));
      before = now;
    }
    // Where it stopped: the board's nearest point to the wall (to 5 mm, within 40 cm).
    let boardNear = 0.4;
    boardPoints((q) => {
      for (let r = 0.005; r < boardNear; r += 0.005) {
        let hit = false;
        for (let a = 0; a < 16 && !hit; a += 1) hit = bar.blocked(q.x + r * Math.cos(a * Math.PI / 8), q.z + r * Math.sin(a * Math.PI / 8));
        if (hit) { boardNear = r; break; }
      }
    });
    const tips = (['left', 'right'] as const).map((side) => -gap(footPoints(bone, side).tip.x, footPoints(bone, side).tip.z));
    const balls = (['left', 'right'] as const).map((side) => -gap(footPoints(bone, side).ball.x, footPoints(bone, side).ball.z));
    return { end: walker.position.clone(), board, boardNear, deepest, deepestRoot, moved, fastest, root: -gap(walker.position.x, walker.position.z), tip: Math.min(...tips), ball: Math.min(...balls) };
  }
  const cm = (v: number) => `${(v * 100).toFixed(1)} cm`;

  const inside = (v: number) => Number.isFinite(v) ? cm(v) + ' in' : 'never in';
  it.each(BODIES)('%s: straight at the kiosk and a canopy, the board\'s nose stops at the wall and neither board nor foot enters', async (id) => {
    for (const { name, z } of [{ name: 'kiosk', z: bar.z }, { name: 'canopy', z: bar.z - 4.9 }]) {
      for (const pace of [WALK_PACE, 1]) {
        const r = await drive(id, new Vector3(bar.x - 14, 0, z), Math.PI / 2, () => new Vector3(pace, 0, 0), 13);
        print(id, `${name} at pace ${pace}: board ${cm(r.boardNear)} from the wall, ${inside(r.board)}; toes' tip ${cm(r.tip)} short, root ${cm(r.root)}; deepest foot point ${inside(r.deepest)}; still for the last 2 s (${(r.moved * 1000).toFixed(1)} mm)`);
        expect(r.board).toBe(-Infinity);
        expect(r.deepest).toBe(-Infinity);
        expect(r.boardNear).toBeLessThan(0.15);
        expect(r.moved).toBeLessThan(0.001);
      }
    }
  }, 60000);

  it.each(BODIES)('%s: stopped with the board at the kiosk, the walker turns away along it or back out without the board entering', async (id) => {
    const start = new Vector3(bar.x - 14, 0, bar.z);
    for (const [name, away] of [['back out', new Vector3(-1, 0, 0)], ['along the wall', new Vector3(0, 0, 1)], ['along the wall the other way', new Vector3(0, 0, -1)]] as const) {
      const r = await drive(id, start, Math.PI / 2, (t) => t < 7 ? new Vector3(1, 0, 0) : away, 11);
      const along = Math.abs(r.end.z - start.z);
      print(id, `run to the kiosk, then ${name}: board ${inside(r.board)}; root ${cm(r.root)} from the wall and ${along.toFixed(2)} m along it at the end`);
      if (name !== 'back out') expect(along).toBeGreaterThan(2);
      expect(r.board).toBe(-Infinity);
      expect(r.deepest).toBe(-Infinity);
      expect(r.root).toBeGreaterThan(name === 'back out' ? 1.95 : 1.1); // (the gap is read to 2 m)
    }
  }, 120000);

  it.each(BODIES)('%s: at an angle and turning into the bar at a run, neither board nor foot enters and it stops close', async (id) => {
    const face = bar.x - 2.85;
    for (const angle of [20, 40, 60]) {
      for (const sign of [1, -1]) {
        const a = sign * angle / DEG;
        const dir = new Vector3(Math.cos(a), 0, Math.sin(a));
        // Aimed at the kiosk's front face from 4-6 m out, on a line clear of the tables in front of it.
        const clear = (from: Vector3, to: Vector3) => {
          // Room for the carried board at the start (1.1 m round the hips).
          for (let r = 0.1; r <= 1.1; r += 0.1) for (let k = 0; k < 24; k += 1) if (bar.blocked(from.x + r * Math.cos(k * Math.PI / 12), from.z + r * Math.sin(k * Math.PI / 12))) return false;
          // The line and 0.35 m either side of it (the body's width) until the last metre.
          for (let t = 0; t < from.distanceTo(to) - 0.02; t += 0.05) {
            for (const w of t < from.distanceTo(to) - 1 ? [0, 0.35, -0.35] : [0]) if (bar.blocked(from.x + dir.x * t + dir.z * w, from.z + dir.z * t - dir.x * w)) return false;
          }
          return true;
        };
        let start: Vector3 | undefined;
        for (const offset of [0, 1, -1, 2, -2, 3, -3]) for (const out of [6, 5, 4]) {
          const aim = new Vector3(face, 0, bar.z - sign * offset);
          const from = aim.clone().addScaledVector(dir, -out);
          if (!start && clear(from, aim)) start = from;
        }
        expect(start, `a clear line at ${angle} deg`).toBeDefined();
        const r = await drive(id, start!, Math.atan2(dir.x, dir.z), () => dir, 9);
        print(id, `${angle} deg ${sign > 0 ? 'from the canopy side' : 'from the sea side'}: board ${cm(r.boardNear)} from the wall, ${inside(r.board)}; toes' tip ${cm(r.tip)}, root ${cm(r.root)}; deepest foot point ${inside(r.deepest)}; still ${(r.moved * 1000).toFixed(1)} mm`);
        expect(r.board).toBe(-Infinity);
        expect(r.deepest).toBe(-Infinity);
        expect(r.boardNear).toBeLessThan(0.15);
        expect(r.moved).toBeLessThan(0.001);
      }
    }
    // Running along the kiosk's front (in the lanes clear of its tables), then the stick swung into it (90 deg) at a run.
    for (const { along, lane, turn } of [{ along: 1, lane: 3.05, turn: 3.4 }, { along: -1, lane: 3.75, turn: 3.7 }]) {
      const start = new Vector3(face - lane, 0, bar.z - along * 12);
      const r = await drive(id, start, along > 0 ? 0 : Math.PI, (t) => t < turn ? new Vector3(0, 0, along) : new Vector3(1, 0, 0), 10);
      print(id, `turned into the kiosk at a run (${along > 0 ? 'running toward the canopy' : 'running toward the sea'}), top ${r.fastest.toFixed(2)} m/s: board ${cm(r.boardNear)} from the wall, ${inside(r.board)}; toes' tip ${cm(r.tip)}; deepest foot point ${inside(r.deepest)}; still ${(r.moved * 1000).toFixed(1)} mm`);
      expect(r.board).toBe(-Infinity);
      expect(r.deepest).toBe(-Infinity);
      expect(r.boardNear).toBeLessThan(0.15);
      expect(r.fastest).toBeGreaterThan(3);
    }
  }, 120000);
});
