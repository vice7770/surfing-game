import { DataTexture, DataUtils, HalfFloatType, LinearFilter, LinearMipmapLinearFilter, RGBAFormat, RepeatWrapping, Vector2, Vector3, Vector4 } from 'three';
import { devParam } from '../../devTools';
import { seededRandom } from '../../wave/random';
import { WATER_IOR } from '../waterOptics';
import { faceLightOn, onFaceLightChange } from './faceLight';
import { glitterMode, onGlitterChange } from './glitter';
import { MOOD_ANISOTROPY, THRIFT_ANISOTROPY, bakedRipples, thriftKey, thriftRewrite, type ThriftWay } from './moodThrift';
import { withSteepLimbs } from './steepLimbs';
import { onRiderLightChange, riderLimbKey } from '../character/riderLight';
import { GLOW_ATTENUATION, GLOW_HG_G } from './waterGlow';

/**
 * `?waterMood=bold` (a trial, off by default; the Canyon's Rich water only): the water under a low sun.
 *
 * The body's light, worked out in the wave instead of on a level sea. The water's colour (`waterBodyReflectanceLit`) is
 * the light a deep, level sea sends back; three lights it by the slope of the surface in view. On a wave both are
 * wrong: what comes back from under a face is the daylight that got in above each point the eye's ray passes. With the
 * switch on, the refracted ray is followed `MOOD_STEPS` steps into the wave, whose shape around the pixel is read once (`MOOD_PROFILE`). At each step the light has come down
 * through the water standing over it, from a surface that leans toward the sun or away from it, and has the way back to
 * the eye to go: exp(-K (depth / cos + way)), summed (`moodThrough`). On level water the sum is the level sea's colour.
 * Under a face turned from the sun it is a fraction of it, since the water rises over the ray as it goes in and the sun
 * only grazes the face; near the crest the ray stays just under a top the sun shines on, so the crest is the lightest
 * water. The way the particles throw light forward (Petzold's measured lobe, as `?waterGlow=on` has it) brightens water
 * the eye sees against the sun. Nothing is painted by height.
 *
 * By eye, not measured: the deep water's absorption 3.5 times its own, and the gain of 28 on the light that came in through
 * the wave's sunny back. The Canyon's wave (2.5 m, a face of about 22 degrees) would not be this dark or glow this much.
 *
 * The mirror: where a reflected ray meets the wave, the water shows the wave, not the sky (`moodHidden`).
 *
 * Drawing only: no height, speed or foam changes.
 */
export type MoodShader = { uniforms: Record<string, { value: unknown }>; vertexShader: string; fragmentShader: string };

/** The steps along the refracted ray, m. */
export const MOOD_STEPS = [0.35, 0.95, 2, 3.9, 7] as const;
/** Where the wave's profile is read, m from a corner of the water's mesh down its slope: the only look-ups the mood adds. */
export const MOOD_PROFILE = [0.8, 2, 4.5, 10] as const;

/** What the mood draws the whole picture with: the sun (degrees up, degrees from the open sea), the body's gain, the display's exposure (a filmic curve, ACES), the haze (1/m, sight of 9 km), and the sky's light on the surfer and the land over the photo's (the water has its own). */
export const WATER_MOOD = { sunElevation: 30, sunAzimuth: 20, bodyGain: 1, exposure: 1.15, haze: 3.912 / 9000, riderSky: 3 } as const;

export const waterMoodUniforms = {
  /** The attenuation over the water's own; how much of the forward lobe; its cap; the gain of the light that came in through the wave's sunny back. */
  waterMoodLight: { value: new Vector4(3.5, 0.6, 5, 28) },
  /** The ripples' gain on a face and on level water, how soon the light through the crest levels off, and the attenuation of the light through the crest over the water's own. */
  waterMoodRipple: { value: new Vector4(1.5, 1, 0.1, 1.4) },
  /**
   * The sun's glints: their gain over the lobe's own light; the lobe below which they fade (few bright ones, not a grey
   * sheet); and the most light they reach as a sheet, where the ripples are finer than a pixel, and as single glints.
   */
  waterMoodGlint: { value: new Vector4(2.4, 20, 0.04, 6) },
  /** The glints' share on a wave's top seen at a flat angle, and the cosines of that angle it holds below and is whole above. */
  waterMoodFlat: { value: new Vector3(0.04, 0.3, 0.75) },
  /** The three ripple layers' weights. Heavier long ones made the glints flakes and the face smudged, and the wave looked smaller. */
  waterMoodLayers: { value: new Vector3(1, 0.9, 1) },
  /** The bed's light through the water: the absorption over the water's own in the shallows and in deep water, and the depths between, m. */
  waterMoodShore: { value: new Vector4(1, 3.5, 0.4, 1.3) },
  /** The colour of the wave in the water's mirror, a share of the light on it. */
  waterMoodWall: { value: new Vector3(0.35, 0.35, 0.35) },
  /** The Canyon's water as `?waterGlow=on` has it (`GLOW_ATTENUATION`), 1/m. */
  waterMoodWater: { value: new Vector3(...GLOW_ATTENUATION.canyon!) },
  // The mood's own values in the place of the game's (`RENAMED`), so nothing of today's is written over.
  moodReflection: { value: 0.35 },
  /** The sky the sea mirrors at a grazing view, over the photo's: a rough sea mirrors the blue higher up, not the pale horizon. */
  waterMoodSea: { value: new Vector3(0.23, 0.33, 0.41) },
  moodChop: { value: 0.7 },
  moodUnresolved: { value: new Vector2(0.0002, 0.0035) },
  moodRippleTile: { get value() { return waterMood.thrift.includes('baked') ? bakedMap() : moodRippleMap(); } },
};

/** The game's uniforms the mood reads its own values for. */
const RENAMED = { waterReflection: 'moodReflection', waterChop: 'moodChop', waterGlitterUnresolved: 'moodUnresolved', waterRippleMap: 'moodRippleTile' } as const;

export type WaterMoodMode = 'off' | 'bold';

/** `?waterMood=bold`; anything else: off. */
export function waterMoodSwitch(search?: string): WaterMoodMode {
  return devParam('waterMood', search)?.trim().toLowerCase() === 'bold' ? 'bold' : 'off';
}

/** The switch as a sea's config spreads it (`SurfZoneConfig.waterMood`): absent when off and anywhere but the Canyon. */
export function waterMoodConfig(spot: string, search?: string): { waterMood?: 'bold'; limbLight?: 'once' } {
  return spot === 'canyon' && waterMoodSwitch(search) === 'bold' ? { waterMood: 'bold', ...(limbLightSwitch(search) ? { limbLight: 'once' as const } : {}) } : {};
}

