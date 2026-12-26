import { BufferAttribute, DynamicDrawUsage, PerspectiveCamera, type Vector2, type WebGLRenderer } from 'three';
import { describe, expect, it } from 'vitest';
import { SPRAY_STRIDE } from '../wave/SprayCloud';
import { SprayPoints } from './SprayPoints';
import { canyonChurnTexture } from './water/canyonFoam';
import { CLEAR_LENS } from './water/richSpray';

describe('SprayPoints uploads', () => {
  it('clears the pool splash treatment for subsequent spots', () => {
    const points = new SprayPoints(8);
    points.setLook('rich');
    const { vertexShader, fragmentShader } = points.mesh.material;
    points.setPoolImpact(true);
    expect(points.mesh.material.fragmentShader).toContain('float coverage = edge');
    expect(points.mesh.material.defines.POOL_IMPACT).toBe(1);
    expect(points.mesh.material.vertexShader).toContain('foam ? 44.0 : 5.0');
    points.setPoolImpact(false);
    expect(points.mesh.material.defines).not.toHaveProperty('POOL_IMPACT');
    expect(points.mesh.material.vertexShader).toBe(vertexShader);
    expect(points.mesh.material.fragmentShader).toBe(fragmentShader);
  });

  it('draws no cluster of dots right before the lens when asked (`?sprayMist=thin`)', () => {
    const points = new SprayPoints(8);
    points.setLook('rich');
    points.mesh.material.uniforms.waterChurnMap.value = canyonChurnTexture();
    const renderer = { getDrawingBufferSize: (target: Vector2) => target.set(1280, 720) } as WebGLRenderer;
    points.mesh.onBeforeRender(renderer, undefined as never, new PerspectiveCamera(), points.mesh.geometry, points.mesh.material, undefined as never);
    const { vertexShader, fragmentShader } = points.mesh.material;
    expect(vertexShader).toContain('vDropPatch');
    points.setClearLens(true);
    expect(points.mesh.material.vertexShader).toContain(`smoothstep( ${CLEAR_LENS.from}, ${CLEAR_LENS.gone}, look.x / max( 0.1, -view.z ) )`);
    expect(points.mesh.material.fragmentShader).toBe(fragmentShader);
    // `?sprayMist=loose`: that, and no star of dots farther off. Some rooms are empty, and no texture is asked.
    const thin = points.mesh.material.vertexShader;
    points.setClearLens(true, true);
    expect(points.mesh.material.vertexShader).toBe(thin);
    expect(points.mesh.material.fragmentShader).toContain('die.w >');
    expect(points.mesh.material.fragmentShader).not.toContain('textureLod( waterChurnMap');
    // Off again: the same text as ever.
    points.setClearLens(false);
    expect(points.mesh.material.vertexShader).toBe(vertexShader);
    expect(points.mesh.material.fragmentShader).toBe(fragmentShader);
  });

  it('can omit foam balls while retaining ordinary spray, mist and tube bursts', () => {
    const points = new SprayPoints(8);
    points.setLook('rich');
    const particles = Float32Array.from([
      1, 2, 3, 0.1, 0.8, 0,
      4, 5, 6, 0.6, 0.9, 2,
      7, 8, 9, 0.4, 0.25, 1,
      10, 11, 12, 0.2, 0.8, 3,
      13, 14, 15, 0.5, 0.25, 4,
    ]);
    points.update({ particles, count: 5 }, false);
    const kinds = points.mesh.geometry.getAttribute('kind') as BufferAttribute;
    const positions = points.mesh.geometry.getAttribute('position') as BufferAttribute;
    expect(points.mesh.geometry.drawRange.count).toBe(4);
    expect(Array.from(kinds.array.slice(0, 4))).toEqual([0, 1, 3, 4]);
    expect(Array.from(positions.array.slice(0, 12))).toEqual([1, 2, 3, 7, 8, 9, 10, 11, 12, 13, 14, 15]);
    points.update({ particles, count: 5 });
    expect(points.mesh.geometry.drawRange.count).toBe(5);
    expect(Array.from(kinds.array.slice(0, 5))).toEqual([0, 2, 1, 3, 4]);
  });

  it('uploads only the live filtered range, and replaces pending ranges when it shrinks or clears', () => {
    const points = new SprayPoints(8);
    const particles = Float32Array.from([
      1, 2, 3, 0.1, 0.8, 0,
      4, 5, 6, 0.6, 0.9, 2,
      7, 8, 9, 0.4, 0.25, 1,
    ]);
    const attributes = ['position', 'look', 'kind'].map((name) => points.mesh.geometry.getAttribute(name) as BufferAttribute);
    for (const attribute of attributes) expect(attribute.usage).toBe(DynamicDrawUsage);
    points.update({ particles, count: particles.length / SPRAY_STRIDE });
    expect(points.mesh.geometry.drawRange.count).toBe(2);
    for (const attribute of attributes) expect(attribute.updateRanges).toEqual([{ start: 0, count: 2 * attribute.itemSize }]);
    points.setLook('rich');
    points.update({ particles, count: 3 });
    for (const attribute of attributes) expect(attribute.updateRanges).toEqual([{ start: 0, count: 3 * attribute.itemSize }]);
    points.update({ particles, count: 1 });
    for (const attribute of attributes) expect(attribute.updateRanges).toEqual([{ start: 0, count: attribute.itemSize }]);
    const versions = attributes.map((attribute) => attribute.version);
    points.update({ particles, count: 0 });
    expect(points.mesh.geometry.drawRange.count).toBe(0);
    for (const attribute of attributes) expect(attribute.updateRanges).toEqual([]);
    expect(attributes.map((attribute) => attribute.version)).toEqual(versions);
  });
});
