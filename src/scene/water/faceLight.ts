import { Vector4 } from 'three';
import { DEV_TOOLS, devParam } from '../../devTools';
import { RIPPLE_KEEP_OFFSET } from './rippleKeep';

/**
 * Round G15 (docs/research/water-look-g15): the forming face's light at midday, `?faceLight=midday`, off by default.
 * His ask (2026-12-12): the forming face "has a light and lines vertical and horizontal on the body of the wave", and he
 * wished it looked like his photo of a glassy face at midday: covered in the sun's glints, in rows along the crest.
 * Phase 0 named the lines and the light: `?faceStreaks=on`'s long stripes down the face (the ripple map stretched 7×
 * along the current) and `?waterGlow=on`'s sun lobe as a thin bright line along a sharpening crest. The water-physics
 * advisor's read (R1, R2) named why the face draws no glints: its ripples were added as level slopes, which tilt a face
 * of angle β by only about cos²β along its dip, their ridges ran up the face (the map spreads about world +x, along the
 * crest), and the glitter's spread was a level slope's on any face.
 *
 * With the switch on, on the tank's Rich water (and the edge band and the barrel-hole fallback built from it):
 * - **The ripples in the face's own frame (R1).** The ripple map is read turned a quarter, so its wave vectors run
 *   across the crest (waves run toward +z) and its ridges lie along it, as ripples ride a real face (Longuet-Higgins &
 *   Stewart 1960). Their slope is grown into the face's frame: by 1 + s² along the dip and √(1 + s²) across it, for a
 *   face of slope s, so a ripple tilts a steep face as much as level water. On clean, steep water (surface slope
 *   `FACE_LIGHT.steep`) they are `FACE_LIGHT.gain` times stronger, towards Cox and Munk's 0.06–0.12 rms per axis for a
 *   light wind; foam and level water keep today's strength. The read is the switch's own copy of `waterRippleSlopeAt`,
 *   turned, with phase B at round G9's unrelated offset and the phases' sum held near constant contrast, so the stronger
 *   glints do not pulse once a second; `?rippleKeep` does not change it (the tank's water; the far ocean keeps its own).
 * - **The glitter's spread in the face's frame (R2).** The ripples' unresolved variance, and the glitter's floor and
 *   unresolved slopes (`GLITTER_FLOOR`, `waterGlitterUnresolved.x`), grow by (1 + s²)² along the dip and (1 + s²) across
 *   it, so where a pixel cannot resolve the ripples the face draws a glitter sheen, not a mirror.
 * - **No long stripes.** `?faceStreaks=on`'s layer adds no slope to the tank's water (its job, relief on a steep face,
 *   is the turned ripples'), but keeps adding its unresolved variance (`withoutStreakSlopes`): the blur its lines stand
 *   for on far faces, which also keeps the sky's reflection there as cheap as today's (without it the pulled-back camera
 *   drew 0.7 ms slower, measured). The swept barrel keeps its own streaks.
 * - **No crest line.** `?waterGlow=on`'s sun lobe is eased in over the first `FACE_LIGHT.rim` m of the sun's path into
 *   the crest: thinner than the 1 m mesh resolves, it drew a one-pixel line along the crest. The window and the lobe
 *   below the rim are as they are.
 *
 * Drawing only, Rich only: the water's heights and everything the rider meets are untouched. It travels in the sea's
 * config (`SurfZoneConfig.faceLight`), and online rooms pin it absent (`src/main.ts`). With it off, every program and
 * its cache key are today's, byte for byte. The sun stays where it is (his choice, 2026-12-12): today's midday sun, 48°
 * high out to sea, is the one that glints on the game's 22–27° forming faces.
 */
export type FaceLightMode = 'off' | 'midday';

/**
 * The switch's values: the ripples' gain on clean steep water [by eye against his photo, about 0.1 rms slope per axis on
 * the face], the surface slopes it fades in over, the sun lobe's rim, m, and the share of G9's constant-contrast factor
 * the phases' sum takes [M: nulls the glints' 1 Hz pulse on his camera, 16 faces].
 */
export const FACE_LIGHT = { gain: 4, steep: [0.1, 0.3], rim: 0.35, keep: 0.8 } as const;

/** `?faceLight=midday`; anything else: off. */
export function faceLightSwitch(search?: string): FaceLightMode {
  return devParam('faceLight', search)?.trim().toLowerCase() === 'midday' ? 'midday' : 'off';
}

/** The switch as a sea's config spreads it (`SurfZoneConfig.faceLight`): absent when off. */
export function faceLightConfig(search?: string): { faceLight?: 'midday' } {
  return faceLightSwitch(search) === 'midday' ? { faceLight: 'midday' } : {};
}

