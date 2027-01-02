import { keepCompiledUniforms } from './water/keptUniforms';
import { AddEquation, BufferAttribute, BufferGeometry, Color, CustomBlending, DoubleSide, Mesh, MeshPhysicalMaterial, OneFactor, OneMinusSrcAlphaFactor, ShaderChunk, ShaderMaterial, Vector3, type WebGLProgramParametersWithUniforms } from 'three';
import { devParam } from '../devTools';
import { LINK_TIME } from '../wave/PlungingLip';
import { LIP_STRIDE } from '../wave/SurfZoneRunner';
import { POOL_CURL_ROWS } from '../wave/pool/PoolCurtain';
import type { PoolWave } from '../wave/pool/PoolWave';
import { LIP_SUBDIVISIONS, RICH_LIP_REFLECTION, SLAB_LUMINANCE, buildRichLipSheet, richLipBeginVertex, richLipBody, richLipFragmentPars, richLipSlabBody, richLipVertexPars } from './water/richLip';
import { updatePoolShade } from './water/poolShade';
import { LipDrops } from './water/richLipDrops';
import { lipEdgeUniforms, shadeLipEdge, surfLipBody, withLipEdge } from './water/richLipEdge';
import { RICH_WATER } from './water/richWaterGlsl';
import { richBodyGain } from './water/waterLight';
import { withPoolLip } from './water/poolLight';
import { withLiveLip } from './water/poolFoam';
import { hourLipSun } from './water/hourTints';
import { onWaterMoodChange, waterMood } from './water/waterMood';
import { lookSwitchKey, lookSwitchState, lookTuneUniforms, onLookSwitchChange } from './water/lookSwitches';
import { withLipGlow } from './water/waterGlow';
import { RICH_SHEET_GLITTER, glitterProgramKey, onGlitterChange, richGlitterLights, waterGlitterPars } from './water/glitter';
import { hazeLandKey, hazeLandRoute, onHazeLandChange, withHazeLand } from './water/hazeLand';
import { horizonHazeUniforms } from './water/horizonHaze';
import { RICH_BASE_ROUGHNESS } from './water/specular';
import type { WaterLook } from './water/waterLook';
import { WATER_IOR, applyOptics, applySun, beamAttenuation, createOpticsUniforms, type WaterOptics } from './waterOptics';

/** Lip water whitens to foam over this long in the air, s. */
const FOAM_AGE = 0.6;

/**
 * The `?lipShade=slab` dev switch (`SurfZoneConfig.lipShade`; docs/research/thrown-lip/look, the wedge round): the thrown
 * lip's sheet drawn as a slab of the spot's water that lets what lies behind it show through (`richLipSlabBody`, and the
 * Classic `classicSlabFragment`), in place of a near-opaque sheet of bottomless-water colour (the dark navy wedge).
 * Drawn only: the solver never reads it. Anything else: off. Online rooms pin it off.
 */
export function lipShadeSwitch(search?: string): { lipShade?: 'slab' } {
  return devParam('lipShade', search)?.trim().toLowerCase() === 'slab' ? { lipShade: 'slab' } : {};
}

export interface LipSheetGeometry {
  positions: Float32Array;
  /** 0 clear water … 1 foam, per vertex. */
  foam: Float32Array;
  indices: Uint32Array;
}

interface Strip {
  column: number;
  launchTime: number;
  /** Vertex of each parcel along the strip, or −1. */
  at: number[];
}

/**
 * The lip sheet's surface from the snapshot's parcels (plan P7): x, y, z,
 * world column, index along the strip, launch time and age (`LIP_STRIDE`).
 * The parcels are its vertices. Strips of neighbouring columns thrown within
 * LINK_TIME of each other are joined across, parcel k to k, as the lip's
 * links are; a strip's side with no such neighbour gets a half-column ribbon,
 * so the sheet is as wide as the columns that threw it. Strips break where
 * parcels have landed.
 */
