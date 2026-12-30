import { readFileSync } from 'node:fs';
import { Group, Quaternion, Vector3, type SkinnedMesh } from 'three';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { DEFAULT_SURFER, SURFER_BODIES, sexOf, type SurferBody } from '../../game/SurferChoice';
import { BeachWalker, type BeachWalkerTerrain } from '../BeachWalker';
import { SkinnedSurfer } from '../character/SkinnedSurfer';
import { readSurfer } from '../character/surferTestSupport';
import { readGlbSkeleton } from '../rig/glbSkeleton';
import { halfTurn, twistAbout } from '../rig/armTwist';
import { BONES } from '../rig/humanoidBones';
import type { GivingSand } from '../sand/DeepSand';
import { boardAtRest, boardHeight, givesUnder, type LaidInSand } from '../sand/sandStamps';
import { boardPoint, PRESS } from './boardOnSand';
import { canSitAt } from './sitPlace';
import { SitRest } from './sitRest';
import { createSitPose, SIDES, SitBody } from './SitBody';
import { sitRun, type SitFrame, type SitRun } from './sitLab';
import { SIT } from './sitPlan';

const FLAT: BeachWalkerTerrain = { heightAt: () => 0, canWalk: () => true, firmnessAt: () => 0, sea: 0 };
const DT = 1 / 60;
const DEG = Math.PI / 180;

async function walkerFor(body: SurferBody = 'surfer1', sits = true): Promise<BeachWalker> {
  const { root } = readGlbSkeleton(Uint8Array.from(readFileSync(`public/assets/surfers/new/${body}.glb`)).buffer);
  vi.spyOn(SkinnedSurfer, 'load').mockResolvedValue({ group: new Group().add(root), setOutfit() {} } as unknown as SkinnedSurfer);
  const walker = new BeachWalker('run', 'human', sits);
  await walker.setSurfer({ ...DEFAULT_SURFER, body });
  return walker;
}

const run = (walker: BeachWalker, how: SitRun, terrain = FLAT) => sitRun(walker, terrain, { dt: DT, ...how });
const states = (frames: readonly SitFrame[]) => frames.map((f) => f.state).filter((s, i, all) => s !== all[i - 1]);

/** Every bone, the board and the walker's place, to the last digit. */
function drawn(walker: BeachWalker): number[] {
  walker.group.updateMatrixWorld(true);
  const all: number[] = [];
  walker.group.traverse((object) => all.push(...object.matrixWorld.elements));
  return all;
}

afterEach(() => { vi.restoreAllMocks(); });

