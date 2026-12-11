import { readFileSync } from 'node:fs';
import { Group, Vector3 } from 'three';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { DEFAULT_BINDINGS, type PadState } from '../game/Bindings';
import { Controls } from '../game/Controls';
import { DEFAULT_SURFER, SURFER_BODIES, type SurferBody } from '../game/SurferChoice';
import { buildBoardShape } from '../physics/boardShape';
import { BeachWalker } from './BeachWalker';
import type { BeachFootPlacement } from './BeachWalkRig';
import { BEACH_BOARD_SHAPE } from './board/beachBoardShape';
import { SkinnedSurfer } from './character/SkinnedSurfer';
import { BONES } from './rig/humanoidBones';
import { readGlbSkeleton } from './rig/glbSkeleton';

const pad = (axes: number[]): PadState => ({
  id: 'test-pad', kind: 'standard', buttons: Array.from({ length: 17 }, () => false), axes,
});

function controlsWithPads() {
  let pads: PadState[] = [];
  const controls = new Controls(() => DEFAULT_BINDINGS, { retry: vi.fn(), camera: vi.fn(), pause: vi.fn() }, {
    target: new EventTarget(), pads: () => pads,
  });
  return { controls, setPads: (next: PadState[]) => { pads = next; } };
}

function loadAvatar(id: SurferBody = DEFAULT_SURFER.body) {
  const { root, bones } = readGlbSkeleton(Uint8Array.from(readFileSync(`public/assets/surfers/${id}.glb`)).buffer);
  const group = new Group().add(root);
  vi.spyOn(SkinnedSurfer, 'load').mockResolvedValue({ group, setOutfit() {} } as unknown as SkinnedSurfer);
  return bones;
}

function gripWorld(walker: BeachWalker): Vector3 {
  const shape = BEACH_BOARD_SHAPE;
  const board = walker.group.children[0];
  const station = 0.64;
  const { width, rocker } = shape.curves;
  const grip = new Vector3(width(station) / 2 + 0.009 - shape.centerOfMass.x,
    rocker(station) - 0.038 - shape.centerOfMass.y,
    (station - 0.5) * shape.length - shape.centerOfMass.z);
  return board.localToWorld(grip);
}

