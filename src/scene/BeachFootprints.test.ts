import { Matrix4 } from 'three';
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