export function buildLipSheet(parcels: Float32Array, count: number, width: number): LipSheetGeometry {
  const strips = new Map<string, Strip>();
  const positions: number[] = [];
  const foam: number[] = [];
  const indices: number[] = [];
  const vertex = (x: number, y: number, z: number, white: number) => {
    positions.push(x, y, z);
    foam.push(white);
    return positions.length / 3 - 1;
  };
  for (let i = 0; i < count; i += 1) {
    const o = i * LIP_STRIDE;
    const column = parcels[o + 3];
    const index = parcels[o + 4];
    const launchTime = parcels[o + 5];
    // The splash-up (G9) is whitewater, drawn in Rich only: Classic draws the lip as it always has.
    if (parcels[o + 8] !== 0) continue;
    const key = `${column}|${launchTime}`;
    let strip = strips.get(key);
    if (!strip) {
      strip = { column, launchTime, at: [] };
      strips.set(key, strip);
    }
    const white = Math.max(Math.min(1, parcels[o + 6] / FOAM_AGE), index === 0 ? 1 : 0);
    strip.at[index] = vertex(parcels[o], parcels[o + 1], parcels[o + 2], white);
  }
  const byColumn = new Map<number, Strip[]>();
  for (const strip of strips.values()) {
    const list = byColumn.get(strip.column);
    if (list) list.push(strip);
    else byColumn.set(strip.column, [strip]);
  }
  const linked = (strip: Strip, side: number) => (byColumn.get(strip.column + side) ?? []).find((other) => Math.abs(other.launchTime - strip.launchTime) < LINK_TIME);
  const quad = (a: number, b: number, c: number, d: number) => indices.push(a, b, c, b, d, c);
  const present = (strip: Strip, k: number) => strip.at[k] !== undefined && strip.at[k] >= 0;
  for (const strip of strips.values()) {
    const length = strip.at.length;
    for (const side of [-1, 1]) {
      const neighbour = linked(strip, side);
      if (neighbour) {
        // Join across once, from the strip on the left.
        if (side === 1) {
          for (let k = 0; k + 1 < length; k += 1) {
            if (present(strip, k) && present(strip, k + 1) && present(neighbour, k) && present(neighbour, k + 1)) {
              quad(strip.at[k], strip.at[k + 1], neighbour.at[k], neighbour.at[k + 1]);
            }
          }
        }
        continue;
      }
      // A half-column ribbon on the open side.
      const edge: number[] = [];
      for (let k = 0; k < length; k += 1) {
        if (!present(strip, k)) continue;
        const v = strip.at[k];
        edge[k] = vertex(positions[v * 3] + (side * width) / 2, positions[v * 3 + 1], positions[v * 3 + 2], foam[v]);
      }
      for (let k = 0; k + 1 < length; k += 1) {
        if (present(strip, k) && present(strip, k + 1)) quad(strip.at[k], strip.at[k + 1], edge[k], edge[k + 1]);
      }
    }
  }
  return { positions: new Float32Array(positions), foam: new Float32Array(foam), indices: new Uint32Array(indices) };
}

const vertexShader = /* glsl */ `
attribute float foam;
varying float vFoam;
varying vec3 vNormal;
varying vec3 vWorld;
void main() {
  vFoam = foam;
  vNormal = normalize( normal );
  vec4 world = modelMatrix * vec4( position, 1.0 );
  vWorld = world.xyz;
  gl_Position = projectionMatrix * viewMatrix * world;
}
`;

const fragmentShader = /* glsl */ `
uniform vec3 sunDirection;
uniform vec3 skyColor;
uniform vec3 deepColor;
uniform vec3 glowColor;
uniform vec3 foamColor;
varying float vFoam;
varying vec3 vNormal;
varying vec3 vWorld;
void main() {
  vec3 view = normalize( cameraPosition - vWorld );
  float facing = abs( dot( normalize( vNormal ), view ) );
  // Fresnel for an air-water surface (F0 = 0.02).
  float fresnel = 0.02 + 0.98 * pow( 1.0 - facing, 5.0 );
  // Sunlight through a thin lip glows when the sun is behind it.
  float through = pow( max( dot( -view, normalize( sunDirection ) ), 0.0 ), 3.0 );
  vec3 body = mix( deepColor, glowColor, 0.35 + 0.65 * through );
  vec3 color = mix( body, skyColor, fresnel );
  color = mix( color, foamColor, vFoam * vFoam );
  gl_FragColor = vec4( color, mix( 0.82, 0.96, vFoam ) );
}
`;

