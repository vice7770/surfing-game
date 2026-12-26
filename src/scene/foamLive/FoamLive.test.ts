import { PerspectiveCamera, Vector2, Vector4, type Material, type Mesh, type Scene, type WebGLRenderer } from 'three';
import { describe, expect, it } from 'vitest';
import { FOAM_SECTION_STRIDE } from '../../wave/foamEngine/foamSections';
import { FoamLive, foamCapacity } from './FoamLive';
import { FoamMotion } from './foamMotion';

describe('the live foam\'s room for sections', () => {
  it('comes from the length of the sea\'s list, which the page reads before the worker takes the list back', () => {
    expect(foamCapacity({ length: 3200 * FOAM_SECTION_STRIDE })).toBe(3200);
  });

  it('is never none: a sea with no room would break without foam, and nothing would say so', () => {
    const takenBack = new Float32Array(8 * FOAM_SECTION_STRIDE);
    structuredClone(takenBack, { transfer: [takenBack.buffer] });
    expect(() => new FoamLive(undefined as never, undefined as never, foamCapacity(takenBack), 1)).toThrow('no room');
  });
});

describe('the live foam rehearsed', () => {
  it('runs every pass once, that of the births too, and leaves no foam', () => {
    const run = new Set<Material>();
    const renderer = {
      autoClear: true, getRenderTarget: () => null, setRenderTarget: () => undefined, getClearAlpha: () => 1, getClearColor: () => undefined, setClearColor: () => undefined, clear: () => undefined,
      getContext: () => ({ clearBufferfv: () => undefined }), render: (scene: Scene) => { run.add((scene.children[0] as Mesh).material as Material); },
    } as unknown as WebGLRenderer;
    const motion = new FoamMotion({ waterSurface: { value: null }, waterFlow: { value: null }, waterGrid: { value: new Vector4() }, waterGridSize: { value: new Vector2(2, 2) } }, { foamFront: { value: null }, foamFrontRows: { value: 0 } });
    motion.rehearse(renderer);
    for (const [name, { material }] of Object.entries(motion.parts.passes)) expect(run.has(material), name).toBe(true);
    expect(run.size).toBe(Object.keys(motion.parts.passes).length + 1);
    expect([motion.idle, motion.state.uniforms.foamPlace.value !== undefined]).toEqual([true, true]);
  });

  it('lists the pieces for the scene\'s own camera, so that the list\'s programs are there too', () => {
    const asked: unknown[][] = [], renderer = {} as WebGLRenderer, view = new PerspectiveCamera();
    const live = Object.assign(Object.create(FoamLive.prototype) as object, { motion: { rehearse: () => undefined }, pieces: { light: (...given: unknown[]) => { asked.push(given); } } }) as unknown as FoamLive;
    live.rehearse(renderer, view);
    expect(asked).toHaveLength(1);
    expect(asked[0][0]).toBe(renderer);
    expect(asked[0][1]).toBe(view);
  });
});
