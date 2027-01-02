import { Box3, FrontSide, Matrix4, PerspectiveCamera, ShaderLib, Vector3, Vector4, type BufferGeometry, type GeometryGroup, type Mesh, type MeshPhysicalMaterial } from 'three';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  STEEP_AHEAD, STEEP_BACK, STEEP_FLOATS, STEEP_HEAD, STEEP_LANES, STEEP_LANE_SPACING, STEEP_LANE_STRIDE, STEEP_SLOTS, STEEP_SLOT_FLOATS, SteepMap, SteepStack, emptyLane, writeLane,
} from '../../wave/steepMap';
import { ROLLER_SLOTS, ROLLER_STRIDE } from '../../wave/SpillingRoller';
import { corners as cornersOfWave, stripTriangles, type SteepStripMesh } from '../SteepStripMesh';
import { WaterSurface, type SurfaceSource } from '../WaterSurface';
import { SPOT_OPTICS } from '../waterOptics';
import { applyBoardGrooveConfig } from './boardGrooveGlsl';
import { CalmBlocks, FOAM_LEAST } from './calmWater';
import { deepCoarseRows } from './deepWater';
import { STRIP, STRIP_ROWS, steepLook, stripRow } from './steepGlsl';
import { WALL_CALM, WALL_WHITE, WALL_WHOLE, WallTiles, onFine, wallTiles, wallTriangles } from './wallTiles';

let seed = 11;
const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const grid = { xMin: -40, zMin: -120, spacing: 1, nx: 81, nz: 141 };
const nodes = grid.nx * grid.nz;
const names = (index: ArrayLike<number>) => Array.from({ length: index.length / 3 }, (_, k) => `${index[3 * k]} ${index[3 * k + 1]} ${index[3 * k + 2]}`);

/** A wave's lanes: its crest's z at x, its face's length, its height, and where along shore its first lane is. */
function lay(into: Float32Array, slot: number, crest: (x: number) => number, { L = 4, top = 2, x = -23, d = 1, g = 1 } = {}): void {
  const head = slot * STEEP_SLOT_FLOATS;
  let z0 = Infinity, z1 = -Infinity;
  for (let n = 0; n < STEEP_LANES; n += 1) {
    const zc = crest(x + n * STEEP_LANE_SPACING);
    z0 = Math.min(z0, zc - STEEP_BACK);
    z1 = Math.max(z1, zc + L + STEEP_AHEAD);
    writeLane(into, head + STEEP_HEAD + n * STEEP_LANE_STRIDE, { zc, L, m: 0.5 * L, top, low: 0, d, g: n > 2 && n < STEEP_LANES - 3 ? g : 0, c: 6 });
  }
  into.set([x, STEEP_LANES, z0, z1, 0, 1, slot + 1, slot], head);
}

