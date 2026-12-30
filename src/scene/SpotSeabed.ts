import { keepCompiledUniforms } from './water/keptUniforms';
import { BufferAttribute, BufferGeometry, Color, Mesh, MeshBasicMaterial } from 'three';
import { beachReflectionPars, beachReflectionFragment, type BeachReflection } from './BeachReflection';
import { causticLookupPars, causticSunPars, type CausticUniforms } from './CausticMap';
import { lookSwitchState, onLookSwitchChange } from './water/lookSwitches';
import { buildGridGeometry, type HoleRect } from './gridGeometry';
import { WATER_IOR } from './waterOptics';
import { waterHeightPars } from './WaterSurface';
import { DRY_SAND_COLOR, SandSky, sandSkyPars, canyonSandDetailMap, sandTextureFragment, sandTexturePars } from './water/sandTexture';
import { hazeLandKey, hazeLandLook, hazeLandRoute, onHazeLandChange, withHazeLand } from './water/hazeLand';
import { horizonHazeUniforms } from './water/horizonHaze';
import { wetSandFragment, wetSandPars, withNaturalWetSand } from './water/shoreline';
import { mapEdgeNatural, mapEdgeProgramKey, onMapEdgeChange } from './water/mapEdge';
import { deepSandFragment, deepSandPars, type DeepSand, type SandDetail } from './sand/DeepSand';
import { earlyDepth } from './foamLive/earlyDepth';

/** Share of the sand's light that is direct sun, which the caustics gather and spread (a rendering choice). */
const DIRECT_SHARE = 0.6;

/** The water's uniforms the seabed reads: its sun and clarity, and (for the wet sand) its surface, grid and memory. */
export interface SeabedWater {
  waterAttenuation: { value: unknown };
  waterSunDirection: { value: unknown };
  waterSurface?: { value: unknown };
  waterGrid?: { value: unknown };
  waterGridSize?: { value: unknown };
  waterWetSand?: { value: unknown };
}

/** Static seabed of a physical spot, shaded from pale sand in the shallows to deep blue-green. */
export class SpotSeabed {
  readonly mesh: Mesh<BufferGeometry, MeshBasicMaterial>;
  private readonly shallow = new Color(DRY_SAND_COLOR);
  private readonly deep = new Color('#2f5f66');
  /**
   * A rock floor in the shallows, where the bed has one (`rockBed.ts`): the sand's colour scaled as the water's rock
   * albedo is to its sand's (`SPOT_OPTICS`), so the rock seen from under the water is not sand either.
   */
  private readonly rock = new Color('#827863');
  private sandTextureEnabled = false;
  readonly sandSky = new SandSky();
  private readonly sandTide = { value: 0 };

  private reflection?: BeachReflection['uniforms'];

  useBeachReflection(reflection?: BeachReflection): void {
    if (this.reflection === reflection?.uniforms) return;
    this.reflection = reflection?.uniforms;
    // A new walk creates a new mirror target. Drop the cached binding.
    this.mesh.material.dispose();
    this.mesh.material.needsUpdate = true;
  }

  private deepSand?: DeepSand['uniforms'];
  private sandDetail: SandDetail = 'full';

  /** `?beachSand=deep`: the sand's forms and tracks, only while somebody walks on it; a ride's program knows nothing of them. */
  useDeepSand(sand?: DeepSand): void {
    const detail = sand?.detail ?? 'full';
    if (this.deepSand === sand?.uniforms && this.sandDetail === detail) return;
    this.deepSand = sand?.uniforms;
    this.sandDetail = detail;
    // Its programs stay side by side, each under its own key: after a walk the ride's is there, not linked anew.
    this.mesh.material.needsUpdate = true;
  }

  /** Enable beach sand grain/variation. Call before or after `useCaustics`; it is intentionally opt-in. */
  useSandTexture(enabled = true, tide = 0): void {
    this.sandTide.value = tide;
    if (this.sandTextureEnabled === enabled) return;
    this.sandTextureEnabled = enabled;
    this.mesh.material.dispose();
    this.mesh.material.needsUpdate = true;
  }

  /** The floor's colours, shallow to deep: sand by default, a pool's painted concrete (the movement-flow spec). */
  setPalette(shallow: string, deep: string): void {
    this.shallow.set(shallow);
    this.deep.set(deep);
  }

