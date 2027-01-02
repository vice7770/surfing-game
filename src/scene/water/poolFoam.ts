import type { PoolWave } from '../../wave/pool/PoolWave';
import type { SurfaceGrid } from '../WaterSurface';
import { TUBE_PILE, pileFresh, pileToe, pileWhite, type PileThere } from '../../wave/foamEngine/tubePile';
import type { TubeRun } from '../../wave/pool/TubeRun';
import { tubeNoise } from '../../wave/pool/tubeLumps';
import { PoolPulses, pulseAt } from './poolPulse';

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
  const P = POOL_FOAM, t = wave.tube;
  const scale = t?.s ?? 1, toe = t ? t.center + t.fall : P.clean[2];
  const from = P.from * (t?.tau ?? 1), edge = t ? toe + (P.clean[3] - P.clean[2]) * scale : P.clean[3];
  air.fill(0);
  for (let ix = 0; ix < nx; ix += 1) {
    const x = xMin + ix * spacing;
    // A pulse has one cross-section all along the column: it is worked out once.
    let p: { readonly id: number; readonly age: number; readonly crest: number; readonly spread: number; white(d: number): number } | undefined;
    for (let iz = 0; iz < nz; iz += 1) {
      const k = 2 * (iz * nx + ix) + 1;
      if (!(surface[k] > 1e-3)) continue;
      const z = zMin + iz * spacing;
      if (z > -25) break;
      if (p?.id !== pulseAt(wave, x, z, time)) p = wave['at'](x, z, time);
      const d = z - p.crest;
      const own = p.white(d);
      const carried = own < P.own ? Math.max(0, surface[k] - own) / (1 - own) : 0;
      const clean = p.age > -from ? smooth(P.clean[0] * scale, P.clean[1] * scale, d) * (1 - smooth(toe, edge, d)) * (1 - p.spread) : 0;
      surface[k] = carried * (1 - clean);
    }
  }
}

const FOAM_SUN = 'vec3( moodFoamSun * vPoolSun )';
/** Foam in the shade of its own wave still gets so much of the sun, scattered through it (`PIECES_LOOK.shade`: what the pieces on it have there, red, green and blue). */
const LIVE_SHADE = 'vec3( 0.20, 0.31, 0.46 )';
/** The new tube's pile, metres of white seen close: the light that comes through its foam, more on the lumps' sides toward the sun (P; no more than the lit side has). */
const PILE_SHADE = 'vec3( 0.47, 0.56, 0.68 ) * ( 0.45 + 1.05 * moodFoamSun )';
/**
 * The wave stands between the low sun and its own broken face, so the whole pile is in the shade. The pieces have a light of their own
 * there and the closed foam between them had none but the sky's: dark blue holes in the white.
 */
export function withLiveShade(fragment: string, run = false): string {
  if (fragment.split(FOAM_SUN).length !== 2) throw new Error(`The live foam's shade needs once: ${FOAM_SUN}`);
  return fragment.replace(FOAM_SUN, `max( vec3( moodFoamSun * vPoolSun ), ${run ? PILE_SHADE : LIVE_SHADE} * smoothstep( 0.35, 0.9, vWaterFoam ) * smoothstep( 0.05, 0.4, vWaterAir ) )`);
}

/** What tears the sheet, from the folds that already run over it. */
const LIP_CLOSES = 'float lipClosure = mix( lipBlend, smoothstep( 0.0, 1.0, lipBlend ), 0.38 );';
const LIP_GOES = 'lipCoverage *= 1.0 - smoothstep( 0.48, 0.995, lipBlend );';
const LIP_FOAMS = '// Keep the landing continuous. Fade into the wet face over a narrow';
const LIP_FOLDS = 'lipWhite *= mix( 1.0, clamp( 0.89 + 0.50 * lipFold.x + 0.36 * lipTear.y, 0.65, 1.04 ), lipClosure );';
/**
 * The sheet where the tube closes on it, under the live foam. It paled evenly to mint and faded away like glass; now air breaks into
 * it along its folds, white in streaks from the first moment and white whole by half of the way, and then it tears open in
 * holes, so what is left of it when the pieces take over is torn white among torn white.
 */
