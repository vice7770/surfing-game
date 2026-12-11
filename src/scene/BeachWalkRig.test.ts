import { readFileSync } from 'node:fs';
import { Vector3 } from 'three';
import { expect, it } from 'vitest';
import { BEACH_STRIDE, BeachWalkRig, type BeachFootPlacement } from './BeachWalkRig';
import { readGlbSkeleton } from './rig/glbSkeleton';
import { BONES } from './rig/humanoidBones';

it('keeps the planted foot at the same beach coordinates as the root travels', () => {
  const { root, bones } = readGlbSkeleton(Uint8Array.from(readFileSync('public/assets/surfers/surfer1.glb')).buffer);
  const rig = new BeachWalkRig(root);
  const heightAt = (_x: number, z: number) => z * 0.06;
  const grip = new Vector3();
  const ankle = new Vector3();
  const pose = (cycle: number) => {
    const z = 17 + cycle * BEACH_STRIDE;
    root.position.set(-80, heightAt(-80, z), z);
    grip.set(-0.26, rig.carryHeight - 0.1, 0.1).add(root.position);
    rig.update(cycle, 1, grip, heightAt);
    bones.get(BONES.foot.left)!.getWorldPosition(ankle);
  };

  pose(0.2);
  const planted = ankle.clone();
  pose(0.38);
  expect(ankle.distanceTo(planted)).toBeLessThan(0.015);
});

it('retargets heel rise and toe lift while the opposite sole stays planted', () => {
  const { root, bones } = readGlbSkeleton(Uint8Array.from(readFileSync('public/assets/surfers/surfer1.glb')).buffer);
  const rig = new BeachWalkRig(root);
  const feet: Record<'left' | 'right', BeachFootPlacement> = {
    left: { x: 0.115, z: 0, heading: 0, lift: 0, pitch: 0 },
    right: { x: -0.115, z: 0, heading: 0, lift: 0, pitch: 0 },
  };
  const leftAnkle = bones.get(BONES.foot.left)!;
  const leftToe = bones.get(BONES.toe.left)!;
  const rightAnkle = bones.get(BONES.foot.right)!;
  const hips = bones.get(BONES.hips)!;
  const point = new Vector3();
  const y = (bone: typeof hips) => bone.getWorldPosition(point).y;
  const toeFromAnkle = () => y(leftToe) - y(leftAnkle);
  const pose = () => rig.update(0, 1, new Vector3(), undefined, undefined, feet);

  pose();
  const flat = toeFromAnkle();
  const neutralHips = hips.getWorldPosition(point).x;
  const support = rightAnkle.getWorldPosition(new Vector3());
  feet.left.lift = 0.06;
  feet.left.pitch = 0.2;
  pose();
  expect(toeFromAnkle()).toBeLessThan(flat - 0.01);
  expect(hips.getWorldPosition(point).x).toBeLessThan(neutralHips - 0.01);
  feet.left.pitch = -0.2;
  pose();
  expect(toeFromAnkle()).toBeGreaterThan(flat + 0.01);
  expect(rightAnkle.getWorldPosition(point).distanceTo(support)).toBeLessThan(0.005);

  feet.left.lift = feet.left.pitch = 0;
  pose();
  expect(toeFromAnkle()).toBeCloseTo(flat, 5);
});