/** `?limbLight=once`, off by default: what is seen through the water is lit once everywhere in the sea, not only on the steep face (`steepLimbs.ts`). It acts on this light alone. */
function limbLightSwitch(search?: string): boolean {
  return devParam('limbLight', search)?.trim().toLowerCase() === 'once';
}

/** What the programs compile with now: off until a sea's config says otherwise (`refresh`). `limbs`: `?limbLight=once` beside it. `hours`: `?moodHours=on` at dawn or sunset (`moodHours.ts`); at midday the programs are those without the switch, to the letter. `softGlint`: `?glintEdge=soft` at midday (`glintEdge.ts`; dawn and sunset have it in `hours`). `air`: `?air=sun` beside `hours` (`airSun.ts`). `version` and `rewrite`: a dev page's, to tune the program live. `thrift`: the cheaper ways a level draws it in (`moodThrift.ts`), none on High and Ultra. */
export const waterMood: { on: boolean; limbs: boolean; hours: boolean; softGlint: boolean; air: boolean; thrift: readonly ThriftWay[]; version: string; rewrite: (shader: MoodShader, part: 'tank' | 'far') => void } = { on: false, limbs: false, hours: false, softGlint: false, air: false, thrift: [], version: '', rewrite: moodRewrite };
const listeners = new Set<() => void>();