  constructor() {
    this.mesh = new Mesh(new BufferGeometry(), new MeshBasicMaterial({ vertexColors: true, fog: true }));
    this.mesh.visible = false;
    this.mesh.frustumCulled = false;
    const material = this.mesh.material;
    material.onBeforeCompile = (shader) => SpotSeabed.haze(shader, false);
    // Every uniform its programs were ever handed, so a cached program finds its own (`keptUniforms.ts`).
    keepCompiledUniforms(material);
    material.customProgramCacheKey = () => `breakline-spot-seabed${SpotSeabed.hazeKey(false)}`;
    // The land haze follows the water's look (the haze-land follow-up).
    onHazeLandChange(() => {
      material.needsUpdate = true;
    });
    // `?causticSun=on` (round G4), in Rich: the caustics' share is the direct sun's.
    onLookSwitchChange(() => {
      material.needsUpdate = true;
    });
    // `?mapEdge=natural` (round G12): the wet sand read past the water's grid as the water is.
    onMapEdgeChange(() => {
      material.needsUpdate = true;
    });
  }

  /** `?causticSun=on` (round G4) applies: the switch, in the Rich look the seabed follows (as its haze does). */
  private static causticSun(): boolean {
    return lookSwitchState.causticSun && hazeLandLook() === 'rich';
  }

  /**
   * The horizon haze over the sand and the seabed in the Rich look (`hazeLand.ts`): the dry beach greys toward the
   * horizon as the water beside it does. The water is drawn before it (its material is the older) and hides by depth
   * what lies under it, so only the sand in sight pays. With the caustics' world position at hand (`world`) it can take
   * either route; before, per vertex. Under water (the camera) the haze is off, as the water's is.
   */
  private static haze(shader: { uniforms: Record<string, unknown>; vertexShader: string; fragmentShader: string }, world: boolean): void {
    const route = hazeLandRoute('seabed', hazeLandLook(), world);
    if (!route) return;
    Object.assign(shader.uniforms, horizonHazeUniforms);
    withHazeLand(shader, { route, pixelToward: 'vSeabedWorld - cameraPosition' });
  }

  private static hazeKey(world: boolean): string {
    return hazeLandKey(hazeLandRoute('seabed', hazeLandLook(), world));
  }

