import { Frustum, Matrix4, Mesh, MeshBasicMaterial, PerspectiveCamera, PlaneGeometry, Vector3, type BufferGeometry, type WebGLRenderer } from 'three';
import { describe, expect, it } from 'vitest';
import { POOL_BARREL_FACES } from '../../wave/pool';
import { PoolWave } from '../../wave/pool/PoolWave';
import { WaterSurface, type SurfaceSource } from '../WaterSurface';
import { PoolPatch } from './poolPatch';
import { PATCH_SKIRT } from './richPatch';
import { TILE_REACH, TILE_STRIP, WaterTiles } from './waterTiles';

const grid = { nx: 101, nz: 141, spacing: 1, xMin: -50, zMin: -200 };
const source: SurfaceSource = { grid, revision: 0, time: 0, bedRevision: 0, cubic: true, write: (data) => data.fill(0), writeBed: (data) => data.fill(-3) };
const flat = () => new PlaneGeometry(100, 140, 100, 140).rotateX(-Math.PI / 2);

/** Every triangle as its three corners, turned so that the smallest comes first: the same list for the same triangles, wound the same way. */
const trianglesOf = (geometry: BufferGeometry) => {
  const { array, count } = geometry.index!;
  const list: string[] = [];
  for (let t = 0; t < count; t += 3) {
    const corners = [array[t], array[t + 1], array[t + 2]];
    while (corners[0] !== Math.min(...corners)) corners.push(corners.shift()!);
    list.push(corners.join(' '));
  }
  return list;
};

/** The game's kinds of view: behind the surfer, from the side, from above, from the beach, and under water. */
const views: [string, [number, number, number], [number, number, number]][] = [
  ['behind the surfer', [-6, 2.2, -128], [6, 0.6, -122]],
  ['from the side', [4, 1.6, -108], [0, 1, -125]],
  ['from above', [-20, 60, -90], [0, 0, -130]],
  ['from the beach', [30, 3, -62], [0, 1, -130]],
  ['under water', [2, -1.2, -118], [0, 0.4, -128]],
];
const look = (from: [number, number, number], to: [number, number, number]) => {
  const camera = new PerspectiveCamera(50, 1512 / 982, 0.1, 2000);
  camera.position.set(...from);
  camera.lookAt(...to);
  camera.updateMatrixWorld();
  return camera;
};