/** The Classic lip's thrown sheet as a slab (`?lipShade=slab`): its thickness per point, as the Rich lip reads it. */
const classicSlabVertex = /* glsl */ `
attribute float foam;
attribute float thickness;
varying float vFoam;
varying float vThickness;
varying vec3 vNormal;
varying vec3 vWorld;
void main() {
  vFoam = foam;
  vThickness = thickness;
  vNormal = normalize( normal );
  vec4 world = modelMatrix * vec4( position, 1.0 );
  vWorld = world.xyz;
  gl_Position = projectionMatrix * viewMatrix * world;
}
`;

/**
 * The Classic thrown sheet as a slab (`?lipShade=slab`): Classic's own colours and Fresnel, but as opaque as its water
 * is thick, as the Rich slab (`richLipSlabBody`): the light behind it kept is e^{−ct} over the refracted path (one
 * share by luminance) through both faces, (1 − F)²; the rest is the sky's reflection F and Classic's body colour.
 */
const classicSlabFragment = /* glsl */ `
uniform vec3 sunDirection;
uniform vec3 skyColor;
uniform vec3 deepColor;
uniform vec3 glowColor;
uniform vec3 foamColor;
uniform vec3 slabAttenuation;
varying float vFoam;
varying float vThickness;
varying vec3 vNormal;
varying vec3 vWorld;
void main() {
  vec3 view = normalize( cameraPosition - vWorld );
  float facing = abs( dot( normalize( vNormal ), view ) );
  float fresnel = 0.02 + 0.98 * pow( 1.0 - facing, 5.0 );
  float refracted = sqrt( 1.0 - ( 1.0 - facing * facing ) / ( ${WATER_IOR} * ${WATER_IOR} ) );
  vec3 reach = exp( -slabAttenuation * vThickness / max( 0.2, refracted ) );
  float kept = dot( reach, vec3( ${SLAB_LUMINANCE.map((w) => w.toFixed(4)).join(', ')} ) ) * ( 1.0 - fresnel ) * ( 1.0 - fresnel );
  float alpha = max( 1.0 - kept, 1e-3 );
  float through = pow( max( dot( -view, normalize( sunDirection ) ), 0.0 ), 3.0 );
  vec3 body = mix( deepColor, glowColor, 0.35 + 0.65 * through );
  vec3 color = ( fresnel * skyColor + max( 0.0, alpha - fresnel ) * body ) / alpha;
  color = mix( color, foamColor, vFoam * vFoam );
  // Only a peeling slab carries foam. The wet face takes over as the gap closes.
  gl_FragColor = vec4( color, mix( alpha, 0.96, vFoam ) * ( 1.0 - smoothstep( 0.80, 0.995, vFoam ) ) );
}
`;

/** Three's fog, fading only the light a slab adds (its colour scaled by alpha: the background behind is fogged already). */
const SLAB_FOG = ShaderChunk.fog_fragment.replace('mix( gl_FragColor.rgb, fogColor, fogFactor )', 'mix( gl_FragColor.rgb, fogColor * gl_FragColor.a, fogFactor )');

/** Replace `target` in `source` exactly once, or throw. */
function swapOnce(source: string, target: string, replacement: string): string {
  if (source.split(target).length !== 2) throw new Error(`the slab lip needs ${target} once`);
  return source.replace(target, () => replacement);
}

/**
 * Draws the physical mode's lip sheet (plan P7): the surface `buildLipSheet`
 * makes from the snapshot's parcels, shaded as thin water (Fresnel, light
 * through the lip, foam as it ages).
 */
