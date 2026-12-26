import { Matrix4, PerspectiveCamera, ShaderLib, Vector4, type BufferGeometry, type Mesh, type MeshPhysicalMaterial } from 'three';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { WaterSurface, type SurfaceSource } from '../WaterSurface';
import { SPOT_OPTICS } from '../waterOptics';
import { ROLLER_SLOTS, ROLLER_STRIDE } from '../../wave/SpillingRoller';
import { TUBE_CAPACITY, TUBE_STRIDE } from '../../wave/tubeTable';
import { AIR_LEAST, BLOCK, CALM, CALM_PIECES, FOAMY, UNDER, CalmBlocks, CalmTiles, FOAM_LEAST, withCalmWater } from './calmWater';
import { applyBoardGrooveConfig, setGrooveFoam } from './boardGrooveGlsl';
import { deepCoarseRows } from './deepWater';
import { THIN, thinTriangles } from './thinTile';
import { PATCH_LAP, createPatchGeometry } from './richPatch';
import { setSteadyMedium } from './steadyMedium';
import { steepLook } from './steepGlsl';

let seed = 7;
const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const grid = { xMin: -30, zMin: -100, spacing: 1, nx: 61, nz: 101 };
const nodes = grid.nx * grid.nz;

/** The rows' lowest and highest water, as the deep rows' walk leaves them. */
const spansOf = (surface: Float32Array) => { const spans = new Float32Array(2 * grid.nz); deepCoarseRows(surface, new Float32Array(nodes).fill(-1000), grid.nx, grid.nz, spans); return spans; };
const read = (blocks: CalmBlocks, surface = new Float32Array(2 * nodes), air = new Float32Array(2 * nodes), rows = 100) => blocks.read(surface, air, spansOf(surface), rows);
const busyOf = (blocks: CalmBlocks, rows = blocks.nz) => Array.from({ length: blocks.nx * rows }, (_, b) => b).filter((b) => blocks.busy(b % blocks.nx, Math.floor(b / blocks.nx)));

describe('the calm water\'s blocks', () => {
  it('call a block busy for foam or air at any of its nodes, its edges too, and for nothing less than shows', () => {
    const blocks = new CalmBlocks(grid);
    const surface = new Float32Array(2 * nodes);
    const air = new Float32Array(2 * nodes);
    const busy = () => { read(blocks, surface, air, 80); return busyOf(blocks, 80 / BLOCK); };
    expect(busy()).toEqual([]);
    const at = 2 * (8 * grid.nx + 12);
    surface[at + 1] = 0.99 * FOAM_LEAST;
    air[at] = AIR_LEAST / 2;
    expect(busy()).toEqual([]);
    // A corner of four blocks.
    surface[at + 1] = 0.01;
    expect(busy()).toEqual([1 * blocks.nx + 2, 1 * blocks.nx + 3, 2 * blocks.nx + 2, 2 * blocks.nx + 3]);
    surface[at + 1] = 0;
    air[at] = 2 * AIR_LEAST;
    expect(busy()).toHaveLength(4);
    // Past the deep rows nothing is known, so nothing is calm.
    expect(busyOf(blocks)).toHaveLength(4 + blocks.nx * (blocks.nz - 80 / BLOCK));
  });

  it('keep the rollers\' bands and the steep walls\' places busy', () => {
    const blocks = new CalmBlocks(grid);
    read(blocks);
    const table = new Float32Array(ROLLER_SLOTS * 4 * ROLLER_STRIDE);
    table.set([-60, 3, 1], ROLLER_STRIDE);
    blocks.markRoller(table, 4, 0, 1, grid);
    // The second column, at x = 1: from 0.9 m behind z = -60 to 3 m ahead of it.
    expect(blocks.busy(Math.floor(31 / BLOCK), Math.floor(40 / BLOCK))).toBe(true);
    expect(busyOf(blocks).length).toBeLessThan(9);
  });
});