describe('the pool\'s water in view, tile by tile', () => {
  it('puts the same triangles in another order, wound the same way', () => {
    for (const [make, size] of [[flat, 16], [() => new PoolPatch(new PoolWave({ x: 0, z: -130 }, POOL_BARREL_FACES.big)).geometry, 8]] as const) {
      const before = trianglesOf(make());
      const geometry = make();
      new WaterTiles(geometry, size);
      const after = trianglesOf(geometry);
      expect(after).not.toEqual(before);
      expect(after.sort()).toEqual(before.sort());
    }
  });

  it('draws the new tube\'s tiles in strips: the same triangles in the same tiles, and a card that keeps 16 corners works out far fewer', () => {
    /** Corners worked out when the last 16 are kept. */
    const worked = ({ array, count }: { array: ArrayLike<number>; count: number }) => {
      const kept: number[] = [];
      let n = 0;
      for (let k = 0; k < count; k += 1) {
        if (kept.includes(array[k])) continue;
        n += 1;
        kept.push(array[k]);
        if (kept.length > 16) kept.shift();
      }
      return n;
    };
    for (const [make, size] of [[flat, 16], [() => new PoolPatch(new PoolWave({ x: 0, z: -130 }, 2, 'on')).geometry, 8]] as const) {
      const rows = make(), strips = make();
      const was = new WaterTiles(rows, size), is = new WaterTiles(strips, size, TILE_STRIP);
      const ends = (tiles: WaterTiles) => (tiles as unknown as { ends: Int32Array }).ends;
      expect(ends(is)).toEqual(ends(was));
      const before = trianglesOf(rows), after = trianglesOf(strips);
      let from = 0;
      for (const end of ends(is)) {
        expect(after.slice(from / 3, end / 3).sort()).toEqual(before.slice(from / 3, end / 3).sort());
        from = end;
      }
      expect(worked(strips.index!)).toBeLessThan(0.75 * worked(rows.index!));
    }
  });

  it.each(views)('draws the new tube\'s nearest rows first, and the same tiles as before: %s', (_name, from, to) => {
    const camera = look(from, to), toward = Math.sign(to[2] - from[2]);
    for (const width of [100, 20]) {
      const [rows, strips] = [undefined, TILE_STRIP].map((strip) => {
        const mesh = new Mesh(new PlaneGeometry(width, 140, width, 140).rotateX(-Math.PI / 2), new MeshBasicMaterial());
        mesh.position.set(0, 0, -130);
        mesh.updateMatrixWorld();
        const tiles = new WaterTiles(mesh.geometry, 16, strip);
        tiles.look(mesh, camera);
        return tiles;
      });
      const drawn = (tiles: WaterTiles) => tiles.list.flatMap(({ start, count }) => Array.from({ length: count / 3 }, (_, t) => start / 3 + t)).sort((a, b) => a - b);
      expect(drawn(strips)).toEqual(drawn(rows));
      // A row of tiles is one stretch of the index, the lowest z first.
      const starts = strips.list.map(({ start }) => start), sorted = [...starts].sort((a, b) => a - b);
      if (toward > 0) expect(starts).toEqual(sorted);
      else {
        const place = strips.geometry.attributes.position.array, index = strips.geometry.index!.array;
        const row = starts.map((start) => Math.floor((place[3 * index[start] + 2] + 70) / 16));
        expect(row).toEqual([...row].sort((a, b) => b - a));
      }
    }
  });

  it.each(views)('leaves out nothing that is in the picture: %s', (_name, from, to) => {
    const camera = look(from, to);
    const mesh = new Mesh(flat(), new MeshBasicMaterial());
    mesh.position.set(0, 0, -130);
    mesh.updateMatrixWorld();
    const tiles = new WaterTiles(mesh.geometry, 16);
    tiles.look(mesh, camera);
    const drawn = new Uint8Array(mesh.geometry.index!.count / 3);
    let share = 0;
    for (const { start, count } of tiles.list) for (let t = start / 3; t < (start + count) / 3; t += 1) { drawn[t] += 1; share += 1 / drawn.length; }
    expect(Math.max(...drawn)).toBe(1);
    // It does leave something out: the least from the beach, which looks over nearly all of this small pool.
    expect(share).toBeLessThan(0.95);
    const { planes } = new Frustum().setFromProjectionMatrix(new Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
    const { array } = mesh.geometry.index!;
    const at = mesh.geometry.attributes.position;
    const corners = [0, 1, 2].map(() => new Vector3());
    // A cheap, even scatter of heights up to the reach: a triangle left out lies wholly outside one plane, whatever its corners' heights.
    let missed = 0;
    for (let t = 0; t < drawn.length; t += 1) {
      if (drawn[t]) continue;
      corners.forEach((corner, c) => {
        const v = array[3 * t + c];
        corner.set(at.getX(v), (((v * 0.6180339887) % 1) * 2 - 1) * TILE_REACH, at.getZ(v) - 130);
      });
      if (!planes.some((plane) => corners.every((corner) => plane.distanceToPoint(corner) < 0))) missed += 1;
    }
    expect(missed).toBe(0);
  });

  it('draws the first run with three, the others after it, and leaves the whole index to whoever does not ask', () => {
    const mesh = new Mesh(flat(), new MeshBasicMaterial());
    mesh.position.set(0, 0, -130);
    mesh.updateMatrixWorld();
    const tiles = new WaterTiles(mesh.geometry, 16);
    const calls: number[][] = [];
    const renderer = {
      getContext: () => ({ TRIANGLES: 4, UNSIGNED_INT: 5125, UNSIGNED_SHORT: 5123, drawElements: (_mode: number, count: number, type: number, offset: number) => calls.push([count, type, offset]) }),
      info: { update: () => {} },
    } as unknown as WebGLRenderer;
    tiles.look(mesh, look([-6, 2.2, -128], [6, 0.6, -122]));
    const { list } = tiles;
    expect(list.length).toBeGreaterThan(2);
    expect(mesh.geometry.drawRange).toEqual(list[0]);
    tiles.rest(renderer);
    const wide = mesh.geometry.index!.array instanceof Uint32Array;
    expect(calls).toEqual(list.slice(1).map(({ start, count }) => [count, wide ? 5125 : 5123, start * (wide ? 4 : 2)]));
    expect(mesh.geometry.drawRange).toEqual({ start: 0, count: Infinity });
    // Off, or looking away from all of it.
    calls.length = 0;
    tiles.on = false;
    tiles.look(mesh, look([-6, 2.2, -128], [6, 0.6, -122]));
    expect(mesh.geometry.drawRange).toEqual({ start: 0, count: Infinity });
    tiles.rest(renderer);
    tiles.on = true;
    tiles.look(mesh, look([0, 3, 60], [0, 3, 160]));
    expect(mesh.geometry.drawRange).toEqual({ start: 0, count: 0 });
    tiles.rest(renderer);
    expect(calls).toEqual([]);
  });

  it('holds the whole of the wave in its boxes', () => {
    let low = Infinity, high = -Infinity;
    for (const height of [POOL_BARREL_FACES.small, POOL_BARREL_FACES.big]) {
      const wave = new PoolWave({ x: 0, z: -130 }, height);
      for (let time = 20; time < 40; time += 0.25) {
        wave.time = time;
        for (let x = -60; x <= 60; x += 3) for (let z = -170; z <= -60; z += 0.5) {
          const y = wave.surfaceAt(x, z);
          low = Math.min(low, y);
          high = Math.max(high, y);
        }
      }
    }
    // The scatter has met the crest: 1.35 m over the still water on Big.
    expect(high).toBeGreaterThan(1.2);
    expect(high).toBeLessThan(TILE_REACH / 2);
    expect(low - PATCH_SKIRT).toBeGreaterThan(-TILE_REACH / 2);
  });

  it('comes with the switch alone, and gives the other seas their own order back', () => {
    const water = new WaterSurface(source);
    water.setLook('rich');
    const order = () => Array.from(water.mesh.geometry.index!.array);
    const before = order();
    const camera = look([-6, 2.2, -128], [6, 0.6, -122]);
    const wave = new PoolWave({ x: 0, z: -130 }, POOL_BARREL_FACES.big);
    const draw = () => {
      water.mesh.updateMatrixWorld();
      for (const mesh of [water.mesh, water.patch]) mesh.onBeforeRender(null as never, null as never, camera, mesh.geometry, mesh.material, null as never);
      return [water.mesh, water.patch].map((mesh) => mesh.geometry.drawRange.count);
    };
    water.setPoolWave(wave, 26, camera);
    expect(order()).toEqual(before);
    expect(draw()).toEqual([Infinity, Infinity]);
    water.setPoolWave(undefined);
    water.setPoolWave(wave, 26, camera, true);
    expect(order()).not.toEqual(before);
    for (const count of draw()) expect(count).toBeLessThan(100_000);
    water.tilesInView = false;
    water.setPoolWave(undefined);
    expect(order()).toEqual(before);
    expect(draw()).toEqual([Infinity, Infinity]);
    water.dispose();
  });
});
