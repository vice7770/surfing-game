import { type DataTexture, Matrix4 } from 'three';
import { describe, expect, it } from 'vitest';
import { BeachFootprints } from './BeachFootprints';

const contact = (x: number, z: number) => ({ side: 'left' as const, x, z, heading: 0, length: 0.24 });

describe('BeachFootprints', () => {
  it('keeps a covered print fading after the water retreats', () => {
    const prints = new BeachFootprints(1);
    prints.stamp(contact(0, 0), () => 0, 0);
    const opacity = prints.object.geometry.getAttribute('printOpacity');
    const dryOpacity = opacity.getX(0);
    prints.update(0.1, () => 0.004);
    expect(opacity.getX(0)).toBe(dryOpacity);
    prints.update(0.1, () => 0.1);
    const washedOpacity = opacity.getX(0);
    expect(washedOpacity).toBeLessThan(dryOpacity);
    prints.update(0.1, () => 0);
    expect(opacity.getX(0)).toBeLessThan(washedOpacity);
    prints.update(3, () => 0);
    expect(prints.activeCount).toBe(0);
    expect(prints.object.visible).toBe(false);
    prints.dispose();
  });

  it('recycles the oldest impression in one bounded batch', () => {
    const prints = new BeachFootprints(2);
    prints.stamp(contact(0, 0), () => 0, 0);
    prints.stamp(contact(1, 0), () => 0, 1);
    prints.stamp(contact(2, 0), () => 0, 1);
    expect(prints.activeCount).toBe(2);
    expect(prints.object.count).toBe(2);
    const matrix = new Matrix4();
    prints.object.getMatrixAt(0, matrix);
    expect(matrix.elements[12]).toBe(2);
    prints.clear();
    expect(prints.activeCount).toBe(0);
    prints.stamp(contact(2, 0), () => 0, 1);
    expect(prints.activeCount).toBe(1);
    prints.dispose();
  });
});

it('carries a stationary wash inland on the touched foot and dries back to a sand impression', () => {
  const prints = new BeachFootprints(4);
  const opacity = prints.object.geometry.getAttribute('printOpacity');
  const wet = prints.object.geometry.getAttribute('printWet');
  prints.update(0.1, () => 0, { left: 1, right: 0 });
  prints.update(0.2, () => 0);
  prints.stamp(contact(0, 0), () => 0, 0);
  prints.stamp({ ...contact(1, 0), side: 'right' }, () => 0, 0);
  prints.stamp(contact(2, 0), () => 0, 0);
  expect(wet.getX(1)).toBe(0);
  expect(opacity.getX(0)).toBeGreaterThan(opacity.getX(2));
  expect(opacity.getX(2)).toBeGreaterThan(opacity.getX(1));
  prints.update(19, () => 0);
  prints.stamp(contact(3, 0), () => 0, 0);
  for (const i of [0, 2, 3]) {
    expect(wet.getX(i)).toBe(0);
    expect(opacity.getX(i)).toBe(opacity.getX(1));
  }
  prints.dispose();
});

it('refills at a wet landing and washes away the entire stain without reviving it on reset', () => {
  const prints = new BeachFootprints(2);
  const wet = prints.object.geometry.getAttribute('printWet');
  prints.stamp(contact(0, 0), () => 0, 1, 0.03);
  prints.stamp(contact(1, 0), () => 0, 0);
  expect(wet.getX(1)).toBeGreaterThan(0);
  prints.update(0.1, () => 0.03);
  prints.update(2, () => 0);
  expect(prints.activeCount).toBe(0);
  prints.clear();
  prints.stamp(contact(2, 0), () => 0, 0);
  expect(wet.getX(0)).toBe(0);
  prints.dispose();
});

it('lights both sides of the footprint bank and washes the relief away with the stain', () => {
  const prints = new BeachFootprints(1);
  const relief = prints.object.geometry.getAttribute('printWet');
  const bytes = (prints.object.material.map as DataTexture).image.data as Uint8Array;
  // R/G are signed horizontal normal components, B the raised rim.
  const values = [0, 1, 2].map(channel => bytes.filter((_, i) => i % 4 === channel));
  for (const axis of values.slice(0, 2)) {
    expect(Math.max(...axis)).toBeGreaterThan(180);
    expect(Math.min(...axis)).toBeLessThan(80);
  }
  expect(Math.max(...values[2])).toBeGreaterThan(180);
  prints.stamp(contact(0, 0), () => 0, 0);
  expect(relief.getY(0)).toBe(1);
  prints.update(0.5, () => 0.02);
  expect(relief.getY(0)).toBeLessThan(1);
  prints.update(2, () => 0);
  expect(relief.getY(0)).toBe(0);
  prints.dispose();
});

it('throws a small fan above the slope, scaled by pace, dryness and particle quality', () => {
  const prints = new BeachFootprints(1);
  const mesh = prints.grains.mesh;
  function burst(pace: number, wet: number, depth: number, quality: 'low' | 'medium' | 'high') {
    prints.clear();
    prints.grains.environment(0, 6, quality);
    prints.stamp(contact(2, 4), (_, z) => z * 0.06, wet, depth, pace);
    prints.update(0.06, () => depth);
    const pos = mesh.geometry.getAttribute('position');
    for (let i = 0; i < mesh.geometry.drawRange.count; i++) expect(pos.getY(i)).toBeGreaterThan(pos.getZ(i) * 0.06);
    return mesh.geometry.drawRange.count;
  }
  const running = burst(3, 0, 0, 'high');
  expect(running).toBeGreaterThan(0);
  expect(burst(1, 0, 0, 'high')).toBeLessThan(running);
  expect(burst(3, 0.5, 0, 'high')).toBeLessThan(running);
  expect(burst(3, 0, 0, 'low')).toBe(0);
  expect(burst(3, 1, 0, 'high')).toBe(0);
  expect(burst(3, 0, 0.02, 'high')).toBe(0);
  expect(burst(3, 0, 0, 'medium')).toBeGreaterThan(0);
  prints.update(1, () => 0);
  expect(mesh.visible).toBe(false);
  burst(3, 0, 0, 'high');
  prints.update(0.03, () => 1);
  expect(mesh.visible).toBe(false);
  prints.dispose();
});
