import { Bone, BufferGeometry, Float32BufferAttribute, Skeleton, SkinnedMesh } from 'three';
import { expect, it } from 'vitest';
import { BONES } from '../rig/humanoidBones';
import { HairMotion } from './HairMotion';

function fixture(geo = new BufferGeometry()) {
  const head = new Bone();
  head.name = BONES.head;
  if (!geo.hasAttribute('position')) geo.setAttribute('position', new Float32BufferAttribute([
    0, 1.75, 0, 0, 1.56, 0.09, 0, 1.5, -0.07,
  ], 3));
  const mesh = new SkinnedMesh(geo);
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
  expect(b.weights).toEqual([0, 0, 0]);
  a.head.position.x = 75;
  a.hair.update(1 / 60);
  expect(a.weights).toEqual([0, 0, 0]);
  a.head.position.x += 0.1;
  a.hair.update(1);
  expect(a.weights).toEqual([0, 0, 0]);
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
