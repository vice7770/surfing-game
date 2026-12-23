/**
 * Dev only: the live foam's own motion (`FoamMotion`) on the Canyon's sea with one power for the whole crest, set by hand, to
 * judge the drawing on pieces that move. What each metre of crest really loses, and what is thrown, comes with the engine's
 * births; here the fronts are the sea's own places (`FoamSections.write`) and the laws' numbers for that one power.
 */
import { DataTexture, FloatType, NearestFilter, RGBAFormat, type WebGLRenderer } from 'three';
import { FoamMotion } from '../scene/foamLive/foamMotion';
import type { FoamFrontUniforms, FoamWaterUniforms } from '../scene/foamLive/foamFill';
import { FOAM_LIVE_HEIGHT, FOAM_LIVE_PLACES, FOAM_LIVE_WIDTH } from '../scene/foamLive/foamState';
import type { SurfaceGrid } from '../scene/WaterSurface';
import { FOAM_SECTION_FIELD as F, FOAM_SECTION_STRIDE, FOAM_STAGE } from '../wave/foamEngine/foamSections';
import { foamAsked } from './foamLiveWave';

const MOST = 1024;
const NOTHING = new Float32Array(8);
type Sea = { foamSections?: Float32Array; foamSectionCount?: number };

export class LiveOnCanyon {
  readonly motion: FoamMotion;
  private readonly rows = new Float32Array(16 * MOST);
  private readonly front: { foamFront: { value: DataTexture }; foamFrontRows: { value: number } };
  private readonly place = new Float32Array(4 * FOAM_LIVE_PLACES);
  private readonly move = new Float32Array(4 * FOAM_LIVE_PLACES);

  /** `power`: what the front loses, W a metre. */
  constructor(water: Record<string, { value: unknown }>, readonly power: number, change: Record<string, unknown> = {}) {
    const texture = new DataTexture(this.rows, 4, MOST, RGBAFormat, FloatType);
    texture.minFilter = texture.magFilter = NearestFilter;
    this.front = { foamFront: { value: texture }, foamFrontRows: { value: 0 } };
    this.motion = new FoamMotion(water as unknown as FoamWaterUniforms, this.front as FoamFrontUniforms);
    for (const [name, value] of Object.entries(change)) Object.assign(name in this.motion.forces ? this.motion.forces : this.motion.filling, { [name]: value });
  }

  /** One step of the sea, `time` s into it; the water's textures hold it already. */
  step(renderer: WebGLRenderer, sea: Sea, dx: number, time: number, eye: { x: number; y: number; z: number }): void {
    let n = 0;
    for (let row = 0; row < (sea.foamSectionCount ?? 0) && n < MOST; row += 1) {
      const s = sea.foamSections!.subarray(row * FOAM_SECTION_STRIDE);
      if (!(s[F.since] >= 0) || s[F.stage] >= FOAM_STAGE.collapse || s[F.height] < 0.15) continue;
      const pace = Math.max(1, s[F.speed]);
      const asked = foamAsked(this.power, pace, s[F.height]);
      this.rows.set([
        s[F.x], s[F.z], s[F.normalX], s[F.normalZ],
        dx, pace, s[F.height], 1.6,
        asked.mass, asked.length, asked.depth, asked.eddy,
        (s[F.id] * 0.618034) % 1, s[F.since], asked.eddySize, asked.eddyLife,
      ], 16 * n);
      n += 1;
    }
    this.front.foamFrontRows.value = n;
    this.front.foamFront.value.needsUpdate = true;
    this.motion.step(renderer, time, NOTHING, 0, eye);
  }

  /** The pieces as they stand, read back from the card. */
  read(renderer: WebGLRenderer): { place: Float32Array; move: Float32Array } {
    const { present } = this.motion.state;
    renderer.readRenderTargetPixels(present, 0, 0, FOAM_LIVE_WIDTH, FOAM_LIVE_HEIGHT, this.place, undefined, 0);
    renderer.readRenderTargetPixels(present, 0, 0, FOAM_LIVE_WIDTH, FOAM_LIVE_HEIGHT, this.move, undefined, 1);
    return { place: this.place, move: this.move };
  }

  /** How many live, how many a metre of crest within 12 m of the eye, and how large they are across. */
  count(eye: { x: number; z: number }, dx: number): Record<string, number | number[]> {
    const near = new Set<number>();
    for (let row = 0; row < this.front.foamFrontRows.value; row += 1) if (Math.hypot(this.rows[16 * row] - eye.x, this.rows[16 * row + 1] - eye.z) < 12) near.add(Math.round(this.rows[16 * row] / dx));
    const high = [...Array(this.front.foamFrontRows.value).keys()].filter((row) => Math.hypot(this.rows[16 * row] - eye.x, this.rows[16 * row + 1] - eye.z) < 12).map((row) => [6, 5, 9, 10].map((k) => +this.rows[16 * row + k].toFixed(2)));
    let alive = 0;
    let close = 0;
    const across: number[] = [];
    for (let n = 0; n < FOAM_LIVE_PLACES; n += 1) {
      if (this.place[4 * n + 3] < 0) continue;
      alive += 1;
      if (Math.hypot(this.place[4 * n] - eye.x, this.place[4 * n + 2] - eye.z) > 12) continue;
      close += 1;
      across.push(this.move[4 * n + 3] % 1);
    }
    across.sort((a, b) => a - b);
    return { heightPaceLengthDepth: high[high.length >> 1] ?? [], rows: this.front.foamFrontRows.value, alive, perMetre: Math.round(close / Math.max(1, near.size * dx)), across: [0.1, 0.5, 0.9, 1].map((q) => +(across[Math.floor(q * (across.length - 1))] ?? 0).toFixed(3)) };
  }

  dispose(): void { this.motion.dispose(); this.front.foamFront.value.dispose(); }
}

/** The water's own foam full where pieces hide it, and no further. */
export function whitenUnder(surface: Float32Array, air: Float32Array, grid: SurfaceGrid, place: Float32Array, move: Float32Array): void {
  const hides = new Float32Array(grid.nx * grid.nz);
  for (let n = 0; n < place.length / 4; n += 1) {
    if (place[4 * n + 3] < 0) continue;
    const x = (place[4 * n] - grid.xMin) / grid.spacing;
    const z = (place[4 * n + 2] - grid.zMin) / grid.spacing;
    const [i, j] = [Math.floor(x), Math.floor(z)];
    if (i < 0 || j < 0 || i >= grid.nx - 1 || j >= grid.nz - 1) continue;
    const area = (1.5 * ((move[4 * n + 3] % 1) * 0.5) ** 2) / grid.spacing ** 2;
    for (const [di, dj] of [[0, 0], [1, 0], [0, 1], [1, 1]]) hides[(j + dj) * grid.nx + i + di] += area * Math.abs(1 - di - x + i) * Math.abs(1 - dj - z + j);
  }
  hides.forEach((full, n) => {
    const white = Math.min(1, Math.max(0, full - 0.4));
    surface[2 * n + 1] = Math.max(surface[2 * n + 1], white);
    air[2 * n] = Math.max(air[2 * n], white);
  });
}
