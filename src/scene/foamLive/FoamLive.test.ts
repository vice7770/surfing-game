import { readFileSync } from 'node:fs';
import { Mesh, PerspectiveCamera, Texture, Vector2, Vector4, type Material, type RawShaderMaterial, type Scene, type WebGLRenderer, type BufferGeometry, type MeshStandardMaterial, ShaderLib } from 'three';
import { describe, expect, it } from 'vitest';
import { FOAM_BIRTH_CAPACITY } from '../../wave/foamEngine/foamBirths';
import { FOAM_SECTION_STRIDE } from '../../wave/foamEngine/foamSections';
import { createBoardSpraySheet, createHullSprayBuffers } from '../../physics/boardSpray';
import { BoardSplash, SPLASH_STEPS, SPLASH_STRIDE } from '../../wave/boardSplash';
import { FoamLive, foamCapacity, type FoamSea } from './FoamLive';
import { FoamMotion } from './foamMotion';
import { FOAM_BIRTH_STRIDE, FOAM_STEP } from './foamState';
import { readPieces, type PiecesInfo } from './piecesAsset';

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
  it.each([false, true])('runs every pass once, that of the births too, and leaves no foam; with the long step\'s programs (`?foamPace=picture`) %s', (long) => {
    const run = new Set<Material>();
    const renderer = {
      autoClear: true, getRenderTarget: () => null, setRenderTarget: () => undefined, getClearAlpha: () => 1, getClearColor: () => undefined, setClearColor: () => undefined, clear: () => undefined,
      getContext: () => ({ clearBufferfv: () => undefined }), render: (scene: Scene) => { run.add((scene.children[0] as Mesh).material as Material); },
    } as unknown as WebGLRenderer;
    const motion = new FoamMotion({ waterSurface: { value: null }, waterFlow: { value: null }, waterGrid: { value: new Vector4() }, waterGridSize: { value: new Vector2(2, 2) } }, { foamFront: { value: null }, foamFrontRows: { value: 0 } });
    if (long) motion.readyLong();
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

describe('the board\'s splash rehearsed', () => {
  /** The live foam with only its splash real, and what was drawn: the programs that fly and bear the pieces, by how often. */
  function page() {
    const drawn: Material[] = [], sky = { envMap: new Texture(), envMapIntensity: 0.28, envMapRotation: new Mesh().rotation };
    const renderer = {
      autoClear: true, getRenderTarget: () => null, setRenderTarget: () => undefined, getClearAlpha: () => 1, getClearColor: () => undefined, setClearColor: () => undefined, clear: () => undefined,
      getContext: () => ({ clearBufferfv: () => undefined }), render: (scene: Scene) => { drawn.push((scene.children[0] as Mesh).material as Material); },
    } as unknown as WebGLRenderer;
    const info = JSON.parse(readFileSync('public/assets/foam-engine/pieces.json', 'utf8')) as PiecesInfo;
    const picture = () => Object.assign(new Texture(), { image: { width: info.cells[0] * info.pixels, height: info.cells[1] * info.pixels } });
    const motion = new FoamMotion({ waterSurface: { value: null }, waterFlow: { value: null }, waterGrid: { value: new Vector4() }, waterGridSize: { value: new Vector2(2, 2) } }, { foamFront: { value: null }, foamFrontRows: { value: 0 } });
    const nothing = () => undefined, live = Object.assign(Object.create(FoamLive.prototype) as object, {
      motion: Object.assign(motion, { step: nothing, rehearse: nothing }), pieces: { asset: readPieces(info, picture(), picture()), light: nothing, follow: nothing, show: nothing }, water: { materialUniforms: {}, mesh: { material: sky } },
      line: { read: nothing }, wall: { read: nothing }, steep: { write: nothing }, births: { step: () => 0, reset: nothing }, send: nothing, surface: { height: () => 0 }, parts: { mass: true, thrown: true }, rows: { value: 0 }, boardThrows: true, boardReady: false, drawnAt: Number.NaN, time: Number.NaN, seaTime: Number.NaN, fresh: 0,
    }) as unknown as FoamLive;
    const own = () => drawn.filter((material) => { const { uniforms } = material as RawShaderMaterial; return uniforms.splashWind || uniforms.rows; });
    return { live, renderer, drawn, sky, own };
  }
  /** A turning board's rows, from the sea's second `from`. */
  function thrown(from: number) {
    const splash = new BoardSplash(), rows = new Float32Array(SPLASH_STEPS * SPLASH_STRIDE);
    splash.step(from, createHullSprayBuffers(2, 2, 0.1), [{ ...createBoardSpraySheet(), alongZ: 1, length: 0.5, flux: 140, thickness: 0.056, vx: -2.9, vy: 4.8, boardZ: 8 }], 1, 'up');
    return { splash: rows, splashCount: splash.pack(rows) };
  }
  const view = new PerspectiveCamera(), sea = (seaTime: number, more = {}) => ({ foamSections: new Float32Array(FOAM_SECTION_STRIDE), status: { seaTime }, splash: new Float32Array(SPLASH_STEPS * SPLASH_STRIDE), splashCount: 0, ...more }) as FoamSea;

  it('draws its programs each time it is asked, leaves no piece, and has none left to make at the first splash', () => {
    const { live, renderer, sky, own, drawn } = page(), dom = Object.assign(renderer, { domElement: { height: 720 } }), { mesh } = live.takeBoard();
    // First the programs are only asked for, later they are drawn with: both times it must be the whole of them.
    live.rehearse(dom, view);
    const [fly, bear] = own();
    expect([own().length, fly === bear]).toEqual([2, false]);
    live.rehearse(dom, view);
    expect(own()).toEqual([fly, bear, fly, bear]);
    expect(mesh.material.envMap).toBe(sky.envMap);
    expect([live.board!.places.idle, live.board!.places.places.used, mesh.visible]).toEqual([true, 0, false]);
    const kept = new Set<Material>(own()), versions = [...kept, mesh.material].map(({ version }) => version);
    drawn.length = 0;
    live.update(dom, sea(10), view);
    expect([own().length, mesh.visible]).toEqual([0, false]);
    live.update(dom, sea(10 + FOAM_STEP, thrown(10 + FOAM_STEP)), view);
    live.update(dom, sea(10 + 2 * FOAM_STEP), view);
    expect([live.board!.places.idle, mesh.visible]).toEqual([false, true]);
    expect(own().length).toBeGreaterThan(1);
    expect(own().every((material) => kept.has(material))).toBe(true);
    expect([...kept, mesh.material].map(({ version }) => version)).toEqual(versions);
  });

  it('has the veil after it only with `?splashVeil=torn`, as one mesh more, and every other program is as it was', () => {
    const programs = (torn: boolean) => {
      const { live, renderer } = page(), dom = Object.assign(renderer, { domElement: { height: 720 } }), { mesh } = live.takeBoard(true, undefined, true, torn), found: Record<string, string> = {};
      live.rehearse(dom, view);
      mesh.traverse((one) => {
        const { material } = one as Mesh<BufferGeometry, MeshStandardMaterial>, shader = { uniforms: {}, vertexShader: ShaderLib.standard.vertexShader, fragmentShader: ShaderLib.standard.fragmentShader };
        material.onBeforeCompile(shader as never, undefined as never);
        found[one.name] = material.customProgramCacheKey() + shader.vertexShader + shader.fragmentShader;
      });
      return { live, found };
    };
    const off = programs(false), { found: { 'splash-veil': veil, ...rest }, live } = programs(true);
    expect(off.live.board!.veil).toBeUndefined();
    expect(Object.keys(off.found)).toHaveLength(2);
    expect(rest).toEqual(off.found);
    expect(veil).toContain('veilFlies');
    // Its program is there before the first turn, and nobody is in it.
    expect(live.board!.veil!.mesh.geometry.instanceCount).toBe(1);
    expect(live.board!.veil!.veil.used).toBe(0);
  });

  it('takes both steps of a picture, each at its own time, beside the foam\'s one long step (`?foamPace=picture`)', () => {
    const { live, renderer } = page(), dom = Object.assign(renderer, { domElement: { height: 720 } });
    live.takeBoard();
    live.boardOn = true;
    Object.assign(live, { thrown: new Float32Array(2 * FOAM_BIRTH_CAPACITY * FOAM_BIRTH_STRIDE) });
    live.update(dom, sea(10), view);
    const taken: number[][] = [], long: unknown[] = [], { places } = live.board!, step = places.step.bind(places);
    Object.assign(places, { step: (...given: Parameters<typeof step>) => { taken.push([given[1] - 10, given[4].fresh === 'same' ? -1 : given[4].fresh, given[4].lag]); step(...given); } });
    Object.assign(live.motion, { step: (...given: Parameters<FoamMotion['step']>) => { long.push(given[5]!.long); } });
    live.takeTogether(2);
    live.update(dom, sea(10 + 2 * FOAM_STEP), view);
    // The page has missed a picture: a long step and one that is left over.
    live.update(dom, sea(10 + 5 * FOAM_STEP), view);
    expect(long).toEqual([2, 2, 1]);
    [[1, 2, 1], [2, -1, 0], [3, 3, 2], [4, -1, 1], [5, -1, 0]].forEach((own, n) => own.forEach((steps, k) => expect(taken[n][k]).toBeCloseTo(k === 1 && steps < 0 ? -1 : steps * FOAM_STEP, 6)));
    expect(taken).toHaveLength(5);
  });

  it('asks for nothing without a board or with its row off, and for a row turned on in play at the next picture, not at the splash', () => {
    const { live, renderer, own } = page(), dom = Object.assign(renderer, { domElement: { height: 720 } });
    live.rehearse(dom, view);
    live.takeBoard();
    live.boardOn = false;
    live.rehearse(dom, view);
    live.update(dom, sea(10), view);
    expect(own()).toEqual([]);
    live.boardOn = true;
    live.update(dom, sea(10 + FOAM_STEP), view);
    expect([own().length, live.board!.places.idle]).toEqual([2, true]);
    live.update(dom, sea(10 + 2 * FOAM_STEP), view);
    expect(own().length).toBe(2);
  });
});