describe('the steep wall\'s tiles', () => {
  it('hold each of a wave\'s triangles once, whichever way round, and a wave stays one piece of the list', () => {
    const today = names(stripTriangles());
    for (const footFirst of [false, true]) {
      const now = names(wallTriangles(footFirst)), one = cornersOfWave() / 3;
      expect(now).toHaveLength(today.length);
      for (let slot = 0; slot < STEEP_SLOTS; slot += 1) expect(now.slice(slot * one, (slot + 1) * one).sort()).toEqual(today.slice(slot * one, (slot + 1) * one).sort());
    }
  });

  it('know the board\'s piece of water from beside it', () => {
    let seen = [0, 0, 0];
    for (let round = 0; round < 4000; round += 1) {
      const heading = 7 * random(), piece = { x: 6 * random() - 3, z: 6 * random() - 3, cos: Math.cos(heading), sin: Math.sin(heading), across: 0.5 + 3 * random(), along: 1 + 5 * random() };
      const [x0, z0] = [10 * random() - 5, 10 * random() - 5], [x1, z1] = [x0 + 0.2 + 2 * random(), z0 + 0.2 + 3 * random()], answer = onFine(piece, x0, z0, x1, z1);
      let least = Infinity, most = -Infinity;
      for (let v = 0; v <= 8; v += 1) for (let u = 0; u <= 8; u += 1) {
        const [dx, dz] = [x0 + ((x1 - x0) * u) / 8 - piece.x, z0 + ((z1 - z0) * v) / 8 - piece.z];
        // `groovePatchInside`.
        const inside = Math.min(piece.across - Math.abs(dx * piece.cos - dz * piece.sin), piece.along - Math.abs(dx * piece.sin + dz * piece.cos));
        least = Math.min(least, inside);
        most = Math.max(most, inside);
      }
      seen[answer] += 1;
      if (answer === 0) expect(most).toBeLessThanOrEqual(1e-9);
      if (answer === 2) expect(least).toBeGreaterThan(0.1);
      if (least > 0.16) expect(answer).toBe(2);
    }
    expect(Math.min(...seen)).toBeGreaterThan(50);
  });

  it('are drawn once wherever the picture has any of their water, and with less only where there is nothing on it', () => {
    const lanes = new Float32Array(STEEP_FLOATS), map = new SteepMap(lanes), tiles = new WallTiles(map), stack = new SteepStack(), one = emptyLane(), spot = { z: 0, y: 0 };
    const blocks = new CalmBlocks(grid), surface = new Float32Array(2 * nodes), air = new Float32Array(2 * nodes), bed = new Float32Array(nodes), spans = new Float32Array(2 * grid.nz);
    const at = (x: number, z: number) => {
      const [gx, gz] = [x - grid.xMin, z - grid.zMin], [i, j] = [Math.floor(gx), Math.floor(gz)], [a, b] = [gx - i, gz - j], o = 2 * (j * grid.nx + i), row = 2 * grid.nx;
      return (1 - b) * ((1 - a) * surface[o] + a * surface[o + 2]) + b * ((1 - a) * surface[o + row] + a * surface[o + row + 2]);
    };
    const indices = [wallTriangles(true), wallTriangles()], count = { calm: 0, white: 0, whole: 0, open: 0, hidden: 0, gone: 0, near: 0, rim: 0, moved: 0 };
    const everywhere = new Box3(new Box3().min.set(-500, -8, -500), new Box3().max.set(500, 12, 500));
    for (let round = 0; round < 16; round += 1) {
      lanes.fill(0);
      const slant = 0.3 * (random() - 0.5), first = -70 + 20 * random();
      lay(lanes, 0, (x) => first + slant * x + 0.4 * Math.sin(x / 5), { L: 2 + 5 * random(), top: 1.5 + random() });
      if (round % 2) lay(lanes, 1, (x) => first + 18 + (round % 4 === 1 ? 4 + 0.6 * x : 26), { L: 4, x: -21 });
      const foam = random() ** 2, shore = -10 - 30 * random();
      for (let j = 0; j < grid.nz; j += 1) for (let i = 0; i < grid.nx; i += 1) {
        const n = j * grid.nx + i;
        surface[2 * n] = 0.8 * Math.sin(j / 6 + i / 20);
        surface[2 * n + 1] = 0;
        air[2 * n] = 0;
        bed[n] = Math.min(1, -6 + 0.055 * j + (grid.zMin + j > shore ? 4 : 0));
      }
      // Patches of foam, as large as they are.
      for (let patch = 0; patch < 14 * foam; patch += 1) {
        const [i0, j0] = [Math.floor(70 * random()), 30 + Math.floor(60 * random())];
        for (let j = j0; j < j0 + 6; j += 1) for (let i = i0; i < i0 + 8; i += 1) surface[2 * (j * grid.nx + i) + 1] = 0.5 * random();
      }
      deepCoarseRows(surface, bed, grid.nx, grid.nz, spans);
      blocks.read(surface, air, spans, grid.nz - 1);
      blocks.markSteep(lanes, grid);
      const roller = new Float32Array(ROLLER_SLOTS * 4 * ROLLER_STRIDE);
      roller.set([first, 3, 1], ROLLER_STRIDE);
      if (round % 3 === 0) blocks.markRoller(roller, 4, 0, 1, grid);
      tiles.read(blocks, bed, grid);
      for (let look = 0; look < 6; look += 1) {
        const camera = new PerspectiveCamera(30 + 50 * random(), 16 / 9, 0.1, 2000);
        camera.position.set(50 * (random() - 0.5), 1 + 8 * random(), first + 30 * (random() - 0.4));
        camera.lookAt(20 * (random() - 0.5), 0.5, first + 10 * random());
        camera.updateMatrixWorld();
        const view = new Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse), heading = 7 * random();
        const fine = look % 2 ? { x: 10 * (random() - 0.5), z: first + 6 * random() - 3, cos: Math.cos(heading), sin: Math.sin(heading), across: 2, along: 4 } : undefined;
        const over = look !== 5, deep = look !== 4;
        const { solid, open } = tiles;
        // Three times: the solid tiles' runs may be too few at first, and then those of the thin ones.
        for (let again = 0; again < 3; again += 1) tiles.look({ camera, fine, over, ready: () => true, deep: (slot) => deep && slot === 0 }, () => everywhere);
        const corners = [solid, open].map((list, which) => {
          const index = indices[which], out = new Map<number, number>();
          // The see-through strip has whole waves first.
          for (const { start, count: many, materialIndex } of list) for (let k = start - which * STEEP_SLOTS * cornersOfWave(); k < start - which * STEEP_SLOTS * cornersOfWave() + many; k += 6) {
            const a = index[k], r = Math.floor(a / STRIP.stations) % STRIP_ROWS, s = a % STRIP.stations, slot = Math.floor(a / STRIP.stations / STRIP_ROWS), cell = (slot * (STRIP_ROWS - 1) + r) * (STRIP.stations - 1) + s;
            expect(out.has(cell)).toBe(false);
            out.set(cell, which ? 3 : materialIndex!);
          }
          return out;
        });
        // The tiles at the board, cell by cell.
        const { near } = tiles;
        for (const { start, count: many, materialIndex } of near.pieces) for (let k = start; k < start + many; k += 6) {
          const a = near.index[k], r = Math.floor(a / STRIP.stations) % STRIP_ROWS, cell = (Math.floor(a / STRIP.stations / STRIP_ROWS) * (STRIP_ROWS - 1) + r) * (STRIP.stations - 1) + (a % STRIP.stations);
          expect([...near.index.subarray(k, k + 6)]).toEqual([a, a + STRIP.stations, a + 1, a + 1, a + STRIP.stations, a + STRIP.stations + 1]);
          expect(corners[0].has(cell)).toBe(false);
          corners[0].set(cell, materialIndex!);
          count.near += 1;
          if (materialIndex === WALL_WHOLE) count.rim += 1;
        }
        expect(near.pieces.reduce((sum, piece) => sum + piece.count, 0)).toBe(near.corners);
        for (let slot = 0; slot < STEEP_SLOTS; slot += 1) if (map.count(slot) > 0) for (let r = 0; r < STRIP_ROWS - 1; r += 4) for (let s = 0; s < STRIP.stations - 1; s += 3) {
          const cell = (slot * (STRIP_ROWS - 1) + r) * (STRIP.stations - 1) + s, kind = corners[1].get(cell) ?? corners[0].get(cell);
          expect(corners[0].has(cell) && corners[1].has(cell)).toBe(false);
          const x = map.from(slot) + STRIP.apart * s;
          if (!map.laneAt(slot, x, one)) continue;
          const own = one.zc + stripRow(r, one.L);
          stack.at(map, x);
          stack.put(own, at(x, own), spot);
          const p = new Vector4(x, spot.y, spot.z, 1).applyMatrix4(view), inView = p.w > 0.1 && Math.abs(p.x) < p.w && Math.abs(p.y) < p.w;
          const inside = fine ? Math.min(fine.across - Math.abs((x - fine.x) * fine.cos - (own - fine.z) * fine.sin), fine.along - Math.abs((x - fine.x) * fine.sin + (own - fine.z) * fine.cos)) : -1;
          if (kind === undefined) { count.gone += 1; if (inView) { expect(inside).toBeGreaterThan(0.1); count.hidden += 1; } continue; }
          const [i, j] = [Math.floor(x - grid.xMin), Math.floor(own - grid.zMin)];
          if (kind === 3) { count.open += 1; expect(deep && slot === 0).toBe(false); continue; }
          // Thin water is see-through in a wave that has been in any.
          if (!(deep && slot === 0)) {
            // Where it is drawn: there its pixels ask, not where it has its own water.
            const [gx, gz] = [x - grid.xMin, spot.z - grid.zMin], n = Math.floor(gz) * grid.nx + Math.floor(gx), [a, b] = [gx % 1, gz % 1];
            const under = (1 - b) * ((1 - a) * bed[n] + a * bed[n + 1]) + b * ((1 - a) * bed[n + grid.nx] + a * bed[n + grid.nx + 1]);
            expect(spot.y - under).toBeGreaterThan(0.4);
            if (Math.abs(spot.z - own) > 1) count.moved += 1;
          }
          if (kind === WALL_WHOLE) { count.whole += 1; continue; }
          expect(over).toBe(true);
          expect(inside).toBeLessThanOrEqual(1e-6);
          for (let next = 0; next < STEEP_SLOTS; next += 1) if (next !== slot && map.laneAt(next, x, one)) expect(own > one.zc - STEEP_BACK && own < one.zc + one.L + STEEP_AHEAD).toBe(false);
          if (kind === WALL_WHITE) { count.white += 1; continue; }
          expect(kind).toBe(WALL_CALM);
          count.calm += 1;
          for (const k of [0, 1, grid.nx, grid.nx + 1]) expect(surface[2 * (j * grid.nx + i + k) + 1]).toBeLessThanOrEqual(FOAM_LEAST);
        }
      }
    }
    // Most cells of those tiles have none of the rim.
    expect(count.rim).toBeLessThan(0.5 * count.near);
    for (const [name, many] of Object.entries(count)) expect([name, many > 40]).toEqual([name, true]);
  });

  it('are thin water where a wave has been in any, tile by tile, and draw the whole program where a run is wanting or a program not made', () => {
    const lanes = new Float32Array(STEEP_FLOATS), map = new SteepMap(lanes), tiles = new WallTiles(map), blocks = new CalmBlocks(grid);
    lay(lanes, 0, () => -60);
    const surface = new Float32Array(2 * nodes), bed = new Float32Array(nodes).fill(-6), spans = new Float32Array(2 * grid.nz);
    for (let n = 0; n < nodes; n += 1) if (n % grid.nx > 40) bed[n] = -0.1;
    // Foam on every second block along the shore.
    for (let n = 0; n < nodes; n += 1) if (n % grid.nx % 8 === 6) surface[2 * n + 1] = 0.5;
    deepCoarseRows(surface, bed, grid.nx, grid.nz, spans);
    const camera = new PerspectiveCamera(50, 1.5, 0.1, 500), look = (more: object) => { tiles.look({ camera, over: true, all: true, ready: () => true, deep: () => false, ...more }, () => new Box3()); return { ...tiles.told }; };
    blocks.read(surface, new Float32Array(2 * nodes), spans, grid.nz - 1);
    tiles.read(blocks, bed, grid);
    const settled = (more: object) => { for (let k = 0; k < 2; k += 1) look(more); return look(more); };
    const { calm, white, whole, open } = look({}), corners = (list: GeometryGroup[]) => list.reduce((sum, piece) => sum + piece.count, 0);
    expect(calm + white + whole + open).toBe(wallTiles());
    expect(open).toBeGreaterThan(60);
    // The first time few runs stood ready; now there are enough.
    const later = settled({});
    expect(later.whole).toBe(0);
    expect(later.calm).toBeGreaterThan(calm);
    expect(corners(tiles.solid) + corners(tiles.open)).toBeGreaterThanOrEqual(cornersOfWave());
    expect(settled({ ready: (program: number) => program === WALL_CALM })).toMatchObject({ white: 0, calm: later.calm, whole: later.white });
    expect(settled({ deep: () => true })).toMatchObject({ open: 0 });
    expect(settled({ over: false })).toMatchObject({ calm: 0, white: 0, open: later.open });
  });
});

