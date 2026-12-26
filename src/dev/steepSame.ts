/**
 * Dev only: one held picture with the steep face see-through, as the rest of the ride's water, and with it solid (`WaterSurface.wallFirst`), from each camera given:
 * how many pixels are not the same, how many by more than 4 of 255, by how much at most, and where. Where more than `keep` are off by that, both and their
 * difference, eight times as strong, are sent as pictures.
 */
import { PerspectiveCamera, type WebGLRenderer } from 'three';
import type { PhysicalMode } from '../game/PhysicalMode';
import { RIDE_VIEWS, SpectatorCamera } from '../scene/SpectatorCamera';
import { FAR } from '../scene/SteepStripMesh';
import type { SurfaceGrid, WaterSurface } from '../scene/WaterSurface';
import type { PatchRect } from '../scene/water/richPatch';
import { STEEP_HEAD, STEEP_LANES, STEEP_LANE_STRIDE, STEEP_SLOT_FLOATS } from '../wave/steepMap';

export interface Apart { pixels: number; strong: number; most: number; box?: number[] }

/** Two pictures as `readPixels` gives them, held to each other; the difference goes into `seen`. */
export function apart(a: Uint8Array, b: Uint8Array, width: number, seen?: ImageData): Apart {
  const height = a.length / 4 / width, box = [width, height, 0, 0];
  let pixels = 0, strong = 0, most = 0;
  for (let i = 0; i < a.length; i += 4) {
    const d = Math.max(Math.abs(a[i] - b[i]), Math.abs(a[i + 1] - b[i + 1]), Math.abs(a[i + 2] - b[i + 2])), x = (i / 4) % width, y = height - 1 - Math.floor(i / 4 / width);
    if (d > 0) pixels += 1;
    if (d > 4) { strong += 1; box[0] = Math.min(box[0], x); box[1] = Math.min(box[1], y); box[2] = Math.max(box[2], x); box[3] = Math.max(box[3], y); }
    most = Math.max(most, d);
    if (seen) { const o = 4 * (y * width + x); seen.data[o] = Math.min(255, 8 * d); seen.data[o + 1] = b[i + 1] >> 1; seen.data[o + 2] = b[i + 2] >> 1; seen.data[o + 3] = 255; }
  }
  return { pixels, strong, most, ...(strong ? { box } : {}) };
}

/** A picture as `readPixels` or `apart` gives it, as a file. */
async function jpegOf(bytes: Uint8Array | ImageData, width: number, height: number): Promise<Blob | null> {
  const canvas = document.createElement('canvas');
  canvas.width = width; canvas.height = height;
  let data = bytes as ImageData;
  if (bytes instanceof Uint8Array) {
    data = new ImageData(width, height);
    for (let y = 0; y < height; y += 1) data.data.set(bytes.subarray(4 * (height - 1 - y) * width, 4 * (height - y) * width), 4 * y * width);
    for (let i = 3; i < data.data.length; i += 4) data.data[i] = 255;
  }
  canvas.getContext('2d')!.putImageData(data, 0, 0);
  return new Promise((resolve) => { canvas.toBlob(resolve, 'image/jpeg', 0.92); });
}

/** Where in `rect` the water is thinnest, m, between the nodes as they are. */
function thinnest(heights: Float32Array, bed: Float32Array, { nx, nz, xMin, zMin, spacing }: SurfaceGrid, rect: PatchRect): { least: number; at: number[]; off: boolean } {
  let least = Infinity, at = [0, 0];
  for (let j = 0; j < nz; j += 1) for (let i = 0; i < nx; i += 1) {
    const x = xMin + i * spacing, z = zMin + j * spacing, depth = heights[2 * (j * nx + i)] - bed[j * nx + i];
    if (x >= rect.x0 && x <= rect.x1 && z >= rect.z0 && z <= rect.z1 && depth < least) { least = depth; at = [x, z]; }
  }
  return { least: Number(least.toFixed(2)), at, off: rect.x0 < xMin || rect.z0 < zMin || rect.x1 > xMin + (nx - 1) * spacing || rect.z1 > zMin + (nz - 1) * spacing };
}

export interface SamePage {
  renderer: WebGLRenderer;
  water: WaterSurface;
  draw(camera: PerspectiveCamera): void;
  log(line: unknown): Promise<unknown>;
  upload(name: string, picture: Blob): Promise<unknown>;
}

