import { Vector3 } from 'three';
import { expect, it } from 'vitest';
import { Runoff } from './character/Runoff';
import { WaterDrips } from './WaterDrips';

const air = () => -Infinity;

it('lets go in world space, inherits motion, falls under gravity and closes at either surface', () => {
  for (const sand of [false, true]) {
    const drips = new WaterDrips();
    const runoff = new Runoff();
    const hair = runoff.body.hair;
    hair.offer(new Vector3(3, 1, 0), 1);
    hair.velocity.x = 1;
    drips.update(0, runoff, air);
    drips.update(0.15, runoff, air);
    expect(drips.mesh.geometry.drawRange.count).toBe(1);
    const positions = drips.mesh.geometry.getAttribute('position');
    const y = positions.getY(0);
    hair.point.set(-10, 4, 0);
    hair.flow = 0;
    drips.update(0.15, runoff, air);
    expect(positions.getY(0)).toBe(y);
    drips.update(0.25, runoff, air);
    expect(positions.getX(0)).toBeGreaterThan(3.08);
    expect(positions.getY(0)).toBeLessThan(y - 0.06);
    drips.update(0.3, runoff, sand ? air : () => 0.9, sand ? () => 0.9 : undefined);
    expect(drips.mesh.visible).toBe(false);
    expect(drips.mesh.geometry.drawRange.count).toBe(0);
  }
});

it('clears released water on rewind, player swap, long gaps and switching off spray', () => {
  const drips = new WaterDrips();
  const runoff = new Runoff();
  runoff.body.leftHand.offer(new Vector3(3, 1, 0), 1);
  drips.update(0, runoff, air);
  for (const t of [1, 0, 3]) {
    drips.update(t, runoff, air);
    expect(drips.mesh.visible).toBe(false);
    drips.update(t + 0.25, runoff, air);
    expect(drips.mesh.visible).toBe(true);
  }
  drips.update(3.26, new Runoff(), air);
  expect(drips.mesh.visible).toBe(false);
  drips.update(3.3, runoff, air);
  drips.update(3.5, runoff, air);
  expect(drips.mesh.visible).toBe(true);
  drips.update(3.51, undefined, air);
  expect(drips.mesh.visible).toBe(false);
});

it('keeps the same cadence across frame rates and scales it with the particle setting', () => {
  function count(fps: number, quality: 'high' | 'medium' | 'low') {
    const drips = new WaterDrips();
    const runoff = new Runoff();
    for (const outlet of runoff.outlets) outlet.offer(new Vector3(0, 3, 0), 1);
    for (let i = 0; i <= fps / 2; i++) drips.update(i / fps, runoff, air, undefined, quality);
    return drips.mesh.geometry.drawRange.count;
  }
  expect(count(120, 'high')).toBe(count(30, 'high'));
  expect(count(60, 'high')).toBeGreaterThan(count(60, 'medium'));
  expect(count(60, 'medium')).toBeGreaterThan(count(60, 'low'));
});