/** Called whenever the switch changes: the water's Rich programs compile again. */
export function onWaterMoodChange(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** What the sea's config says, and what the player's row "Big-wave light" says. */
let asked = false, limbsAsked = false, hoursAsked = false, softAsked = false, airAsked = false, lowSun = false, lowOnly = false, wanted = true;
/** `?poolSky=low`: this sea has the light at dawn and sunset alone, and its own day at noon. */
const atThisHour = () => !lowOnly || lowSun;

const askedListeners = new Set<() => void>();
let wasAsked = false;

/** Whether the sea, the player and the address ask for it, whatever the graphics can draw (`mediumLight.ts`). */
export function waterMoodAsked(): boolean {
  return asked && atThisHour() && wanted && faceLightOn();
}

/** Called whenever that changes, before the programs are told. */
export function onWaterMoodAsked(listener: () => void): () => void {
  askedListeners.add(listener);
  return () => askedListeners.delete(listener);
}

/**
 * On where the sea and the player both want it, and the water's program has what it is built on: the whole glitter (the
 * rich sea, so High and Ultra; with `?mediumLight=on` every level's Rich water) and `?faceLight=midday`. Without those the
 * sky alone would change, over today's water.
 */
function refresh(): void {
  const asks = waterMoodAsked();
  if (asks !== wasAsked) {
    wasAsked = asks;
    for (const listener of askedListeners) listener();
  }
  const on = asks && glitterMode.on, limbs = on && limbsAsked, hours = on && hoursAsked && lowSun, softGlint = on && softAsked && !hours, air = hours && airAsked;
  if (waterMood.on === on && waterMood.limbs === limbs && waterMood.hours === hours && waterMood.softGlint === softGlint && waterMood.air === air) return;
  waterMood.on = on;
  waterMood.limbs = limbs;
  waterMood.hours = hours;
  waterMood.softGlint = softGlint;
  waterMood.air = air;
  for (const listener of listeners) listener();
}
onGlitterChange(refresh);
// The limb seen through the water has the surfer's light: with `?riderLight=sea` other words.
onRiderLightChange(() => { if (waterMood.on) for (const listener of listeners) listener(); });
onFaceLightChange(refresh);

/** The switch as a sea's config says (absent: off). */
export function applyWaterMoodConfig(config: { waterMood?: 'bold'; limbLight?: 'once'; moodHours?: 'on'; glintEdge?: 'soft'; air?: 'sun'; poolSea?: string; poolSky?: 'low' | 'all' } | undefined): void {
  asked = config?.waterMood === 'bold';
  limbsAsked = config?.limbLight === 'once';
  hoursAsked = config?.moodHours === 'on';
  softAsked = config?.glintEdge === 'soft';
  airAsked = config?.air === 'sun';
  inTube = config?.poolSea !== undefined;
  lowOnly = config?.poolSky === 'low';
  save();
  ready();
  refresh();
}

/** Whether the hour that stands is dawn or sunset (`setMoodHour`): then, with `?moodHours=on`, the programs have the hour's words in them. */
export function setLowSun(low: boolean): void {
  lowSun = low;
  ready();
  refresh();
}

/** Whether the light comes and goes with the hour on this sea: then a new hour is told before its sky is asked for. */
export const moodByHour = (): boolean => asked && lowOnly;

/** The player's row, from the next picture; nothing without the switch. */
export function setWaterMoodWanted(on: boolean): void {
  wanted = on;
  refresh();
}

/** The ripples in one map take some 170 ms to add up: made with the sea or the level, while a loading picture stands, though the player's row is off. Turned on in play, it finds them there. */
function ready(): void {
  if (asked && atThisHour() && waterMood.thrift.includes('baked')) bakedMap();
}

/** The cheaper ways this level draws the light in; from the next picture (`mediumLight.ts`). */
export function setMoodThrift(ways: readonly ThriftWay[]): void {
  thriftAsked = ways;
  save();
}

let thriftAsked: readonly ThriftWay[] = [], inTube = false;
/** None on the Wave Pool's tube (`poolLight.ts`): its light is worked out from the machine's own cross-sections and under its lip, which the map knows nothing of. */
function save(): void {
  const ways = inTube ? [] : thriftAsked;
  if (waterMood.thrift.join() === ways.join()) return;
  waterMood.thrift = ways;
  for (const map of [ripples, baked]) if (map) sharpen(map);
  ready();
  if (waterMood.on) for (const listener of listeners) listener();
}

/** A Rich program's cache-key part: empty with the switch off. */
export function waterMoodProgramKey(): string {
  return waterMood.on ? `-mood${waterMood.version}${thriftKey(waterMood.thrift)}${waterMood.limbs ? '-limbs' : ''}${waterMood.hours ? '-hours' : ''}${waterMood.softGlint ? '-softGlint' : ''}${waterMood.air ? '-air' : ''}${riderLimbKey()}` : '';
}

/** The switch on a Rich program, after every other rewrite; off, the program is left as it is. */
export function withWaterMood(shader: MoodShader, part: 'tank' | 'far'): void {
  if (waterMood.on) waterMood.rewrite(shader, part);
}

const n = (value: number) => (Number.isInteger(value) ? value.toFixed(1) : String(value));
const list = (name: string, values: readonly number[]) => `const float ${name}[ ${values.length} ] = float[ ${values.length} ]( ${values.map(n).join(', ')} );`;

/** Slope the light in the wave is worked out for a second time at, so a pixel can bend it by its own ripple. */
export const MOOD_TILT = 0.2;
const wavePars = /* glsl */ `
uniform vec4 waterMoodLight;
uniform vec4 waterMoodRipple;
uniform vec3 waterMoodWater;
// The wave's profile: a wave is nearly the same along its crest, so its heights down the slope, on the side the eye's ray
// goes on to in the water, stand for the water around. Its direction, the height here and the heights at MOOD_PROFILE.
vec2 moodDip = vec2( 0.0, 1.0 );
float moodH0 = 0.0;
vec4 moodH = vec4( 0.0 );
// The sun's rays in the water.
vec3 moodSunIn() { vec2 across = waterSunDirection.xz / ${n(WATER_IOR)}; return vec3( across.x, sqrt( 1.0 - dot( across, across ) ), across.y ); }
`;
const waveVaryings = /* glsl */ `
varying vec4 vMoodH;
varying vec2 vMoodDip;
varying vec3 vMoodSun;
varying vec3 vMoodSky;
varying vec3 vMoodBack;
varying vec3 vMoodSunTilt;
varying vec3 vMoodBackTilt;
`;

const sharedPars = /* glsl */ `${wavePars}
uniform vec3 waterMoodWall;
uniform vec4 waterMoodGlint;
uniform vec3 waterMoodFlat;
uniform vec3 waterMoodSea;
uniform vec3 waterMoodLayers;
// The light on the water's body over the light on a level surface square to it, sun and sky; below 0, three's own.
vec3 moodSun = vec3( -1.0 );
vec3 moodSky = vec3( 1.0 );
// The foam's share of the drawn colour: it takes the plain light, only the water's takes the light in the wave.
vec3 moodFoam = vec3( 0.0 );
// Foam lies calmer than the water: what it takes off the ripples' slope, and the sun on it, square to its own surface.
vec2 moodStill = vec2( 0.0 );
float moodFoamSun = 0.0;
// The forward lobe of the water's particles over what they send back.
float moodLobe( float along ) {
  float lobe = ${((1 - GLOW_HG_G ** 2) / (4 * Math.PI)).toFixed(6)} / pow( ${(1 + GLOW_HG_G ** 2).toFixed(6)} - ${(2 * GLOW_HG_G).toFixed(6)} * along, 1.5 ) / 0.0029;
  return mix( 1.0, min( lobe, waterMoodLight.z ), waterMoodLight.y );
}
`;

const [P1, P2, P3, P4] = MOOD_PROFILE;
/** The height the profile reads, in the tank's vertex program; the edge band puts its own in its place (`EdgeBand.ts`). */
export const MOOD_READ = 'float moodRead( vec2 xz ) { return waterCarve( xz, waterHeightAt( xz ) ); }';
/** The light in the wave, worked out at the corners of the water's mesh: it is smooth over half a metre, the ripples are not. */
const cornerPars = /* glsl */ `
vec4 moodM = vec4( 0.0 );
${MOOD_READ}
void moodProfile( vec3 world, vec2 slope, vec2 way ) {
  // Up the slope or down it alike, and without a jump where the water is level: there the line turned a right angle.
  moodDip = normalize( slope * slope.y + vec2( 0.0, 0.03 ) );
  if ( dot( way, moodDip ) < 0.0 ) moodDip = -moodDip;
  moodH0 = world.y;
  moodH = vec4( moodRead( world.xz + ${n(P1)} * moodDip ), moodRead( world.xz + ${n(P2)} * moodDip ), moodRead( world.xz + ${n(P3)} * moodDip ), moodRead( world.xz + ${n(P4)} * moodDip ) );
  moodM = vec4( dot( slope, moodDip ), ( moodH.x - moodH0 ) / ${n(P1)}, ( moodH.y - moodH.x ) / ${n(P2 - P1)}, ( moodH.z - moodH.y ) / ${n(P3 - P2)} );
}
// The water's height and its slope down the profile, o metres along.
float moodHeight( float o ) {
  return o < ${n(P1)} ? mix( moodH0, moodH.x, o / ${n(P1)} ) : o < ${n(P2)} ? mix( moodH.x, moodH.y, ( o - ${n(P1)} ) / ${n(P2 - P1)} )
    : o < ${n(P3)} ? mix( moodH.y, moodH.z, ( o - ${n(P2)} ) / ${n(P3 - P2)} ) : mix( moodH.z, moodH.w, min( 1.0, ( o - ${n(P3)} ) / ${n(P4 - P3)} ) );
}
float moodSlopeAt( float o ) {
  return o < ${n(P1 / 2)} ? mix( moodM.x, moodM.y, o / ${n(P1 / 2)} ) : o < ${n((P1 + P2) / 2)} ? mix( moodM.y, moodM.z, ( o - ${n(P1 / 2)} ) / ${n(P2 / 2)} )
    : o < ${n((P2 + P3) / 2)} ? mix( moodM.z, moodM.w, ( o - ${n((P1 + P2) / 2)} ) / ${n((P3 - P1) / 2)} )
    : mix( moodM.w, ( moodH.w - moodH.z ) / ${n(P4 - P3)}, min( 1.0, ( o - ${n((P2 + P3) / 2)} ) / ${n((P4 - P2) / 2)} ) );
}
void moodThrough( vec3 ray, vec3 K, vec3 thin, out vec3 fromSun, out vec3 fromSky, out vec3 fromBack ) {
  ${list('steps', MOOD_STEPS)}
  float sunDown = 1.0 / moodSunIn().y;
  const float skyDown = 1.18;
  float along = max( dot( ray.xz, moodDip ), 0.0 );
  // How fast the sun's light falls off a surface that rises down the profile.
  float sunFlat = dot( waterSunDirection.xz, moodDip ) / max( waterSunDirection.y, 0.05 );
  float s = 0.0;
  float gap = 0.0;
  float litWas = clamp( 1.0 - moodM.x * sunFlat, 0.0, 3.0 );
  vec3 sunLeft = vec3( 1.0 );
  vec3 skyLeft = vec3( 1.0 );
  vec3 thinLeft = vec3( 1.0 );
  float sunWay = 0.0;
  float skyWay = 0.0;
  fromSun = vec3( 0.0 );
  fromSky = vec3( 0.0 );
  fromBack = vec3( 0.0 );
  // A face the sun lights from the front has that light already (fromSun): only what is over it came through the crest.
  float ownLit = max( 1.0, litWas );
  float openBack = 0.0;
  for ( int i = 0; i < ${MOOD_STEPS.length}; i ++ ) {
    float o = along * steps[ i ];
    float nextGap = moodHeight( o ) - moodH0 - ray.y * steps[ i ];
    float stepLong = steps[ i ] - s;
    bool leaves = nextGap <= 0.0;
    if ( leaves ) { stepLong *= clamp( gap / max( gap - nextGap, 1e-4 ), 0.0, 1.0 ); nextGap = 0.0; }
    float end = s + stepLong;
    // The sun on the surface over this stretch, a level surface's 1.
    float slopeHere = moodSlopeAt( o );
    float litHere = clamp( 1.0 - slopeHere * sunFlat, 0.0, 3.0 );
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
    fromBack += max( 0.0, lit - ownLit ) * stepLong * 0.5 * ( thinLeft + thinNext );
    thinLeft = thinNext;
    fromSky += stepLong * ( abs( b ) > 0.02 ? ( skyLeft - skyNext ) / ( K * b ) : 0.5 * ( skyLeft + skyNext ) );
    sunLeft = sunNext;
    skyLeft = skyNext;
    sunWay = nextSun;
    skyWay = nextSky;
    s = end;
    gap = nextGap;
    if ( leaves ) {
      openBack = smoothstep( 0.60, 0.74, ( ray.y - slopeHere * along ) * inversesqrt( 1.0 + slopeHere * slopeHere ) );
      break;
    }
  }
  // What lies past the last step, as level water; and the whole over what level water gives along the same ray.
  float down = max( -ray.y, 0.0 );
  float sunRate = down * sunDown + 1.0;
  float skyRate = down * skyDown + 1.0;
  fromSun = ( fromSun + ( 1.0 - openBack ) * sunLeft / ( K * sunRate ) ) * K * sunRate;
  fromBack += ( 1.0 - openBack ) * max( 0.0, litWas - ownLit ) * thinLeft / ( thin * sunRate );
  fromBack *= thin * sunRate;
  fromSky = ( fromSky + ( 1.0 - openBack ) * skyLeft / ( K * skyRate ) ) * K * skyRate;
}
// The eye's ray in the water, under a surface of this slope.
vec3 moodInto( vec2 slope, vec3 eye ) {
  vec3 up = normalize( vec3( -slope.x, 1.0, -slope.y ) );
  up = normalize( up + eye * max( 0.0, 0.05 - dot( up, eye ) ) );
  return refract( -eye, up, ${(1 / WATER_IOR).toFixed(6)} );
}
void moodCorner( vec3 ray, out vec3 fromSun, out vec3 fromSky, out vec3 fromBack ) {
  moodThrough( ray, waterMoodLight.x * waterMoodWater, waterMoodRipple.w * waterMoodWater, fromSun, fromSky, fromBack );
}
`;

/** After the corner's world point is set. */
const WORLD = 'vWaterWorld = ( modelMatrix * vec4( transformed, 1.0 ) ).xyz;';
/** Corners this far outside the picture, m, are left out: more than a triangle's side. Most of the sea's corners are. */
const CORNER_MARGIN = 6;
/** Whether a corner is in the picture or less than `margin` metres outside it (a number of the program's). */
export const moodSeenWithin = (margin: string = n(CORNER_MARGIN)) =>
  `moodSeen.w > -${margin} && abs( moodSeen.x ) < moodSeen.w + ${margin} * ( projectionMatrix[ 0 ][ 0 ] + 1.0 ) && abs( moodSeen.y ) < moodSeen.w + ${margin} * ( projectionMatrix[ 1 ][ 1 ] + 1.0 )`;
/** The light at a corner of the mesh (the pool's works it out after its lip: `poolLight.ts`). */
export const MOOD_CORNER = /* glsl */ `
vMoodH = vec4( vWaterWorld.y );
vMoodDip = vec2( 0.0, 1.0 );
vMoodSun = vMoodSky = vMoodBack = vMoodSunTilt = vMoodBackTilt = vec3( 1.0 );
vec4 moodSeen = projectionMatrix * viewMatrix * vec4( vWaterWorld, 1.0 );
if ( ${moodSeenWithin()} ) {
  vec3 moodV = normalize( cameraPosition - vWaterWorld );
  vec2 moodSlope = -objectNormal.xz / max( objectNormal.y, 0.05 );
  // The side is the ray's in the water, not the eye's: a slope bends the ray uphill.
  vec3 moodRay = moodInto( moodSlope, moodV );
  moodProfile( vWaterWorld, moodSlope, moodRay.xz );
  vMoodH = moodH;
  vMoodDip = moodDip;
  vec3 moodSpare;
  moodCorner( moodRay, vMoodSun, vMoodSky, vMoodBack );
  moodCorner( moodInto( moodSlope + ${n(MOOD_TILT)} * moodDip, moodV ), vMoodSunTilt, moodSpare, vMoodBackTilt );
  // Where the eye looks along the wave, a ripple bends the ray over to the other side. The light through the wave comes from
  // one of the two only: with the ray's own side alone it began at a straight line down the picture. So there both sides are
  // looked at and their mean is taken, for what came through the slope without the ripples' own share: it levels off so soon
  // that one ripple would show it whole and the next not at all.
  vec3 moodOver = moodInto( moodSlope - ${n(MOOD_TILT)} * moodDip, moodV );
  float moodPast = dot( moodOver.xz, moodDip );
  if ( moodPast < 0.0 ) {
    float moodOwn = dot( moodRay.xz, moodDip );
    moodOwn /= max( moodOwn - moodPast, 1e-4 );
    // 0 where the ray goes over and 1 where no ripple takes it over any more; the mean holds nearly all the way there.
    moodOwn *= moodOwn * moodOwn;
    moodOwn *= moodOwn;
    moodProfile( vWaterWorld, moodSlope, -moodDip );
    vec3 moodSunOver;
    vec3 moodBackOver;
    moodCorner( moodOver, moodSunOver, moodSpare, moodBackOver );
    vMoodSun = mix( 0.5 * ( vMoodSunTilt + moodSunOver ), vMoodSun, moodOwn );
    vMoodBack = mix( 0.5 * ( vMoodBackTilt + moodBackOver ), vMoodBack, moodOwn );
    vMoodBackTilt = mix( vMoodBack, vMoodBackTilt, moodOwn );
  }
  // The ripples' light for a lean one way, shoreward, whatever side the corner looks to: between two corners it then runs on.
  if ( vMoodDip.y < 0.0 ) {
    vMoodSunTilt = 2.0 * vMoodSun - vMoodSunTilt;
    vMoodBackTilt = 2.0 * vMoodBack - vMoodBackTilt;
  }
}`;

const tankLight = /* glsl */ `
    // ?waterMood=bold: the light in the wave (waterMood.ts).
    if ( faceDirection > 0.0 ) {
      moodDip = normalize( ( vMoodDip.y < 0.0 ? -vMoodDip : vMoodDip ) + vec2( 0.0, 1e-4 ) );
      moodH0 = vWaterWorld.y;
      moodH = vMoodH;
      vec3 moodN = normalize( vec3( -waterSurfaceSlope.x, 1.0, -waterSurfaceSlope.y ) );
      moodN = normalize( moodN + 0.8 * ( waterN - moodN ) );
      moodN = normalize( moodN + waterV * max( 0.0, 0.05 - dot( moodN, waterV ) ) );
      vec3 moodRay = refract( -waterV, moodN, ${(1 / WATER_IOR).toFixed(6)} );
      // The light from the mesh's corners, bent by this pixel's own ripple.
      float moodBend = clamp( dot( -moodN.xz / max( moodN.y, 0.2 ) - waterSurfaceSlope, moodDip ) / ${n(MOOD_TILT)}, -2.0, 2.0 );
      moodSun = max( vec3( 0.0 ), vMoodSun + moodBend * ( vMoodSunTilt - vMoodSun ) );
      vec3 moodBack = max( vec3( 0.0 ), vMoodBack + moodBend * ( vMoodBackTilt - vMoodBack ) );
      moodSky = vMoodSky;
      // The glow levels off where it is strongest, a crest against the sun, so no top turns white.
      float moodThrow = moodLobe( dot( moodSunIn(), moodRay ) );
      moodBack *= waterMoodLight.w * moodThrow;
      moodBack /= 1.0 + waterMoodRipple.z * moodBack.g;
      moodSun = ( moodSun * moodThrow + moodBack ) * waterSunDirection.y;
      // The mirror asks on the corner's own side. Between corners that look to two sides it fades through nothing: turned
      // over in the middle of such a triangle, it left dark slivers as large as the mesh.
      moodDip = vMoodDip;
    }`;

const farLight = /* glsl */ `
    if ( faceDirection > 0.0 ) {
      vec3 moodRay = refract( -waterV, normalize( waterN + vec3( 0.0, 1.0, 0.0 ) ), ${(1 / WATER_IOR).toFixed(6)} );
      moodSun = vec3( waterSunDirection.y * moodLobe( dot( moodSunIn(), moodRay ) ) );
    }`;

const RIPPLE_SIZE = 256;
let ripples: DataTexture | undefined, baked: DataTexture | undefined;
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
  ripples.generateMipmaps = true; ripples.needsUpdate = true;
  sharpen(ripples);
  return ripples;
}

