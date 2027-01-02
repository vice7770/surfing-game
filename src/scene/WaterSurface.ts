import { POCKET_FLOATS, PocketMap } from '../wave/pocketMap';
import { createPocketUniforms, uploadPocket, withPocketWater } from './water/pocketGlsl';
import { DeepBands } from './water/deepBands';
import { CALM, CALM_TILE, FOAMY, UNDER, CalmBlocks, CalmTiles, withCalmWater, type CalmView } from './water/calmWater';
import { DeepRows, createDeepMaterial, createOwnMaterial, deepCoarseRows, deepEverywhere, deepPatchRows, drawnWithNormals, followMaterial } from './water/deepWater';
import { createSteepUniforms, withSteepGroove, withSteepMood, withSteepPart, withSteepWater } from './water/steepGlsl';
import { WALL_CALM, WALL_WHITE, withPlainWall } from './water/wallTiles';
import { SteepStripMesh } from './SteepStripMesh';
import { keepCompiledUniforms } from './water/keptUniforms';
import {
  BufferGeometry,
  type Camera,
  Color,
  DataTexture,
  DoubleSide,
  FloatType,
  type GeometryGroup,
  LinearFilter,
  Mesh,
  MeshPhysicalMaterial,
  NearestFilter,
  PlaneGeometry,
  RedFormat,
  RGBAFormat,
  RGFormat,
  Uint8BufferAttribute,
  UnsignedByteType,
  Vector2,
  Vector3,
  Vector4,
  type Matrix4,
  type Texture,
  type WebGLRenderer,
} from 'three';
import type { PoolWave } from '../wave/pool/PoolWave';
import { PoolShade, withPoolShade } from './water/poolShade';
import { PoolLanes, withPoolLight } from './water/poolLight';
import { withPoolBelow, withPoolLimbs } from './water/poolUnder';
import { withLiveShade } from './water/poolFoam';
import { POOL_PATCH_SIZE, PoolPatch, poolPatchSample, withPoolWater } from './water/poolPatch';
import { BeachRipples, beachRipplePars } from './water/beachRipples';
import type { WaterLook } from './water/waterLook';
import { sampleCubicHeight } from './water/cubicSurface';
import { foldGridX, waterFoldPars } from './water/waterFold';
import { devParam } from '../devTools';
import { RICH_FOAM, RICH_FOAM_FRESH, RICH_REFLECTION, RICH_WATER, richAerationFragmentPars, richAerationVertexPars, richBeginNormal, richBeginVertexNormal, richFragmentPars, richReflectionPars, richNormalFragment, richVertexHeight, richVertexSlopePars, waterCubicPars } from './water/richWaterGlsl';
import {
  PATCH_SIZE, PATCH_SPACING, createPatchGeometry, patchRect, richPatchDiscard, richPatchFragmentPars, richPatchVertexPars, type PatchRect,
} from './water/richPatch';
import { churnTexture, waterChurnPars } from './water/churnTexture';
import { horizonHazeUniforms } from './water/horizonHaze';
import { withRichHorizon } from './water/richHorizon';
import { rippleStrength, rippleTexture, waterRipplePars } from './water/rippleTexture';
import { CLASSIC_ROUGHNESS, RICH_BASE_ROUGHNESS, waterSpecularPars } from './water/specular';
import { waterStreakPars } from './water/streaks';
import { packTubeTextures, tubeColumnCount, waterNoCarvePars, waterTubePars } from './water/tubeCarve';
import { TUBE_CAPACITY, TUBE_STRIDE, carveAt, carveGrid } from '../wave/tubeTable';
import { ROLLER_SLOTS, ROLLER_STRIDE } from '../wave/SpillingRoller';
import { classicRollerFoam, richRollerFoam, richRollerNormal, rollerCrestLight, rollerNormal, waterRollerPars } from './water/rollerGlsl';
import { rollerDrawnExtent } from './water/rollerLook';
import { WATER_BARREL_DISCARD, WATER_BARREL_FALLBACK_DISCARD, waterBarrelMaskPars } from './barrel/barrelMaskGlsl';
import { BARREL_FALLBACK_ORDER, configureBarrelCoverage, configureBarrelFallback } from './barrel/barrelFallback';
import { CoarseFallbackRows } from './barrel/fallbackRows';
import { causticLookupPars, createCausticUniforms, withCausticSun, type CausticSource, type CausticUniforms } from './CausticMap';
import { ShorelineFill, WetSandMemory } from './water/shoreline';
import { canyonChurnTexture, withCanyonFoam } from './water/canyonFoam';
import { foamPatternPars, foamTileTexture } from './foamPattern';
import { withThinFoam } from './water/thinFoam';
import { withFoamLace, withMatteLace, withMoodLace } from './foamLive/foamLace';
import { foamSnowKey, onFoamSnowChange, withFoamSnow } from './foamLive/foamSnow';
import { withSteepLace } from './foamLive/steepLace';
import { withSeeThrough } from './water/seeThrough';
import { DEFAULT_WATER_CHOP, chopFieldUniforms, waterChopMomentPars, waterChopNormal, waterChopPars } from './waterChop';
import { glitterProgramKey, glitterUniforms, onGlitterChange, richGlitterLights, waterGlitterPars } from './water/glitter';
import { foamFreshMode, foamFreshProgramKey, onFoamFreshChange, waterFoamFreshPars } from './water/foamFreshness';
import { foamSlideProgramKey, onFoamSlideChange, withFoamSlide } from './water/foamSlide';
import { foamAlbedoBubbles, foamAlbedoColour, foamAlbedoOn, foamAlbedoPars, foamAlbedoProgramKey, onFoamAlbedoChange, withFoamAlbedo } from './water/foamAlbedo';
import { onRockBedChange, rockBedMode, rockBedProgramKey, withRockBed } from './water/rockBed';
import { withNormalGuard } from './water/tubeLook';
import { richBodyGain } from './water/waterLight';
import { LOOK_SWITCH_NAMES, lookSwitchKey, lookSwitchState, lookTuneUniforms, onLookSwitchChange, seeThroughKey, seeThroughSmooth } from './water/lookSwitches';
import { applyGlowOptics, faceGlowUniforms, withFaceGlow } from './water/waterGlow';
import { applyBedDetail, bedDetailUniforms, withBedDetail } from './water/bedDetail';
import { applyBedFade, bedFadeMode, bedFadeProgramKey, bedFadeUniforms, onBedFadeChange, withBedFade } from './water/bedFade';
import { onRippleKeepChange, rippleKeepProgramKey, withRippleKeep } from './water/rippleKeep';
import { onSteadyMediumChange, steadyMedium, steadyMediumProgramKey, withCornerSlope } from './water/steadyMedium';
import { farWaterOn, farWaterProgramKey, farWaterUniforms, onFarWaterChange, withFarWater } from './water/farWater';
import { barEdgeProgramKey, onBarEdgeChange, withSoftBarEdges } from './water/barEdge';
import { withWaterFaceStreaks } from './water/faceStreaks';
import { faceLightOn, faceLightProgramKey, faceLightUniforms, onFaceLightChange, withFaceLight, withoutStreakSlopes } from './water/faceLight';
import { TUBE_SHADE_LIGHT, tubeShadeHangs, withTubeShade } from './water/tubeShade';
import { withMoodMap } from './water/moodMap';
import { MOOD_MIRROR, onWaterMoodChange, waterMood, waterMoodProgramKey, withWaterMood } from './water/waterMood';
import { withHourFoam } from './water/hourTints';
import { withRiderLimbs } from './character/riderLight';
import { withSoftGlint } from './water/glintEdge';
import { boardGroove, boardGrooveProgramKey, grooveMaterial, onBoardGrooveChange, uploadGroove, withBoardGroove, type BoardGrooveView } from './water/boardGrooveGlsl';
import { GroovePatch, groovePatchUniforms } from './water/groovePatch';
import { paddleMaterial, withPaddleWater, withPoolPaddle } from './water/paddleWaterGlsl';
import type { PaddleWaterView } from './water/paddleWaterView';
import { TILE_STRIP, WaterTiles } from './water/waterTiles';
import { denseLookOn, foamLookProgramKey, laceLookOn, lightLookOn, onFoamLookChange, waterChurnFreshGlsl, withDenseChurn, withFoamLight } from './water/foamLook';
import {
  CLASSIC_FOAM, WATER_BODY_GAIN, WATER_IOR, applyOptics, applySun, createOpticsUniforms, waterBodyFragment, waterCrestPars, waterOpticsPars, withFacingNormal, type WaterOptics,
} from './waterOptics';

/** The look switches only the Rich program reads; `?seeThrough=on` keys either look, and only once its layer is given. */
const RICH_LOOK_SWITCHES = LOOK_SWITCH_NAMES.filter((name) => name !== 'seeThrough');

export { foldGridX, foldSignX, waterFoldPars } from './water/waterFold';

export interface SurfaceGrid {
  xMin: number;
  zMin: number;
  spacing: number;
  nx: number;
  nz: number;
}

/**
 * CPU mirror of `waterHeightAt` in the vertex shader. `data` holds (height, foam)
 * pairs per grid node, and the lookup repeats InteractiveWaterField's bilinear
 * sampling, so the displaced mesh matches the height the board samples. Across
 * shore it is 0 off the grid; along shore the grid is mirrored past its side
 * edges (`foldGridX`), as the drawn water continues there.
 */
export function sampleSurfaceHeight(data: Float32Array, grid: SurfaceGrid, x: number, z: number): number {
  const gx = foldGridX((x - grid.xMin) / grid.spacing, grid.nx);
  const gz = (z - grid.zMin) / grid.spacing;
  if (gz < 0 || gz >= grid.nz - 1) return 0;
  const x0 = Math.min(grid.nx - 2, Math.floor(gx));
  const z0 = Math.floor(gz);
  const tx = gx - x0;
  const tz = gz - z0;
  const i = (z0 * grid.nx + x0) * 2;
  const row = grid.nx * 2;
  const top = data[i] * (1 - tx) + data[i + 2] * tx;
  const bottom = data[i + row] * (1 - tx) + data[i + row + 2] * tx;
  return top * (1 - tz) + bottom * tz;
}

/** The foam channel of the same (height, foam) pairs, bilinear, 0 off the grid across shore and mirrored along it (the lab's Follow, spec L1). */
export function sampleSurfaceFoam(data: Float32Array, grid: SurfaceGrid, x: number, z: number): number {
  const gx = foldGridX((x - grid.xMin) / grid.spacing, grid.nx);
  const gz = (z - grid.zMin) / grid.spacing;
  if (gz < 0 || gz >= grid.nz - 1) return 0;
  const x0 = Math.min(grid.nx - 2, Math.floor(gx));
  const z0 = Math.floor(gz);
  const tx = gx - x0;
  const tz = gz - z0;
  const i = (z0 * grid.nx + x0) * 2 + 1;
  const row = grid.nx * 2;
  const top = data[i] * (1 - tx) + data[i + 2] * tx;
  const bottom = data[i + row] * (1 - tx) + data[i + row + 2] * tx;
  return top * (1 - tz) + bottom * tz;
}

/** CPU mirror of `waterBedAt` in the vertex shader: bilinear bed elevation from one value per node, clamped to the grid across shore and mirrored along it. */
export function sampleSurfaceBed(bed: Float32Array, grid: SurfaceGrid, x: number, z: number): number {
  const gx = foldGridX((x - grid.xMin) / grid.spacing, grid.nx);
  const gz = Math.min(grid.nz - 1, Math.max(0, (z - grid.zMin) / grid.spacing));
  const x0 = Math.min(grid.nx - 2, Math.floor(gx));
  const z0 = Math.min(grid.nz - 2, Math.floor(gz));
  const tx = gx - x0;
  const tz = gz - z0;
  const i = z0 * grid.nx + x0;
  const top = bed[i] * (1 - tx) + bed[i + 1] * tx;
  const bottom = bed[i + grid.nx] * (1 - tx) + bed[i + grid.nx + 1] * tx;
  return top * (1 - tz) + bottom * tz;
}

/** CPU mirror of the shader normal: the same central differences as InteractiveWaterField.sample(). */
export function sampleSurfaceNormal(data: Float32Array, grid: SurfaceGrid, x: number, z: number): Vector3 {
  const step = grid.spacing;
  const slopeX = (sampleSurfaceHeight(data, grid, x + step, z) - sampleSurfaceHeight(data, grid, x - step, z)) / (2 * step);
  const slopeZ = (sampleSurfaceHeight(data, grid, x, z + step) - sampleSurfaceHeight(data, grid, x, z - step)) / (2 * step);
  return new Vector3(-slopeX, 1, -slopeZ).normalize();
}

/** Height lookup shared by both shader stages: the field's own bilinear sampling (see `sampleSurfaceHeight`). */
export const waterHeightPars = /* glsl */ `
uniform sampler2D waterSurface;
uniform vec4 waterGrid;
uniform vec2 waterGridSize;
${waterFoldPars}
float waterHeightAt( vec2 xz ) {
  vec2 g = ( xz - waterGrid.xy ) / waterGrid.z;
  g.x = waterFoldX( g.x );
  if ( g.y < 0.0 || g.y >= waterGridSize.y - 1.0 ) return 0.0;
  ivec2 c = ivec2( floor( g ) );
  c.x = min( c.x, int( waterGridSize.x ) - 2 );
  vec2 t = g - vec2( c );
  float top = mix( texelFetch( waterSurface, c, 0 ).r, texelFetch( waterSurface, c + ivec2( 1, 0 ), 0 ).r, t.x );
  float bottom = mix( texelFetch( waterSurface, c + ivec2( 0, 1 ), 0 ).r, texelFetch( waterSurface, c + ivec2( 1, 1 ), 0 ).r, t.x );
  return mix( top, bottom, t.y );
}
`;

const beachDepthFragment = 'float beachWaterDepth = vWaterWorld.y - waterBedAt( vWaterWorld.xz );';

// Both water looks light the same slopes the sand reflection sees.
const beachNormalFragment = /* glsl */ `
  vec3 beachWave = beachWaveAt(vWaterWorld.xz, beachWaterDepth);
  normal = normalize(normal + mat3(viewMatrix) * vec3(-beachWave.x, 0.0, -beachWave.y) * 0.44);`;