  /**
   * Light the sand with a caustic map (G5): the direct sun's share of its colour
   * follows the map, faded per channel by Beer–Lambert along the refracted sun
   * path, e^{−c·depth/cos θ_w}; under flat water it is unchanged. Given the water's
   * surface, grid and wet-sand memory too, the sand the swash wetted lately is
   * darker where it stands above the water (the shoreline fix, shoreline.ts).
   */
  useCaustics(caustics: CausticUniforms, water: SeabedWater): void {
    const material = this.mesh.material;
    const { waterSurface, waterGrid, waterGridSize, waterWetSand } = water;
    const wet = waterSurface && waterGrid && waterGridSize && waterWetSand ? { waterSurface, waterGrid, waterGridSize, waterWetSand } : undefined;
    material.onBeforeCompile = (shader, renderer) => {
      const sun = SpotSeabed.causticSun();
      Object.assign(shader.uniforms, caustics, { waterAttenuation: water.waterAttenuation, waterSunDirection: water.waterSunDirection }, wet);
      const reflection = this.sandTextureEnabled && wet && this.reflection;
      if (reflection) Object.assign(shader.uniforms, reflection);
      const forms = this.sandTextureEnabled && wet && this.deepSand;
      if (forms) Object.assign(shader.uniforms, forms);
      const early = Boolean(forms) && this.sandDetail !== 'none' && earlyDepth(renderer?.getContext());
      if (this.sandTextureEnabled) {
        if (wet) Object.assign(shader.uniforms, this.sandSky.uniforms);
        shader.uniforms.sandTide = this.sandTide;
        shader.uniforms.canyonSandDetail = canyonSandDetailMap();
      }
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', `#include <common>
varying vec3 vSeabedWorld;
${this.sandTextureEnabled ? 'attribute float seabedSand;\nvarying float vSeabedSand;' : ''}`)
        .replace('#include <begin_vertex>', `#include <begin_vertex>
vSeabedWorld = ( modelMatrix * vec4( transformed, 1.0 ) ).xyz;
${this.sandTextureEnabled ? 'vSeabedSand = seabedSand;' : ''}`);
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', `#include <common>
varying vec3 vSeabedWorld;
${this.sandTextureEnabled ? sandTexturePars : ''}
${this.sandTextureEnabled && wet ? sandSkyPars : ''}
${reflection ? beachReflectionPars : ''}${forms ? deepSandPars(this.sandDetail, early) : ''}
uniform vec3 waterAttenuation;
uniform vec3 waterSunDirection;
${causticLookupPars}${sun ? causticSunPars : ''}${wet ? `${waterHeightPars}${wetSandPars}` : ''}`)
        .replace('#include <color_fragment>', `#include <color_fragment>
${this.sandTextureEnabled ? sandTextureFragment(Boolean(wet), reflection ? beachReflectionFragment : '', forms ? deepSandFragment(this.sandDetail) : '') : ''}
{
  float seabedSun = clamp( waterSunDirection.y, 0.05, 1.0 );
  float seabedCos = sqrt( 1.0 - ( 1.0 - seabedSun * seabedSun ) / ( ${WATER_IOR} * ${WATER_IOR} ) );
  vec3 seabedReach = exp( -waterAttenuation * max( 0.0, -vSeabedWorld.y ) / seabedCos );
  ${sun
    ? `// ?causticSun=on (round G4): the sun-weighted map, over the direct sun's share of the sand's light.
  float seabedLight = causticSunMapAt( vSeabedWorld.xz );
  diffuseColor.rgb *= mix( vec3( 1.0 ), vec3( seabedLight ), causticSunShare * seabedReach );`
    : `float seabedLight = causticLightAt( vSeabedWorld.xz );
  diffuseColor.rgb *= mix( vec3( 1.0 ), vec3( seabedLight ), ${DIRECT_SHARE.toFixed(2)} * seabedReach );`}
}${wet && !this.sandTextureEnabled ? wetSandFragment : ''}`);
      // `?mapEdge=natural` (round G12): the wet sand read past the water's grid as the water is (`wetSandFragment`'s
      // read, or the sand texture's).
      if (wet && mapEdgeNatural()) shader.fragmentShader = withNaturalWetSand(shader.fragmentShader);
      SpotSeabed.haze(shader, true);
    };
    // Every uniform its programs were ever handed, so a cached program finds its own (`keptUniforms.ts`): the wet-sand
    // reflection's set (main's beach route, High and Ultra) is one of them.
    keepCompiledUniforms(material);
    material.customProgramCacheKey = () => `breakline-spot-seabed-caustics${wet ? `-wet-sand${mapEdgeProgramKey()}` : ''}${this.sandTextureEnabled ? '-sand-texture' : ''}${this.reflection ? '-walker' : ''}${this.deepSand ? `-deep-sand-${this.sandDetail}` : ''}${SpotSeabed.hazeKey(true)}${SpotSeabed.causticSun() ? '-caustic-sun' : ''}`;
    material.needsUpdate = true;
  }

  /** Rebuild over a rectangle from a depth function (positive below datum, m). */
  setDepth(depthAt: (x: number, z: number) => number, xMin: number, zMin: number, width: number, length: number, spacing = 2): void {
    const axis = (start: number, span: number) => {
      const count = Math.max(1, Math.round(span / spacing));
      return Array.from({ length: count + 1 }, (_, i) => start + (span * i) / count);
    };
    this.setDepthOnGrid(depthAt, axis(xMin, width), axis(zMin, length));
  }

  /**
   * Rebuild on explicit (possibly graded) world axes, e.g. fine under the tank and coarse beyond it; with `rockCover`
   * (0 sand, 1 rock, past 1 darker rock, `rockBed.ts`), the rock's floor in its own colour.
   */
  setDepthOnGrid(depthAt: (x: number, z: number) => number, xs: number[], zs: number[], rockCover?: (x: number, z: number) => number, holes?: readonly HoleRect[]): void {
    const geometry = buildGridGeometry(xs, zs, holes);
    const positions = geometry.getAttribute('position');
    const colors = new Float32Array(positions.count * 3);
    const sandMask = new Float32Array(positions.count);
    const color = new Color();
    const rock = new Color();
    for (let i = 0; i < positions.count; i += 1) {
      const depth = depthAt(positions.getX(i), positions.getZ(i));
      positions.setY(i, -depth);
      const deepening = Math.min(1, Math.max(0, depth / 12));
      color.copy(this.shallow).lerp(this.deep, deepening);
      const cover = rockCover ? rockCover(positions.getX(i), positions.getZ(i)) : 0;
      sandMask[i] = Math.max(0, 1 - Math.min(1, cover));
      if (cover > 0) {
        // Past 1 the cover runs on to darker rock (its joints and shaded blocks), never below black.
        color.lerp(rock.copy(this.rock).lerp(this.deep, deepening), cover);
        color.setRGB(Math.max(0, color.r), Math.max(0, color.g), Math.max(0, color.b));
      }
      colors[i * 3] = color.r;
      colors[i * 3 + 1] = color.g;
      colors[i * 3 + 2] = color.b;
    }
    geometry.setAttribute('color', new BufferAttribute(colors, 3));
    geometry.setAttribute('seabedSand', new BufferAttribute(sandMask, 1));
    geometry.computeVertexNormals();
    this.mesh.geometry.dispose();
    this.mesh.geometry = geometry;
    this.mesh.position.set(0, 0, 0);
    this.mesh.visible = true;
  }
}