/** The three layers added up (`?lightThrift=baked`). */
function bakedMap(): DataTexture {
  if (baked) return baked;
  baked = bakedRipples(moodRippleMap().image.data as Uint16Array, RIPPLE_SIZE);
  sharpen(baked);
  return baked;
}

/** How finely the map is read along a flat view: eight times, or as the level's thrift has it. */
function sharpen(map: DataTexture): void {
  const times = waterMood.thrift.includes('filter') ? THRIFT_ANISOTROPY : MOOD_ANISOTROPY;
  if (map.anisotropy === times) return;
  map.anisotropy = times;
  map.needsUpdate = true;
}

/** The ripples: three layers of the ripple map (tile m, turn, own speed m/s; their weights `waterMoodLayers`), each carried by the current in two phases as today's are. */
const RIPPLE_LAYERS = [[5.3, 90, 0.55], [1.9, 68, 0.4], [0.66, 109, 0.25]] as const;
/** Far off the finest layer is under a pixel; a longer one takes its place and breaks the sun's road (its weight, and m from the eye it comes in over). */
const LONG_LAYER = [23, 86, 1.6] as const, LONG_WEIGHT = 0.9, LONG_FROM = 32, LONG_WHOLE = 60;
/** The wind chop is six endless straight waves, two of them with crests that run out to sea: far off they are rays that meet at the horizon. It goes into the glints' spread over these metres. */
const CHOP_FROM = 20, CHOP_GONE = 40;
const ripplePars = /* glsl */ `
vec2 moodRippleSlope( vec2 p, vec2 flow, vec2 surfaceSlope ) {
  const vec2 layers[ 4 ] = vec2[ 4 ]( ${[...RIPPLE_LAYERS, LONG_LAYER].map(([tile, , speed]) => `vec2( ${n(tile)}, ${n(speed)} )`).join(', ')} );
  const vec2 turns[ 4 ] = vec2[ 4 ]( ${[...RIPPLE_LAYERS, LONG_LAYER].map(([, turn]) => `vec2( ${Math.cos((turn * Math.PI) / 180).toFixed(6)}, ${Math.sin((turn * Math.PI) / 180).toFixed(6)} )`).join(', ')} );
  float a = fract( waterTime / RIPPLE_PERIOD );
  float b = fract( a + 0.5 );
  float w = 1.0 - abs( 2.0 * a - 1.0 );
  vec2 px = dFdx( p ), py = dFdy( p );
  float keep = mix( 1.0, inversesqrt( w * w + ( 1.0 - w ) * ( 1.0 - w ) ), 0.8 );
  vec2 slope = vec2( 0.0 );
  vec2 spread = vec2( 0.0 );
  float moodFar = distance( vWaterWorld, cameraPosition );
  // Past ${n(LONG_FROM)} m the finest layer is under a pixel: its spread alone, and the longer layer in its place.
  bool fine = moodFar < ${n(LONG_FROM)};
  if ( ! fine ) spread += vec2( 0.01 * waterMoodLayers.z * waterMoodLayers.z );
  for ( int k = 0; k < 3; k ++ ) {
    int layer = k == 2 && ! fine ? 3 : k;
    vec2 t = turns[ layer ];
    float weight = layer == 3 ? ${n(LONG_WEIGHT)} * smoothstep( ${n(LONG_FROM)}, ${n(LONG_WHOLE)}, moodFar ) : waterMoodLayers[ k ];
    vec2 pa = p - flow * a * RIPPLE_PERIOD;
    vec2 pb = p - flow * b * RIPPLE_PERIOD;
    vec2 own = vec2( layers[ layer ].y * waterTime, 0.0 );
    float tile = 1.0 / layers[ layer ].x;
    vec2 gx = tile * vec2( dot( t, px ), t.x * px.y - t.y * px.x ), gy = tile * vec2( dot( t, py ), t.x * py.y - t.y * py.x );
    vec4 x = textureGrad( waterRippleMap, tile * ( vec2( dot( t, pa ), t.x * pa.y - t.y * pa.x ) - own ), gx, gy );
    vec4 y = textureGrad( waterRippleMap, tile * ( vec2( dot( t, pb ), t.x * pb.y - t.y * pb.x ) - own + vec2( 6.94, 6.36 ) ), gx, gy );
    vec2 g = weight * keep * ( w * x.xy + ( 1.0 - w ) * y.xy );
    slope += vec2( t.x * g.x - t.y * g.y, t.y * g.x + t.x * g.y );
    vec2 v = weight * weight * ( w * waterRippleLayerCov( x ).xy + ( 1.0 - w ) * waterRippleLayerCov( y ).xy );
    spread += vec2( t.x * t.x * v.x + t.y * t.y * v.y, t.y * t.y * v.x + t.x * t.x * v.y );
  }
  float steep = length( surfaceSlope );
  float gain = mix( waterMoodRipple.y, waterMoodRipple.x, smoothstep( 0.08, 0.3, steep ) );
  // In the face's own frame, as \`?faceLight=midday\` has it: a ripple tilts a steep face as much as level water.
  vec2 d = steep > 1e-4 ? surfaceSlope / steep : vec2( 0.0, 1.0 );
  vec2 e = vec2( -d.y, d.x );
  float along = 1.0 + steep * steep;
  slope = gain * ( d * dot( slope, d ) * along + e * dot( slope, e ) * sqrt( along ) );
  // The water keeps its ripples in the holes of the foam. Calmed with it, each hole was a flat mirror of the sun.
  moodStill = 0.8 * smoothstep( 0.2, 0.7, vWaterFoam ) * slope;
  float base = GLITTER_FLOOR + waterGlitterUnresolved.x;
  float cd = gain * gain * dot( d * d, spread ) * along * along + base * ( along * along - 1.0 );
  float ce = gain * gain * dot( e * e, spread ) * along + base * ( along - 1.0 );
  waterRippleCov = vec3( d.x * d.x * cd + e.x * e.x * ce, d.y * d.y * cd + e.y * e.y * ce, 0.0 );
  waterRippleVariance = cd + ce;
  return slope;
}
`;