// Applied after the active look has composed the drifting foam and breaking crest.
const beachWashFragment = /* glsl */ `
  // Keep the visible wash close to the true waterline: the water is opaque from 7.5 cm, with a little of its crest's
  // white over the last few centimetres (the shallows' see-through clarity was reverted at the owner's word).
  float beachWash = smoothstep( 0.008, 0.075, beachWaterDepth );
  float beachCrest = smoothstep( 0.18, 0.72, clamp( vWaterFoam, 0.0, 1.0 ) )
    * smoothstep( 0.0, 0.025, beachWaterDepth )
    * ( 1.0 - smoothstep( 0.055, 0.14, beachWaterDepth ) );
  float beachDepth = clamp( beachWaterDepth / 0.65, 0.0, 1.0 );
  float beachTransmission = ( 1.0 - beachDepth ) * ( 1.0 - beachDepth );
  float beachReflection = waterFresnel( waterViewCos );
  float beachOpen = 1.0 - clamp( waterCover, 0.0, 1.0 );
  // Drift fine bubbles with fast, shallow wash using the sea's foam texture.
  float beachRush = smoothstep( 0.15, 1.1, length( vWaterFlow ) ) * ( 1.0 - smoothstep( 0.035, 0.13, beachWaterDepth ) );
  float beachFoam = ( 1.0 - beachOpen ) * ( 1.0 - smoothstep( 0.10, 0.38, beachWaterDepth ) );
  float beachLace = waterFoamCover( vWaterWorld.xz * 3.0, vWaterFlow * 3.0,
    0.14 * beachRush + 0.34 * beachFoam, waterTime, 3.0 * max( waterFootprint.x, waterFootprint.y ) );
  diffuseColor.rgb = mix( diffuseColor.rgb, waterFoamColor, 0.55 * beachLace * beachOpen );
  // Open gaps in dense foam as it drains, including on the simple water look.
  float beachGaps = 0.85 * beachFoam * ( 1.0 - beachLace );
  float beachClear = ( 1.0 - beachReflection ) * beachGaps * ( 1.0 - 0.55 * beachLace );
  diffuseColor.a *= max( beachWash, 0.20 * beachCrest ) * ( 1.0 - beachTransmission * beachClear );`;

const beachImpactFragment = /* glsl */ `
  // A breaking little rim at impact. Keep the gaps in the foam and let
  // light catch the slopes even in the last few millimetres of wash.
  float impact = min(0.60, beachWave.z * (0.91 + 0.09 * beachLace));
  float glint = max(0.0, dot(beachWave.xy, waterV.xz));
  diffuseColor.rgb = mix(diffuseColor.rgb, waterFoamColor, min(1.0, 1.75 * impact));
  totalEmissiveRadiance += (0.72 * impact + 0.82 * glint) * waterFoamColor;
  diffuseColor.a += (1.0 - diffuseColor.a) * min(0.86, 1.22 * length(beachWave.xy) + 1.25 * impact);`;

const waterBedLookup = /* glsl */ `
// sampleSurfaceBed() in WaterSurface.ts.
float waterBedAt( vec2 xz ) {
  vec2 g = ( xz - waterGrid.xy ) / waterGrid.z;
  g = clamp( vec2( waterFoldX( g.x ), g.y ), vec2( 0.0 ), waterGridSize - 1.0 );
  ivec2 c = min( ivec2( floor( g ) ), ivec2( waterGridSize ) - 2 );
  vec2 t = g - vec2( c );
  float top = mix( texelFetch( waterBed, c, 0 ).r, texelFetch( waterBed, c + ivec2( 1, 0 ), 0 ).r, t.x );
  float bottom = mix( texelFetch( waterBed, c + ivec2( 0, 1 ), 0 ).r, texelFetch( waterBed, c + ivec2( 1, 1 ), 0 ).r, t.x );
  return mix( top, bottom, t.y );
}
`;

export const waterVertexPars = /* glsl */ `
${waterHeightPars}
uniform sampler2D waterBed;
uniform sampler2D waterFlow;
varying float vWaterDepth;
varying float vWaterFoam;
varying vec2 vWaterFlow;
varying vec3 vWaterWorld;

float waterFoamAt( vec2 xz ) {
  vec2 g = ( xz - waterGrid.xy ) / waterGrid.z;
  g = clamp( vec2( waterFoldX( g.x ), g.y ), vec2( 0.0 ), waterGridSize - 1.0 );
  ivec2 c = min( ivec2( floor( g ) ), ivec2( waterGridSize ) - 2 );
  vec2 t = g - vec2( c );
  float top = mix( texelFetch( waterSurface, c, 0 ).g, texelFetch( waterSurface, c + ivec2( 1, 0 ), 0 ).g, t.x );
  float bottom = mix( texelFetch( waterSurface, c + ivec2( 0, 1 ), 0 ).g, texelFetch( waterSurface, c + ivec2( 1, 1 ), 0 ).g, t.x );
  return mix( top, bottom, t.y );
}

vec2 waterFlowAt( vec2 xz ) {
  vec2 g = ( xz - waterGrid.xy ) / waterGrid.z;
  // Mirrored water runs the other way along shore.
  float mirrored = waterFoldSign( g.x );
  g = clamp( vec2( waterFoldX( g.x ), g.y ), vec2( 0.0 ), waterGridSize - 1.0 );
  ivec2 c = min( ivec2( floor( g ) ), ivec2( waterGridSize ) - 2 );
  vec2 t = g - vec2( c );
  vec2 top = mix( texelFetch( waterFlow, c, 0 ).rg, texelFetch( waterFlow, c + ivec2( 1, 0 ), 0 ).rg, t.x );
  vec2 bottom = mix( texelFetch( waterFlow, c + ivec2( 0, 1 ), 0 ).rg, texelFetch( waterFlow, c + ivec2( 1, 1 ), 0 ).rg, t.x );
  return mix( top, bottom, t.y ) * vec2( mirrored, 1.0 );
}

${waterBedLookup.trim()}
`;

// Replaces <beginnormal_vertex>: height, normal, depth and foam all come from
// the shared field textures instead of CPU-written vertex attributes.
const waterBeginNormal = /* glsl */ `
vec2 waterXZ = ( modelMatrix * vec4( position, 1.0 ) ).xz;
float waterHeight = waterHeightAt( waterXZ );
vec2 waterStepX = vec2( waterGrid.z, 0.0 );
vec2 waterStepZ = vec2( 0.0, waterGrid.z );
float waterSlopeX = ( waterHeightAt( waterXZ + waterStepX ) - waterHeightAt( waterXZ - waterStepX ) ) / ( 2.0 * waterGrid.z );
float waterSlopeZ = ( waterHeightAt( waterXZ + waterStepZ ) - waterHeightAt( waterXZ - waterStepZ ) ) / ( 2.0 * waterGrid.z );
vec3 objectNormal = normalize( vec3( -waterSlopeX, 1.0, -waterSlopeZ ) );
vWaterDepth = max( 0.0, waterHeight - waterBedAt( waterXZ ) );
vWaterFoam = waterFoamAt( waterXZ );
vWaterFlow = waterFlowAt( waterXZ );
`;

export const waterFragmentPars = /* glsl */ `
${waterHeightPars}
uniform vec3 waterFoamColor;
varying float vWaterDepth;
varying float vWaterFoam;
varying vec2 vWaterFlow;
${waterOpticsPars}
${waterCrestPars}
${waterChopPars}
${foamPatternPars}
${causticLookupPars}
`;


/** Supplies interleaved (height, foam) for every node of a uniform render grid. */
export interface SurfaceSource {
  readonly grid: SurfaceGrid;
  /** Stable while every value this source writes is unchanged; absent sources are read on every frame. */
  readonly revision?: unknown;
  /** Simulation clock that animates the shading-only wind chop, s. */
  readonly time: number;
  /** Interleaved (height, foam) per grid node; with `carve` false, the heights before the tubes cut them (G9). */
  write(data: Float32Array, carve?: boolean): void;
  /** G9: the flying tubes as a `tubeTable`, for the Rich water to cut itself; returns how many. */
  writeTubes?(into: Float32Array): number;
  /** The width of the columns the tubes are thrown in, m. */
  readonly tubeColumnWidth?: number;
  /** G9: the air breaking drove in, interleaved (void fraction, plume depth, m) per grid node, for the Rich water. */
  writeAeration?(data: Float32Array): void;
  /**
   * S3: the roller lenses' table at a spilling spot (`ROLLER_FIELD`, slot-major, 2 × `rollerColumns` × 8), for both
   * looks to draw the band; returns its columns. With it come the first column's centre x and the columns' width, m.
   */
  writeRoller?(into: Float32Array): number;
  readonly rollerColumns?: number;
  readonly rollerColumn0?: number;
  readonly rollerColumnWidth?: number;
  /** Changes whenever `writeBed` would write different values. */
  readonly bedRevision: number;
  /** Bed elevation per grid node, m (negative below datum). */
  writeBed(data: Float32Array): void;
  /**
   * A rock floor's cover of the bed per grid node, 0 sand, 1 rock, past 1 darker rock, for the water to draw the rock in
   * its own albedo (`rockBed.ts`); without it the bed is the spot's one albedo. Written with the bed (`bedRevision`).
   */
  writeBedCover?(data: Float32Array): void;
  /** Interleaved surface current (u, w) per grid node, m/s; without it the foam pattern stands still. */
  writeFlow?(data: Float32Array): void;
  /**
   * The Canyon's steep pocket (`?canyonPocket=on`): its lanes (`POCKET_FLOATS`, `PocketMap`). With it the water is drawn
   * through the map: each vertex moved across shore, each pixel's normal carried through it (`pocketGlsl.ts`).
   */
  writePocket?(into: Float32Array): void;
  /**
   * The Canyon's steep face (`?canyonFace=steep`): its lanes (`STEEP_FLOATS`, `SteepMap`). With it the Rich water leaves a
   * hole where the map moves it, and a strip of its own is drawn there (`SteepStripMesh`, `steepGlsl.ts`).
   */
  writeSteep?(into: Float32Array): void;
  /** Its bodies sample a Catmull-Rom surface over the render nodes (`PhysicalSurfWater`), which the Rich look draws (G8). */
  readonly cubic?: boolean;
}