export class LipSheetMesh {
  readonly mesh: Mesh<BufferGeometry, ShaderMaterial | MeshPhysicalMaterial>;
  /** G9: the lip in the Rich look, lit like the Rich water (its sky, sun and optics). */
  readonly richMaterial: MeshPhysicalMaterial;
  private readonly classicMaterial: ShaderMaterial;
  /** `?lipShade=slab`: the thrown sheet's Rich material, blended ONE, ONE_MINUS_SRC_ALPHA (`richLipSlabBody`). */
  readonly richSlabMaterial: MeshPhysicalMaterial;
  /** `?lipShade=slab`: the thrown sheet's Classic material (`classicSlabFragment`). */
  private readonly classicSlabMaterial: ShaderMaterial;
  /** Whether the thrown sheet draws as a slab (`setShade`). */
  private slab = false;
  /** The peeling wave's smooth sheet has a free, aerated rim, in Rich only. */
  private fray = false;
  private drops?: LipDrops;
  private readonly richUniforms: Record<string, { value: unknown }> = {
    ...createOpticsUniforms(),
    // The Rich body gain, shared by every sheet (`richBodyGain`: 4, or the water light's 1).
    waterBodyGain: richBodyGain,
    waterReflection: { value: RICH_WATER.reflection },
    lipFoamColor: { value: new Color('#d8f2e9') },
  };
  private currentLook: WaterLook = 'classic';
  /** What the drawn sheet was built from: its parcels' buffer, count and a sum of them (G9: rebuild only on a new snapshot). */
  private built = { parcels: undefined as Float32Array | undefined, count: -1, sum: 0 };
  /** Spline points the Rich sheet draws between parcels (the Particles setting draws fewer at its lower levels). */
  private subdivisions = LIP_SUBDIVISIONS;
  /** A swept spot's splash-up parcels, gathered from a snapshot (PR 5). */
  private splashes = new Float32Array(0);

  constructor() {
    const material = new ShaderMaterial({
      uniforms: {
        sunDirection: { value: new Vector3(0.3, 0.6, -0.7).normalize() },
        skyColor: { value: new Color('#bcd9e6') },
        deepColor: { value: new Color('#1d6b72') },
        glowColor: { value: new Color('#52d1bf') },
        foamColor: { value: new Color('#eef9f6') },
      },
      vertexShader,
      fragmentShader,
      side: DoubleSide,
      transparent: true,
      depthWrite: false,
    });
    this.classicMaterial = material;
    this.classicSlabMaterial = new ShaderMaterial({
      uniforms: { ...material.uniforms, slabAttenuation: { value: new Vector3() } },
      vertexShader: classicSlabVertex,
      fragmentShader: classicSlabFragment,
      side: DoubleSide,
      transparent: true,
      depthWrite: false,
    });
    this.richMaterial = new MeshPhysicalMaterial({
      color: '#ffffff', roughness: RICH_BASE_ROUGHNESS, metalness: 0, ior: WATER_IOR, side: DoubleSide, transparent: true, depthWrite: false,
    });
    this.richMaterial.onBeforeCompile = (shader) => this.compileRich(shader, false);
    // Every uniform its programs were ever handed, so a cached program finds its own (`keptUniforms.ts`).
    keepCompiledUniforms(this.richMaterial);
    this.richMaterial.customProgramCacheKey = () => `breakline-lip-rich${glitterProgramKey()}${hazeLandKey(hazeLandRoute('lip', 'rich'))}${lookSwitchKey(['waterGlow'])}`;
    this.richSlabMaterial = new MeshPhysicalMaterial({
      color: '#ffffff', roughness: RICH_BASE_ROUGHNESS, metalness: 0, ior: WATER_IOR, side: DoubleSide, transparent: true, depthWrite: false,
      // The light kept from behind is the drawn background: dst (1 − alpha), plus the sheet's own light unweighted.
      blending: CustomBlending, blendEquation: AddEquation, blendSrc: OneFactor, blendDst: OneMinusSrcAlphaFactor,
      blendSrcAlpha: OneFactor, blendDstAlpha: OneMinusSrcAlphaFactor,
    });
    this.richSlabMaterial.onBeforeCompile = (shader) => this.compileRich(shader, true);
    // Every uniform its programs were ever handed, so a cached program finds its own (`keptUniforms.ts`).
    keepCompiledUniforms(this.richSlabMaterial);
    this.richSlabMaterial.customProgramCacheKey = () => `breakline-lip-slab${this.fray ? '-fray' : ''}${this.fray && waterMood.on ? '-mood' : ''}${this.fray && this.liveFoam ? `-live${this.run ? '-run' : ''}` : ''}${glitterProgramKey()}${hazeLandKey(hazeLandRoute('lip', 'rich'))}${lookSwitchKey(['waterGlow'])}`;
    onGlitterChange(() => {
      this.richMaterial.needsUpdate = true;
      this.richSlabMaterial.needsUpdate = true;
    });
    onHazeLandChange(() => {
      this.richMaterial.needsUpdate = true;
      this.richSlabMaterial.needsUpdate = true;
    });
    onLookSwitchChange(() => {
      this.richMaterial.needsUpdate = true;
      this.richSlabMaterial.needsUpdate = true;
    });
    onWaterMoodChange(() => { if (this.fray) this.richSlabMaterial.needsUpdate = true; });
    this.mesh = new Mesh(new BufferGeometry(), material);
    this.mesh.frustumCulled = false;
  }

