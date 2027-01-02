import { TUBE_HASH_GLSL, tubeNoise } from '../../wave/pool/tubeLumps';

/**
 * The new tube's lip (`tubeRun=on`): a thin curtain, clear where it is whole and white where it frays (docs/research/lip-look-2026-11-11; the
 * owner's Surf Abu Dhabi clip, where the sky and the wall show through it). Drawn only: the sheet one hits stays as it is, and the drawn one
 * ends at most `cut` before it. Today's sheet lets through at most a third of what lies behind it and colours its own light by over 3.4 m of
 * water: one even green, cut with a knife.
 */
export const THIN_LIP = {
  /** White under the first thickness, clear from the second on, m. */
  thin: [0.04, 0.15],
  /** The wave's own sheet is 10 to 24 cm thick in the air, to its very rim. A real rim is round and frays: it is white so far up from it, where a finger is shortest and where it is longest, m (P). */
  frays: [0.25, 1.15],
  /** Between the fingers the sheet ends so much earlier, m. */
  cut: 0.1,
  /** The fingers' two sizes along the crest, m (about five thicknesses of the rim, a guess of the study's), and the larger one's share. */
  wide: [0.46, 0.15],
  share: 0.62,
  /** They grow while the sheet does, between these lengths, m. */
  grows: [0.1, 0.7],
} as const;

const step = (from: number, to: number, v: number) => { const t = Math.min(1, Math.max(0, (v - from) / (to - from))); return t * t * (3 - 2 * t); };
/** How far a finger reaches at `x`, 0 to 1. The sheet's water keeps its lane as it falls, so the fingers move with their water. */
export function lipFinger(x: number): number {
  const T = THIN_LIP;
  return step(0.28, 0.72, T.share * tubeNoise(x / T.wide[0], 31) + (1 - T.share) * tubeNoise(x / T.wide[1], 67));
}

/**
 * The veil over the closing lip: fine drops off its crest. The engine's pieces can't be one: each covers the pixels it covers (alpha to coverage),
 * which gives flecks. So it is soft puffs among the lip's own drops. The air stops them at once: they rise, and the wave leaves them behind.
 */
export const LIP_VEIL = {
  /** How high the highest stands over the crest, share of the wave's height (the order: 0.55 to 0.70), and the lowest. */
  high: [0.18, 0.76],
  /** The air stops it in so many s; it lives so long, s. */
  stops: 0.3,
  lives: 0.95,
  /** Across, m, as it is born and at its end; how much it covers at most, before its own holes take about half of that (P). */
  wide: [0.3, 0.9],
  covers: 0.3,
  /** So many a strip of the sheet (24 cm). It comes as the sheet grows between these lengths, m, and goes as it closes between these. */
  many: 16,
  comes: [0.5, 1.8],
  goes: [0.97, 1],
} as const;
/** A puff at `age`, 0 to 1 of its life: how far over the crest and behind it, m, how wide, m, and how much it covers. `high`: 0 to 1, its own. */
export function lipPuff(age: number, high: number, height: number, speed: number): { up: number; back: number; wide: number; covers: number } {
  const V = LIP_VEIL, t = age * V.lives, held = 1 - Math.exp(-t / V.stops);
  return {
    up: height * (V.high[0] + (V.high[1] - V.high[0]) * high) * held - 0.25 * t * t,
    back: speed * (t - V.stops * held),
    wide: V.wide[0] + (V.wide[1] - V.wide[0]) * age,
    covers: V.covers * step(0, 0.2, age) * (1 - step(0.45, 1, age)),
  };
}

const f = (v: number) => (Number.isInteger(v) ? `${v}.0` : `${v}`);
const T = THIN_LIP;
/** The same for the card. */
export const THIN_LIP_PARS = /* glsl */ `
${TUBE_HASH_GLSL}
float lipNoise( float x, float y ) {
  float i = floor( x );
  return mix( tubeHash( i, y ), tubeHash( i + 1.0, y ), smoothstep( 0.0, 1.0, x - i ) );
}
float lipFingerAt( float x ) {
  return smoothstep( 0.28, 0.72, ${f(T.share)} * lipNoise( x / ${f(T.wide[0])}, 31.0 ) + ${f(+(1 - T.share).toFixed(4))} * lipNoise( x / ${f(T.wide[1])}, 67.0 ) );
}
`;
/** What changes in the sheet's program (`richLipEdge.ts`), line by line. */
export const THIN_LIP_LINES: readonly (readonly [string, string])[] = [
  ['float lipCut = clamp( 0.016 + 0.09 * lipRoll.x + 0.17 * lipTear.y + 0.21 * lipGrain.y, 0.0, 0.03 );', `float lipFingers = lipFingerAt( vLipWorld.x );
  float lipCut = ${f(T.cut)} * ( 1.0 - lipFingers ) * smoothstep( ${f(T.grows[0])}, ${f(T.grows[1])}, vLipEdge.x + vLipEdge.z );`],
  // White by how thin it is and how near its rim, in streaks along its fall; the rest of the sheet carries only a few bubbles.
  ['lipFroth *= mix( 0.29, 1.0, lipRim );', `float lipFrays = mix( ${f(T.frays[0])}, ${f(T.frays[1])}, lipFingers ) * clamp( 1.0 + 1.6 * lipRoll.y + 1.1 * lipTear.x, 0.45, 1.5 );
  float lipThin = max( 1.0 - smoothstep( ${f(T.thin[0])}, ${f(T.thin[1])}, vLipThickness ), 1.0 - smoothstep( 0.25 * lipFrays, lipFrays, lipDistance - lipCut ) );
  lipFroth = max( 0.16 * lipFroth, lipThin * clamp( 0.78 + 0.7 * lipLace, 0.35, 1.0 ) );`],
  ['float lipOpticalDepth = max( 1.5, 3.4 + 9.0 * lipPath - 4.0 * lipFold.y - 2.0 * lipRoll.x );', 'float lipOpticalDepth = max( 0.25, 0.7 + 4.0 * lipPath - 1.2 * lipFold.y - 0.6 * lipRoll.x );'],
  // The sun comes straight through a clear sheet, and what it lights behind it shows already: as a glow of the sheet's own it was mint.
  ['totalEmissiveRadiance *= 0.28 - 0.13 * lipCore;', 'totalEmissiveRadiance *= 0.05;'],
  ['* ( 1.0 - lipClear ) * lipLight;', '* ( 1.0 - lipClear ) * 0.35 * lipLight;'],
  // Of what lies behind it nearly all shows: the hollow, the pile, the sky.
  ['clamp( 0.60 - lipLace * 0.28, 0.18, 0.80 ) * ( 1.0 - 0.90 * lipSkyRay )', 'clamp( 0.92 - lipLace * 0.16, 0.66, 0.97 ) * ( 1.0 - 0.25 * lipSkyRay )'],
];
