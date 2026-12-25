import type { PoolWave } from '../../wave/pool/PoolWave';
import type { SurfaceGrid } from '../WaterSurface';

/**
 * The white on the Peeling tube's water under the live foam (`?poolSea=foam|new`). Today the machine paints its own white and
 * its own bubbles round every landing, a soft stain that also lies in the tube and shows through the lip. Under the live
 * pieces the water is white where they lie, and nowhere else (`FoamUnder`); what they leave behind is what the current has
 * carried on since, thin, and none of it lies in the open tube or just before it.
 */
export const POOL_FOAM = {
  /** Where its own white is thicker than this nothing of the carried foam can be told, and the front lies there anyway. */
  own: 0.85,
  /** The clean water before the wave and in it, m ahead of the crest: none carried from the second to the third, all of it before the first and from the last (P). */
  clean: [-3, -1, 5, 9] as const,
  /** It is clean from so many s before the lip lets go until the tube has closed, and the machine's own whitewater has spread behind the front. */
  from: 3,
  /** Round drops are the landing's own this far from the crest, m, for so many s after the lip has let go. */
  landing: [-8, 14] as const,
  lasts: 9,
} as const;

const smooth = (from: number, to: number, v: number) => { const t = Math.min(1, Math.max(0, (v - from) / (to - from))); return t * t * (3 - 2 * t); };

/** Take the machine's white and bubbles off the page's water at sea time `time`, and leave the carried foam where it may lie. */
export function clearPoolWhite(wave: PoolWave, surface: Float32Array, air: Float32Array, grid: SurfaceGrid, time: number): void {
  const { nx, nz, spacing, xMin, zMin } = grid;
  const P = POOL_FOAM;
  air.fill(0);
  for (let ix = 0; ix < nx; ix += 1) {
    const x = xMin + ix * spacing;
    for (let iz = 0; iz < nz; iz += 1) {
      const k = 2 * (iz * nx + ix) + 1;
      if (!(surface[k] > 1e-3)) continue;
      const z = zMin + iz * spacing;
      if (z > -25) break;
      const p = wave['at'](x, z, time);
      const d = z - p.crest;
      const own = p.white(d);
      const carried = own < P.own ? Math.max(0, surface[k] - own) / (1 - own) : 0;
      const clean = p.age > -P.from ? smooth(P.clean[0], P.clean[1], d) * (1 - smooth(P.clean[2], P.clean[3], d)) * (1 - p.spread) : 0;
      surface[k] = carried * (1 - clean);
    }
  }
}

/** What tears the sheet, from the folds that already run over it. */
const LIP_CLOSES = 'float lipClosure = mix( lipBlend, smoothstep( 0.0, 1.0, lipBlend ), 0.38 );';
const LIP_GOES = 'lipCoverage *= 1.0 - smoothstep( 0.48, 0.995, lipBlend );';
/**
 * The sheet where the tube closes on it, under the live foam. It paled evenly to mint and faded away like glass; now air breaks into
 * it along its folds, white in streaks from the first moment and white whole by a third of the way, and then it tears open in
 * holes, so what is left of it when the pieces take over is torn white among torn white.
 */
export function withLiveLip(fragment: string): string {
  for (const once of [LIP_CLOSES, LIP_GOES]) if (fragment.split(once).length !== 2) throw new Error(`The live lip needs once: ${once}`);
  return fragment
    .replace(LIP_CLOSES, `float lipTorn = 0.9 * lipRoll.y + 0.9 * lipTear.x + 0.8 * lipGrain.x;
  float lipClosure = smoothstep( 0.0, 0.05, lipBlend ) * smoothstep( 0.12, 0.62, 2.2 * lipBlend + lipTorn );`)
    .replace(LIP_GOES, `lipCoverage *= ( 1.0 - smoothstep( 0.82, 0.985, lipBlend ) ) * ( 1.0 - smoothstep( -0.06, 0.06, lipBlend - 0.66 - 0.45 * lipTorn ) );`);
}

const RIDGE = { white: 0.66, fresh: 0.3, from: 0.15, whole: 0.6, ends: [1.8, 3.2] as const, reach: [1.1, 2.9] as const } as const;
/**
 * The ridge the falling lip pushes up before it: half a metre of water, just ahead of the landing. What the landing throws comes
 * down on it, so it is white too, thin and torn, from when the first of it is down until the wave has run over it.
 * `landing`: how far ahead of the crest the lip lands there, m, and for how long it has, s.
 */
export function whitenRidge(surface: Float32Array, air: Float32Array, grid: SurfaceGrid, landing: (x: number) => { crest: number; reach: number; since: number } | undefined): void {
  const { nx, nz, spacing, xMin, zMin } = grid;
  for (let ix = 0; ix < nx; ix += 1) {
    const at = landing(xMin + ix * spacing);
    if (!at || !(at.since > RIDGE.from)) continue;
    const there = RIDGE.white * smooth(RIDGE.from, RIDGE.whole, at.since) * (1 - smooth(RIDGE.ends[0], RIDGE.ends[1], at.since));
    if (!(there > 0)) continue;
    const line = at.crest + at.reach;
    const last = Math.min(nz - 1, Math.floor((line + RIDGE.reach[1] - zMin) / spacing));
    for (let iz = Math.max(0, Math.ceil((line - zMin) / spacing)); iz <= last; iz += 1) {
      const white = there * (1 - smooth(RIDGE.reach[0], RIDGE.reach[1], zMin + iz * spacing - line));
      const k = 2 * (iz * nx + ix);
      if (white > surface[k + 1]) surface[k + 1] = white;
      // Fresh, but no cloud under it: the air's depth stays nothing.
      air[k] = Math.max(air[k], RIDGE.fresh * white / RIDGE.white);
    }
  }
}

let kept = new Float32Array(0);
/** Of a sea's drops in the air, `stride` floats each with the place first, those that are not of the wave's landing. */
export function awayFromLanding(wave: PoolWave, particles: Float32Array, count: number, stride: number, time: number): { particles: Float32Array; count: number } {
  if (kept.length < particles.length) kept = new Float32Array(particles.length);
  let n = 0;
  for (let k = 0; k < count; k += 1) {
    const x = particles[k * stride], z = particles[k * stride + 2];
    const p = wave['at'](x, z, time), d = z - p.crest;
    if (p.age > 0 && p.age < POOL_FOAM.lasts && d > POOL_FOAM.landing[0] && d < POOL_FOAM.landing[1]) continue;
    kept.set(particles.subarray(k * stride, (k + 1) * stride), n * stride);
    n += 1;
  }
  return { particles: kept, count: n };
}