const mirrorPars = /* glsl */ `
// How much of the mirror is the wave itself: the reflected ray against the profile. Far off the ripples spread the ray
// over sky and wave alike, so the next wave's foot keeps no hard dark line.
float moodHidden( vec3 ray, float eyeDistance ) {
  float along = dot( ray.xz, moodDip );
  vec3 far = vec3( ${n(P2)}, ${n(P3)}, ${n(P4)} ) / max( along, 0.05 );
  vec3 over = ( moodH.yzw - moodH0 ) / far - ray.y;
  // Water met at a flat angle mirrors the sky in its turn (Schlick): only a steep wall shows its own dark colour. A yes or
  // no here gave the dark foot of a wave one tooth for each of the three heights, and a low swell a dark patch. The heights'
  // chord is about half as steep as the wave where the ray meets it, so the angle counts twice.
  vec3 sky = 1.0 - clamp( 2.0 * over, 0.0, 1.0 );
  vec3 hidden = 1.0 - sky * sky * sky * sky * sky;
  // Only water that rises ahead is a wall. Down the wave's back the ray meets the open sea, which mirrors the sky again:
  // without this a dark line ran along the crest.
  hidden *= smoothstep( vec3( 0.0 ), vec3( 0.05 ), ( moodH.yzw - moodH0 ) / far );
  return max( hidden.x, max( hidden.y, hidden.z ) ) * smoothstep( 0.05, 0.2, along ) * ( 1.0 - smoothstep( 20.0, 70.0, eyeDistance ) );
}
`;