/** What the programs compile with now: off until a sea's config says otherwise (`applyFaceLightConfig`). */
export const faceLightMode: { value: FaceLightMode } = { value: 'off' };
const listeners = new Set<() => void>();

/** Called whenever the switch changes: the tank's Rich program (and those built from it) compiles again. */
export function onFaceLightChange(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** The switch as a sea's config says (absent: off). */
export function applyFaceLightConfig(config: { faceLight?: 'midday' } | undefined): void {
  setFaceLight(config?.faceLight ?? 'off');
}

/** The switch's value. */
export function setFaceLight(mode: FaceLightMode): void {
  if (faceLightMode.value === mode) return;
  faceLightMode.value = mode;
  for (const listener of listeners) listener();
}

/** Whether the switch is on. */
export function faceLightOn(): boolean {
  return faceLightMode.value === 'midday';
}

/** A Rich program's cache-key part: empty with the switch off. */
export function faceLightProgramKey(mode: FaceLightMode = faceLightMode.value): string {
  return mode === 'off' ? '' : `-face-light-${mode}`;
}

/** The switch's values as a uniform (gain, steep from, steep to, rim), so a dev page can tune them live. */
export const faceLightUniforms = {
  waterFaceLight: { value: new Vector4(FACE_LIGHT.gain, FACE_LIGHT.steep[0], FACE_LIGHT.steep[1], FACE_LIGHT.rim) },
};

/** The ripples' line in the Rich normal chunk (`richNormalFragment`), which the switch turns into the face's frame. */
export const FACE_LIGHT_RIPPLE_LINE = 'waterSlope += waterRippleSlopeAt( vWaterWorld.xz, vWaterFlow );';
/** The face glow's sun lobe's last factor (`waterGlow.ts`), which the switch eases in over the rim. */
export const FACE_LIGHT_GLOW_LINE = '* glowHg * ( 1.0 - exp( -waterGlowScatter * glowView ) );';

/**
 * The turned ripples in the face's frame, before `main`: needs `waterRippleSlopeAt` (`waterRipplePars`), the glitter's
 * floor and unresolved slopes (`waterGlitterPars`) and `vWaterFoam`.
 */
export const faceLightPars = /* glsl */ `
uniform vec4 waterFaceLight;
vec2 faceLightRippleSlope( vec2 p, vec2 flow, vec2 surfaceSlope ) {
  // The ripple map's two layers and two flow-map phases, as \`waterRippleSlopeAt\`, read turned a quarter, q = ( z, −x ):
  // its wave vectors (spread about its +x) run along the world's z, across the crest, so its ridges lie along it.
  vec2 q = vec2( p.y, -p.x );
  vec2 qf = vec2( flow.y, -flow.x );
  float a = fract( waterTime / RIPPLE_PERIOD );
  float b = fract( a + 0.5 );
  float w = 1.0 - abs( 2.0 * a - 1.0 );
  vec2 pa = q - qf * a * RIPPLE_PERIOD;
  vec2 pb = q - qf * b * RIPPLE_PERIOD + vec2( ${RIPPLE_KEEP_OFFSET[0].toFixed(2)}, ${RIPPLE_KEEP_OFFSET[1].toFixed(2)} );
  vec4 a0 = waterRippleTap( pa, RIPPLE_TILE_0 );
  vec4 a1 = waterRippleTap( pa, RIPPLE_TILE_1 );
  vec4 b0 = waterRippleTap( pb, RIPPLE_TILE_0 );
  vec4 b1 = waterRippleTap( pb, RIPPLE_TILE_1 );
  // Phase B at round G9's unrelated offset, and the phases' sum held near constant contrast (G9's \`ripplePhaseKeep\`,
  // ${FACE_LIGHT.keep} of its factor: the full factor over-sharpens the mixed ripples' glints, measured on 16 faces), so the
  // glints do not pulse once a second.
  float keep = mix( 1.0, inversesqrt( w * w + ( 1.0 - w ) * ( 1.0 - w ) ), ${FACE_LIGHT.keep.toFixed(2)} );
  vec2 g = keep * ( w * ( a0.xy + 0.6 * a1.xy ) + ( 1.0 - w ) * ( b0.xy + 0.6 * b1.xy ) );
  float strength = waterRippleStrength * waterRippleFoamGain( vWaterFoam );
  g *= strength;
  waterRippleVariance = strength * strength * ( w * ( waterRippleLayerVariance( a0 ) + 0.36 * waterRippleLayerVariance( a1 ) )
    + ( 1.0 - w ) * ( waterRippleLayerVariance( b0 ) + 0.36 * waterRippleLayerVariance( b1 ) ) );
  vec3 qc = strength * strength * ( w * ( waterRippleLayerCov( a0 ) + 0.36 * waterRippleLayerCov( a1 ) )
    + ( 1.0 - w ) * ( waterRippleLayerCov( b0 ) + 0.36 * waterRippleLayerCov( b1 ) ) );
  // Back to the world: the slope ( −g.y, g.x ), the per-axis variances swapped.
  vec2 s = vec2( -g.y, g.x );
  vec2 c = qc.yx;
  float steep = length( surfaceSlope );
  float gain = mix( 1.0, waterFaceLight.x, smoothstep( waterFaceLight.y, waterFaceLight.z, steep ) * ( 1.0 - smoothstep( 0.05, 0.3, vWaterFoam ) ) );
  // The face's frame: along its dip d and across it e; a level tilt grown by 1 + s² along, √(1 + s²) across.
  vec2 d = steep > 1e-4 ? surfaceSlope / steep : vec2( 0.0, 1.0 );
  vec2 e = vec2( -d.y, d.x );
  float along = 1.0 + steep * steep;
  float across = sqrt( along );
  s = gain * ( d * dot( s, d ) * along + e * dot( s, e ) * across );
  // The spread the same way, with the glitter's own floor and unresolved slopes (R2); no cross moment is kept.
  float base = GLITTER_FLOOR + waterGlitterUnresolved.x;
  float cd = gain * gain * dot( d * d, c ) * along * along + base * ( along * along - 1.0 );
  float ce = gain * gain * dot( e * e, c ) * along + base * ( along - 1.0 );
  waterRippleCov = vec3( d.x * d.x * cd + e.x * e.x * ce, d.y * d.y * cd + e.y * e.y * ce, 0.0 );
  waterRippleVariance *= gain * gain * 0.5 * ( along * along + along );
  return s;
}
`;

/** \`faceStreakSlope\`'s return (\`faceStreakWaterPars\`), which the switch makes no slope. */
export const FACE_STREAK_RETURN = '  return gain * slope;\n}';

/**
 * \`?faceStreaks=on\`'s layer on the tank with the switch on: its slope dropped, its variance (\`waterRippleVariance\`,
 * \`waterRippleCov\`) kept. Needs the streaks' function once (\`withWaterFaceStreaks\`).
 */
export function withoutStreakSlopes(fragment: string, mode: FaceLightMode = faceLightMode.value): string {
  if (mode === 'off') return fragment;
  if (fragment.split(FACE_STREAK_RETURN).length !== 2) throw new Error('faceLight: the program needs the face streaks once');
  return fragment.replace(FACE_STREAK_RETURN, () => '  return vec2( 0.0 ); // ?faceLight=midday (round G15): the lines\' blur, not their slope\n}');
}

/** The switch on the tank's Rich fragment program: its ripples' line once, and the glow's sun lobe if the glow is on. */
export function withFaceLight(fragment: string, mode: FaceLightMode = faceLightMode.value): string {
  if (mode === 'off') return fragment;
  if (fragment.split(FACE_LIGHT_RIPPLE_LINE).length !== 2) throw new Error('faceLight: the program needs its ripples once');
  if (fragment.split('void main() {').length !== 2) throw new Error('faceLight: the program needs its main once');
  const glow = fragment.split(FACE_LIGHT_GLOW_LINE).length - 1;
  if (glow > 1) throw new Error('faceLight: the glow\'s sun lobe more than once');
  let f = fragment
    .replace(FACE_LIGHT_RIPPLE_LINE, () => '// ?faceLight=midday (round G15): the ripples turned along the crest, in the face\'s frame.\n  waterSlope += faceLightRippleSlope( vWaterWorld.xz, vWaterFlow, waterSurfaceSlope );')
    .replace('void main() {', () => `${faceLightPars}\nvoid main() {`);
  if (glow === 1) {
    f = f.replace(FACE_LIGHT_GLOW_LINE, () => `${FACE_LIGHT_GLOW_LINE.slice(0, -1)}\n            * smoothstep( 0.0, waterFaceLight.w, glowSunS ); // ?faceLight=midday: no line along the crest's rim`);
  }
  return f;
}

if (DEV_TOOLS && typeof window !== 'undefined') Object.assign(window, { breaklineFaceLight: setFaceLight, breaklineFaceLightTune: faceLightUniforms.waterFaceLight.value });