describe('the plain wall\'s programs', () => {
  let told: ReturnType<typeof vi.spyOn>;
  beforeEach(() => { steepLook.on = true; told = vi.spyOn(console, 'error').mockImplementation(() => undefined); });
  afterEach(() => { steepLook.on = false; applyBoardGrooveConfig(undefined); const calls = [...told.mock.calls]; told.mockRestore(); expect(calls).toEqual([]); });

  let wall = false, crowd = false, sand = false;
  const source = {
    grid, time: 0, bedRevision: 0, revision: {}, cubic: true, write: (into: Float32Array) => into.fill(0), writeBed: (into: Float32Array) => { for (let n = 0; n < into.length; n += 1) into[n] = sand && grid.zMin + Math.floor(n / grid.nx) > -28 ? -0.2 : -6; }, writeAeration: () => {}, writeFlow: () => {},
    rollerColumns: 4, rollerColumn0: 0.5, rollerColumnWidth: 1, writeRoller: (into: Float32Array) => { into.fill(0, 0, ROLLER_SLOTS * 4 * ROLLER_STRIDE); return 4; },
    writeSteep: (into: Float32Array) => { into.fill(0); if (wall) lay(into, 1, () => -60); if (crowd) for (const slot of [0, 2]) lay(into, slot, () => -30 - 30 * slot); },
  } as unknown as SurfaceSource & { revision: object };
  type Strip = Mesh<BufferGeometry, MeshPhysicalMaterial[]>;
  const sea = () => {
    const water = new WaterSurface(source);
    water.wallApart = true;
    water.setOptics(SPOT_OPTICS.canyon);
    water.setLook('rich');
    water.setBeachShoreline('surf');
    water.setFoamLace(true);
    const next = () => { source.revision = {}; water.update(); };
    next();
    const open = water.mesh.children.find((child) => child.name === 'steep face') as Strip, solid = open.children[0] as Strip;
    return { water, next, open, solid };
  };
  const compile = (material: MeshPhysicalMaterial) => {
    const shader = { uniforms: {}, vertexShader: ShaderLib.physical.vertexShader, fragmentShader: ShaderLib.physical.fragmentShader };
    material.onBeforeCompile(shader as never, undefined as never);
    return shader;
  };

  it('are the solid wall\'s, with no early end, told what is not on the tile, and show the side that looks up', () => {
    for (const groove of [false, true]) {
      applyBoardGrooveConfig(groove ? { boardGroove: 'on' } : undefined);
      wall = false;
      const { water, solid } = sea();
      expect(solid.material).toHaveLength(3);
      const [whole, calm, white] = solid.material.map(compile);
      expect(whole.fragmentShader).toContain('steepOther( int( steepWhose - 3.5 )');
      for (const { fragmentShader, vertexShader } of [calm, white]) {
        expect(fragmentShader).not.toContain('discard;');
        expect(fragmentShader).not.toContain('gl_FrontFacing');
        expect(fragmentShader).toContain('float faceDirection = 1.0;');
        expect(vertexShader).toBe(whole.vertexShader);
        // What is under the water shows through each.
        expect(fragmentShader.split('waterSeeThroughMix(').length).toBe(whole.fragmentShader.split('waterSeeThroughMix(').length);
      }
      expect(calm.fragmentShader).toContain('const float vWaterFoam = 0.0;');
      expect(calm.fragmentShader).not.toContain('waterRollerAt( vWaterWorld.xz, waterTime );');
      expect(white.fragmentShader).toContain('varying float vWaterFoam;');
      expect(white.fragmentShader).toContain('waterRollerAt( vWaterWorld.xz, waterTime );');
      expect(solid.material.map(({ side }) => side === FrontSide)).toEqual([false, true, true]);
      expect(new Set(solid.material.map((material) => material.customProgramCacheKey())).size).toBe(3);
      water.dispose();
    }
  });

  it('are used cell by cell round the board, and the cells\' list goes to the card whole', () => {
    applyBoardGrooveConfig({ boardGroove: 'on' });
    wall = true;
    const { water, next } = sea(), strip = (water as unknown as { strip: SteepStripMesh }).strip;
    next();
    const camera = new PerspectiveCamera(60, 1.5, 0.1, 500), index = (strip.mesh.children[1] as Strip).geometry.index!, all = { has: () => true } as never, was = index.version;
    camera.position.set(0, 4, -40);
    camera.lookAt(0, 0, -60);
    camera.updateMatrixWorld();
    // An eye over the water.
    strip.place(camera, true, () => 0);
    strip.look({ camera }, all);
    expect(index.version).toBe(was);
    strip.look({ camera, fine: { x: 0, z: -58, cos: 1, sin: 0, across: 2, along: 3 } }, all);
    expect(strip.told!.board).toBeGreaterThan(0);
    // A range of it, sent in the middle of a picture, cost an M1 1.5 to 1.9 ms.
    expect(index.version).toBe(was + 1);
    expect(index.updateRanges).toEqual([]);
    water.dispose();
  });

  it('leave the see-through wall its place in the order of drawing', () => {
    // three.js goes by the sphere's middle. Where wall and sea lie one on the other in thin water both are seen, and the other way round that is another picture.
    [wall, crowd, sand] = [true, true, true];
    const { water, next, open } = sea(), sphere = () => open.geometry.boundingSphere!.clone();
    next();
    const strip = (water as unknown as { strip: SteepStripMesh }).strip;
    expect(strip.tiled).toBe(true);
    const tiles = sphere();
    water.wallApart = false;
    next();
    expect(strip.tiled).toBe(false);
    const today = sphere();
    expect([0, 1, 2].map((slot) => strip.isSolid(slot))).toEqual([false, true, true]);
    expect(tiles.center.distanceTo(today.center)).toBeLessThan(1e-6);
    // But it holds every wave: a tile of any may be drawn see-through where a run is wanting.
    for (const slot of [0, 1, 2]) { const { x0, z0, x1, z1 } = strip.reach(slot)!; for (const x of [x0, x1]) for (const z of [z0, z1]) expect(tiles.containsPoint(new Vector3(x, 1, z))).toBe(true); }
    [wall, crowd, sand] = [false, false, false];
    water.dispose();
  });

  it('are made before a wall stands, are used once they are, and not at all without `wallApart`', () => {
    wall = false;
    const { water, next, open, solid } = sea(), camera = new PerspectiveCamera(60, 1.5, 0.1, 500), info = { render: { frame: 0 } };
    const renderer = { properties: { get: () => ({}) }, info, getRenderTarget: () => null, domElement: { height: 810 } };
    camera.position.set(0, 4, -40);
    camera.lookAt(0, 0, -60);
    camera.updateMatrixWorld();
    /** A picture as three draws it: the material and the corners of each piece that has any. */
    const picture = () => {
      info.render.frame += 1;
      const drawn: [string, number, number][] = [];
      // Every piece is in the list before the first is drawn.
      const pieces = open.visible ? [solid, open].flatMap((mesh) => mesh.geometry.groups.map((piece) => [mesh, piece] as const)) : [];
      for (const [mesh, piece] of pieces) {
        mesh.onBeforeRender(renderer as never, undefined as never, camera, mesh.geometry, mesh.material[piece.materialIndex!], piece as never);
        if (piece.count === 3) expect(piece.start).toBe(mesh.geometry.index!.count - 3);
        if (piece.count) drawn.push([mesh.name.includes('solid') ? 'solid' : 'open', piece.materialIndex!, piece.count]);
      }
      water.mesh.onBeforeRender(renderer as never, undefined as never, camera, water.mesh.geometry, water.mesh.material, null as never);
      return drawn;
    };
    expect(picture()).toEqual([]);
    next();
    // Each once, a triangle with nothing in it.
    expect(picture()).toEqual([['solid', 0, 3], ['solid', 1, 3], ['solid', 2, 3], ['open', 0, 3]]);
    next();
    expect(picture()).toEqual([]);
    wall = true;
    next();
    let now = picture();
    expect(now.length).toBeGreaterThan(0);
    expect(now.every(([which, program]) => which === 'solid' && program === WALL_CALM)).toBe(true);
    water.wallApart = false;
    next();
    expect(picture()).toEqual([['solid', 0, cornersOfWave()]]);
    water.wallApart = true;
    // Another look: whole until its programs are there.
    water.mesh.material.needsUpdate = true;
    next();
    now = picture();
    expect(now.every(([which, program]) => which === 'solid' && program === WALL_WHOLE)).toBe(true);
    next();
    picture();
    next();
    expect(picture().every(([, program]) => program === WALL_CALM)).toBe(true);
    // The same where every slot has a wall: a big sea may bring three before its programs are there.
    crowd = true;
    water.mesh.material.needsUpdate = true;
    next();
    const had = new Set(picture().map(([which, program]) => `${which} ${program}`));
    expect(had.has('solid 1') || had.has('solid 2')).toBe(false);
    next();
    const tried = picture().filter(([, , count]) => count === 3).map(([which, program]) => `${which} ${program}`);
    expect(tried).toEqual(['solid 0', 'solid 1', 'solid 2', 'open 0'].filter((one) => !had.has(one)));
    for (const { geometry } of [solid, open]) expect([...geometry.index!.array.slice(-3)]).toEqual([0, 0, 0]);
    next();
    expect(picture().filter(([, , count]) => count === 3)).toEqual([]);
    crowd = false;
    // Without the lace nothing is known of the foam.
    water.setFoamLace(false);
    next();
    expect(solid.geometry.groups).toEqual([{ start: cornersOfWave(), count: cornersOfWave(), materialIndex: 0 }]);
    water.dispose();
  });
});
