import { InstancedMesh, Matrix4, Mesh, type BufferGeometry, type Material } from 'three';
import { describe, expect, it, vi } from 'vitest';
import { PoolScenery } from './PoolScenery';

const bounds = { xMin: -140, xMax: 140, zBack: -480, zFront: 4.8, deck: 0.6, floor: 9.5 };

describe('pool perimeter', () => {
  it('keeps the original shell by default and releases the two detailed batches on switching back', () => {
    const site = new PoolScenery();
    site.show(bounds);
    expect(site.group.children).toHaveLength(19);
    expect(site.group.getObjectByName('pool-deck')).toBeUndefined();
    site.show(bounds, true);
    expect(site.group.children).toHaveLength(2);
    const deck = site.group.getObjectByName('pool-deck') as InstancedMesh;
    const bank = site.group.getObjectByName('pool-bank') as Mesh<BufferGeometry, Material>;
    expect(deck.isInstancedMesh).toBe(true);
    expect(deck.count).toBeGreaterThan(300);
    expect(deck.instanceColor!.count).toBe(deck.count);
    const dispose = vi.spyOn(deck, 'dispose');
    const clear = vi.spyOn(bank.geometry, 'dispose');
    const material = vi.spyOn(bank.material, 'dispose');
    site.show(bounds);
    expect(dispose).toHaveBeenCalledOnce();
    expect(clear).toHaveBeenCalledOnce();
    expect(material).toHaveBeenCalledOnce();
    expect(site.group.children).toHaveLength(19);
    site.hide();
    expect(site.group.visible).toBe(false);
    expect(site.group.children).toHaveLength(0);
  });

  it('keeps the original walls at the tank edges and all planting on land, reproducible between visits', () => {
    const site = new PoolScenery();
    site.show(bounds, true);
    const batch = site.group.getObjectByName('pool-deck') as InstancedMesh;
    const transform = new Matrix4();
    batch.getMatrixAt(0, transform);
    expect(transform.elements[12] + transform.elements[0] / 2).toBeCloseTo(bounds.xMin, 4);
    expect(transform.elements[13] + transform.elements[5] / 2).toBeCloseTo(bounds.deck, 4);
    const landscape = () => (site.group.getObjectByName('pool-bank') as Mesh).geometry;
    const positions = landscape().getAttribute('position');
    const index = landscape().getIndex()!;
    expect(index.array.every((i) => i < positions.count)).toBe(true);
    expect(positions.array.every(Number.isFinite)).toBe(true);
    expect(landscape().getAttribute('normal').array.every(Number.isFinite)).toBe(true);
    let overlaps = 0;
    for (let i = 0; i < positions.count; i++) {
      const x = positions.getX(i), z = positions.getZ(i);
      if (x > bounds.xMin && x < bounds.xMax && z > bounds.zBack && z < bounds.zFront) overlaps++;
    }
    expect(overlaps).toBe(0);
    site.show(bounds, true);
    expect(landscape().getAttribute('position').array).toEqual(positions.array);
    site.hide();
  });
});