export class WaterSurface {
  readonly mesh: Mesh<PlaneGeometry, MeshPhysicalMaterial>;
  /** G8: the dense patch drawn where the camera looks, in the Rich look (a child of `mesh`, same material). */
  readonly patch: Mesh<BufferGeometry, MeshPhysicalMaterial>;
  /** Interleaved (height, foam) per grid node, uploaded as an RG float texture for each new snapshot. */
  surfaceData: Float32Array;
  /**
   * The Canyon foam engine's hand on what is about to be drawn (`?foamEngine=on`): the foam per node and the fresh
   * air per node, white under its pieces. Absent without it.
   */
  foamTone?: (surface: Float32Array, air: Float32Array, grid: SurfaceGrid) => void;
  /** Bed elevation per grid node, uploaded only when the source's bed changes. */
  bedData: Float32Array;
  /** Interleaved surface current (u, w) per grid node for the foam pattern; zero for sources without one. */
  flowData: Float32Array;
  private texture: DataTexture;
  /**
   * The heights before the tubes cut them, for the edge band (`keepRawHeights`): kept only where the water is carved on
   * the CPU (Classic) and a tube is in the table; otherwise `waterSurfaceRaw` is the drawn texture itself.
   */
  private keepRaw = false;
  private rawData = new Float32Array(1);
  private rawTexture = WaterSurface.createBedTexture(this.rawData, { xMin: 0, zMin: 0, spacing: 1, nx: 1, nz: 1 });
  private bedTexture: DataTexture;
  /** The rock's cover per grid node, and the bed texture's texels, (height, cover) interleaved, where the source has one. */
  private bedCover?: { cover: Float32Array; texels: Float32Array };
  /** The rock floor compiled in (`rockBed.ts`): only where the source's bed has a cover, so every other spot's program is today's. */
  private rockBedEnabled = false;
  private flowTexture: DataTexture;
  /** G9: (void fraction, plume depth) per grid node, for the Rich churn and plume. */
  private aerationData: Float32Array;
  private aerationTexture: DataTexture;
  /** G9: the source's flying tubes, and their GPU layout (`packTubeTextures`). */
  private readonly tubeTable = new Float32Array(TUBE_CAPACITY * TUBE_STRIDE);
  private readonly tubeTexels = new Float32Array(3 * 4 * TUBE_CAPACITY);
  private readonly tubeTexture = new DataTexture(this.tubeTexels, 3, TUBE_CAPACITY, RGBAFormat, FloatType);
  private tubeColumnData = new Float32Array(2);
  private tubeColumnTexture = new DataTexture(this.tubeColumnData, 1, 1, RGFormat, FloatType);
  private flowSource?: SurfaceSource;
  private flowFrames = 0;
  private flowDataRevision = -1;
  private bedSource?: SurfaceSource;
  private bedRevision = Number.NaN;
  private dataRevision = 0;
  private written?: {
    source: SurfaceSource; revision: unknown; time: number; bedRevision: number; look: WaterLook;
    xMin: number; zMin: number; spacing: number; nx: number; nz: number; tubeWidth: number | undefined;
  };
  private readonly uniforms: Record<string, { value: unknown }>;
  private detailedFoam = true;
  private canyonOptics = false;
  private canyonFoam = false;
  private laced = false;
  /** The Peeling tube's water under live pieces (`setPoolFoam`): the Canyon's flat foam on it, and their lace. */
  private poolFoam = false;
  private currentLook: WaterLook = 'classic';
  private beachShoreline: false | 'walk' | 'surf' = false;
  readonly beachRipples = new BeachRipples();
  /** `?waterNormals=vertex`: retain cubic displacement, interpolate its vertex slopes for shading. */
  private vertexNormals = devParam('waterNormals') === 'vertex';
  private poolPatch?: PoolPatch;
  private readonly poolShade = new PoolShade();
  /** `?poolSea=light`: the machine's cross-sections, for the light in the wave (`poolLight.ts`). */
  private readonly poolLanes = new PoolLanes();
  private poolTime = 0;
  /** `?poolSea`: only the pool's water in the camera's view is drawn (`waterTiles.ts`); on no other sea. */
  private poolTiles?: { coarse: WaterTiles; patch: WaterTiles };
  /** The swept barrel's seam keeps at least 1 m precision when the height field is rendered more coarsely. */
  private barrelEnabled = false;
  private barrelScreenFallback = false;
  private fallbackMesh?: Mesh<BufferGeometry, MeshPhysicalMaterial>;
  private fallbackRows?: CoarseFallbackRows;
  private fallbackPatch?: Mesh<BufferGeometry, MeshPhysicalMaterial>;
  private fallbackSourceVersion = -1;
  /** The ride's deep water, solid and drawn first (`deepWater.ts`): the coarse water's rows and the patch's, made on first use. */
  private deep?: { coarse: DeepRows; patch: DeepRows; calm: MeshPhysicalMaterial[]; version: number; revision: number; placed: string };
  /** The deep water's calm tiles in a program of their own (`calmWater.ts`); off draws them all with the whole one: the same picture, dearer. */
  calmApart = true;
  private calm?: { blocks: CalmBlocks; coarse: CalmTiles; patch: CalmTiles; nx: number; nz: number };
  /** Only the deep rows in the camera's view are drawn (`deepBands.ts`); off draws them all: the same picture, dearer. */
  bandsInView = true;
  private bands?: DeepBands;
  /** The draw the bands or the tiles were chosen for last. */
  private looked?: { pass: number; camera: Camera };
  /** Off draws the whole ride's water see-through again: the same picture, dearer (to hold one against the other). */
  deepFirst = true;
  /** Off draws the steep face see-through where its water is deep too: the same picture, dearer. */
  wallFirst = true;
  /** The steep face in tiles, each with the program that fits what lies on it (`wallTiles.ts`), where the sea is so (`calmApart`); off draws each wave whole. Off: over thin water the tiles and the sea still change places in the order of drawing; the cure comes with `claude/m1-for-next-build-4`. */
  wallApart = true;
  /** The `dataRevision` the strip's waves were last sounded at (`SteepStripMesh.sound`). */
  private sounded = -1;
  /** The `dataRevision` the calm water's blocks were read at, and the strip's tiles. */
  private readonly read = { blocks: -1, tiles: -1 };
  /** The draw the strip's tiles were chosen for last. */
  private wallLooked?: { pass: number; camera: Camera };
  private maskGrid: SurfaceGrid;
  private barrelMaskData: Uint8Array;
  private barrelMaskTexture: DataTexture;
  /**
   * S3: the roller lenses' table at a spilling spot, uploaded as is (`ROLLER_FIELD`: one row per slot, two RGBA texels
   * per column), in both looks; the band's chunk is compiled in only where the source has one, so every other spot's
   * program is today's byte for byte.
   */
  private rollerEnabled = false;
  /** The Canyon's steep pocket: compiled in only over a source that has it, so every other program is today's byte for byte. */
  private pocketEnabled = false;
  private readonly pocketData = new Float32Array(POCKET_FLOATS);
  private readonly pocketMap = new PocketMap(this.pocketData);
  private readonly pocketUniforms = createPocketUniforms();
  /** The Canyon's steep face: a strip only over a source that has it, so every other program is today's byte for byte. */
  private readonly steepUniforms = createSteepUniforms();
  /**
   * `steepShown` for the sea's own programs: 0 too for a camera whose picture holds none of a strip's water, or every pixel of the sea would ask for a hole that
   * cannot be there. Theirs alone: the foam's pieces move on the wall while nobody looks at it, and must go on knowing it.
   */
  private readonly steepSeen = { value: 0 };
  private strip?: SteepStripMesh;
  /** Whether the program that is made now is the strip's (`ofWall`). For the look the water has (`makeWall`): whether the sea has been drawn in it, and the strip's materials that have. */
  private readonly wall = { own: false, version: -1, sea: false, made: new Set<object>() };
  private rollerData = new Float32Array(ROLLER_SLOTS * ROLLER_STRIDE);
  private rollerTexture = new DataTexture(this.rollerData, ROLLER_STRIDE / 4, ROLLER_SLOTS, RGBAFormat, FloatType);
  private readonly rollerExtent = { low: 1, high: 0 };
  /** Caustic map lighting the bed seen through the water (G5); off until a `CausticMap` draws into it. */
  readonly causticUniforms: CausticUniforms = createCausticUniforms();
  /** The waterline's fill of the dry nodes beside the water (shoreline.ts). */
  private readonly shoreline = new ShorelineFill();
  /** The sand the water wetted lately, per node, for the seabed to darken above the water (shoreline.ts). */
  private readonly wetSand = new WetSandMemory();
  private wetSandTexture: DataTexture;

