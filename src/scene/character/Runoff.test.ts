import { Float32BufferAttribute, type SkinnedMesh } from 'three';
import { expect, it } from 'vitest';
import { createBoardMesh } from '../BoardMesh';
import { BEACH_BOARD_SHAPE } from '../board/beachBoardShape';
import { BONES } from '../rig/humanoidBones';
import { Runoff } from './Runoff';
import { SurferWetness } from './SurferWetness';
import { fakeGltfScene } from './testSurferScene';

const air = () => -Infinity;

it('separates live foot contact from retained hair, hand and outfit water', () => {
  const scene = fakeGltfScene();
  const body = scene.getObjectByName('LOD0') as SkinnedMesh;
  const hair = scene.getObjectByName('Human.ponytail01') as SkinnedMesh;
  const index = (name: string) => body.skeleton.bones.findIndex(b => b.name === name);
  const bones = body.geometry.getAttribute('skinIndex');
  bones.setX(0, index(BONES.fingers.right[2][0]));
  bones.setX(2, index(BONES.foot.left));
  const coverage = new Float32BufferAttribute(new Float32Array(12).fill(-0.2), 4);
  coverage.setX(1, 0.013);
  body.geometry.setAttribute('outfitCoverage', coverage);
  const wet = new SurferWetness([body], [hair]);
  const pose = () => scene.updateMatrixWorld(true);
  const { runoff } = wet;
  wet.update(0, () => 2, pose);
  expect(runoff.soaking).toEqual({ left: 1, right: 0 });
  expect(runoff.outlets.every(o => o.flow === 0)).toBe(true);
  wet.update(0.1, air, pose);
  expect(runoff.soaking.left).toBe(0);
  expect(runoff.body.rightHand.flow).toBeGreaterThan(0.9);
  expect(runoff.body.leftHand.flow).toBe(0);
  expect(runoff.body.leftArm.flow).toBeGreaterThan(0.9);
  expect(runoff.body.hair.point.y).toBeCloseTo(0.3);
  coverage.setX(1, -0.2);
  wet.body.bindRunoff();
  wet.update(0.2, air, pose);
  expect(runoff.body.leftArm.flow).toBe(0);
  wet.update(32, air, pose);
  expect(runoff.outlets.every(o => o.flow === 0)).toBe(true);
  expect(wet.hair!.moisture).toBeGreaterThan(0);
  wet.dispose();
});

it('releases water only from the exposed lower rail and forgets a removed board', () => {
  const runoff = new Runoff();
  const board = createBoardMesh(BEACH_BOARD_SHAPE);
  board.rotation.z = Math.PI / 2;
  board.position.set(6, 1, 2);
  const sample = (height: number) => {
    runoff.begin();
    runoff.finish(0.1, board, () => height);
    return runoff.outlets.filter(o => o.flow > 0);
  };
  expect(sample(0)).toHaveLength(0);
  expect(sample(1.5)).toHaveLength(0);
  const dripping = sample(0);
  expect(dripping.length).toBeGreaterThan(1);
  for (const outlet of dripping) {
    expect(outlet.point.y).toBeLessThan(1);
    expect(outlet.point.x).toBeCloseTo(6, 0);
  }
  board.rotation.z = -Math.PI / 2;
  expect(sample(0).every(o => o.point.y < 1)).toBe(true);
  board.visible = false;
  expect(sample(0)).toHaveLength(0);
  board.visible = true;
  expect(sample(0)).toHaveLength(0);
});
