import { DataTexture, DataUtils, HalfFloatType, LinearFilter, LinearMipmapLinearFilter, RGBAFormat, RepeatWrapping, Vector2, Vector3, Vector4 } from 'three';
import { devParam } from '../../devTools';
import { seededRandom } from '../../wave/random';
import { WATER_IOR } from '../waterOptics';
import { GLOW_ATTENUATION, GLOW_HG_G } from './waterGlow';

/**
 * `?waterMood=bold` (a trial, off by default; the Canyon's Rich water only): the water under a low sun.
 *
 * The body's light, worked out in the wave instead of on a level sea. The water's colour (`waterBodyReflectanceLit`) is
 * the light a deep, level sea sends back; three lights it by the slope of the surface in view. On a wave both are
 * wrong: what comes back from under a face is the daylight that got in above each point the eye's ray passes. With the
 * switch on, the refracted ray is followed `MOOD_STEPS` steps into the wave. At each step the light has come down
 * through the water standing over it, from a surface that leans toward the sun or away from it, and has the way back to
 * the eye to go: exp(-K (depth / cos + way)), summed (`moodThrough`). On level water the sum is exactly today's colour.
 * Under a face turned from the sun it is a fraction of it, since the water rises over the ray as it goes in and the sun
 * only grazes the face; near the crest the ray stays just under a top the sun shines on, so the crest is the lightest
 * water. The way the particles throw light forward (Petzold's measured lobe, as `?waterGlow=on` has it) brightens water
 * the eye sees against the sun. Nothing is painted by height.
 *
 * The mirror: where a reflected ray meets the wave, the water shows the wave, not the sky (`moodHidden`).
 *
 * Drawing only: no height, speed or foam changes.
 */
export type MoodShader = { uniforms: Record<string, { value: unknown }>; vertexShader: string; fragmentShader: string };

/** The steps along the refracted ray, m. */
export const MOOD_STEPS = [0.3, 0.8, 1.6, 2.9, 4.8, 7.5] as const;
/** The steps along the reflected ray, m. */
export const MOOD_MIRROR_STEPS = [2, 5, 10, 18] as const;

/** What the mood draws the whole picture with: the sun (degrees up, degrees from the open sea), the body's gain, the display's exposure (a filmic curve, ACES), and the haze (1/m, sight of 9 km). */
export const WATER_MOOD = { sunElevation: 30, sunAzimuth: 40, bodyGain: 1, exposure: 1.15, haze: 3.912 / 9000, bed: 3.5 } as const;

export const waterMoodUniforms = {
  /** The attenuation over the water's own; how much of the forward lobe; its cap; the gain of the light that came in through the wave's sunny back. */
  waterMoodLight: { value: new Vector4(3.5, 0.6, 5, 20) },
  /** The ripples' gain on a face and on level water, the finest layer's share, and the attenuation of the light through the crest over the water's own. */
  waterMoodRipple: { value: new Vector4(1.5, 1, 1, 1.6) },
  /** The sun's glints: their gain over the lobe's own light, and the lobe below which they fade (few bright ones, not a grey sheet). */
  waterMoodGlint: { value: new Vector2(1.5, 20) },
  /** The colour of the wave in the water's mirror, a share of the light on it. */
  waterMoodWall: { value: new Vector3(0.35, 0.35, 0.35) },
  /** The Canyon's water as `?waterGlow=on` has it (`GLOW_ATTENUATION`), 1/m. */
  waterMoodWater: { value: new Vector3(...GLOW_ATTENUATION.canyon!) },
  // The mood's own values in the place of the game's (`RENAMED`), so nothing of today's is written over.
  moodReflection: { value: 0.35 },
  moodSkyGain: { value: 0.5 },
  moodChop: { value: 0.7 },
  moodUnresolved: { value: new Vector2(0.0002, 0.0035) },
  moodRippleTile: { get value() { return moodRippleMap(); } },
};

/** The game's uniforms the mood reads its own values for. */
const RENAMED = { waterReflection: 'moodReflection', waterSkyGain: 'moodSkyGain', waterChop: 'moodChop', waterGlitterUnresolved: 'moodUnresolved', waterRippleMap: 'moodRippleTile' } as const;

export type WaterMoodMode = 'off' | 'bold';

/** `?waterMood=bold`; anything else: off. */
export function waterMoodSwitch(search?: string): WaterMoodMode {
  return devParam('waterMood', search)?.trim().toLowerCase() === 'bold' ? 'bold' : 'off';
}