/** The corners' share of the light, for the map that does without them (`moodMap.ts`): the line before them, the first line of what a corner works out, its words, what it hands on, and the point's first line that reads it. */
export const CORNERS = {
  world: WORLD,
  start: 'vMoodH = vec4( vWaterWorld.y );',
  light: MOOD_CORNER,
  varyings: waveVaryings,
  dip: 'moodDip = normalize( ( vMoodDip.y < 0.0 ? -vMoodDip : vMoodDip ) + vec2( 0.0, 1e-4 ) );',
} as const;

/** A sea's vertex program with nothing left of the light in it. */
export function withoutCorners(vertex: string): string {
  const cut = (text: string, from: string, end: string): string => {
    const start = text.indexOf(from), stop = text.indexOf(end, start);
    if (start < 0 || stop < 0) throw new Error(`waterMood: no corners to take out at ${from}`);
    return text.slice(0, start) + text.slice(stop + end.length);
  };
  const words = cut(vertex, waveVaryings, cornerPars.slice(cornerPars.indexOf('void moodCorner(')));
  return cut(words, CORNERS.start, MOOD_CORNER.slice(MOOD_CORNER.lastIndexOf('  if ( vMoodDip.y < 0.0 ) {')));
}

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
const REACH = 'exp( -waterDiffuseAttenuation * path )';
const SPECULAR = 'reflectedLight.directSpecular += directLight.color * F * lobe * material.multiScatteringCompensation;';
const SEA_SHARE = 'radiance *= mix( waterReflection, waterSkyGain, waterSkyDfg.y );';
const SKY_SHARE = '#if defined( RE_IndirectSpecular ) && defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_CUBE_UV )\n  if ( faceDirection > 0.0 ) {';
const SKY_MIRROR = 'material.dfg = waterSkyDfg;';
/** The sky's mirror with the foam over it, as the mood writes it. */
export const MOOD_MIRROR = 'material.dfg = ( 1.0 - waterGlitterCover ) * waterSkyDfg;';
const SKY_READ = 'return textureCubeUV( envMap, envMapRotation * normalize( ray ), blur ).rgb * envMapIntensity;';

