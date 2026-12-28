import {
  Color,
  DataUtils,
  EquirectangularReflectionMapping,
  PMREMGenerator,
  SRGBColorSpace,
  TextureLoader,
  Vector3,
  type MeshStandardMaterial,
  type Scene,
  type Texture,
  type WebGLRenderer,
  type WebGLRenderTarget,
} from 'three';
import { HDRLoader } from 'three/examples/jsm/loaders/HDRLoader.js';
import { horizonBandRows, horizonGain, horizonRing, horizonRingFromImage } from './water/horizonHaze';
import { hears } from './filesHere';

export type TimeOfDay = 'dawn' | 'midday' | 'sunset';

/** One photographed sky, as `npm run assets:skies` writes it to `skies.json`. */
export interface SkyEntry {
  id: string;
  timeOfDay: TimeOfDay;
  hdr: string;
  background: string;
  /** The sun moved out of the HDR: its unrotated direction and its irradiance per channel, in the HDR's units. */
  sun: { direction: [number, number, number]; irradiance: [number, number, number] };
  /** Horizontal irradiance of the sky without the sun, in the HDR's units. */
  skyIrradiance: number;
}

/** The Wave Lab's sun-height slider (0–1) as a sun elevation, degrees. */
export function sunElevationFromSlider(value: number): number {
  return 60 * Math.min(1, Math.max(0, value));
}

const elevationOf = (sky: SkyEntry) => (Math.asin(sky.sun.direction[1]) * 180) / Math.PI;

/** The photo whose measured sun elevation is nearest: the slider snaps to it. */
export function nearestSky(skies: readonly SkyEntry[], elevationDegrees: number): SkyEntry {
  return skies.reduce((best, sky) => (Math.abs(elevationOf(sky) - elevationDegrees) < Math.abs(elevationOf(best) - elevationDegrees) ? sky : best));
}

/**
 * The turn about +y that brings the photo's sun to the game's azimuth
 * (`Environment` puts the sun at x = sin a, z = −cos a). A turn θ adds θ to a
 * direction's atan2(x, z), as `rotatedSun` and three's `makeRotationY` do.
 */
export function skyRotation(photoSun: readonly [number, number, number], azimuthDegrees: number): number {
  const a = (azimuthDegrees * Math.PI) / 180;
  return Math.atan2(Math.sin(a), -Math.cos(a)) - Math.atan2(photoSun[0], photoSun[2]);
}

export function rotatedSun(photoSun: readonly [number, number, number], rotation: number, out: Vector3): Vector3 {
  const c = Math.cos(rotation);
  const s = Math.sin(rotation);
  return out.set(photoSun[0] * c + photoSun[2] * s, photoSun[1], -photoSun[0] * s + photoSun[2] * c).normalize();
}

/**
 * Horizontal light for a high sun, in the scene's light units. An
 * art-direction value tuned on the screenshot sheet (the old painted scene lit
 * a level surface with about 3), not a measured illuminance.
 */
export const REFERENCE_LIGHT = 3.2;

/**
 * Photos are exposed differently, so each is scaled to a horizontal light set
 * by its sun's height: `REFERENCE_LIGHT` overhead, 40 % at the horizon (low
 * suns are dimmer, compressed for play). The environment and the sun share the
 * scale, so each photo keeps its own sun-to-sky balance. The sun's colour is
 * its irradiance over its brightest channel, and its intensity that channel.
 */
export function skyExposure(entry: SkyEntry): { environment: number; sun: number; sunColor: Color } {
  const [r, g, b] = entry.sun.irradiance;
  const sine = Math.max(0, entry.sun.direction[1]);
  const horizontal = entry.skyIrradiance + (0.2126 * r + 0.7152 * g + 0.0722 * b) * sine;
  const scale = (REFERENCE_LIGHT * (0.4 + 0.6 * Math.sqrt(sine))) / Math.max(1e-6, horizontal);
  const peak = Math.max(r, g, b);
  return {
    environment: scale,
    sun: scale * peak,
    sunColor: peak > 0 ? new Color(r / peak, g / peak, b / peak) : new Color(1, 1, 1),
  };
}

