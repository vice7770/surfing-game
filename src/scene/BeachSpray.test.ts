import { expect, it } from 'vitest';
import { BeachSpray } from './BeachSpray';
import { BeachRipples } from './water/beachRipples';

const hit = { x: 4, z: 2, heading: 0.6, length: 0.24, side: 'left' } as const;

it('lifts drops from the wash, respects the particle setting and settles on a stop', () => {
  const beachRipples = new BeachRipples();
  const water = { beachRipples, beachDepthAt: () => 0.055 };
  const spray = new BeachSpray();
  const { mesh } = spray;
  const bed = () => 0.6;
  spray.update(water, bed, 'high');
  expect(mesh.visible).toBe(false);
  beachRipples.stamp(hit, 0.055);
  beachRipples.advance(0.08, hit);
  spray.update(water, bed, 'low');
  expect(mesh.visible).toBe(true);
  const low = mesh.geometry.drawRange.count;
  spray.update(water, bed, 'high');
  expect(mesh.geometry.drawRange.count).toBeGreaterThan(low);
  const points = mesh.geometry.getAttribute('position');
  for (let k = 0; k < mesh.geometry.drawRange.count; k++) {
    expect(points.getY(k)).toBeGreaterThan(0.655);
    expect(points.getY(k)).toBeLessThan(0.8);
    expect(Math.hypot(points.getX(k) - hit.x, points.getZ(k) - hit.z)).toBeLessThan(0.3);
  }
  beachRipples.advance(0.52, hit);
  spray.update(water, bed, 'high');
  expect(mesh.visible).toBe(false);
});

it('does not throw spray out of the thin draining film or a cleared trail', () => {
  const beachRipples = new BeachRipples();
  const spray = new BeachSpray();
  beachRipples.stamp(hit, 0.025);
  beachRipples.advance(0.06, hit);
  spray.update({ beachRipples, beachDepthAt: () => 0.002 }, () => 0, 'high');
  expect(spray.mesh.visible).toBe(false);
  beachRipples.clear();
  beachRipples.stamp(hit, 0.004);
  beachRipples.advance(0.06, hit);
  // A later wave cannot turn an earlier damp step into an airborne splash.
  spray.update({ beachRipples, beachDepthAt: () => 0.04 }, () => 0, 'high');
  expect(spray.mesh.visible).toBe(false);
});