const BED_FADED = 'float waterBedFaded( float depth ) {', BED_SEEN = 'waterBedFaded( vWaterDepth ) < 1.0', BED_DETAIL = 'if ( vWaterDepth > 0.0 && vWaterDepth < ';
const BED_LIGHT = /(waterBody = waterBodyReflectanceLit\( vWaterDepth, waterViewCos, max\( 0\.0, dot\( waterN, waterSunDirection \) \), )(caustic[^;]+) \);/;
/** `?faceLight=midday` keeps the face's long streaks as a blur of the glints only: under the mood's own ripples nothing is seen of it. */
const STREAKS = '  waterSlope += faceStreakSlope( vWaterWorld, vWaterFlow, waterSurfaceSlope, vWaterFoam, waterSlope, faceDirection );\n';
const CHOP_STATS = 'waterChopStats( vWaterWorld.xz, waterTime, dFdx( vWaterWorld.xz ), dFdy( vWaterWorld.xz ), waterChopMean, waterChopSpread );';
const CHOP_SPREAD = 'glitterCov += waterChop * waterChop * ( 1.0 - exp( -glitterDistance / 40.0 ) )';
const COVER = 'waterGlitterCover = waterCover;', THIN_COVER = 'waterGlitterCover = waterThinSurface;';
const POOL_FOAM = 'vec2 poolDrift = ';
const ROLLER = 'waterRollerAt( vWaterWorld.xz, waterTime );', ROLLER_FRONT = 'float toe = xi - waterRollerToe( xz.x, time, roughness ) / len;';