/** A loaded sky's textures, and how to free them. */
export interface LoadedSky {
  environment: Texture;
  background: Texture;
  /** The background's horizon colours around the sky (`horizonRing`), for the water's haze; none where unread. */
  horizon?: Float32Array;
  /** The environment's (its HDR's, before the scene's exposure), for `horizonGain`. */
  environmentHorizon?: Float32Array;
  dispose(): void;
}

/** What a sky needs loading: the manifest, then one sky's textures. Tests pass their own. */
export interface PhotoSkyLoads {
  manifest(): Promise<readonly SkyEntry[]>;
  sky(entry: SkyEntry): Promise<LoadedSky>;
}

/** The horizon ring of an HDR as three's loader leaves it: RGBA, half floats (its default) or floats. */
function hdrHorizonRing(image: { width: number; height: number; data: ArrayLike<number> }): Float32Array | undefined {
  const { width, height, data } = image;
  if (!width || !height || data.length !== 4 * width * height) return undefined;
  const { first, count } = horizonBandRows(height);
  const band = Array.prototype.slice.call(data, 4 * width * first, 4 * width * (first + count)) as number[];
  return horizonRing(band, width, count, undefined, data instanceof Uint16Array ? DataUtils.fromHalfFloat : (v) => v);
}

/** Loads over the network: the manifest, a PMREM environment from the 1k HDR, and the JPEG background. */
export function webLoads(renderer: WebGLRenderer, baseUrl: string): PhotoSkyLoads {
  return {
    async manifest() {
      const response = await fetch(`${baseUrl}skies/skies.json`);
      if (!response.ok) throw new Error(`sky manifest: ${response.status}`);
      return (await response.json()).skies as SkyEntry[];
    },
    async sky(entry) {
      const [hdr, background] = await Promise.all([
        new HDRLoader().loadAsync(`${baseUrl}${entry.hdr}`, hears(`${baseUrl}${entry.hdr}`)),
        new TextureLoader().loadAsync(`${baseUrl}${entry.background}`),
      ]);
      hdr.mapping = EquirectangularReflectionMapping;
      background.mapping = EquirectangularReflectionMapping;
      background.colorSpace = SRGBColorSpace;
      const pmrem = new PMREMGenerator(renderer);
      const target: WebGLRenderTarget = pmrem.fromEquirectangular(hdr);
      pmrem.dispose();
      let horizon: Float32Array | undefined;
      let environmentHorizon: Float32Array | undefined;
      try {
        horizon = horizonRingFromImage(background.image as HTMLImageElement);
        environmentHorizon = hdrHorizonRing(hdr.image as { width: number; height: number; data: ArrayLike<number> });
      } catch (error) {
        console.warn('Sky horizon unreadable; the water goes without haze.', error);
      }
      hdr.dispose();
      return { environment: target.texture, background, horizon, environmentHorizon, dispose: () => { target.dispose(); background.dispose(); } };
    },
  };
}

/** A photographed sky: the visible background, the environment for lighting and reflections, and its sun. */
export class PhotoSky {
  readonly sunDirection = new Vector3(0, 1, 0);
  readonly sunColor = new Color(1, 1, 1);
  sunIntensity = 0;
  environment?: Texture;
  background?: Texture;
  environmentIntensity = 1;
  /** The background's horizon colours, in the photo's own frame (turn them by `rotation`), once read. */
  horizon?: Float32Array;
  /** The sky shown over the sky that lights, at the horizon (`horizonGain`); 1 until both are read. */
  horizonGain = 1;
  /** The turn about +y applied to the photo, radians. */
  rotation = 0;
  private skies?: readonly SkyEntry[];
  private current?: SkyEntry;
  /** The sky asked for last, there already or on its way. */
  private asked?: SkyEntry;
  private loaded?: LoadedSky;
  /** The sky a `select` waits for. */
  private selecting?: SkyEntry;
  /** A sky fetched before its scene (`fetchAhead`): the next `select` of it takes it. */
  private coming?: { entry: SkyEntry; sky: Promise<LoadedSky> };
  /** Counts requests, so only the latest one's sky is kept when loads finish out of order. */
  private request = 0;

  /** `baseUrl` is where `public/assets/` is served, relative to the page. */
  constructor(renderer: WebGLRenderer, private readonly baseUrl = 'assets/', private readonly loads: PhotoSkyLoads = webLoads(renderer, baseUrl)) {}

  get ready(): boolean {
    return this.environment !== undefined;
  }