export async function sameWall({ renderer, water, draw, log, upload }: SamePage, cameras: Record<string, PerspectiveCamera>, name: string, keep = Infinity, more: object = {}): Promise<void> {
  const gl = renderer.getContext() as WebGL2RenderingContext, { width, height } = renderer.domElement, size = width * height * 4, strip = water['strip'];
  const picture = (solid: boolean, camera: PerspectiveCamera): { bytes: Uint8Array; solid: number } => {
    water.wallFirst = solid;
    strip?.draw(!solid);
    // Twice: the first may still have the other wall's order.
    draw(camera); draw(camera);
    const bytes = new Uint8Array(size);
    gl.readPixels(0, 0, width, height, gl.RGBA, gl.UNSIGNED_BYTE, bytes);
    return { bytes, solid: [0, 1, 2].filter((slot) => strip?.isSolid(slot)).length };
  };
  const jpeg = (bytes: Uint8Array | ImageData) => jpegOf(bytes, width, height);
  // Without a wall in the picture there is nothing to hold.
  if (!strip?.live) { await log({ same: name, ...more, noWall: true }); return; }
  const { deep, surfaceData, bedData, beachShoreline, source: { grid } } = water as unknown as { deep?: { coarse: { mesh: { visible: boolean } } }; surfaceData: Float32Array; bedData: Float32Array; beachShoreline: unknown; source: { grid: SurfaceGrid } };
  await log({ name, ...more, shore: beachShoreline, deepRows: deep?.coarse.mesh.visible ?? null, hard: strip.hard, grid, waves: [0, 1, 2].map((slot) => strip.reach(slot)).map((rect, slot) => rect && { ...strip['waves'][slot], rect, ...thinnest(surfaceData, bedData, grid, rect) }) });
  for (const [view, camera] of Object.entries(cameras)) {
    const open = picture(false, camera), again = apart(open.bytes, picture(false, camera).bytes, width), solid = picture(true, camera), seen = new ImageData(width, height), found = apart(open.bytes, solid.bytes, width, seen);
    await log({ same: name, view, ...more, walls: [0, 1, 2].filter((slot) => strip.map.count(slot) > 0).length, solid: solid.solid, open: open.solid === 0, ...found, ...(again.pixels ? { again } : {}) });
    if (found.strong >= keep) for (const [kind, bytes] of [['open', open.bytes], ['solid', solid.bytes], ['differ', seen]] as const) { const blob = await jpeg(bytes); if (blob) await upload(`${name}-${view}-${kind}.jpg`, blob); }
  }
  water.wallFirst = true;
}

/**
 * Where a ride's wall is looked at from: the game's four views, each as it stands when it is chosen; the films' low one in front of the wave; one from the shoulder;
 * one from behind the wave; and two under water, before the foot and right under the board, that look up at the wall. `way`: which way along shore the wave runs.
 */
export function rideCameras(mode: PhysicalMode, aspect: number, way: number): Record<string, PerspectiveCamera> {
  const host = mode.host!, follow = mode['follow'], { x, y, z } = follow.position, cameras: Record<string, PerspectiveCamera> = {};
  for (const view of [...RIDE_VIEWS, 'overview'] as const) {
    const rig = new SpectatorCamera();
    rig.resize(aspect);
    rig.setView(view);
    rig.update(host, mode.focus, 1 / 60, follow);
    cameras[view] = rig.camera;
  }
  const look = (view: string, from: readonly [number, number, number], to: readonly [number, number, number], fov: number) => {
    const camera = cameras[view] = new PerspectiveCamera(fov, aspect, 0.1, 3000);
    camera.position.set(x + way * from[0], from[1], z + from[2]);
    camera.lookAt(x + way * to[0], to[1], z + to[2]);
    camera.updateMatrixWorld();
  };
  const over = (dx: number, dz: number, up: number) => host.heightAt(x + way * dx, z + dz) + up;
  look('low', [1, over(1, 9, 0.7), 9], [0, y + 0.4, 0], 40);
  look('shoulder', [14, over(14, 1, 1.6), 1], [0, y + 0.2, 0], 35);
  look('backside', [3, over(3, -12, 3), -12], [0, y, 1], 45);
  look('under', [2, over(2, 8, -1), 8], [0, y + 0.3, -1], 60);
  look('underboard', [0.5, over(0.5, 3, -0.8), 3], [0, y + 0.5, -1], 75);
  return cameras;
}