export function withLiveLip(fragment: string): string {
  for (const once of [LIP_CLOSES, LIP_GOES, LIP_FOAMS, LIP_FOLDS]) if (fragment.split(once).length !== 2) throw new Error(`The live lip needs once: ${once}`);
  return fragment
    .replace(LIP_CLOSES, `float lipTorn = 0.9 * lipRoll.y + 0.9 * lipTear.x + 0.8 * lipGrain.x;
  float lipClosure = smoothstep( 0.0, 0.05, lipBlend ) * smoothstep( 0.14, 0.54, 1.9 * lipBlend + 1.4 * lipTorn );`)
    .replace(LIP_FOAMS, `lipFroth = mix( lipFroth, 1.0, lipClosure );\n  ${LIP_FOAMS}`)
    .replace(LIP_FOLDS, 'lipWhite *= mix( 1.0, clamp( 0.80 + 0.95 * lipTorn + 0.45 * lipFold.x, 0.42, 1.06 ), lipClosure );')
    .replace(LIP_GOES, `lipCoverage *= ( 1.0 - smoothstep( 0.76, 0.95, lipBlend ) ) * ( 1.0 - smoothstep( -0.05, 0.05, lipBlend - 0.50 - 0.80 * lipTorn ) );`);
}

/** The white that goes back to the crest comes in over so many m of its way, and at the crest over so many s (P): about a seventh of a second either way. */
const CLOSING = { soft: 1, settles: 0.15 } as const;
/**
 * While the void fills its white goes from the landing back to the crest, over a map whose nodes lie a metre apart: each was white
 * whole in the picture it was reached, a square metre at once, and from inside the tube one saw it jump. Now it comes in softly
 * behind that edge. By place and moment alone, so it is the same at any number of pictures a second; before the sheet begins to
 * close, and from `settles` after it has closed, nothing is touched.
 */
export function softenClosing(surface: Float32Array, air: Float32Array, grid: SurfaceGrid, landing: (x: number) => { crest: number; back: number; furthest: number; closed: number } | undefined): void {
  const { nx, nz, spacing, xMin, zMin } = grid;
  for (let ix = 0; ix < nx; ix += 1) {
    const at = landing(xMin + ix * spacing);
    if (!at || at.closed >= CLOSING.settles) continue;
    const wide = Math.min(CLOSING.soft, at.furthest - at.back);
    if (!(wide > 0)) continue;
    const edge = at.crest + at.back, settled = smooth(0, CLOSING.settles, at.closed);
    const last = Math.min(nz - 1, Math.floor((edge + wide - zMin) / spacing));
    // Behind the crest there is foam no longer than the tube has been closed: a metre of it at most.
    for (let iz = Math.max(0, Math.ceil((edge - 2 - zMin) / spacing)); iz <= last; iz += 1) {
      const k = 2 * (iz * nx + ix), share = Math.max(settled, smooth(edge, edge + wide, zMin + iz * spacing));
      surface[k + 1] *= share;
      air[k] *= share;
    }
  }
}

/** Its white and how fresh that is; from when it comes and is whole, s after the landing; by how high the ridge still stands, m; how far ahead of the landing it lies and ends, m; in how many s the trough behind it whitens once the tube has closed (P). */
const RIDGE = { white: 0.82, fresh: 0.5, from: 0.12, whole: 0.45, stands: [0.03, 0.2] as const, reach: [1.5, 3.1] as const, trough: 0.2 } as const;
/**
 * The ridge the falling lip pushes up before it: half a metre of water, just ahead of the landing. What the landing throws comes
 * down on it, so it is white too, thin and torn, from when the first of it is down until the wave has run over it.
 * `landing`: the wave's crest there, how far ahead of it the lip lands and how high the ridge stands, m, for how long it has landed, s, and for how long the tube behind it has been closed. From
 * then on the trough between the landing and the foam of the crest is white with it.
 */