  /** The files of the sky asked for last, as the loaders name them; none until the manifest says which. */
  get files(): readonly string[] | undefined {
    return this.asked && [this.asked.hdr, this.asked.background].map((file) => `${this.baseUrl}${file}`);
  }

  get timeOfDay(): TimeOfDay | undefined {
    return this.current?.timeOfDay;
  }

  /** The current photo's measured light (`skies.json`): its sun's irradiance per channel and its sky's on the level. */
  get measuredLight(): { sun: readonly number[]; sky: number } | undefined {
    return this.current && { sun: this.current.sun.irradiance, sky: this.current.skyIrradiance };
  }

  async loadManifest(): Promise<readonly SkyEntry[]> {
    this.skies ??= await this.loads.manifest();
    return this.skies;
  }

  /**
   * Loads the sky nearest `elevationDegrees` unless it is already current, and
   * turns it to `azimuthDegrees`. Resolves true when the sky changed, and false
   * when a later request superseded this one (its load is then discarded).
   */
  async select(elevationDegrees: number, azimuthDegrees: number): Promise<boolean> {
    const request = ++this.request;
    const entry = nearestSky(await this.loadManifest(), elevationDegrees);
    if (request !== this.request) return false;
    this.asked = entry;
    const changed = entry !== this.current;
    if (!changed) this.dropComing();
    if (changed) {
      const ahead = this.coming?.entry === entry ? this.coming.sky : undefined;
      if (ahead) this.coming = undefined;
      else this.dropComing();
      this.selecting = entry;
      const loaded = await (ahead ?? this.loads.sky(entry)).finally(() => { if (request === this.request) this.selecting = undefined; });
      if (request !== this.request) {
        loaded.dispose();
        return false;
      }
      this.loaded?.dispose();
      this.loaded = loaded;
      this.environment = loaded.environment;
      this.background = loaded.background;
      this.horizon = loaded.horizon;
      this.current = entry;
      const exposure = skyExposure(entry);
      this.environmentIntensity = exposure.environment;
      this.horizonGain = loaded.horizon && loaded.environmentHorizon ? horizonGain(loaded.horizon, loaded.environmentHorizon, exposure.environment) : 1;
      this.sunIntensity = exposure.sun;
      this.sunColor.copy(exposure.sunColor);
    }
    this.rotation = skyRotation(entry.sun.direction, azimuthDegrees);
    rotatedSun(entry.sun.direction, this.rotation, this.sunDirection);
    return changed;
  }

  /** Fetches the sky nearest `elevationDegrees` for a scene still to come; nothing is shown. One at a time. */
  async fetchAhead(elevationDegrees: number): Promise<void> {
    const entry = nearestSky(await this.loadManifest(), elevationDegrees);
    this.asked = entry;
    if (entry === this.coming?.entry) return;
    this.dropComing();
    if (entry === this.current || entry === this.selecting) return;
    const coming = { entry, sky: this.loads.sky(entry) };
    this.coming = coming;
    try {
      await coming.sky;
    } catch (error) {
      if (this.coming === coming) this.coming = undefined;
      throw error;
    }
  }

  private dropComing(): void {
    void this.coming?.sky.then((sky) => sky.dispose(), () => { /* nobody waits for it */ });
    this.coming = undefined;
  }

  /** Releases the loaded sky; a load still under way is discarded when it finishes. */
  dispose(): void {
    this.request += 1;
    this.selecting = undefined;
    this.dropComing();
    this.loaded?.dispose();
    this.loaded = undefined;
    this.environment = undefined;
    this.background = undefined;
    this.horizon = undefined;
    this.horizonGain = 1;
    this.current = undefined;
  }

  /** The background and environment on the scene, and the same map turned the same way on materials that carry their own. */
  applyTo(scene: Scene, materials: readonly MeshStandardMaterial[]): void {
    if (!this.environment) return;
    scene.environment = this.environment;
    scene.environmentIntensity = this.environmentIntensity;
    scene.environmentRotation.set(0, this.rotation, 0);
    scene.backgroundRotation.set(0, this.rotation, 0);
    for (const material of materials) {
      if (material.envMap !== this.environment) material.needsUpdate = true;
      material.envMap = this.environment;
      material.envMapIntensity = this.environmentIntensity;
      material.envMapRotation.set(0, this.rotation, 0);
    }
  }
}
