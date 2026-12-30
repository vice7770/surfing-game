import {
  EquirectangularReflectionMapping, FloatType, HalfFloatType, LinearFilter, LinearMipmapLinearFilter, PMREMGenerator, RGBAFormat, RepeatWrapping,
  SRGBColorSpace, ShaderMaterial, TextureLoader, UnsignedByteType, Vector3, WebGLRenderTarget, type Texture, type WebGLRenderer,
} from 'three';
import { FullScreenQuad } from 'three/examples/jsm/postprocessing/Pass.js';
import { HDRLoader } from 'three/examples/jsm/loaders/HDRLoader.js';
import { hears } from './filesHere';
import type { LoadedSky, PhotoSkyLoads, SkyEntry, TimeOfDay } from './PhotoSky';
import { HAZE_RING_SIZE } from './water/horizonHaze';
import { AIR_DIP, AIR_RIM } from './water/airSun';
import { MOOD_HOURS } from './water/moodHours';
import { WATER_MOOD } from './water/waterMood';

/**
 * The sky of `?waterMood=bold`: the game's own midday photograph with its sun brought down, once, when the sky loads.
 * The photo's heights are drawn together toward the horizon, so its sun stands `elevation` degrees up instead of 48 and
 * its clouds stay photographed clouds; then the air of a lower sun is laid over it: a warm light around the sun, a paler
 * and less purple blue, and haze on the horizon. The same sum makes the background, the light on the scene (the HDR)
 * and the sky the water mirrors, so the three agree. Below the horizon the light is the sea's, not the photo's mirrored
 * clouds, which lit every face that leans toward the beach. It costs two draws at the load and nothing a frame.
 */
export const MOOD_SKY = {
  elevation: WATER_MOOD.sunElevation as number,
  /** The sun's irradiance across its rays, in the HDR's units (the photo's 4.2, 4.2, 3.9 at 48 degrees), through more air. */
  sun: [4.6, 3.95, 2.95] as [number, number, number],
  /** The photo's blue, less purple. */
  tint: [0.98, 1.1, 0.96] as [number, number, number],
  /** Air added everywhere, and more on the horizon (its colour, its height in degrees). */
  air: [0.03, 0.055, 0.07] as [number, number, number],
  haze: [0.3, 0.33, 0.34] as [number, number, number],
  hazeHeight: 5,
  /** The warm light about the sun: a core, a halo and a wide veil (strength, degrees). */
  warm: [1, 0.86, 0.64] as [number, number, number],
  core: [1.3, 3.2] as [number, number],
  halo: [0.42, 13] as [number, number],
  veil: [0.1, 42] as [number, number],
  /** The HDR's light over the photo's for one sky. */
  hdrGain: 1.7,
  /** What the sea sends up, for the light from below. */
  below: [0.012, 0.045, 0.065] as [number, number, number],
};

const RAD = Math.PI / 180;

/** The power of the elevations' map, 90 (1 - (1 - e / 90)^p): the drawn `elevation` shows the photo's sun. */
export function moodSkyPower(photoSun: number, elevation: number): number {
  return Math.log(1 - photoSun / 90) / Math.log(1 - elevation / 90);
}

const vertexShader = 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4( position.xy, 0.0, 1.0 ); }';
const fragmentShader = /* glsl */ `
uniform sampler2D photo;
uniform float power, sunAzimuth, sunElevation, hdr, hazeHeight;
uniform vec3 tint, air, haze, warm, below;
uniform vec2 core, halo, veil;
varying vec2 vUv;
const float PI2 = 1.5707963;
void main() {
  float azimuth = ( vUv.x - 0.5 ) * 4.0 * PI2;
  float elevation = ( vUv.y - 0.5 ) * 2.0 * PI2;
  float up = max( elevation, 0.0 );
  float shown = PI2 * ( 1.0 - pow( 1.0 - up / PI2, power ) );
  vec3 c = texture2D( photo, vec2( vUv.x, 0.5 + shown / ( 2.0 * PI2 ) ) ).rgb;
  float scale = mix( 1.0, hdr, step( 0.001, hdr ) );
  vec3 d = vec3( cos( up ) * cos( azimuth ), sin( up ), cos( up ) * sin( azimuth ) );
  vec3 s = vec3( cos( sunElevation ) * cos( sunAzimuth ), sin( sunElevation ), cos( sunElevation ) * sin( sunAzimuth ) );
  float away = degrees( acos( clamp( dot( d, s ), -1.0, 1.0 ) ) );
  c = c * tint + scale * air;
  float veiled = exp( -away / veil.y );
  c *= mix( vec3( 1.0 ), vec3( 1.06, 1.0, 0.88 ), veiled );
  float low = exp( -degrees( up ) / hazeHeight );
  vec3 far = haze * ( 1.0 + 1.1 * exp( -away / 35.0 ) * warm );
  c = mix( c, scale * far * 1.6, 0.62 * low );
  c += scale * warm * ( veil.x * veiled + halo.x * exp( -away / halo.y ) );
  // The core and the disc are the sun itself: the scene's light has them, the photo shows them.
  if ( hdr < 0.001 ) c += warm * core.x * exp( -away / core.y ) + 6.0 * ( 1.0 - smoothstep( 0.45, 0.75, away ) );
  if ( elevation < 0.0 ) {
    vec3 sea = scale * below + 0.12 * scale * far * exp( elevation * 9.0 );
    c = mix( c, sea, smoothstep( 0.0, 0.02, -elevation ) );
  }
  gl_FragColor = vec4( hdr < 0.001 ? min( c, 1.0 ) : c, 1.0 );
}`;