describe('sitting down on the beach (?beachSit=on)', () => {
  it('is not there without the switch, and until the press the walk is the same to the last digit', async () => {
    const today = await walkerFor('surfer1', false);
    const trial = await walkerFor('surfer1', true);
    expect(today.sitting).toBeUndefined();
    const stick = new Vector3();
    for (let i = 0; i < 400; i += 1) {
      stick.set(0, 0, i < 60 ? 0 : i < 160 ? 0.4 : i < 280 ? 1 : 0).applyAxisAngle(new Vector3(0, 1, 0), i / 200);
      for (const walker of [today, trial]) walker.update(DT, stick, FLAT);
      if (i % 20 === 0) expect(drawn(trial)).toEqual(drawn(today));
    }
  }, 30000);

  it('goes from standing to sitting, and at the next press up again and on with the walk', async () => {
    for (const { id } of SURFER_BODIES) {
      const walker = await walkerFor(id);
      const frames = run(walker, { press: [0, 7], stick: [[11.4, 13]], seconds: 13 });
      expect(states(frames)).toEqual(['settle', 'down', 'seated', 'up', 'walk']);
      const up = frames.find((f) => f.state === 'up')!.time;
      expect(frames.find((f) => f.time > up && f.state === 'walk')!.time - up).toBeCloseTo(SIT.up, 1);
      expect(walker.runner!.speed).toBeGreaterThan(0.3);
    }
  }, 60000);

  it('reaches its end from any step of a walk and a run', async () => {
    const walker = await walkerFor('surfer4');
    for (const pace of [0.45, 1]) {
      for (let i = 0; i < 6; i += 1) {
        const frames = run(walker, { pace, walk: 2 + i * 0.17, heading: i * 0.9, seconds: 9 });
        expect(states(frames), `pace ${pace}, step ${i}`).toEqual(['settle', 'down', 'seated']);
        // They face the sea, within what people call facing it.
        const off = walker.heading - Math.round(walker.heading / (2 * Math.PI)) * 2 * Math.PI;
        expect(Math.abs(off)).toBeLessThan(31 * DEG);
      }
    }
  }, 60000);

  it('keeps every joint within a person’s reach and pace', async () => {
    // Degrees from, to, and degrees a second.
    const most: Record<string, [number, number, number]> = {
      back: [0, 65, 260], neck: [0, 72, 320], knee: [0, 155, 400], hip: [0, 134, 400], ankle: [-50, 42, 400], elbow: [0, 146, 750], shoulder: [0, 150, 700],
    };
    for (const { id } of SURFER_BODIES) {
      const frames = run(await walkerFor(id), { press: [0, 6], seconds: 10.5 });
      for (const name of Object.keys(frames[0].angles)) {
        const limits = most[name.split(' ').pop()!];
        if (!limits) continue;
        const angles = frames.map((f) => f.angles[name]);
        expect(Math.min(...angles), `${id} ${name}`).toBeGreaterThanOrEqual(limits[0]);
        expect(Math.max(...angles), `${id} ${name}`).toBeLessThanOrEqual(limits[1]);
        expect(Math.max(...angles.slice(1).map((a, i) => Math.abs(a - angles[i]) / DT)), `${id} ${name}'s pace`).toBeLessThan(limits[2]);
      }
    }
  }, 90000);

  it('turns no thigh round in its shorts and no shin in its knee', async () => {
    for (const { id } of SURFER_BODIES) {
      const { bones } = readGlbSkeleton(Uint8Array.from(readFileSync(`public/assets/surfers/new/${id}.glb`)).buffer);
      const frames = run(await walkerFor(id), { press: [0, 6], seconds: 10.5 }).filter((f) => f.state !== 'walk' && f.state !== 'settle');
      for (const side of SIDES) {
        const names = [BONES.upLeg[side], BONES.leg[side], BONES.foot[side]];
        for (const [i, most, pace] of [[0, 90, 420], [1, 9, 60]] as const) {
          const undo = bones.get(names[i])!.quaternion.clone().invert();
          const along = bones.get(names[i + 1])!.position.clone().normalize();
          const twists = frames.map((f) => halfTurn(twistAbout(undo.clone().multiply(f.turns[side][i]), along)) / DEG);
          expect(Math.max(...twists.map(Math.abs)), `${id} ${names[i]}`).toBeLessThan(most);
          expect(Math.max(...twists.slice(1).map((a, k) => Math.abs(a - twists[k]) / DT)), `${id} ${names[i]}'s pace`).toBeLessThan(pace);
        }
      }
    }
  }, 90000);

  it('sits on the skin it has: the seat’s lowest point under the hip joints is the body’s own', async () => {
    for (const { id } of SURFER_BODIES) {
      const group = new Group().add(await readSurfer(`public/assets/surfers/new/${id}.glb`));
      const body = new SitBody(group, sexOf(id));
      body.stand(0, 0, 0, 0);
      const pose = createSitPose();
      pose.hips.set(0, 1, 0);
      Object.assign(pose, { tip: SIT.seat.tip * DEG, bend: SIT.seat.bend * DEG });
      for (const side of SIDES) {
        const way = side === 'left' ? 1 : -1;
        // The feet as the walk leaves them, 6 degrees out.
        Object.assign(pose.feet[side], { x: way * 0.087, z: SIT.seat.behind * (body.thigh + body.shank), ground: 0.9, heading: way * 0.1 });
        pose.knees[side] = 9 * DEG;
      }
      body.draw(pose);
      group.updateMatrixWorld(true);
      let low = Infinity;
      const at = new Vector3();
      group.traverse((object) => {
        const mesh = object as SkinnedMesh;
        if (!mesh.isSkinnedMesh) return;
        for (let i = 0; i < mesh.geometry.getAttribute('position').count; i += 1) {
          mesh.getVertexPosition(i, at).applyMatrix4(mesh.matrixWorld);
          if (Math.abs(at.z) < 0.16 && Math.abs(at.x) < 0.2) low = Math.min(low, at.y);
        }
      });
      expect(Math.abs(1 - low - body.seat), id).toBeLessThan(0.003);
    }
  }, 60000);

  it('stands on its feet: no sole on the sand slides', async () => {
    const frames = run(await walkerFor('surfer2'), { press: [0, 6], seconds: 10.5 });
    const moving = frames.slice(frames.findIndex((f) => f.state === 'down'));
    for (const side of SIDES) {
      const ankles = moving.map((f) => f.at.get(BONES.foot[side])!);
      const low = Math.min(...ankles.map((a) => a.y));
      let slid = 0;
      ankles.forEach((is, i) => {
        const was = ankles[i - 1];
        if (i && was.y < low + 0.002 && is.y < low + 0.002) slid = Math.max(slid, Math.hypot(is.x - was.x, is.z - was.z));
      });
      expect(slid).toBeLessThan(0.002);
    }
  }, 30000);

  it('turns round where it is when the stick is pushed on the way down, and sits first once the hips are going', async () => {
    const walker = await walkerFor('surfer3');
    for (const at of [0.5, 1, 1.6, 2.2]) {
      const frames = run(walker, { stick: [[at, 9]], seconds: 9 });
      expect(states(frames), `stick at ${at}`).toEqual(['settle', 'down', 'walk']);
    }
    const late = run(walker, { stick: [[3.2, 14]], seconds: 14 });
    expect(states(late)).toEqual(['settle', 'down', 'seated', 'up', 'walk']);
    const twice = run(walker, { press: [0, 0.4], seconds: 9 });
    expect(states(twice)).toEqual(['settle', 'down', 'walk']);
  }, 60000);

  it('never jumps: the body goes on from where it was, whatever is pressed', async () => {
    const walker = await walkerFor('surfer5');
    for (const how of [{ press: [0, 6], stick: [[10.2, 12]] }, { stick: [[1.3, 9]] }, { press: [0, 0.9, 1.4] }, { pace: 1, walk: 2.3, press: [0, 8.5] }] as Partial<SitRun>[]) {
      // The run and the walk are the walk's own business.
      const all = run(walker, { seconds: 13, ...how });
      const frames = all.slice(all.findIndex((f) => f.state === 'down') - 1);
      for (const name of [BONES.hips, BONES.head, BONES.hand.left, BONES.hand.right, BONES.leg.left, BONES.leg.right]) {
        const fast = frames.slice(1).map((f, i) => f.at.get(name)!.distanceTo(frames[i].at.get(name)!) / DT);
        const most = Math.max(...fast);
        expect(most, `${name} at ${frames[fast.indexOf(most) + 1].time.toFixed(2)} (${frames[fast.indexOf(most) + 1].state}), ${JSON.stringify(how)}`).toBeLessThan(6);
      }
    }
  }, 60000);

  it('sits only on open, even sand, dry or damp, out of the water', () => {
    const at = (terrain: Partial<BeachWalkerTerrain>, depth: (x: number, z: number) => number = () => 0, wet = 0) => canSitAt({ ...FLAT, ...terrain }, 0, 0, 0, { depth, wet: () => wet });
    expect(at({})).toBe(true);
    expect(at({ heightAt: (x, z) => 0.05 * z + 0.03 * x })).toBe(true);
    expect(at({ heightAt: (_, z) => 0.3 * z })).toBe(false);
    expect(at({ heightAt: (_, z) => 0.12 * Math.sin(z * 4) })).toBe(false);
    expect(at({ canWalk: (_, z) => z < 1 })).toBe(false);
    expect(at({ obstacleAt: (x) => x < -1.5 })).toBe(false);
    expect(at({ firmnessAt: () => 1 }, undefined, 0.6)).toBe(true);
    expect(at({}, undefined, 0.97)).toBe(false);
    expect(at({}, (_, z) => z - 0.9)).toBe(false);
  });

  it('gets up with the board when the wash comes', async () => {
    const walker = await walkerFor('surfer1');
    let time = 0;
    // From 8 s on a wash runs in from the sea, 1 m/s.
    const comes = (_: number, z: number) => (time > 8 && z > 5 - (time - 8) ? 0.03 : 0);
    walker.reset(new Vector3());
    walker.heading = 0;
    walker.runner!.reset(walker.position, 0);
    walker.sitting!.press({ depth: comes, wet: () => 0 });
    const seen: string[] = [];
    for (; time < 17; time += DT) {
      walker.update(DT, new Vector3(), FLAT);
      seen.push(walker.sitting!.state);
    }
    expect(seen.filter((s, i) => s !== seen[i - 1])).toEqual(['settle', 'down', 'seated', 'up', 'walk']);
  }, 30000);

  it('shoves the board 8 cm toward the sea as it is pressed in, and picks it up nose first, the fins last out of their cuts', async () => {
    for (const { id } of SURFER_BODIES) {
      const frames = run(await walkerFor(id), { press: [0, 6], seconds: 10.5 });
      const at = (f: SitFrame, s: number, under = 0) => boardPoint(s, 0, 0, new Vector3()).add(new Vector3(0, -under, 0)).applyMatrix4(f.board);
      const pressing = frames.filter((f) => f.state === 'down' && f.t >= SIT.laid && f.t <= SIT.bedded + 2 * DT);
      const way = at(pressing[pressing.length - 1], 0.05).sub(at(pressing[0], 0.05));
      expect(way.z, id).toBeCloseTo(0.08, 2);
      expect(Math.abs(way.x), id).toBeLessThan(0.005);
      const up = frames.filter((f) => f.state === 'up');
      const from = (s: number) => at(up[0], s).y;
      const nose = up.findIndex((f) => at(f, 0.95).y > from(0.95) + 0.05);
      const tail = up.findIndex((f) => at(f, 0.05).y > from(0.05) + 0.05);
      expect(tail - nose, id).toBeGreaterThan(0.2 / DT);
      // The tail keeps its place till the nose is well up.
      const well = up.find((f) => at(f, 0.95).y > from(0.95) + 0.3)!;
      expect(Math.hypot(at(well, 0.05).x - at(up[0], 0.05).x, at(well, 0.05).z - at(up[0], 0.05).z), id).toBeLessThan(0.02);
    }
  }, 60000);

  it('leaves its prints in the giving sand: the seat, the hand and the board', async () => {
    const laid: LaidInSand[] = [];
    let boards = 0;
    const sand = {
      under: () => ({ firm: 0, water: 0 }), press() {}, lay: (body: LaidInSand) => { laid.push({ ...body }); }, layBoard: () => { boards += 1; },
      gives: (kind: LaidInSand['kind'], newtons: number) => givesUnder(kind, newtons, 0),
      boardAtRest: (deckDown: boolean, _x: number, _z: number, push?: { force: number; along: number }) => boardAtRest(deckDown, 0, push),
      boardHeight: (deckDown: boolean, pitch: number, _x: number, _z: number, newtons: number) => boardHeight(deckDown, pitch, 0, newtons),
    } as unknown as GivingSand;
    const walker = await walkerFor('surfer3');
    const frames = run(walker, { press: [0, 6], seconds: 10.5 }, { ...FLAT, sand });
    expect(states(frames)).toEqual(['settle', 'down', 'seated', 'up', 'walk']);
    const deepest = (kind: string) => Math.max(...laid.filter((b) => b.kind === kind).map((b) => b.depth));
    expect(deepest('seat')).toBeCloseTo(givesUnder('seat', 550, 0), 2);
    expect(deepest('hand')).toBeGreaterThan(0.6 * givesUnder('hand', 150, 0));
    expect(deepest('hand')).toBeLessThan(1.6 * givesUnder('hand', 150, 0));
    // The right hand's fingers go a little under the board's far rail to pick it up.
    expect(Math.max(0, ...laid.filter((b) => b.kind === 'hand' && b.side === 'right').map((b) => b.depth))).toBeLessThan(0.02);
    expect(boards).toBeGreaterThan(300);
    // The board lies as its weight and the arms' have left it: on its fins, the nose a little down.
    const seated = frames.find((f) => f.state === 'seated')!.board;
    const nose = new Vector3(0, 0, 1).applyQuaternion(new Quaternion().setFromRotationMatrix(seated));
    expect(Math.asin(nose.y)).toBeCloseTo(boardAtRest(false, 0, { force: PRESS.force, along: PRESS.nose }).pitch, 2);
  }, 30000);
});