describe('the calm water\'s tiles', () => {
  const size = 96;
  const cells = 192;
  const patch = createPatchGeometry(size, 0.5);

  it('hold each of the mesh\'s triangles once', () => {
    const tiles = new CalmTiles(cells, { x: 16, z: 16 });
    const index = tiles.index(patch, cells).array;
    const name = (from: ArrayLike<number>, k: number) => `${from[k]} ${from[k + 1]} ${from[k + 2]}`;
    const all = new Set<string>();
    for (let k = 0; k < index.length; k += 3) all.add(name(index, k));
    expect(all.size).toBe(2 * cells * cells);
    for (let k = 0; k < index.length; k += 3) expect(all.has(name(patch.index!.array, k))).toBe(true);
  });

  it('draw whatever the camera sees once, and nothing busy as calm, however broken up the water is', () => {
    const tile = { x: 4, z: 8 };
    const columns = grid.nx - 1;
    const tiles = new CalmTiles(columns, tile);
    const across = columns / tile.x;
    const blocks = new CalmBlocks(grid);
    const surface = new Float32Array(2 * nodes);
    const air = new Float32Array(2 * nodes);
    const rect = { x0: grid.xMin, z0: grid.zMin, x1: grid.xMin + columns, z1: grid.zMin + grid.nz - 1 };
    const camera = new PerspectiveCamera();
    let calm = 0;
    let foamy = 0;
    let full = 0;
    for (let round = 0; round < 200; round += 1) {
      const share = random() ** 3;
      for (let k = 0; k < nodes; k += 1) { surface[2 * k] = 3 * Math.sin(k / 40); surface[2 * k + 1] = random() < 0.1 * share ? random() : 0; }
      const rows = 8 * Math.floor(1 + 11 * random());
      read(blocks, surface, air, rows);
      camera.fov = 20 + 80 * random();
      camera.aspect = 0.5 + 2 * random();
      camera.position.set(60 * (random() - 0.5), 1 + 20 * random(), -100 + 120 * random());
      camera.rotation.set(-random(), 7 * random(), 0, 'YXZ');
      camera.updateProjectionMatrix();
      camera.updateMatrixWorld();
      const seen = new Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
      const over = round % 3 ? undefined : { x0: -10, z0: -80, x1: 14, z1: -40 };
      tiles.look(blocks, grid, rect, grid.nz - 1, rows, { camera, patch: over });
      const drawn = new Uint8Array(across * (rows / tile.z));
      const by = new Uint8Array(drawn.length);
      const per = 6 * tile.x * tile.z;
      for (const { start, count, materialIndex } of tiles.pieces) {
        expect(start % per + count % per).toBe(0);
        for (let t = start / per; t < (start + count) / per; t += 1) { drawn[t] += 1; by[t] = materialIndex!; }
      }
      if (tiles.told.over) full += 1;
      expect(tiles.pieces.length).toBeLessThanOrEqual(4 * CALM_PIECES);
      for (let t = 0; t < drawn.length; t += 1) {
        const i0 = (t % across) * tile.x;
        const j0 = Math.floor(t / across) * tile.z;
        let foam = 0;
        let inside = false;
        for (let j = j0; j <= j0 + tile.z; j += 1) for (let i = i0; i <= i0 + tile.x; i += 1) {
          foam = Math.max(foam, surface[2 * (j * grid.nx + i) + 1]);
          const p = new Vector4(grid.xMin + i, surface[2 * (j * grid.nx + i)], grid.zMin + j, 1).applyMatrix4(seen);
          if (Math.abs(p.x) < p.w && Math.abs(p.y) < p.w && Math.abs(p.z) < p.w) inside = true;
        }
        const under = over && grid.xMin + i0 > over.x0 + PATCH_LAP && grid.xMin + i0 + tile.x < over.x1 - PATCH_LAP && grid.zMin + j0 > over.z0 + PATCH_LAP && grid.zMin + j0 + tile.z < over.z1 - PATCH_LAP;
        expect(drawn[t]).toBeLessThanOrEqual(1);
        if (inside && !under) expect(drawn[t]).toBe(1);
        if (drawn[t] && by[t] === FOAMY) foamy += 1;
        if (drawn[t] && by[t] === CALM) { calm += 1; expect(foam).toBeLessThanOrEqual(FOAM_LEAST); }
      }
    }
    expect(calm).toBeGreaterThan(1000);
    expect(foamy).toBeGreaterThan(1000);
    // Some of these seas were so broken up that the last run took the rest.
    expect(full).toBeGreaterThan(0);
  });

  it('draw a tile with half its lines only where no water moves by half a pixel, whole at its rim and never under foam', () => {
    const [nx, nz] = [97, 97];
    const sea = { xMin: 0, zMin: 0, spacing: 1, nx, nz };
    const tile = { x: 16, z: 16 };
    const tiles = new CalmTiles(nx - 1, tile, true);
    const mesh = createPatchGeometry(nx - 1, 1);
    const index = tiles.index(mesh, nz - 1).array;
    const own = 6 * (nx - 1) * (nz - 1);
    const per = 3 * thinTriangles(16, 16);
    expect(index.length).toBe(own + 36 * per);
    const all = nx * nz;
    const surface = new Float32Array(2 * all);
    const air = new Float32Array(2 * all);
    // Waves that die away to one side, and foam in a corner.
    for (let j = 0; j < nz; j += 1) for (let i = 0; i < nx; i += 1) surface[2 * (j * nx + i)] = 1.5 * (i / nx) ** 2 * Math.sin(0.35 * j + 0.1 * i);
    surface[2 * (45 * nx + 40) + 1] = 0.5;
    const spans = new Float32Array(2 * nz);
    deepCoarseRows(surface, new Float32Array(all).fill(-1000), nx, nz, spans);
    const blocks = new CalmBlocks(sea);
    blocks.read(surface, air, spans, nz - 1);
    const camera = new PerspectiveCamera(60, 1.5, 0.1, 500);
    camera.position.set(48, 6, 110);
    camera.lookAt(48, 0, 40);
    camera.updateMatrixWorld();
    const rect = { x0: 0, z0: 0, x1: nx - 1, z1: nz - 1 };
    const pixels = 700;
    tiles.look(blocks, sea, rect, nz - 1, nz - 1, { camera, pixels });
    const { thin, calm, whole, foamy } = tiles.told;
    expect(thin).toBeGreaterThan(5);
    expect(thin).toBeLessThan(calm + whole + foamy);
    expect(foamy).toBe(1);
    // The corners of the patch's mesh are numbered row by row before its skirt.
    for (const { start, count } of tiles.pieces) {
      if (!count || start < own) continue;
      expect((start - own) % per + count % per).toBe(0);
      for (let t = (start - own) / per; t < (start - own + count) / per; t += 1) {
        const [x0, z0] = [16 * (t % 6), 16 * Math.floor(t / 6)];
        expect([x0, z0]).not.toEqual([32, 32]);
        const cover = new Uint8Array(17 * 17);
        const rim = new Set<number>();
        let area = 0;
        for (let k = own + t * per; k < own + (t + 1) * per; k += 3) {
          const p = [0, 1, 2].map((v) => [index[k + v] % nx, Math.floor(index[k + v] / nx)] as const);
          const twice = (p[1][1] - p[0][1]) * (p[2][0] - p[0][0]) - (p[1][0] - p[0][0]) * (p[2][1] - p[0][1]);
          expect(twice).toBeGreaterThan(0);
          area += twice / 2;
          for (const [x, z] of p) if (x === x0 || x === x0 + 16 || z === z0 || z === z0 + 16) rim.add(z * nx + x);
          // Every node this triangle lies over against its flat.
          for (let z = Math.min(...p.map((q) => q[1])); z <= Math.max(...p.map((q) => q[1])); z += 1) for (let x = Math.min(...p.map((q) => q[0])); x <= Math.max(...p.map((q) => q[0])); x += 1) {
            const b = ((z - p[0][1]) * (p[2][0] - p[0][0]) - (x - p[0][0]) * (p[2][1] - p[0][1])) / twice;
            const c = ((p[1][1] - p[0][1]) * (x - p[0][0]) - (p[1][0] - p[0][0]) * (z - p[0][1])) / twice;
            if (b < 0 || c < 0 || b + c > 1) continue;
            cover[(z - z0) * 17 + x - x0] = 1;
            const y = (q: readonly [number, number]) => surface[2 * (q[1] * nx + q[0])];
            const off = Math.abs((1 - b - c) * y(p[0]) + b * y(p[1]) + c * y(p[2]) - y([x, z]));
            const away = Math.hypot(x - 48, y([x, z]) - 6, z - 110);
            expect(off).toBeLessThanOrEqual((THIN.pixels * away) / pixels + 1e-6);
          }
        }
        expect(area).toBe(256);
        expect(rim.size).toBe(64);
        expect(cover.every((v) => v === 1)).toBe(true);
      }
    }
    // Without the picture's size every tile keeps its lines.
    tiles.look(blocks, sea, rect, nz - 1, nz - 1, { camera });
    expect(tiles.told.thin).toBe(0);
  });

  it('call a tile covered by the see-through layer wherever a point of its water lies on it, and seldom where none does', () => {
    const tile = { x: 4, z: 4 };
    const rect = { x0: grid.xMin, z0: grid.zMin, x1: grid.xMin + 60, z1: grid.zMin + 100 };
    const camera = new PerspectiveCamera(50, 1.5, 0.1, 500);
    const blocks = new CalmBlocks(grid);
    const surface = new Float32Array(2 * nodes);
    for (let j = 0; j < grid.nz; j += 1) for (let i = 0; i < grid.nx; i += 1) surface[2 * (j * grid.nx + i)] = 2.5 * Math.sin(j / 7 + i / 15);
    read(blocks, surface);
    let [covered, needless] = [0, 0];
    for (let round = 0; round < 60; round += 1) {
      const tiles = new CalmTiles(60, tile);
      camera.position.set(40 * (random() - 0.5), 4 + 6 * random(), -60 * random());
      camera.rotation.set(-0.7 * random(), 7 * random(), 0, 'YXZ');
      camera.updateMatrixWorld();
      const view = new Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
      const place = new Vector4(600 * random(), 400 * random(), 720, 480);
      const [width, height] = [120, 80];
      tiles.look(blocks, grid, rect, 100, 100, { camera, under: { place, width, height, view } });
      if (tiles.told.over) continue;
      for (const { start, count, materialIndex } of tiles.pieces) for (let t = start / 96; t < (start + count) / 96; t += 1) {
        let on = false;
        const [i0, j0] = [4 * (t % 15), 4 * Math.floor(t / 15)];
        for (let v = 0; v <= 8 && !on; v += 1) for (let u = 0; u <= 8; u += 1) {
          const [i, j] = [i0 + u / 2, j0 + v / 2];
          const p = new Vector4(grid.xMin + i, 2.5 * Math.sin(j / 7 + i / 15), grid.zMin + j, 1).applyMatrix4(view);
          const [x, y] = [(p.x / p.w / 2 + 0.5) * 720, (p.y / p.w / 2 + 0.5) * 480];
          if (p.w > 0.1 && x >= place.x && x <= place.x + width && y >= place.y && y <= place.y + height) on = true;
        }
        if (on) { covered += 1; expect(materialIndex).toBe(UNDER); } else if (materialIndex === UNDER) needless += 1;
      }
    }
    expect(covered).toBeGreaterThan(100);
    expect(needless).toBeLessThan(2 * covered);
  });

  it('leave the fine water round the board to the whole program', () => {
    const tiles = new CalmTiles(60, { x: 4, z: 4 });
    const blocks = new CalmBlocks(grid);
    read(blocks);
    const rect = { x0: grid.xMin, z0: grid.zMin, x1: grid.xMin + 60, z1: grid.zMin + 100 };
    const camera = new PerspectiveCamera(50, 1.5, 0.1, 500);
    camera.position.set(0, 8, 0);
    camera.lookAt(0, 0, -20);
    camera.updateMatrixWorld();
    const view = new Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
    tiles.look(blocks, grid, rect, 100, 100, { camera, under: { place: new Vector4(), width: 120, height: 80, view } });
    expect([tiles.told.whole, tiles.told.under, tiles.told.calm > 50]).toEqual([0, 0, true]);
    tiles.look(blocks, grid, rect, 100, 100, { camera, board: { x: 0, z: -20, half: 3 } });
    expect(tiles.told.whole).toBeGreaterThanOrEqual(4);
    expect(tiles.told.whole).toBeLessThanOrEqual(9);
  });

  it('hand three no more runs than the last picture needed, and two of each to spare', () => {
    const tiles = new CalmTiles(60, { x: 4, z: 4 });
    const blocks = new CalmBlocks(grid);
    read(blocks);
    const rect = { x0: grid.xMin, z0: grid.zMin, x1: grid.xMin + 60, z1: grid.zMin + 100 };
    const camera = new PerspectiveCamera(50, 1.5, 0.1, 500);
    camera.position.set(0, 60, -50);
    camera.lookAt(0, 0, -50.1);
    camera.updateMatrixWorld();
    const { pieces } = tiles;
    expect(pieces).toHaveLength(4 * CALM_PIECES);
    for (let k = 0; k < 40; k += 1) tiles.look(blocks, grid, rect, 100, 100, { camera });
    const drawn = pieces.filter((piece) => piece.count > 0).length;
    expect(tiles.pieces).toBe(pieces);
    expect(pieces).toHaveLength(drawn + 8);
    // A camera that turns away and back: the same water, whatever stood ready.
    const tiles1 = tiles.told.calm;
    camera.lookAt(0, 200, -50.1);
    camera.updateMatrixWorld();
    for (let k = 0; k < 40; k += 1) tiles.look(blocks, grid, rect, 100, 100, { camera });
    expect(pieces).toHaveLength(8);
    camera.lookAt(0, 0, -50.1);
    camera.updateMatrixWorld();
    tiles.look(blocks, grid, rect, 100, 100, { camera });
    expect(tiles.told.calm).toBe(tiles1);
  });
});

