import { readFileSync } from 'node:fs';
import { Group, Object3D, ShaderLib, Texture, Vector2, Vector3, Vector4, type DataTexture, type Mesh, type RawShaderMaterial, type Scene, type WebGLRenderer } from 'three';
import { describe, expect, it } from 'vitest';
import { createBoardSpraySheet, createHullSprayBuffers } from '../../physics/boardSpray';
import { BoardSplash, SPLASH, SPLASH_FULL, SPLASH_STEPS, SPLASH_STRIDE } from '../../wave/boardSplash';
import { SnapFoam, SPLASH_WALL } from '../../wave/snapFoam';
import { BoardPieces } from './BoardPieces';
import { FoamBoard, SplashPlaces, splashCrowd } from './foamBoard';
import { FoamMotion } from './foamMotion';
import { FoamPieces } from './FoamPieces';
import { steepLook } from '../water/steepGlsl';
import { readPieces, type PiecesInfo } from './piecesAsset';
import { SnapFoamPieces } from './SnapFoamPieces';
import { BONES } from '../rig/humanoidBones';

const DT = 1 / 60;
const motionOf = (more = {}) => new FoamMotion({ ...more, waterSurface: { value: null }, waterFlow: { value: null }, waterGrid: { value: new Vector4() }, waterGridSize: { value: new Vector2(2, 2) } } as never, { foamFront: { value: null }, foamFrontRows: { value: 0 } } as never);

/** A renderer that keeps the births it is given. */
function noting() {
  const births: number[][] = [];
  const renderer = {
    autoClear: true, getRenderTarget: () => null, setRenderTarget: () => {}, getClearAlpha: () => 1, getClearColor: (c: unknown) => c, setClearColor: () => {}, clear: () => {},
    render: (scene: Scene) => {
      const { geometry, material } = scene.children[0] as Mesh, rows = (material as RawShaderMaterial).uniforms.rows?.value as DataTexture | undefined;
      if (!rows) return;
      const data = rows.image.data as Float32Array;
      for (let n = 0; n < geometry.drawRange.count; n += 1) births.push(Array.from(data.subarray(12 * n, 12 * n + 12)));
    },
  } as unknown as WebGLRenderer;
  return { renderer, births };
}

/** A hard turn at 8 m/s, `steps` of it, handed over every `every` steps as the ride's snapshots are, and stepped by the page. */
function run(every: number, steps = 60, wall?: SnapFoam, fan = 0) {
  const splash = new BoardSplash(), hull = createHullSprayBuffers(2, 2, 0.1), { renderer, births } = noting();
  const board = new FoamBoard(motionOf(), () => 0, wall), rows = new Float32Array(SPLASH_STEPS * SPLASH_STRIDE);
  let now = 0;
  for (let n = 1; n <= steps; n += 1) {
    const z = 8 * n * DT;
    for (let k = 0; k < 4; k += 1) { hull.width[k] = 0.2; hull.across[k] = k % 2 ? 0.1 : -0.1; hull.sea[k] = 1; hull.depth[k] = 0.15; hull.point.set([hull.across[k], -0.15, z], 3 * k); hull.hull.set([0, 0, 8], 3 * k); }
    const sheet = { ...createBoardSpraySheet(), x: -0.2, y: 0.04, z: z - 0.7, alongZ: 1, length: 0.5, flux: 140, thickness: 0.056, vx: -2.9, vy: 4.8, vz: 2.4, boardZ: 8, fan };
    splash.step(n * DT, hull, [sheet], 1, 'up');
    if (n % every) continue;
    const count = splash.pack(rows);
    for (; now < n; ) { now += 1; board.step(renderer, now * DT, rows, count, { fresh: 'same', lag: 0 }); }
  }
  return { births, board };
}