export function whitenRidge(surface: Float32Array, air: Float32Array, grid: SurfaceGrid, landing: (x: number) => { crest: number; reach: number; ridge: number; since: number; closed: number } | undefined): void {
  const { nx, nz, spacing, xMin, zMin } = grid;
  for (let ix = 0; ix < nx; ix += 1) {
    const at = landing(xMin + ix * spacing);
    if (!at || !(at.since > RIDGE.from)) continue;
    const there = RIDGE.white * smooth(RIDGE.from, RIDGE.whole, at.since) * smooth(RIDGE.stands[0], RIDGE.stands[1], at.ridge);
    const trough = smooth(0, RIDGE.trough, at.closed);
    if (!(there > 0)) continue;
    const line = at.crest + at.reach;
    const last = Math.min(nz - 1, Math.floor((line + RIDGE.reach[1] - zMin) / spacing));
    const behind = at.reach * trough;
    for (let iz = Math.max(0, Math.ceil((line - behind - zMin) / spacing)); iz <= last; iz += 1) {
      const ahead = zMin + iz * spacing - line;
      // Behind the landing it comes with the trough's, from the landing back: whole from the first, a square metre was white at once.
      const comes = ahead < 0 ? smooth(-behind, 0, ahead) : 1;
      const white = Math.max(ahead < 0.5 ? trough : 0, there * comes * (1 - smooth(RIDGE.reach[0], RIDGE.reach[1], ahead)));
      const k = 2 * (iz * nx + ix);
      if (white > surface[k + 1]) surface[k + 1] = white;
      // Fresh, but no cloud under it: the air's depth stays nothing.
      air[k] = Math.max(air[k], ahead < 0.5 ? trough : 0, RIDGE.fresh * white / RIDGE.white);
    }
  }
}

/** The new tube's water is white where its broken wave is, from the toe to what the crest has left behind it (`pileWhite`): in place of `softenClosing` and `whitenRidge`. It never takes white away. */
export function whitenPile(surface: Float32Array, air: Float32Array, grid: SurfaceGrid, pile: (x: number) => PileThere & { crest: number } | undefined, run: TubeRun): void {
  const { nx, nz, spacing, xMin, zMin } = grid;
  const { mat, tears, soft } = TUBE_PILE, ahead = pileToe(run) + (TUBE_PILE.past + soft) * run.s, behind = (mat[1] + tears[0] / 2) * run.tau * run.speed;
  for (let ix = 0; ix < nx; ix += 1) {
    const at = pile(xMin + ix * spacing);
    if (!at) continue;
    const last = Math.min(nz - 1, Math.floor((at.crest + ahead - zMin) / spacing));
    for (let iz = Math.max(0, Math.ceil((at.crest - Math.min(behind, run.speed * (at.closed + tears[2] * run.tau) + 1) - zMin) / spacing)); iz <= last; iz += 1) {
      // What lies still opens in patches of its own, which stay where they are.
      const z = zMin + iz * spacing, d = z - at.crest, torn = d < 0 ? tubeNoise((xMin + ix * spacing) / tears[1], z / tears[1]) : 0.5;
      const white = pileWhite(run, at, d, torn), k = 2 * (iz * nx + ix);
      if (white > surface[k + 1]) surface[k + 1] = white;
      // No cloud under it: the air's depth stays nothing.
      const fresh = pileFresh(run, white, at.since, d);
      if (fresh > air[k]) air[k] = fresh;
    }
  }
}

let kept = new Float32Array(0);
const pulses = new PoolPulses();
/** Of a sea's drops in the air, `stride` floats each with the place first, those that are not of the wave's landing. */
export function awayFromLanding(wave: PoolWave, particles: Float32Array, count: number, stride: number, time: number): { particles: Float32Array; count: number } {
  if (kept.length < particles.length) kept = new Float32Array(particles.length);
  let n = 0;
  const scale = wave.tube?.s ?? 1;
  const landing = POOL_FOAM.landing.map(v => v * scale), lasts = POOL_FOAM.lasts * (wave.tube?.tau ?? 1), at = pulses.begin(wave, time);
  for (let k = 0; k < count; k += 1) {
    const x = particles[k * stride], z = particles[k * stride + 2];
    at.read(x, z);
    if (!PoolPulses.sure(at.age, 0, lasts) || !PoolPulses.sure(z - at.crest, landing[0], landing[1])) at.ask(x, z);
    const d = z - at.crest;
    if (at.age > 0 && at.age < lasts && d > landing[0] && d < landing[1]) continue;
    kept.set(particles.subarray(k * stride, (k + 1) * stride), n * stride);
    n += 1;
  }
  return { particles: kept, count: n };
}