/** The switch as a sea's config spreads it (`SurfZoneConfig.waterMood`): absent when off and anywhere but the Canyon. */
export function waterMoodConfig(spot: string, search?: string): { waterMood?: 'bold' } {
  return spot === 'canyon' && waterMoodSwitch(search) === 'bold' ? { waterMood: 'bold' } : {};
}

/** What the programs compile with now: off until a sea's config says otherwise. `version` and `rewrite`: a dev page's, to tune the program live. */
export const waterMood: { on: boolean; version: string; rewrite: (shader: MoodShader, part: 'tank' | 'far') => void } = { on: false, version: '', rewrite: moodRewrite };
const listeners = new Set<() => void>();

/** Called whenever the switch changes: the water's Rich programs compile again. */
export function onWaterMoodChange(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** The switch as a sea's config says (absent: off). */
export function applyWaterMoodConfig(config: { waterMood?: 'bold' } | undefined): void {
  const on = config?.waterMood === 'bold';
  if (waterMood.on === on) return;
  waterMood.on = on;
  for (const listener of listeners) listener();
}

/** A Rich program's cache-key part: empty with the switch off. */
export function waterMoodProgramKey(): string {
  return waterMood.on ? `-mood${waterMood.version}` : '';
}

/** The switch on a Rich program, after every other rewrite; off, the program is left as it is. */
export function withWaterMood(shader: MoodShader, part: 'tank' | 'far'): void {
  if (waterMood.on) waterMood.rewrite(shader, part);
}

const n = (value: number) => (Number.isInteger(value) ? value.toFixed(1) : String(value));
const list = (name: string, values: readonly number[]) => `const float ${name}[ ${values.length} ] = float[ ${values.length} ]( ${values.map(n).join(', ')} );`;

const sharedPars = /* glsl */ `
uniform vec4 waterMoodLight;
uniform vec3 waterMoodWall;
uniform vec2 waterMoodGlint;
uniform vec3 waterMoodWater;
// The light on the water's body over the light on a level surface square to it, sun and sky; below 0, three's own.
vec3 moodSun = vec3( -1.0 );
vec3 moodSky = vec3( 1.0 );
// The sun's rays in the water, and the forward lobe of the water's particles over what they send back.
vec3 moodSunIn() { vec2 across = waterSunDirection.xz / ${n(WATER_IOR)}; return vec3( across.x, sqrt( 1.0 - dot( across, across ) ), across.y ); }
float moodLobe( float along ) {
  float lobe = ${((1 - GLOW_HG_G ** 2) / (4 * Math.PI)).toFixed(6)} / pow( ${(1 + GLOW_HG_G ** 2).toFixed(6)} - ${(2 * GLOW_HG_G).toFixed(6)} * along, 1.5 ) / 0.0029;
  return mix( 1.0, min( lobe, waterMoodLight.z ), waterMoodLight.y );
}
`;

const tankPars = /* glsl */ `
void moodThrough( vec3 world, vec3 ray, vec2 slope, vec3 K, vec3 thin, out vec3 fromSun, out vec3 fromSky, out vec3 fromBack ) {
  ${list('steps', MOOD_STEPS)}
  vec3 inSun = moodSunIn();
  float sunDown = 1.0 / inSun.y;
  const float skyDown = 1.18;
  float run = max( length( ray.xz ), 1e-3 );
  vec2 way = ray.xz / run;
  // Toward the sun over the ground, and how fast its light falls off a surface that rises that way.
  vec2 sunward = waterSunDirection.xz / max( length( waterSunDirection.xz ), 1e-3 );
  float sunFlat = length( waterSunDirection.xz ) / max( waterSunDirection.y, 0.05 );
  float top = world.y + waterCrestGap( world );
  float startY = top;
  float s = 0.0;
  float gap = 0.0;
  float lean = dot( slope, way );
  float litWas = clamp( 1.0 - dot( slope, sunward ) * sunFlat, 0.0, 3.0 );
  vec3 sunLeft = vec3( 1.0 );
  vec3 skyLeft = vec3( 1.0 );
  float sunWay = 0.0;
  float skyWay = 0.0;
  fromSun = vec3( 0.0 );
  fromSky = vec3( 0.0 );
  fromBack = vec3( 0.0 );
  float openBack = 0.0;
  vec3 thinLeft = vec3( 1.0 );
  for ( int i = 0; i < ${MOOD_STEPS.length}; i ++ ) {
    vec3 p = vec3( world.x, startY, world.z ) + ray * steps[ i ];
    float h = p.y + waterCrestGap( p );
    float nextGap = h - p.y;
    float stepLong = steps[ i ] - s;
    if ( i > 0 ) lean = ( h - top ) / ( stepLong * run );
    bool leaves = nextGap <= 0.0;
    if ( leaves ) { stepLong *= clamp( gap / max( gap - nextGap, 1e-4 ), 0.0, 1.0 ); nextGap = 0.0; }
    float end = s + stepLong;
    // The sun on the surface over this stretch, a level surface's 1.
    vec3 q = vec3( p.x + 0.8 * sunward.x, h, p.z + 0.8 * sunward.y );
    float litHere = clamp( 1.0 - 1.25 * waterCrestGap( q ) * sunFlat, 0.0, 3.0 );
    float lit = 0.5 * ( litWas + litHere );
    litWas = litHere;
    float nextSun = nextGap * sunDown + end;
    float nextSky = nextGap * skyDown + end;
    vec3 sunNext = exp( -K * nextSun );
    vec3 skyNext = exp( -K * nextSky );
    float a = nextSun - sunWay;
    float b = nextSky - skyWay;
    fromSun += lit * stepLong * ( abs( a ) > 0.02 ? ( sunLeft - sunNext ) / ( K * a ) : 0.5 * ( sunLeft + sunNext ) );
    // What came in past the crest, where the water leans to the sun.
    vec3 thinNext = exp( -thin * nextSun );
    fromBack += max( 0.0, lit - 1.0 ) * stepLong * 0.5 * ( thinLeft + thinNext );
    thinLeft = thinNext;
    fromSky += stepLong * ( abs( b ) > 0.02 ? ( skyLeft - skyNext ) / ( K * b ) : 0.5 * ( skyLeft + skyNext ) );
    sunLeft = sunNext;
    skyLeft = skyNext;
    sunWay = nextSun;
    skyWay = nextSky;
    s = end;
    top = h;
    gap = nextGap;
    if ( leaves ) {
      vec3 back = normalize( vec3( -lean * way.x, 1.0, -lean * way.y ) );
      openBack = smoothstep( 0.60, 0.74, dot( ray, back ) );
      break;
    }
  }
  // What lies past the last step, as level water; and the whole over what level water gives along the same ray.
  float down = max( -ray.y, 0.0 );
  float sunRate = down * sunDown + 1.0;
  float skyRate = down * skyDown + 1.0;
  fromSun = ( fromSun + ( 1.0 - openBack ) * sunLeft / ( K * sunRate ) ) * K * sunRate;
  fromBack *= thin * sunRate;
  fromSky = ( fromSky + ( 1.0 - openBack ) * skyLeft / ( K * skyRate ) ) * K * skyRate;
}
`;

const tankLight = /* glsl */ `
    // ?waterMood=bold: the light in the wave (waterMood.ts).
    if ( faceDirection > 0.0 ) {
      vec3 moodN = normalize( vec3( -waterSurfaceSlope.x, 1.0, -waterSurfaceSlope.y ) );
      moodN = normalize( moodN + 0.8 * ( waterN - moodN ) );
      vec3 moodRay = refract( -waterV, moodN, ${(1 / WATER_IOR).toFixed(6)} );
      vec3 moodK = waterMoodLight.x * waterMoodWater;
      vec3 moodBack;
      moodThrough( vWaterWorld, moodRay, waterSurfaceSlope, moodK, waterMoodRipple.w * waterMoodWater, moodSun, moodSky, moodBack );
      moodSun = ( moodSun + waterMoodLight.w * moodBack ) * waterSunDirection.y * moodLobe( dot( moodSunIn(), moodRay ) );
    }`;

const farLight = /* glsl */ `
    if ( faceDirection > 0.0 ) {
      vec3 moodRay = refract( -waterV, normalize( waterN + vec3( 0.0, 1.0, 0.0 ) ), ${(1 / WATER_IOR).toFixed(6)} );
      moodSun = vec3( waterSunDirection.y * moodLobe( dot( moodSunIn(), moodRay ) ) );
    }`;

const RIPPLE_SIZE = 256;
let ripples: DataTexture | undefined;
/**
 * The mood's ripple map, in the place of `rippleTexture` (the same four channels: slope along and across, their squares):
 * 140 waves of 5 to 60 to a tile, each octave as steep as the next. The game's map falls off with the wave's length, so
 * its three or four longest waves drew the glints: coarse patches, and a lattice where the tile repeats.
 */
export function moodRippleMap(seed = 7): DataTexture {
  if (ripples) return ripples;
  const random = seededRandom(seed, 0x2f61c3), waves: number[][] = [], taken = new Set<string>();
  while (waves.length < 140) {
    const size = 5 * 12 ** random(), angle = (random() - 0.5) * Math.PI;
    if (random() > 0.12 + 0.88 * Math.cos(angle) ** 2) continue;
    const nx = Math.round(size * Math.cos(angle)), nz = Math.round(size * Math.sin(angle)), key = `${nx},${nz}`;
    if ((!nx && !nz) || taken.has(key)) continue;
    taken.add(key);
    const length = Math.hypot(nx, nz), phase = 2 * Math.PI * random(), step = (2 * Math.PI) / RIPPLE_SIZE;
    // A wave's slope of 1 over all of them: rms 0.1 an axis on the whole.
    waves.push([nx / length, nz / length, nx * step, nz * step, phase]);
  }
  const slope = new Float32Array(2 * RIPPLE_SIZE * RIPPLE_SIZE);
  for (const [ax, az, kx, kz, phase] of waves) {
    // sin along a row by turning: two products a texel instead of a sine.
    const c = Math.cos(kx), d = Math.sin(kx);
    for (let j = 0; j < RIPPLE_SIZE; j += 1) {
      let si = Math.sin(phase + kz * j), co = Math.cos(phase + kz * j);
      for (let i = 0; i < RIPPLE_SIZE; i += 1) {
        const k = 2 * (j * RIPPLE_SIZE + i);
        slope[k] += ax * si; slope[k + 1] += az * si;
        const next = si * c + co * d; co = co * c - si * d; si = next;
      }
    }
  }
  let squares = 0;
  for (const v of slope) squares += v * v;
  const scale = 0.1 / Math.sqrt(squares / slope.length), data = new Uint16Array(4 * RIPPLE_SIZE * RIPPLE_SIZE);
  for (let k = 0; k < RIPPLE_SIZE * RIPPLE_SIZE; k += 1) {
    const x = slope[2 * k] * scale, z = slope[2 * k + 1] * scale;
    data[4 * k] = DataUtils.toHalfFloat(x); data[4 * k + 1] = DataUtils.toHalfFloat(z); data[4 * k + 2] = DataUtils.toHalfFloat(x * x); data[4 * k + 3] = DataUtils.toHalfFloat(z * z);
  }
  ripples = new DataTexture(data, RIPPLE_SIZE, RIPPLE_SIZE, RGBAFormat, HalfFloatType);
  ripples.wrapS = ripples.wrapT = RepeatWrapping; ripples.magFilter = LinearFilter; ripples.minFilter = LinearMipmapLinearFilter;
  ripples.generateMipmaps = true; ripples.anisotropy = 8; ripples.needsUpdate = true;
  return ripples;
}

/** The ripples: three layers of the ripple map (tile m, turn, weight, own speed m/s), each carried by the current in two phases as today's are. */
const RIPPLE_LAYERS = [[5.3, 90, 1, 0.55], [1.9, 68, 0.9, 0.4], [0.66, 109, 1, 0.25]] as const;
const ripplePars = /* glsl */ `
vec2 moodRippleSlope( vec2 p, vec2 flow, vec2 surfaceSlope ) {
  const vec4 layers[ 3 ] = vec4[ 3 ]( ${RIPPLE_LAYERS.map(([tile, , weight, speed]) => `vec4( ${n(tile)}, ${n(weight)}, ${n(speed)}, 0.0 )`).join(', ')} );
  const vec2 turns[ 3 ] = vec2[ 3 ]( ${RIPPLE_LAYERS.map(([, turn]) => `vec2( ${Math.cos((turn * Math.PI) / 180).toFixed(6)}, ${Math.sin((turn * Math.PI) / 180).toFixed(6)} )`).join(', ')} );
  float a = fract( waterTime / RIPPLE_PERIOD );
  float b = fract( a + 0.5 );
  float w = 1.0 - abs( 2.0 * a - 1.0 );
  float keep = mix( 1.0, inversesqrt( w * w + ( 1.0 - w ) * ( 1.0 - w ) ), 0.8 );
  vec2 slope = vec2( 0.0 );
  vec2 spread = vec2( 0.0 );
  for ( int k = 0; k < 3; k ++ ) {
    vec2 t = turns[ k ];
    float weight = layers[ k ].y * ( k == 2 ? waterMoodRipple.z : 1.0 );
    vec2 pa = p - flow * a * RIPPLE_PERIOD;
    vec2 pb = p - flow * b * RIPPLE_PERIOD;
    vec2 own = vec2( layers[ k ].z * waterTime, 0.0 );
    vec4 x = waterRippleTap( vec2( dot( t, pa ), t.x * pa.y - t.y * pa.x ) - own, layers[ k ].x );
    vec4 y = waterRippleTap( vec2( dot( t, pb ), t.x * pb.y - t.y * pb.x ) - own + vec2( 6.94, 6.36 ), layers[ k ].x );
    vec2 g = weight * keep * ( w * x.xy + ( 1.0 - w ) * y.xy );
    slope += vec2( t.x * g.x - t.y * g.y, t.y * g.x + t.x * g.y );
    vec2 v = weight * weight * ( w * waterRippleLayerCov( x ).xy + ( 1.0 - w ) * waterRippleLayerCov( y ).xy );
    spread += vec2( t.x * t.x * v.x + t.y * t.y * v.y, t.y * t.y * v.x + t.x * t.x * v.y );
  }
  float steep = length( surfaceSlope );
  float gain = mix( waterMoodRipple.y, waterMoodRipple.x, smoothstep( 0.08, 0.3, steep ) ) * ( 1.0 - 0.8 * smoothstep( 0.2, 0.7, vWaterFoam ) );
  // In the face's own frame, as \`?faceLight=midday\` has it: a ripple tilts a steep face as much as level water.
  vec2 d = steep > 1e-4 ? surfaceSlope / steep : vec2( 0.0, 1.0 );
  vec2 e = vec2( -d.y, d.x );
  float along = 1.0 + steep * steep;
  slope = gain * ( d * dot( slope, d ) * along + e * dot( slope, e ) * sqrt( along ) );
  float base = GLITTER_FLOOR + waterGlitterUnresolved.x;
  float cd = gain * gain * dot( d * d, spread ) * along * along + base * ( along * along - 1.0 );
  float ce = gain * gain * dot( e * e, spread ) * along + base * ( along - 1.0 );
  waterRippleCov = vec3( d.x * d.x * cd + e.x * e.x * ce, d.y * d.y * cd + e.y * e.y * ce, 0.0 );
  waterRippleVariance = cd + ce;
  return slope;
}
`;

const mirrorPars = /* glsl */ `
float moodHidden( vec3 from, vec3 ray ) {
  ${list('steps', MOOD_MIRROR_STEPS)}
  float hidden = 0.0;
  for ( int i = 0; i < ${MOOD_MIRROR_STEPS.length}; i ++ ) {
    vec3 p = from + ray * steps[ i ];
    hidden = max( hidden, smoothstep( -0.02, 0.06, ( waterHeightAt( p.xz ) - p.y ) / steps[ i ] ) );
  }
  return hidden;
}
`;

function once(source: string, target: string, replacement: string): string {
  const found = source.split(target).length - 1;
  if (found !== 1) throw new Error(`waterMood: the program needs ${target.trim().split('\n')[0]} once, found ${found}`);
  return source.replace(target, () => replacement);
}

/** The block at `start` up to the brace that closes its first `{`, cut out. */
function without(source: string, start: string): string {
  const from = source.indexOf(start);
  if (from < 0) return source;
  let depth = 0;
  for (let k = source.indexOf('{', from); k < source.length; k += 1) {
    if (source[k] === '{') depth += 1;
    else if (source[k] === '}' && (depth -= 1) === 0) return source.slice(0, from) + source.slice(k + 1);
  }
  throw new Error('waterMood: a block without an end');
}

const TANK_RIPPLES = 'waterSlope += faceLightRippleSlope( vWaterWorld.xz, vWaterFlow, waterSurfaceSlope );';
const DIRECT = 'reflectedLight.directDiffuse += dotNL * directLight.color * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - F );';
const SKY_SHARE = '#if defined( RE_IndirectSpecular ) && defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_CUBE_UV )\n  if ( faceDirection > 0.0 ) {';
const SKY_READ = 'return textureCubeUV( envMap, envMapRotation * normalize( ray ), blur ).rgb * envMapIntensity;';

/** The rewrite of a Rich water program: the tank's (and the edge band's, built from it) or the far ocean's. */
export function moodRewrite(shader: MoodShader, part: 'tank' | 'far'): void {
  let f = shader.fragmentShader;
  // It builds on the sun's glitter and, on the tank, on `?faceLight=midday`: without them the program stays as it is.
  if (!f.includes('float lobe = waterGlitterSun;') || (part === 'tank' && !f.includes(TANK_RIPPLES))) return;
  Object.assign(shader.uniforms, waterMoodUniforms);
  f = once(f, '#include <lights_physical_pars_fragment>', `${sharedPars}\n#include <lights_physical_pars_fragment>`);
  f = once(f, 'void main() {', `uniform vec4 waterMoodRipple;\n${ripplePars}${part === 'tank' ? tankPars : ''}\nvoid main() {`);
  f = once(f, part === 'tank' ? TANK_RIPPLES : 'waterRippleSlopeAt( vWaterWorld.xz, vec2( 0.0 ) );',
    part === 'tank' ? 'waterSlope += moodRippleSlope( vWaterWorld.xz, vWaterFlow, waterSurfaceSlope );' : 'moodRippleSlope( vWaterWorld.xz, vec2( 0.0 ), vec2( 0.0 ) );');
  f = without(f, '    // ?waterGlow=on (round G2)');
  // After the body's colour, before the foam over it.
  const body = /waterBody = waterBodyReflectance(?:Lit)?\([^;]*\);/;
  if (!body.test(f)) throw new Error('waterMood: no body colour');
  f = once(f, 'vec3 waterBody = waterDeepReflectance;', 'vec3 waterBody = waterDeepReflectance;\n  if ( faceDirection > 0.0 ) moodSun = vec3( waterSunDirection.y );');
  f = f.replace(body, (line) => `${line}${part === 'tank' ? tankLight : farLight}`);
  // The sun and the sky on the body: the sums above, on the foam three's own.
  f = once(f, 'float lobe = waterGlitterSun;', 'float lobe = waterMoodGlint.x * waterGlitterSun * waterGlitterSun / ( waterGlitterSun + waterMoodGlint.y );');
  f = once(f, DIRECT, `vec3 moodDirect = moodSun.x < 0.0 ? vec3( dotNL ) : mix( moodSun, vec3( dotNL ), waterGlitterCover );\n  reflectedLight.directDiffuse += moodDirect * directLight.color * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - F );`);
  f = once(f, SKY_SHARE, `#if defined( USE_ENVMAP ) && defined( STANDARD )\n  iblIrradiance *= mix( moodSky, vec3( 1.0 ), waterGlitterCover );\n#endif\n${SKY_SHARE}`);
  if (part === 'tank') {
    f = once(f, 'vec2 waterSkyDfg = vec2( 0.0 );', `vec2 waterSkyDfg = vec2( 0.0 );\n${mirrorPars}`);
    f = once(f, SKY_READ, `vec3 moodMirror = textureCubeUV( envMap, envMapRotation * normalize( ray ), blur ).rgb * envMapIntensity;
  vec3 moodUp = normalize( vec3( -waterSurfaceSlope.x, 1.0, -waterSurfaceSlope.y ) );
  // Where the wave turns away from the eye there is no mirror ray of the large surface: lean it back to the eye.
  moodUp = normalize( moodUp + V * max( 0.0, 0.06 - dot( moodUp, V ) ) );
  vec3 moodAway = reflect( -V, moodUp );
  if ( face > 0.0 ) moodMirror = mix( moodMirror, waterMoodWall * waterDeepReflectance * waterBodyGain * waterSunRadiance, moodHidden( vWaterWorld, moodAway ) );
  return moodMirror;`);
  }
  shader.fragmentShader = withMoodValues(f);
  shader.vertexShader = withMoodValues(shader.vertexShader);
}

/** The mood's own values in a program's text: its uniforms by their own names, and the bed's light through more water. */
function withMoodValues(text: string): string {
  for (const [name, own] of Object.entries(RENAMED)) text = text.replace(new RegExp(`\\b${name}\\b`, 'g'), own);
  return text.replace(/(?<!uniform vec3 )\bwaterDiffuseAttenuation\b/g, `( ${n(WATER_MOOD.bed)} * waterDiffuseAttenuation )`);
}
