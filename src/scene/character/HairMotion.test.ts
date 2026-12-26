import { Bone, BufferGeometry, Float32BufferAttribute, Skeleton, SkinnedMesh, Vector3 } from 'three';
import { expect, it } from 'vitest';
import { BONES } from '../rig/humanoidBones';
import { HairMotion } from './HairMotion';

function fixture(geo = new BufferGeometry(), materialName = '') {
  const head = new Bone();
  head.name = BONES.head;
  if (!geo.hasAttribute('position')) geo.setAttribute('position', new Float32BufferAttribute([
    0, 1.75, 0, 0, 1.56, 0.09, 0, 1.5, -0.07,
  ], 3));
  const mesh = new SkinnedMesh(geo);
  if (!Array.isArray(mesh.material)) mesh.material.name = materialName;
  mesh.bind(new Skeleton([head]));
  const hair = new HairMotion([mesh], 1.64);
  return { mesh, head, hair, weights: mesh.morphTargetInfluences! };
}

it('anchors the crown and temples, lags on a turn and settles after a stop', () => {
  const { mesh, head, hair, weights } = fixture();
  const side = mesh.geometry.morphAttributes.position![0];
  expect([side.getX(0), side.getX(1), side.getX(2)]).toEqual([0, 0, 1]);
  hair.atTime(1);
  head.rotation.y = Math.PI / 3;
  hair.atTime(1 + 1 / 60);
  expect(weights[0]).toBeGreaterThan(0.005);
  expect(Math.hypot(...weights)).toBeLessThan(0.04);
  const once = weights.slice();
  hair.atTime(1 + 1 / 60);
  expect(weights).toEqual(once);
  for (let frame = 2; frame <= 60; frame++) hair.atTime(1 + frame / 60);
  expect(Math.hypot(...weights)).toBeLessThan(0.00001);
});

it('shares bend geometry but keeps independent motion and drops it on teleports and pauses', () => {
  const a = fixture(), b = fixture(a.mesh.geometry);
  a.hair.update(0);
  a.head.position.x = 0.05;
  a.hair.update(1 / 60);
  expect(a.weights[0]).toBeLessThan(-0.005);
  expect(b.weights).toEqual(Array(8).fill(0));
  a.head.position.x = 75;
  a.hair.update(1 / 60);
  expect(a.weights).toEqual(Array(8).fill(0));
  a.head.position.x += 0.1;
  a.hair.update(1);
  expect(a.weights).toEqual(Array(8).fill(0));
});

it('keeps the same swing at 30, 60 and 120 fps', () => {
  const turns = [30, 60, 120].map(fps => {
    const { head, hair, weights } = fixture();
    hair.update(0);
    for (let i = 1; i <= fps / 2; i++) {
      head.rotation.y = 1.6 * i / fps;
      hair.update(1 / fps);
    }
    return weights[0];
  });
  expect(turns[0]).toBeCloseTo(turns[1], 4);
  expect(turns[0]).toBeCloseTo(turns[2], 4);
});

it('lets dry locks catch the wind and wet locks hang lower, with the ends buoyant under water', () => {
  function settled(wind: number, wet: number, under: number) {
    const { hair, weights } = fixture();
    hair.environment(wind, wet, under);
    for (let frame = 0; frame < 120; frame++) hair.update(1 / 60);
    return weights;
  }
  const dry = settled(-6, 0, 0);
  const wet = settled(-6, 1, 0);
  const under = settled(-6, 1, 1);
  expect(dry[1]).toBeLessThan(-0.006);
  expect(Math.abs(wet[1])).toBeLessThan(Math.abs(dry[1]) / 2);
  expect(wet[2]).toBeLessThan(dry[2]);
  expect(under[2]).toBeGreaterThan(0);
  expect(under[1]).toBeCloseTo(0, 5);
  expect(settled(6, 0, 0)[1]).toBeGreaterThan(0);
  expect(Math.abs(dry[4])).toBeGreaterThan(0);
  expect(Math.abs(dry[4])).toBeLessThan(Math.abs(dry[1]));
});

it('keeps the crown fixed through both bends and avoids pegging the ends at cruising speed', () => {
  const { hair, weights, mesh, head } = fixture();
  for (const target of mesh.geometry.morphAttributes.position!) {
    expect([target.getX(0), target.getY(0), target.getZ(0)]).toEqual([0, 0, 0]);
  }
  for (let frame = 0; frame < 120; frame++) {
    head.position.z = frame * 6 / 60;
    hair.update(1 / 60);
  }
  expect(weights[1]).toBeGreaterThan(-0.032);
  expect(weights[1]).toBeLessThan(-0.004);
});

it('separates dry tips, gathers wet locks and moves the highlights without moving the roots', () => {
  const geo = new BufferGeometry();
  geo.setAttribute('position', new Float32BufferAttribute([0, 1.75, 0, -0.07, 1.5, -0.08, 0.07, 1.5, -0.08], 3));
  geo.setAttribute('normal', new Float32BufferAttribute([0, 1, 0, 0, 0, -1, 0, 0, -1], 3));
  const { hair, weights } = fixture(geo);
  hair.environment(6, 0, 0);
  for (let i = 0; i < 60; i++) hair.update(1 / 60);
  expect(weights[6]).toBeGreaterThan(0);
  expect(Math.abs(weights[7])).toBeGreaterThan(0);
  const fan = geo.morphAttributes.position![6];
  expect(fan.getX(1)).toBeCloseTo(-fan.getX(2));
  expect(geo.morphAttributes.normal![1].getY(1)).toBeLessThan(0);
  for (const normal of geo.morphAttributes.normal!) expect(normal.getY(0)).toEqual(0);
  hair.environment(6, 1, 0);
  for (let i = 0; i < 60; i++) hair.update(1 / 60);
  expect(weights[6]).toBeLessThan(0);
  hair.reset();
  expect(weights).toEqual(Array(8).fill(0));
});