describe('the board\'s own pieces on the card', () => {
  it('bears the same pieces at 60, 30 and 20 pictures a second', () => {
    const { births } = run(1);
    expect(births.length).toBeGreaterThan(3000);
    expect(run(2).births).toEqual(births);
    expect(run(3).births).toEqual(births);
  });

  it('draws its programs once before the first splash, with nobody in them', () => {
    const { renderer, births } = noting(), board = new FoamBoard(motionOf(), () => 0);
    board.prepare(renderer);
    expect(births).toEqual([new Array(12).fill(0)]);
    expect(board.idle).toBe(true);
    board.prepare(renderer);
    expect(births).toHaveLength(1);
  });

  it('compiles the wall\'s own programs when the foam arrives, and flies and draws with those same ones', () => {
    const info = JSON.parse(readFileSync('public/assets/foam-engine/pieces.json', 'utf8')) as PiecesInfo;
    const picture = () => Object.assign(new Texture(), { image: { width: info.cells[0] * info.pixels, height: info.cells[1] * info.pixels } });
    const off = new BoardPieces(readPieces(info, picture(), picture()), {}, new FoamBoard(motionOf(), () => 0)).mesh.material.customProgramCacheKey();
    steepLook.on = true;
    try {
      const steep = { steepHead: { value: null }, steepLane: { value: null }, steepShown: { value: 1 }, steepTop: { value: 0 } };
      const drawn: RawShaderMaterial[] = [], { renderer } = noting(), render = renderer.render.bind(renderer);
      renderer.render = (scene, camera) => { drawn.push((scene.children[0] as Mesh).material as RawShaderMaterial); render(scene, camera); };
      const board = new FoamBoard(motionOf(steep), () => 0), pieces = new BoardPieces(readPieces(info, picture(), picture()), steep, board);
      board.prepare(renderer);
      const [fly] = drawn.filter((material) => material.uniforms.splashWind), { version } = fly;
      // The motion asks for the drawn wall's height and lies in the cut as the wall has it.
      for (const line of ['foamSeaAt(', 'grooveOver( vec3( place.x, water.x, place.z ), slope );', 'max( 0.1, grooveUp.y )']) expect(fly.fragmentShader, line).toContain(line);
      expect(fly.uniforms.grooveWallUp).toBeDefined();
      pieces.follow(0, { x: 0, y: 0, z: 8 }, true, true);
      expect(pieces.mesh.visible).toBe(true);
      const { material } = pieces.mesh, key = material.customProgramCacheKey(), first = material.version;
      expect(key).toBe(`${off}-steep`);
      const shader = { uniforms: {}, vertexShader: ShaderLib.standard.vertexShader, fragmentShader: ShaderLib.standard.fragmentShader };
      material.onBeforeCompile(shader as never, undefined as never);
      expect(shader.vertexShader.split('float waterHeightAt(').length).toBe(2);
      expect(shader.vertexShader).toContain('waterSeaHeightAt(');
      drawn.length = 0;
      const splash = new BoardSplash();
      splash.step(DT, createHullSprayBuffers(2, 2, 0.1), [{ ...createBoardSpraySheet(), alongZ: 1, length: 0.5, flux: 140, thickness: 0.056, vx: -2.9, vy: 4.8, boardZ: 8 }], 1, 'up');
      const rows = new Float32Array(SPLASH_STEPS * SPLASH_STRIDE), count = splash.pack(rows);
      for (let n = 1; n < 4; n += 1) board.step(renderer, n * DT, rows, count, { fresh: 'same', lag: 0 });
      expect(board.idle).toBe(false);
      pieces.follow(0, { x: 0, y: 0, z: 8 });
      const flown = drawn.filter((one) => one.uniforms.splashWind);
      expect(flown.length).toBeGreaterThan(0);
      for (const one of flown) expect([one, one.version]).toEqual([fly, version]);
      expect([material.customProgramCacheKey(), material.version]).toEqual([key, first]);
    } finally { steepLook.on = false; }
  });

  it('goes over from today\'s spray to the wall and back without a step that throws nothing, and keeps to the row while it is changed in the middle', () => {
    // As a turn has it: today's water gets less as the pressed bottom's comes up, from the first gram on.
    const steps = 90, push = (n: number) => (n < 20 || n >= 70 ? 0 : Math.min(1, (n - 19) / 12, (70 - n) / 8));
    const throwing = (row: (n: number) => typeof SPLASH_FULL = () => SPLASH_FULL) => {
      const splash = new BoardSplash(), hull = createHullSprayBuffers(2, 2, 0.1), { renderer, births } = noting(), wall = new SnapFoam(), board = new FoamBoard(motionOf(), () => 0, wall), rows = new Float32Array(SPLASH_STEPS * SPLASH_STRIDE);
      return Array.from({ length: steps }, (_, n) => {
        for (let k = 0; k < 4; k += 1) { hull.width[k] = 0.2; hull.across[k] = k % 2 ? 0.1 : -0.1; hull.sea[k] = 1; hull.depth[k] = 0.15; hull.point.set([hull.across[k], -0.15, 0.08 * n], 3 * k); hull.hull.set([0, 0, 5], 3 * k); }
        const sheet = { ...createBoardSpraySheet(), y: 0.04, z: 0.08 * n - 0.7, alongZ: 1, length: 0.5, thickness: 0.03, vx: -2.9, vy: 4.8, vz: 1, boardZ: 5 }, on = push(n);
        splash.step(1 + n * DT, hull, [{ ...sheet, flux: 45 * (1 - 0.7 * on) }, ...(on > 0 ? [{ ...sheet, flux: 100 * on ** 2, fan: 1 }] : [])], on > 0 ? 2 : 1, 'up', true);
        board.amount = row(n);
        const before = births.length; board.step(renderer, 1 + n * DT, rows, splash.pack(rows), { fresh: 'same', lag: 0 });
        const born = births.slice(before);
        return { all: born.length, wall: born.filter((b) => b[11] >= SPLASH_WALL).length };
      });
    };
    const born = throwing(), fewest = Math.min(...born.slice(2).map(({ all }) => all));
    expect(born[10].wall).toBe(0); expect(born[45].wall).toBeGreaterThan(100);
    // Where the wall stands whole all that is thrown is the wall's.
    expect(born[45].all).toBe(born[45].wall);
    expect(fewest).toBeGreaterThan(0.6 * born[10].all);
    // "Less" in the middle of the throw, and back.
    const less = throwing((n) => (n >= 40 && n < 50 ? SPLASH.less : SPLASH_FULL));
    for (const n of [39, 52]) expect(less[n].all / born[n].all).toBeCloseTo(1, 1);
    for (const n of [41, 48]) expect(less[n].all / born[n].all).toBeCloseTo(SPLASH.less.share, 1);
  });

  it('never takes more places than there are, however long and hard the board throws', () => {
    const { board, births } = run(1, 60 * 6, new SnapFoam(), 1), { until, many, used } = board.places;
    expect(until).toHaveLength(many);
    expect(used).toBeLessThanOrEqual(many);
    // It goes on throwing to the end.
    expect(births.slice(-50).every((b) => b[11] >= SPLASH_WALL)).toBe(true);
    expect(board.places.alive).toBeGreaterThan(0.8 * many);
  });

  it('keeps off the legs and arms of a surfer who stands the one way or the other', () => {
    const info = JSON.parse(readFileSync('public/assets/foam-engine/pieces.json', 'utf8')) as PiecesInfo, picture = () => Object.assign(new Texture(), { image: { width: info.cells[0] * info.pixels, height: info.cells[1] * info.pixels } });
    const seen = [1, -1].map((side) => {
      const body = new Group(), snap = new SnapFoam(), board = new FoamBoard(motionOf(), () => 0, snap), wall = new SnapFoamPieces(readPieces(info, picture(), picture()), {}, board, snap);
      (['left', 'right'] as const).forEach((which, n) => {
        const foot = side * (n ? 0.4 : -0.4);
        ([[BONES.upLeg, 0.9], [BONES.leg, 0.5], [BONES.foot, 0.1], [BONES.toe, 0.05], [BONES.arm, 1.4], [BONES.foreArm, 1.2], [BONES.hand, 1]] as const).forEach(([bone, y]) => { const one = new Object3D(); one.name = bone[which]; one.position.set(0.1, y, foot); body.add(one); });
      });
      body.position.set(5, 1, -3); body.updateMatrixWorld(true);
      wall.body = body; wall.follow(noting().renderer, 1, 0, true);
      const { snapLegsOn, snapLegs, snapArms } = (wall as unknown as { inputs: { snapLegsOn: { value: number }; snapLegs: { value: Vector3[] }; snapArms: { value: Vector3[] } } }).inputs;
      expect(snapLegsOn.value).toBe(1);
      return [...snapLegs.value, ...snapArms.value].map((v) => [v.x, v.y, v.z + 3].map((x) => +x.toFixed(4)));
    });
    expect(seen[0]).toHaveLength(14);
    expect(seen[1]).toEqual(seen[0].map(([x, y, z]) => [x, y, -z]));
  });

  it('gives no place away while its piece still flies or lies', () => {
    const { births } = run(1, 240), until = new Map<number, number>();
    // Births come in the order of time; each says how old it is and how long it flies and lies.
    const { board } = run(1, 240);
    expect(board.places.used).toBeLessThanOrEqual(SPLASH.places);
    expect(births.every((b) => b[8] + b[9] > 0)).toBe(true);
    const places = new SplashPlaces();
    for (let step = 0; step < 400; step += 1) {
      const time = step * DT;
      places.at(time);
      for (let n = 0; n < 150; n += 1) {
        const slot = places.take(time, time + 0.3 + ((n * 37) % 100) / 60);
        if (slot < 0) continue;
        expect(until.get(slot) ?? -1).toBeLessThanOrEqual(time);
        until.set(slot, time + 0.3 + ((n * 37) % 100) / 60);
      }
    }
  });

  it('bears fewer and larger ones with few places left, and rests when nothing is there', () => {
    expect(splashCrowd(SPLASH_FULL, 0.5 * SPLASH.places)).toBe(SPLASH_FULL);
    const full = splashCrowd(SPLASH_FULL, SPLASH.places);
    expect(full.share).toBeCloseTo(0.3);
    expect(full.share * full.larger ** 2).toBeCloseTo(1);
    const { board } = run(1);
    const { renderer } = noting();
    for (let n = 1; n < 60 * 11; n += 1) board.step(renderer, 1 + n * DT, undefined, 0, { fresh: 'same', lag: 0 });
    expect(board.idle).toBe(true);
  });

  it('is drawn by the engine\'s own pixel program, and not at all while nothing is there', () => {
    const info = JSON.parse(readFileSync('public/assets/foam-engine/pieces.json', 'utf8')) as PiecesInfo;
    const picture = () => Object.assign(new Texture(), { image: { width: info.cells[0] * info.pixels, height: info.cells[1] * info.pixels } });
    const { board } = run(1), pieces = new BoardPieces(readPieces(info, picture(), picture()), {}, board);
    const shader = { uniforms: {} as Record<string, unknown>, vertexShader: ShaderLib.standard.vertexShader, fragmentShader: ShaderLib.standard.fragmentShader };
    pieces.mesh.material.onBeforeCompile(shader as never, undefined as never);
    for (const name of ['splashPlace', 'splashMove', 'splashIs', 'fpSheetA']) expect(shader.uniforms[name], name).toBeDefined();
    expect(shader.vertexShader).toContain('splashLag');
    expect(shader.fragmentShader).toContain('fpFleck');
    // What is soft ends in a short program of its own; what lies on the water goes through the whole one. Each has its light once, or it is black.
    const [soft, whole] = shader.fragmentShader.split('  return;\n}\n');
    for (const part of [soft, whole]) expect(part.split('vec3 fpLit').length).toBe(2);
    expect(whole).toContain('#include <opaque_fragment>');
    expect(soft).not.toContain('#include <opaque_fragment>');
    pieces.follow(0, { x: 0, y: 0, z: 8 });
    expect(pieces.mesh.geometry.instanceCount).toBe(Math.ceil(board.places.used / 64));
    board.clear();
    pieces.follow(0, { x: 0, y: 0, z: 8 });
    expect(pieces.mesh.visible).toBe(false);
  });

  it('has the wall of a turning board in it only with `?snapSplash=foam`, and without it every program is as before', () => {
    const info = JSON.parse(readFileSync('public/assets/foam-engine/pieces.json', 'utf8')) as PiecesInfo;
    const picture = () => Object.assign(new Texture(), { image: { width: info.cells[0] * info.pixels, height: info.cells[1] * info.pixels } });
    const made = (wall?: SnapFoam, film?: boolean) => {
      const drawn: RawShaderMaterial[] = [], { renderer } = noting(), render = renderer.render.bind(renderer);
      renderer.render = (scene, camera) => { drawn.push((scene.children[0] as Mesh).material as RawShaderMaterial); render(scene, camera); };
      const board = new FoamBoard(motionOf(), () => 0, wall, film), asset = readPieces(info, picture(), picture()), pieces = new BoardPieces(asset, {}, board);
      board.prepare(renderer);
      const shader = { uniforms: {} as Record<string, unknown>, vertexShader: ShaderLib.standard.vertexShader, fragmentShader: ShaderLib.standard.fragmentShader };
      pieces.mesh.material.onBeforeCompile(shader as never, undefined as never);
      return { board, asset, flies: drawn.find((one) => one.uniforms.splashWind)!.fragmentShader, corners: shader.vertexShader, key: pieces.mesh.material.customProgramCacheKey() };
    };
    // Where the wall stands all that is born is the wall's, from its first small step on; the same turn without the switch throws as before, wall or none.
    const born = run(1, 60, new SnapFoam(), 1).births;
    expect(born.length).toBeGreaterThan(3000);
    expect(born.every((b) => b[11] >= SPLASH_WALL)).toBe(true);
    expect(run(3, 60, new SnapFoam(), 1).births).toEqual(born);
    // The place among the places is the one number that may differ: there are twice as many.
    const but = (births: number[][]) => births.map((b) => b.filter((_, k) => k !== 7));
    expect(but(run(1, 60, new SnapFoam(), 0).births)).toEqual(but(run(1).births));
    expect([run(1, 1).board.places.many, run(1, 1, new SnapFoam()).board.places.many]).toEqual([SPLASH.places, 2 * SPLASH.places]);
    const off = made(), film = made(undefined, true), on = made(new SnapFoam()), mark = `${SPLASH_WALL}.0`;
    for (const text of [off.flies, off.corners]) expect(text).not.toContain(mark);
    expect(off.corners).not.toContain('float film');
    expect(off.key).not.toContain('foam');
    // The switch's thin water, which the drawn wall has too, is in the picture alone.
    expect(film.flies).toBe(off.flies);
    expect(film.corners).toContain('float film');
    // With the wall of foam nothing else changes: without the lines that name the mark, and what they hold, it is the same.
    expect(on.flies).toContain(`if ( is.w >= ${mark} ) {`);
    expect(on.flies).not.toContain('if ( is.x < 1.5 || is.x > 3.5 ) { is.x = 0.0; return; }');
    expect(on.corners.replace(/ && \( spIs\.w < 512\.0 .*? \) \) \) \{/, ' ) {')).toBe(film.corners);
    expect(new Set([off.key, film.key, on.key]).size).toBe(3);
    // Its own pieces: the wave's pixel program, opaque, with the wave's order in the picture.
    const wall = new SnapFoamPieces(on.asset, {}, on.board, on.board.wall!), shader = { uniforms: {} as Record<string, unknown>, vertexShader: ShaderLib.standard.vertexShader, fragmentShader: ShaderLib.standard.fragmentShader };
    wall.mesh.material.onBeforeCompile(shader as never, undefined as never);
    for (const name of ['splashPlace', 'splashMove', 'splashIs', 'fpSheetA', 'snapRoom', 'snapLegs', 'foamBody']) expect(shader.uniforms[name], name).toBeDefined();
    const wave = { uniforms: {}, vertexShader: ShaderLib.standard.vertexShader, fragmentShader: ShaderLib.standard.fragmentShader };
    new FoamPieces(on.asset, {}).mesh.material.onBeforeCompile(wave as never, undefined as never);
    // … and over the patches of a sharp snap's (`vFpNext.z` below 0) a mask and a shade, which for every other piece are 1.
    const plain = shader.fragmentShader
      .replace(/\nfloat fpStreak\([\s\S]*?\n\}\n/, '')
      .replace(/float fpShade = 1\.0, fpKept = 1\.0;\nif \( vFpNext\.z < 0\.0 \) \{\n[\s\S]*?\n\}\n/, '')
      .replace(' ) * fpKept;', ' ) * vFpNext.y;').replace(/outgoingLight = mix\( vec3\( [\d., ]+ \), vec3\( 1\.0 \), fpShade \) \* /, 'outgoingLight = ');
    expect(plain).toBe(wave.fragmentShader);
    expect([wall.mesh.renderOrder, wall.mesh.material.transparent, wall.mesh.material.alphaToCoverage]).toEqual([-0.35, false, true]);
    // Nobody has thrown: it is not drawn, and costs nothing.
    wall.follow(noting().renderer, 1, 0);
    expect(wall.mesh.visible).toBe(false);
  });
});
