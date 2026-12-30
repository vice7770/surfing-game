import type { Vector3 } from 'three';
import { devParam } from '../../devTools';
import type { TimeOfDay } from '../PhotoSky';
import { horizonHazeUniforms, waterHazeColorPars, waterHazeUniformPars } from './horizonHaze';

/**
 * `?air=sun` (off by default): the haze over the sea with the sun in it, at dawn and sunset in the big-wave light (`moodHours.ts`). Today's haze takes the same share of every colour whichever
 * way one looks, and so little of the sea one sees from a board that a warm sky stood straight on a cold sea. Under the switch that haze stays as it is, so the
 * water near the eye looks as it did, and a low salt haze, which breaking waves make, lies over the sea farther out:
 *
 * - **Blue goes first.** Haze takes a colour by the power of its wavelength (Ångström's law, 1929: its strength goes as λ to the −α, α near 0.3 for coarse
 *   sea salt, 1 to 1.5 for fine haze), and each colour is lost by Beer and Lambert's law.
 * - **It stands thicker toward the sun.** Haze throws light forward (Henyey and Greenstein's phase function, 1941). The photo of the sky holds that glow only
 *   as far as its white reaches, so against the sun the photo's colour is met on a shorter way: the depth of the low haze is multiplied by 1 + `glow` times the lobe.
 * - **It lies low** (`height`): it thins out upward, by e over `height` metres. From a board one looks along it, from a dune or a high camera down through it,
 *   so the far lines of swell can still be read from there.
 * - **It begins behind the waves one reads** (`clear`, by eye): over d metres its depth is β d · d⁴ / (d⁴ + clear⁴), so the wave one rides and the next to come keep their dark fronts and the sea
 *   behind it sinks away.
 * - **The far end is the photo's own colour there** (the ring `horizonHaze.ts` reads from it), so sea and sky meet as they did: nothing is added that the photo lacks.
 *
 * Read by everything that already takes the haze, through the same two functions: the water near and far (`richHorizon.ts`) and the land, foam, spray, lip and
 * surfer (`hazeLand.ts`). No texture is read. Drawn only.
 */
export interface Air {
  /** The low haze's strength at 550 nm, at the water, once it stands in full, 1/m; and the metres before the eye it takes to get there. */
  strength: number; clear: number;
  /** The height it thins to 1/e of itself over, m. */
  height: number;
  /** Ångström's exponent: how much sooner blue goes than red. */
  exponent: number;
  /** How much thicker it stands straight toward the sun, and how narrow that lobe is (Henyey and Greenstein's g). */
  glow: number; g: number;
}

/** The low haze of dawn and of sunset. Midday stays the clear day it is, its programs to the letter: a sixth of this could not be told from today's picture. */
export const AIR_HOURS: Record<Exclude<TimeOfDay, 'midday'>, Air> = {
  dawn: { strength: 3.912 / 600, clear: 230, height: 10, exponent: 1.3, glow: 1.5, g: 0.5 },
  sunset: { strength: 3.912 / 600, clear: 230, height: 10, exponent: 1.3, glow: 1.5, g: 0.5 },
};

/** The wavelengths the three colours stand for, nm (as sky models take them), and the one `strength` is given at. */
export const AIR_WAVELENGTHS = [680, 550, 440] as const;
const REFERENCE = 550;

/** How much sooner each colour is lost than green. */
export function airLoss(exponent: number): [number, number, number] {
  return AIR_WAVELENGTHS.map((nm) => (nm / REFERENCE) ** -exponent) as [number, number, number];
}

/** The lobe toward the sun, 1 straight at it: Henyey and Greenstein's over its own peak. */
export function airLobe(cosine: number, g: number): number {
  const x = (1 - g) ** 2 / (1 + g * g - 2 * g * cosine);
  return x * Math.sqrt(x);
}

/** The mean strength of the low haze along a straight way from `eye` to `point` (heights over the still water, m), of its strength at the water. */
export function airLow(eye: number, point: number, height: number): number {
  const drop = (eye - point) / height, x = Math.abs(drop) < 0.01 ? 0.01 : drop;
  return (Math.exp(-point / height) * (1 - Math.exp(-x))) / x;
}

/** The air's depth over `distance` m, `cosine` toward the sun, from `eye` to `point` m over the water, with `haze` the haze it lies in, 1/m. CPU twin of the shader's `airDepth`. */
export function airDepth(distance: number, cosine: number, air: Air, haze = 0, eye = 0, point = 0): number {
  const d = Math.max(0, distance), layer = air.strength * airLow(eye, point, air.height) * (1 + air.glow * airLobe(cosine, air.g));
  return d * (haze + (layer * d ** 4) / (d ** 4 + air.clear ** 4));
}

/** The share of the horizon's colour, for red, green and blue, behind air of `depth`. */
export function airShare(depth: number, exponent: number): [number, number, number] {
  return airLoss(exponent).map((loss) => 1 - Math.exp(-loss * depth)) as [number, number, number];
}