describe('sitting still', () => {
  it('breathes, looks about and shifts, never the same stretch twice, and never fast', () => {
    const rest = new SitRest(12.3, 0);
    const look: number[] = [];
    let [was, leans, wide, fast, bent] = [0, 0, 0, 0, 0];
    for (let i = 0; i < 600 / DT; i += 1) {
      const pose = rest.step(DT);
      wide = Math.max(wide, Math.abs(pose.look));
      fast = Math.max(fast, Math.abs(pose.look - was) / DT);
      bent = Math.max(bent, Math.abs(pose.side) + Math.abs(pose.bend));
      leans = Math.max(leans, pose.lean);
      was = pose.look;
      if (i % 60 === 0) look.push(pose.look);
    }
    expect(wide).toBeLessThan(75 * DEG);
    expect(fast).toBeLessThan(130 * DEG);
    expect(bent).toBeLessThan(20 * DEG);
    expect(leans).toBe(1);
    // No 20 s of it look like any other 20 s.
    let closest = Infinity;
    for (let a = 0; a + 20 < look.length; a += 5) {
      for (let b = a + 20; b + 20 < look.length; b += 1) {
        let off = 0;
        for (let i = 0; i < 20; i += 1) off = Math.max(off, Math.abs(look[a + i] - look[b + i]));
        closest = Math.min(closest, off);
      }
    }
    expect(closest).toBeGreaterThan(0.05);
  });
});