describe('the calm water\'s program', () => {
  const source: Omit<SurfaceSource, 'revision'> & { revision: object } = {
    grid, time: 0, bedRevision: 0, revision: {}, cubic: true, write: (into) => into.fill(0), writeBed: (into) => into.fill(-6), writeAeration: () => {}, writeFlow: () => {},
    tubeColumnWidth: 1, writeTubes: (into) => (into.fill(0, 0, TUBE_CAPACITY * TUBE_STRIDE), 0),
    rollerColumns: 4, rollerColumn0: 0.5, rollerColumnWidth: 1, writeRoller: (into) => { into.fill(0, 0, ROLLER_SLOTS * 4 * ROLLER_STRIDE); return 4; },
    writeSteep: (into) => into.fill(0),
  };
  const solid = (water: WaterSurface) => (water.mesh.children.find((child) => child.name === 'deep-water') as Mesh<BufferGeometry, MeshPhysicalMaterial[]>).material;
  const compile = (material: MeshPhysicalMaterial) => {
    const shader = { uniforms: {}, vertexShader: ShaderLib.physical.vertexShader, fragmentShader: ShaderLib.physical.fragmentShader };
    material.onBeforeCompile(shader as never, undefined as never);
    return shader.fragmentShader;
  };

  // The game only says it in the console when an early end is left; here that is a failure.
  let told: ReturnType<typeof vi.spyOn>;
  beforeEach(() => { told = vi.spyOn(console, 'error').mockImplementation(() => undefined); });
  afterEach(() => { const calls = [...told.mock.calls]; told.mockRestore(); expect(calls).toEqual([]); });

  it('is the Canyon\'s with the lace, told that there is nothing on the water and with no early end; without the lace there is none', () => {
    steepLook.on = true;
    try {
      const water = new WaterSurface(source);
      water.setOptics(SPOT_OPTICS.canyon);
      water.setLook('rich');
      water.setBeachShoreline('surf');
      expect(solid(water)).toHaveLength(1);
      water.setFoamLace(true);
      source.revision = {};
      water.update();
      expect(solid(water)).toHaveLength(4);
      const [whole, calm, under, foamy] = solid(water);
      const text = compile(calm);
      expect(compile(whole)).toContain('varying float vWaterFoam;');
      expect(text).toContain('const float vWaterFoam = 0.0;');
      expect(text).toContain('const float vWaterAir = 0.0;');
      expect(text).not.toContain('waterRollerAt( vWaterWorld.xz, waterTime );');
      expect(text).not.toContain('discard;');
      expect(calm.customProgramCacheKey()).toBe(`${whole.customProgramCacheKey()}-deep-whole-calm`);
      const [below, white] = [compile(under), compile(foamy)];
      const called = (program: string, name: string) => program.split(`${name}( `).length - 2;
      expect(below).toContain('const float vWaterFoam = 0.0;');
      expect(called(below, 'waterSeeThroughMix')).toBe(called(compile(whole), 'waterSeeThroughMix'));
      expect(called(white, 'waterSeeThroughMix')).toBe(called(text, 'waterSeeThroughMix'));
      expect(white).toContain('varying float vWaterFoam;');
      for (const program of [below, white]) {
        expect(program).not.toContain('waterRollerAt( vWaterWorld.xz, waterTime );');
        expect(program).not.toContain('discard;');
      }
      expect(new Set(solid(water).map((material) => material.customProgramCacheKey())).size).toBe(4);
      expect(calm.transparent).toBe(false);
      water.calmApart = false;
      source.revision = {};
      water.update();
      expect(solid(water)).toHaveLength(1);
      water.dispose();
    } finally { steepLook.on = false; }
  });

  it('draws only triangles its list has, also when the graphics level changes in the middle of a sea', () => {
    steepLook.on = true;
    try {
      const water = new WaterSurface(source);
      water.setOptics(SPOT_OPTICS.canyon);
      water.setLook('rich');
      water.setBeachShoreline('surf');
      water.setFoamLace(true);
      const deep = water.mesh.children.find((child) => child.name === 'deep-water') as Mesh<BufferGeometry, MeshPhysicalMaterial[]>;
      const camera = new PerspectiveCamera(60, 1.5, 0.1, 500);
      camera.position.set(0, 8, 0);
      camera.lookAt(0, 0, -40);
      camera.updateMatrixWorld();
      const drawn = () => {
        // The held sea is not a new one: the change alone has to do it.
        water.update();
        (water as unknown as { looked?: object }).looked = undefined;
        const renderer = { properties: { get: () => ({}) }, info: { render: { frame: 1 } }, getRenderTarget: () => null, domElement: { height: 810 } };
        deep.onBeforeRender(renderer as never, undefined as never, camera, undefined as never, undefined as never, undefined as never);
        const { array } = deep.geometry.index!;
        let corners = 0;
        for (const { start, count } of deep.geometry.groups) {
          expect(start + count).toBeLessThanOrEqual(array.length);
          corners += count;
        }
        return { corners, list: array.length };
      };
      source.revision = {};
      const whole = drawn();
      expect(whole.corners).toBeGreaterThan(0);
      setSteadyMedium(true);
      const thin = drawn();
      expect(thin.list).toBeGreaterThan(whole.list);
      expect(thin.corners).toBeGreaterThan(0);
      expect(thin.corners).toBeLessThan(whole.corners);
      setSteadyMedium(false);
      expect(drawn()).toEqual(whole);
      water.dispose();
    } finally { steepLook.on = false; setSteadyMedium(false); }
  });

  it('has no early end with the board\'s groove either, over the steep face or without it, with a turn\'s foam in it or without', () => {
    applyBoardGrooveConfig({ boardGroove: 'on' });
    try {
      for (const [wall, foam] of [[false, false], [true, false], [false, true], [true, true]]) {
        steepLook.on = wall;
        setGrooveFoam(foam);
        const water = new WaterSurface(wall ? source : { ...source, writeSteep: undefined });
        water.setOptics(SPOT_OPTICS.canyon);
        water.setLook('rich');
        water.setBeachShoreline('surf');
        water.setFoamLace(true);
        source.revision = {};
        water.update();
        const [whole, ...told] = solid(water).map(compile);
        expect(whole).toContain('groovePatchActive > 0.5');
        expect(whole.includes('steepHole( vSteepOwn )')).toBe(wall);
        expect(told).toHaveLength(3);
        // The foam lies in the fine patch's program alone: the sea's own have none of it.
        expect(whole).not.toContain('grooveFed');
        for (const program of told) expect(program).not.toContain('discard;');
        water.dispose();
      }
    } finally { steepLook.on = false; setGrooveFoam(false); applyBoardGrooveConfig(undefined); }
  });

  it('leaves the rows of the see-through water out of a picture that looks away from them, and never out of one that shows any', () => {
    steepLook.on = true;
    try {
      // Deep out at sea, and a beach over the last twenty rows.
      const beach = { ...source, revision: {}, writeBed: (into: Float32Array) => { for (let k = 0; k < into.length; k += 1) into[k] = Math.floor(k / grid.nx) < 80 ? -6 : -0.2; } };
      const water = new WaterSurface(beach);
      water.setOptics(SPOT_OPTICS.canyon);
      water.setLook('rich');
      water.setBeachShoreline('surf');
      water.setFoamLace(true);
      beach.revision = {};
      water.update();
      const camera = new PerspectiveCamera(60, 1.5, 0.1, 500);
      const renderer = { properties: { get: () => ({}) }, info: { render: { frame: 1 } }, getRenderTarget: () => null, domElement: { height: 810 } };
      const { drawRange } = water.mesh.geometry;
      const looks = (z: number, toward: number) => {
        camera.position.set(0, 4, z);
        camera.lookAt(0, 3, z + toward);
        camera.updateMatrixWorld();
        water.mesh.onBeforeRender(renderer as never, undefined as never, camera, undefined as never, undefined as never, undefined as never);
        return drawRange.count;
      };
      // The grid runs from z = -100 to 0, the shallow rows from about -21.
      expect(looks(-50, -10)).toBe(0);
      expect(looks(-50, 10)).toBe(Infinity);
      expect(looks(-10, -10)).toBe(Infinity);
      expect(looks(-50, -10)).toBe(0);
      expect(drawRange.start).toBeGreaterThan(0);
      // Back to one mesh for the whole sea: nothing stays left out.
      water.setLook('classic');
      water.update();
      expect([drawRange.start, drawRange.count]).toEqual([0, Infinity]);
      water.dispose();
    } finally { steepLook.on = false; }
  });

  it('says so when a line it changes is gone', () => {
    expect(() => withCalmWater({ fragmentShader: 'void main() {}' })).toThrow('calm water');
    const lines = ['varying float vWaterFoam;', 'varying float vWaterAir;', 'varying float vWaterPlumeDepth;', 'waterRollerAt( vWaterWorld.xz, waterTime );'].join('\n');
    expect(() => withCalmWater({ fragmentShader: lines })).not.toThrow();
    // An early end left over is more work, not another picture: the program stays, and it is said once.
    const older = () => ({ fragmentShader: `${lines}\nif ( steepShown > 0.4 && true && steepHole( vSteepOwn ) ) discard;` });
    const program = older();
    withCalmWater(program);
    withCalmWater(older());
    expect(program.fragmentShader).toContain('steepShown > 0.4');
    expect(told.mock.calls).toEqual([['The calm water has an early end left: if ( steepShown > 0.4 && true && steepHole( vSteepOwn ) ) discard;']]);
    told.mockClear();
  });
});