it('preserves the wet curl shape through wind, drying, pauses and shared geometry', () => {
  const geo = new BufferGeometry();
  geo.setAttribute('uv', new Float32BufferAttribute([25.5, 1, 25.5, 0, 61.2, 0], 2));
  geo.setAttribute('normal', new Float32BufferAttribute([0, 1, 0, 0, 0, 1, 0, 0, -1], 3));
  const shape = new Float32BufferAttribute([0, 0, 0, 0.01, -0.02, 0, 0, -0.01, 0], 3);
  const tilt = new Float32BufferAttribute([0, 0, 0, 0.15, 0, 0, 0, 0.04, 0], 3);
  geo.morphTargetsRelative = true;
  geo.morphAttributes.position = [shape];
  geo.morphAttributes.normal = [tilt];
  const a = fixture(geo), b = fixture(geo);
  expect(geo.morphAttributes.position).toHaveLength(9);
  expect(geo.morphAttributes.position[8]).toBe(shape);
  expect(geo.morphAttributes.normal[8]).toBe(tilt);
  const bend = geo.morphAttributes.position[0];
  expect(bend.getX(0)).toBe(0);
  expect(bend.getX(1)).toBeGreaterThan(0);
  expect(bend.getX(1)).toBeLessThan(bend.getX(2));

  a.hair.update(0);
  a.hair.environment(4, 1, 1);
  a.hair.update(1 / 60);
  expect(a.weights[8]).toBeGreaterThan(0);
  expect(a.weights[8]).toBeLessThan(0.5);
  for (let i = 0; i < 60; i++) a.hair.update(1 / 60);
  expect(a.weights[8]).toBeCloseTo(1, 3);
  expect(b.weights).toEqual(Array(9).fill(0));
  a.hair.update(1);
  expect(a.weights.slice(0, 8)).toEqual(Array(8).fill(0));
  expect(a.weights[8]).toBe(1);
  a.hair.environment(4, 0, 0);
  for (let i = 0; i < 60; i++) a.hair.update(1 / 60);
  expect(a.weights[8]).toBeCloseTo(0, 3);
  expect(a.weights[1]).toBeGreaterThan(0);
  a.hair.reset();
  expect(a.weights).toEqual(Array(9).fill(0));
});

it('limits wind displacement for the shorter cuts and keeps each pair of layers together', () => {
  function tip(name: string) {
    const geo = new BufferGeometry();
    geo.setAttribute('uv', new Float32BufferAttribute([1, 1, 1, 0.5, 1, 0], 2));
    geo.morphTargetsRelative = true;
    geo.morphAttributes.position = [new Float32BufferAttribute(new Float32Array(9), 3)];
    fixture(geo, name);
    return geo.morphAttributes.position[0].getX(2);
  }
  const short = tip('Human.coils'), long = tip('Human.sidesweep');
  expect(short).toBeGreaterThan(0);
  expect(short).toBeLessThan(long);
  expect(long).toBeLessThan(tip('Human.curls'));
  expect(short).toBe(tip('Human.coilsFine'));
  expect(long).toBe(tip('Human.sidesweepFine'));
});

it('keeps a hanging tail out of the back when the head is tilted up, and leaves it alone when it is not', () => {
  const spine = new Bone(), head = new Bone();
  spine.name = BONES.spine[2];
  head.name = BONES.head;
  spine.position.y = 1.3;
  head.position.y = 0.3;
  spine.add(head);
  spine.updateMatrixWorld(true);
  const skeleton = new Skeleton([spine, head]);
  const heights = [1.7, 1.64, 1.6, 1.56, 1.52, 1.48, 1.45];
  const tail = new BufferGeometry();
  tail.setAttribute('position', new Float32BufferAttribute(heights.flatMap((y) => [0, y, -0.13]), 3));
  tail.setAttribute('color', new Float32BufferAttribute(heights.flatMap((_, i) => [0.5, 0, 0.5, i / 6]), 4));
  const flat = new BufferGeometry();
  flat.setAttribute('position', new Float32BufferAttribute(Array.from({ length: 60 }, (_, i) => [0, 1 + i / 100, -0.1]).flat(), 3));
  const mesh = new SkinnedMesh(tail), back = new SkinnedMesh(flat);
  if (!Array.isArray(mesh.material)) mesh.material.name = 'People.tied';
  mesh.bind(skeleton);
  back.bind(skeleton);
  const hair = new HairMotion([mesh], 1.64, [back]);
  const weights = mesh.morphTargetInfluences!;
  hair.update(0);
  expect(Math.hypot(...weights)).toBe(0);
  const end = () => {
    const at = new Vector3(0, 1.45, -0.13);
    mesh.geometry.morphAttributes.position!.forEach((target, k) => at.addScaledVector(new Vector3().fromBufferAttribute(target, 6), weights[k]));
    return at.applyMatrix4(skeleton.boneInverses[1]).applyMatrix4(head.matrixWorld);
  };
  head.rotation.x = -0.5;
  spine.updateMatrixWorld(true);
  // Without the back the end would lie 4 cm inside it.
  expect(new Vector3(0, -0.15, -0.13).applyMatrix4(head.matrixWorld).z).toBeGreaterThan(-0.07);
  for (let i = 0; i < 90; i++) hair.update(1 / 60);
  expect(end().z).toBeLessThan(-0.1);
  expect(end().z).toBeGreaterThan(-0.13);
});