/** The rewrite of a Rich water program: the tank's (and the edge band's, built from it) or the far ocean's. */
export function moodRewrite(shader: MoodShader, part: 'tank' | 'far'): void {
  let f = shader.fragmentShader;
  // It builds on the sun's glitter and, on the tank, on `?faceLight=midday`: without them the program stays as it is.
  if (!f.includes('float lobe = waterGlitterSun;') || (part === 'tank' && !f.includes(TANK_RIPPLES))) return;
  Object.assign(shader.uniforms, waterMoodUniforms);
  f = once(f, '#include <lights_physical_pars_fragment>', `${sharedPars}${part === 'tank' ? waveVaryings : ''}\n#include <lights_physical_pars_fragment>`);
  f = once(f, 'void main() {', `${ripplePars}\nvoid main() {`);
  f = once(f, part === 'tank' ? TANK_RIPPLES : 'waterRippleSlopeAt( vWaterWorld.xz, vec2( 0.0 ) );',
    part === 'tank' ? 'waterSlope += moodRippleSlope( vWaterWorld.xz, vWaterFlow, waterSurfaceSlope );' : 'moodRippleSlope( vWaterWorld.xz, vec2( 0.0 ), vec2( 0.0 ) );');
  f = without(f, '    // ?waterGlow=on (round G2)');
  // The chop by the distance, and not worked out where it is not drawn.
  f = once(f, CHOP_STATS, `vec2 moodAcross = dFdx( vWaterWorld.xz );
  vec2 moodOutward = dFdy( vWaterWorld.xz );
  float moodNear = 1.0 - smoothstep( ${n(CHOP_FROM)}, ${n(CHOP_GONE)}, length( vWaterWorld - cameraPosition ) );
  waterChopMean = vec2( 0.0 );
  waterChopSpread = vec3( 0.0 );
  if ( moodNear > 0.0 ) waterChopStats( vWaterWorld.xz, waterTime, moodAcross, moodOutward, waterChopMean, waterChopSpread );`);
  f = once(f, 'waterChop * chopFade * waterChopMean', 'waterChop * chopFade * moodNear * waterChopMean');
  if (f.includes(CHOP_SPREAD)) f = once(f, CHOP_SPREAD, `glitterCov += waterChop * waterChop * ( 1.0 - exp( -glitterDistance / 40.0 ) * ( 1.0 - smoothstep( ${n(CHOP_FROM)}, ${n(CHOP_GONE)}, glitterDistance ) ) )`);
  // A ripple turned away from the eye would show no water at all, dark dashes along a crest: lean it back to the eye.
  f = once(f, 'float waterViewCos = dot( waterN, waterV );', 'if ( faceDirection > 0.0 ) waterN = normalize( waterN + waterV * max( 0.0, 0.05 - dot( waterN, waterV ) ) );\n  float waterViewCos = dot( waterN, waterV );');
  // After the body's colour, before the foam over it.
  const body = /waterBody = waterBodyReflectance(?:Lit)?\([^;]*\);/;
  if (!body.test(f)) throw new Error('waterMood: no body colour');
  f = once(f, 'vec3 waterBody = waterDeepReflectance;', 'vec3 waterBody = waterDeepReflectance;\n  if ( faceDirection > 0.0 ) moodSun = vec3( waterSunDirection.y );');
  // `?bedFade` leaves nothing of the bed's pattern past its second depth: there the caustics and the bed's detail, nine
  // look-ups and some ninety hashes, are not worked out. The same picture.
  if (part === 'tank' && f.includes(BED_FADED) && f.includes(BED_DETAIL)) {
    f = once(f, BED_DETAIL, `if ( ${BED_SEEN} && ${BED_DETAIL.slice(5)}`);
    f = f.replace(BED_LIGHT, (_line, start: string, light: string) => `vec3 moodBed = vec3( 1.0 );\n    if ( ${BED_SEEN} ) moodBed = vec3( ${light} );\n    ${start}moodBed );`);
  }
  f = f.replace(body, (line) => `${line}${part === 'tank' ? tankLight : farLight}`);
  // The sun and the sky on the body: the sums above, on the foam three's own.
  f = once(f, 'float lobe = waterGlitterSun;', 'float lobe = waterMoodGlint.x * waterGlitterSun * waterGlitterSun / ( waterGlitterSun + waterMoodGlint.y );');
  // A sheet of unresolved glints stays under the wave's own colour; single glints, wider than a pixel, may shine.
  // On a wave's top, seen at a flat angle, the glints stand so close that they are one white sheet: they dim there, on
  // the near waves. The top: the water is lower again at the profile's end. The open sea keeps its road of light.
  f = once(f, SPECULAR, `${part === 'tank' ? `float moodSeen = dot( normalize( vec3( -waterSurfaceSlope.x, 1.0, -waterSurfaceSlope.y ) ), normalize( cameraPosition - vWaterWorld ) );
  float moodTop = smoothstep( -0.4, 0.4, moodH0 - moodH.w ) * ( 1.0 - smoothstep( waterMoodFlat.y, waterMoodFlat.z, moodSeen ) )
    * ( 1.0 - smoothstep( 40.0, 70.0, distance( vWaterWorld, cameraPosition ) ) );` : 'float moodTop = 0.0;'}
  // Foam lies over the mirror: the glints and the sky below fade with it, and the light they took goes to its white.
  F *= 1.0 - waterGlitterCover;
  vec3 moodGlints = mix( 1.0, waterMoodFlat.x, moodTop ) * directLight.color * F * lobe * material.multiScatteringCompensation;
  float moodSheet = clamp( waterRippleVariance / max( dot( waterMoodLayers, waterMoodLayers ) * waterMoodRipple.x * waterMoodRipple.x * 0.02, 1e-5 ), 0.0, 1.0 );
  float moodMost = mix( waterMoodGlint.w, waterMoodGlint.z, sqrt( moodSheet ) );
  reflectedLight.directSpecular += moodGlints * ( moodSun.x < 0.0 ? 1.0 : 1.0 / ( 1.0 + dot( moodGlints, vec3( 0.2126, 0.7152, 0.0722 ) ) / moodMost ) );`);
  f = once(f, DIRECT, `vec3 moodDirect = moodSun.x < 0.0 ? vec3( dotNL ) : mix( moodSun, vec3( moodFoamSun ), clamp( moodFoam / max( material.diffuseContribution, vec3( 1e-4 ) ), 0.0, 1.0 ) );\n  reflectedLight.directDiffuse += moodDirect * directLight.color * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - F );`);
  f = once(f, SKY_SHARE, `#if defined( USE_ENVMAP ) && defined( STANDARD )\n  iblIrradiance *= mix( moodSky, vec3( 1.0 ), waterGlitterCover );\n#endif\n${SKY_SHARE}`);
  f = once(f, SEA_SHARE, 'radiance *= mix( vec3( waterReflection ), waterMoodSea, waterSkyDfg.y );');
  f = once(f, SKY_MIRROR, MOOD_MIRROR);
  // The bed's light by the depth over it: the shallows by the beach keep their sand's turquoise.
  f = f.replaceAll(REACH, 'exp( -mix( waterMoodShore.x, waterMoodShore.y, smoothstep( waterMoodShore.z, waterMoodShore.w, depth ) ) * waterDiffuseAttenuation * path )')
    .replace('uniform vec3 waterDiffuseAttenuation;', 'uniform vec3 waterDiffuseAttenuation;\nuniform vec4 waterMoodShore;');
  // The foam's colour as the program mixes it, with `?thinFoam=on` or without.
  const cover = f.includes(THIN_COVER) ? THIN_COVER : COVER;
  f = once(f, cover, `${cover}\n  moodFoam = ${cover === COVER ? 'waterCover * waterFoamColor' : 'waterThinSurface * waterThinOpaque'};
  moodFoamSun = max( 0.0, dot( normalize( waterN + waterN.y * vec3( moodStill.x, 0.0, moodStill.y ) ), waterSunDirection ) );`);
  if (part === 'tank') {
    if (f.includes(STREAKS)) f = once(f, STREAKS, '');
    // A young roller half a metre long has its ragged front thrown as far as a grown one's, up to a metre or more, and
    // where that throw turns back within a metre it leaves a straight edge. Here the throw is held to the roller's own
    // length, and while the roller is weak it comes in softly.
    if (f.includes(ROLLER) && f.includes(ROLLER_FRONT)) {
      f = once(f, ROLLER, `${ROLLER}\nwaterRollerCover *= smoothstep( 0.05, 0.6, waterRollerCover );`);
      f = once(f, ROLLER_FRONT, `float moodHeld = mix( 0.05, 0.6, smoothstep( 1.0, 5.0, len ) );
      float toe = xi - clamp( waterRollerToe( xz.x, time, roughness ) / len, -moodHeld, moodHeld );`);
    }
    // Where there is little foam the pattern draws single cell walls, pale lines with corners on this dark water: they fade.
    // The Peeling tube's foam has a pattern of its own (`poolPatch.ts`).
    if (!f.includes(POOL_FOAM)) f = once(f, 'vec2 waterChurn = waterChurnAt(', 'waterLace *= smoothstep( 0.15, 0.7, vWaterFoam );\n  vec2 waterChurn = waterChurnAt(');
    // The Canyon's steep face (`?canyonFace=steep`): no black shadow on it, and what is seen through it in its own light.
    if (waterMood.limbs || f.includes('varying float vSteepWeight;')) f = withSteepLimbs(f, waterMood.limbs);
    f = once(f, 'vec2 waterSkyDfg = vec2( 0.0 );', `vec2 waterSkyDfg = vec2( 0.0 );\n${mirrorPars}`);
    f = once(f, SKY_READ, `vec3 moodMirror = textureCubeUV( envMap, envMapRotation * normalize( ray ), blur ).rgb * envMapIntensity;
  vec3 moodUp = normalize( vec3( -waterSurfaceSlope.x, 1.0, -waterSurfaceSlope.y ) );
  // Where the wave turns away from the eye there is no mirror ray of the large surface: lean it back to the eye.
  moodUp = normalize( moodUp + V * max( 0.0, 0.06 - dot( moodUp, V ) ) );
  vec3 moodAway = reflect( -V, moodUp );
  if ( face > 0.0 ) moodMirror = mix( moodMirror, waterMoodWall * waterDeepReflectance * waterBodyGain * waterSunRadiance, moodHidden( moodAway, distance( vWaterWorld, cameraPosition ) ) );
  return moodMirror;`);
  }
  shader.fragmentShader = withMoodValues(f);
  let v = shader.vertexShader;
  if (part === 'tank') {
    const sun = /uniform vec3 waterSunDirection;/.test(v) ? '' : 'uniform vec3 waterSunDirection;';
    v = once(v, 'void main() {', `${sun}${wavePars}${waveVaryings}${cornerPars}\nvoid main() {`);
    v = once(v, WORLD, `${WORLD}${MOOD_CORNER}`);
  }
  shader.vertexShader = withMoodValues(v);
  if (waterMood.thrift.length) thriftRewrite(shader, waterMood.thrift);
}

/** The mood's own values in a program's text: its uniforms by their own names. */
function withMoodValues(text: string): string {
  return Object.entries(RENAMED).reduce((out, [name, own]) => out.replace(new RegExp(`\\b${name}\\b`, 'g'), own), text);
}