  constructor(private source: SurfaceSource) {
    const grid = source.grid;
    this.surfaceData = new Float32Array(grid.nx * grid.nz * 2);
    this.texture = WaterSurface.createTexture(this.surfaceData, grid);
    this.bedData = new Float32Array(grid.nx * grid.nz);
    this.bedTexture = this.createBed(grid);
    this.flowData = new Float32Array(grid.nx * grid.nz * 2);
    this.flowTexture = WaterSurface.createTexture(this.flowData, grid);
    this.aerationData = new Float32Array(grid.nx * grid.nz * 2);
    this.aerationTexture = WaterSurface.createTexture(this.aerationData, grid);
    this.wetSand.reset(grid.nx * grid.nz);
    this.wetSandTexture = WaterSurface.createWetSandTexture(this.wetSand.bytes, grid);
    this.maskGrid = WaterSurface.createMaskGrid(grid);
    this.barrelMaskData = new Uint8Array(this.maskGrid.nx * this.maskGrid.nz);
    this.barrelMaskTexture = WaterSurface.createMaskTexture(this.barrelMaskData, this.maskGrid);
    this.uniforms = {
      waterSurface: { value: this.texture },
      waterSurfaceRaw: { value: this.texture },
      waterBed: { value: this.bedTexture },
      waterFlow: { value: this.flowTexture },
      waterFoamTile: { value: foamTileTexture() },
      waterFoamPattern: { value: 0 },
      waterGrid: { value: new Vector4(grid.xMin, grid.zMin, grid.spacing, 0) },
      waterGridSize: { value: new Vector2(grid.nx, grid.nz) },
      waterFoamColor: { value: foamAlbedoColour() },
      waterTime: { value: 0 },
      waterChop: { value: DEFAULT_WATER_CHOP },
      ...chopFieldUniforms,
      ...glitterUniforms,
      ...createOpticsUniforms(),
      ...this.causticUniforms,
      waterPatchRect: { value: new Vector4() },
      waterPatchActive: { value: 0 },
      waterRippleMap: { value: rippleTexture() },
      waterRippleStrength: { value: rippleStrength(DEFAULT_WATER_CHOP) },
      waterChurnMap: { value: churnTexture() },
      waterTubeMap: { value: this.tubeTexture },
      waterTubeColumns: { value: this.tubeColumnTexture },
      waterTubeColumn0: { value: 0 },
      waterTubeColumnWidth: { value: 1 },
      waterTubeCount: { value: 0 },
      waterAeration: { value: this.aerationTexture },
      waterWetSand: { value: this.wetSandTexture },
      waterReflection: { value: RICH_WATER.reflection },
      waterBarrelMask: { value: this.barrelMaskTexture },
      waterBarrelMaskActive: { value: 0 },
      waterBarrelScreenFallback: { value: 0 },
      waterBarrelGrid: { value: new Vector4(this.maskGrid.xMin, this.maskGrid.zMin, this.maskGrid.spacing, 0) },
      waterBarrelGridSize: { value: new Vector2(this.maskGrid.nx, this.maskGrid.nz) },
      waterRoller: { value: this.rollerTexture },
      waterRollerColumns: { value: 0 },
      waterRollerColumn0: { value: 0 },
      waterRollerColumnWidth: { value: 1 },
      waterRollerExtent: { value: new Vector2(1, 0) },
      // The steep pocket's lanes: the same objects for the water and the meshes it carries (declared only by pocket programs).
      ...this.pocketUniforms,
      // The steep face's lanes, as the pocket's (declared only by its programs).
      ...this.steepUniforms,
      // The Peeling tube's cross-sections, for the layer of what lies under its water (declared only by its programs).
      ...this.poolLanes.drawn,
      // Rich (the horizon plan): the haze toward the horizon, the same objects in every water program.
      ...horizonHazeUniforms,
      // \`?faceLight=midday\` (round G15): read only by its programs; here so a cached program finds it (see the compile).
      ...faceLightUniforms,
    };
    // One air–water interface: Fresnel from n = 1.333 (F0 = 0.020), no clearcoat.
    const material = new MeshPhysicalMaterial({
      color: '#ffffff',
      roughness: CLASSIC_ROUGHNESS,
      metalness: 0,
      ior: WATER_IOR,
      side: DoubleSide,
      flatShading: false,
    });
    configureBarrelCoverage(material);
    material.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, this.uniforms, this.poolShade.uniforms);
      // The roller's band, only at a spilling spot (S3), so every other spot's program is today's byte for byte.
      const roller = this.rollerEnabled;
      const walking = this.beachShoreline === 'walk';
      // Keep references stable when returning to a cached walking shader.
      // Only that shader declares or uploads the step uniforms.
      Object.assign(shader.uniforms, this.beachRipples.uniforms);
      const wash = this.beachShoreline ? beachWashFragment + (walking ? beachImpactFragment : '') : '';
      if (this.effectiveLook === 'rich') {
        const richNormal = richNormalFragment({ ripples: true, churn: true, vertexNormals: this.vertexNormals });
        // The foam's freshness (web-ocean plan, item 7); `?foamFresh=off` compiles today's foam, byte for byte.
        const fresh = foamFreshMode.on;
        const richFoam = fresh ? RICH_FOAM_FRESH : RICH_FOAM;
        // The foam's look after the 2026-10-21 playtest (`foamLook.ts`); `?foamLook=off` compiles today's foam.
        const dense = denseLookOn();
        // What whitewater reflects (C2 step 5i), from the bubble layers under the pixel with `=bubbles` (step 5j);
        // either value only, so every other program is today's byte for byte.
        const albedo = foamAlbedoOn();
        const bubbles = foamAlbedoBubbles();
        // `?farWater=band` (round G13b): the far water from its vertices' slopes, so it carries them as the diagnostic
        // vertex-normal path does (which draws all of it so, and takes no switch).
        const far = farWaterOn() && !this.vertexNormals;
        // `?steadyMedium=on`: all of the slope from there, but for the pocket's water, which moves it.
        const corners = far || (steadyMedium.on && !this.pocketEnabled);
        const slopePars = this.vertexNormals || corners || this.poolPatch ? `\n${richVertexSlopePars}` : '';
        // `?tubeShade=on` (round G1) everywhere but the peeling pool, whose water draws its own tube shade (`poolShade.ts`)
        // under the same names: both at once redeclare them, the program fails and the pool draws no water.
        const tubeShade = lookSwitchState.tubeShade && !this.poolPatch;
        // G8: the physics' Catmull-Rom surface, its normal per pixel.
        shader.vertexShader = shader.vertexShader
          .replace('#include <common>', `#include <common>\n${waterVertexPars}\n${richAerationVertexPars}\n${waterCubicPars}\n${this.barrelEnabled ? waterNoCarvePars : waterTubePars}\n${richPatchVertexPars}${slopePars}`)
          .replace('#include <beginnormal_vertex>', this.vertexNormals || corners || this.poolPatch ? richBeginVertexNormal : richBeginNormal)
          .replace('#include <begin_vertex>', richVertexHeight);
        shader.fragmentShader = shader.fragmentShader
          .replace('#include <common>', `#include <common>\nfloat waterCarve( vec2 xz, float surface );\n${waterFragmentPars}\n${waterCubicPars}\n${this.barrelEnabled ? waterNoCarvePars : waterTubePars}\n${richFragmentPars}\n${richAerationFragmentPars}\n${waterRipplePars}\n${waterSpecularPars}\n${waterGlitterPars}\n${waterChopMomentPars}\n${waterStreakPars}\n${waterChurnPars}${dense ? waterChurnFreshGlsl : ''}${fresh ? `\n${waterFoamFreshPars(foamFreshMode.streaks, laceLookOn())}` : ''}${albedo ? foamAlbedoPars() : ''}\n${richReflectionPars}\n${richPatchFragmentPars}${slopePars}${this.barrelEnabled ? `\n${waterBarrelMaskPars}` : ''}${roller ? `\n${waterRollerPars}` : ''}`)
          .replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>\n${richPatchDiscard}${this.barrelEnabled ? `\n${WATER_BARREL_DISCARD}` : ''}`)
          // The crest light marches through the carved surface (G9): through a tube's void, not water.
          .replace('float gap = waterHeightAt( p.xz ) - p.y;', 'float gap = waterCarve( p.xz, waterHeightAt( p.xz ) ) - p.y;')
          .replace('#include <normal_fragment_begin>', roller ? richRollerNormal(richNormal) : richNormal)
          .replace('#include <color_fragment>', '')
          .replace('#include <emissivemap_fragment>', roller ? rollerCrestLight(waterBodyFragment(true, true, richRollerFoam(richFoam) + wash)) : waterBodyFragment(true, true, richFoam + wash))
          .replace('#include <lights_fragment_maps>', tubeShade ? RICH_REFLECTION + TUBE_SHADE_LIGHT : RICH_REFLECTION)
          // The sun's glitter (item 5): the direct lights' specular from the slopes' covariance.
          .replace('#include <lights_physical_pars_fragment>', richGlitterLights(false));
        // Round G1 (`lookSwitches.ts`), each opt-in: the glow through the face, and the streaks on clean water.
        Object.assign(shader.uniforms, lookTuneUniforms);
        if (lookSwitchState.waterGlow) {
          Object.assign(shader.uniforms, faceGlowUniforms);
          shader.fragmentShader = withFaceGlow(shader.fragmentShader);
        }
        // `?faceLight=midday` (round G15) leaves the streaks' long stripes off the tank: its turned ripples draw the face.
        // With \`?faceLight=midday\` (round G15) the streaks keep their blur but draw no lines.
        if (lookSwitchState.faceStreaks) shader.fragmentShader = withoutStreakSlopes(withWaterFaceStreaks(shader.fragmentShader));
        // `?faceLight=midday` (round G15): the ripples along the crest in the face's frame, and no glow line on the rim.
        // Its uniform is in \`this.uniforms\` (every compile takes it): three keeps the uniforms of a material's last
        // compile, so a cached program the switch brings back must find it there too.
        if (faceLightOn()) shader.fragmentShader = withFaceLight(shader.fragmentShader);
        // `?tubeShade=on`: the thrown lip's shade on the water under it (`tubeShade.ts`), its light above.
        if (tubeShade) withTubeShade(shader);
        // Dense foam churns as fresh whitewater does, its air gone or not (the foam look, item 4b).
        if (dense) shader.fragmentShader = withDenseChurn(shader.fragmentShader);
        // The light through foam kept to what the foam lets through (item 4b): after the dense churn, whose freshness
        // the glow does not take.
        if (lightLookOn()) shader.fragmentShader = withFoamLight(shader.fragmentShader);
        // The foam's albedo from the sourced reflectances (step 5i), or from the bubble layers (step 5j), after every
        // other foam rewrite.
        if (albedo) shader.fragmentShader = withFoamAlbedo(shader.fragmentShader, bubbles);
        if (this.canyonFoam) shader.fragmentShader = withCanyonFoam(shader.fragmentShader, roller);
        // `?thinFoam=on` (round G5): aged foam as a thin layer over the water, after every other foam rewrite (the Canyon's included).
        if (lookSwitchState.thinFoam) shader.fragmentShader = withThinFoam(shader.fragmentShader);
        // `?foamEngine=on`: what its pieces leave on the water as lace, once they are there (`foamLace.ts`).
        if (this.laced && this.canyonFoam) shader.fragmentShader = withFoamLace(shader.fragmentShader);
        // The rock floor in its own albedo (the 2026-10-22 playtest), only where the bed has one.
        if (this.rockBedEnabled) withRockBed(shader, { surface: 'waterHeight', xz: 'waterXZ' });
        // `?bedDetail=on` (round G3): the bed's ripples or broken rock, after the rock floor, whose cover it reads.
        if (lookSwitchState.bedDetail) {
          Object.assign(shader.uniforms, bedDetailUniforms);
          shader.fragmentShader = withBedDetail(shader.fragmentShader, this.rockBedEnabled);
        }
        // `?causticSun=on` (round G4): the bed's light focusing only the direct sun's share, after the bed's detail.
        if (lookSwitchState.causticSun) shader.fragmentShader = withCausticSun(shader.fragmentShader);
        // `?bedFade=on` or `=flat` (round G8): the Canyon's bed out of sight with depth, after every rewrite of its light.
        if (bedFadeMode.value !== 'off') {
          Object.assign(shader.uniforms, bedFadeUniforms);
          shader.fragmentShader = withBedFade(shader.fragmentShader, bedFadeMode.value);
        }
        // `?rippleKeep=on` (round G9): the ripples' two phases summed at constant contrast; off, the program as it is.
        shader.fragmentShader = withRippleKeep(shader.fragmentShader);
        // The horizon plan: the haze toward the horizon, and the sky mirrored from the slopes' spread.
        if (this.poolPatch) withPoolShade(shader);
        withRichHorizon(shader);
        // `?tubeLook=merge` (ruling 10): no navy dashes where ripples tip the shading normal past the eye.
        shader.fragmentShader = this.withBeachShoreline(withNormalGuard(shader.fragmentShader));
        // Always, where the big-wave light doesn't bring its own cure: the pool's deep water is violet, and stood in dashes along every crest.
        if (!waterMood.on) shader.fragmentShader = withFacingNormal(shader.fragmentShader);
        // `?seeThrough=on` (round G6): the rider's layer mixed into the body colour, before the plume and the foam.
        this.withSeeThrough(shader, 'vWaterAir');
        // `?farWater=band` (round G13b): per pixel near the camera only, after every rewrite (the face glow's included).
        if (far) {
          Object.assign(shader.uniforms, farWaterUniforms);
          shader.fragmentShader = withFarWater(shader.fragmentShader);
        } else if (corners) shader.fragmentShader = withCornerSlope(shader.fragmentShader);
        // `?barEdge=soft` (round G13b, his A2): the colour's depth from a blurred, wandering bed; after the rock floor's line.
        shader.vertexShader = withSoftBarEdges(shader.vertexShader);
        if (this.poolPatch) {
          shader.vertexShader = shader.vertexShader.replace('float waterHeight = waterCubicSample.x;',
            poolPatchSample + 'float waterHeight = waterCubicSample.x;');
          shader.fragmentShader = withPoolWater(shader.fragmentShader, this.laced && this.canyonFoam, !!this.poolPatch.wave.tube);
          // Keep the coarse water's pixel normals away from the pool patch.
          shader.fragmentShader = shader.fragmentShader.replace('waterSurfaceSlope = waterSurfaceSample.yz;',
            'if ( vPatch > 1.5 ) waterSurfaceSample.yz = vWaterSurfaceSlope;\n  waterSurfaceSlope = waterSurfaceSample.yz;');
        }
        // `?canyonPocket=on`: the water drawn through the steep pocket's map, after every other rewrite.
        if (this.pocketEnabled) withPocketWater(shader);
        // `?canyonFace=steep`: the strip of the steep face, and its hole in the grids.
        if (this.strip) {
          withSteepWater(shader);
          if (!this.wall.own) shader.uniforms.steepShown = this.steepSeen;
        }
        // `?foamSlide=mixed`: no fine lines in the foam where the current turns round; off, the program as it is.
        shader.fragmentShader = withFoamSlide(shader.fragmentShader);
        // `?boardGroove=on`: the fine water round the board and the groove in it; off, the program as it is.
        withBoardGroove(shader);
        if (this.strip) withSteepGroove(shader);
        // `?waterMood=bold`: the light of a low sun, after every other rewrite; off, the program as it is.
        withWaterMood(shader, 'tank');
        // `?poolSea=light`: that light in the Peeling tube, whose wall is lit through the wave and whose floor through the lip.
        if (this.poolPatch && waterMood.on) {
          withPoolLight(shader, this.poolLanes);
          shader.fragmentShader = withPoolBelow(withPoolLimbs(shader.fragmentShader));
          if (this.laced && this.canyonFoam) shader.fragmentShader = withLiveShade(shader.fragmentShader, !!this.poolPatch.wave.tube);
        }
        // The live foam's lace mirrors next to nothing: the big-wave light's own rewrite of that line already says so.
        if (this.laced && this.canyonFoam) shader.fragmentShader = shader.fragmentShader.includes(MOOD_MIRROR) ? withMoodLace(shader.fragmentShader) : withMatteLace(shader.fragmentShader);
        if (this.strip) withSteepMood(shader);
        if (this.strip && this.laced && this.canyonFoam) shader.fragmentShader = withSteepLace(shader.fragmentShader);
        if (this.strip) withSteepPart(shader, this.wall.own);
        // `?moodHours=on`: the flat foam under the hour's sun and sky.
        withHourFoam(shader);
        // `?riderLight=sea`: the surfer's own light on a limb seen through the water.
        withRiderLimbs(shader);
        // `?glintEdge=soft`: at midday the sun's road ends on no straight crest of the wind chop.
        withSoftGlint(shader);
        // `?lightThrift=map`: that light from a map and not from the corners; the fine water round the board keeps its own.
        withMoodMap(shader, shader.vertexShader.includes('vGrooveKept'));
        // `?foamLight=snow`: the lace's lumps lit by the hour's sun and sky; off, the program as it is.
        if (this.laced && this.canyonFoam && !this.poolPatch) shader.fragmentShader = withFoamSnow(shader.fragmentShader);
        return;
      }
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', `#include <common>\n${waterVertexPars}`)
        .replace('#include <beginnormal_vertex>', waterBeginNormal)
        .replace('#include <begin_vertex>', 'vec3 transformed = vec3( position );\ntransformed.y = waterHeight;\nvWaterWorld = ( modelMatrix * vec4( transformed, 1.0 ) ).xyz;');
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', `#include <common>\n${waterFragmentPars}${roller ? `\n${waterRollerPars}` : ''}`)
        .replace('#include <normal_fragment_begin>', roller ? rollerNormal(waterChopNormal) : waterChopNormal)
        .replace('#include <color_fragment>', '')
        .replace('#include <emissivemap_fragment>', roller ? rollerCrestLight(waterBodyFragment(true, true, classicRollerFoam(CLASSIC_FOAM) + wash)) : waterBodyFragment(true, true, CLASSIC_FOAM + wash));
      // The swept barrel's seam, only at a swept spot, so every other spot's program is today's byte for byte.
      if (this.barrelEnabled) {
        shader.fragmentShader = shader.fragmentShader
          .replace(`#include <common>\n${waterFragmentPars}`, `#include <common>\n${waterFragmentPars}\n${waterBarrelMaskPars}`)
          .replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>\n${WATER_BARREL_DISCARD}`);
      }
      if (this.rockBedEnabled) withRockBed(shader, { surface: 'waterHeight', xz: 'waterXZ' });
      shader.fragmentShader = this.withBeachShoreline(withFacingNormal(withNormalGuard(shader.fragmentShader)));
      // `?seeThrough=on` (round G6): the one look switch the Classic water (the Low preset) reads too; it has no plume.
      this.withSeeThrough(shader, '0.0');
      if (this.pocketEnabled) withPocketWater(shader);
    };
    // Every uniform its programs were ever handed, so a cached program finds its own (`keptUniforms.ts`).
    keepCompiledUniforms(material);
    material.customProgramCacheKey = () => `breakline-water-surface-${this.effectiveLook}${this.canyonFoam ? '-canyon-foam' : ''}${this.laced && this.canyonFoam ? `-lace${this.poolPatch ? '' : foamSnowKey()}` : ''}${this.poolPatch && this.effectiveLook === 'rich' ? this.poolPatch.wave.tube ? '-pool-wave-run' : '-pool-wave' : ''}${this.barrelEnabled ? '-barrel' : ''}${this.rollerEnabled ? '-roller' : ''}${this.vertexNormals && this.effectiveLook === 'rich' ? '-vertex-normal' : ''}${this.effectiveLook === 'rich' ? `${glitterProgramKey()}${foamFreshProgramKey()}${foamLookProgramKey()}${foamAlbedoProgramKey()}${lookSwitchKey(RICH_LOOK_SWITCHES)}${bedFadeProgramKey()}${rippleKeepProgramKey()}${this.vertexNormals ? '' : farWaterProgramKey()}${steadyMediumProgramKey()}${barEdgeProgramKey()}${faceLightProgramKey()}${waterMoodProgramKey()}${boardGrooveProgramKey()}${foamSlideProgramKey()}` : ''}${this.seeThroughUniforms ? seeThroughKey() : ''}${rockBedProgramKey(this.rockBedEnabled)}${this.beachShoreline ? '-beach-shoreline-' + this.beachShoreline : ''}${this.pocketEnabled ? '-pocket' : ''}${this.strip ? (this.wall.own ? '-steep-wall' : '-steep') : ''}`;
    // The glitter's mode (Sea detail, or a dev switch) changes the Rich program.
    onGlitterChange(() => {
      if (this.effectiveLook === 'rich') material.needsUpdate = true;
    });
    onFoamFreshChange(() => {
      if (this.effectiveLook === 'rich') material.needsUpdate = true;
    });
    onSteadyMediumChange(() => {
      if (this.effectiveLook === 'rich') material.needsUpdate = true;
      // Its tiles with the next picture, not with the next sea.
      if (this.deep) this.deep.revision = -1;
    });
    onFoamSlideChange(() => {
      if (this.effectiveLook === 'rich') material.needsUpdate = true;
    });
    onFoamLookChange(() => {
      if (this.effectiveLook === 'rich') material.needsUpdate = true;
    });
    // Step 5i: the cap lives in the uniform (so every mesh sharing it takes it), the age in the Rich program.
    onFoamAlbedoChange(() => {
      this.tintFoam(this.foamWhite);
      if (this.effectiveLook === 'rich') material.needsUpdate = true;
    });
    onRockBedChange(() => this.refreshRockBed());
    onBedFadeChange(() => {
      if (this.effectiveLook === 'rich') material.needsUpdate = true;
    });
    onRippleKeepChange(() => {
      if (this.effectiveLook === 'rich') material.needsUpdate = true;
    });
    onFarWaterChange(() => {
      if (this.effectiveLook === 'rich' && !this.vertexNormals) material.needsUpdate = true;
    });
    onBarEdgeChange(() => {
      if (this.effectiveLook === 'rich') material.needsUpdate = true;
    });
    onFaceLightChange(() => {
      if (this.effectiveLook === 'rich') material.needsUpdate = true;
    });
    onWaterMoodChange(() => {
      if (this.effectiveLook === 'rich') material.needsUpdate = true;
    });
    onFoamSnowChange(() => {
      if (this.laced && this.canyonFoam && this.effectiveLook === 'rich') material.needsUpdate = true;
    });
    onBoardGrooveChange(() => {
      if (this.effectiveLook === 'rich') material.needsUpdate = true;
    });
    // Classic reads one switch (`?seeThrough=on`, or `=smooth`): it compiles again only when that one changes.
    let classicSeeThrough = seeThroughKey();
    onLookSwitchChange(() => {
      if (this.effectiveLook === 'rich' || classicSeeThrough !== seeThroughKey()) material.needsUpdate = true;
      classicSeeThrough = seeThroughKey();
    });
    this.mesh = new Mesh(WaterSurface.createGeometry(grid), material);
    this.refreshTubeColumns();
    this.refreshRoller();
    this.refreshPocket();
    this.refreshRockBed();
    this.mesh.frustumCulled = false;
    this.patch = new Mesh(createPatchGeometry(PATCH_SIZE, PATCH_SPACING), material);
    this.patch.frustumCulled = false;
    this.patch.visible = false;
    this.mesh.add(this.patch);
    // Both meshes place the patch, and say whether the coarse water gives way under it, from the camera about to draw
    // them, so the answer never depends on draw order.
    this.mesh.onBeforeRender = (renderer, _scene, camera) => {
      this.placePatch(camera, renderer);
      if (this.deep?.coarse.mesh.visible && !this.pocketEnabled) this.deep.coarse.lookAtRest(camera, this.source.grid);
      this.wall.sea = true;
      this.poolTiles?.coarse.look(this.mesh, camera);
    };
    this.patch.onBeforeRender = (renderer, _scene, camera) => {
      this.placePatch(camera, renderer);
      this.poolTiles?.patch.look(this.patch, camera);
    };
    this.mesh.onAfterRender = (renderer) => this.poolTiles?.coarse.rest(renderer);
    this.patch.onAfterRender = (renderer) => this.poolTiles?.patch.rest(renderer);
    this.update();
  }

  /** `?boardGroove=on`: the fine water round the board, made when a sea first asks for it. */
  private groovePatch?: GroovePatch;
  /** The water's material, once a pool has put the water round a paddler in it. */
  private poolPaddle?: MeshPhysicalMaterial;

  /** The groove to draw this picture (`PhysicalMode.groove`); nothing without the switch. `paddle`: the water round a lying surfer, on the same patch. */
  setBoardGroove(view: BoardGrooveView, paddle?: PaddleWaterView): void {
    if (paddle) {
      const was = paddle.drawn;
      paddle.drawn = paddle.wanted && paddle.asked && (boardGroove.on || !!this.poolPatch) && this.effectiveLook === 'rich' && !this.pocketEnabled;
      if (this.poolPatch && paddle.drawn) this.poolPaddle ??= paddleMaterial(this.mesh.material, withPoolPaddle, () => !!this.poolPatch && paddle.drawn);
      // It stands in the programs only while it is drawn.
      if (paddle.drawn !== was) for (const material of [this.poolPaddle, this.groovePatch?.mesh.material]) if (material) material.needsUpdate = true;
    }
    if (!boardGroove.on || this.effectiveLook !== 'rich' || this.pocketEnabled) {
      this.groovePatch?.clear(false);
      return;
    }
    if (!this.groovePatch) {
      const own = grooveMaterial(this.mesh.material);
      const fine = this.groovePatch = new GroovePatch(this.patch, paddle ? paddleMaterial(own, withPaddleWater, () => paddle.drawn) : own);
      fine.mesh.onBeforeRender = (renderer, _scene, camera) => {
        this.placePatch(camera, renderer);
        fine.drawn(camera);
      };
      this.mesh.add(this.groovePatch.mesh);
    }
    const line = paddle?.line(view) ?? view;
    if (line.count < 2) {
      this.groovePatch.clear(true);
      return;
    }
    this.groovePatch.lay(line);
    uploadGroove(view);
  }

  get grid(): SurfaceGrid {
    return this.source.grid;
  }

  /** Changes only when the drawn surface data is rewritten; the barrel can reuse its loft between snapshots. */
  get surfaceRevision(): number {
    return this.dataRevision;
  }

  /** The surface, bed, grid and sun uniforms a caustic pass refracts through: the objects this mesh renders from. */
  get causticSource(): CausticSource {
    return this.uniforms as unknown as CausticSource;
  }

  /**
   * Whether the light on the bed can be seen in the water over `rect`: not where all of it is deeper than the spot's bed
   * is seen through (`bedFade.ts`). The colour's depth is a mix of the water's own and a softer bed's that is asked only
   * from 1 m down (`barEdge.ts`): it stays past the fade's end wherever the water's own is 8 % past it.
   */
  bedLightSeen(rect: PatchRect): boolean {
    const gone = bedFadeUniforms.waterBedFade.value.y;
    if (this.effectiveLook !== 'rich' || bedFadeMode.value !== 'on' || !this.source.cubic || gone > 100) return true;
    if (this.pocketEnabled || this.poolPatch || this.barrelEnabled || this.uniforms.waterTubeCount.value !== 0) return true;
    return !deepEverywhere(this.surfaceData, this.bedData, this.source.grid, rect, 1.1 * gone);
  }

  /** Round G6's layer uniforms (`SeeThroughLayer.uniforms`), read by the water's program with `?seeThrough=on`. */
  private seeThroughUniforms?: Record<string, { value: unknown }>;

  /** Round G6: the layer the water reads with `?seeThrough=on` (its uniforms are bound when the program compiles). */
  useSeeThrough(uniforms: Record<string, { value: unknown }>): void {
    this.seeThroughUniforms = uniforms;
    // In the shared map too: three keeps the uniforms of the program it compiled last for a material, and a program it
    // takes back from its cache (the switch off, then on again) would otherwise bind the off program's map.
    if (uniforms) Object.assign(this.uniforms, uniforms);
  }

  /** `?seeThrough=on` (or `=smooth`, round G10) with a layer given: the program reads it; otherwise the program is untouched. */
  private withSeeThrough(shader: { uniforms: Record<string, { value: unknown }>; fragmentShader: string }, air: string): void {
    if (!lookSwitchState.seeThrough || !this.seeThroughUniforms) return;
    Object.assign(shader.uniforms, this.seeThroughUniforms);
    shader.fragmentShader = withSeeThrough(shader.fragmentShader, air, seeThroughSmooth.value);
  }

  /** Beam attenuation of the current water, m⁻¹ per channel (Beer–Lambert). */
  get attenuation(): { value: unknown } {
    return this.uniforms.waterAttenuation;
  }

  update(): void {
    this.refreshRoller();
    this.refreshPocket();
    this.refreshSteep();
    const source = this.source;
    const grid = source.grid;
    const revision = source.revision;
    const was = this.written;
    const changed = revision === undefined || !was || was.source !== source || was.revision !== revision
      || was.time !== source.time || was.bedRevision !== source.bedRevision || was.look !== this.effectiveLook
      || was.xMin !== grid.xMin || was.zMin !== grid.zMin || was.spacing !== grid.spacing
      || was.nx !== grid.nx || was.nz !== grid.nz || was.tubeWidth !== source.tubeColumnWidth;
    if (changed) {
      if (source !== this.bedSource || source.bedRevision !== this.bedRevision) {
        source.writeBed(this.bedData);
        if (this.bedCover && source.writeBedCover) {
          const { cover, texels } = this.bedCover;
          source.writeBedCover(cover);
          for (let i = 0; i < cover.length; i += 1) {
            texels[2 * i] = this.bedData[i];
            texels[2 * i + 1] = cover[i];
          }
        }
        this.bedSource = source;
        this.bedRevision = source.bedRevision;
        this.bedTexture.needsUpdate = true;
      }
      // The Rich water cuts the tubes itself, per vertex and per pixel (G9); everything else takes them carved.
      this.writeSurface(source, !(this.effectiveLook === 'rich' && source.writeTubes));
      // The waterline: the dry nodes beside the water carry its depth on, so its edge meets the sand along the shore's
      // own line, not the nodes' staircase (drawing only; see shoreline.ts).
      this.shoreline.fill(this.surfaceData, this.bedData, grid.nx, grid.nz);
      // The wet sand stays on its sand when the window slides along the shore.
      if (was && was.source === source && was.xMin !== grid.xMin && was.spacing === grid.spacing && was.nx === grid.nx && was.nz === grid.nz) {
        this.wetSand.shift(Math.round((grid.xMin - was.xMin) / grid.spacing), grid.nx);
        this.wetSandTexture.needsUpdate = true;
      }
      if (this.wetSand.update(this.surfaceData, this.bedData, source.time)) this.wetSandTexture.needsUpdate = true;
      this.updateTubes();
      this.updateRoller();
      if (this.pocketEnabled && source.writePocket) {
        source.writePocket(this.pocketData);
        uploadPocket(this.pocketUniforms, this.pocketData);
      }
      this.strip?.update(source.writeSteep!, this.effectiveLook === 'rich');
      if (this.effectiveLook === 'rich' && source.writeAeration) {
        source.writeAeration(this.aerationData);
        this.aerationTexture.needsUpdate = true;
      }
      this.foamTone?.(this.surfaceData, this.aerationData, grid);
      (this.uniforms.waterGrid.value as Vector4).set(grid.xMin, grid.zMin, grid.spacing, 0);
      this.refreshBarrelMaskGrid();
      this.uniforms.waterTime.value = source.time;
      this.mesh.position.set(grid.xMin + ((grid.nx - 1) * grid.spacing) / 2, 0, grid.zMin + ((grid.nz - 1) * grid.spacing) / 2);
      // The strip's places are the world's own.
      this.strip?.mesh.position.copy(this.mesh.position).negate();
      this.texture.needsUpdate = true;
      this.dataRevision += 1;
      this.written = {
        source, revision, time: source.time, bedRevision: source.bedRevision, look: this.effectiveLook,
        xMin: grid.xMin, zMin: grid.zMin, spacing: grid.spacing, nx: grid.nx, nz: grid.nz, tubeWidth: source.tubeColumnWidth,
      };
    }
    // The current changes slowly beside the 2 s flow-map period, so every other frame is enough.
    // Keep that display-frame cadence, but upload a held snapshot's current only once.
    if (source.writeFlow && (this.flowSource !== source || (this.flowFrames += 1) % 2 === 0)) {
      if (this.flowSource !== source || this.flowDataRevision !== this.dataRevision) {
        source.writeFlow(this.flowData);
        this.flowTexture.needsUpdate = true;
        this.flowDataRevision = this.dataRevision;
      }
    } else if (!source.writeFlow && this.flowSource !== source) {
      this.flowData.fill(0);
      this.flowTexture.needsUpdate = true;
    }
    this.flowSource = source;
    this.refreshFoamPattern();
    this.patch.receiveShadow = this.mesh.receiveShadow;
    this.syncBarrelFallback();
    this.syncDeepWater();
    this.makeWall();
  }

  /** The program of the steep face's strip (`withSteepPart`). */
  private readonly ofWall = <T>(make: () => T): T => {
    this.wall.own = true;
    try {
      return make();
    } finally {
      this.wall.own = false;
    }
  };

  /** The program as over a spot without the beach's wash. */
  private readonly withoutWash = <T>(make: () => T): T => {
    const mode = this.beachShoreline;
    this.beachShoreline = false;
    try {
      return make();
    } finally {
      this.beachShoreline = mode;
    }
  };

  /**
   * Which rows of the ride's and the walk's water are deep, after each snapshot. Only where the surface is the nodes' own cubic one: a
   * flying tube's carve, the steep pocket, the pool's wave and the swept barrel move it or cut it, and stay as they are.
   */
  private syncDeepWater(): void {
    const plain = this.deepFirst && this.beachShoreline !== false && this.effectiveLook === 'rich' && this.source.cubic === true
      && !this.pocketEnabled && !this.poolPatch && !this.barrelEnabled && this.uniforms.waterTubeCount.value === 0;
    if (plain && !this.deep) {
      const original = this.mesh.material;
      const place = (camera: Camera, renderer: WebGLRenderer) => this.placePatch(camera, renderer);
      const cells = Math.round(PATCH_SIZE / PATCH_SPACING);
      this.deep = {
        coarse: new DeepRows(this.mesh, createDeepMaterial(original, this.withoutWash), () => this.source.grid.nx - 1, () => this.source.grid.nz - 1, (camera, renderer) => {
          place(camera, renderer);
          if (this.deep?.coarse.tiles) return;
          // three asks before each piece: once a pass, or the list would change under the pieces still to come.
          const pass = renderer.info.render.frame;
          if (this.looked?.pass === pass && this.looked.camera === camera) return;
          this.looked = { pass, camera };
          this.bands?.look(camera, this.source.grid);
        }),
        patch: new DeepRows(this.patch, createDeepMaterial(original, this.withoutWash, richPatchDiscard), () => cells, () => cells, place),
        calm: ([[CALM, 'calm'], [UNDER, 'under'], [FOAMY, 'foamy']] as const).map(([kind, key]) => createDeepMaterial(original, this.withoutWash, richPatchDiscard, { key, tell: (shader) => withCalmWater(shader, kind) })),
        version: -1, revision: -1, placed: '',
      };
    }
    this.syncDeepRows(plain);
    // After them: the strip's tiles ask what is known of the calm water.
    this.syncWall(plain);
  }

  /** The steep face's strip: which of its waves, or of their tiles, are solid. */
  private syncWall(plain: boolean): void {
    const { strip } = this;
    if (!strip) return;
    const program = (kind?: typeof WALL_CALM | typeof WALL_WHITE) => createDeepMaterial(this.mesh.material, (make) => this.withoutWash(() => this.ofWall(make)), undefined,
      kind && { key: `plain-${kind}`, tell: (shader) => withPlainWall(shader, kind) });
    // Now, not at its first draw: three sorts solid from see-through before anything is drawn.
    strip.wear(this.mesh);
    if (plain && !strip.hard) strip.harden(program());
    if (this.sounded !== this.dataRevision) strip.sound(this.surfaceData, this.bedData, this.source.grid);
    this.sounded = this.dataRevision;
    const tiled = plain && this.wallFirst && this.wallApart && this.canBeCalm() && this.calm !== undefined && this.read.blocks === this.dataRevision;
    if (tiled) {
      if (!strip.isCut) strip.cut([program(WALL_CALM), program(WALL_WHITE)]);
      if (this.read.tiles !== this.dataRevision) strip.read(this.calm!.blocks, this.bedData, this.source.grid);
      this.read.tiles = this.dataRevision;
      this.wallLooked = undefined;
    }
    strip.draw(!plain || !this.wallFirst, tiled);
  }

  /** The solid rows of the sea and of its dense patch. */
  private syncDeepRows(plain: boolean): void {
    if (!this.deep) return;
    const { coarse, patch } = this.deep;
    coarse.mesh.visible = patch.mesh.visible = plain;
    if (!plain) {
      coarse.set(0);
      patch.set(0);
      this.deep.revision = -1;
      this.deep.placed = '';
      return;
    }
    const { nx, nz } = this.source.grid;
    coarse.mesh.receiveShadow = patch.mesh.receiveShadow = this.mesh.receiveShadow;
    if (this.deep.revision === this.dataRevision) return;
    this.deep.revision = this.dataRevision;
    if (this.bands?.nx !== nx || this.bands.nz !== nz) this.bands = new DeepBands(nx, nz);
    const rows = deepCoarseRows(this.surfaceData, this.bedData, nx, nz, this.bands.spans);
    if (this.canBeCalm()) {
      const thin = steadyMedium.on;
      if (this.calm?.nx !== nx || this.calm.nz !== nz || this.calm.patch.thin !== thin) {
        const cells = Math.round(PATCH_SIZE / PATCH_SPACING);
        this.calm = { blocks: new CalmBlocks({ nx, nz }), coarse: new CalmTiles(nx - 1, CALM_TILE.coarse, thin), patch: new CalmTiles(cells, CALM_TILE.patch, thin), nx, nz };
      }
      const { blocks } = this.calm;
      blocks.read(this.surfaceData, this.aerationData, this.bands.spans, rows);
      if (this.strip) blocks.markSteep(this.strip.lanes, this.source.grid);
      const { uniforms } = this;
      blocks.markRoller(this.rollerData, uniforms.waterRollerColumns.value as number, uniforms.waterRollerColumn0.value as number, uniforms.waterRollerColumnWidth.value as number, this.source.grid);
      coarse.tile(this.calm.coarse, this.deep.calm);
      patch.tile(this.calm.patch, this.deep.calm);
      this.read.blocks = this.dataRevision;
      coarse.set(rows);
      this.deep.placed = '';
      this.looked = undefined;
      return;
    }
    if (coarse.tiles) this.deep.placed = '';
    coarse.tile();
    patch.tile();
    coarse.set(rows);
    if (!this.bandsInView) {
      coarse.draw();
      return;
    }
    this.bands.set(rows);
    this.looked = undefined;
    coarse.draw(this.bands.pieces);
  }

  /** Whether calm water has a program of its own: where the foam is the lace, which says where there is none (`foamLace.ts`), and no lip shades the water. */
  private canBeCalm(): boolean {
    return this.calmApart && this.bandsInView && this.laced && this.canyonFoam && this.source.writeAeration !== undefined
      && !(lookSwitchState.seeThrough && !seeThroughSmooth.value) && !(lookSwitchState.tubeShade && tubeShadeHangs());
  }

  /** What stands in the calm water's way for `camera`: the rider's parts under the water, and the fine water round the board. */
  private calmView(camera: Camera): CalmView {
    const seen: CalmView = { camera };
    const layer = lookSwitchState.seeThrough ? this.seeThroughUniforms : undefined;
    if (layer) {
      const { width, height } = (layer.waterSeeThrough.value as Texture).image as { width: number; height: number };
      seen.under = { place: layer.waterSeeThroughPlace.value as Vector4, width, height, view: layer.waterSeeThroughView.value as Matrix4 };
    }
    if (this.groovePatch?.wanted) {
      const { groovePatchFrame: { value: { x, y } }, groovePatchHalf: { value: half } } = groovePatchUniforms;
      seen.board = { x, z: y, half: half.length() + 1 };
    }
    return seen;
  }

  /** The strip's tiles for the camera about to draw them: once a pass, or the list would change under the pieces still to come. */
  private lookAtWall(camera: Camera, renderer: WebGLRenderer): void {
    if (!this.strip?.tiled) return;
    const pass = renderer.info.render.frame;
    if (this.wallLooked?.pass === pass && this.wallLooked.camera === camera) return;
    this.wallLooked = { pass, camera };
    const { groovePatchFrame: { value: { x, y, z: cos, w: sin } }, groovePatchHalf: { value: half }, groovePatchActive } = groovePatchUniforms;
    this.strip.look({ camera, fine: groovePatchActive.value > 0.5 ? { x, z: y, cos, sin, across: half.x, along: half.y } : undefined }, this.wall.made);
  }

  /** The patch's deep rows where `rect` puts it, and the light the water has now: before each draw, from its camera. */
  private placeDeepWater(rect: PatchRect, camera: Camera, renderer: WebGLRenderer): void {
    if (!this.deep?.coarse.mesh.visible) return;
    const { coarse, patch } = this.deep;
    const original = this.mesh.material;
    const version = this.deep.version;
    followMaterial(coarse.material, original, version);
    for (const calm of this.deep.calm) followMaterial(calm, original, version);
    this.deep.version = followMaterial(patch.material, original, version);
    const placed = `${this.dataRevision} ${rect.x0} ${rect.z0} ${rect.x1} ${rect.z1}`;
    const cells = Math.round(PATCH_SIZE / PATCH_SPACING);
    const { grid } = this.source;
    if (placed !== this.deep.placed) {
      this.deep.placed = placed;
      patch.set(deepPatchRows(this.surfaceData, this.bedData, grid, rect, cells));
    }
    if (!this.calm || !coarse.tiles) return;
    // three asks before each piece: once a pass, or the list would change under the pieces still to come.
    const pass = renderer.info.render.frame;
    if (this.looked?.pass === pass && this.looked.camera === camera) return;
    this.looked = { pass, camera };
    const { blocks } = this.calm;
    const seen = this.calmView(camera);
    const target = renderer.getRenderTarget();
    seen.pixels = (camera.projectionMatrix.elements[5] * (target ? target.height : renderer.domElement.height)) / 2;
    this.calm.patch.look(blocks, grid, rect, cells, patch.deep, seen);
    const whole = { x0: grid.xMin, z0: grid.zMin, x1: grid.xMin + (grid.nx - 1) * grid.spacing, z1: grid.zMin + (grid.nz - 1) * grid.spacing };
    this.calm.coarse.look(blocks, grid, whole, grid.nz - 1, coarse.deep, { ...seen, patch: rect });
  }

  /**
   * Keep the heights before the tubes cut them as well (`waterSurfaceRaw`), for the edge band: past its mirror's reach it
   * draws the tank's crests uncut, as no mirrored lip covers their voids there.
   */
  keepRawHeights(on: boolean): void {
    if (on === this.keepRaw) return;
    this.keepRaw = on;
    this.uniforms.waterSurfaceRaw.value = this.texture;
    this.written = undefined;
  }

  /** The source's heights, cut by its tubes with `carve`; with `keepRawHeights`, the uncut heights kept beside them. */
  private writeSurface(source: SurfaceSource, carve: boolean): void {
    if (!(carve && this.keepRaw && source.writeTubes)) {
      source.write(this.surfaceData, carve);
      this.uniforms.waterSurfaceRaw.value = this.texture;
      return;
    }
    // The source's own carve, done here (`carveGrid`, as the source cuts them) so the uncut heights can be kept.
    source.write(this.surfaceData, false);
    const count = source.writeTubes(this.tubeTable);
    if (count === 0) {
      this.uniforms.waterSurfaceRaw.value = this.texture;
      return;
    }
    const grid = source.grid;
    const nodes = grid.nx * grid.nz;
    if (this.rawData.length !== nodes) {
      this.rawData = new Float32Array(nodes);
      this.rawTexture.dispose();
      this.rawTexture = WaterSurface.createBedTexture(this.rawData, grid);
    }
    for (let i = 0; i < nodes; i += 1) this.rawData[i] = this.surfaceData[2 * i];
    carveGrid(this.surfaceData, grid, this.tubeTable, count, source.tubeColumnWidth ?? grid.spacing);
    this.rawTexture.needsUpdate = true;
    this.uniforms.waterSurfaceRaw.value = this.rawTexture;
  }

  /** G9: lay the source's flying tubes out for the Rich shader, which cuts them itself; none otherwise. */
  private updateTubes(): void {
    const { source, uniforms } = this;
    if (!(this.effectiveLook === 'rich' && source.writeTubes)) {
      uniforms.waterTubeCount.value = 0;
      return;
    }
    const width = source.tubeColumnWidth ?? source.grid.spacing;
    const count = source.writeTubes(this.tubeTable);
    const packed = packTubeTextures(this.tubeTable, count, source.grid, width, this.tubeTexels, this.tubeColumnData);
    uniforms.waterTubeCount.value = packed.count;
    uniforms.waterTubeColumn0.value = packed.column0;
    uniforms.waterTubeColumnWidth.value = width;
    this.tubeTexture.needsUpdate = true;
    this.tubeColumnTexture.needsUpdate = true;
  }

  /** S3: the roller's table as drawn, in both looks: its columns, their place, and the rows the band can cover. */
  private updateRoller(): void {
    const { source, uniforms } = this;
    if (!this.rollerEnabled || !source.writeRoller) {
      uniforms.waterRollerColumns.value = 0;
      return;
    }
    const columns = source.writeRoller(this.rollerData);
    rollerDrawnExtent(this.rollerData, columns, this.rollerExtent);
    uniforms.waterRollerColumns.value = columns;
    uniforms.waterRollerColumn0.value = source.rollerColumn0 ?? 0;
    uniforms.waterRollerColumnWidth.value = source.rollerColumnWidth ?? 1;
    (uniforms.waterRollerExtent.value as Vector2).set(this.rollerExtent.low, this.rollerExtent.high);
    this.rollerTexture.needsUpdate = true;
  }

  /** The steep pocket's chunk follows the source (a program switch); without it the lanes are cleared. */
  private refreshPocket(): void {
    const on = this.source.writePocket !== undefined;
    if (on === this.pocketEnabled) return;
    this.pocketEnabled = on;
    this.pocketData.fill(0);
    uploadPocket(this.pocketUniforms);
    this.mesh.material.needsUpdate = true;
    this.written = undefined;
  }

  /** The steep face's strip follows the source (a program switch): made for a sea that has one, gone with it. */
  private refreshSteep(): void {
    const on = this.source.writeSteep !== undefined;
    if (on === (this.strip !== undefined)) return;
    if (this.strip) {
      this.strip.clear();
      this.mesh.remove(this.strip.mesh);
      this.strip.dispose();
      this.strip = undefined;
    } else {
      this.strip = new SteepStripMesh(createOwnMaterial(this.mesh.material, this.ofWall), this.steepUniforms);
      this.strip.mesh.onBeforeRender = (renderer, _scene, camera, _geometry, material, piece) => {
        this.placePatch(camera, renderer);
        this.strip?.fit(camera, piece as unknown as GeometryGroup);
        this.lookAtWall(camera, renderer);
        this.strip?.follow(drawnWithNormals(renderer, this.mesh.material));
        // A wave out of the picture has no triangles: that is no drawing.
        if ((piece as unknown as GeometryGroup | null)?.count !== 0) this.wall.made.add(material);
      };
      this.mesh.add(this.strip.mesh);
    }
    this.mesh.material.needsUpdate = true;
    this.written = undefined;
  }

  /**
   * The strip's programs are made before the first wall comes into the picture, or that picture would wait for them: each
   * is drawn once with nothing in it, and again when the water has another look. After the sea itself, which tells it the
   * kind (`follow`). A wall may stand from the start, unseen: then beside it.
   */
  private makeWall(): void {
    const { wall, strip } = this, { version } = this.mesh.material;
    if (!strip || this.effectiveLook !== 'rich') return;
    if (wall.version !== version) {
      wall.version = version;
      wall.sea = false;
      wall.made.clear();
    }
    if (wall.sea) strip.tryOn(wall.made);
  }

  /** Where the water drawn at (x, z) is the sea's own from, across shore: z itself without the steep pocket. */
  private pocketSource(x: number, z: number): number {
    return this.pocketEnabled ? this.pocketMap.sourceZ(x, z) : z;
  }

  /** The band's chunk follows the source's roller (a program switch), and its texture the table's columns. */
  private refreshRoller(): void {
    const columns = this.source.writeRoller ? this.source.rollerColumns ?? 0 : 0;
    const on = columns >= 2;
    if (on !== this.rollerEnabled) {
      this.rollerEnabled = on;
      this.mesh.material.needsUpdate = true;
      this.uniforms.waterRollerColumns.value = 0;
      // Upload the table on this frame, not the next snapshot's.
      this.written = undefined;
    }
    const size = Math.max(1, columns) * ROLLER_SLOTS * ROLLER_STRIDE;
    if (this.rollerData.length === size) return;
    this.rollerData = new Float32Array(size);
    this.rollerTexture.dispose();
    this.rollerTexture = new DataTexture(this.rollerData, (Math.max(1, columns) * ROLLER_STRIDE) / 4, ROLLER_SLOTS, RGBAFormat, FloatType);
    this.uniforms.waterRoller.value = this.rollerTexture;
    this.uniforms.waterRollerColumns.value = 0;
  }

  /** The column index spans the grid's columns: rebuilt when the grid or the column width changes. */
  private refreshTubeColumns(): void {
    const columns = tubeColumnCount(this.source.grid, this.source.tubeColumnWidth ?? this.source.grid.spacing);
    if (this.tubeColumnData.length === columns * 2) return;
    this.tubeColumnData = new Float32Array(columns * 2);
    this.tubeColumnTexture.dispose();
    this.tubeColumnTexture = new DataTexture(this.tubeColumnData, columns, 1, RGFormat, FloatType);
    this.uniforms.waterTubeColumns.value = this.tubeColumnTexture;
  }

  /**
   * The swept barrel (the Padang Padang spec, Part B, PR 3): compile the seam's mask into the water's program, at a
   * swept spot, or take it out again, leaving the program exactly as before.
   */
  setBarrelEnabled(on: boolean): void {
    if (on === this.barrelEnabled) return;
    this.barrelEnabled = on;
    if (!on) this.setBarrelMask(null);
    this.mesh.material.needsUpdate = true;
    this.syncBarrelFallback();
  }

  /** The seam's own grid: its origin and extent follow the water, with spacing capped at 1 m. */
  get barrelMaskGrid(): SurfaceGrid {
    this.refreshBarrelMaskGrid();
    return this.maskGrid;
  }

  /** The seam's mask on its own grid's nodes (`rasterizeBarrelMask`), copied; null lets the water draw everywhere. */
  setBarrelMask(mask: Uint8Array | null): void {
    this.uniforms.waterBarrelMaskActive.value = mask ? 1 : 0;
    this.syncBarrelFallback();
    if (!mask) { this.fallbackRows?.clearMask(); return; }
    this.barrelMaskData.set(mask.subarray(0, this.barrelMaskData.length));
    this.barrelMaskTexture.needsUpdate = true;
    // Derive support from the actual copied bytes, including retained bytes in a short input.
    this.fallbackRows?.setMask(this.barrelMaskData, this.maskGrid, this.barrelMaskTexture);
  }

  get barrelMaskActive(): boolean {
    return this.uniforms.waterBarrelMaskActive.value === 1;
  }

  /** Explicit renderer capability opt-in. Unsupported renderers and ordinary spots keep the legacy path. */
  setBarrelScreenFallback(on: boolean): void {
    if (on === this.barrelScreenFallback) return;
    this.barrelScreenFallback = on;
    this.syncBarrelFallback();
  }

  /** Late repair objects, absent until the first supported active mask; these getters never allocate. */
  get barrelFallback(): Mesh<BufferGeometry, MeshPhysicalMaterial> | undefined { return this.fallbackMesh; }
  get barrelPatchFallback(): Mesh<BufferGeometry, MeshPhysicalMaterial> | undefined { return this.fallbackPatch; }

  /** Follow current geometry/look/lighting without adding a normal draw or replacing its shader. */
  syncBarrelFallback(): void {
    const supported = this.barrelScreenFallback && this.barrelEnabled;
    this.uniforms.waterBarrelScreenFallback.value = supported ? 1 : 0;
    const active = supported && this.barrelMaskActive;
    this.mesh.material.stencilWrite = active;
    if (active && !this.fallbackMesh) this.createBarrelFallback();
    if (!this.fallbackMesh || !this.fallbackPatch) return;
    const original = this.mesh.material, repair = this.fallbackMesh.material;
    this.fallbackMesh.visible = active;
    this.fallbackPatch.visible = active && this.patch.visible;
    this.fallbackRows!.bind(this.mesh.geometry);
    this.fallbackMesh.geometry = this.fallbackRows!.view;
    this.fallbackPatch.geometry = this.patch.geometry;
    this.fallbackMesh.receiveShadow = this.mesh.receiveShadow;
    this.fallbackPatch.receiveShadow = this.patch.receiveShadow;
    repair.roughness = original.roughness;
    repair.transparent = original.transparent;
    repair.forceSinglePass = original.forceSinglePass;
    repair.envMapIntensity = original.envMapIntensity;
    repair.envMapRotation.copy(original.envMapRotation);
    if (repair.envMap !== original.envMap) {
      repair.envMap = original.envMap;
      repair.needsUpdate = true;
    }
    if (this.fallbackSourceVersion !== original.version) {
      this.fallbackSourceVersion = original.version;
      repair.needsUpdate = true;
    }
  }

  private createBarrelFallback(): void {
    const original = this.mesh.material;
    const material = original.clone();
    configureBarrelFallback(material);
    material.onBeforeCompile = (shader, renderer) => {
      original.onBeforeCompile(shader, renderer);
      if (shader.fragmentShader.split(WATER_BARREL_DISCARD).length !== 2) throw new Error('Water fallback requires the original barrel discard');
      shader.fragmentShader = shader.fragmentShader.replace(WATER_BARREL_DISCARD, WATER_BARREL_FALLBACK_DISCARD);
    };
    // Every uniform its programs were ever handed, so a cached program finds its own (`keptUniforms.ts`).
    keepCompiledUniforms(material);
    material.customProgramCacheKey = () => original.customProgramCacheKey() + '-barrel-hole-fallback';
    // Identity children inherit the EXACT original world transforms, visibility and displaced geometry.
    this.fallbackRows = new CoarseFallbackRows(this.mesh.geometry);
    this.fallbackRows.setMask(this.barrelMaskData, this.maskGrid, this.barrelMaskTexture);
    this.fallbackMesh = new Mesh(this.fallbackRows.view, material);
    // The renderer has selected this geometry before onBeforeRender; change only its private range.
    this.fallbackMesh.onBeforeRender = () => {
      this.fallbackRows!.apply(this.fallbackMesh!.matrixWorld, this.barrelMaskTexture, original.displacementMap === null);
    };
    this.fallbackPatch = new Mesh(this.patch.geometry, material);
    for (const repair of [this.fallbackMesh, this.fallbackPatch]) {
      repair.frustumCulled = false;
      repair.renderOrder = BARREL_FALLBACK_ORDER;
      repair.visible = false;
    }
    this.mesh.add(this.fallbackMesh);
    this.patch.add(this.fallbackPatch);
  }

  /** The water's uniform objects, shared by a surface drawn with its shading (the swept barrel). */
  get materialUniforms(): Record<string, { value: unknown }> {
    return this.uniforms;
  }

  /** The look actually drawn: Rich only over a source whose bodies ride the Catmull-Rom surface. */
  get drawnLook(): WaterLook {
    return this.effectiveLook;
  }

  /** Height for visual contact only. A negative dry-node offset, including
   * the extension up the beach, must never leave water on a planted foot. */
  readonly contactHeightAt = (x: number, z: number): number => {
    const grid = this.source.grid;
    if (z < grid.zMin || z >= grid.zMin + (grid.nz - 1) * grid.spacing) return -Infinity;
    const lookup = this.effectiveLook === 'rich' ? sampleCubicHeight : sampleSurfaceHeight;
    let height = lookup(this.surfaceData, grid, x, this.pocketSource(x, z));
    const tubes = this.uniforms.waterTubeCount.value as number;
    if (tubes > 0) {
      // Match the mirror and the packed columns the shader kept. Most
      // probes can skip the tube equations even when a wave is breaking.
      const folded = grid.xMin + foldGridX((x - grid.xMin) / grid.spacing, grid.nx) * grid.spacing;
      const width = this.source.tubeColumnWidth ?? grid.spacing;
      const column = Math.floor(folded / width - 0.5) - (this.uniforms.waterTubeColumn0.value as number);
      if (this.tubeColumnData[2 * column + 1] || this.tubeColumnData[2 * column + 3]) {
        height = carveAt(this.tubeTexels, tubes, width, folded, z, height);
      }
    }
    return height > sampleSurfaceBed(this.bedData, grid, x, z) + 0.001 ? height : -Infinity;
  };

  /** Drawn depth at the wash edge, sampled from the shoreline-filled render grid. */
  beachDepthAt(x: number, z: number): number {
    const grid = this.source.grid;
    if (z > grid.zMin + (grid.nz - 1) * grid.spacing) return 0;
    const height = this.effectiveLook === 'rich' ? sampleCubicHeight : sampleSurfaceHeight;
    return height(this.surfaceData, grid, x, z) - sampleSurfaceBed(this.bedData, grid, x, z);
  }

  /** Recent wetness of the sand at a foot contact, before the next wash fades the print. */
  beachWetnessAt(x: number, z: number): number {
    const grid = this.source.grid;
    if (z > grid.zMin + (grid.nz - 1) * grid.spacing) return 0;
    return sampleSurfaceBed(this.wetSand.memory, grid, x, z);
  }

  /** Shallow transmission in both scenes. Only the walker displaces the film. */
  setBeachShoreline(mode: false | 'walk' | 'surf'): void {
    if (this.beachShoreline === mode) return;
    this.beachShoreline = mode;
    const enabled = !!mode;
    this.beachRipples.clear();
    const material = this.mesh.material;
    material.transparent = enabled;
    material.forceSinglePass = enabled;
    material.needsUpdate = true;
    this.mesh.renderOrder = this.patch.renderOrder = enabled ? -1 : 0;
    this.syncDeepWater();
  }

  private withBeachShoreline(fragment: string): string {
    if (!this.beachShoreline) return fragment;
    const walking = this.beachShoreline === 'walk';
    return fragment
      .replace('#include <emissivemap_pars_fragment>', `#include <emissivemap_pars_fragment>\nuniform sampler2D waterBed;\n${waterBedLookup}\n${walking ? beachRipplePars : ''}`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>\n${beachDepthFragment}\n${walking ? beachNormalFragment : ''}`)
      .replace('#include <opaque_fragment>', `
        if ( diffuseColor.a <= 0.001 ) discard;
        outgoingLight = mix( outgoingLight, waterFoamColor, 0.16 * smoothstep( 0.18, 0.72, clamp( vWaterFoam, 0.0, 1.0 ) )
          * smoothstep( 0.0, 0.025, beachWaterDepth ) * ( 1.0 - smoothstep( 0.055, 0.14, beachWaterDepth ) ) );
        #include <opaque_fragment>
      `);
  }

  /** Graphics setting (G8): the Classic water, or the Rich look. */
  setLook(look: WaterLook): void {
    if (look === this.currentLook) return;
    this.currentLook = look;
    this.mesh.material.needsUpdate = true;
    this.refreshLook();
  }

  /** Diagnostic quality switch; the simulation and all displaced geometry keep their cubic surface. */
  setVertexNormals(enabled: boolean): void {
    if (enabled === this.vertexNormals) return;
    this.vertexNormals = enabled;
    this.mesh.material.needsUpdate = true;
  }

  /** The patch shows, the coarse water gives way under it, and the water turns glossy, only in the Rich look drawn. */
  private refreshLook(): void {
    const rich = this.effectiveLook === 'rich';
    this.refreshFoamPattern();
    this.patch.visible = rich;
    this.uniforms.waterPatchActive.value = rich ? 1 : 0;
    this.mesh.material.roughness = rich ? RICH_BASE_ROUGHNESS : CLASSIC_ROUGHNESS;
    this.refreshBodyGain();
    this.syncBarrelFallback();
  }

  /** The body gain for the look drawn: Rich's shared one (`richBodyGain`, the water light's) or Classic's. */
  refreshBodyGain(): void {
    this.uniforms.waterBodyGain.value = this.effectiveLook === 'rich' ? richBodyGain.value : WATER_BODY_GAIN;
  }

  private foamWhite?: readonly [number, number, number];
  /** The flat foam in a colour of its own, linear (`HourLight.white`); without one the foam's own (`foamAlbedo.ts`). */
  tintFoam(white?: readonly [number, number, number]): void {
    this.foamWhite = white;
    this.uniforms.waterFoamColor.value = white ? new Color(...white) : foamAlbedoColour();
  }

  private readonly patchCamera = new Vector3();
  private readonly patchDirection = new Vector3();

  /** The peeling pool's page-side wave, with the time of the displayed physics snapshot. `tiles`: only its water in view is drawn. */
  setPoolWave(wave: PoolWave | undefined, time = 0, camera?: Camera, tiles = false): void {
    if (wave !== this.poolPatch?.wave) {
      if (this.poolTiles) {
        // The other seas cut the coarse water by whole rows of its index.
        this.poolTiles = undefined;
        this.mesh.geometry.dispose();
        this.mesh.geometry = WaterSurface.createGeometry(this.source.grid);
      }
      this.patch.geometry.dispose();
      this.poolPatch = wave ? new PoolPatch(wave) : undefined;
      this.poolLanes.bind(wave);
      if (wave) this.poolShade.bind(wave);
      this.patch.geometry = this.poolPatch?.geometry ?? createPatchGeometry(PATCH_SIZE, PATCH_SPACING);
      const strip = wave?.tube && TILE_STRIP;
      if (wave && tiles) this.poolTiles = { coarse: new WaterTiles(this.mesh.geometry, 16, strip), patch: new WaterTiles(this.patch.geometry, 8, strip) };
      this.mesh.material.needsUpdate = true;
      this.syncBarrelFallback();
    }
    this.poolTime = time;
    this.poolShade.uniforms.poolRailTime.value = time;
    this.poolLanes.uniforms.poolLanesDrawn.value = !!this.poolPatch && this.effectiveLook === 'rich' && waterMood.on;
    if (camera) this.placePoolWave(camera);
  }

  /** Off draws all of the pool's water again: the same picture, dearer (to hold one against the other). */
  set tilesInView(on: boolean) {
    for (const tiles of this.poolTiles ? [this.poolTiles.coarse, this.poolTiles.patch] : []) tiles.on = on;
  }

  /** Refresh vertex attributes before three uploads the geometry, including for a recording camera. */
  placePoolWave(camera: Camera): void {
    if (!this.poolPatch || this.effectiveLook !== 'rich') return;
    const rect = this.cameraRect(camera, POOL_PATCH_SIZE);
    this.poolPatch.update(this.poolTime, rect);
    this.poolShade.centerOn(this.poolPatch.wave, (rect.x0 + rect.x1) / 2);
    if (waterMood.on) this.poolLanes.update(this.poolPatch.wave, (rect.x0 + rect.x1) / 2, (rect.z0 + rect.z1) / 2, this.poolTime);
  }

  private cameraRect(camera: Camera, size: number) {
    camera.getWorldPosition(this.patchCamera);
    camera.getWorldDirection(this.patchDirection);
    if (this.poolPatch) {
      // The elevated overview and menu stand 60–120 m away. Spend detail on
      // the break and the next train in front of it, not at the camera's feet.
      const wide = Math.min(1, Math.max(0, (this.patchCamera.y - 5) / 5));
      const { x, z } = this.poolPatch.wave.focus;
      this.patchCamera.x += 0.7 * wide * (x - this.patchCamera.x);
      this.patchCamera.z += 0.7 * wide * (z - this.patchCamera.z);
      this.patchCamera.addScaledVector(this.patchDirection, 12 * (1 - wide));
      this.patchDirection.set(0, 0, 0);
    }
    return patchRect({ x: this.patchCamera.x, z: this.patchCamera.z, dirX: this.patchDirection.x, dirZ: this.patchDirection.z }, this.source.grid, size);
  }

  /** The Rich sea's own height, before the steep face's map. */
  private readonly ownHeightAt = (x: number, z: number): number => sampleCubicHeight(this.surfaceData, this.source.grid, x, z);

  /** What the water settles before its own first draw, for whoever is drawn before it and reads the same values (`?foamFirst=on`). */
  placeFor(camera: Camera, renderer: WebGLRenderer): void { this.placePatch(camera, renderer); }

  private placePatch(camera: Camera, renderer: WebGLRenderer): void {
    // The coarse water gives way only under a patch this camera draws (the Rich look, shown, in its layers): never a
    // hole to the seabed where no patch draws.
    const draws = this.effectiveLook === 'rich' && this.patch.visible && this.patch.layers.test(camera.layers);
    this.uniforms.waterPatchActive.value = draws ? 1 : 0;
    this.steepSeen.value = this.strip?.place(camera, this.effectiveLook === 'rich', this.ownHeightAt) ? 1 : 0;
    this.strip?.wear(this.mesh);
    if (!draws) {
      this.groovePatch?.show(undefined, this.mesh.position);
      return;
    }
    const size = this.poolPatch ? POOL_PATCH_SIZE : PATCH_SIZE;
    const rect = this.poolPatch?.rect ?? this.cameraRect(camera, size);
    (this.uniforms.waterPatchRect.value as Vector4).set(rect.x0, rect.z0, rect.x1, rect.z1);
    this.placeDeepWater(rect, camera, renderer);
    this.patch.position.set((rect.x0 + rect.x1) / 2 - this.mesh.position.x, 0, (rect.z0 + rect.z1) / 2 - this.mesh.position.z);
    this.patch.scale.set((rect.x1 - rect.x0) / size, 1, (rect.z1 - rect.z0) / size);
    this.patch.updateMatrixWorld();
    this.groovePatch?.show(boardGroove.on && !this.poolPatch ? this.uniforms.waterPatchRect.value as Vector4 : undefined, this.mesh.position);
  }

  get look(): WaterLook {
    return this.currentLook;
  }

  /** The look drawn: Rich only for a source whose bodies ride the Catmull-Rom surface; the still sea stays Classic. */
  private get effectiveLook(): WaterLook {
    return this.currentLook === 'rich' && this.source.cubic ? 'rich' : 'classic';
  }

  /** Graphics setting (plan P8): Simple keeps the soft foam tint even on water with a current. */
  setFoamDetail(detailed: boolean): void {
    this.detailedFoam = detailed;
    this.refreshFoamPattern();
  }

  private refreshFoamPattern(): void {
    const detailed = this.detailedFoam && !!this.source.writeFlow;
    this.uniforms.waterFoamPattern.value = detailed ? 1 : 0;
    const enabled = (this.canyonOptics || this.poolFoam) && detailed && this.effectiveLook === 'rich';
    if (enabled === this.canyonFoam) return;
    this.canyonFoam = enabled;
    this.uniforms.waterChurnMap.value = enabled ? canyonChurnTexture() : churnTexture();
    this.mesh.material.needsUpdate = true;
  }

  /** The Canyon's flat foam as the live pieces leave it (`foamLace.ts`); off, the program is the same to the letter. */
  setFoamLace(laced: boolean): void {
    if (laced === this.laced) return;
    this.laced = laced;
    this.mesh.material.needsUpdate = true;
  }

  /** The Peeling tube under the live foam's single pieces (`?poolSea=foam|new`): their lace in place of the pool's own painted foam. */
  setPoolFoam(on: boolean): void {
    if (on === this.poolFoam) return;
    this.poolFoam = on;
    if (on) this.setFoamLace(true);
    this.refreshFoamPattern();
    this.mesh.material.needsUpdate = true;
  }

  /** 1 when the foam is drawn as the flowing network (a source with a current), 0 for the soft tint. */
  get foamPattern(): number {
    return this.uniforms.waterFoamPattern.value as number;
  }

  /** Water clarity and seabed colour for the current spot. */
  setOptics(optics: WaterOptics): void {
    applyOptics(this.uniforms, optics);
    // `?waterGlow=on` (round G2): the face glow's own K and particle scattering; read by no program with it off.
    applyGlowOptics(optics);
    // `?bedDetail=on` (round G3): the spot's bed, ripples or broken texture.
    applyBedDetail(optics);
    // `?bedFade=` (round G8): the Canyon's depths over which its bed fades; read by no program with it off.
    applyBedFade(optics);
    this.canyonOptics = optics.canyonFoam === true;
    this.refreshFoamPattern();
  }

  /** `direction` points toward the sun; `radiance` is the sun light's colour × intensity. */
  setSun(direction: Vector3, radiance: Color): void {
    applySun(this.uniforms, direction, radiance);
  }

  /** Strength of the shading-only wind chop (see waterChop.ts). */
  setChop(strength: number): void {
    this.uniforms.waterChop.value = strength;
    this.uniforms.waterRippleStrength.value = rippleStrength(strength);
  }

  /** Switch to another water source, rebuilding the mesh and texture if its grid differs. */
  setSource(source: SurfaceSource): void {
    if (source !== this.source && this.poolPatch) this.setPoolWave(undefined);
    const previous = this.source.grid;
    const wasLook = this.effectiveLook;
    this.source = source;
    this.written = undefined;
    // A new sea: its sand has not been wetted yet, and its shore is anywhere.
    this.wetSand.reset();
    this.shoreline.reset();
    if (this.effectiveLook !== wasLook) this.mesh.material.needsUpdate = true;
    this.refreshLook();
    this.refreshTubeColumns();
    this.refreshRoller();
    this.refreshPocket();
    this.refreshSteep();
    const grid = source.grid;
    this.refreshBarrelMaskGrid();
    const resized = previous.nx !== grid.nx || previous.nz !== grid.nz || previous.spacing !== grid.spacing;
    // The bed's texture for the new grid, or with (or without) the rock's cover the new source's bed has.
    if (resized || (source.writeBedCover !== undefined) !== (this.bedCover !== undefined)) {
      this.bedData = new Float32Array(grid.nx * grid.nz);
      this.bedTexture.dispose();
      this.bedTexture = this.createBed(grid);
      this.uniforms.waterBed.value = this.bedTexture;
      this.bedSource = undefined;
    }
    this.refreshRockBed();
    if (!resized) return;
    this.surfaceData = new Float32Array(grid.nx * grid.nz * 2);
    this.texture.dispose();
    this.texture = WaterSurface.createTexture(this.surfaceData, grid);
    this.uniforms.waterSurface.value = this.texture;
    this.uniforms.waterSurfaceRaw.value = this.texture;
    this.flowData = new Float32Array(grid.nx * grid.nz * 2);
    this.flowTexture.dispose();
    this.flowTexture = WaterSurface.createTexture(this.flowData, grid);
    this.uniforms.waterFlow.value = this.flowTexture;
    this.aerationData = new Float32Array(grid.nx * grid.nz * 2);
    this.aerationTexture.dispose();
    this.aerationTexture = WaterSurface.createTexture(this.aerationData, grid);
    this.uniforms.waterAeration.value = this.aerationTexture;
    this.wetSand.reset(grid.nx * grid.nz);
    this.wetSandTexture.dispose();
    this.wetSandTexture = WaterSurface.createWetSandTexture(this.wetSand.bytes, grid);
    this.uniforms.waterWetSand.value = this.wetSandTexture;
    this.flowSource = undefined;
    (this.uniforms.waterGridSize.value as Vector2).set(grid.nx, grid.nz);
    this.mesh.geometry.dispose();
    this.mesh.geometry = WaterSurface.createGeometry(grid);
    this.syncBarrelFallback();
  }

  dispose(): void {
    for (const rows of this.deep ? [this.deep.coarse, this.deep.patch] : []) {
      rows.mesh.geometry.dispose();
      rows.material.dispose();
    }
    for (const calm of this.deep?.calm ?? []) calm.dispose();
    this.mesh.geometry.dispose();
    this.groovePatch?.dispose();
    this.poolLanes.bind(undefined);
    this.patch.geometry.dispose();
    this.strip?.dispose();
    this.texture.dispose();
    this.rawTexture.dispose();
    this.bedTexture.dispose();
    this.flowTexture.dispose();
    this.aerationTexture.dispose();
    this.wetSandTexture.dispose();
    this.tubeTexture.dispose();
    this.tubeColumnTexture.dispose();
    this.barrelMaskTexture.dispose();
    this.rollerTexture.dispose();
    this.mesh.material.dispose();
    // The coarse repair view aliases original GPU attributes/index, never copies vertex buffers.
    this.fallbackRows?.dispose();
    this.fallbackRows = undefined;
    // Both repair objects share one material; the patch retains the original geometry.
    this.fallbackMesh?.material.dispose();
    if (this.fallbackMesh) this.mesh.remove(this.fallbackMesh);
    if (this.fallbackPatch) this.patch.remove(this.fallbackPatch);
    this.fallbackMesh = undefined;
    this.fallbackPatch = undefined;
  }

  private static createTexture(data: Float32Array, grid: SurfaceGrid): DataTexture {
    const texture = new DataTexture(data, grid.nx, grid.nz, RGFormat, FloatType);
    texture.magFilter = NearestFilter;
    texture.minFilter = NearestFilter;
    texture.generateMipmaps = false;
    return texture;
  }

  /** Cover the water's world rectangle without tying the seam's texture resolution to its geometry. */
  private static createMaskGrid(grid: SurfaceGrid): SurfaceGrid {
    const spacing = Math.min(1, grid.spacing);
    return {
      xMin: grid.xMin, zMin: grid.zMin, spacing,
      nx: grid.spacing <= 1 ? grid.nx : Math.ceil((grid.nx - 1) * grid.spacing) + 1,
      nz: grid.spacing <= 1 ? grid.nz : Math.ceil((grid.nz - 1) * grid.spacing) + 1,
    };
  }

  /** Only the mask texture can change here; height, bed, flow, aeration and geometry keep their own grid. */
  private refreshBarrelMaskGrid(): void {
    const grid = this.source.grid;
    const spacing = Math.min(1, grid.spacing);
    const nx = grid.spacing <= 1 ? grid.nx : Math.ceil((grid.nx - 1) * grid.spacing) + 1;
    const nz = grid.spacing <= 1 ? grid.nz : Math.ceil((grid.nz - 1) * grid.spacing) + 1;
    const previous = this.maskGrid;
    if (previous.xMin === grid.xMin && previous.zMin === grid.zMin && previous.spacing === spacing
      && previous.nx === nx && previous.nz === nz) return;
    this.maskGrid = { xMin: grid.xMin, zMin: grid.zMin, spacing, nx, nz };
    this.fallbackRows?.clearMask();
    if (previous.nx !== nx || previous.nz !== nz) {
      this.barrelMaskData = new Uint8Array(nx * nz);
      this.barrelMaskTexture.dispose();
      this.barrelMaskTexture = WaterSurface.createMaskTexture(this.barrelMaskData, this.maskGrid);
      this.uniforms.waterBarrelMask.value = this.barrelMaskTexture;
    } else {
      this.barrelMaskData.fill(0);
      this.barrelMaskTexture.needsUpdate = true;
    }
    (this.uniforms.waterBarrelGrid.value as Vector4).set(grid.xMin, grid.zMin, spacing, 0);
    (this.uniforms.waterBarrelGridSize.value as Vector2).set(nx, nz);
    this.uniforms.waterBarrelMaskActive.value = 0;
    this.syncBarrelFallback();
  }

  /** The swept barrel's seam mask, 0–255 per node, filtered linearly so the band ramps between nodes. */
  private static createMaskTexture(data: Uint8Array, grid: SurfaceGrid): DataTexture {
    const texture = new DataTexture(data, grid.nx, grid.nz, RedFormat, UnsignedByteType);
    texture.magFilter = LinearFilter;
    texture.minFilter = LinearFilter;
    texture.generateMipmaps = false;
    return texture;
  }

  /** The wet sand, 0–255 per node, filtered linearly so the band fades between nodes (the seabed reads it). */
  private static createWetSandTexture(data: Uint8Array, grid: SurfaceGrid): DataTexture {
    const texture = new DataTexture(data, grid.nx, grid.nz, RedFormat, UnsignedByteType);
    texture.magFilter = LinearFilter;
    texture.minFilter = LinearFilter;
    texture.generateMipmaps = false;
    texture.needsUpdate = true;
    return texture;
  }

  /**
   * The bed's texture for the source's grid: its height (red), and where the source's bed has a rock floor's cover, the cover
   * too (green), from texels kept beside `bedData`.
   */
  private createBed(grid: SurfaceGrid): DataTexture {
    if (!this.source.writeBedCover) {
      this.bedCover = undefined;
      return WaterSurface.createBedTexture(this.bedData, grid);
    }
    const nodes = grid.nx * grid.nz;
    this.bedCover = { cover: new Float32Array(nodes), texels: new Float32Array(2 * nodes) };
    return WaterSurface.createBedTexture(this.bedCover.texels, grid, true);
  }

  /** Whether the rock floor is compiled in: where the bed has a cover, unless `?rockBed=off` (or `?reefBed=off`). */
  private refreshRockBed(): void {
    const on = this.bedCover !== undefined && rockBedMode.on;
    if (on === this.rockBedEnabled) return;
    this.rockBedEnabled = on;
    this.mesh.material.needsUpdate = true;
  }

  /** Whether the water draws a rock floor in its own albedo (`rockBed.ts`); the spilling curl's body follows it. */
  get rockBed(): boolean {
    return this.rockBedEnabled;
  }

  private static createBedTexture(data: Float32Array, grid: SurfaceGrid, covered = false): DataTexture {
    const texture = new DataTexture(data, grid.nx, grid.nz, covered ? RGFormat : RedFormat, FloatType);
    texture.magFilter = NearestFilter;
    texture.minFilter = NearestFilter;
    texture.generateMipmaps = false;
    return texture;
  }

  /** Static vertices on the grid nodes, centred on the mesh origin; the vertex shader displaces them. */
  private static createGeometry(grid: SurfaceGrid): PlaneGeometry {
    const geometry = new PlaneGeometry((grid.nx - 1) * grid.spacing, (grid.nz - 1) * grid.spacing, grid.nx - 1, grid.nz - 1);
    geometry.rotateX(-Math.PI / 2);
    // The Rich program shares the patch's attributes: zeros here (no skirt, not the patch), never left to
    // three's defaultAttributeValues, which are context-wide state another material can overwrite.
    const zeros = new Uint8BufferAttribute(new Uint8Array(geometry.getAttribute('position').count), 1);
    geometry.setAttribute('skirt', zeros);
    geometry.setAttribute('onPatch', zeros);
    return geometry;
  }
}