export type MoodSkySettings = typeof MOOD_SKY;

/**
 * The skies of `?moodHours=on` (`moodHours.ts`): the game's own photos of dawn and sunset, as they were taken. Their suns stand
 * 2 and 6 degrees up in the picture; the light comes from higher (`MOOD_HOURS`), or it would pass over the waves' faces.
 */
export interface HourSky {
  /** The sun's irradiance across its rays, in the HDR's units: the photo's own sun is dim and deep orange, and turned all foam salmon. */
  sun: [number, number, number];
  /** The HDR's light over the photo's for one sky, as the two files have it. */
  hdrGain: number;
  /** The sky's light over the photo's colour (a product): the blue overhead, less purple. The sky shown keeps the photo's own. */
  light: [number, number, number];
  /** Haze on the horizon: its colour in the photo's units, its share there and its height in degrees. */
  haze: [number, number, number]; hazeShare: number; hazeHeight: number;
  /** About the photo's sun, which the camera could not hold (a yellow blot with a dark speck in it): its glow's colour, share and reach in degrees, and the disc's colour and reach. */
  glow: [number, number, number]; veil: [number, number]; disc: [number, number, number]; core: number;
  below: [number, number, number];
}
export const HOUR_SKIES: Record<Exclude<TimeOfDay, 'midday'>, HourSky> = {
  dawn: {
    sun: [5.2, 3.3, 2.1], hdrGain: 3.3, light: [1.05, 1.06, 0.84],
    haze: [0.44, 0.37, 0.35], hazeShare: 0.55, hazeHeight: 2.5, glow: [1, 0.8, 0.6], veil: [0.7, 7], disc: [1, 0.95, 0.84], core: 1.5, below: [0.012, 0.03, 0.045],
  },
  sunset: {
    sun: [7.1, 4.15, 1.3], hdrGain: 2.45, light: [1.14, 1.09, 0.76],
    haze: [0.62, 0.45, 0.3], hazeShare: 0.45, hazeHeight: 2, glow: [1, 0.74, 0.42], veil: [0.8, 8], disc: [1, 0.93, 0.74], core: 1.6, below: [0.012, 0.03, 0.04],
  },
};

/** An hour's sky: the photo with a little haze and a wider glow about its sun, and the sea's light below the horizon. */
export const hourFragment = /* glsl */ `
uniform sampler2D photo;
uniform float hdr, hazeShare, hazeHeight, core;
uniform vec3 light, haze, glow, disc, below, sun;
uniform vec2 veil;
varying vec2 vUv;
const float PI2 = 1.5707963;
void main() {
  float azimuth = ( vUv.x - 0.5 ) * 4.0 * PI2;
  float elevation = ( vUv.y - 0.5 ) * 2.0 * PI2;
  float up = max( elevation, 0.0 );
  vec3 c = texture2D( photo, vec2( vUv.x, 0.5 + up / ( 2.0 * PI2 ) ) ).rgb;
  float scale = mix( 1.0, hdr, step( 0.001, hdr ) );
  float away = degrees( acos( clamp( dot( vec3( cos( up ) * cos( azimuth ), sin( up ), cos( up ) * sin( azimuth ) ), sun ), -1.0, 1.0 ) ) );
  if ( hdr > 0.001 ) c *= light;
  c = mix( c, scale * haze, hazeShare * exp( -degrees( up ) / hazeHeight ) );
  float near = veil.x * exp( -away / veil.y );
  c = mix( c, scale * glow * mix( 0.75, 1.0, exp( -away / ( 0.6 * veil.y ) ) ), near );
  c = mix( c, scale * disc, exp( -pow( away / core, 2.0 ) ) );
  if ( elevation < 0.0 ) {
    vec3 sea = scale * below + 0.12 * scale * haze * exp( elevation * 9.0 );
    c = mix( c, sea, smoothstep( 0.0, 0.02, -elevation ) );
  }
  gl_FragColor = vec4( hdr < 0.001 ? min( c, 1.0 ) : c, 1.0 );
}`;
/**
 * `?air=sun`: the photo keeps the horizon's colour `dip` radians under the horizon, where the drawn sea has ended (`AIR_DIP`): in what is shown and read, not in the light. And what is shown
 * goes over into the very ring of colours the haze heads for (`rim`) over the last `rimHeight` radians above the horizon (`AIR_RIM`), as the same haze lies before the lowest sky.
 */