/** How long the first picture of a look waits for the sea's programs, each time anew: with the steep face's own two (`wall`), and without. Over a sea without a wall. */
export async function makeAnew({ renderer, water, draw, log }: Pick<SamePage, 'renderer' | 'water' | 'draw' | 'log'>, camera: PerspectiveCamera, rounds: number): Promise<void> {
  const gl = renderer.getContext(), pixel = new Uint8Array(4), { material } = water.mesh, strip = water['strip']!, { onBeforeCompile, customProgramCacheKey } = material, took: Record<string, number[]> = { sea: [], wall: [], again: [] };
  let made = 0;
  const picture = () => { const t = performance.now(); draw(camera); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel); return performance.now() - t; };
  // Another number in each, or the driver would know them again.
  material.onBeforeCompile = function (shader, by) {
    onBeforeCompile.call(this, shader, by);
    shader.fragmentShader = shader.fragmentShader.replace('#include <dithering_fragment>', () => `#include <dithering_fragment>\ngl_FragColor.r += ${(made * 1e-7).toFixed(9)};`);
  };
  material.customProgramCacheKey = () => `${customProgramCacheKey.call(material)}-${made}`;
  for (let n = 0; n < rounds; n += 1) {
    made += 1;
    material.needsUpdate = true;
    const programs = () => renderer.info.programs?.length ?? 0, before = programs();
    strip.mesh.visible = false;
    took.sea.push(picture());
    const sea = programs();
    strip.tryOn(new Set());
    took.wall.push(picture());
    if (n === 0) await log({ made: 'programs', sea: sea - before, wall: programs() - sea });
    strip.mesh.visible = false;
    took.again.push(picture());
  }
  const middle = (list: number[]) => Math.round(list.sort((p, q) => p - q)[list.length >> 1]);
  await log({ made: 'all', rounds, ms: Object.fromEntries(Object.entries(took).map(([kind, list]) => [kind, [middle(list), Math.round(list[0]), Math.round(list[list.length - 1])]])) });
  Object.assign(material, { onBeforeCompile, customProgramCacheKey, needsUpdate: true });
}

/**
 * Goes on to `until` s, a tenth of a second at a time, and holds each moment a wave's wall turns from solid to see-through both ways: from in front of it, from
 * its shoulder at a surfer's height, and close over the place where its water is thinnest. At most `most` moments. `next`: on to a time, with the picture's water drawn.
 */
export async function wallTurns(page: SamePage & { next(time: number): Promise<number>; heightAt(x: number, z: number): number }, aspect: number, name: string, from: number, until: number, most: number): Promise<void> {
  const { water, log } = page, strip = water['strip'], seen = { pictures: 0, solid: 0, open: 0, turns: 0 }, shares: Record<string, number> = {};
  if (!strip) return;
  const { surfaceData, bedData, source: { grid } } = water as unknown as { surfaceData: Float32Array; bedData: Float32Array; source: { grid: SurfaceGrid } }, waves = strip['waves'];
  const share = (slot: number): number => { let g = 0; for (let n = 0; n < STEEP_LANES; n += 1) g = Math.max(g, strip['lanes'][slot * STEEP_SLOT_FLOATS + STEEP_HEAD + n * STEEP_LANE_STRIDE + 6]); return Number(g.toFixed(3)); };
  const eye = (at: readonly [number, number, number], to: readonly [number, number, number], fov: number) => {
    const camera = new PerspectiveCamera(fov, aspect, 0.1, 3000);
    camera.position.set(at[0], page.heightAt(at[0], at[2]) + at[1], at[2]);
    camera.lookAt(...to);
    camera.updateMatrixWorld();
    return camera;
  };
  for (let time = from; time < until && seen.turns < most; time += 0.1) {
    const before = waves.map(({ id, deep }) => ({ id, deep })), now = await page.next(time);
    seen.pictures += 1;
    for (let slot = 0; slot < waves.length; slot += 1) {
      const rect = strip.reach(slot), wave = waves[slot];
      if (!rect) continue;
      seen[wave.deep ? 'solid' : 'open'] += 1;
      shares[wave.id] = Math.max(shares[wave.id] ?? 0, share(slot));
      if (wave.deep || (before[slot].id === wave.id && !before[slot].deep)) continue;
      const thin = thinnest(surfaceData, bedData, grid, rect), x = (rect.x0 + rect.x1) / 2, z = (rect.z0 + rect.z1) / 2, born = before[slot].id !== wave.id;
      seen.turns += 1;
      await log({ turn: wave.id, time: Number(now.toFixed(2)), born, share: share(slot), most: shares[wave.id], rect, ...thin });
      wave.deep = true;
      await sameWall(page, { front: eye([x, 6, rect.z1 + 14], [x, 0, z], 60), shoulder: eye([rect.x1 + 2, 1.6, z + 4], [x, 0.4, z], 60), thin: eye([thin.at[0] + 3, 2.5, thin.at[1] + 8], [thin.at[0], 0, thin.at[1]], 60) }, `${name}-${wave.id}-${now.toFixed(1)}`, 0, { wave: wave.id });
      wave.deep = false;
      strip.draw();
    }
  }
  await log({ turns: seen });
}

