import {
  EquirectangularReflectionMapping, FloatType, HalfFloatType, LinearFilter, LinearMipmapLinearFilter, PMREMGenerator, RGBAFormat, RepeatWrapping,
  SRGBColorSpace, ShaderMaterial, TextureLoader, UnsignedByteType, Vector3, WebGLRenderTarget, type Texture, type WebGLRenderer,
} from 'three';
import { FullScreenQuad } from 'three/examples/jsm/postprocessing/Pass.js';
import { HDRLoader } from 'three/examples/jsm/loaders/HDRLoader.js';
import { hears } from './filesHere';
import type { LoadedSky, PhotoSkyLoads, SkyEntry } from './PhotoSky';
import { HAZE_RING_SIZE } from './water/horizonHaze';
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

/** The skies of the mood: the midday photo turned into the lower sun's; any other photo is not offered. */
export function moodSkyLoads(renderer: WebGLRenderer, base: PhotoSkyLoads, settings: MoodSkySettings = MOOD_SKY, baseUrl = 'assets/'): PhotoSkyLoads {
  let high: SkyEntry | undefined;
  return {
    async manifest() {
      high = (await base.manifest()).find((sky) => sky.timeOfDay === 'midday');
      if (!high) throw new Error('waterMood: no midday sky');
      const [x, , z] = high.sun.direction, flat = Math.hypot(x, z), e = settings.elevation * RAD;
      return [{ ...high, id: `${high.id}-low`, sun: { ...high.sun, direction: [(x / flat) * Math.cos(e), Math.sin(e), (z / flat) * Math.cos(e)], irradiance: [...settings.sun] } }];
    },
    async sky(entry): Promise<LoadedSky> {
      const [hdr, photo] = await Promise.all([
        new HDRLoader().loadAsync(`${baseUrl}${entry.hdr}`, hears(`${baseUrl}${entry.hdr}`)), new TextureLoader().loadAsync(`${baseUrl}${entry.background}`),
      ]);
      photo.colorSpace = SRGBColorSpace; photo.wrapS = hdr.wrapS = RepeatWrapping; photo.needsUpdate = hdr.needsUpdate = true;
      const photoSun = Math.asin(high!.sun.direction[1]) / RAD;
      const v3 = (v: readonly number[]) => new Vector3(v[0], v[1], v[2]);
      const material = new ShaderMaterial({ vertexShader, fragmentShader, depthTest: false, depthWrite: false, toneMapped: false, uniforms: {
        photo: { value: null as Texture | null }, power: { value: moodSkyPower(photoSun, settings.elevation) }, hdr: { value: 0 },
        sunAzimuth: { value: Math.atan2(entry.sun.direction[2], entry.sun.direction[0]) }, sunElevation: { value: settings.elevation * RAD },
        tint: { value: v3(settings.tint) }, air: { value: v3(settings.air) }, haze: { value: v3(settings.haze) }, warm: { value: v3(settings.warm) }, below: { value: v3(settings.below) },
        hazeHeight: { value: settings.hazeHeight }, core: { value: settings.core }, halo: { value: settings.halo }, veil: { value: settings.veil },
      } });
      const quad = new FullScreenQuad(material), before = renderer.getRenderTarget();
      const draw = (source: Texture, gain: number, target: WebGLRenderTarget) => {
        material.uniforms.photo.value = source; material.uniforms.hdr.value = gain; renderer.setRenderTarget(target); quad.render(renderer);
      };
      const image = photo.image as { width: number; height: number };
      const shown = new WebGLRenderTarget(image.width, image.height, { type: UnsignedByteType, format: RGBAFormat, colorSpace: SRGBColorSpace, depthBuffer: false, generateMipmaps: true, minFilter: LinearMipmapLinearFilter, magFilter: LinearFilter, wrapS: RepeatWrapping });
      draw(photo, 0, shown);
      const lit = new WebGLRenderTarget(1024, 512, { type: HalfFloatType, format: RGBAFormat, depthBuffer: false, minFilter: LinearFilter, magFilter: LinearFilter, wrapS: RepeatWrapping });
      draw(hdr, settings.hdrGain, lit);
      lit.texture.mapping = EquirectangularReflectionMapping;
      // Both again, small, to read: the horizon's colours for the water's haze and the sky's light on the level.
      const W = 256, H = 128, small = new WebGLRenderTarget(W, H, { type: FloatType, format: RGBAFormat, depthBuffer: false });
      const read = (source: Texture, gain: number) => { draw(source, gain, small); const data = new Float32Array(4 * W * H); renderer.readRenderTargetPixels(small, 0, 0, W, H, data); return data; };
      const ring = (data: Float32Array) => {
        const out = new Float32Array(3 * HAZE_RING_SIZE), per = W / HAZE_RING_SIZE;
        for (let x = 0; x < W; x += 1) for (let c = 0; c < 3; c += 1) out[3 * Math.floor(x / per) + c] += data[4 * ((H / 2) * W + x) + c] / per;
        return out;
      };
      const horizon = ring(read(photo, 0)), light = read(hdr, settings.hdrGain), environmentHorizon = ring(light);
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