describe('BeachWalker input integration', () => {
  afterEach(() => vi.restoreAllMocks());

  it('gives the carry mesh a round pin and rear hip while preserving the grip rail', () => {
    const shape = BEACH_BOARD_SHAPE;
    const ridden = buildBoardShape();
    expect(shape.curves.width(0)).toBe(0);
    expect(shape.curves.width(0.008)).toBeGreaterThan(0.045);
    expect(shape.curves.width(0.17)).toBeGreaterThan(ridden.curves.width(0.17));
    expect(shape.curves.width(0.43)).toBeCloseTo(0.4859, 4);
    expect(shape.curves.width(0.43)).toBeGreaterThan(shape.curves.width(0.5));
    expect(shape.curves.width(0.94)).toBeLessThan(ridden.curves.width(0.94));
    expect(shape.curves.thickness(0.45)).toBeCloseTo(0.0635, 4);
    expect(shape.curves.thickness(1)).toBeLessThan(ridden.curves.thickness(1));
    expect(shape.curves.rocker(1)).toBeGreaterThan(ridden.curves.rocker(1));
    expect(shape.curves.rocker(0)).toBeLessThan(ridden.curves.rocker(0));
    expect(shape.curves.width(0.64)).toBe(ridden.curves.width(0.64));
    expect(shape.curves.rocker(0.64)).toBe(ridden.curves.rocker(0.64));
  });

  it('turns from a simulated gamepad stick, keeps the carried board at the hand, and stops on neutral', async () => {
    loadAvatar();
    const walker = new BeachWalker();
    await walker.setSurfer(DEFAULT_SURFER);
    walker.reset(new Vector3(0, 0, 0));
    const { controls, setPads } = controlsWithPads();
    const terrain = { heightAt: () => 0, canWalk: () => true };
    setPads([pad([0.8, -0.6, 0, 0])]);
    controls.poll();
    const start = walker.position.clone();
    const input = new Vector3(controls.beachAxes().right, 0, controls.beachAxes().forward);
    for (let i = 0; i < 30; i += 1) walker.update(1 / 60, input, terrain);
    expect(walker.position.distanceTo(start)).toBeGreaterThan(0.2);
    expect(walker.heading).not.toBe(Math.PI);
    const hand = walker.group.getObjectByName(BONES.hand.right)!.getWorldPosition(new Vector3());
    expect(hand.distanceTo(gripWorld(walker))).toBeLessThan(0.02);

    setPads([pad([0.03, 0.02, 0, 0])]);
    controls.poll();
    const stopped = walker.position.clone();
    const facing = walker.heading;
    for (let i = 0; i < 30; i += 1) walker.update(1 / 60, new Vector3(controls.beachAxes().right, 0, controls.beachAxes().forward), terrain);
    expect(walker.position).toEqual(stopped);
    expect(walker.heading).toBe(facing);
    walker.group.getObjectByName(BONES.hand.right)!.getWorldPosition(hand);
    expect(hand.distanceTo(gripWorld(walker))).toBeLessThan(0.02);
  });

  it('combines diagonal touch directions and releases them without drift', async () => {
    loadAvatar();
    const walker = new BeachWalker();
    await walker.setSurfer(DEFAULT_SURFER);
    walker.reset(new Vector3(0, 0, 0));
    const { controls } = controlsWithPads();
    const terrain = { heightAt: () => 0, canWalk: () => true };
    controls.setBeachTouch('right', true);
    controls.setBeachTouch('forward', true);
    const diagonal = controls.beachAxes();
    expect(diagonal).toEqual({ right: 1, forward: 1 });
    for (let i = 0; i < 30; i += 1) walker.update(1 / 60, new Vector3(diagonal.right, 0, diagonal.forward), terrain);
    expect(walker.position.length()).toBeGreaterThan(0);
    controls.setBeachTouch('right', false);
    controls.setBeachTouch('forward', false);
    expect(controls.beachAxes()).toEqual({ right: 0, forward: 0 });
    const stopped = walker.position.clone();
    for (let i = 0; i < 20; i += 1) walker.update(1 / 60, new Vector3(), terrain);
    expect(walker.position.distanceTo(stopped)).toBeLessThan(1e-8);
  });

  it('keeps planted-foot state stable while stopped', async () => {
    loadAvatar();
    const walker = new BeachWalker();
    await walker.setSurfer(DEFAULT_SURFER);
    walker.reset(new Vector3(0, 0, 0));
    const terrain = { heightAt: () => 0, canWalk: () => true };
    const initial = new Vector3(walker.position.x, walker.position.y, walker.position.z);
    for (let frame = 0; frame < 180; frame += 1) {
      walker.update(1 / 60, new Vector3(1, 0, 0), terrain);
    }
    const stopped = walker.position.clone();
    for (let frame = 0; frame < 30; frame += 1) walker.update(1 / 60, new Vector3(), terrain);
    expect(walker.position.distanceTo(stopped)).toBeLessThan(1e-8);
    expect(walker.position.y).toBe(initial.y);
  });

  it('does not swing or emit a landing when the next ground cell is blocked', async () => {
    loadAvatar();
    const walker = new BeachWalker();
    await walker.setSurfer(DEFAULT_SURFER);
    walker.reset(new Vector3(0, 0, 0));
    const terrain = { heightAt: () => 0, canWalk: () => false };
    const start = walker.position.clone();
    for (let frame = 0; frame < 120; frame += 1) {
      expect(walker.update(1 / 60, new Vector3(1, 0, 0), terrain)).toEqual([]);
    }
    expect(walker.position.distanceTo(start)).toBeLessThan(1e-8);
  });

  it('pivots around the planted foot, then lands the other foot after release', async () => {
    const bones = loadAvatar();
    const walker = new BeachWalker();
    await walker.setSurfer(DEFAULT_SURFER);
    walker.reset(new Vector3(10, 0, 10));
    const terrain = { heightAt: () => 0, canWalk: () => true };
    const support = bones.get(BONES.foot.right)!;
    const planted = support.getWorldPosition(new Vector3());
    const startRoot = walker.position.clone();

    for (let frame = 0; frame < 5; frame += 1) walker.update(1 / 60, new Vector3(1, 0, 0), terrain);
    expect(walker.position.distanceTo(startRoot)).toBeGreaterThan(0.03);
    expect(support.getWorldPosition(new Vector3()).distanceTo(planted)).toBeLessThan(0.012);

    const stopped = walker.position.clone();
    const contacts = [];
    for (let frame = 0; frame < 30; frame += 1) contacts.push(...walker.update(1 / 60, new Vector3(), terrain));
    expect(walker.position).toEqual(stopped);
    expect(contacts.map((contact) => contact.side)).toEqual(['left']);
    expect(support.getWorldPosition(new Vector3()).distanceTo(planted)).toBeLessThan(0.012);
    expect(walker.update(1 / 60, new Vector3(), terrain)).toEqual([]);
  });

  it('plays both halves of the captured carry stride at walking cadence', async () => {
    const bones = loadAvatar();
    const walker = new BeachWalker();
    await walker.setSurfer(DEFAULT_SURFER);
    walker.reset(new Vector3());
    const terrain = { heightAt: () => 0, canWalk: () => true };
    const direction = new Vector3(0, 0, -1);
    const chest = bones.get(BONES.spine[1])!;
    const hand = bones.get(BONES.hand.left)!;
    const hips = bones.get(BONES.hips)!;
    const ankles = { left: bones.get(BONES.foot.left)!, right: bones.get(BONES.foot.right)! };
    const restChest = chest.quaternion.clone();
    const handPosition = new Vector3();
    const hipPosition = new Vector3();
    const leftAnkle = ankles.left.getWorldPosition(new Vector3());
    const rightAnkle = ankles.right.getWorldPosition(new Vector3());
    expect(Math.abs(leftAnkle.x - rightAnkle.x)).toBeLessThan(0.18);
    const contacts: string[] = [];
    let leftSupportGap = Infinity;
    let rightSupportGap = Infinity;
    let chestTravel = 0;
    let handMin = Infinity;
    let handMax = -Infinity;
    for (let frame = 0; frame < 60; frame += 1) {
      contacts.push(...walker.update(1 / 60, direction, terrain).map(({ side }) => side));
      chestTravel = Math.max(chestTravel, chest.quaternion.angleTo(restChest));
      walker.group.worldToLocal(hand.getWorldPosition(handPosition));
      handMin = Math.min(handMin, handPosition.z);
      handMax = Math.max(handMax, handPosition.z);
      hips.getWorldPosition(hipPosition);
      ankles.left.getWorldPosition(leftAnkle);
      ankles.right.getWorldPosition(rightAnkle);
      if (rightAnkle.y - leftAnkle.y > 0.035) leftSupportGap = Math.min(leftSupportGap, Math.abs(hipPosition.x - leftAnkle.x));
      if (leftAnkle.y - rightAnkle.y > 0.035) rightSupportGap = Math.min(rightSupportGap, Math.abs(hipPosition.x - rightAnkle.x));
    }
    expect(contacts).toEqual(['left', 'right']);
    expect(chestTravel).toBeGreaterThan(0.02);
    expect(handMax - handMin).toBeGreaterThan(0.04);
    expect(leftSupportGap).toBeLessThan(0.055);
    expect(rightSupportGap).toBeLessThan(0.055);
  });

  it.each(SURFER_BODIES.map(({ id }) => id))('keeps %s’s planted soles and board contact through reversals and stops', async (id) => {
    const bones = loadAvatar(id);
    const walker = new BeachWalker();
    await walker.setSurfer({ ...DEFAULT_SURFER, body: id });
    const ankles = { left: bones.get(BONES.foot.left)!, right: bones.get(BONES.foot.right)! };
    const restHeight = { left: ankles.left.getWorldPosition(new Vector3()).y, right: ankles.right.getWorldPosition(new Vector3()).y };
    const heightAt = (_x: number, z: number) => z * 0.06;
    const terrain = { heightAt, canWalk: () => true };
    walker.reset(new Vector3(15, heightAt(15, 15), 15));
    const placements = (walker as unknown as { feet: Record<'left' | 'right', BeachFootPlacement> }).feet;
    const board = walker.group.children[0];
    const shape = BEACH_BOARD_SHAPE;
    const centre = new Vector3().copy(shape.centerOfMass);
    const shoulder = bones.get(BONES.arm.right)!;
    const elbow = bones.get(BONES.foreArm.right)!;
    const hand = bones.get(BONES.hand.right)!;
    const point = new Vector3();

    for (const direction of [new Vector3(1, 0, 0), new Vector3(0, 0, -1), new Vector3(-1, 0, 0), new Vector3(1, 0, 0), new Vector3()]) {
      for (let frame = 0; frame < 55; frame += 1) {
        walker.update(1 / 60, direction, terrain);
        for (const side of ['left', 'right'] as const) {
          const { x, z, lift } = placements[side];
          if (lift > 0) continue;
          const ankle = ankles[side].getWorldPosition(new Vector3());
          expect(ankle.distanceTo(new Vector3(x, heightAt(x, z) + restHeight[side], z))).toBeLessThan(0.012);
        }
        const wrist = hand.getWorldPosition(new Vector3());
        expect(wrist.distanceTo(gripWorld(walker))).toBeLessThan(0.012);
        const upper = shoulder.getWorldPosition(new Vector3());
        const middle = elbow.getWorldPosition(new Vector3());
        for (const [from, to] of [[upper, middle], [middle, wrist]]) {
          for (let sample = 0; sample <= 10; sample += 1) {
            board.worldToLocal(point.copy(from).lerp(to, sample / 10)).add(centre);
            const station = point.z / shape.length + 0.5;
            if (station < 0 || station > 1 || Math.abs(point.x) > shape.curves.width(station) / 2 - 0.025) continue;
            const bottom = shape.curves.rocker(station);
            expect(point.y <= bottom || point.y >= bottom + shape.curves.thickness(station)).toBe(true);
          }
        }
      }
    }
  });
});