export const airFragment = hourFragment.replace('uniform float hdr,', `uniform vec3 rim[ ${HAZE_RING_SIZE} ];\nuniform float dip, rimHeight, hdr,`)
  .replace('  if ( elevation < 0.0 ) {', `  if ( rimHeight > 0.0 ) {
    float bin = vUv.x * ${HAZE_RING_SIZE.toFixed(1)} - 0.5, first = floor( bin );
    vec3 low = mix( rim[ int( mod( first, ${HAZE_RING_SIZE.toFixed(1)} ) ) ], rim[ int( mod( first + 1.0, ${HAZE_RING_SIZE.toFixed(1)} ) ) ], bin - first );
    c = mix( low, c, smoothstep( 0.0, rimHeight, elevation ) );
  }
  if ( elevation < 0.0 ) {`)
  .replace('smoothstep( 0.0, 0.02, -elevation )', 'smoothstep( 0.0, 0.02, -elevation - dip )');

/** The skies of the mood: the midday photo turned into the lower sun's; with `hours`, the photos of dawn and sunset too, each with its sun's light from where that hour has it. Only the sky asked for is loaded. */
export function moodSkyLoads(renderer: WebGLRenderer, base: PhotoSkyLoads, settings: MoodSkySettings = MOOD_SKY, baseUrl = 'assets/', hours = false, airs = false): PhotoSkyLoads {
  let photos: readonly SkyEntry[] = [];
  const lowered = (entry: SkyEntry, elevation: number, irradiance: [number, number, number]): SkyEntry => {
    const [x, , z] = entry.sun.direction, flat = Math.hypot(x, z), e = elevation * RAD;
    return { ...entry, id: `${entry.id}-low`, sun: { ...entry.sun, direction: [(x / flat) * Math.cos(e), Math.sin(e), (z / flat) * Math.cos(e)], irradiance: [...irradiance] } };
  };
  return {
    async manifest() {
      photos = await base.manifest();
      const high = photos.find((sky) => sky.timeOfDay === 'midday');
      if (!high) throw new Error('waterMood: no midday sky');
      const midday = lowered(high, settings.elevation, settings.sun);
      if (!hours) return [midday];
      return [midday, ...photos.filter((sky) => sky.timeOfDay !== 'midday').map((sky) => lowered(sky, MOOD_HOURS[sky.timeOfDay].sunElevation, HOUR_SKIES[sky.timeOfDay as 'dawn' | 'sunset'].sun))];
    },
    async sky(entry): Promise<LoadedSky> {
      const [hdr, photo] = await Promise.all([
        new HDRLoader().loadAsync(`${baseUrl}${entry.hdr}`, hears(`${baseUrl}${entry.hdr}`)), new TextureLoader().loadAsync(`${baseUrl}${entry.background}`),
      ]);
      photo.colorSpace = SRGBColorSpace; photo.wrapS = hdr.wrapS = RepeatWrapping; photo.needsUpdate = hdr.needsUpdate = true;
      const [px, py, pz] = photos.find((sky) => sky.timeOfDay === entry.timeOfDay)!.sun.direction, photoSun = Math.asin(py) / RAD;
      const v3 = (v: readonly number[]) => new Vector3(v[0], v[1], v[2]);
      const hour = entry.timeOfDay === 'midday' ? undefined : HOUR_SKIES[entry.timeOfDay], hdrGain = hour?.hdrGain ?? settings.hdrGain;
      const air = hour !== undefined && airs, dip = { value: 0 }, rimHeight = { value: 0 }, rim = { value: new Float32Array(3 * HAZE_RING_SIZE) };
      const material = hour ? new ShaderMaterial({ vertexShader, fragmentShader: air ? airFragment : hourFragment, depthTest: false, depthWrite: false, toneMapped: false, uniforms: {
        ...(air ? { dip, rim, rimHeight } : {}),
        photo: { value: null as Texture | null }, hdr: { value: 0 }, sun: { value: new Vector3(px, py, pz).normalize() }, light: { value: v3(hour.light) }, disc: { value: v3(hour.disc) }, core: { value: hour.core },
        haze: { value: v3(hour.haze) }, hazeShare: { value: hour.hazeShare }, hazeHeight: { value: hour.hazeHeight }, glow: { value: v3(hour.glow) }, veil: { value: hour.veil }, below: { value: v3(hour.below) },
      } }) : new ShaderMaterial({ vertexShader, fragmentShader, depthTest: false, depthWrite: false, toneMapped: false, uniforms: {
        photo: { value: null as Texture | null }, power: { value: moodSkyPower(photoSun, settings.elevation) }, hdr: { value: 0 },
        sunAzimuth: { value: Math.atan2(entry.sun.direction[2], entry.sun.direction[0]) }, sunElevation: { value: settings.elevation * RAD },
        tint: { value: v3(settings.tint) }, air: { value: v3(settings.air) }, haze: { value: v3(settings.haze) }, warm: { value: v3(settings.warm) }, below: { value: v3(settings.below) },
        hazeHeight: { value: settings.hazeHeight }, core: { value: settings.core }, halo: { value: settings.halo }, veil: { value: settings.veil },
      } });
      const quad = new FullScreenQuad(material), before = renderer.getRenderTarget();
      const draw = (source: Texture, gain: number, target: WebGLRenderTarget) => {
        dip.value = target === lit ? 0 : AIR_DIP * RAD;
        material.uniforms.photo.value = source; material.uniforms.hdr.value = gain; renderer.setRenderTarget(target); quad.render(renderer);
      };
      const image = photo.image as { width: number; height: number };
      const shown = new WebGLRenderTarget(image.width, image.height, { type: UnsignedByteType, format: RGBAFormat, colorSpace: SRGBColorSpace, depthBuffer: false, generateMipmaps: true, minFilter: LinearMipmapLinearFilter, magFilter: LinearFilter, wrapS: RepeatWrapping });
      const lit = new WebGLRenderTarget(1024, 512, { type: HalfFloatType, format: RGBAFormat, depthBuffer: false, minFilter: LinearFilter, magFilter: LinearFilter, wrapS: RepeatWrapping });
      draw(photo, 0, shown);
      draw(hdr, hdrGain, lit);
      lit.texture.mapping = EquirectangularReflectionMapping;
      // Both again, small, to read: the horizon's colours for the water's haze and the sky's light on the level.
      const W = 256, H = 128, small = new WebGLRenderTarget(W, H, { type: FloatType, format: RGBAFormat, depthBuffer: false });
      const read = (source: Texture, gain: number) => { draw(source, gain, small); const data = new Float32Array(4 * W * H); renderer.readRenderTargetPixels(small, 0, 0, W, H, data); return data; };
      // With the air the haze heads for the very colour the horizon has, the row under it (`dip`); without, for the row over it, 0.7 degrees up.
      const low = air ? 1 : 0, ring = (data: Float32Array) => {
        const out = new Float32Array(3 * HAZE_RING_SIZE), per = W / HAZE_RING_SIZE;
        for (let x = 0; x < W; x += 1) for (let c = 0; c < 3; c += 1) out[3 * Math.floor(x / per) + c] += data[4 * ((H / 2 - low) * W + x) + c] / per;
        return out;
      };
      const horizon = ring(read(photo, 0)), light = read(hdr, hdrGain), environmentHorizon = ring(light);
      if (air) { rim.value = horizon; rimHeight.value = AIR_RIM * RAD; draw(photo, 0, shown); }
      let level = 0;
      for (let y = H / 2; y < H; y += 1) {
        const e = ((y + 0.5) / H - 0.5) * Math.PI, weight = Math.sin(e) * Math.cos(e) * (Math.PI / H) * ((2 * Math.PI) / W);
        for (let x = 0; x < W; x += 1) { const k = 4 * (y * W + x); level += weight * (0.2126 * light[k] + 0.7152 * light[k + 1] + 0.0722 * light[k + 2]); }
      }
      entry.skyIrradiance = level;
      const pmrem = new PMREMGenerator(renderer), target = pmrem.fromEquirectangular(lit.texture);
      pmrem.dispose(); hdr.dispose(); photo.dispose(); lit.dispose(); small.dispose(); material.dispose(); quad.dispose(); renderer.setRenderTarget(before);
      const background = shown.texture; background.mapping = EquirectangularReflectionMapping;
      return { environment: target.texture, background, horizon, environmentHorizon, dispose: () => { target.dispose(); shown.dispose(); } };
    },
  };
}