/**
 * One wave on its way through the distance at which it is drawn from fewer triangles (`FAR`), a picture every 0.05 s from cameras that stand still: before it (it comes
 * nearer), and along the shore from either side. Each moment from all its triangles and from few of them; `moved`: how much of the picture the 0.05 s before it changed.
 */
export async function wallFar(page: SamePage & { next(time: number): Promise<number>; heightAt(x: number, z: number): number }, aspect: number, name: string, from: number, steps: number): Promise<void> {
  const { renderer, water, draw, log, upload } = page, strip = water['strip'], gl = renderer.getContext() as WebGL2RenderingContext, { width, height } = renderer.domElement;
  await page.next(from);
  const share = (slot: number): number => { let g = 0; for (let n = 0; n < STEEP_LANES; n += 1) g = Math.max(g, strip!['lanes'][slot * STEEP_SLOT_FLOATS + STEEP_HEAD + n * STEEP_LANE_STRIDE + 6]); return g; };
  const slot = [0, 1, 2].filter((one) => strip?.reach(one)).sort((a, b) => share(b) - share(a))[0], rect = slot === undefined ? undefined : strip!.reach(slot);
  if (!strip || !rect) { await log({ far: name, noWall: true }); return; }
  const away = FAR / Math.tan((25 * Math.PI) / 180), x = (rect.x0 + rect.x1) / 2, z = (rect.z0 + rect.z1) / 2;
  const eye = (at: readonly [number, number, number]) => {
    const camera = new PerspectiveCamera(50, aspect, 0.1, 3000);
    camera.position.set(at[0], page.heightAt(at[0], at[2]) + at[1], at[2]);
    camera.lookAt(x, 0.8, z);
    camera.updateMatrixWorld();
    return camera;
  };
  // The box a wave is measured by stands 3 m outside its strip.
  const cameras = { before: eye([x, 3, rect.z1 + 3 + away + 1.5]), left: eye([rect.x0 - 3 - away - 1, 2, z]), right: eye([rect.x1 + 3 + away - 1, 2, z]) }, last: Record<string, { bytes: Uint8Array; few: boolean }> = {}, sent: Record<string, number> = {};
  const picture = (camera: PerspectiveCamera, far?: boolean): { bytes: Uint8Array; few: boolean } => {
    strip.far = far;
    draw(camera); draw(camera);
    const bytes = new Uint8Array(width * height * 4);
    gl.readPixels(0, 0, width, height, gl.RGBA, gl.UNSIGNED_BYTE, bytes);
    return { bytes, few: strip.few(slot) };
  };
  const send = async (file: string, bytes: Uint8Array | ImageData): Promise<void> => { const blob = await jpegOf(bytes, width, height); if (blob) await upload(`${file}.jpg`, blob); };
  for (let step = 0; step <= steps; step += 1) {
    const time = await page.next(from + 0.05 * step);
    for (const [view, camera] of Object.entries(cameras)) {
      const now = picture(camera), whole = picture(camera, false), few = picture(camera, true), seen = new ImageData(width, height), found = apart(whole.bytes, few.bytes, width, seen), before = last[view];
      strip.far = undefined;
      await log({ far: name, view, time: Number(time.toFixed(2)), few: now.few, share: Number(share(slot).toFixed(2)), ...found, same: apart(now.bytes, (now.few ? few : whole).bytes, width).pixels === 0, ...(before ? { moved: apart(before.bytes, whole.bytes, width).strong } : {}) });
      const file = `${name}-${view}-${time.toFixed(2)}`;
      await send(`${file}-now`, now.bytes);
      if (before && before.few !== now.few && (sent[view] = (sent[view] ?? 0) + 1) === 1) { await send(`${file}-whole`, whole.bytes); await send(`${file}-few`, few.bytes); await send(`${file}-differ`, seen); }
      last[view] = { bytes: whole.bytes, few: now.few };
    }
  }
}