/**
 * How far under the horizon the photo of the sky keeps the horizon's colour with the switch on, degrees (`moodSky.ts`). The drawn sea ends 1.5 km out, so from a
 * camera of 20 m it stops 0.8 degrees under the horizon, and the photo's dark sea stood there as a line between the sky and the bright far water.
 */
export const AIR_DIP = 2;
/** And how far over the horizon it goes over into the ring's colours, degrees: the ring knows 32 directions, so beside the sun and at a cloud's foot a faint line stood where the photo began. The low sun of dawn ends a degree over the horizon and stays whole. */
export const AIR_RIM = 1.2;

export function airSunSwitch(search?: string): boolean {
  return devParam('air', search)?.trim().toLowerCase() === 'sun';
}

/** The switch as a sea's config spreads it: only where the sea is drawn in the big-wave light with its hours. */
export function airSunConfig(sea: { moodHours?: 'on' }, search?: string): { air?: 'sun' } {
  return sea.moodHours === 'on' && airSunSwitch(search) ? { air: 'sun' } : {};
}

/** The hour's low haze, and where its sun lights from, for the shared uniforms. */
export function applyAirSun(hour: TimeOfDay, sun: Vector3): void {
  if (hour === 'midday') return;
  const { waterAirSun, waterAir, waterAirLow, waterAirLoss } = horizonHazeUniforms, { strength, clear, height, exponent, glow, g } = AIR_HOURS[hour];
  waterAirSun.value.set(sun.x, sun.y, sun.z, glow);
  waterAir.value.set(clear ** 4, (1 - g) ** 2, 1 + g * g, 2 * g);
  waterAirLow.value.set(strength, 1 / height);
  waterAirLoss.value.set(...airLoss(exponent));
}

/** GLSL: the air's depth from the eye to a point `toward` m away (world axes); `airDepth`'s twin. */
const depthPars = /* glsl */ `uniform vec4 waterAirSun;
uniform vec4 waterAir;
uniform vec2 waterAirLow;
float airDepth( vec3 toward ) {
  float square = dot( toward, toward ), way = sqrt( square );
  float lobe = waterAir.y / ( waterAir.z - waterAir.w * dot( toward, waterAirSun.xyz ) / max( way, 1e-3 ) );
  float drop = -toward.y * waterAirLow.y, x = abs( drop ) < 0.01 ? 0.01 : drop;
  float layer = waterAirLow.x * exp( -( cameraPosition.y + toward.y ) * waterAirLow.y ) * ( 1.0 - exp( -x ) ) / x * ( 1.0 + waterAirSun.w * lobe * sqrt( lobe ) );
  return way * ( waterHazeExtinction + layer * square * square / ( square * square + waterAir.x ) );
}
`;

/** GLSL: the share of the horizon's colour behind air of that depth, for each colour (fragment). */
export const airSharePars = /* glsl */ `uniform vec3 waterAirLoss;
vec3 airShare( float depth ) {
  return 1.0 - exp( -waterAirLoss * depth );
}
`;

/**
 * Vertex GLSL in the place of `waterHazeVertexPars`: rgb the horizon's colour that way, a the air's depth. The far ocean's rim goes the rest of
 * the way (`horizon`). Read inside the triangle (`centroid`): on the rows where the far crests end, a point beside its triangle read a depth under zero, a dark dash in the bright air. */
export const airVertexPars = /* glsl */ `
${waterHazeUniformPars}centroid varying vec4 vWaterHaze;
${waterHazeColorPars}${depthPars}vec4 waterHazeAt( vec3 world, float horizon ) {
  if ( waterHazeExtinction <= 0.0 ) return vec4( 0.0 );
  vec3 toward = world - cameraPosition;
  return vec4( waterHazeColor( toward.xz + vec2( 1e-4, 0.0 ) ), airDepth( toward ) - log( 1.0 - clamp( horizon, 0.0, 0.9995 ) ) );
}
`;

/** Fragment GLSL pars in the place of `waterHazeFragmentPars`. */
export const airFragmentPars = `centroid varying vec4 vWaterHaze;\n${airSharePars}`;

/** Fragment GLSL in the place of `WATER_HAZE_OUTPUT`. */
export const AIR_OUTPUT = /* glsl */ `#include <tonemapping_fragment>
gl_FragColor.rgb = mix( gl_FragColor.rgb, vWaterHaze.rgb, airShare( vWaterHaze.a ) );`;

/** GLSL in the place of `hazeLandPars`: the same toward a point `toward` m from the eye. */
export const airLandPars = /* glsl */ `${waterHazeUniformPars}${waterHazeColorPars}${depthPars}vec4 hazeLandToward( vec3 toward ) {
  if ( waterHazeExtinction <= 0.0 ) return vec4( 0.0 );
  return vec4( waterHazeColor( toward.xz + vec2( 1e-4, 0.0 ) ), airDepth( toward ) );
}
`;
