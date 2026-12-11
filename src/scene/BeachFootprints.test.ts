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