  /** The Rich lip's program: `richLipBody`, or for the thrown sheet as a slab `richLipSlabBody` with its fog and haze. */
  private compileRich(shader: WebGLProgramParametersWithUniforms, slab: boolean): void {
    const body = !slab ? richLipBody : this.fray ? surfLipBody : richLipSlabBody;
    // A cached program reuses these references when changing spots.
    // The regular lip does not sample the peeling wave's ripple texture.
    Object.assign(shader.uniforms, this.richUniforms, lipEdgeUniforms);
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>\n${richLipVertexPars}`)
      .replace('#include <begin_vertex>', richLipBeginVertex);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>\n${richLipFragmentPars}\n${waterGlitterPars}`)
      .replace('#include <color_fragment>', '')
      // The sun's glitter about the lip's own normal, from the screen-space term alone, matte as it foams (item 5).
      .replace('#include <normal_fragment_begin>', `#include <normal_fragment_begin>${RICH_SHEET_GLITTER}`)
      .replace('#include <emissivemap_fragment>', `${body}\nwaterGlitterCover = vLipFoam;`)
      .replace('#include <lights_fragment_maps>', RICH_LIP_REFLECTION)
      .replace('#include <lights_physical_pars_fragment>', richGlitterLights(true));
    // `?waterGlow=on` (round G1): the lengthened glow through the lip, from the sun behind it and the sky.
    Object.assign(shader.uniforms, lookTuneUniforms);
    if (lookSwitchState.waterGlow) shader.fragmentShader = withLipGlow(shader.fragmentShader);
    // The horizon haze over the lip, as over the water behind it (the haze-land follow-up).
    const haze = hazeLandRoute('lip', 'rich');
    if (haze) {
      Object.assign(shader.uniforms, horizonHazeUniforms);
      withHazeLand(shader, { route: haze, pixelToward: 'vLipWorld - cameraPosition' });
    }
    if (!slab) return;
    if (this.fray) withLipEdge(shader);
    // `?poolSea=light`: the Peeling tube's sheet under the big-wave light's low sun.
    if (this.fray && waterMood.on) withPoolLip(shader, this.run);
    // `?poolSea=foam`: where it closes it tears into the white of the live pieces.
    if (this.fray && this.liveFoam) shader.fragmentShader = withLiveLip(shader.fragmentShader);
    // The fog and the land haze fade only the light the slab adds: the background it lets through is faded already.
    shader.fragmentShader = swapOnce(shader.fragmentShader, '#include <fog_fragment>', SLAB_FOG);
    if (haze === 'vertex') shader.fragmentShader = swapOnce(shader.fragmentShader, 'mix( gl_FragColor.rgb, vHazeLand.rgb, ', 'mix( gl_FragColor.rgb, vHazeLand.rgb * gl_FragColor.a, ');
    else if (haze) shader.fragmentShader = swapOnce(shader.fragmentShader, 'mix( gl_FragColor.rgb, hazeLand.rgb, ', 'mix( gl_FragColor.rgb, hazeLand.rgb * gl_FragColor.a, ');
  }

  private liveFoam = false;
  /** Of the new tube (`tubeRun=on`): thin, clear and frayed (`thinLip.ts`). */
  private run = false;
  /** The sheet falls into the live foam's single pieces (`PoolTubeFoam`): it tears where it closes, and sheds fine drops only. */
  setLiveFoam(on: boolean, run = false): void {
    if (on === this.liveFoam && run === this.run) return;
    this.liveFoam = on;
    this.run = run;
    if (this.drops) this.drops.fine = on;
    this.built.count = -1;
    this.richSlabMaterial.needsUpdate = true;
  }

  /** `?lipShade=slab` (`lipShadeSwitch`): the thrown sheet (`showTriangles`) draws as a slab of the spot's water. */
  setShade(slab: boolean, fray = false): void {
    const edge = slab && fray;
    if (slab === this.slab && edge === this.fray) return;
    if (edge !== this.fray) this.richSlabMaterial.needsUpdate = true;
    if (!edge && this.drops) this.drops.mesh.visible = false;
    this.fray = edge;
    this.slab = slab;
    this.built.count = -1;
  }

  /** Graphics setting (G9): the Classic sheet, or the Rich lip. */
  setLook(look: WaterLook): void {
    // Reapplying a graphics preset during a held snapshot must not replace
    // the translucent sheet with the ordinary deep-water lip material.
    if (look === this.currentLook) return;
    if (this.drops) this.drops.mesh.visible = false;
    this.currentLook = look;
    this.built.count = -1;
    this.mesh.material = look === 'rich' ? this.richMaterial : this.classicMaterial;
  }

  get look(): WaterLook {
    return this.currentLook;
  }

  /** The Particles setting: the Rich sheet's spline points between parcels, from its next build. Its parcels, the lip's water, are untouched. */
  setSubdivisions(subdivisions: number): void {
    if (subdivisions === this.subdivisions) return;
    this.subdivisions = subdivisions;
    this.built.count = -1;
  }

  /** `direction` points toward the sun; `radiance` is the sun light's colour × intensity (the Rich lip). */
  setSun(direction: Vector3, radiance: Color): void {
    applySun(this.richUniforms, direction, radiance);
    const sun = this.richUniforms.waterSunRadiance.value as Color;
    sun.setRGB(sun.r * hourLipSun.x, sun.g * hourLipSun.y, sun.b * hourLipSun.z);
  }

  /** The spot's water optics (the Rich lip's body and the light through it). */
  setOptics(optics: WaterOptics): void {
    applyOptics(this.richUniforms, optics);
    (this.classicSlabMaterial.uniforms.slabAttenuation.value as Vector3).fromArray(beamAttenuation(optics));
  }

  /**
   * Rebuild the sheet from `count` parcels of a snapshot, with columns `width` m wide. At a swept spot (`splashOnly`) the
   * barrel draws the jet, so the sheet is the splash-ups' alone (the Padang Padang spec, Part B, PR 5; the advisor,
   * 2026-10-01): drawn in Rich as at every spot, and so nothing in Classic.
   */
  update(parcels: Float32Array, count: number, width: number, splashOnly = false): void {
    if (splashOnly) {
      if (this.splashes.length < count * LIP_STRIDE) this.splashes = new Float32Array(count * LIP_STRIDE);
      let kept = 0;
      for (let i = 0; i < count; i += 1) {
        if (parcels[i * LIP_STRIDE + 8] !== 1) continue;
        this.splashes.set(parcels.subarray(i * LIP_STRIDE, (i + 1) * LIP_STRIDE), kept * LIP_STRIDE);
        kept += 1;
      }
      parcels = this.splashes;
      count = kept;
    }
    if (this.drops) this.drops.mesh.visible = false;
    // A slab drawn for a thrown sheet before (`showTriangles`) gives way to the look's own material.
    const base = this.currentLook === 'rich' ? this.richMaterial : this.classicMaterial;
    if (this.mesh.material !== base) this.mesh.material = base;
    // The page draws several frames per snapshot: rebuild only when the parcels changed.
    let sum = 0;
    for (let k = 0; k < count * LIP_STRIDE; k += 1) sum += parcels[k];
    if (parcels === this.built.parcels && count === this.built.count && sum === this.built.sum) return;
    this.built = { parcels, count, sum };
    if (this.currentLook === 'rich') {
      const lip = buildRichLipSheet(parcels, count, width, this.subdivisions);
      const geometry = this.mesh.geometry;
      geometry.setAttribute('position', new BufferAttribute(lip.positions, 3));
      geometry.setAttribute('normal', new BufferAttribute(lip.normals, 3));
      geometry.setAttribute('foam', new BufferAttribute(lip.foam, 1));
      geometry.setAttribute('thickness', new BufferAttribute(lip.thickness, 1));
      geometry.setIndex(new BufferAttribute(lip.indices, 1));
      return;
    }
    const sheet = buildLipSheet(parcels, count, width);
    const geometry = this.mesh.geometry;
    geometry.setAttribute('position', new BufferAttribute(sheet.positions, 3));
    geometry.setAttribute('foam', new BufferAttribute(sheet.foam, 1));
    geometry.setIndex(new BufferAttribute(sheet.indices, 1));
    if (sheet.indices.length > 0) geometry.computeVertexNormals();
  }

  /** The thrown sheet's last build, ms (the cost report). */
  thrownBuildMs = 0;

  /**
   * The thrown lip's sheet (the Wave Pool's Thrown lip; `ThrownLip.writeSheet`): its `count` points (x, y, z and thickness,
   * `stride` floats each) and `triangleCount` triangles, drawn as they are, the very triangles the rider meets. No foam
   * by age. For a peeling wave the foam attribute carries the physical closure of the pocket.
   */
  showTriangles(points: Float32Array, count: number, stride: number, triangles: Uint32Array, triangleCount: number,
    seaTime = 0, wave?: Pick<PoolWave, 'closureAt'> & Partial<Pick<PoolWave, 'focus' | 'tube'>>): void {
    // `?lipShade=slab`: the thrown sheet as a slab of the spot's water; off, the look's own material, as before.
    const rich = this.currentLook === 'rich';
    const shown = this.slab ? (rich ? this.richSlabMaterial : this.classicSlabMaterial) : (rich ? this.richMaterial : this.classicMaterial);
    if (this.mesh.material !== shown) this.mesh.material = shown;
    let sum = this.fray ? triangleCount + seaTime : triangleCount;
    for (let k = 0; k < count * stride; k += 1) sum += points[k];
    if (points === this.built.parcels && count === this.built.count && sum === this.built.sum) return;
    const started = performance.now();
    this.built = { parcels: points, count, sum };
    const positions = new Float32Array(count * 3);
    const thickness = new Float32Array(count);
    for (let i = 0; i < count; i += 1) {
      positions[3 * i] = points[i * stride];
      positions[3 * i + 1] = points[i * stride + 1];
      positions[3 * i + 2] = points[i * stride + 2];
      thickness[i] = points[i * stride + 3];
    }
    const foam = new Float32Array(count);
    if (this.fray && wave) {
      updatePoolShade(wave, points, count, stride);
      // The crest is the final row of each station. Evaluate its wave once,
      // including when consecutive stations belong to different pulses.
      for (let first = 0; first < count; first += POOL_CURL_ROWS) {
        const end = Math.min(count, first + POOL_CURL_ROWS);
        const crest = 3 * (end - 1);
        foam.fill(wave.closureAt(positions[crest], positions[crest + 2], seaTime), first, end);
      }
    }
    const geometry = this.mesh.geometry;
    geometry.setAttribute('position', new BufferAttribute(positions, 3));
    geometry.setAttribute('foam', new BufferAttribute(foam, 1));
    geometry.setAttribute('thickness', new BufferAttribute(thickness, 1));
    geometry.setIndex(new BufferAttribute(triangles.slice(0, triangleCount * 3), 1));
    if (triangleCount > 0) geometry.computeVertexNormals();
    else geometry.setAttribute('normal', new BufferAttribute(new Float32Array(count * 3), 3));
    if (this.fray && rich) {
      shadeLipEdge(geometry, seaTime, wave?.tube?.forward);
      if (!this.drops) {
        this.drops = new LipDrops();
        this.drops.fine = this.liveFoam;
        this.mesh.add(this.drops.mesh);
      }
      this.drops.setRun(this.run ? wave?.tube : undefined);
      this.drops.update(geometry, seaTime);
    } else geometry.deleteAttribute('lipEdge');
    this.thrownBuildMs = performance.now() - started;
  }

  dispose(): void {
    this.drops?.dispose();
    this.mesh.geometry.dispose();
    this.classicMaterial.dispose();
    this.richMaterial.dispose();
    this.classicSlabMaterial.dispose();
    this.richSlabMaterial.dispose();
  }
}
