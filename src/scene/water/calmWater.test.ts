import { Matrix4, PerspectiveCamera, ShaderLib, Vector4, type BufferGeometry, type Mesh, type MeshPhysicalMaterial } from 'three';
import { describe, expect, it } from 'vitest';
import { WaterSurface, type SurfaceSource } from '../WaterSurface';
import { SPOT_OPTICS } from '../waterOptics';
import { ROLLER_SLOTS, ROLLER_STRIDE } from '../../wave/SpillingRoller';
import { TUBE_CAPACITY, TUBE_STRIDE } from '../../wave/tubeTable';
import { AIR_LEAST, BLOCK, CALM_PIECES, CalmBlocks, CalmTiles, FOAM_LEAST, withCalmWater } from './calmWater';
import { deepCoarseRows } from './deepWater';
import { THIN, thinTriangles } from './thinTile';
import { createPatchGeometry } from './richPatch';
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
      if (tiles.pieces[2 * CALM_PIECES - 1].count) full += 1;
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
        const under = over && grid.xMin + i0 > over.x0 + 0.5 && grid.xMin + i0 + tile.x < over.x1 - 0.5 && grid.zMin + j0 > over.z0 + 0.5 && grid.zMin + j0 + tile.z < over.z1 - 0.5;
        expect(drawn[t]).toBeLessThanOrEqual(1);
        if (inside && !under) expect(drawn[t]).toBe(1);
        if (drawn[t] && by[t] === 1) { calm += 1; expect(foam).toBeLessThanOrEqual(FOAM_LEAST); }
      }
    }
    expect(calm).toBeGreaterThan(1000);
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
    surface[2 * (90 * nx + 5) + 1] = 0.5;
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
    const { thin, calm, whole } = tiles.told;
    expect(thin).toBeGreaterThan(5);
    expect(thin).toBeLessThan(calm + whole);
    // The corners of the patch's mesh are numbered row by row before its skirt.
    for (const { start, count } of tiles.pieces) {
      if (!count || start < own) continue;
      expect((start - own) % per + count % per).toBe(0);
      for (let t = (start - own) / per; t < (start - own + count) / per; t += 1) {
        const [x0, z0] = [16 * (t % 6), 16 * Math.floor(t / 6)];
        expect([x0, z0]).not.toEqual([0, 80]);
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

  it('leave what the see-through layer covers on the picture, and the fine water round the board, to the whole program', () => {
    const tiles = new CalmTiles(60, { x: 4, z: 4 });
    const blocks = new CalmBlocks(grid);
    read(blocks);
    const rect = { x0: grid.xMin, z0: grid.zMin, x1: grid.xMin + 60, z1: grid.zMin + 100 };
    const camera = new PerspectiveCamera(50, 1.5, 0.1, 500);
    camera.position.set(0, 8, 0);
    camera.lookAt(0, 0, -20);
    camera.updateMatrixWorld();
    const view = new Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
    const whole = () => tiles.told.whole;
    tiles.look(blocks, grid, rect, 100, 100, { camera });
    expect([whole(), tiles.told.calm > 50]).toEqual([0, true]);
    // The middle of the picture: 120 by 80 texels of a 720 by 480 layer.
    tiles.look(blocks, grid, rect, 100, 100, { camera, under: { place: new Vector4(300, 200, 720, 480), width: 120, height: 80, view } });
    expect(whole()).toBeGreaterThan(0);
    expect(tiles.told.calm).toBeGreaterThan(20);
    tiles.look(blocks, grid, rect, 100, 100, { camera, under: { place: new Vector4(), width: 120, height: 80, view } });
    expect(whole()).toBe(0);
    tiles.look(blocks, grid, rect, 100, 100, { camera, board: { x: 0, z: -20, half: 3 } });
    expect(whole()).toBeGreaterThanOrEqual(4);
    expect(whole()).toBeLessThanOrEqual(9);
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
      const [whole, calm] = solid(water);
      const text = compile(calm);
      expect(compile(whole)).toContain('varying float vWaterFoam;');
      expect(text).toContain('const float vWaterFoam = 0.0;');
      expect(text).toContain('const float vWaterAir = 0.0;');
      expect(text).not.toContain('waterRollerAt( vWaterWorld.xz, waterTime );');
      expect(text).not.toContain('discard;');
      expect(calm.customProgramCacheKey()).toBe(`${whole.customProgramCacheKey()}-whole-calm`);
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

  it('says so when a line it changes is gone', () => {
    expect(() => withCalmWater({ fragmentShader: 'void main() {}' })).toThrow('calm water');
  });
});
