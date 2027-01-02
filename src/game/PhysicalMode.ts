import { pocketLook } from '../scene/water/pocketGlsl';
import { steepLook } from '../scene/water/steepGlsl';
import { setSteepTop } from '../wave/steepMap';
import { DRY_SAND_COLOR } from '../scene/water/sandTexture';
import { Color, Mesh, Object3D, Vector3, type Material, type PerspectiveCamera, type Scene, type WebGLRenderer } from 'three';
import { standRiseGentle, standRiseTime, type StandRefusal } from '../physics/AttachedRider';
import type { WaveFrame } from '../physics/waveFrame';
import type { RiderPlacement } from '../physics/RideSession';
import type { StanceName } from '../physics/riderPosture';
import { buildBoardShape } from '../physics/boardShape';
import { createBoardMesh } from '../scene/BoardMesh';
import { BOARD_DESIGNS } from '../scene/board/boardDesigns';
import { PressureMap } from '../scene/character/pressureMap';
import { SurferView } from '../scene/character/SurferView';
import { waterLightSwitch } from '../scene/water/waterLight';
import { applyLookSwitches, lookSwitchState, lookSwitches } from '../scene/water/lookSwitches';
import { applyBedFadeConfig, bedFadeConfig } from '../scene/water/bedFade';
import { applyRippleKeepConfig, rippleKeepConfig } from '../scene/water/rippleKeep';
import { bandReachConfig, foamBodyConfig } from '../scene/water/foamBody';
import { foamEngineConfig, foamEngineTurnedOff, foamOrderSwitches, foamPileSwitch, foamSlopeSwitch } from '../scene/water/foamEngine';
import { lipThrowSwitch } from '../scene/lipThrow';
import { foamPaceSwitch } from './snapshotPace';
import type { FoamLive } from '../scene/foamLive/FoamLive';
import type { PoolTubeFoam } from '../scene/foamLive/PoolTubeFoam';
import type { PiecesAsset } from '../scene/foamLive/piecesAsset';
import { applyMapEdgeConfig, mapEdgeConfig, mapEdgeNatural } from '../scene/water/mapEdge';
import { applyFarWaterConfig, farWaterConfig } from '../scene/water/farWater';
import { applyBarEdgeConfig, barEdgeConfig } from '../scene/water/barEdge';
import { applyFaceLightConfig, faceLightConfig } from '../scene/water/faceLight';
import { applyWaterMoodConfig, waterMoodConfig } from '../scene/water/waterMood';
import { applyRiderLightConfig, riderLightConfig } from '../scene/character/riderLight';
import { applySuitSurfaceConfig, suitSurfaceConfig } from '../scene/character/suitSurface';
import { poolFoamOf, poolLightOf, poolSeaConfig } from '../scene/water/poolSea';
import { poolSkyConfig } from '../scene/water/poolSky';
import { airSunConfig } from '../scene/water/airSun';
import { glintEdgeConfig } from '../scene/water/glintEdge';
import { applyFoamSnowConfig, foamSnowConfig } from '../scene/foamLive/foamSnow';
import { applyMoodHoursConfig, moodHoursConfig } from '../scene/water/moodHours';
import { awayFromLanding } from '../scene/water/poolFoam';
import { applyPoolLight } from '../scene/water/poolLight';
import { applyBoardDropsConfig, boardDrops, boardDropsConfig } from '../scene/boardDrops';
import { boardGrooveConfig } from '../wave/boardGroove';
import { paddleWaterConfig } from '../wave/paddleWater';
import { boardSplashConfig, snapSplashConfig, SPLASH, SPLASH_FULL, splashAmountSwitch } from '../wave/boardSplash';
import { splashVeilConfig } from '../wave/splashVeil';
import { applyBoardGrooveConfig, BoardGrooveView, setGrooveFoam } from '../scene/water/boardGrooveGlsl';
import { PaddleWaterView } from '../scene/water/paddleWaterView';
import { clearTubeShade, loftMeanRay, updateTubeShade } from '../scene/water/tubeShade';
import { RiderMotion } from '../scene/rig/riderMotion';
import { RIG_SWITCHES, backShapeSwitch, bodyMovesSwitch, deepBodySwitch, duckDrawnSwitch, fallStartSwitch, restPoseSwitch, topBodySwitch, turnStretchSwitch, turnBodySwitches, turnOverSwitch } from '../scene/rig/stanceBlend';
import { SteadyFollow } from './steadyFollow';
import { boardStepConfig, SnapshotTrack } from './snapshotTrack';
import { NO_STROKE, NO_WHITE, POINT, createRiderVisualState, readRiderSnapshot } from '../scene/rig/riderVisualState';
import { LeashCord } from '../scene/board/LeashCord';
import { HoldReading } from './holdReading';
import { EdgeBand } from '../scene/EdgeBand';
import { EdgeWhitewater } from '../scene/EdgeWhitewater';
import { EDGE_BAND, bandBedWeight, mirrorX } from '../scene/water/edgeBandGlsl';
import { rockCoverFor } from '../scene/water/rockBed';
import { FarFieldOcean } from '../scene/FarFieldOcean';
import { gradedAxis } from '../scene/gridGeometry';
import { BubblePoints } from '../scene/BubblePoints';
import { SprayPoints } from '../scene/SprayPoints';
import { SpraySheetMesh } from '../scene/SpraySheetMesh';
import { SnapSheetMesh } from '../scene/SnapSheetMesh';
import { BoardFanMesh } from '../scene/BoardFanMesh';
import { LipSheetMesh, lipShadeSwitch } from '../scene/LipSheetMesh';
import { THROWN_SHEET_STRIDE } from '../wave/thrownLip/ThrownLip';
import { PhysicalSurfaceSource } from '../scene/PhysicalSurfaceSource';
import { poolWakeFor } from '../scene/water/poolWake';
import { SpectatorCamera, type FollowTarget } from '../scene/SpectatorCamera';
import { SpotSeabed } from '../scene/SpotSeabed';
import { PoolWave } from '../wave/pool/PoolWave';
import { PoolScenery } from '../scene/PoolScenery';
import { POOL, POOL_REF, POOL_STRAIGHT, poolDeckZ, poolFloorOf, poolRefOn, regularSignificantHeight } from '../wave/pool';
import { SPOT_OPTICS } from '../scene/waterOptics';
import { sampleSurfaceHeight, type WaterSurface } from '../scene/WaterSurface';
import { SpillingCurlMesh } from '../scene/SpillingCurlMesh';
import { SteepLip } from '../scene/steepLip';
import { RollerFrontMesh, rollerFrontMode } from '../scene/RollerFrontMesh';
import type { WaterLook } from '../scene/water/waterLook';
import { CANYON_TERRACE, smoothstep, type BarBreakRule, type CanyonLine, type CanyonMiddle, type SpotName } from '../wave/Bathymetry';
import { CANYON_HOLD } from '../wave/CanyonHold';
import { FarFieldProfile } from '../wave/FarFieldProfile';
import { FarWholeRows } from '../wave/FarWholeRows';
import { MIXED_PEAK_FIT, skillForPeel } from '../wave/Breaking';
import type { StormSwell } from '../wave/StormSwell';
import type { ReadoutRow } from '../wave/SwellReadout';
import { RIDER_PHASES, RIDER_SNAPSHOT, type RideRequest, type SurfZoneStatus } from '../wave/SurfZoneRunner';
import { SPRAY_STRIDE, type SprayLook } from '../wave/SprayCloud';
import { particleBudget, type ParticleLevel } from '../wave/particleBudget';
import { RIDE_VIEWS, type RideView, type SpectatorView } from '../scene/SpectatorCamera';
import { SEA_COMPONENTS, seaSpot, solverStage, surfZoneSea, surfZoneWholeSea, sweptBarrelOn, sweptCrashOn, tankDepth, tankLayout, tubeFaceWith, wholeSeaOn, withoutOldTubes, type SurfZoneConfig } from '../wave/SurfZoneSimulation';
import type { TestWaveMode } from '../wave/testWave';
import { SweptBarrel } from '../scene/barrel/SweptBarrel';
import { LibraryZone } from '../scene/library/LibraryZone';
import { loadWaveCaseBytes } from '../wave/library/libraryCases';
import { SWEPT_BARREL_VIEWS, type SweptBarrelMesh } from '../scene/barrel/SweptBarrelMesh';
import { DEV_TOOLS, devFlag, devParam, gameSearch } from '../devTools';
import type { LoftResult } from '../wave/barrel/sweptLoft';
import { barrelCasesFor, libraryFromBytes, loadBarrelCaseBytes, poolTubeCaseOf, type PoolTubeCase, type TubeShape } from '../wave/barrel/barrelLibrary';
import { BARREL_SPOTS } from '../wave/barrel/barrelSpots';
import { tubeFaceOf } from '../wave/barrel/faceAnchor';
import { parseSeamBand, parseSeamTau } from '../wave/barrel/tubeSeam';
import { LocalSurfZone, SnapshotSurfZone, type SurfZoneHost } from './SurfZoneHost';
import { SUIT_COLORS, outfitFor, type SurferSettings } from './SurferChoice';
import { GPU_TIER_COMPONENTS, REFRACTED_SPREADING, swellFor, type PhysicalSettings } from './physicalSettings';

export * from './physicalSettings';

/** Far-field ocean layout: deepening from the tank floor to FAR_DEPTH over FAR_SLOPE_LENGTH offshore of the tank, out to FAR_EXTENT. */
const FAR_DEPTH = 60;
const FAR_SLOPE_LENGTH = 870;
const FAR_EXTENT = 1500;
/** How far along shore from the focus the seabed (and its beach) is drawn, m. */
const SEABED_REACH = 600;
/** How far inland of the tank's shore row the seabed's land is drawn, m. */
const LAND_REACH = 30;
/**
 * `?mapEdge=natural` (round G12): the height, m, at which the land behind the beach levels off. The beach's slope (1:17
 * at the Canyon) would stand 90 m high at the land's new end; a backshore 4 m up is a beach berm's height.
 */
const NATURAL_LAND_TOP = 4;
/** `?mapEdge=natural`: past SEABED_REACH the sand is drawn from this z shoreward (a few metres into the sea), m. */
const NATURAL_SAND_SEAWARD = -20;

/** Shading chop from local wind: onshore wind roughens the surf, offshore wind grooms it (qualitative, plan Q23). */
export function chopForWind(windSpeed: number): number {
  return windSpeed >= 0 ? 0.12 + 0.03 * windSpeed : 0.12 + 0.008 * -windSpeed;
}


/** "Hs 7.1 m · Tp 13.5 s · fetch-limited · arrives after 4.4 days". */
export function formatStorm(storm: StormSwell): string {
  const travel = storm.travelHours < 1 ? 'local sea' : storm.travelHours < 48
    ? `arrives after ${Math.round(storm.travelHours)} h` : `arrives after ${(storm.travelHours / 24).toFixed(1)} days`;
  return `Hs ${storm.stormHeight.toFixed(1)} m · Tp ${storm.stormPeriod.toFixed(1)} s · ${storm.growth} · ${travel}`;
}

/** Why a stand has no support, in the player's words. */
const REFUSAL_TEXT: Record<StandRefusal, string> = {
  strained: 'thrown off balance on the way up',
  sinking: 'board sinking, not planing yet',
  'feet under water': 'feet landed under water',
  'no water': 'no water under the board',
};

/** The rider against the crest (spec P9 phase 0): the crest's speed and the peel's required speed, and where on the face the rider is. */
function crestRows(wave: WaveFrame): ReadoutRow[] {
  if (!wave.valid) return [{ label: 'CREST', value: 'no wave face here' }];
  const need = Number.isFinite(wave.requiredSpeed) ? `need ${wave.requiredSpeed.toFixed(1)} m/s` : 'close-out';
  const face = wave.aheadOfCrest >= 0
    ? `${wave.aheadOfCrest.toFixed(1)} m ahead · ${Math.round(wave.faceFraction * 100)} % up`
    : `${(-wave.aheadOfCrest).toFixed(1)} m behind the crest`;
  return [{ label: 'CREST', value: `c ${wave.crestSpeed.toFixed(1)} m/s · ${need}` }, { label: 'FACE', value: face }];
}

/**
 * The DEVICE row (barrel-gpu, 2026-11-06): "GPU · 12 kB up, 3,682 kB back a step · whole water 0 · plunge zone 0 ·
 * layout 0 in the last second", or "CPU · the water steps here: periodic along shore, kept on the CPU (?barrelGpu=off)".
 */
export function formatDevice(config: SurfZoneConfig, status: SurfZoneStatus): string {
  if (status.compute !== 'gpu') {
    const why = status.deviceNote ?? ((config.compute ?? 'auto') === 'cpu' ? 'Water simulation: fast' : (config.stage ?? 2) === 1 ? 'shallow water on the CPU' : undefined);
    return `CPU · the water steps here${why ? `: ${why}` : ''}`;
  }
  const p = status.pipelineMs;
  if (!p) return 'GPU';
  const kb = (bytes: number) => Math.round(bytes / 1024).toLocaleString('en-US');
  return `GPU · ${kb(p.deviceUploadBytes)} kB up (${kb(p.deviceUploadMean)} mean), ${kb(p.deviceReadbackBytes)} kB back a step · whole water ${p.deviceFullWater}, plunge zone ${p.deviceFullPlunge}, layout ${p.deviceLayouts} in the last second`;
}

/** The Wave Lab rows for a running surf zone, from plain status values (they can come from the worker). */
/**
 * The balance bar's limit, for the dev tools' overlay (`?rider=new`; the HUD no longer names it): while standing the
 * nearest of the three limits, the margin and the edge it is nearest to; after a fall the limit that let go, whether the
 * weight left across the board, and the speed over ground. Read from the status; nothing is written back.
 */
export function balanceLimitRows(ride: NonNullable<SurfZoneStatus['ride']>): ReadoutRow[] {
  const standing = ride.phase === 'standing' || ride.phase === 'recover';
  if (standing && ride.balanceLimit) {
    const { limit, margin, grip, knee, toward } = ride.balanceLimit;
    return [{ label: 'BALANCE', value: `${limit} nearest · reserve ${ride.balance.toFixed(2)} · margin ${margin.toFixed(2)}${toward ? ` toward ${toward}` : ''} · grip ${grip.toFixed(2)} · knee ${knee.toFixed(2)}` }];
  }
  if (!standing && ride.broke) {
    const { limit, across, speed } = ride.broke;
    return [{ label: 'BALANCE LET GO', value: `${limit}${across ? ' off the side (across)' : ''} · ${speed.toFixed(1)} m/s` }];
  }
  return [];
}

export function formatPhysicalReadout(config: SurfZoneConfig, status: SurfZoneStatus, storm?: StormSwell, practice = false): ReadoutRow[] {
  const { breakPoint, breaker, peel } = status;
  const toSet = status.timeToSet;
  const wind = config.windSpeed ?? 0;
  let peelText = 'waiting for a break';
  if (peel) {
    const angle = Math.round(peel.angleDegrees);
    const skill = skillForPeel(peel.angleDegrees);
    if (skill === 'closeout') peelText = `closing out · ${angle}° (needs ≥ 27°)`;
    else if (peel.fit < MIXED_PEAK_FIT) peelText = `mixed peaks · ${angle}°`;
    else if (peel.peak) peelText = `peak${peel.bowl ? ` into a ${peel.bowl} reef bowl` : ''} · ${Math.round(peel.peak.left)}° toward +x, ${Math.round(peel.peak.right)}° toward −x · ${skill}`;
    else peelText = `${angle}° toward ${peel.direction > 0 ? '+x' : '−x'} · ${skill}`;
  }
  const band = config.bandwidth !== undefined && Number.isFinite(config.bandwidth) ? ` · band ±${Math.round(config.bandwidth * 100)} %` : '';
  const clamped = storm && Math.abs(storm.significantHeight - config.significantHeight) > 0.05
    ? ` (storm delivers ${storm.significantHeight.toFixed(1)} m; tank limit)` : '';
  return [
    { label: 'SPOT', value: config.spot.toUpperCase() },
    ...(storm ? [{ label: 'STORM', value: formatStorm(storm) }] : []),
    { label: 'SWELL', value: `Hs ${config.significantHeight.toFixed(1)} m · Tp ${config.peakPeriod.toFixed(1)} s · ${config.directionDegrees}°${clamped}${practice ? ' · practice groundswell' : ''}` },
    { label: 'SPREAD', value: `s ${config.spreading.toFixed(0)}${band}` },
    { label: 'TIDE', value: `${config.tide.toFixed(1)} m` },
    { label: 'BREAK LINE', value: `${Math.round(-breakPoint.z)} m out · ${status.breakDepth.toFixed(2)} m deep` },
    { label: 'SOLVER', value: `${(config.stage ?? 2) === 2 ? 'Boussinesq' : 'shallow water'} · ${status.compute === 'gpu' ? 'GPU' : 'CPU'} · ${config.componentCount ?? SEA_COMPONENTS} components · ${status.cells.toLocaleString('en-US')} cells · ${status.stepMs.toFixed(1)} ms/step` },
    // The worker's whole time a step (pool-barrel-perf): the water, its CPU stages and the snapshot; over 16.7 ms the sea
    // falls behind real time. The SOLVER row's is the water and the board alone.
    ...(status.pipelineMs ? [{ label: 'WORKER', value: `${status.pipelineMs.total.toFixed(1)} ms a step (16.7 keeps real time) · water ${status.pipelineMs.water.toFixed(1)} · contact ${status.pipelineMs.contact.toFixed(1)} · snapshot ${status.pipelineMs.snapshot.toFixed(1)}` }] : []),
    // Where the water steps and what the GPU's step moves (barrel-gpu): on the CPU, the reason; on the GPU, the
    // latest step's kB up and back, and over the last second of sea how many steps sent the whole water.
    { label: 'DEVICE', value: formatDevice(config, status) },
    { label: 'NEXT SET', value: toSet > 0 ? `in ${Math.round(toSet)} s` : `${Math.round(-toSet)} s ago` },
    { label: 'BREAKER', value: breaker.type === 'none' ? 'FLAT BED' : `ξ ${breaker.value.toFixed(2)} · ${breaker.type.toUpperCase()}` },
    { label: 'BREAKING', value: `${Math.round(status.breakingFraction * 100)} % of the surf zone` },
    ...(status.board ? [{ label: 'BOARD', value: `riderless · ${status.board.speed.toFixed(1)} m/s${status.board.resets ? ` · back in the lineup ×${status.board.resets}` : ''}` }] : []),
    ...(status.ride ? [
      { label: 'RIDER', value: `${status.ride.phase.toUpperCase()} · ${status.ride.speed.toFixed(1)} m/s${status.ride.cue ? ' · POP UP NOW' : ''}` },
      ...crestRows(status.ride.wave),
      { label: 'POP-UP', value: status.ride.popUp.outcome === 'none' ? 'not yet'
        : status.ride.popUp.outcome === 'stood' ? `stood in ${status.ride.popUp.duration.toFixed(2)} s · landing ${status.ride.popUp.landingPeak.toFixed(1)} BW, ${Math.round(status.ride.popUp.frontShare * 100)} % front${status.ride.popUp.refusal ? ` · no support: ${REFUSAL_TEXT[status.ride.popUp.refusal]}` : ''}`
        : 'rising' },
      ...(config.rider === 'new' ? balanceLimitRows(status.ride) : []),
      ...(status.ride.separation ? [{ label: 'FELL', value: `${status.ride.separation} · swim back (Space, arrows) and press Enter by the board to climb on, or R to paddle out again` }] : []),
    ] : []),
    { label: 'PEEL', value: peelText },
    { label: 'LIP', value: status.lipLaunches === 0 ? 'no lip yet'
      : `${status.lipLaunches} throws · ${status.lipVolume.toFixed(1)} m³ · ${status.lipAirborne.toFixed(1)} m³ airborne` },
    { label: 'SPRAY', value: status.spray > 0 ? `${status.spray.toLocaleString('en-US')} drops and mist in the air` : 'none' },
    { label: 'WIND', value: wind === 0 ? 'calm'
      : `${Math.abs(wind)} m/s ${wind > 0 ? 'onshore' : 'offshore'} · breaking thresholds ×${status.onsetScale.toFixed(2)}` },
  ];
}

/**
 * The physical surf zone (plan P2c, P4 and P5): the chosen solver stage on
 * the shared water surface, a seabed mesh from the spot, a spectator camera,
 * and the rider who paddles, pops up and rides these waves.
 */
export type SurfZoneHostFactory = (config: SurfZoneConfig, extra?: HostExtras) => SurfZoneHost;

/** What a start hands its surf zone beyond the config: the barrel case files at a swept spot (Part B, PR 4). */
export interface HostExtras {
  barrelCases?: readonly Uint8Array[];
  /** C2 step 3 (`?wave=library`): the wave library's case files (public/library). */
  waveCases?: readonly Uint8Array[];
}

/**
 * The surf zone a start builds from these settings (`PhysicalMode.start`): `tier` is the GPU tier's richer sea, which
 * the page decides. Shared with the dev pages that time the game's own seas (gpu-check's `?mode=pipeline`).
 */
export function surfZoneConfigFor(settings: PhysicalSettings, seed: number, tier: boolean, overrides: Partial<SurfZoneConfig> = {}): SurfZoneConfig {
  return poolRefConfig(canyonReefConfig(switchedConfigFor(settings, seed, tier, overrides)), poolWindowSwitch().poolWindow, poolHeldOld(), poolReefShort(), poolReachLong());
}

/**
 * A config on the Canyon's straight map with the slanted reef (`canyonLine` 'reef', `?canyonLine=reef`; `CANYON_TERRACE`):
 * version B's tank, without what belongs to its sandbars (their middle peak, breaking rule, held arms and steep pocket),
 * and its swell nearly one direction (`CANYON_TERRACE.spreading`), so its waves come in straight; a sea asked for broader
 * than the game's own (the Wave Lab's spread) stays as asked. Any other config, as given.
 */
export function canyonReefConfig(config: SurfZoneConfig): SurfZoneConfig {
  if (config.spot !== 'canyon' || config.canyonLine !== 'reef') {
    if (config.canyonFace === undefined && config.steepPace === undefined) return config;
    // The steep face stands on the slanted reef alone.
    const { canyonFace, canyonFaceTop, steepPace, ...rest } = config;
    return rest;
  }
  const { canyonMiddle, barBreak, canyonHold, canyonHoldLimit, canyonPocket, ...rest } = config;
  return { ...rest, canyonBed: 'b', spreading: config.spreading >= REFRACTED_SPREADING ? Math.max(config.spreading, CANYON_TERRACE.spreading) : config.spreading };
}

/**
 * A config at the straight Barrel's reference size (`poolSize` 'ref', ruling 13): the machine's wave and period are
 * `POOL_REF`'s in place of the Small / Big choice's, its tube the pool's 1.8 m case alone (scaled by the bigger foot
 * crest) unless `?poolTubeCase=a38|pool` names another (ruling 16's call 1: the switch wins; without it, `big`), and
 * the steeper ledge (`poolFloor` 'ledge') is dropped. Its wrapped window is `POOL_REF.alongShore` wide
 * (311 m, ruling 14; `alongShoreOf` gives it, so the config carries no width) unless `window` (`?poolWindow`) says another,
 * which becomes the config's `alongShore`. Its tube case's held frame is found with the jet-step test (`heldRule`
 * 'jet-step', ruling 16: `big` holds at frame 175, not 176) unless `heldOld` (`?poolHeld=old`). Its reef's lengths along
 * its line are × 1.11 (`POOL_REF`, ruling 16) unless `reefShort` (`?poolReef=short`: `poolReef` 'short', the lengths
 * before step 4). With `reachLong` (`?poolReach=long`, ruling 17) the long reef's front reach ends at s 150, not 111
 * (`poolReach` 'long'). Any other config, as given: `window`, `heldOld`, `reefShort` and `reachLong` are read at this
 * size alone.
 */
export function poolRefConfig(config: SurfZoneConfig, window?: number, heldOld = false, reefShort = false, reachLong = false): SurfZoneConfig {
  if (!poolRefOn(config)) return config;
  const { poolFloor, ...rest } = config;
  return {
    ...rest, significantHeight: regularSignificantHeight(POOL_REF.edgeHeight), peakPeriod: POOL_REF.period, poolTubeCase: config.poolTubeCase ?? 'big',
    ...(heldOld ? {} : { heldRule: 'jet-step' as const }),
    ...(reefShort ? { poolReef: 'short' as const } : {}),
    ...(reachLong && !reefShort ? { poolReach: 'long' as const } : {}),
    ...(poolFloor === 'inside' ? { poolFloor } : {}),
    ...(window !== undefined ? { alongShore: window } : {}),
  };
}

function switchedConfigFor(settings: PhysicalSettings, seed: number, tier: boolean, overrides: Partial<SurfZoneConfig>): SurfZoneConfig {
  const swell = swellFor(settings);
  const stage = solverStage(settings.spot, settings.stage);
  const compute = stage !== settings.stage ? 'auto' : settings.compute;
  const diagnosticDx = Number(devParam('physicsDx'));
  const diagnosticDz = Number(devParam('physicsDz'));
  const thrownPool = settings.spot === 'pool' && settings.poolWaves === 'barrel' && settings.poolLip === 'thrown';
  const peeling = settings.spot === 'pool' && settings.poolWaves === 'barrel' && settings.poolLip === 'peeling';
  // The sea's big-wave light, whichever switch brings it: the Peeling tube's own, the pool's practice waves', the Canyon's.
  const bigLight = peeling ? poolSeaConfig() : settings.spot === 'pool' && settings.poolWaves !== 'barrel' ? poolSkyConfig() : waterMoodConfig(settings.spot);
  return {
    spot: settings.spot,
    seed,
    significantHeight: swell.significantHeight,
    peakPeriod: swell.peakPeriod,
    directionDegrees: swell.directionDegrees ?? settings.directionDegrees,
    spreading: swell.spreading,
    bandwidth: swell.bandwidth,
    tide: settings.tide,
    windSpeed: settings.windSpeed,
    stage,
    compute,
    // The Wave Pool's Barrel floor, when its Barrel waves are chosen.
    ...(settings.spot === 'pool' && settings.poolWaves === 'barrel' ? { poolWaves: 'barrel' as const } : {}),
    // Practice's groundswell is given at the tank's edge, so its sea stays as it was (the wave-sizes spec).
    ...(settings.source === 'practice' ? { heightAt: 'edge' as const } : {}),
    ...(tier ? { componentCount: GPU_TIER_COMPONENTS } : {}),
    ...(diagnosticDx > 0 && Number.isFinite(diagnosticDx) ? { dx: diagnosticDx } : {}),
    ...(diagnosticDz > 0 && Number.isFinite(diagnosticDz) ? { fineSpacing: diagnosticDz } : {}),
    // `?seaKernels=off`: the sea's widest loops in JavaScript, as where there is no WebAssembly SIMD (the same bits, slower), for A/Bs.
    ...(devParam('seaKernels') === 'off' ? { seaKernels: 'off' as const } : {}),
    // `?spillingCurl=0`: the Canyon's spilling front drawn as felt, with no curl (a dev switch, for the lip's costs).
    ...(devParam('spillingCurl') === '0' ? { spillingCurl: false } : {}),
    // `?curlLocal=off`: the curl, band and roller front take the nominal take-off H where a column has none, as before.
    ...(devParam('curlLocal') === 'off' ? { curlLocal: false } : {}),
    // `?foamLook=off`: a spilling spot's drawn white with square edges, as before the foam look (item 4a).
    ...(devParam('foamLook') === 'off' ? { drawnEdges: false } : {}),
    // `?startOut=<m>`: the rider starts this far seaward of the take-off (`?startOut=11` is the Canyon Big's old start).
    ...startOutSwitch(),
    // `?startAlong=<m>`: the rider starts this far along the shore from the take-off (+x; on the Wave Pool's tube nearer the break).
    ...startAlongSwitch(),
    // `?rollerFront=off`: no roller front's toe spray (its ribbon is the page's, off with the same switch), for A/Bs.
    ...(devParam('rollerFront') === 'off' ? { rollerFront: false } : {}),
    // `?canyonBed=b` or `=old`: the Canyon's version B or A, with its take-off and starts (main's until 2026-11-03 or 2026-11-01);
    // `?canyonWaves=true` (or `=b`): version B, the waves before version C; `?canyonWaves=a`: version A;
    // `?canyonRamp=half`: today's with its bank's edge ramp halved, with its own take-off and starts (the advisor's option (b)).
    ...canyonBedSwitch(),
    // `?canyonPocket=on`: the Canyon's steep pocket beside the foam (`CanyonPocket`), version B only; off by default.
    // `=cap`: its limit on the foam's speed alone, for A/Bs.
    ...(settings.spot === 'canyon' && canyonBedSwitch().canyonBed === 'b' ? canyonPocketSwitch() : {}),
    // `?pocketBand=old`: with the steep pocket, the drawn foam's lower edge left as today's, for A/Bs.
    ...(devParam('pocketBand') === 'old' ? { pocketBand: 'old' as const } : {}),
    // `?canyonJoin=zone`: version C's bank passing its breaking age by its take-off zone, as before the bed-keyed join.
    ...(settings.spot === 'canyon' ? canyonJoinSwitch() : {}),
    // `?canyonStart=old`: the Canyon's rider starting at its take-off, as before 2026-11-08 (now 10 m screen-left of it); `along`: further along the wave.
    ...(settings.spot === 'canyon' ? canyonStartSwitch() : {}),
    // `?tubeShape=c`: the swept barrel drawn and felt as the authored bounded-C (2026-10-05 to 2026-10-22), for A/Bs.
    ...tubeShapeSwitch(),
    // `?canyonTube=on`: the Canyon with its swept tubes on the reef (its default until canyon-beach-break, 2026-10-23).
    ...(settings.spot === 'canyon' ? canyonTubeSwitch() : {}),
    // `?canyonAgeJoin=<J>`: the Canyon's breaking-age join (0: rule A, as before canyon-wave-r2), for A/Bs.
    ...(settings.spot === 'canyon' ? canyonAgeJoinSwitch() : {}),
    // `?barBreak=vb|kennedy`: Canyon B's bars on a published breaking rule (canyon-bar-break W1), read on version B alone.
    ...(settings.spot === 'canyon' ? barBreakSwitch() : {}),
    // `?canyonMiddle=shifted`: version B's middle peak (canyon-middle W4), read on version B alone.
    ...(settings.spot === 'canyon' ? canyonMiddleSwitch() : {}),
    // `?canyonLine=straight`: version B's outer arms run on to the map's edges (canyon-straight), read on version B alone.
    ...(settings.spot === 'canyon' ? canyonLineSwitch() : {}),
    // `?canyonFace=steep`: the steep face beside the white (canyon-steep), read with `?canyonLine=reef` alone.
    ...(settings.spot === 'canyon' ? canyonFaceSwitch() : {}),
    // `?seaSets=on`: the Canyon's waves in sets with rests between them (wave-sets). The page's own list of switches has it on.
    ...(settings.spot === 'canyon' ? seaSetsSwitch() : {}),
    // `?swellForm=whole`: and each of them one whole wave, without the smaller crests the sum of sines falls apart into (whole-waves).
    ...(settings.spot === 'canyon' ? swellFormSwitch() : {}),
    // `?lipThrow=steep`: the drawn spilling lip only off a steep face, its edge level with the crest (canyon-bend); drawn only.
    ...(settings.spot === 'canyon' ? lipThrowSwitch() : {}),
    // `?canyonHold=on`: version B's outer arms' waves wait for their own white (canyon-hold), read on version B alone.
    ...(settings.spot === 'canyon' ? canyonHoldSwitch() : {}),
    // `?poolAgeJoin=<J>`: the Wave Pool's Barrel floor's breaking-age join (0: rule A, as its training floor), for A/Bs.
    ...(settings.spot === 'pool' && settings.poolWaves === 'barrel' ? poolAgeJoinSwitch() : {}),
    // `?poolBarrel=aframe`: the Wave Pool's Barrel on step 1's A-frame (pool-barrel, merged 2026-11-01), for A/Bs.
    ...(settings.spot === 'pool' && settings.poolWaves === 'barrel' ? poolBarrelSwitch() : {}),
    // `?poolFloor=ledge`: the straight Barrel on the advisor's steeper reef ledge (pool-ledge-floor, the owner's call 2026-11-08).
    ...(settings.spot === 'pool' && settings.poolWaves === 'barrel' ? poolFloorSwitch() : {}),
    // `?poolSize=ref`: the straight Barrel re-sized to the owner's reference, 2 m faces (ruling 13), opt-in (`poolRefConfig`).
    ...(settings.spot === 'pool' && settings.poolWaves === 'barrel' ? poolSizeSwitch() : {}),
    // `?poolTube=off` / `?poolCrash=off`: the straight Barrel without its swept tube, or with it and the solver's own lip.
    ...(settings.spot === 'pool' && settings.poolWaves === 'barrel' ? poolTubeSwitch() : {}),
    // `?poolTubeCase=pool`: the straight Barrel's tube from its own runs, for A/Bs (a38, the default since 2026-11-04,
    // answers to `?poolTubeCase=a38` as well).
    ...(settings.spot === 'pool' && settings.poolWaves === 'barrel' ? poolTubeCaseSwitch() : {}),
    // `?tubeFace=old`, `?tubeFrom=piece`, `?tubeLag=0`, `?tubeClock=old`: the surfable tube's A/Bs (the advisor's step 3
    // ruling); `?tubeFace=old&tubeFrom=piece` is the fitted piece exactly as before. Step 7's: `?tubeAnchor=old`,
    // `?tubeForm=old`, `?tubeThrow=break`, `?wallFlow=old` (each piece alone; the three old together, step 6). The step 7
    // follow-up's: `?tubeContact=old`, `?tubeCap=old`, `?tubeMerge=old` (all three old: main before it), and the opt-in
    // `?tubeGuard=on`. Ruling 3's: `?tubeInertia=old`, `?tubeRetire=old` (both old: main before it), and the opt-in
    // `?tubeTrack=on`, `?tubeBuoy=on`, `?tubeDrop=on`.
    ...(settings.spot === 'pool' && settings.poolWaves === 'barrel' ? tubeFaceSwitches() : {}),
    // `?wave=library`: C2 step 3, the 2 m pool's breaking wave from the Basilisk library (with `?poolSize=ref`), opt-in.
    ...(settings.spot === 'pool' && settings.poolWaves === 'barrel' ? waveSwitch() : {}),
    // `?thrownLip=on`: T6, the 2 m pool's lip thrown live from the drawn root (with `?poolSize=ref`), opt-in.
    ...(settings.spot === 'pool' && settings.poolWaves === 'barrel' ? thrownLipSwitch() : {}),
    // `?thrownSheet=smooth`: the thrown lip's look, round 1 (rows at their own times, a block sheet, no long joins, a
    // rounded root), on the Thrown lip choice or under `?thrownLip=on`; opt-in.
    ...(settings.spot === 'pool' && settings.poolWaves === 'barrel' ? thrownSheetSwitch() : {}),
    // `?lipShade=slab`: the thrown lip's sheet drawn as a slab of the pool's water (the wedge round); drawn only, opt-in.
    ...(settings.spot === 'pool' && settings.poolWaves === 'barrel' ? lipShadeSwitch() : {}),
    // The two solo variants take precedence over the Barrel's diagnostic switches.
    ...(peeling ? {
      // The independent machine wave carries its own crest, sheet and water samples.
      peelingPool: true as const, sweptBarrel: false, wave: undefined, thrownLip: undefined,
      poolSize: undefined, poolBarrel: undefined, poolTubeCase: undefined, startOut: 13, lipShade: 'slab' as const,
    } : thrownPool ? THROWN_LIP_CHOICE : {}),
    // `?oldTubes=on`: the older tubes back, for A/Bs. The game has one tube, the Wave Pool's Peeling tube (`withoutOldTubes`, the owner, 2026-12-23).
    ...(devParam('oldTubes') === 'on' ? {} : withoutOldTubes({ spot: settings.spot, ...(peeling ? { peelingPool: true as const } : {}) })),
    // `?stroke=old`: the paddler's hands broadside to water outrunning them, as before canyon-catch, for A/Bs.
    ...strokeSwitch(),
    // `?surfaceMotion=old`: the sea's surface held still through the bodies' step, as before popup-moving-face, for A/Bs.
    ...surfaceMotionSwitch(),
    // `?flowW=kinematic` (3.9g): the water's upward flow with u·∇η at the surface and −u·∇h at the bed, opt-in, for A/Bs.
    ...flowWSwitch(),
    // `?plainHeight=old`: the water's heights gathered for every sample, as before pool-barrel-perf (the same bits, slower).
    ...plainHeightSwitch(),
    // `?waterLight=on|off|half`: the water light (ruling 25e; half-way, G10) at any spot, or off in the 2 m pool; drawn only (`waterLightOn`).
    ...waterLightSwitch(),
    // `?waterGlow=on`, `?faceStreaks=on`, `?tubeShade=on`, `?bedDetail=on`, `?causticSun=on`, `?thinFoam=on`, `?seeThrough=on` (or `=smooth`, G10): rounds G1's, G3's, G4's, G5's and
    // G6's look, each opt-in; drawn only, Rich only (G6's Classic too).
    ...lookSwitches(),
    // `?bedFade=on|flat`: round G8's Canyon seabed out of sight; drawn only, Rich only.
    ...bedFadeConfig(),
    // `?rippleKeep=on`: round G9's ripples at constant contrast (no pulse each second); drawn only, Rich only.
    ...rippleKeepConfig(),
    // `?foamBody=band`: round G11's roller band drawn by crest (phase 0c); drawn only, in the worker's drawn copy.
    ...foamBodyConfig(),
    // `?bandReach=lens` (with `?foamBody=band`): round G14's remembered reach taken from the crest's own lens; drawn only.
    ...bandReachConfig(),
    // `?foamEngine=on`: the Canyon foam engine's sections, what its live pieces are born from; reads the sea only.
    ...foamEngineConfig(),
    // `?mapEdge=natural`: round G12's map limits drawn with no seam; drawn only.
    ...mapEdgeConfig(),
    // `?farWater=band`: round G13b's far tank water drawn the edge band's way (vertex slopes, no march); drawn only, Rich only.
    ...farWaterConfig(),
    // `?barEdge=soft`: round G13b's soft bar edges (his A2), the colour's depth from a blurred, wandering bed; drawn only, Rich only.
    ...barEdgeConfig(),
    // `?faceLight=midday`: round G15's forming face at midday (ripples along the crest in the face's frame, no stripes or crest line); drawn only, Rich only.
    ...faceLightConfig(),
    // `?waterMood=bold`: the Canyon's Rich water under a low sun, a trial; drawn only.
    ...waterMoodConfig(settings.spot),
    // `?riderLight=sea`: the surfer and the board in the light of the place, opt-in, to look at.
    ...riderLightConfig(),
    // `?suitSurface=wet`: the wetsuit's own surface, opt-in, to look at.
    ...suitSurfaceConfig(),
    // `?poolSea=light|foam|new`: the solo Peeling tube's water with the Canyon's new light, its foam, or both; drawn only.
    ...(peeling ? poolSeaConfig() : {}),
    // The new tube. A ride on it begins 15 s into its sea in place of 20, in the middle between two waves: the first one is then with the surfer after 7 to 8 s, not after 2 to 3, and they have
    // time to look and to paddle. Who misses it is carried in, and the one after breaks on them (docs/research/pool-tube-2027-01-02/README.md).
    ...(peeling && devParam('tubeRun') === 'on' ? { tubeRun: 'on' as const, spinUpPeriods: 1.5 } : {}),
    // `?poolSky=low|all`: the pool's practice waves in the big-wave light with its hours, and the evening sky with the sun in view; drawn only. The page's own list has `low`.
    ...(settings.spot === 'pool' && !peeling ? bigLight : {}),
    // `?moodHours=on`: dawn and sunset in the big-wave light of either; drawn only.
    ...moodHoursConfig(bigLight),
    // `?glintEdge=soft`: midday's glitter in that light without its straight upright edge; drawn only.
    ...glintEdgeConfig(bigLight),
    // `?air=sun`: the haze over the Canyon's sea with the sun in it, at dawn and sunset in the same light; drawn only.
    ...airSunConfig(moodHoursConfig(waterMoodConfig(settings.spot))),
    // `?foamLight=snow`: the Canyon's flat foam in that light, its lumps lit and not painted; drawn only.
    ...foamSnowConfig(waterMoodConfig(settings.spot)),
    // `?boardGroove=on`: the groove the board cuts into the Canyon's Rich water; drawn only.
    ...boardGrooveConfig(settings.spot),
    // `?boardSplash=engine`: what the board throws, for the foam engine's pieces; drawn only.
    ...boardSplashConfig(settings.spot),
    ...snapSplashConfig(settings.spot),
    // `?splashVeil=torn`: after the wall of water of a sharp turn, the soft veil; drawn only.
    ...splashVeilConfig(settings.spot),
    // `?boardDrops=on`: the board's spray as separate drops; drawn only.
    ...boardDropsConfig(),
    // `?paddleWater=on`: the water round a surfer who lies on the board; drawn only.
    ...paddleWaterConfig(),
    // `?boardStep=water`: the board, the rider and the camera's target drawn at the water's own moment, not a step behind it; drawn only.
    ...boardStepConfig(),
    // `?contactRows=old`: the Barrel's worker contact builds all its rows each step, as before pool-barrel-perf (the same answers).
    ...(settings.spot === 'pool' && settings.poolWaves === 'barrel' ? contactRowsSwitch() : {}),
    // `?deviceWater=old`, `?launchWater=old`, `?devicePlunge=old`: the GPU gets the CPU's changes as before barrel-gpu
    // (one span of water, all of it at a launch, the plunge zone whole); the same water on the device.
    ...deviceTrafficSwitches(),
    // `?barrelGpu=off`: the straight Barrel's periodic sea steps on the CPU, as before barrel-gpu.
    ...(settings.spot === 'pool' && settings.poolWaves === 'barrel' ? barrelGpuSwitch() : {}),
    // `?swim=old`: back on the board after a wipeout as before swim-back (the reel to the ankle, the springs' pull), for A/Bs.
    ...swimSwitch(),
    // `?froth=old`: a roller's froth dragging a board anywhere in its footprint, uncapped, as before bottom-stop, for A/Bs.
    ...frothSwitch(),
    // `?foamLayer=steady`: the foam layer thin, it counts little, and it never changes between two steps faster than foam can.
    ...(settings.spot === 'canyon' ? foamLayerSwitch() : {}),
    // `?rollerToe=stage`, with it: the foam layer no longer than a roller of the wave's height, and as much thicker.
    ...(settings.spot === 'canyon' ? rollerToeSwitch() : {}),
    // `?extension=old`: the legs extending at their full pace letting Compress go, as before compress-exit, for A/Bs.
    ...extensionSwitch(),
    // `?snap=off`: the riders' Snap input ignored, as before the snap stance, for A/Bs.
    ...snapSwitch(),
    // `?snapQuick=old`: the riders' Snap set up at the balance's calm pace, as before snap-quick, for A/Bs.
    ...snapQuickSwitch(),
    // `?snapPivot=lean`: the riders' Snap leaning for its own turn, up to 70° (snap-lean), opt-in, to ride.
    ...snapPivotSwitch(),
    // `?snapRecentre=old`: Snap let go, the riders' weight left over the tail, as before snap-recentre, for A/Bs.
    ...snapRecentreSwitch(),
    // `?snapUpturn=old`: with `?snapPivot=lean`, the riders' Snap up the face leaning as far as a top turn, as before snap-upturn, for A/Bs.
    ...snapUpturnSwitch(),
    // `?snapDepth=deep`: the riders' Snap loading to the tube tuck's 0.45 m (snap-carve), opt-in, to ride.
    ...snapDepthSwitch(),
    // `?snapStamp=on`: a full steer under Snap stamps the riders' weight past the tail, then back over the fins (snap-stamp), opt-in, to ride.
    ...snapStampSwitch(),
    // `?agile=on`: the riders' two legs act apart; a full steer under Snap launches the tail with the feet's couple (rider-agile), opt-in, to ride.
    ...agileSwitch(),
    // `?legDrive=on`: at a rail change the riders' legs push the body toward the new rail against the board at the back foot, in the lean-out pull's place (leg-drive), opt-in, to ride. `?legDrive=turn` adds the compressed turn's lead-in, in COMPRESS_PULL's place (step 3.2t).
    ...legDriveSwitch(),
    // `?hull=rail` (step 3.2u): the board gets a real rail band — its own normals, the buried rail's suction and its
    // ventilation latch — in place of the flat sheet with a knife edge. `?railSuction=off` keeps the section and drops
    // the grip; `?compressPull=off` deletes the old rider's unpaired compressed-turn pull. Opt-in, to ride.
    ...hullSwitch(),
    // `?carveFlex=on`: on a standing, stick-only carve the riders' legs flex with the turn's load, low at the bottom and taller as it ends (carve-flex), opt-in, to ride.
    ...carveFlexSwitch(),
    // `?snapLegs=drive`: under Snap the riders' legs load and then extend as the board comes round, in place of holding the full depth (snap-legs), opt-in, to ride.
    ...snapLegsSwitch(),
    // `?snapCross=on`: a Snap taken on the other rail weights the tail only once the body has come over the board, the back foot pushing it across (snap-cross), opt-in, to ride.
    ...snapCrossSwitch(),
    // `?legPower=cap`: the standing contact makes no energy on steep water, the board taking only what the legs give and the legs' power capped (ruling 27's A-lite), opt-in, to ride.
    ...legPowerSwitch(),
    // `?rider=new`: the new surfer (docs/research/new-rider): step 3.1, standing, the body free along the board too, leaning with the face, softer knees with a strength cap, opt-in, to ride.
    ...riderSwitch(),
    // `?feltFrame=deck`: the standing riders' felt vertical is low-passed on the deck's own axes, as a body-fixed sensor does, instead of in the world (step 3.3c), opt-in, to ride.
    ...feltFrameSwitch(),
    // `?kneeRoom=achieved`: the new surfer's balance reads the knees' travel left at the depth its leg has reached, not the one commanded, so its own knee drop no longer spends the whole of Compress's travel on a standing stance (step 3.3f), opt-in, to ride.
    ...kneeRoomSwitch(),
    // `?stanceReach=keep`: a deep crouch keeps the riding stance's hip range and free arms, so Compress keeps its catching reach as well as its lower centre of mass (step 3.3h, the owner's ruling of 2026-11-16), opt-in, to ride.
    ...stanceReachSwitch(),
    // `?ankleLimit=feet`: the ankle's torque is bounded by the moment the soles can transmit, `legLoad` × the feet's half-width across (step 3.3i; the bound `LEAN_IN_RATE` derives at 93 N·m and nothing enforced), opt-in, to ride.
    ...ankleLimitSwitch(),
    // `?ankleRange=load|wide`: the bound on the rest the balance may command at the ankle, off the live sole or doubled (step 3.3k; step 3.3j measured the shipped ±14.32° at its stop in 62 of 72 falls), opt-in, to ride.
    ...ankleRangeSwitch(),
    // `?bankClamp=off`: the 70 degree clamp on the MEASURED bank lifted at `AttachedRider.frame`'s three sites (step 3.4i; step 3.4h read `bankFall` at 70.00 exactly in 21 of 24 runs, so the fall classifier's 45 degree threshold sat on a truncated column), opt-in, to ride.
    ...bankClampSwitch(),
    // `?bodyBank=hip`: the contact's bound gains the trunk rotor's own angular momentum rate (step 3.5i, the spec's step 3.1) —
    // the term the centre-of-pressure identity has and `project` left out, so a body whose trunk is being thrown stops paying
    // for its own hip strategy at the sole. `tip` 90 of 90 -> 66 of 90 on his spot. Opt-in, to ride.
    ...bodyBankSwitch(),
    // `?askCap=1.5|2|4|4.5|9`: the lean the rider ASKS for — the balance's own reference and the steer's request alike —
    // bounded by atan(v²/(g R_min)) at every speed on this minimum carved radius in metres, in place of the shipped
    // 4.5 m with no ask at all off the plane (step 3.5a, the owner's ruling of 2026-11-17), opt-in, to ride.
    ...askCapSwitch(),
    // `?stanceDeep=off`: the stance ladder's fourth rung, the tube tuck's 0.45 m, read by the balance's plant and by its gain schedule, SHIPS (step 3.5b, the owner's ruling D of 2026-11-17 "keep the row"; the achieved depth already passed the old 0.30 m clamp in 0.11-0.96 of Compress's live ticks), and `off` is the old three-row plant, kept to price a ride against this track's published history.
    ...stanceDeepSwitch(),
    // `?deepen=on`: the deepen button — full manual crouch reaches the tube tuck's 0.45 m anywhere and Compress does not fade it away, so the crouch key dips whatever stance is held (step 3.5b, ruling C; on the owner's input only, no clock and no stamina), opt-in, to ride.
    ...deepenSwitch(),
    // `?armCarry=on|rest`: the arm carriage channel — the drawn standing hands get a height, a spread and a left/right of their own, answering the player's own stick and never leg depth (both depth links are refuted by the footage): both hands low and in at rest, the lead hand down at the rail with the rear arm up and back at a turn's load, the rear arm overhead on a hard ask only, fast up and slow back; `rest` is the rest carriage alone (step 3.5g, rows 4, 5 and 15 of `engine-target.md`; drawing only, no force, no clock), opt-in, to ride.
    ...armCarrySwitch(),
    // `?flows=three`: Vicente's three-flow surfer, part 1 (step 3.6z, `docs/research/stability/three-flow/`): the surfer's reactions drawn only (the arms from the plan's asked lean, the lead hand at the water, the brace from the judge's reserve, the head looking into the plan's turn and the trunk folding with the turn) and the plan's way in with the shipped library, which is empty, so the movement is today's; opt-in, to ride.
    ...flowsSwitch(),
    // `?legTwist=chain`: the planted legs resist the hips' twist (step 3.8a, `docs/research/stability/lower-stance/`): a passive stiffness and damping, the ankles' through the hips' lever over the leg's length, so it grows as the legs bend; opt-in, to ride.
    ...legTwistSwitch(),
    // `?twistPicture=on` (with `?legTwist`): the balance designed for the legs' twist; `?legTwistDamp=0.5|1` (with `?legTwist=braced`): the legs' damping toward 3.8a's CF8, a sensitivity (step 3.8b, `docs/research/stability/agile-compress/`); opt-in, to ride.
    ...twistPictureSwitch(),
    // `?ankleLever=body|on`: the across ankle's spring against the weight's lever (step 3.8c, `docs/research/stability/deep-lean/`): every stance keeps standing tall's ratio of the ankle's stiffness to the weight's toppling stiffness; `on` also designs the balance's picture by it; opt-in, to ride.
    ...ankleLeverSwitch(),
    // `?leanMetres=moment|height|moment-stick|height-stick|moment-body|height-body`: the deep stances asked for the lean that puts standing tall's moment on the board (step 3.8d, `docs/research/stability/lean-metres/`); `?turnDip=on`: the dip built into Compress at the turn's entry, a diagnostic; opt-in.
    ...leanMetresSwitch(),
    // `?rollEdge=on|low|tall|keep|ahead`: while a deep stance and the stick are held, the lean asked eased back toward the body's own once the board nears the edge (step 3.8e, `docs/research/stability/roll-edge/`); opt-in.
    ...rollEdgeSwitch(),
    // `?boardFirst=hips|feet|pace`: at the stick's reversal the hips' twist (and with `feet` the ankles) act the new way for a window, `pace` adds the lean's pace x2 for the reversal (step 3.8p, `docs/research/stability/board-first/`); opt-in.
    ...boardFirstSwitch(),
    // `?reverseDip=sink|sink-pace|up-pace|sink-pace-compress` (the last: `sink-pace` in Compress only, step 3.8t): at the stick's reversal the legs sink half a rung and come back (`sink`), with the lean's pace x2 for the reversal (`sink-pace`), or Compress let go for 0.25 s with the pace x2 (`up-pace`, a diagnostic) (step 3.8r, `docs/research/stability/reverse-dip/`); opt-in.
    ...reverseDipSwitch(),
    // `?entryPace=sink-pace|compress|pace|pace-compress`: at the stick's onset from centre the legs sink half a rung (3.8q's E2) with the lean's pace x2 for the entry (`sink-pace`), the same only with Compress held (`compress`), or the doubled pace alone (`pace`, a diagnostic) (step 3.8u, `docs/research/stability/entry-pace/`), or the doubled pace alone only with Compress held (`pace-compress`, step 3.8v, `docs/research/stability/quick-lean/`); opt-in.
    ...entryPaceSwitch(),
    // `?stanceFwd=5|10|15`: both feet, the stance point and the feet's pressure target sit 5, 10 or 15 cm further toward the nose (step 3.9b, `docs/research/stability/stance-forward/`); opt-in.
    ...stanceFwdSwitch(),
    // `?carveRelease=r1|r2|r3`: the exit, carve forward and release back: at the stick's release with Compress held the feet's pressure target goes back 0.15 m with the ankle's push, and comes back once the board is flat; r1 with the stance 10 cm forward, r2 with the target 0.10 m forward while steering, r3 the release alone (step 3.9d, `docs/research/stability/carve-release/`); opt-in.
    ...carveReleaseSwitch(),
    // `?exitEarly=x1|x2`: the exit starts as the stick eases back: with Compress held, once the stick's deflection drops below 0.7 of its held peak while still past the deadband and moving toward centre, 3.9d's release back (the pressure target 0.15 m back with the ankle's push) starts then, not at the centre; x1 today's stance, x2 the stance 10 cm forward (step 3.9e, `docs/research/stability/exit-early/`); opt-in.
    ...exitEarlySwitch(),
    // `?hipLead=compress`: at the stick's onset from centre, with Compress held (not at a reversal, not with Snap), the hip-across rotor throws the upper body away from the steer for a short window; its reaction leans the body and rolls the deck into the turn (step 3.9l, `docs/research/stability/hip-lead/`); opt-in.
    ...hipLeadSwitch(),
    // `?climbUnder=on`: after a fall, once the hands have the board deck-up and turned, they bring it under the chest (a spring between the chest and its place over the deck, the board taking the opposite, within the hold's caps) before the climb back on; past 1 s of trying, the climb as it ships (step 3.9k part 7, `docs/research/stability/climb-under/`); opt-in.
    ...climbUnderSwitch(),
    // `?frontPump=on`: the front pump on a button (pad L3 standing, key F): one press drops the legs, then extends them, about 0.5 s, with a push along the board's heading from the stance held (normal 100 %, Crouch 65 %, Compress 35 %, Snap 0), faded from 6 to 10 m/s (step 3.9o, `docs/research/stability/front-pump/`); opt-in. `?frontPump=legs`: the leg-driven press instead: once the body stops rising on its legs, the legs bend and press the board in a smooth 0.05 m dip over 0.6 s (less in deeper stances), the drive from the feet's press (step 3.9p, `docs/research/stability/front-pump-legs/`; provisional); opt-in.
    ...frontPumpSwitch(),
    // `?trunk=mass`: the new surfer's hip rotor folds the mass model's trunk, head and arms about the pelvis, and the drawn trunk stops being a function of leg depth (step 3.5h, rows 1-2 of the engine target), opt-in, to ride.
    ...trunkSwitch(),
    // `?buoyFrame=hull`: the water's hydrostatic support points along the hull's own normal where the deck is dry and the board planes, as Savitsky's method resolves it, instead of along the water's surface normal (step 3.3d), opt-in, to ride.
    ...buoyFrameSwitch(),
    // `?waterHeel=tilt`: the balance's internal model reads the water's derivatives at the board's heel against the WATER,
    // with the face's own tilt as a measured input, instead of at its roll from the world's level (step 3.3p), opt-in, to ride.
    ...waterHeelSwitch(),
    // `?mountAgree=deck|felt|both`: the mount places the standing body square to the deck at any entry speed, and/or seeds
    // the felt vertical's low pass at the face's own normal, so the moment of standing up agrees with its own argument (step 3.4e), opt-in, to ride.
    ...mountAgreeSwitch(),
    // `?riderBody=two`: the balance's internal plant gives the rider's body an inertia of its own and solves the lateral
    // accelerations together, instead of a point mass on a massless leg with a substituted force at the feet (step 3.4a), opt-in, to ride.
    ...riderBodySwitch(),
    // `?riderCost=point|fixed|plant`: the balance's two optional costs (the bank's own limit per stance, the capture point's
    // rank-one cost) turned on together, with the capture point's ω₀ the point mass's, the body's own or the plant's own (step 3.4b), opt-in, to ride.
    ...riderCostSwitch(),
    // `?plantFloor=4.5|5|6`: the balance's internal model is built on the lowest MEASURED row of its water table at or above
    // this speed, so a design below 4 m/s stops inheriting row '4', the table's own sign-turnover row (step 3.4m), opt-in, to ride.
    ...plantFloorSwitch(),
    // `?plantSpeed=face`: the balance's internal model reads its water tables at the equivalent speed min(12, 1.68 v),
    // the speed at which the table's own free-trim rows have the board's ridden attitude (step 3.5w), opt-in, to ride.
    ...plantSpeedSwitch(),
    // `?faceTrim=on|model`: the face's tilt is a sensed input of the balance's own model, through the face's whole
    // first-order column; 'on' also holds the face's neutral trim (step 3.5r), opt-in, to ride.
    ...faceTrimSwitch(),
    // `?holdLine=ref`: standing with the stick centred, the balance holds the line he came out of a turn on, by asking the
    // coordinated lean of the turn back to it (step 3.5s), opt-in, to ride.
    ...holdLineSwitch(),
    // `?leanPace=stance`: the lean asked comes in at its own derivation's pace at the stance's height, faster in Crouch and
    // Compress (step 3.6b), opt-in, to ride.
    ...leanPaceSwitch(),
    // `?turnGains=firm`: while a lean is asked, the balance's gains at half its effort weight (step 3.6b), opt-in, to ride.
    ...turnGainsSwitch(),
    // `?pushAnkle=<s>`, `?pushTwist=<s>`, `?wobbleNotch=<Q>`: the balance's feedback scaled per command and notched at the
    // deep stances' swing, in proportion to the depth (step 3.6h), opt-in, to ride.
    ...driftSwitches(),
    // `?turnAim=board`, `?turnPlan=<s>`, `?notchScope=state|stance`: the balance's reference in a turn begun in Compress or
    // Crouch, and the wobble filter's variants (step 3.6i), opt-in, to ride.
    ...entrySwitches(),
    // `?turnFirst=aim|on`: the balance aims neither the turn rate nor the slip; with `on` the stick tilts the board past
    // the body and the lean follows the felt vertical (step 3.6j), opt-in, to ride.
    ...turnFirstSwitch(),
    // `?deepPicture=on`: the balance's Compress and Crouch designs on the validated picture (3.6n's R1 riding straight,
    // fading to today's by the 12° cap), standing tall unchanged (step 3.6t), opt-in, to ride.
    ...deepPictureSwitch(),
    // `?fastRail=on|early`: the fast-turn hold, the balance's rail table from 3.9q phase 4's measured rows above 11.0 m/s
    // (`on`) or 10.5 m/s (`early`), today's below (step 3.9v phase 2), opt-in, to ride.
    ...fastRailSwitch(),
    // `?bothHeld=deeper`: with the crouch and Compress both held, Compress's own pieces run while it is the deeper, opt-in, to ride.
    ...bothHeldSwitch(),
    // `?waterPicture=on|quick|tall|plan|face`: while Crouch or Compress is held, the balance that knows how the water answers a rolled board (`quick`: with a
    // cheaper trunk, which turns further and spends more speed); today's in Snap and riding straight under 8 m/s. `tall`: standing tall too, in a turn.
    // `plan`: `tall` with a planned way into the lean, to ride with `?foamLayer=steady`. `face`: `plan` that knows how a sloping face pushes the body
    // back up. Opt-in, to ride.
    ...waterPictureSwitch(),
    // `?standRise=slow|gentle|path`: 1.2 s from the landing crouch to the riding stance instead of 0.8 (`gentle`: up first, then easing into it;
    // `path`: `gentle`, but once Crouch is held the body goes one way to the height of the stance held), opt-in, to ride.
    ...standRiseSwitch(),
    // `?kneeEnd=release`: the knees the balance bent by itself come back with Compress let go, opt-in, to ride.
    ...kneeEndSwitch(),
    // `?balanceKnees=off`: the balance doesn't bend the knees by itself, opt-in, to ride.
    ...balanceKneesSwitch(),
    // `?legPace=feet`: the legs fold and come up only as fast as the feet can bear, opt-in, to ride.
    ...legPaceSwitch(),
    // `?comeUp=quick`: letting go of the stick and the stance in a turn stands the surfer up, opt-in, to ride.
    ...comeUpSwitch(),
    // `?leanIn=quick`: in Crouch and Compress the lean follows the stick quicker on its way into a turn, opt-in, to ride.
    ...leanInSwitch(),
    // `?quickHands=off|on|late`: a quick push of the stick and Compress let go quickly turn the surfer quicker, opt-in, to ride.
    ...quickHandsSwitch(),
    // `?turnForce=on`: the stick says how tight the turn is and the lean follows its force, opt-in, to ride.
    ...turnForceSwitch(),
    // `?turnHold=free`: and with the full stick in the turn back the balance's plan isn't slowed by the capture point's margin, opt-in, to test.
    ...turnHoldSwitch(),
    // `?turnBack=long`: the long turn back, the legs folded through the change of side and then long, opt-in, to test.
    ...turnBackSwitch(),
    // `?snapMove=rhythm`: the Snap's button only says when, and the surfer turns with the balance they ride with otherwise, opt-in, to ride.
    ...snapMoveSwitch(),
    // `?snapLine=free|throw|always`: pressed on a straight line the button takes no lean from the stick, or throws as well, or throws at any speed and from any stance, opt-in, to test.
    ...snapLineSwitch(),
    // `?backFoot=press`: the press of the back foot on a button (X and R5, Q), opt-in, to ride.
    ...backFootSwitch(),
    // `?railWet=on`: while a surfer stands on it, the water climbs the tilted bottom of the board, opt-in, to test.
    ...railWetSwitch(),
    // `?wallGlide=on`: while a surfer stands on it, the board's bottom carries at steep angles what towed plates carry, opt-in, to test.
    ...wallGlideSwitch(),
    // `?deckRead=board`: the balance reads the deck as the ankles feel it, with the nose up too, opt-in, to test.
    ...deckReadSwitch(),
    // `?climbWater=board`: climbing back on after a fall, a part of the body is dry only inside the board, opt-in, to test.
    ...climbWaterSwitch(),
    // `?fallUp=on`: after a fall the get-up button swims up too, and the drawn head is where the body's is, opt-in, to test.
    ...fallUpSwitch(),
    // `?fallBody=muscles`: the fallen body has muscles, limbs of their own size in the water, and the drawing follows them, opt-in, to test.
    ...fallBodySwitch(),
    // `?slowBoard=square`: on a slow board, with the stick centred, the surfer stands square to the water, opt-in, to test.
    ...slowBoardSwitch(),
    // `?pressure`: the ride's status tells where the feet press, for the pressure map; the ride is the same.
    ...pressureSwitch(),
    ...lyingSwitch(),
    // `?slipAim=loose|game|both`: the balance's slip — its cost relaxed, its aim at the game's, or both (step 3.6s),
    // opt-in, to ride.
    ...slipAimSwitch(),
    // `?deepScope=stance` (with `?deepPicture=on`), `?slipShare=third`: the turn on a calm entry, each only under the entry
    // mark — the deep picture only there, and the steady turn's slip at 1/3 with its yaw rate held (step 3.6u), opt-in, to ride.
    ...calmTurnSwitches(),
    // `?cueLater=on`: the pop-up cue the player is shown waits until the board moves 3.6 m/s through the water (step
    // 3.5u), opt-in, to ride.
    ...cueLaterSwitch(),
    // `?deckHollow=on`: a banked planing board's deck, and the standing rider's legs over it, stay dry in the open hollow behind the low rail's entry (deck-hollow), opt-in, to ride.
    // `?deckHollow=dry` (3.8j): the same plus the tail's air path, so the slow, nose-high board's legs stay dry while it planes.
    ...deckHollowSwitch(),
    // `?boardSpray=off`: no spray off the boards, as before board-spray, for A/Bs.
    ...boardSpraySwitch(),
    // `?lipVeil=on`: a plunging lip throws Erinin's veil and the breaker's air carries it (C2 step 5g), opt-in, to look at.
    ...lipVeilSwitch(),
    // `?sprayMist=thin`: mist thins as it spreads, and no drop stands before the lens as a cluster of dots; `loose`: nor as a star of dots farther off; drawn only, opt-in, to look at.
    ...sprayMistSwitch(),
    // `?spraySheet=off`: the boards' spray leaving the hull as drops, without the curtain, as before spray-sheet.
    ...spraySheetSwitch(),
    // `?snapFan=old`: the boards' spray as before snap-fan (a steep jet's exit; other players' spin is the page's), for A/Bs.
    ...snapFanSwitch(),
    // `?duckBody=old`: the duck-dive's single rigid rider and the board's planing law at any depth, as before duck-two-body.
    ...duckBodySwitch(),
    // `?canyonBeachLook=off`: the Canyon's beach peaks drawn and felt as the solver breaks them, as before canyon-beach-look.
    ...(settings.spot === 'canyon' ? canyonBeachLookSwitch() : {}),
    // `?canyonReefSeq=off`: the Canyon's reef counting its onsets as main did until canyon-reef-sequence, for A/Bs.
    ...(settings.spot === 'canyon' ? canyonReefSeqSwitch() : {}),
    ...overrides,
  };
}

/**
 * The `?startOut=<m>` dev switch (`SurfZoneConfig.startOut`): where the rider starts and relaunches, m seaward of the
 * take-off, in place of the spot's own (`rideLineupOffset`), to compare starts; nothing when absent or not a number.
 */
export function startOutSwitch(search?: string): { startOut?: number } {
  const text = devParam('startOut', search)?.trim();
  const metres = text ? Number(text) : Number.NaN;
  return Number.isFinite(metres) ? { startOut: metres } : {};
}

/** The `?startAlong=<m>` dev switch (`SurfZoneConfig.startAlong`): where the rider starts and relaunches along the shore, in place of the spot's own (`rideLineupAlong`), to compare starts; nothing when absent or not a number. */
export function startAlongSwitch(search?: string): { startAlong?: number } {
  const text = devParam('startAlong', search)?.trim(), metres = text ? Number(text) : Number.NaN;
  return Number.isFinite(metres) ? { startAlong: metres } : {};
}

/**
 * The `?canyonTube=on` dev switch (`SurfZoneConfig.sweptBarrel` true at the Canyon): the reef's swept tubes, drawn and
 * felt, as main ran them from 2026-10-22 until canyon-beach-break. Off by default since (the owner, 2026-10-23: "I really
 * don't want the Canyon to have a tube; spilling waves are supposed to be the default for the Canyon. The tube in the
 * video isn't surfable"): the reef's spilling curl and its white draw every wave, as before the tubes were wired. The
 * barrel's wiring is kept for the tube work to come; online rooms run the default.
 */
export function canyonTubeSwitch(search?: string): { sweptBarrel?: true } {
  return devParam('canyonTube', search)?.trim().toLowerCase() === 'on' ? { sweptBarrel: true } : {};
}

/**
 * The `?barBreak=vb|kennedy` dev switch (`SurfZoneConfig.barBreak`, canyon-bar-break W1; the owner, 2026-12-08: "Yes, test
 * it" and "Test both"): Canyon B's bars on Vincent & Briggs' pair (onset 0.45, end 0.35) or Kennedy's 0.65, in place of
 * their 0.40. Off by default; read on version B alone (`?canyonWaves=true` or `?canyonBed=b`); anything else, nothing.
 */
export function barBreakSwitch(search?: string): { barBreak?: BarBreakRule } {
  const rule = devParam('barBreak', search)?.trim().toLowerCase();
  return rule === 'vb' || rule === 'kennedy' ? { barBreak: rule } : {};
}

/**
 * The `?canyonMiddle=shifted` dev switch (`SurfZoneConfig.canyonMiddle`, canyon-middle W4; the owner, 2026-12-12: "i want
 * that middle to filled with waves so the area makes sense", "Yes, breaking waves", then his pick "Shifted"): version B's
 * channel between its reef bowl and its downcoast bar gets a third sandbar peak, joined to the downcoast bar and far
 * enough from the bowl to keep most of its waves. Off by default; read on version B alone (`?canyonWaves=true` or
 * `?canyonBed=b`); anything else, nothing (since W4c that includes the removed 'joined', 'rips' and 'whole').
 */
export function canyonMiddleSwitch(search?: string): { canyonMiddle?: CanyonMiddle } {
  const middle = devParam('canyonMiddle', search)?.trim().toLowerCase();
  return middle === 'shifted' ? { canyonMiddle: middle } : {};
}

/**
 * The `?canyonLine=straight` dev switch (`SurfZoneConfig.canyonLine`, canyon-straight; the owner, 2026-12-15: "the wave is
 * also not straight … this wave is not parellel to the beach its clearly arc. this needs to be fixed"): version B's two
 * outer arms run on to the map's edges, and the two deep lanes at its sides go. Two lengths in the bed
 * (`CANYON_STRAIGHT_REACH`). Off by default; read on version B alone (`?canyonWaves=true` or `?canyonBed=b`).
 *
 * `?canyonLine=reef` (canyon-reef, 2026-12-23): the straight map with the slanted reef, with its own swell and breaking
 * (`canyonReefConfig`); off by default, and it needs no other switch. Anything else, nothing.
 */
export function canyonLineSwitch(search?: string): { canyonLine?: CanyonLine } {
  const line = devParam('canyonLine', search)?.trim().toLowerCase();
  return line === 'straight' || line === 'reef' ? { canyonLine: line } : {};
}

/** The `?swellForm=whole` dev switch (`SurfZoneConfig.swellForm`, whole-waves, 2027-01-01): the Canyon's waves as whole waves that keep their form. Off by default; anything else, nothing. */
export function swellFormSwitch(search?: string): { swellForm?: 'whole' } {
  return devParam('swellForm', search) === 'whole' ? { swellForm: 'whole' } : {};
}

/** The `?seaSets=on` dev switch (`SurfZoneConfig.seaSets`, wave-sets, 2026-12-31): the Canyon's waves come in sets. Off by default; anything else, nothing. */
export function seaSetsSwitch(search?: string): { seaSets?: 'on' } {
  return devParam('seaSets', search) === 'on' ? { seaSets: 'on' } : {};
}

/**
 * The `?canyonFace=steep` dev switch (`SurfZoneConfig.canyonFace`, canyon-steep, 2026-12-23): beside the white on the
 * slanted reef the wave's face stands up to 80 degrees near its top. Off by default; it needs `?canyonLine=reef`, where
 * `?canyonPocket` is never read (`canyonReefConfig`), so the two never meet. Anything else, nothing.
 * `&canyonFaceTop=65,80` with it: the steepest angle on a low face and on a high one, degrees (`steepTop`).
 * `&steepPace=half` with it: the wall's water comes at the pace of its half height (`SteepPatch.halfPace`); `=face`: and never faster than a real face runs (`facePace`).
 */
export function canyonFaceSwitch(search?: string): { canyonFace?: 'steep'; canyonFaceTop?: [number, number]; steepPace?: 'half' | 'face' } {
  if (devParam('canyonFace', search)?.trim().toLowerCase() !== 'steep') return {};
  const [low, high] = (devParam('canyonFaceTop', search) ?? '').split(',').map(Number), pace = devParam('steepPace', search)?.trim().toLowerCase();
  return { canyonFace: 'steep', ...(low >= 30 && low <= 85 && high >= 30 && high <= 85 ? { canyonFaceTop: [low, high] as [number, number] } : {}), ...(pace === 'half' || pace === 'face' ? { steepPace: pace } : {}) };
}

/**
 * The `?canyonHold=on` dev switch (`SurfZoneConfig.canyonHold`, canyon-hold, 2026-12-16): along version B's two outer arms
 * a wave may not start breaking ahead of its own white, which then runs along the wave at `CANYON_HOLD.pace` (5 m/s; on
 * the straight line the sea's own break ran at up to 9.6). A number in its place, 2 to 12 m/s, is that pace, for A/Bs.
 * `?holdLimit=<ratio>` beside it (0.5 to 1.5): a crest whose height over its still depth passes it breaks wherever its
 * white is. Off by default; read on version B alone, with or without `?canyonLine` and `?canyonPocket`; anything else,
 * nothing.
 */
export function canyonHoldSwitch(search?: string): { canyonHold?: number; canyonHoldLimit?: number } {
  const hold = devParam('canyonHold', search)?.trim().toLowerCase();
  if (hold === undefined || hold === '') return {};
  const pace = hold === 'on' ? CANYON_HOLD.pace : Number(hold);
  if (!(pace >= 2 && pace <= 12)) return {};
  const limit = Number(devParam('holdLimit', search)?.trim() || Number.NaN);
  return { canyonHold: pace, ...(limit >= 0.5 && limit <= 1.5 ? { canyonHoldLimit: limit } : {}) };
}

/**
 * The `?canyonAgeJoin=<J>` dev switch (`SurfZoneConfig.canyonAgeJoin`): the Canyon's breaking age passes through the
 * diagonal parents only where the cell rises at J √(g h) or faster; 0 is rule A, the Canyon before canyon-wave-r2 (its
 * default is `CANYON.ageJoin`, 0.5). A number of 0 or more, else nothing.
 */
export function canyonAgeJoinSwitch(search?: string): { canyonAgeJoin?: number } {
  const text = devParam('canyonAgeJoin', search)?.trim();
  const join = text ? Number(text) : Number.NaN;
  return Number.isFinite(join) && join >= 0 ? { canyonAgeJoin: join } : {};
}

/**
 * The `?poolAgeJoin=<J>` dev switch (`SurfZoneConfig.poolAgeJoin`): the Wave Pool's Barrel floor's breaking age passed along
 * its crests at J (0: rule A, as before pool-barrel's gate and as its training floor runs), in place of `POOL_BARREL.ageJoin`.
 */
export function poolAgeJoinSwitch(search?: string): { poolAgeJoin?: number } {
  const text = devParam('poolAgeJoin', search)?.trim();
  const join = text ? Number(text) : Number.NaN;
  return Number.isFinite(join) && join >= 0 ? { poolAgeJoin: join } : {};
}

/**
 * The `?poolBarrel=aframe` dev switch (`SurfZoneConfig.poolBarrel`): the Wave Pool's Barrel on step 1's mirrored A-frame
 * (`POOL_BARREL`) in place of its straight reef, at the Barrel sizes' machine heights.
 */
export function poolBarrelSwitch(search?: string): { poolBarrel?: 'aframe' } {
  return devParam('poolBarrel', search)?.trim() === 'aframe' ? { poolBarrel: 'aframe' } : {};
}

/**
 * The `?poolFloor=ledge` dev switch (`SurfZoneConfig.poolFloor`, pool-ledge-floor 2026-11-08): the straight Barrel's reef
 * face as the advisor's step-7 ledge (`POOL_LEDGE`), which the owner adopted on the M4 L13 batch; anything else keeps
 * today's face. `?poolFloor=inside` (after-tube, 2026-11-11; ruling 12): today's face with a shallow shelf behind the
 * reef's top (`POOL_INSIDE`), so the whitewater behind the tube runs on. One or the other, not both. Online rooms always
 * run the default.
 */
/**
 * The `?poolSize=ref` dev switch (`SurfZoneConfig.poolSize`, pool-look-reference 2026-11-11; ruling 13): the straight
 * Barrel re-sized to the owner's reference, today's 1.8 m Barrel 1.11 times larger for 2 m faces (`POOL_REF`), in place of
 * the Small / Big choice. Anything else keeps today's sizes. Online rooms always run the default.
 */
export function poolSizeSwitch(search?: string): { poolSize?: 'ref' } {
  return devParam('poolSize', search)?.trim().toLowerCase() === 'ref' ? { poolSize: 'ref' } : {};
}

/**
 * The widths `?poolWindow` takes, m: the straight reef and its slopes span x −66 to 118, so the wrap column stays plain
 * platform. Since step 4 (ruling 16) the reference's reef is × 1.11 along its line and spans x −72 to 128: its own 311 m
 * window holds it, but a window under about 270 m does not, so A/Bs on narrow windows go with `?poolReef=short` (the
 * first build's: `?poolSize=ref&poolWindow=280&poolReef=short`).
 */
export const POOL_WINDOW_RANGE = { min: 240, max: 400 } as const;

/**
 * The `?poolWindow=<metres>` dev switch (pool-look-reference step 2, 2026-11-11; ruling 14): the width of the straight
 * Barrel's wrapped window at the reference size, in place of its 311 m (`POOL_REF.alongShore`), for A/Bs:
 * `?poolSize=ref&poolWindow=280` is the first build's window. A whole number of metres from 240 to 400 (rounded);
 * anything else keeps 311 m. Read only together with `?poolSize=ref` (`poolRefConfig`): without it, and in online rooms
 * (which pin `poolSize`), it does nothing. The machine's direction follows the width (`poolStraightDirection`).
 */
export function poolWindowSwitch(search?: string): { poolWindow?: number } {
  const raw = devParam('poolWindow', search)?.trim();
  const value = raw ? Math.round(Number(raw)) : Number.NaN;
  return value >= POOL_WINDOW_RANGE.min && value <= POOL_WINDOW_RANGE.max ? { poolWindow: value } : {};
}

/**
 * The `?poolHeld=old` dev switch (pool-look-reference step 4, 2026-11-11; ruling 16): the reference size's tube case held
 * at the frame the old rule finds (`big`'s frame 176, whose jet area counts the void too), for A/Bs against the jet-step
 * test (`heldFrameJetStep`, frame 175). Read only together with `?poolSize=ref` (`poolRefConfig`): without it, and in
 * online rooms (which pin `poolSize`), it does nothing.
 */
export function poolHeldOld(search?: string): boolean {
  return devParam('poolHeld', search)?.trim().toLowerCase() === 'old';
}

/**
 * The `?poolReef=short` dev switch (pool-look-reference step 4, 2026-11-11; ruling 16): the reference size's reef with
 * the 1.8 m Barrel's own lengths along its line (235 m long from x 115, take-off at s 40, the front's reach s 20 to 100),
 * as before step 4, for A/Bs against the lengths × 1.11 (`POOL_REF`). Read only together with `?poolSize=ref`
 * (`poolRefConfig`): without it, and in online rooms (which pin `poolSize`), it does nothing.
 */
export function poolReefShort(search?: string): boolean {
  return devParam('poolReef', search)?.trim().toLowerCase() === 'short';
}

/**
 * The `?poolReach=long` dev switch (pool-look-reference step 5, 2026-11-12; ruling 17): the reference size's tube front
 * follows crests to s 150 along the long reef, not 111 (`POOL_REF_FRONT_REACH_LONG`), so the tube is 39 m longer. Read
 * only together with `?poolSize=ref` and without `?poolReef=short` (`poolRefConfig`): otherwise, and in online rooms
 * (which pin `poolSize`), it does nothing.
 */
export function poolReachLong(search?: string): boolean {
  return devParam('poolReach', search)?.trim().toLowerCase() === 'long';
}

export function poolFloorSwitch(search?: string): { poolFloor?: 'ledge' | 'inside' } {
  const value = devParam('poolFloor', search)?.trim().toLowerCase();
  return value === 'ledge' || value === 'inside' ? { poolFloor: value } : {};
}

/**
 * The `?poolTube=off` and `?poolCrash=off` dev switches (`SurfZoneConfig.sweptBarrel`, `.sweptCrash`; pool-barrel-drawing,
 * 2026-11-01): the Wave Pool's straight Barrel as merged before its tube was drawn (no swept barrel: the solver's white and
 * its lip sheet), or with its tube drawn and felt but the solver's own lip throws in place of the tube's jets (the crash's
 * A/B: the crash changes the pool's water). Nothing otherwise; online rooms run the default.
 */
export function poolTubeSwitch(search?: string): { sweptBarrel?: false; sweptCrash?: false } {
  if (devParam('poolTube', search)?.trim().toLowerCase() === 'off') return { sweptBarrel: false };
  return devParam('poolCrash', search)?.trim().toLowerCase() === 'off' ? { sweptCrash: false } : {};
}

/**
 * The surfable tube's dev switches (`SurfZoneConfig.tubeFace`, `.tubeFrom`, `.tubeLag`, `.tubeClock`; pool-tube-face,
 * 2026-11-03, the water-physics advisor's step 3 ruling): `?tubeFace=old`, the support the loft's floor wherever it is;
 * `?tubeFrom=piece`, the fitted piece (the crest anchor, the forward rest, zero lag, the 2× clock); both together, the
 * build before; `?tubeLag=0`, the join at the white; `?tubeClock=old`, the 2× catch-up after the throw. Step 7, Q1's
 * (pool-tube-wall, 2026-11-04, the advisor's ruling): `?tubeAnchor=old`, the anchor's shift afresh each build (no
 * continuity); `?tubeForm=old`, the lagged join and clock of step 6 (no formation by distance); `?tubeThrow=break`, by
 * distance, the throw waits for the solver's break too; `?wallFlow=old`, the wall's water the solver's flow. The first three
 * of those old together are step 6's build. The step 7 follow-up's (pool-tube-contact, 2026-11-05, the advisor's second
 * ruling): `?tubeContact=old`, a body's water from the vertical line through it; `?tubeCap=old`, the anchor's cap at 0.3 C;
 * `?tubeMerge=old`, joins and overlap drops as before; all three old together are main's build before it. `?tubeGuard=on`
 * (opt-in) turns on the retire guard by the case's open time. Ruling 3's (pool-tube-track, 2026-11-05, the advisor's third
 * ruling): `?tubeInertia=old`, no water acceleration on the added mass in the wall water; `?tubeInertia=path`, that
 * acceleration along the board's path even with `?wallBody=stream` (which takes the water's own, step 2 of the surfer
 * track, docs/research/board-in-water/b-wall); `?tubeRetire=old`, contour-thrown
 * points retired unbroken as before; both old together are main's build before it; `?tubeTrack=on` (opt-in), the smooth
 * wall (the trough read, the tracked anchor, the wall water's speed, normal speed and blend); `?tubeBuoy=on` (opt-in), the
 * wall water's buoyancy along the true normal past the clamp; `?tubeDrop=on` (opt-in), the lighter of two overlapping strips
 * gives way. Ruling 4's rank 1 (form-clock, 2026-11-11, the advisor's fourth ruling): `?formClock=old`, step 7's formation
 * clock exactly; `?formClock=c1`, the C1 clock (a rate that follows −D/C_p critically damped, a sub-cell crest, the wall
 * water on the same rate); neither: `FORM_CLOCK_DEFAULT`'s. Ruling 5's (tube-seam, 2026-11-11), opt-in: `?tubeSeam=blend`,
 * the seam blend (one weight for the case's loft, contact and flow, by its height over the solver's surface and its slice
 * clock), with `?seamTau=on,full` (the clock's course, s; −0.5,0 without it) and `?seamBand=m` (the height band; 0.25),
 * both read with it alone. Ruling 6's (wall-body, 2026-11-11), opt-in: `?wallBody=stream`, the streamline wall water (the
 * case's water follows its surface at the wave's own speed), read with `?tubeSeam=blend` alone. Ruling 7's step 1
 * (crest-line, 2026-11-11), opt-in: `?crestLine=sub` or `?crestLine=top`, each front point stands where its crest stands
 * within its cell before its throw (by the parabola through three cells, or by the centre of the crest's top quarter).
 * Ruling 17's (pool-look-reference step 5, 2026-11-12), opt-in: `?tubeForm=early`, the seam blend's share runs from −2.3
 * to −0.7 √(h0/g) before the throw (h0 the point's foot depth), not over the last 0.5 s; the switch turns `?tubeSeam=blend`
 * and `?crestLine=top` on by itself (a `?crestLine=sub` given is kept), and a `?seamTau` given with it wins.
 * Ruling 18's build 1 (pool-look-reference step 6, 2026-11-12), opt-in: `?anchorLine=smooth`, the kept anchor shifts
 * smoothed along the crest once more and the loft's records joined by a C1 curve, read with the crest line alone
 * (`?crestLine`, or `?tubeForm=early`). Its build 2, opt-in: `?loftMesh=arc`, the loft's vertices before the throw at
 * fixed shares of the crest-to-toe arc (the same curve, no pleats where the lip mark slides).
 * Ruling 21 (pool-look-reference step 9, 2026-11-12), opt-in and with the seam blend alone: `?wallFoot=dug`, the wave's
 * front keeps the case's own surface where it lies under the sea, and returns to the sea ahead of the toe.
 * Ruling 11's step 1 (after-tube, 2026-11-11), opt-in: `?afterTube=roller`, the Canyon's roller lens seeded where the
 * lip touches down, drawn only (the rider's water does not read it).
 * Online rooms run the defaults (the guard, the smooth wall, the buoyancy, the drop rule, the seam blend, the streamline
 * wall water, the crest line, the smooth anchor line, the arc mesh, the dug foot and the after-tube roller off).
 */
export function tubeFaceSwitches(search?: string): Pick<SurfZoneConfig, 'tubeFace' | 'tubeFrom' | 'tubeLag' | 'tubeClock' | 'tubeAnchor' | 'tubeForm' | 'tubeThrow' | 'wallFlow' | 'tubeContact' | 'tubeCap' | 'tubeMerge' | 'tubeGuard' | 'tubeTrack' | 'tubeInertia' | 'tubeRetire' | 'tubeBuoy' | 'tubeDrop' | 'formClock' | 'tubeSeam' | 'seamTau' | 'seamBand' | 'wallBody' | 'crestLine' | 'anchorLine' | 'loftMesh' | 'wallFoot' | 'afterTube'> {
  const value = (name: string) => devParam(name, search)?.trim().toLowerCase();
  const seamTau = parseSeamTau(value('seamTau'));
  const seamBand = parseSeamBand(value('seamBand'));
  // Ruling 17's `?tubeForm=early` turns the seam blend and the crest line on by itself.
  const early = value('tubeForm') === 'early';
  const blend = value('tubeSeam') === 'blend' || early;
  return {
    ...(value('tubeFace') === 'old' ? { tubeFace: 'old' as const } : {}),
    ...(value('tubeFrom') === 'piece' ? { tubeFrom: 'piece' as const } : {}),
    ...(value('tubeLag') === '0' ? { tubeLag: 0 as const } : {}),
    ...(value('tubeClock') === 'old' ? { tubeClock: 'old' as const } : {}),
    ...(value('tubeAnchor') === 'old' ? { tubeAnchor: 'old' as const } : {}),
    ...(value('tubeForm') === 'old' ? { tubeForm: 'old' as const } : early ? { tubeForm: 'early' as const } : {}),
    ...(value('tubeThrow') === 'break' ? { tubeThrow: 'break' as const } : {}),
    ...(value('wallFlow') === 'old' ? { wallFlow: 'old' as const } : {}),
    ...(value('tubeContact') === 'old' ? { tubeContact: 'old' as const } : {}),
    ...(value('tubeCap') === 'old' ? { tubeCap: 'old' as const } : {}),
    ...(value('tubeMerge') === 'old' ? { tubeMerge: 'old' as const } : {}),
    ...(value('tubeGuard') === 'on' ? { tubeGuard: 'on' as const } : {}),
    ...(value('tubeTrack') === 'on' ? { tubeTrack: 'on' as const } : {}),
    ...(value('tubeInertia') === 'old' ? { tubeInertia: 'old' as const } : value('tubeInertia') === 'path' ? { tubeInertia: 'path' as const } : {}),
    ...(value('tubeRetire') === 'old' ? { tubeRetire: 'old' as const } : {}),
    ...(value('tubeBuoy') === 'on' ? { tubeBuoy: 'on' as const } : {}),
    ...(value('tubeDrop') === 'on' ? { tubeDrop: 'on' as const } : {}),
    ...(value('formClock') === 'old' ? { formClock: 'old' as const } : value('formClock') === 'c1' ? { formClock: 'c1' as const } : {}),
    ...(blend ? { tubeSeam: 'blend' as const, ...(seamTau ? { seamTau } : {}), ...(seamBand !== undefined ? { seamBand } : {}) } : {}),
    ...(blend && value('wallBody') === 'stream' ? { wallBody: 'stream' as const } : {}),
    ...(value('afterTube') === 'roller' ? { afterTube: 'roller' as const } : {}),
    ...(value('crestLine') === 'sub' || value('crestLine') === 'top' ? { crestLine: value('crestLine') as 'sub' | 'top' } : early ? { crestLine: 'top' as const } : {}),
    ...(value('anchorLine') === 'smooth' ? { anchorLine: 'smooth' as const } : {}),
    ...(value('loftMesh') === 'arc' ? { loftMesh: 'arc' as const } : {}),
    ...(blend && value('wallFoot') === 'dug' ? { wallFoot: 'dug' as const } : {}),
  };
}

/**
 * The `?poolTubeCase` dev switch (`SurfZoneConfig.poolTubeCase`; pool-tube-cases, 2026-11-03; pool-tube-face, 2026-11-04):
 * which cases draw and feel the Wave Pool's straight Barrel's tube. The default is the Canyon's a38 (the owner, 2026-11-04,
 * until the bigger-tube work lands); `?poolTubeCase=pool` draws the owner's level-13 runs on the pool's own reef instead,
 * to compare the two, and `?poolTubeCase=a38` names the default. Anything else is the default. Online rooms run the
 * default.
 */
export function poolTubeCaseSwitch(search?: string): { poolTubeCase?: PoolTubeCase } {
  const value = devParam('poolTubeCase', search)?.trim().toLowerCase();
  return value === 'pool' || value === 'a38' ? { poolTubeCase: value } : {};
}

/**
 * The `?wave=library` dev switch (`SurfZoneConfig.wave`; C2 step 3, docs/research/wave-strategy-alternatives/c2-step3.md):
 * the 2 m pool's breaking wave from the Basilisk library, handed over from the sea lane by lane, written into the water's
 * own render nodes and lofted where it overturns. Read with `?poolSize=ref` alone (the surf zone builds it only there).
 * Anything else: off. Online rooms pin it off.
 */
export function waveSwitch(search?: string): { wave?: 'library' } {
  return devParam('wave', search)?.trim().toLowerCase() === 'library' ? { wave: 'library' } : {};
}

/**
 * The Wave Pool's experimental Thrown lip (the owner, 2026-12-02; docs/research/thrown-lip):
 * the Barrel's waves at the Barrel's sizes, plus what the thrown lip needs to run, and nothing else.
 * - `thrownLip` 'on': the lip thrown live from the swept barrel's drawn root by the measured release table (`ThrownLip`).
 * - `poolTubeCase` 'big' and `heldRule` 'jet-step': the release table is the pool's 1.8 m Basilisk run's (`big`), so the
 *   tube is drawn and felt from that run alone, Froude-scaled to each slice, with that run's held frame (ruling 16); the
 *   default Barrel draws the Canyon's a38.
 * - `tubeForm` 'early', `tubeSeam` 'blend' and `crestLine` 'top' (what `?tubeForm=early` turns on): the case's face and
 *   root on the sea from 1.6 s before the throw, joined to it by the seam blend, on the sub-cell crest line the
 *   stations are laid along.
 * The look switches (`wallBody`, `tubeLook`, `lipLook`, `afterTube`, `poolReach`) are not set: the lip needs none of them.
 */
export const THROWN_LIP_CHOICE: Partial<SurfZoneConfig> = {
  thrownLip: 'on', poolTubeCase: 'big', heldRule: 'jet-step', tubeForm: 'early', tubeSeam: 'blend', crestLine: 'top',
};

/**
 * The `?thrownLip=on` dev switch (`SurfZoneConfig.thrownLip`; T6, docs/research/thrown-lip): the pool's lip thrown
 * live from the swept barrel's drawn root by the measured release table. The surf zone builds it only where the tube is
 * drawn from the pool's `big` case (`thrownLipOn`: with `?poolSize=ref`; the Thrown lip sets the case itself).
 * Anything else: off. Online rooms pin it off.
 */
export function thrownLipSwitch(search?: string): { thrownLip?: 'on' } {
  return devParam('thrownLip', search)?.trim().toLowerCase() === 'on' ? { thrownLip: 'on' } : {};
}

/**
 * The `?thrownSheet=smooth` dev switch (`SurfZoneConfig.thrownSheet`; docs/research/thrown-lip/look): the thrown lip's
 * look, round 1, wherever the thrown lip runs (`thrownLipOn`). Anything else: off. Online rooms pin it off.
 */
export function thrownSheetSwitch(search?: string): { thrownSheet?: 'smooth' } {
  return devParam('thrownSheet', search)?.trim().toLowerCase() === 'smooth' ? { thrownSheet: 'smooth' } : {};
}

/**
 * The `?canyonReefSeq=off` dev switch (`SurfZoneConfig.canyonReefSeq` false): the Canyon's reef counts its waves' onsets
 * as main did until canyon-reef-sequence (2026-10-27), where a bore dropping out or the shore break behind the reef kept
 * the next crest's onsets out and its white undrawn across metres of the peak (`CANYON.reefBoreHold`). 'off', else nothing.
 */
export function canyonReefSeqSwitch(search?: string): { canyonReefSeq?: false } {
  return devParam('canyonReefSeq', search)?.trim().toLowerCase() === 'off' ? { canyonReefSeq: false } : {};
}

/**
 * The `?canyonBeachLook=off` dev switch (`SurfZoneConfig.canyonBeachLook` false): the Canyon's beach peaks without the
 * reef's spilling look (canyon-beach-look, 2026-10-28): no drawn lip or curl, roller lenses, roller push or roller front
 * there, their whitewater the solver's own, as main drew them until then. 'off', else nothing.
 */
export function canyonBeachLookSwitch(search?: string): { canyonBeachLook?: false } {
  return devParam('canyonBeachLook', search)?.trim().toLowerCase() === 'off' ? { canyonBeachLook: false } : {};
}

/**
 * The `?stroke=old` dev switch (`SurfZoneConfig.stroke`): every spot's paddler with hands that meet water outrunning the
 * stroke broadside and the sprint's blade as fitted before, as until canyon-catch (2026-10-29). 'old', else nothing.
 */
export function strokeSwitch(search?: string): { stroke?: 'old' } {
  return devParam('stroke', search)?.trim().toLowerCase() === 'old' ? { stroke: 'old' } : {};
}

/**
 * The `?plainHeight=old` dev switch (`SurfZoneConfig.plainHeight`, pool-barrel-perf 2026-11-06): every spot's water reads
 * its plain surface's heights as before, gathering a sample's 16 render nodes every time, in place of keeping the last
 * sample's within a cache scope. The same bits either way; only the speed differs.
 */
export function plainHeightSwitch(search?: string): { plainHeight?: 'old' } {
  return devParam('plainHeight', search)?.trim().toLowerCase() === 'old' ? { plainHeight: 'old' } : {};
}

/**
 * barrel-gpu's dev switches (2026-11-06; `SurfZoneConfig.deviceWater`, `launchWater`, `devicePlunge`), every spot:
 * `?deviceWater=old` sends the water the CPU changed as one span from the first changed cell to the last; `?launchWater=old`
 * has each lip launch mark the whole water; `?devicePlunge=old` sends the whole plunge zone when a cell enters or leaves
 * it. Each 'old', else nothing. The device holds the same water either way; only the bytes it is sent differ.
 */
export function deviceTrafficSwitches(search?: string): { deviceWater?: 'old'; launchWater?: 'old'; devicePlunge?: 'old' } {
  const old = (name: string) => devParam(name, search)?.trim().toLowerCase() === 'old';
  return {
    ...(old('deviceWater') ? { deviceWater: 'old' as const } : {}),
    ...(old('launchWater') ? { launchWater: 'old' as const } : {}),
    ...(old('devicePlunge') ? { devicePlunge: 'old' as const } : {}),
  };
}

/**
 * The `?barrelGpu=off` dev switch (`SurfZoneConfig.barrelGpu`, barrel-gpu 2026-11-06): the Wave Pool's straight Barrel, whose
 * sea is periodic along shore, steps its water on the CPU as before, in place of the GPU. 'off', else nothing.
 */
export function barrelGpuSwitch(search?: string): { barrelGpu?: 'off' } {
  return devParam('barrelGpu', search)?.trim().toLowerCase() === 'off' ? { barrelGpu: 'off' } : {};
}

/**
 * The `?contactRows=old` dev switch (`SurfZoneConfig.contactRows`, pool-barrel-perf 2026-11-06): the Wave Pool's straight
 * Barrel's worker contact builds every row's heights and normals at each step, as before, in place of finding them as the
 * bodies' queries need them. The same answers either way; only the speed differs. 'old', else nothing.
 */
export function contactRowsSwitch(search?: string): { contactRows?: 'old' } {
  return devParam('contactRows', search)?.trim().toLowerCase() === 'old' ? { contactRows: 'old' } : {};
}

/**
 * The `?surfaceMotion=old` dev switch (`SurfZoneConfig.surfaceMotion`, popup-moving-face 2026-10-29): every spot's
 * boards and riders sample the sea's surface held still through their step, as before, in place of moving at its rise
 * rate to each substep's time.
 */
export function surfaceMotionSwitch(search?: string): { surfaceMotion?: 'old' } {
  return devParam('surfaceMotion', search)?.trim().toLowerCase() === 'old' ? { surfaceMotion: 'old' } : {};
}

/**
 * The `?flowW=kinematic` dev switch (`SurfZoneConfig.flowW`, 3.9g, the water-physics advisor's finding 94b19159): every
 * spot's boards and riders feel the water's upward flow from both kinematic conditions, ∂η/∂t + u·∇η at the surface and
 * −u·∇h at the bed, linear between in shallow water, in place of ∂η/∂t alone. Opt-in; 'kinematic', else nothing.
 */
export function flowWSwitch(search?: string): { flowW?: 'kinematic' } {
  return devParam('flowW', search)?.trim().toLowerCase() === 'kinematic' ? { flowW: 'kinematic' } : {};
}

/**
 * The `?swim=old` dev switch (`SurfZoneConfig.swim`, swim-back 2026-10-29): every spot's fallen surfer gets back on the
 * board as before, the reel stopping by the ankle and the hands' and chest's springs pulling the body onto the deck, in
 * place of the reel to the hand and the climb from where the body is.
 */
export function swimSwitch(search?: string): { swim?: 'old' } {
  return devParam('swim', search)?.trim().toLowerCase() === 'old' ? { swim: 'old' } : {};
}

/**
 * The `?foamLayer=steady` dev switch (`SurfZoneConfig.foamLayer`, 2026-12-16): the Canyon's roller lenses counted by how
 * thick they are, and changing from step to step no faster than foam is made and rises out. Off by default.
 */
export function foamLayerSwitch(search?: string): { foamLayer?: 'steady' } {
  return devParam('foamLayer', search)?.trim().toLowerCase() === 'steady' ? { foamLayer: 'steady' } : {};
}

/**
 * The `?rollerToe=stage` dev switch (`SurfZoneConfig.rollerToe`, 2026-12-25), read only with `?foamLayer=steady`: the Canyon's
 * roller lenses at most H / tan θ long, a roller's length by the sources, where the water's own face is twice that. Off by
 * default. (`?rollerToe=old` is the drawn front's: `RollerFrontMesh`.) Beside `?foamEngine=on` it goes with that foam: with the
 * row "New foam" off, or on Classic water, the next sea has neither. Without `?foamEngine=on` it works by itself.
 */
export function rollerToeSwitch(search?: string): { rollerToe?: 'stage' } {
  if (foamEngineTurnedOff(search)) return {};
  return foamLayerSwitch(search).foamLayer === 'steady' && devParam('rollerToe', search)?.trim().toLowerCase() === 'stage' ? { rollerToe: 'stage' } : {};
}

/**
 * The `?froth=old` dev switch (`SurfZoneConfig.froth`, bottom-stop 2026-10-29): a roller's froth drags a board's whole
 * wetted hull anywhere in the lens's footprint, past the lens's g-blended flow and uncapped, as before, in place of only
 * where the lens reaches, past the roller's own water and at most its grip on the face. Only the Canyon has roller lenses.
 */
export function frothSwitch(search?: string): { froth?: 'old' } {
  return devParam('froth', search)?.trim().toLowerCase() === 'old' ? { froth: 'old' } : {};
}

/**
 * The `?extension=old` dev switch (`SurfZoneConfig.extension`, compress-exit 2026-10-29): every spot's rider, letting
 * Compress go, extends the legs at their full pace, as before, in place of no faster than the stance's spring can catch
 * the body.
 */
export function extensionSwitch(search?: string): { extension?: 'old' } {
  return devParam('extension', search)?.trim().toLowerCase() === 'old' ? { extension: 'old' } : {};
}

/**
 * The `?snap=off` dev switch (`SurfZoneConfig.snap`, the snap stance 2026-11-03): every spot's rider ignores Snap's
 * input (Q, RB, the touch button), as before the stance.
 */
export function snapSwitch(search?: string): { snap?: 'off' } {
  return devParam('snap', search)?.trim().toLowerCase() === 'off' ? { snap: 'off' } : {};
}

/**
 * The `?snapQuick=old` dev switch (`SurfZoneConfig.snapQuick`, snap-quick 2026-11-05): every spot's rider sets Snap up
 * at the balance's calm pace, as before, in place of the shoulders and the weight going onto the tail as fast as the body
 * can take them.
 */
export function snapQuickSwitch(search?: string): { snapQuick?: 'old' } {
  return devParam('snapQuick', search)?.trim().toLowerCase() === 'old' ? { snapQuick: 'old' } : {};
}

/**
 * The `?snapPivot=lean` dev switch (`SurfZoneConfig.snapPivot`, snap-lean 2026-11-05, the owner's pick): every spot's
 * rider leans Snap as far as its tight turn holds, up to 70°, in place of the steer's 50°. Opt-in, to ride on waves.
 */
export function snapPivotSwitch(search?: string): { snapPivot?: 'lean' } {
  return devParam('snapPivot', search)?.trim().toLowerCase() === 'lean' ? { snapPivot: 'lean' } : {};
}

/**
 * The `?snapRecentre=old` dev switch (`SurfZoneConfig.snapRecentre`, snap-recentre 2026-11-06, the owner's "stuck in snap
 * stance"): every spot's rider, letting Snap go, leaves the weight over the tail, as before, in place of centring it again.
 */
export function snapRecentreSwitch(search?: string): { snapRecentre?: 'old' } {
  return devParam('snapRecentre', search)?.trim().toLowerCase() === 'old' ? { snapRecentre: 'old' } : {};
}

/**
 * The `?snapUpturn=old` dev switch (`SurfZoneConfig.snapUpturn`, snap-upturn 2026-11-08, the owner's "I can't turn UP
 * the wave"): with `?snapPivot=lean`, every spot's rider leans a Snap up the face as far as a top turn, as before, in
 * place of the steer's rail.
 */
export function snapUpturnSwitch(search?: string): { snapUpturn?: 'old' } {
  return devParam('snapUpturn', search)?.trim().toLowerCase() === 'old' ? { snapUpturn: 'old' } : {};
}

/**
 * The `?snapDepth=deep` dev switch (`SurfZoneConfig.snapDepth`, snap-carve 2026-11-08, the owner's "doesn't lower the
 * center of gravity so much"): opt-in, every spot's rider loads Snap's legs to the tube tuck's 0.45 m in place of
 * Compress's 0.3 m.
 */
export function snapDepthSwitch(search?: string): { snapDepth?: 'deep' } {
  return devParam('snapDepth', search)?.trim().toLowerCase() === 'deep' ? { snapDepth: 'deep' } : {};
}

/**
 * The `?agile=on` dev switch (`SurfZoneConfig.agile`, rider-agile 2026-11-09, the owner's "the movement work that allows
 * for snap"): opt-in, every spot's rider uses its two legs apart, and a full steer under Snap launches the tail with the
 * feet's couple in place of the stamp; a partial steer is Snap's carve as before.
 */
export function agileSwitch(search?: string): { agile?: 'on' } {
  return devParam('agile', search)?.trim().toLowerCase() === 'on' ? { agile: 'on' } : {};
}

/**
 * The `?legDrive=on` dev switch (`SurfZoneConfig.legDrive`, leg-drive 2026-11-10, "no force without its reaction"):
 * opt-in, every spot's rider rights itself at a rail change by its legs, a push on the body toward the new rail with its
 * equal and opposite on the board at the back foot, in the place of the lean-out pull on the body alone.
 *
 * **`?legDrive=turn`** (step 3.2t) is that and one thing more: the same leg pair leads the lean into a compressed turn,
 * in COMPRESS_PULL's place, so the compressed turn's inward pull on the body is paired too (`AttachedRider`'s `legTurn` note).
 */
export function legDriveSwitch(search?: string): { legDrive?: 'on' | 'turn' } {
  const value = devParam('legDrive', search)?.trim().toLowerCase();
  return value === 'on' ? { legDrive: 'on' } : value === 'turn' ? { legDrive: 'turn' } : {};
}

/**
 * The `?hull=rail`, `?railSuction=off` and `?compressPull=off` dev switches (step 3.2u; `SurfZoneConfig.hull`,
 * `.railSuction`, `.compressPull`).
 *
 * `?hull=rail` gives the board a cross-section: a flat bottom out to the rail, then a circular band with its own
 * normals, and on the buried rail's leeward facets the band's **suction** with a ventilation latch
 * (`BoardShape`'s `RAIL_BAND`, `hullForces`' `RAIL_SUCTION`, `BoardBody`'s `RAIL_LATCH`). Until this every bottom patch
 * carried one flat-bottom normal, so rolled on its rail the board had no surface left pointing down and the hull could
 * only push, never grip. `?railSuction=off` builds the section and makes no suction, which tells the geometry's own
 * effect from the grip's. `?compressPull=off` deletes COMPRESS_PULL, the old rider's unpaired sideways force in a
 * compressed turn, with nothing in its place. All three opt-in, to ride; online rooms run the default.
 */
export function hullSwitch(search?: string): { hull?: 'rail'; railSuction?: 'off'; compressPull?: 'off' } {
  const hull = devParam('hull', search)?.trim().toLowerCase();
  const suction = devParam('railSuction', search)?.trim().toLowerCase();
  const pull = devParam('compressPull', search)?.trim().toLowerCase();
  return {
    ...(hull === 'rail' ? { hull: 'rail' as const } : {}),
    ...(suction === 'off' ? { railSuction: 'off' as const } : {}),
    ...(pull === 'off' ? { compressPull: 'off' as const } : {}),
  };
}

/**
 * The `?carveFlex=on` dev switch (`SurfZoneConfig.carveFlex`, carve-flex 2026-11-10, the owner: the surfer's movement in
 * turns is "very off"): opt-in, every spot's standing rider flexes the legs with a steered turn's load, the knees sinking
 * as the load comes on and extending as it ends, to a moderate crouch at most; Compress stays the deeper stance.
 */
export function carveFlexSwitch(search?: string): { carveFlex?: 'on' } {
  return devParam('carveFlex', search)?.trim().toLowerCase() === 'on' ? { carveFlex: 'on' } : {};
}

/**
 * The `?snapLegs=drive` dev switch (`SurfZoneConfig.snapLegs`, snap-legs 2026-11-10, the owner on a cutback: the
 * surfer's movement "is very off"): opt-in, every spot's rider under Snap with the stick pushed loads the legs as the
 * Snap begins and extends them as the board comes round, in place of holding Snap's full depth for as long as it is held.
 */
export function snapLegsSwitch(search?: string): { snapLegs?: 'drive' } {
  return devParam('snapLegs', search)?.trim().toLowerCase() === 'drive' ? { snapLegs: 'drive' } : {};
}

/**
 * The `?snapCross=on` dev switch (`SurfZoneConfig.snapCross`, snap-cross 2026-11-10, the owner on a cutback: "very off",
 * not as sharp as a surfer's): opt-in, every spot's rider taking Snap on the other rail keeps the weight where it is
 * until the body has come over the board, the back foot pushing it across, and only then weights the tail.
 */
export function snapCrossSwitch(search?: string): { snapCross?: 'on' } {
  return devParam('snapCross', search)?.trim().toLowerCase() === 'on' ? { snapCross: 'on' } : {};
}

/**
 * The `?legPower=cap` dev switch (`SurfZoneConfig.legPower`, ruling 27's A-lite 2026-11-12, the board study's energy leak
 * on steep water): opt-in, every spot's standing rider whose feet cannot give the push the coupled solve needs hands the
 * board only what the legs give, and the contact's net power stays within a human's (docs/research/board-in-water/a-lite).
 */
export function legPowerSwitch(search?: string): { legPower?: 'cap' } {
  return devParam('legPower', search)?.trim().toLowerCase() === 'cap' ? { legPower: 'cap' } : {};
}

/**
 * The `?rider=new` dev switch (`SurfZoneConfig.rider`, the new surfer's steps, docs/research/new-rider/design.md and the
 * advisor's ruling 29): opt-in, every spot's rider is the new surfer. Step 3.1: standing, the body is free along the board
 * as well (a ninth unknown in the board's solve), leaning with the face on its pitch ankle; the knees are softer, with a
 * strength cap; the contact's power is A-lite's window (docs/research/new-rider/3.1). Anything else, the old rider.
 */
export function riderSwitch(search?: string): { rider?: 'new' } {
  return devParam('rider', search)?.trim().toLowerCase() === 'new' ? { rider: 'new' } : {};
}

/**
 * The `?feltFrame=deck` dev switch (`SurfZoneConfig.feltFrame`, step 3.3c, the wave-shape advisor's second ruling of
 * 2026-11-15): opt-in, every spot's standing rider keeps the felt vertical's 0.1 s low pass on the **deck's own axes**,
 * which is what a body-fixed sensor does, instead of low-passing it in the world and only then reading it against a
 * deck that has rolled under it. The time constant and the smoothing are unchanged; no force, no hull law and no spot's
 * drive is touched (docs/research/new-rider/3.3 Part 27). Anything else, the world frame as before.
 */
export function feltFrameSwitch(search?: string): { feltFrame?: 'deck' } {
  return devParam('feltFrame', search)?.trim().toLowerCase() === 'deck' ? { feltFrame: 'deck' } : {};
}

/**
 * The `?kneeRoom=achieved` dev switch (`SurfZoneConfig.kneeRoom`, step 3.3f): opt-in, the new surfer's balance reads
 * the **knees' travel left** (`humanBalance`'s `stanceRoom`) at the depth its leg has actually reached rather than at
 * the depth the player commands. By default a standing rider whose balance has its knees down rests the leg at
 * `CROUCH_DEPTH` itself, so pressing Compress adds only 0.05 m of the 0.30 m it is for — measured as 0.067–0.299 m of
 * contrast over twelve cells against the default rider's 0.296–0.300 (docs/research/new-rider/3.3 Part 29). Nothing on
 * the default rider, no force and no hull law. Anything else, the commanded depth as before.
 */
export function kneeRoomSwitch(search?: string): { kneeRoom?: 'achieved' } {
  return devParam('kneeRoom', search)?.trim().toLowerCase() === 'achieved' ? { kneeRoom: 'achieved' } : {};
}

/**
 * The `?stanceReach=keep` dev switch (`SurfZoneConfig.stanceReach`, step 3.3h): opt-in, **a deep crouch keeps its
 * catching reach** — the stance room's hip range and arms (`humanBalance`'s `stanceRoom`) are read at the riding
 * stance whatever the leg's depth is, while the knees' travel stays the stance's own. By default Compress's reach is
 * 0.161–0.181 m against the standing stance's 0.252–0.354, measured over twelve runs a stance in step 3.3g §2b, so
 * the crouch wins the fall test's moment bar by 1.3–1.7× and loses its catching reach by 1.4–2.2×. **The owner's
 * ruling of 2026-11-16** keeps the reach: *"a deep crouch keeps its arms and hip swing."* Nothing on the default
 * rider, no force and no hull law. Anything else, the stance's own room as before.
 */
export function stanceReachSwitch(search?: string): { stanceReach?: 'keep' } {
  return devParam('stanceReach', search)?.trim().toLowerCase() === 'keep' ? { stanceReach: 'keep' } : {};
}

/**
 * The `?ankleLimit=feet` dev switch (`SurfZoneConfig.ankleLimit`, step 3.3i): opt-in, **the ankle's torque is bounded
 * by the moment the soles can transmit** — the load through the legs times the feet's own half-width across, which
 * `AttachedRider`'s LEAN_IN_RATE note derives at `m g d` = 716 N × 0.13 m = 93 N·m and which nothing enforced. Step
 * 3.3i measured the shipped ankle's demand at a median of 23–33 N·m, which is 30 % of that bound, and a **peak of
 * 717 N·m**, past the bound in 2.3–10.1 % of substeps and by up to 4.9×, over twelve full-stick runs. Nothing on the
 * default rider, no force and no hull law. Anything else, the ankle unbounded as before.
 */
export function ankleLimitSwitch(search?: string): { ankleLimit?: 'feet' } {
  return devParam('ankleLimit', search)?.trim().toLowerCase() === 'feet' ? { ankleLimit: 'feet' } : {};
}

/**
 * The `?ankleRange=load|wide` dev switch (`SurfZoneConfig.ankleRange`, step 3.3k): opt-in, **the bound on the rest the
 * balance may command at the ankle**. Step 3.3j measured the shipped bound — ANKLE_REST_RANGE, ±14.32° — at its stop
 * at the fall in **62 of 72** runs while the hip still had room in 69 of 72, and asked for exactly one A/B on it.
 * `load` is that bound's own derivation (`rollModel.bankAuthority`'s `restRange = footReach · m g / series`) read with
 * the **live** load and the **live** sole, so it is identically the shipped 14.32° at one body weight on the standing
 * support, wider under load and narrower when the feet go light; `wide` is twice the shipped bound, which no geometry
 * pays for and which is here because a plain widening is what step 3.3j's prediction was written against. Nothing on
 * the default rider, no force and no hull law. Anything else, the shipped bound as before.
 */
export function ankleRangeSwitch(search?: string): { ankleRange?: 'load' | 'wide' } {
  const v = devParam('ankleRange', search)?.trim().toLowerCase();
  return v === 'load' || v === 'wide' ? { ankleRange: v } : {};
}

/**
 * The `?bankClamp=off` dev switch (`SurfZoneConfig.bankClamp`, step 3.4i): opt-in, **the 70 degree clamp on the
 * MEASURED bank lifted** at `AttachedRider.frame`'s three sites. The bank there is a *reading* — how far the body's
 * centre of mass leans over its feet — and it is the datum the ankle's own spring and the body's frame are built on,
 * so past MAX_BANK the spring pulls against a lean the body is not at. Step 3.4h measured `bankFall` at 70.00 exactly
 * in 21 of 24 runs of the shipped arm, which is why the published fall classifier's 45 degree threshold could not be
 * read. `off` removes those three clamps and nothing else: every other MAX_BANK in the file bounds a force or a
 * command and is left as it ships. Nothing on the default rider, no force and no hull law. Anything else, the clamp
 * as before.
 */
export function bankClampSwitch(search?: string): { bankClamp?: 'off' } {
  return devParam('bankClamp', search)?.trim().toLowerCase() === 'off' ? { bankClamp: 'off' } : {};
}

/**
 * The `?bodyBank=hip` dev switch (`SurfZoneConfig.bodyBank`, step 3.5i, the spec's step 3.1): opt-in, **the body
 * banks with the deck**. `3.5/board-slips-away.md` measured the mechanism — turning, the deck banks past 20° at
 * 0.683 s, the body does not bank with it, the foot support is 0.260 m across in every stance, so the body's lean and
 * the deck's bank may differ by only **10.9°** before the centre of pressure pins at the support's edge
 * (`limit = 'tip'`, 90 of 90 riders), and from there the contact can no longer put force where the body needs it.
 *
 * **One term and no drive at all:** `project`'s free centre of pressure gains the `(dH/dt)_roll / N` that the
 * centre-of-pressure identity has and the code left out — a body whose trunk is being thrown does not have its
 * ground reaction pass through its centre of mass. It needs no drive because the `swing` rotor was never torque-idle:
 * on the shipped rider its torque already reaches a per-rider median peak of 165 N·m, and every newton-metre of it
 * was being discarded. Measured on 90 Canyon riders turning on the owner's address, it takes `tip` from **90 of 90
 * to 66 of 90** and the share of frames in which the centre of pressure is pinned from **52.0 % to 32.3 %**; it
 * costs the friction cone (bound in 28 of 90 riders against 6) and 0.25 s of median ride. A hip drive was built
 * beside it and the measurement removed it. `AttachedRiderOptions.bodyBank` has the derivation and the arms.
 * Nothing on the default rider, no hull law, no new force. Anything else, the contact's bound exactly as it ships.
 */
export function bodyBankSwitch(search?: string): { bodyBank?: 'hip' } {
  return devParam('bodyBank', search)?.trim().toLowerCase() === 'hip' ? { bodyBank: 'hip' } : {};
}

/**
 * The `?askCap=1.5|2|4|4.5|9` dev switch (`SurfZoneConfig.askCap`, step 3.5a, the owner's ruling of 2026-11-17 —
 * *"Yes — cap the ask"*): opt-in, **the lean the rider asks for bounded by what its speed can hold**, on this minimum
 * carved radius in metres. The bound is `θ_max = atan(v² / (g R_min))` and it applies to **both** reference lines
 * `prepareBank` writes — the balance's own (`leanAsked`, the predictor's reference) and the steer's
 * (`bankReference`) — which are the two the ruling names. On the advisor's 2.0 m
 * (`docs/research/water-physics/board-roll-stiffness.md` §7) it is **4.9° at 1.3 m/s, 25° at 3, 52° at 5, 65° at 6.5**.
 *
 * **The cap is not new, and that is the first thing to know about this switch.** `AttachedRider.prepareBank` has
 * bounded both lines by exactly this formula since 2026-10, at `TURN_RADIUS = 4.5 m` — *tighter* than 2.0 m, giving
 * 2.2° at 1.3 m/s against 4.9° and 29.5° at 5 against 52° — and shipped the bound is **0 whenever the board is not
 * planing**, so below `PLANING_DROP = 3 m/s` the rider already asks to stand perfectly plumb. So every value of this
 * switch at or below 4.5 m **loosens** the low-speed ask and tightens nothing, and the switch does two separable
 * things: it replaces R_min and it removes the planing gate. `4.5` keeps the shipped radius and isolates the gate;
 * `9` is the opposite direction — double the shipped radius, so a genuinely TIGHTER cap wherever the board planes —
 * and it is here because the loosening direction was measured worse and the tightening one had to be measured too.
 *
 * **R_min is the one unsourced number here.** Nobody has published a shortboard's minimum carved radius: 2.0 m is the
 * advisor's judgement from a 1.778 m board's rail line, 1.5 and 4 the bracket it offered beside it, 9 this round's own
 * tightening arm, and 4.5 the constant the game already chose from a Canyon ride report and Forsyth et al. 2024's 3.8 m bottom turns.
 *
 * It bounds a **command**, so it is **not a hidden motor**: no torque, damper, brake or yaw moment is added, and no
 * force the water or the board applies is touched. Both riders read it, since both reference lines live in
 * `prepareBank`. Nothing on the default rider. Anything else, the shipped 4.5 m with its planing gate, as before.
 * docs/research/new-rider/3.5 Part 1.
 */
export function askCapSwitch(search?: string): { askCap?: '1.5' | '2' | '4' | '4.5' | '9' } {
  const v = devParam('askCap', search)?.trim().toLowerCase();
  return v === '1.5' || v === '2' || v === '4' || v === '4.5' || v === '9' ? { askCap: v } : {};
}

/**
 * The `?stanceDeep` dev switch (`SurfZoneConfig.stanceDeep`, step 3.5b, **shipped by default since step 3.5c**):
 * **the stance ladder's fourth rung — the tube tuck's 0.45 m of leg depth — read by the balance**. Without it
 * `stanceAt` clamps the depth at Compress's 0.30 m (`predictiveBalance.ts`) and the gain schedule clamps it again at
 * its own last knot, so every leg deeper than Compress is designed with Compress's pendulum length (0.55 m, **37.5 %
 * too long**), body inertia (**1.89x** out), rider yaw inertia and bank limit. On `?rider=new` the **achieved** depth
 * already passes that ceiling in **0.11–0.96 of Compress's live ticks, 20 of 20 runs** (step 3.3f's uncommanded knee
 * drop, up to 0.044 m on top of the command), so the clamp was never a deep-stance-only matter. The row is
 * `STANCE_TUCK` (measured from de Leva's segments, `3.2/inertia.probe.ts`) plus the schedule's fourth knot, together
 * — **neither reaches the gains without the other.**
 *
 * **The owner's ruling D of 2026-11-17 was "keep the row", read as the correct physics shipping by default**, shown
 * that on step 3.5b's own cell it takes 0.70 s (23 %) off Compress's median ride with the fall count unchanged at
 * 20 of 20. **`off` is the old three-row plant, kept so a ride can still be priced against this track's published
 * history** — every ride time it published before that ruling was measured on the clamped plant. `on` is the shipped
 * behaviour spelled out loud, so step 3.5b's own addresses keep working. Anything else, the shipped fourth rung.
 *
 * Nothing on the default rider, no force and no hull law.
 */
export function stanceDeepSwitch(search?: string): { stanceDeep?: 'on' | 'off' } {
  const v = devParam('stanceDeep', search)?.trim().toLowerCase();
  return v === 'on' || v === 'off' ? { stanceDeep: v } : {};
}

/**
 * The `?deepen=on` dev switch (`SurfZoneConfig.deepen`, step 3.5b, the owner's ruling C of 2026-11-17): opt-in, **the
 * deepen button**. Full manual crouch reaches the tube tuck's depth (`MANUAL_CROUCH_DEPTH`, 0.45 m) **anywhere**, not
 * only under a tube's curl, and Compress no longer fades that extra tuck away — so the crouch key deepens whatever
 * stance the rider is in, landing in the **35–50 % of straight-legged standing hip height** spike band that four of
 * the five video references show at turn entry (`docs/research/new-rider/3.5/stance-frame.md`). Ruling C keeps the
 * held Compress, so this is an **addition**: no stance's depth is changed.
 *
 * **On the owner's input only.** All five clips tie the dip to turn entry, but an automatic dip is the game moving the
 * owner's body for them and they have not been asked. And there is **no clock, timer, fatigue or stamina** in it (the
 * owner's *"lets leave it as infite stamina"*): the depth is a commanded leg length, so the dip lasts as long as the
 * key is held. Nothing is added but the reach of an existing posture target — no force, no new quantity. Anything
 * else, the tuck under a curl only, as it ships.
 */
export function deepenSwitch(search?: string): { deepen?: 'on' } {
  return devParam('deepen', search)?.trim().toLowerCase() === 'on' ? { deepen: 'on' } : {};
}

/**
 * The `?armCarry=on|rest` dev switch (`SurfZoneConfig.armCarry`, step 3.5g; `engine-target.md` rows 4, 5 and 15, built
 * on the owner's **"geometry rows first"** of 2026-11-18): opt-in, **the arm carriage channel**.
 *
 * The game's only arm quantity is `HumanBalance.arms`, **one scalar 0–1** that physics reads as an **inertia**, and
 * the drawn hand is that scalar's `ARM_SPREAD + ARM_ALARM × (1 − balanceMargin)` applied to **both** hands along the
 * board — **no height, no spread and no left/right**, so there is exactly one arm pose per stage and depth. The
 * footage refutes the depth link outright (V7 found **four carriages inside the Tall band** with the narrowest and
 * lowest arms at its **deepest** leg position; V8 found two Tall-band segments with arms wide in one and hanging
 * below the waist in the other), so this channel reads the **player's own stick** and never leg depth.
 *
 * - `'on'` — the whole channel. **rest**: both hands low and drawn in, inside the rails (the single most common arm
 *   position in two of the three sharpest clips — V8 5 windows, V9 6 windows, V7 9 frames). **reach**: the pairing —
 *   lead hand down at the rail, board or knee with the rear arm up and back (V5 3 of 3 turns, V6, V7). **over**: the
 *   rear arm above the head, on the **top** of the stick's throw only, because the overhead arm belongs to some turns
 *   and not others (V10's bottom turn took it and a top turn 0.5 s later did not; V9's roundhouse went without it).
 *   The carriage rises fast and returns slowly, so the hand can arrive **before** the rail bites (the footage's lead
 *   is **+0.07 to +0.30 s**, 2 clips, 3 riders) and **stay** after the ask drops (V9's overhead window ~0.7 s,
 *   SINGLE). The balance alarm still wins, so a near fall reads as it does today.
 * - `'rest'` — the rest carriage only, whatever the stick says: row 15 on its own, for an A/B against `'on'`.
 *
 * **Drawing only.** It touches one expression — the standing hand branch of `AttachedRider.renderPoint`, which is the
 * **drawn** point. The seven point masses, `partPosition`, the CoM, `bodyInertiaAt`, `riderYawInertia` and
 * `HumanBalance.arms` (the arms' only physical path) are all untouched, so **no force is added and no existing force
 * changes**. No clock, timer, fatigue or stamina. Anything else, and an online room, the shipped one-scalar spread.
 */
export function armCarrySwitch(search?: string): { armCarry?: 'on' | 'rest' } {
  const v = devParam('armCarry', search)?.trim().toLowerCase();
  return v === 'on' || v === 'rest' ? { armCarry: v } : {};
}

/**
 * The `?flows=three` dev switch (`SurfZoneConfig.flows`, step 3.6z; `docs/research/stability/three-flow/`): opt-in,
 * Vicente's three-flow surfer, part 1. His flow 3, the reactions, drawn only: `AttachedRider`'s arm carriage driven by the
 * plan's asked lean, the lead hand at the water, the arms' brace from the judge's reserve, and on the rig the head and
 * body led into the plan's turn (`RIG_SWITCHES.turnLead` reading the snapshot's `look`) with the trunk folding with the
 * turn (`turnTrunk: 'into'`). His flow 1's way in: the planner, with the shipped library, which is empty. His flow 2, the
 * judge, unchanged. Anything else, and an online room, today's surfer.
 */
export function flowsSwitch(search?: string): { flows?: 'three' } {
  return devParam('flows', search)?.trim().toLowerCase() === 'three' ? { flows: 'three' } : {};
}

/**
 * The `?legTwist=chain` dev switch (`SurfZoneConfig.legTwist`, step 3.8a; `docs/research/stability/lower-stance/`):
 * opt-in, the planted legs resist the hips' twist. The twist carries the hip joints across the board while the feet stay
 * planted, so the ankles' own passive spring and damper resist it through (hip half-width / leg length)²: a passive
 * impedance that grows as the legs bend. `braced`: the same, its damping at the braced stance's 0.3 s damping time.
 * Anything else, and an online room, today's body.
 */
/**
 * The `?ankleLever=body|on` dev switch (`SurfZoneConfig.ankleLever`, step 3.8c; `docs/research/stability/deep-lean/`):
 * opt-in. The across ankle's passive spring and damper × min(1, L / 0.846 m), L the leg's length now; `on` also builds the
 * balance's picture on the same law. Anything else, and an online room, today's ankle.
 */
export function ankleLeverSwitch(search?: string): { ankleLever?: 'body' | 'on' } {
  const v = devParam('ankleLever', search)?.trim().toLowerCase();
  return v === 'body' ? { ankleLever: 'body' } : v === 'on' ? { ankleLever: 'on' } : {};
}

/**
 * The `?leanMetres=moment|height|moment-stick|height-stick|moment-body|height-body` dev switch (`SurfZoneConfig.leanMetres`, step 3.8d;
 * `docs/research/stability/lean-metres/`): opt-in. While Compress or the crouch is held, the balance is asked for the lean
 * that puts standing tall's moment on the board (`AttachedRiderOptions.leanMetres`). And `?turnDip=on`
 * (`SurfZoneConfig.turnDip`): the dip built into Compress at the turn's entry, a diagnostic. Anything else, and an online
 * room, today's ask.
 */
export function leanMetresSwitch(search?: string): { leanMetres?: 'moment' | 'height' | 'moment-stick' | 'height-stick' | 'moment-body' | 'height-body'; turnDip?: 'on' } {
  const v = devParam('leanMetres', search)?.trim().toLowerCase();
  const d = devParam('turnDip', search)?.trim().toLowerCase();
  return {
    ...(v === 'moment' || v === 'height' || v === 'moment-stick' || v === 'height-stick' || v === 'moment-body' || v === 'height-body' ? { leanMetres: v } : {}),
    ...(d === 'on' ? { turnDip: 'on' as const } : {}),
  };
}

/**
 * The `?rollEdge=on|low|tall|keep` dev switch (`SurfZoneConfig.rollEdge`, step 3.8e; `docs/research/stability/roll-edge/`):
 * opt-in. While a deep stance and the stick are held, once the board is far onto its rail with the rider's moment past the
 * step, the lean the balance is asked is eased back toward the body's own (`AttachedRiderOptions.rollEdge`). Step 3.8g's
 * `ahead` (`docs/research/stability/edge-ahead/`) keys the same edge on the balance's own loop run forward. Anything else,
 * and an online room, today's ask.
 */
export function rollEdgeSwitch(search?: string): { rollEdge?: 'on' | 'low' | 'tall' | 'keep' | 'ahead' } {
  const v = devParam('rollEdge', search)?.trim().toLowerCase();
  return v === 'on' || v === 'low' || v === 'tall' || v === 'keep' || v === 'ahead' ? { rollEdge: v } : {};
}

/**
 * The `?boardFirst=hips|feet|pace` dev switch (`SurfZoneConfig.boardFirst`, step 3.8p; `docs/research/stability/board-first/`):
 * opt-in. When the stick crosses from one side through its deadband to the other (a reversal), the hips' twist command
 * acts the new way at its present limit for a window (`hips`); with `feet` the ankles' command also rolls the deck toward
 * the new rail within its present bound, under a guard; `pace` is `feet` with the lean asked's pace doubled for the
 * reversal only (`AttachedRiderOptions.boardFirst`). Anything else, and an online room, today's rider.
 */
export function boardFirstSwitch(search?: string): { boardFirst?: 'hips' | 'feet' | 'pace' } {
  const v = devParam('boardFirst', search)?.trim().toLowerCase();
  return v === 'hips' || v === 'feet' || v === 'pace' ? { boardFirst: v } : {};
}

/**
 * The `?reverseDip=sink|sink-pace|up-pace` dev switch (`SurfZoneConfig.reverseDip`, step 3.8r;
 * `docs/research/stability/reverse-dip/`): opt-in. At the stick's reversal (3.8p's trigger) the legs' target sinks half a
 * rung below the stance held and comes back to it (`sink`); `sink-pace` adds the lean asked's pace doubled for the
 * reversal; `up-pace`, a diagnostic, lets Compress go for 0.25 s and presses it again, with the pace doubled
 * (`AttachedRiderOptions.reverseDip`). `sink-pace-compress` (step 3.8t, `docs/research/stability/reverse-deep/`) is
 * `sink-pace` firing only when Compress is held at the reversal. Anything else, and an online room, today's rider.
 */
export function reverseDipSwitch(search?: string): { reverseDip?: 'sink' | 'sink-pace' | 'up-pace' | 'sink-pace-compress' } {
  const v = devParam('reverseDip', search)?.trim().toLowerCase();
  return v === 'sink' || v === 'sink-pace' || v === 'up-pace' || v === 'sink-pace-compress' ? { reverseDip: v } : {};
}

/**
 * The `?entryPace=sink-pace|compress|pace` dev switch (`SurfZoneConfig.entryPace`, step 3.8u;
 * `docs/research/stability/entry-pace/`): opt-in. At the stick's onset from centre the legs' target sinks half a rung below
 * the stance held and comes back to it (3.8q's E2), with the lean asked's pace doubled for the entry (`sink-pace`); the same
 * only when Compress is held (`compress`); or the doubled pace without the sink (`pace`, a diagnostic); or that doubled pace
 * only when Compress is held (`pace-compress`, step 3.8v, `docs/research/stability/quick-lean/`)
 * (`AttachedRiderOptions.entryPace`). Anything else, and an online room, today's rider.
 */
export function entryPaceSwitch(search?: string): { entryPace?: 'sink-pace' | 'compress' | 'pace' | 'pace-compress' } {
  const v = devParam('entryPace', search)?.trim().toLowerCase();
  return v === 'sink-pace' || v === 'compress' || v === 'pace' || v === 'pace-compress' ? { entryPace: v } : {};
}

/**
 * The `?stanceFwd=5|10|15` dev switch (`SurfZoneConfig.stanceFwd`, step 3.9b; `docs/research/stability/stance-forward/`):
 * opt-in. Both feet, and with them the stance point, the upright postures, the support and the feet's pressure target, sit
 * 5, 10 or 15 cm further toward the nose (`AttachedRiderOptions.stanceFwd`). Anything else, and an online room, today's stance.
 */
export function stanceFwdSwitch(search?: string): { stanceFwd?: '5' | '10' | '15' } {
  const v = devParam('stanceFwd', search)?.trim();
  return v === '5' || v === '10' || v === '15' ? { stanceFwd: v } : {};
}

/**
 * The `?carveRelease=r1|r2|r3` dev switch (`SurfZoneConfig.carveRelease`, step 3.9d; `docs/research/stability/carve-release/`):
 * opt-in. The exit, carve forward and release back (`AttachedRiderOptions.carveRelease`). Anything else, and an online room,
 * today's rider.
 */
export function carveReleaseSwitch(search?: string): { carveRelease?: 'r1' | 'r2' | 'r3' } {
  const v = devParam('carveRelease', search)?.trim().toLowerCase();
  return v === 'r1' || v === 'r2' || v === 'r3' ? { carveRelease: v } : {};
}

/**
 * The `?exitEarly=x1|x2` dev switch (`SurfZoneConfig.exitEarly`, step 3.9e; `docs/research/stability/exit-early/`): opt-in.
 * The exit starts as the stick eases back (`AttachedRiderOptions.exitEarly`). Anything else, and an online room, today's rider.
 */
export function exitEarlySwitch(search?: string): { exitEarly?: 'x1' | 'x2' } {
  const v = devParam('exitEarly', search)?.trim().toLowerCase();
  return v === 'x1' || v === 'x2' ? { exitEarly: v } : {};
}

/**
 * The `?hipLead=compress` dev switch (`SurfZoneConfig.hipLead`, step 3.9l; `docs/research/stability/hip-lead/`): opt-in. At
 * the stick's onset from centre with Compress held (not at a reversal, not with Snap), a planned demand on the hip-across
 * rotor throws the upper body away from the steer for a short window (`AttachedRiderOptions.hipLead`). Anything else, and an
 * online room, today's rider.
 */
/**
 * The `?climbUnder=on` dev switch (`SurfZoneConfig.climbUnder`, step 3.9k part 7; `docs/research/stability/climb-under/`):
 * opt-in. After a fall, once the hands have the board deck-up and turned, they bring it under the chest before the
 * climb back on (`BoardRecovery`'s `climbUnder`). Anything else, and an online room, today's climb from beside the board.
 */
export function climbUnderSwitch(search?: string): { climbUnder?: 'on' } {
  const v = devParam('climbUnder', search)?.trim().toLowerCase();
  return v === 'on' ? { climbUnder: v } : {};
}

export function hipLeadSwitch(search?: string): { hipLead?: 'compress' } {
  const v = devParam('hipLead', search)?.trim().toLowerCase();
  return v === 'compress' ? { hipLead: v } : {};
}

/**
 * The `?frontPump=on` dev switch (`SurfZoneConfig.frontPump`, step 3.9o; `docs/research/stability/front-pump/`): opt-in.
 * The front pump on a button (`AttachedRiderOptions.frontPump`), and its row on the Controls screen. Step 3.9p: `legs`, the
 * leg-driven press (`docs/research/stability/front-pump-legs/`), the same button and row. Anything else, and an online room,
 * no such move.
 */
export function frontPumpSwitch(search?: string): { frontPump?: 'on' | 'legs' } {
  const value = devParam('frontPump', search)?.trim().toLowerCase();
  // Step 3.9p: `legs`, the leg-driven press (`docs/research/stability/front-pump-legs/`); `on` stays the push alone.
  return value === 'on' ? { frontPump: 'on' } : value === 'legs' ? { frontPump: 'legs' } : {};
}

export function legTwistSwitch(search?: string): { legTwist?: 'chain' | 'braced' } {
  const v = devParam('legTwist', search)?.trim().toLowerCase();
  return v === 'chain' ? { legTwist: 'chain' } : v === 'braced' ? { legTwist: 'braced' } : {};
}

/**
 * The `?twistPicture=on` and `?legTwistDamp=0.5|1` dev switches (`SurfZoneConfig.twistPicture`, `legTwistDamp`, step 3.8b;
 * `docs/research/stability/agile-compress/`): opt-in. `twistPicture=on` designs the balance (its picture, filter,
 * prediction, gains and steady-turn aim) for the legs' twist that `?legTwist` gives the body, and acts only with it;
 * `legTwistDamp` moves the legs' damping on the twist toward 3.8a's CF8 by that share, and acts only with `braced`.
 * Anything else, and an online room, today's balance and body.
 */
export function twistPictureSwitch(search?: string): { twistPicture?: 'on' | 'estimate' | 'gains'; legTwistDamp?: '0.5' | '1' } {
  // `estimate` and `gains`: the diagnostic halves of 3.8b's registration addendum 1 (one half of the design on the picture).
  const v = devParam('twistPicture', search)?.trim().toLowerCase();
  const picture = v === 'on' || v === 'estimate' || v === 'gains' ? v : undefined;
  const damp = devParam('legTwistDamp', search)?.trim();
  return { ...(picture ? { twistPicture: picture } : {}), ...(damp === '0.5' || damp === '1' ? { legTwistDamp: damp } : {}) };
}

/**
 * The `?trunk=mass` dev switch (`SurfZoneConfig.trunk`, step 3.5h; rows 1 and 2 of
 * `docs/research/new-rider/3.5/engine-target.md`): opt-in, **the trunk's fold moves the body's mass, and the drawn
 * trunk stops being a function of leg depth.**
 *
 * Two halves of one state, and that is the point of doing them together:
 * - **physics** (`AttachedRiderOptions.trunk`): the hip rotor's own parts — the torso, the head and both arms — turn
 *   about the physical pelvis by `StandingBody.hip.angle`, about the same axis `couple()` already pairs the rotor's
 *   torque on. The rotor's torque was already paired and its power already booked; its angle was simply never read
 *   by `this.parts`, so the centre of mass, the inertia, the per-part water forces and the drawn body were all
 *   computed from an **unfolded** trunk while the trunk folded. **Geometry: no force, no drive, no constant.**
 * - **drawing** (`RIG_SWITCHES.trunk`): standing, the rig adds no fold of its own, because the physics' pelvis, torso
 *   and head now carry one. `HumanoidRig.ts:1383–1385` interpolated the drawn trunk from the drawn leg depth and from
 *   nothing else, so **folding at a fixed leg depth was impossible at any value** — that structural defect, not any
 *   footage angle, is the reason for this change. **No footage figure licenses a target for the range** (after
 *   thirteen clips the series has no gated measurement of trunk angular travel), so the range is reported as a fact
 *   about the engine and the owner rides the feel.
 *
 * The new surfer (`?rider=new`) only — there is no hip rotor anywhere else, so without it the switch is ignored on
 * both sides. Off by default and pinned off for online rooms.
 */
export function trunkSwitch(search?: string): { trunk?: 'mass' } {
  return devParam('trunk', search)?.trim().toLowerCase() === 'mass' ? { trunk: 'mass' } : {};
}

/**
 * The `?buoyFrame=hull` dev switch (`SurfZoneConfig.buoyFrame`, step 3.3d, the wave-shape advisor's item 2): opt-in,
 * every spot's board resolves the water's hydrostatic support along the **hull** normal where the deck is dry and the
 * patch planes — Savitsky's own convention for a bottom wetted on one side — blending back to the water-surface normal
 * as it floats or submerges (`hullForces`' `HULL_BUOYANCY`, docs/research/new-rider/3.3 Part 28). One existing force is
 * rotated, not added, but it **is** a hull law and it changes every spot's drive, which is why the owner asked for it
 * behind a switch with an A/B. Anything else, the water-surface normal as before.
 */
export function buoyFrameSwitch(search?: string): { buoyFrame?: 'hull' } {
  return devParam('buoyFrame', search)?.trim().toLowerCase() === 'hull' ? { buoyFrame: 'hull' } : {};
}

/**
 * The `?waterHeel=tilt` dev switch (`SurfZoneConfig.waterHeel`, step 3.3p): opt-in, the new surfer's balance reads its
 * internal model's three **heel** derivatives at the board's heel against the **water** and takes the face's own tilt as
 * a measured third input, instead of reading them at the board's roll from the world's level — the angle the lab that
 * measured them never used (docs/research/new-rider/3.3 Part 39). Measured and NOT a fix: it buys the sign of the roll
 * acceleration and costs both rows' size. Anything else, the world's level as before, and then the design is
 * byte-for-byte the shipped one. `tilt` carries the face's tilt through the forward prediction and the reference's own
 * steady turn; `predict` through the forward prediction alone; `ref` (step 3.4e) the reference's own steady turn
 * alone, which is the 2×2's fourth cell and the arm that isolates 3.3p's own *"the reference is the destabiliser"*.
 */
export function waterHeelSwitch(search?: string): { waterHeel?: 'tilt' | 'predict' | 'ref' } {
  const v = devParam('waterHeel', search)?.trim().toLowerCase();
  return v === 'tilt' || v === 'predict' || v === 'ref' ? { waterHeel: v } : {};
}

/**
 * The `?mountAgree=deck|felt|both` dev switch (`SurfZoneConfig.mountAgree`, step 3.4e): opt-in, the moment the new
 * surfer stands up made to agree with its own stated argument. The shipped mount places the standing body square to
 * the deck above `PLANING_SPEED` and plumb to the world below it, *"where the felt vertical is the face's normal"* —
 * and step 3.4d measured that the felt vertical the body's balance reads at frame 1 is the **world's** gravity
 * (reaching the face's normal at 0.250 s, 24 of 24), and that on the owner's own low-speed cell the placement rule
 * flips at one metre a second, nine runs of eighteen each way and 8.37° apart, while the frame after the mount forces
 * the body banked whatever the speed. `deck` places it square to the deck at any entry speed; `felt` seeds the felt
 * vertical's low pass at the face's own normal; `both` does both. Anything else, the mount as it ships.
 * docs/research/new-rider/3.4 Part 5.
 */
export function mountAgreeSwitch(search?: string): { mountAgree?: 'deck' | 'felt' | 'both' } {
  const v = devParam('mountAgree', search)?.trim().toLowerCase();
  return v === 'deck' || v === 'felt' || v === 'both' ? { mountAgree: v } : {};
}

/**
 * The `?riderBody=two` dev switch (`SurfZoneConfig.riderBody`, step 3.4a): opt-in, the new surfer's balance runs its
 * internal plant with the rider's **body as a segment of its own** — an inertia in the frontal plane about its own
 * centre of mass (de Leva 1996 posed in the game's stances) — so the board's roll, the body's bank, the turn and the
 * sway are solved **together** and the force at the feet comes out of the solve, instead of a point mass on a massless
 * leg whose reaction is the substituted `τ / h − m g θ`. `control` is the same assembly with that inertia at zero,
 * which reproduces the shipped plant exactly (the positive control, shipped so it can be ridden too), and `symmetric`
 * is the point mass with only the coupling made consistent — the feet feel the board's own roll, which the shipped
 * `feet` row omits while its roll row carries the same lever. Anything else, the point mass as before.
 * docs/research/new-rider/3.4.
 */
export function riderBodySwitch(search?: string): { riderBody?: 'two' | 'control' | 'symmetric' } {
  const v = devParam('riderBody', search)?.trim().toLowerCase();
  return v === 'two' || v === 'control' || v === 'symmetric' ? { riderBody: v } : {};
}

/**
 * The `?riderCost=point|fixed|plant` dev switch (`SurfZoneConfig.riderCost`, step 3.4b): opt-in, the new surfer's
 * balance designs its gains against **two costs the shipped design does not have** — the bank's cost as each stance's
 * own limit (`feetReach`, step 3.2n) and the capture point's own rank-one cost (`captureScale`, step 3.2j) — with the
 * capture point's lean divergence rate ω₀ taken from the point mass with its feet held (`point`, which is exactly
 * 3.2j's and 3.2n's own design and the control that separates the weights from the constant), from the body's own
 * inertia with its feet still held (`fixed`), or from the plant's own lateral compliance (`plant`), which is the
 * plant the design is actually built on. Anything else, the shipped cost function, which has neither weight.
 * docs/research/new-rider/3.4.
 */
export function riderCostSwitch(search?: string): { riderCost?: 'point' | 'fixed' | 'plant' } {
  const v = devParam('riderCost', search)?.trim().toLowerCase();
  return v === 'point' || v === 'fixed' || v === 'plant' ? { riderCost: v } : {};
}

/**
 * The `?plantFloor=4.5|5|6` dev switch (`SurfZoneConfig.plantFloor`, step 3.4m): opt-in, the lowest row of the
 * balance's own water table (`PLANT_SPEEDS`) its internal model may be built on, m/s.
 *
 * Shipped, `labAt` clamps the lookup with `Math.max(speeds[0], …)` and the table starts at 4, so **every design at or
 * below 4 m/s is built on row `'4'`** — and row `'4'` is the table's own **sign-turnover row**: measured at 46.4° of
 * trim and 0.513 m of draft (the deepest, most trimmed row it owns), with the yaw moment per radian of slip at
 * **+143.8** against **+41.3, −28.6 and −161.0** at 4.5, 5 and 6, and the roll moment per radian of roll at **−37.2**
 * against −98.0 at both 4.5 and 5. So the clamp does not extrapolate the planing table downward; it pins every sub-4
 * m/s design to the one row where the signs have turned over, and step 3.4l measured the consequence: before the fall
 * (the board inside 25° of roll) the model's side force — 95.8–96.7 % of the controller's own bank row — has the
 * **wrong sign** on crouch and compress ticks, a sign-correct share of 0.167 and 0.292 against 0.900 and 0.932 where
 * the table is honest.
 *
 * `4.5` is the row the game's own board picks out down there by its draft (0.273–0.301 m at 16.0–17.3° of trim, modal
 * nearest row per tick in all three stances); `5` and `6` are the other two rows step 3.4k's sensitivity swapped in,
 * kept so the bracket can be ridden. **Every value is a row the lab measured and none is invented** — the captive rig
 * has no equilibrium below planing (at 1.16–3 m/s the towed board settles to 90.00° of trim and 3.002 m of draft, i.e.
 * stood on end and through the lab's bed), so there is no honest row below 4 to offer.
 *
 * It is a change of **plant**, not of controller: Φ, Γ, K and L are rebuilt on a different measured row and nothing
 * else moves. The table is read by `plantAt` alone and `plantAt` by `predictiveBalance.ts` alone, so no water force in
 * the game is computed from it; the only thing that changes outside the model is the ankle's commanded rest angle, and
 * the ankle is a real spring already paired by its reaction on the board's roll row. **Not a hidden motor.** Nothing
 * on the default rider. Anything else, the shipped floor of 4. docs/research/new-rider/3.4 Part 13.
 */
export function plantFloorSwitch(search?: string): { plantFloor?: '4.5' | '5' | '6' } {
  const v = devParam('plantFloor', search)?.trim().toLowerCase();
  return v === '4.5' || v === '5' || v === '6' ? { plantFloor: v } : {};
}

/**
 * The `?plantSpeed=face` dev switch (`SurfZoneConfig.plantSpeed`, step 3.5w): opt-in, the new surfer's balance reads
 * every table of the water's captive answer at the equivalent speed min(12, 1.68 v) instead of the speed through the
 * water v, and its gain schedule reaches down to 3 m/s. 1.68 is the mean of ten matches of the game's own ridden
 * attitude at 3–5 m/s (trim against the face and tail immersion, 3.5v's standing frames) to the speeds at which the
 * table's free-trim rows have it; the kinematic speed, the drag the feet carry and the board's game-measured inertia
 * stay at v. A change of the plant the design is built on, not of control law, and no force in the game.
 * `docs/research/new-rider/3.5/plant-rows.md` §8. `taper` (§9): max(v, min(1.68 v, 7.8)) — face's below 4.64 m/s,
 * the 7.8 m/s water up to a true 7.8, the speed itself above. Only `face` or `taper`; anything else, the shipped speed.
 */
export function plantSpeedSwitch(search?: string): { plantSpeed?: 'face' | 'taper' } {
  const value = devParam('plantSpeed', search)?.trim().toLowerCase();
  return value === 'face' || value === 'taper' ? { plantSpeed: value } : {};
}

/**
 * The `?faceTrim=on|model` dev switch (`SurfZoneConfig.faceTrim`, step 3.5r; `docs/research/new-rider/3.5/face-trim.md`):
 * opt-in, the new surfer's balance carries the face in its own internal model. The face's tilt across the heading is a
 * sensed input (through the balance's 0.1 s line) driving the filter's one-step model and the predictor through the
 * face's whole first-order column (the heel against the face and the water's support turned through it); `on` also
 * moves the reference to the face's neutral trim. A change of model and reference: the same two commands through the
 * same clamps, no force and no authority. Nothing on the default rider; anything but the two values, off.
 */
export function faceTrimSwitch(search?: string): { faceTrim?: 'on' | 'model' } {
  const v = devParam('faceTrim', search)?.trim().toLowerCase();
  return v === 'on' || v === 'model' ? { faceTrim: v } : {};
}

/**
 * The `?holdLine=ref` dev switch (`SurfZoneConfig.holdLine`, step 3.5s; `docs/research/new-rider/3.5/hold-line.md`):
 * opt-in, the new surfer standing with the stick centred and the hand unused holds the line he came out of a turn on
 * (the old rider's latch, a world heading): his balance senses the heading through its 0.1 s line and asks, inside its
 * own reference, the coordinated lean of the turn back to the line. A change of reference only: the same two commands
 * through the same clamps, no force; with the stick off centre the controller is the one without it. Meant on top of
 * `?faceTrim=on`. Nothing on the default rider; anything but the one value, off.
 */
export function holdLineSwitch(search?: string): { holdLine?: 'ref' } {
  const v = devParam('holdLine', search)?.trim().toLowerCase();
  return v === 'ref' ? { holdLine: 'ref' } : {};
}

/**
 * The `?leanPace=stance` dev switch (`SurfZoneConfig.leanPace`, step 3.6b; `docs/research/stability/turns/README.md`):
 * opt-in, the new surfer's lean asked moves at `LEAN_IN_RATE` scaled by (h_tall / h)², its own derivation (the body's
 * torque bound g d / h²) at the stance's height: 1 standing tall, 2.33 in Compress, 4.41 at the tuck's depth (Crouch with `deepen=on`). Only the reference's
 * pace; no force, no limit moved. Nothing on the default rider; anything but the one value, off.
 */
export function leanPaceSwitch(search?: string): { leanPace?: 'stance' } {
  const v = devParam('leanPace', search)?.trim().toLowerCase();
  return v === 'stance' ? { leanPace: 'stance' } : {};
}

/**
 * The `?turnGains=firm` dev switch (`SurfZoneConfig.turnGains`, step 3.6b; `docs/research/stability/turns/README.md`):
 * opt-in, while a lean is asked the new surfer's balance commands with its own design's gains at half the effort weight
 * (`rho` 5 against 10): the same plant, filter, reference and clamps; with the stick centred the shipped gains. No force,
 * no limit moved. Nothing on the default rider; anything but the one value, off.
 */
export function turnGainsSwitch(search?: string): { turnGains?: 'firm' } {
  const v = devParam('turnGains', search)?.trim().toLowerCase();
  return v === 'firm' ? { turnGains: 'firm' } : {};
}

/**
 * The step 3.6h dev switches (`SurfZoneConfig.pushAnkle`, `pushTwist`, `wobbleNotch`; `docs/research/stability/drift/README.md`):
 * opt-in, the new surfer's balance feedback (never its feed-forward, design, filter, predictor or clamps) in proportion
 * to the design's depth w = min(1, depth / 0.30 m), so nothing standing tall:
 * - `?pushAnkle=0.75|0.5|0.35|0.25`, `?pushTwist=…`: the ankle's and the twist's feedback row × (1 + (s − 1) w) (C1);
 * - `?wobbleNotch=2|1`: the ankle row's feedback through a notch of quality factor Q at the deep swing's frequency (C2).
 * Only these values; anything else, off. Nothing on the default rider.
 */
export function driftSwitches(search?: string): { pushAnkle?: '0.75' | '0.5' | '0.35' | '0.25'; pushTwist?: '0.75' | '0.5' | '0.35' | '0.25'; wobbleNotch?: '2' | '1' } {
  const scale = (name: string): '0.75' | '0.5' | '0.35' | '0.25' | undefined => {
    const v = devParam(name, search)?.trim();
    return v === '0.75' || v === '0.5' || v === '0.35' || v === '0.25' ? v : undefined;
  };
  const ankle = scale('pushAnkle');
  const twist = scale('pushTwist');
  const q = devParam('wobbleNotch', search)?.trim();
  return { ...(ankle ? { pushAnkle: ankle } : {}), ...(twist ? { pushTwist: twist } : {}), ...(q === '2' || q === '1' ? { wobbleNotch: q } : {}) };
}

/**
 * The step 3.6i dev switches (`SurfZoneConfig.turnAim`, `turnPlan`, `notchScope`; `docs/research/stability/turn-entry/README.md`):
 * opt-in, the new surfer's balance reference while Compress or Crouch is asked (or in a turn begun in one), never its gains:
 * - `?turnAim=board`: the steady turn's aim from the board's own, standing tall's (E1);
 * - `?turnPlan=0.5|0.25|0.15`: a planned lean, the reference a plan on the balance's own model (E2);
 * - `?notchScope=state|stance`, with `?wobbleNotch`: the notch on the estimated state alone (N1), or only in Compress and Crouch (N2).
 * Only these values; anything else, off. Nothing on the default rider.
 */
export function entrySwitches(search?: string): { turnAim?: 'board'; turnPlan?: '0.5' | '0.25' | '0.15'; notchScope?: 'state' | 'stance' } {
  const aim = devParam('turnAim', search)?.trim();
  const plan = devParam('turnPlan', search)?.trim();
  const scope = devParam('notchScope', search)?.trim();
  return {
    ...(aim === 'board' ? { turnAim: 'board' as const } : {}),
    ...(plan === '0.5' || plan === '0.25' || plan === '0.15' ? { turnPlan: plan } : {}),
    ...(scope === 'state' || scope === 'stance' ? { notchScope: scope } : {}),
  };
}

/**
 * The step 3.6j dev switch (`SurfZoneConfig.turnFirst`; `docs/research/stability/turn-first/README.md`): opt-in, the new
 * surfer's balance standing tall, in Compress and in Crouch (Snap as it ships):
 * - `?turnFirst=aim`: the balance aims neither the board's yaw rate nor its slip; the stick asks the lean as it ships;
 * - `?turnFirst=on`: that, the stick tilting the board past the body by steer × the ankles' range, the lean following the felt vertical.
 * Only these values; anything else, off. Nothing on the default rider.
 */
/**
 * The step 3.6s dev switch (`SurfZoneConfig.slipAim`; `docs/research/stability/slip-aim/README.md`): opt-in, the new
 * surfer's balance only (`PredictiveController`'s `SlipAim`):
 * - `?slipAim=loose`: the slip's cost relaxed ten times (0.02 → 0.2 rad);
 * - `?slipAim=game`: the aim's slip at a tenth of the steady turn's, its yaw rate kept, the feed-forward re-solved;
 * - `?slipAim=both`: the two together.
 * Only these values; anything else, off. Nothing on the default rider.
 */
export function slipAimSwitch(search?: string): { slipAim?: 'loose' | 'game' | 'both' } {
  const v = devParam('slipAim', search)?.trim();
  return v === 'loose' || v === 'game' || v === 'both' ? { slipAim: v } : {};
}

/**
 * The step 3.6u dev switches (`SurfZoneConfig.deepScope`, `SurfZoneConfig.slipShare`;
 * `docs/research/stability/calm-turn/README.md`): opt-in, the new surfer's balance only (`PredictiveController`'s
 * `CalmTurn`), each acting only under 3.6i's entry mark (Compress or Crouch asked, kept until no lean is asked and the leg
 * is back up, off under Snap):
 * - `?deepScope=stance` (with `?deepPicture=on`): 3.6t's deep picture only while the mark is on; off it, his designs as
 *   they ship, so standing tall and Snap ride as today;
 * - `?slipShare=third`: while the mark is on and a lean is asked, the steady turn's slip at 1/3 of the shipped one, its
 *   yaw rate held and the feed-forward re-solved (3.6s's `steadyTurnHeld`).
 * - `?slipEnd=release` (step 3.6w, `docs/research/stability/less-stick/README.md`; with `?slipShare=third`): the share only
 *   while the stick is held past its deadband; the shipped steady turn once it centres. Alone, it does nothing.
 * Only these values; anything else, off. Nothing on the default rider.
 */
export function calmTurnSwitches(search?: string): { deepScope?: 'stance'; slipShare?: 'third'; slipEnd?: 'release' } {
  const scope = devParam('deepScope', search)?.trim();
  const share = devParam('slipShare', search)?.trim();
  const end = devParam('slipEnd', search)?.trim();
  return { ...(scope === 'stance' ? { deepScope: 'stance' as const } : {}), ...(share === 'third' ? { slipShare: 'third' as const } : {}), ...(end === 'release' ? { slipEnd: 'release' as const } : {}) };
}

export function turnFirstSwitch(search?: string): { turnFirst?: 'aim' | 'on' } {
  const v = devParam('turnFirst', search)?.trim();
  return v === 'aim' || v === 'on' ? { turnFirst: v } : {};
}

/**
 * The `?deepPicture=on` dev switch (`SurfZoneConfig.deepPicture`, step 3.6t; `docs/research/stability/deep-picture/README.md`):
 * the new surfer's balance designs its Compress and Crouch knots (0.30 and 0.45 m) on 3.6n's physical refit R1 riding
 * straight, fading to today's picture by the 12° cap (`DesignWeights.picture: 'deep'`); standing tall unchanged. Only the
 * one value; anything else, off. Nothing on the default rider.
 */
export function deepPictureSwitch(search?: string): { deepPicture?: 'on' } {
  return devParam('deepPicture', search)?.trim() === 'on' ? { deepPicture: 'on' } : {};
}

/**
 * The `?fastRail=on|early` dev switch (`SurfZoneConfig.fastRail`, step 3.9v phase 2; `docs/research/stability/fast-rail/`,
 * the evidence `docs/research/stability/carve-falls/README.md` §10): the fast-turn hold. The new rider's balance reads
 * its table of the board on its rail (`DesignWeights.railRows`) from 3.9q phase 4's measured rows above 11.0 m/s through
 * the water (`on`, the arm G12b) or above 10.5 m/s (`early`, G12); below, today's table. Only the two values, as written;
 * anything else (absent, empty, another case, `off`), today's table. Nothing on the default rider.
 */
export function fastRailSwitch(search?: string): { fastRail?: 'on' | 'early' } {
  const v = devParam('fastRail', search)?.trim();
  return v === 'on' || v === 'early' ? { fastRail: v } : {};
}

/**
 * The `?bothHeld=deeper` dev switch (`SurfZoneConfig.bothHeld`; `docs/research/stability/both-held/README.md`; the owner,
 * 2026-12-15: "the deeper stance gets priority"): with the crouch and Compress both held, the pieces that run only for
 * Compress (the reverse dip in his address) run while Compress is at least as deep as the crouch. Only the one value, as
 * written; anything else, off: any crouch held turns them off, as today. Nothing on the default rider.
 */
export function bothHeldSwitch(search?: string): { bothHeld?: 'deeper' } {
  return devParam('bothHeld', search)?.trim() === 'deeper' ? { bothHeld: 'deeper' } : {};
}

/**
 * The `?waterPicture=on|quick|tall|plan|face` dev switch (`SurfZoneConfig.waterPicture`; `docs/research/stability/water-picture/`): while
 * Crouch or Compress is held, the new rider's balance is the one that knows how the water answers a rolled board, asked for at most
 * 45° of lean, less in Crouch and as the board slows; `quick` has a cheaper trunk, so it turns further and spends more speed. Standing tall, in Snap, and riding straight
 * under 8 m/s (mixed up to 10), today's. `tall` is `on` and standing tall too, in a turn, asked for at most 35°. `plan` is `tall` with a planned way into
 * the lean, no faster than his feet can press the rail (`BRIEF-5.md`); it belongs with `?foamLayer=steady`. `face` is `plan` that knows how a sloping face pushes the
 * body back up, so a turn back toward the foam starts sooner (`BRIEF-6.md`, part A). Only the five values, as written; anything else (absent,
 * empty, another case, `off`), today's balance. Nothing on the default rider.
 */
export function waterPictureSwitch(search?: string): { waterPicture?: 'on' | 'quick' | 'tall' | 'plan' | 'face' } {
  const v = devParam('waterPicture', search)?.trim();
  return v === 'on' || v === 'quick' || v === 'tall' || v === 'plan' || v === 'face' ? { waterPicture: v } : {};
}

/**
 * The `?standRise=slow|gentle|path` dev switch (`SurfZoneConfig.standRise`; `docs/research/stability/water-picture/BRIEF-4.md`, part B): after the
 * pop-up the surfer rises to the riding stance over 1.2 s instead of 0.8, and is drawn so. It belongs with `?waterPicture`: with today's
 * balance it costs early falls. `gentle` (`BRIEF-5.md`, part B): in the same time, up in the first third and easing into the stance over the rest.
 * `path` (`docs/research/stability/one-rise/README.md`): `gentle`, but once Crouch is held during the rise the body goes one way to the height of the stance held. Only the three values, as written; anything else, off.
 */
export function standRiseSwitch(search?: string): { standRise?: 'slow' | 'gentle' | 'path' } {
  const v = devParam('standRise', search)?.trim();
  return v === 'slow' || v === 'gentle' || v === 'path' ? { standRise: v } : {};
}

/**
 * The `?kneeEnd=release` dev switch (`SurfZoneConfig.kneeEnd`; `docs/research/stability/water-picture/BRIEF-4.md`, part C): once Compress is
 * let go, the knee bend that the balance asked for by itself comes back over 0.15 s instead of 0.6, so a pump's second press starts from
 * the top. Only the one value, as written; anything else, off. Nothing on the default rider.
 */
export function kneeEndSwitch(search?: string): { kneeEnd?: 'release' } {
  return devParam('kneeEnd', search)?.trim() === 'release' ? { kneeEnd: 'release' } : {};
}

/**
 * The `?balanceKnees=off` dev switch (`SurfZoneConfig.balanceKnees`; `docs/research/stability/water-picture/BRIEF-5.md`, part C): the balance
 * doesn't bend the knees by itself, so a pump has the whole way of Crouch and Compress. The arms stay, and so do the knees in Snap. Only the one value, as written;
 * anything else, the knees as they ship. Nothing on the default rider.
 */
export function balanceKneesSwitch(search?: string): { balanceKnees?: 'off' } {
  return devParam('balanceKnees', search)?.trim() === 'off' ? { balanceKnees: 'off' } : {};
}

/**
 * The `?legPace=feet` dev switch (`SurfZoneConfig.legPace`; `docs/research/stability/water-picture/BRIEF-6.md`, part B): the legs fold and come up only as
 * fast as the feet can bear, so that Compress pressed or let go in a hard turn doesn't throw the surfer. Riding straight nothing is slower. Only the one value, as
 * written; anything else, the legs as they ship. Nothing on the default rider.
 */
export function legPaceSwitch(search?: string): { legPace?: 'feet' } {
  return devParam('legPace', search)?.trim() === 'feet' ? { legPace: 'feet' } : {};
}

/**
 * The `?comeUp=quick` dev switch (`SurfZoneConfig.comeUp`; `docs/research/stability/water-picture/BRIEF-7.md`): letting go of the stick and the stance together in a turn
 * stands the surfer up in about half a second. `?comeUp=across` (`docs/research/stability/top-turn/README.md`): that, and a stick thrown straight over to the other side takes
 * the body over as quickly, on the wave's face or with the legs at Crouch's depth. Only the two values, as written; anything else, the way up as it ships. Nothing without `?waterPicture=plan|face`, and nothing on the default rider.
 */
export function comeUpSwitch(search?: string): { comeUp?: 'quick' | 'across' } {
  const value = devParam('comeUp', search)?.trim();
  return value === 'quick' || value === 'across' ? { comeUp: value } : {};
}

/**
 * The `?leanIn=quick` dev switch (`SurfZoneConfig.leanIn`; `docs/research/stability/water-picture/BRIEF-9.md`): in Compress the lean follows the stick twice as fast
 * on its way into a turn, in Crouch one and a half times. Only the one value, as written; anything else, the pace as it ships. Nothing without `?waterPicture=plan|face`, and nothing on the default rider.
 */
export function leanInSwitch(search?: string): { leanIn?: 'quick' } {
  return devParam('leanIn', search) === 'quick' ? { leanIn: 'quick' } : {};
}

/**
 * The `?backFoot=press` dev switch (`SurfZoneConfig.backFoot`; `docs/research/stability/water-picture/BRIEF-8.md`): the press of the back foot on a button (pad X and R5,
 * key Q), held up to a second, starts a turn about 0.15 s sooner, and its row is on the Controls screen. Only the one value, as written; anything else, no such button.
 * Nothing without `?comeUp=quick` and `?waterPicture=plan|face`, and nothing on the default rider.
 */
export function backFootSwitch(search?: string): { backFoot?: 'press' } {
  return devParam('backFoot', search)?.trim() === 'press' ? { backFoot: 'press' } : {};
}

/** Whether the press of the back foot does anything in a sea of this config (as `AttachedRider` asks for it): then its buttons are its own while the surfer stands. Online rooms pin it off. */
export function backFootLive(config: Pick<SurfZoneConfig, 'backFoot' | 'comeUp' | 'waterPicture' | 'rider'> | undefined): boolean {
  return config?.backFoot === 'press' && (config.comeUp === 'quick' || config.comeUp === 'across') && (config.waterPicture === 'plan' || config.waterPicture === 'face') && config.rider === 'new';
}

/**
 * The `?cueLater=on` dev switch (`SurfZoneConfig.cueLater`, step 3.5u; `docs/research/new-rider/3.5/cue-later.md`):
 * opt-in, the pop-up cue the player is shown (the HUD's prompt, the "POP UP NOW" label, and every reader of the ride
 * status's `cue`) lights only while the shipped cue is lit and the board moves at least 3.6 m/s through the water, so a
 * pop at the cue stands on a board that can carry him. The rider's paddle sprint and the drawn body's cue stay as they
 * ship. Anything but the one value, off.
 */
export function cueLaterSwitch(search?: string): { cueLater?: 'on' } {
  const v = devParam('cueLater', search)?.trim().toLowerCase();
  return v === 'on' ? { cueLater: 'on' } : {};
}

/**
 * The `?deckHollow=on` dev switch (`SurfZoneConfig.deckHollow`, deck-hollow 2026-11-10, the Compress turn's drag): opt-in,
 * every spot's banked planing board keeps its deck, and the standing rider's legs over it, dry below the surface line
 * while the hollow behind the low rail's entry is open, where by default they are wet wherever the surface is above them.
 * `?deckHollow=dry` (3.8j, Vicente's rule 12): `on` plus the tail's air path (`TRANSOM`), so the slow, nose-high board's
 * standing legs stay dry while it planes. Opt-in, to ride.
 */
export function deckHollowSwitch(search?: string): { deckHollow?: 'on' | 'dry' } {
  const value = devParam('deckHollow', search)?.trim().toLowerCase();
  return value === 'on' ? { deckHollow: 'on' } : value === 'dry' ? { deckHollow: 'dry' } : {};
}

/**
 * The `?quickHands=off|on|late` dev switch (`SurfZoneConfig.quickHands`; `docs/research/stability/real-turns/README.md`): the stick or Compress moved in 0.15 s or quicker turns the surfer quicker, in 0.30 s or slower as without it; with
 * `late` a lost balance also counts 0.3 s later. With any of the three the row "Quick moves" is in Settings > Gameplay; `off` rides as without the switch until the player turns it on there. Only the three values, as written. Nothing without `?waterPicture=plan|face`, and nothing on the default rider.
 */
export function quickHandsSwitch(search?: string): { quickHands?: 'off' | 'on' | 'late' } {
  const v = devParam('quickHands', search);
  return v === 'off' || v === 'on' || v === 'late' ? { quickHands: v } : {};
}

/** The `?snapMove=rhythm` dev switch (`SurfZoneConfig.snapMove`; `docs/research/stability/top-turn/README.md`): the Snap in the rhythm of the turn, long on the climb and bent again at the throw. `light`: the same with light feet while the body goes over the board. Only these values, as written. Nothing without `?waterPicture=plan|face`. */
export function snapMoveSwitch(search?: string): { snapMove?: 'rhythm' | 'light' | 'wall' } {
  const v = devParam('snapMove', search);
  return v === 'rhythm' || v === 'light' || v === 'wall' ? { snapMove: v } : {};
}

/** The `?snapLine=free|throw|always` dev switch (`SurfZoneConfig.snapLine`; `docs/research/stability/top-turn/README.md`): the Snap pressed straight to the beach. Only these values, as written. Nothing without `?snapMove`. */
export function snapLineSwitch(search?: string): { snapLine?: 'free' | 'throw' | 'always' } {
  const v = devParam('snapLine', search);
  return v === 'free' || v === 'throw' || v === 'always' ? { snapLine: v } : {};
}

/** The `?turnForce=on` dev switch (`SurfZoneConfig.turnForce`; `docs/research/stability/turn-force/README.md`): the stick says how tight the turn is and the surfer leans as far as its force asks. Only the one value, as written. Nothing without `?waterPicture=plan|face`. */
export function turnForceSwitch(search?: string): { turnForce?: 'on' } {
  return devParam('turnForce', search) === 'on' ? { turnForce: 'on' } : {};
}

/** The `?turnBack=long` dev switch (`SurfZoneConfig.turnBack`; `docs/research/stability/long-turn-back/README.md`): in the turn back the legs fold by themselves as the stick goes over, then lengthen. Only the one value, as written; the page's list says `own`, today's. Nothing without `?turnForce=on`. */
export function turnBackSwitch(search?: string): { turnBack?: 'long' } {
  return devParam('turnBack', search) === 'long' ? { turnBack: 'long' } : {};
}

/** The `?turnHold=free` dev switch (`SurfZoneConfig.turnHold`; `docs/research/stability/turn-force/README.md`, section 20): in the turn back, with the full stick, the balance's plan isn't slowed by the capture point's margin. Only the one value, as written. Nothing without `?turnForce=on`. */
export function turnHoldSwitch(search?: string): { turnHold?: 'free' } {
  return devParam('turnHold', search) === 'free' ? { turnHold: 'free' } : {};
}

/** The `?pressure` dev switch (`SurfZoneConfig.pressure`): the pressure map on the surfer and its two soles (`docs/research/pressure-map/README.md`). Drawing only; an online room never has it. */
export function pressureSwitch(search?: string): { pressure?: true } {
  return devFlag('pressure', search) ? { pressure: true } : {};
}

/**
 * The `?slowBoard=square` dev switch (`SurfZoneConfig.slowBoard`; `docs/research/stability/slow-square/BRIEF.md`): on a slow board, with the stick centred, the surfer stands square to
 * the water, and a small lean is answered at once instead of being left to grow. Only the one value, as written; anything else, the balance as it ships. Nothing without
 * `?waterPicture=face`, and nothing on the default rider.
 */
export function slowBoardSwitch(search?: string): { slowBoard?: 'square' } {
  return devParam('slowBoard', search) === 'square' ? { slowBoard: 'square' } : {};
}

/**
 * The `?lying=body` dev switch (`SurfZoneConfig.lying`; `docs/research/stability/lying-body/DESIGN.md`): while the surfer lies, gets up or lies down again their body is their own, held to the
 * board by hands, flesh and legs that give, and nothing is put in its place. Only the one value, as written; anything else, the stiff body as it ships. Nothing on the default rider.
 */
export function lyingSwitch(search?: string): { lying?: 'body' } {
  return devParam('lying', search) === 'body' ? { lying: 'body' } : {};
}

/**
 * The `?railWet=on` dev switch (`SurfZoneConfig.railWet`; `docs/research/stability/wet-rail/BRIEF.md`, and step 3.8m on `claude/rail-wet`): while a surfer stands on it, the water
 * climbs the tilted bottom of the board as it does a real wedge's (`hullForces`' `RAIL_WET`), so the board rights itself less. The balance's own picture of the water keeps what it has.
 * Only the one value, as written; anything else, the board as it ships.
 */
export function railWetSwitch(search?: string): { railWet?: 'on' } {
  return devParam('railWet', search) === 'on' ? { railWet: 'on' } : {};
}

/**
 * The `?wallGlide=on` dev switch (`SurfZoneConfig.wallGlide`; `docs/research/stability/wall-glide/README.md`): while a surfer stands on it, the board's bottom carries at steep angles to the flow what towed flat plates carry
 * (`hullForces`' `STEEP_PLATE`), so it need not stand so steep where the wave's wall rises under it. `cross` and `column` are its two parts alone, for the bench. Only these values, as written; anything else, the hull as it ships.
 */
export function wallGlideSwitch(search?: string): { wallGlide?: string } {
  const value = devParam('wallGlide', search);
  return value && /^(on|(cross|column|root\d*|square)(-(cross|column|root\d*|square))*)$/.test(value) ? { wallGlide: value } : {};
}

/**
 * The `?deckRead=board` dev switch (`SurfZoneConfig.deckRead`; `docs/research/stability/right-reading/README.md`): the balance reads the deck's roll and the ankle's angle on the board itself. As it ships both
 * are read from the level heading, which makes them larger the further the nose stands up. Only the one value, as written; anything else, the readings as they ship.
 */
export function deckReadSwitch(search?: string): { deckRead?: 'board' } {
  return devParam('deckRead', search) === 'board' ? { deckRead: 'board' } : {};
}

/**
 * The `?climbWater=board` dev switch (`SurfZoneConfig.climbWater`; `docs/research/wipeout-2026-12-24/SINK.md`): climbing back on after a fall, a part of the body loses its water
 * only where it lies inside the board, not wherever it is lower than the deck. Only the one value, as written; anything else, the climb as it ships.
 */
export function climbWaterSwitch(search?: string): { climbWater?: 'board' } {
  return devParam('climbWater', search) === 'board' ? { climbWater: 'board' } : {};
}

/**
 * The `?fallUp=on` dev switch (`SurfZoneConfig.fallUp`; `docs/superpowers/specs/2026-12-24-fall-and-swim-design.md`, step 2): after a fall the get-up button swims up too while the
 * head is under water, not only for the board. Only the one value, as written; anything else, the button as it ships.
 */
export function fallUpSwitch(search?: string): { fallUp?: 'on' } {
  return devParam('fallUp', search) === 'on' ? { fallUp: 'on' } : {};
}

/**
 * The `?fallBody=muscles` dev switch (`SurfZoneConfig.fallBody`; the same design, step 3): the fallen body starts at its parts' own speeds, bends and guards itself with limited
 * strength (`fallMuscles.ts`) and meets the water limb by limb. Only the one value, as written; anything else, the seven loose points as they ship.
 */
export function fallBodySwitch(search?: string): { fallBody?: 'muscles' } {
  return devParam('fallBody', search) === 'muscles' ? { fallBody: 'muscles' } : {};
}

/**
 * The `?snapStamp=on` dev switch (`SurfZoneConfig.snapStamp`, snap-stamp 2026-11-08, the owner's "turn less or very
 * sharply with snap"): opt-in, every spot's rider stamps the weight past the tail for a moment on a full steer under Snap,
 * then back over the fins; a partial steer is Snap's carve as before.
 */
export function snapStampSwitch(search?: string): { snapStamp?: 'on' } {
  return devParam('snapStamp', search)?.trim().toLowerCase() === 'on' ? { snapStamp: 'on' } : {};
}

/**
 * The `?boardSpray=off` dev switch (`SurfZoneConfig.boardSpray`, board-spray 2026-10-29): no board throws spray, as before,
 * in place of the sheets a planing board throws off its rails and tail.
 */
export function boardSpraySwitch(search?: string): { boardSpray?: 'off' | 'old' } {
  const value = devParam('boardSpray', search)?.trim().toLowerCase();
  // `?boardSpray=old` (spray-rework): #171's spray, its drops the worker's round sprites and its curtain clear glass.
  return value === 'off' ? { boardSpray: 'off' } : value === 'old' ? { boardSpray: 'old' } : {};
}

/**
 * The `?lipVeil=on` dev switch (`SurfZoneConfig.lipVeil`, C2 step 5g 2026-11-14, opt-in): a plunging lip throws the
 * veil the owner's Abu Dhabi reference shows — Erinin 2023's two post-impact droplet regions, their measured speed
 * law and three size classes, carried up by the air the breaker drives (`SprayCloud`). Visual only; off, every
 * landing throws the splash-up's drops exactly as it did and no air blows.
 */
export function lipVeilSwitch(search?: string): { lipVeil?: 'on' } {
  return devParam('lipVeil', search)?.trim().toLowerCase() === 'on' ? { lipVeil: 'on' } : {};
}

/** The `?sprayMist=thin|loose` dev switch (`SurfZoneConfig.sprayMist`, opt-in, drawn only): no white ball of mist behind a wave, and no dots before the lens; `loose` is that and no star of dots farther off. */
export function sprayMistSwitch(search?: string): { sprayMist?: 'thin' | 'loose' } {
  const asked = devParam('sprayMist', search)?.trim().toLowerCase();
  return asked === 'thin' || asked === 'loose' ? { sprayMist: asked } : {};
}

/**
 * The `?duckBody=old` dev switch (`SurfZoneConfig.duckBody`, duck-two-body 2026-10-31): the board under water meets it
 * with the planing hull's law, and the ducking rider is the single rigid body on the deck, as before.
 */
export function duckBodySwitch(search?: string): { duckBody?: 'old' } {
  return devParam('duckBody', search)?.trim().toLowerCase() === 'old' ? { duckBody: 'old' } : {};
}

/**
 * The `?duckDrawn=old` dev switch (duck-drawn 2026-10-31): the player's own two-body duck-dive drawn as main drew it
 * before (the lying pose's duck, from the swimmer's parts as though they were hands and feet), for A/Bs of the drawing;
 * the physics is the same.
 */
export function duckDrawnOld(search?: string): boolean {
  return devParam('duckDrawn', search)?.trim().toLowerCase() === 'old';
}

/**
 * The `?fallView=steady` dev switch (`steadyFollow.ts`; `docs/research/wipeout-2026-12-24/VIEW.md`): at a fall, and on the
 * way back, the ride view passes from the board to the surfer and back without a jump. The camera only, this page's own.
 * Only the one value, as written; anything else, the camera as it ships.
 */
export function fallViewSwitch(search?: string): { fallView?: 'steady' } {
  return devParam('fallView', search) === 'steady' ? { fallView: 'steady' } : {};
}

/**
 * The `?snapArms=old` dev switch (snap-carve 2026-11-08, the owner's "the surfer doesn't move the arms"): Snap's arms drawn
 * as before (the trailing arm hanging, the leading arm by the yaw rate alone, no hand at the water), for A/Bs of the
 * drawing; the physics is the same. Drawing only: every rider on this page, the player's and other players'.
 */
export function snapArmsSwitch(search?: string): { snapArms?: 'old' } {
  return devParam('snapArms', search)?.trim().toLowerCase() === 'old' ? { snapArms: 'old' } : {};
}

/**
 * The `?lipFoam=old` dev switch (pool-barrel-drawing, T3, 2026-11-01): the swept barrel's lifted water painted with the
 * water's foam under it on a crest already white, and no landing white on its lip, as main drew it before T3 (the owner's
 * option (a) of 2026-10-22), for A/Bs at every swept spot. Drawing only: each player's own view.
 */
export function lipFoamOld(search?: string): boolean {
  return devParam('lipFoam', search)?.trim().toLowerCase() === 'old';
}

/**
 * The `?lipBack=old` dev switch (pool-barrel-drawing, 2026-11-01; Rich only): the swept barrel's lip shows the sky behind
 * it by its underside's diffuse view everywhere, as before (the pale band from in front), not per view ray. Drawing only.
 */
export function lipBackOld(search?: string): boolean {
  return devParam('lipBack', search)?.trim().toLowerCase() === 'old';
}

/**
 * The `?barrelHeight=old` dev switch (pool-barrel-perf, 2026-11-06; Rich only): the swept barrel's drawing reads the water's
 * height at each vertex through `sampleCubicSurface`, slopes and all, as before, in place of `sampleCubicHeight` (the same
 * bits without the slopes or allocations). Drawing only; the output is the same either way.
 */
export function barrelHeightOld(search?: string): boolean {
  return devParam('barrelHeight', search)?.trim().toLowerCase() === 'old';
}

/**
 * The `?cameraWater=old` dev switch (pool-barrel-perf, 2026-11-06): the camera's water/air test in the drawn barrel
 * (`BarrelWater`) keeps its strips and their triangle ranges as objects and arrays, as before, in place of typed arrays.
 * The same strips in the same order, so the same answers. Drawing only.
 */
export function cameraWaterOld(search?: string): boolean {
  return devParam('cameraWater', search)?.trim().toLowerCase() === 'old';
}

/**
 * The `?barrelMesh=old` dev switch (pool-barrel-perf, 2026-11-06): the swept barrel's mesh turns its triangles to face out
 * (`SweptBarrelMesh.facesOut`) building three small arrays per triangle, as before, in place of plain locals. The same
 * indices. Drawing only.
 */
export function barrelMeshOld(search?: string): boolean {
  return devParam('barrelMesh', search)?.trim().toLowerCase() === 'old';
}

/**
 * The `?spraySheet=off` dev switch (`SurfZoneConfig.spraySheet`, spray-sheet 2026-10-30): the boards' spray leaves the
 * hull as drops, as before, in place of a curtain of water that tears into them a little way out.
 */
export function spraySheetSwitch(search?: string): { spraySheet?: 'off' } {
  return devParam('spraySheet', search)?.trim().toLowerCase() === 'off' ? { spraySheet: 'off' } : {};
}

/**
 * The `?snapFan=old` dev switch (`SurfZoneConfig.snapFan`, snap-fan 2026-11-05): the boards' spray as before. A jet
 * steeper than 45° off its path leaves where its run through a negative tan(2α) put it, in place of the high rail of its
 * own station; and on the page (`RemoteSpray`), other players' hulls throw at their board's velocity alone, without their
 * spin.
 */
export function snapFanSwitch(search?: string): { snapFan?: 'old' } {
  return devParam('snapFan', search)?.trim().toLowerCase() === 'old' ? { snapFan: 'old' } : {};
}

/**
 * The `?tubeShape=c` dev switch (`SurfZoneConfig.tubeShape`): the swept barrel drawn and felt as the authored bounded-C
 * profile the game drew from 2026-10-05 to 2026-10-22, in place of the cases' own Basilisk frames, to compare the two.
 */
export function tubeShapeSwitch(search?: string): { tubeShape?: 'bounded-C' } {
  return devParam('tubeShape', search)?.trim().toLowerCase() === 'c' ? { tubeShape: 'bounded-C' } : {};
}

/**
 * The `?canyonBed` dev switch (`SurfZoneConfig.canyonBed`), to ride the layouts side by side: 'b', version B (canyon-b,
 * 2026-11-01, `CANYON_B`: the upcoast peak's +x arm runs into the reef bowl, main's at 4eee1e5f); 'old', the whole layout
 * before it (`CANYON_BEACH`: the reef 120 m out with a sandbar A-frame either side, main's at 376d9cd4); nothing otherwise
 * (today's layout, version C, canyon-c: one straight bank peeling from +x into the flipped reef bowl). And the
 * `?canyonRamp=half` dev switch, on today's layout only: its bank's edge ramp halved (`CANYON_HALF_RAMP`, 'half'; the
 * water-physics advisor's option (b), 2026-11-04, the owner's call), with its own take-off depth and starts. And the
 * `?canyonWaves` dev switch (the owner, 2026-11-05: version C "is really not surfable as waves are too scattered", "give me
 * like an option like ?canyonwaves=true to allow me to use the previous waves"): 'true' (or 'b'), version B, the waves C
 * replaced; 'a' (or 'old'), version A; the name in either case. `?canyonBed` wins over it, and it over `?canyonRamp`.
 */
/** The `?canyonPocket=on|cap` dev switch (`SurfZoneConfig.canyonPocket`); anything else is off. */
export function canyonPocketSwitch(search?: string): { canyonPocket?: 'on' | 'cap' } {
  const value = devParam('canyonPocket', search)?.trim().toLowerCase();
  return value === 'on' || value === 'cap' ? { canyonPocket: value } : {};
}

export function canyonBedSwitch(search?: string): { canyonBed?: 'old' | 'b' | 'half' } {
  const bed = devParam('canyonBed', search)?.trim();
  if (bed === 'old' || bed === 'b') return { canyonBed: bed };
  const waves = (devParam('canyonWaves', search) ?? devParam('canyonwaves', search))?.trim().toLowerCase();
  if (waves === 'true' || waves === 'b') return { canyonBed: 'b' };
  if (waves === 'a' || waves === 'old') return { canyonBed: 'old' };
  return devParam('canyonRamp', search)?.trim().toLowerCase() === 'half' ? { canyonBed: 'half' } : {};
}

/**
 * The `?testWave=ride|catch` dev switch (`SurfZoneConfig.testWave`, the owner's request of 2026-11-20): every Surf session
 * is the test wave, the Canyon B Medium wave as one regular train (`TEST_WAVE`, src/game/testWave.ts), whatever the menu
 * says; 'ride' starts the rider standing on its face ahead of the white, 'catch' lying at the take-off. With it,
 * `?testFoam=on` (`SurfZoneConfig.testFoam`) lets the foam push the board and the rider again. Nothing otherwise.
 */
export function testWaveSwitch(search?: string): { testWave?: TestWaveMode; testFoam?: 'on' } {
  const mode = devParam('testWave', search)?.trim().toLowerCase();
  if (mode !== 'ride' && mode !== 'catch') return {};
  return { testWave: mode, ...(devParam('testFoam', search)?.trim().toLowerCase() === 'on' ? { testFoam: 'on' as const } : {}) };
}

/**
 * The `?canyonJoin=zone` dev switch (`SurfZoneConfig.canyonJoin`): version C's bank passes its breaking age by its take-off
 * zone (rule A to x +31, the reef's gate up the line from there: the branch's head at ca567450), in place of its bed (rule A
 * on its face, the gate behind its edge; the water-physics advisor's second ruling, 2026-11-04). 'zone', else nothing.
 */
export function canyonStartSwitch(search?: string): { canyonStart?: 'old' | 'along' } {
  const start = devParam('canyonStart', search)?.trim().toLowerCase();
  return start === 'old' || start === 'along' ? { canyonStart: start } : {};
}

/** See canyonStartSwitch above for `?canyonStart=old` and `along`; below, `?canyonJoin=zone`. */
export function canyonJoinSwitch(search?: string): { canyonJoin?: 'zone' } {
  return devParam('canyonJoin', search)?.trim().toLowerCase() === 'zone' ? { canyonJoin: 'zone' } : {};
}

/** Runs the surf zone in the page (tests, and browsers without Web Workers). */
export const localSurfZone: SurfZoneHostFactory = (config, extra) => new LocalSurfZone(config, { rider: true, ...extra });

const barrelBytes = new Map<string, Promise<Uint8Array[] | undefined>>();

/**
 * A spot's barrel case files, fetched once for the page's drawing and the surf zone's contact (the Padang Padang spec,
 * Part B, PR 4; each spot its own transect's, PR 7). A failed fetch leaves the swept barrel off for that start and is
 * tried again at the next.
 */
export function barrelCaseBytes(spot: SpotName, poolTubeCase?: PoolTubeCase): Promise<Uint8Array[] | undefined> {
  // The pool's two case lists (a38, the default, and its own, `?poolTubeCase=pool`) are fetched and kept apart.
  const key = spot === 'pool' ? `${spot}:${poolTubeCaseOf(poolTubeCase)}` : spot;
  let bytes = barrelBytes.get(key);
  if (!bytes) {
    bytes = loadBarrelCaseBytes(barrelCasesFor(spot, undefined, spot === 'pool' ? poolTubeCase : undefined)).catch((error: unknown) => {
      console.warn('The barrel library did not load; the swept barrel stays off.', error);
      barrelBytes.delete(key);
      return undefined;
    });
    barrelBytes.set(key, bytes);
  }
  return bytes;
}

/** Forget the fetched files (tests). */
export function resetBarrelCaseBytes(): void {
  barrelBytes.clear();
  waveBytes = undefined;
}

let waveBytes: Promise<Uint8Array[] | undefined> | undefined;

/** The wave library's case files (C2 step 3, `?wave=library`), fetched once; a failed fetch leaves it off and is tried again. */
export function waveCaseBytes(): Promise<Uint8Array[] | undefined> {
  waveBytes ??= loadWaveCaseBytes().catch((error: unknown) => {
    console.warn('The wave library did not load; the sea draws the wave.', error);
    waveBytes = undefined;
    return undefined;
  });
  return waveBytes;
}

/** No front points: the swept barrel draws nothing. */
const NO_FRONT = new Float32Array(0);

export class PhysicalMode {
  readonly camera = new SpectatorCamera();
  readonly seabed = new SpotSeabed();
  readonly farField = new FarFieldOcean();
  /** The tank's own water past its open sides, handed over to the far ocean, made at the first start (it shares the water's shading). */
  private edgeBand?: EdgeBand;
  /** Page-side copy of the peeling wave, sampled at the displayed snapshot time. */
  poolWave?: PoolWave;
  /** The Wave Pool's walls, deck and machine hall (the movement-flow spec); the open ocean stays hidden there. */
  readonly poolScenery = new PoolScenery();
  private atPool = false;
  /** The thrown lip, drawn as one sheet (plan P7). */
  readonly lipSheet = new LipSheetMesh();
  /** Bubbles entrained under breaking bores, seen from below the surface. */
  readonly bubbles = new BubblePoints();
  /** Spray and mist thrown up by lip impacts, bores and offshore wind (G6). */
  readonly spray = new SprayPoints();
  /** The lip sheets and spray mirrored past the open sides, with the edge band's water. */
  private readonly edgeWhitewater = new EdgeWhitewater([this.lipSheet.mesh, this.spray.mesh]);
  /** The boards' spray sheets drawn as curtains of water (spray-sheet). */
  readonly curtains = new SpraySheetMesh();
  /** `?snapSplash=on`: what a turning board throws, as one joined sheet; made with the first sea that has it. */
  private snapSheet?: SnapSheetMesh;
  /**
   * The boards' spray as a fan of fine streaked drops, mist and the carve's foam line, on the page (spray-rework); the
   * worker's drops are #171's (`?boardSpray=old`).
   */
  readonly fan = new BoardFanMesh();
  /** Other players' sheets as last drawn (spray-sheet), for their curtains. */
  private otherCurtains?: ArrayLike<number>;
  private readonly curtainOffset = new Vector3();
  /** The physical board, drawn at the snapshot's pose. */
  private readonly boardShape = buildBoardShape();
  readonly board = createBoardMesh(this.boardShape);
  /** `?boardGroove=on`: the groove the drawn board has cut, for the water (`WaterSurface.setBoardGroove`). */
  readonly groove = new BoardGrooveView(this.boardShape);
  /** `?paddleWater=on`: the water round a surfer who lies on the board, for the same patch. */
  readonly paddle = paddleWaterConfig().paddleWater ? new PaddleWaterView(this.boardShape) : undefined;
  private boardDesign = BOARD_DESIGNS[0].id;
  private surferBody?: string;
  /** The rider's body, solved from the snapshot's seven points: a skinned surfer (G7), or the simple one until it loads. */
  readonly surfer = new SurferView();
  /** `?pressure`: how hard each part of the surfer works, drawn on them, and the two soles in the corner. */
  private pressureMap?: PressureMap;
  /** The leash (the wipeout spec), from the back foot to the tail plug. */
  private readonly leash = new LeashCord();
  private readonly riderState = createRiderVisualState();
  /** `?duckDrawn=old`: the two-body duck-dive drawn as before duck-drawn (`duckDrawnOld`). */
  private readonly duckDrawnOld = duckDrawnOld();
  /** `?flows=three` (step 3.6z): the rig's lead reads the plan's look (`RiderVisualState.look`), drawn only. */
  private flowsThree = false;
  /** How the rider's board moves, for the drawn body (Part B). */
  private readonly riderMotion = new RiderMotion();
  /** The snapshots the board, rider and camera target are drawn between, and the arrays drawn this frame. */
  private track = new SnapshotTrack();
  private readonly drawnRider = new Float64Array(RIDER_SNAPSHOT.length);
  private readonly drawnBoard = new Float64Array(8);
  private trackedHost?: SurfZoneHost;
  private visualHost?: SurfZoneHost;
  private visualStatus?: SurfZoneStatus;
  private visualsDirty = true;
  private visualSprayLook?: WaterLook;
  private visualLipLook?: WaterLook;
  /** Whether the latest input paddles, which cups the drawn hands. */
  private paddling = false;
  /** The stick last sent to the ride (the drawn body's lead into a turn, `RIG_SWITCHES.turnLead`). */
  private steerSent = 0;
  /** Crouch and Compress last sent to the ride (the drawn body's own movements, `RIG_SWITCHES.bodyMoves`). */
  private crouchSent = 0;
  private compressSent = 0;
  /**
   * The pop-up key asked this frame and the dive past half (the hold's reading), and whether the fallen surfer holds
   * the board (the animation-realism plan's phase 4: the snapshot does not carry it): drawn, and sent to the others.
   */
  private asking = false;
  private diving = false;
  private readonly holds = new HoldReading();
  get holding(): boolean {
    return this.holds.holding;
  }
  private retryPending = false;
  /** Where the next advance puts the rider (Surf School, spec L2). */
  private placePending?: RiderPlacement;
  /** Where the pending retry puts the rider (online: a free spot in the lineup). */
  private spawnAt?: { x: number; z: number };
  /** The player's stance (the stances spec), sent with every request: the runner takes it up at the next ride. */
  stance?: StanceName;
  /** The slow-board row in the settings, sent and taken up as the stance is; nothing without `?slowBoard=square`. */
  slowBoard?: boolean;
  /** The row "Quick moves", sent and taken up the same way; undefined until the player has chosen, and then the address counts. Nothing without `?quickHands`. */
  quickHands?: 'off' | 'on' | 'late';
  /** The running surf zone, once it has spun up. */
  host?: SurfZoneHost;
  /** The water look the sea's spray is drawn in (G9: Classic keeps its lip-impact spray as it was). */
  private sprayLook: SprayLook = 'rich';
  /** The Particles setting (graphics): how many particles the sea's spray and bubbles keep. Visual only. */
  private particleLevel: ParticleLevel = 'high';

  /** Hand the water look to the running sea's spray, and to every sea started after. */
  setSprayLook(look: SprayLook): void {
    this.sprayLook = look;
    this.visualsDirty = true;
    this.host?.setSprayLook(look);
  }

  /** Hand the Particles setting to the running sea, and to every sea started after; the lip sheet draws at its detail. */
  setParticleLevel(level: ParticleLevel): void {
    this.particleLevel = level;
    this.visualsDirty = true;
    this.host?.setParticleLevel(level);
    this.lipSheet.setSubdivisions(particleBudget(level).lipSubdivisions);
    this.fan.setLevel(level);
  }
  config?: SurfZoneConfig;
  /** The storm behind the running sea, in storm mode. */
  storm?: StormSwell;
  /** Whether the running sea is the practice groundswell. */
  practice = false;
  focus = { x: 0, z: 0 };
  private starts = 0;
  /** Lets go of the surf zone still spinning up, when a later start or a cancel supersedes it. */
  private dropPending?: () => void;
  private shown = true;
  /** The swept barrel (the Padang Padang spec, Part B, PR 3): built with the water on the first start, on at a swept spot. */
  private sweptBarrel?: SweptBarrel;
  /** C2 step 3's overturn (`?wave=library`), drawn in the old tube's place, and whether this start runs it. */
  private libraryZone?: LibraryZone;
  private libraryOn = false;
  private swept = false;
  /** Whether the swept spot's jets land on its clock (`sweptCrashOn`): off at the Canyon, which keeps its own white. */
  private sweptCrash = false;
  /** The spilling lip's curls (the Canyon spilling lip), built with the water on the first start; drawn wherever a sea has them. */
  private steepLip?: SteepLip;
  private spillingCurl?: { mesh: SpillingCurlMesh; water: WaterSurface; drawn?: { status: unknown; surface: number; look: WaterLook } };
  /** The roller front (the Canyon roller front), built with the curl; drawn in Rich wherever a sea's roller has a drawn look. */
  private rollerFront?: { mesh: RollerFrontMesh; water: WaterSurface; drawn?: { status: unknown } };
  /** `?foamEngine=on`: the live pieces of foam, made once their pictures are in; until then today's foam is drawn. */
  private foamLive?: FoamLive;
  /** The Peeling tube's live foam (`?poolSea=foam|new`), for the wave it was made for, once its pictures are in; and the pool's floor. */
  private poolFoam?: { readonly wave: PoolWave; foam?: PoolTubeFoam; load: 'loading' | 'ready' | 'failed' };
  private poolPieces?: Promise<PiecesAsset>;
  private poolDepth: (x: number, z: number) => number = () => 0;
  /** What the Canyon's live foam whitens of the water, and the one hand on it: the pool's where that is drawn. */
  private canyonTone?: NonNullable<WaterSurface['foamTone']>;
  private readonly toneFoam: NonNullable<WaterSurface['foamTone']> = (surface, air, grid) => {
    const time = this.host?.snapshot.status.seaTime;
    if (!this.poolFoam) this.canyonTone?.(surface, air, grid);
    else if (time !== undefined && this.shown && this.rollerFront?.water.drawnLook === 'rich') this.poolFoam.foam?.tone(surface, air, grid, time);
  };
  private foamLoad: 'none' | 'loading' | 'ready' | 'failed' = 'none';
  private readonly scene: Scene;
  /** Graphics setting (plan P8): spray and mist are still simulated, only not drawn. */
  private sprayShown = true;
  private chosenView: RideView | 'overview' = 'front';
  /** The view with no rider on the water: the overview in the Wave Lab, the cinematic sweep behind the menu (plan P8). */
  idleView: SpectatorView = 'overview';
  /** The ride view each new session starts in: the player's default camera (plan P8). */
  defaultView: RideView | 'overview' = 'front';
  /** Whether the screen's right is the board's left (+1) or its right (−1), from the latest clear view. */
  private steerSign = -1;
  /** The way (±1) the held steer was pressed when its mapping was read; 0 with nothing held. */
  private steerHeld = 0;
  private readonly cameraRight = new Vector3();
  private readonly boardLeft = new Vector3();
  private readonly follow: FollowTarget = { position: { x: 0, y: 0, z: 0 }, heading: 0, velocity: { x: 0, y: 0, z: 0 } };
  /** The followed point and sea time at the latest new snapshot, for the ride view's lead; `moves`, how often the rider had been put somewhere else by then. */
  private readonly followedAt = { x: 0, y: 0, z: 0, seaTime: Number.NaN, swimmer: false, moves: 0 };
  private readonly followCrest = { x: 0, y: 0, z: 0 };
  /** `?fallView=steady`: the followed point without a jump at a fall, on every sea; without it the Wave Pool only stops the lead (`followMotion`). */
  private steadyFollow?: SteadyFollow;

  /**
   * The ride view's lead and lip: the followed point's velocity over the drawn
   * sea time between frames, and the crest of the wave under the rider (spec P9 phase 0).
   */
  private followMotion(host: SurfZoneHost, seaTime: number, fallen: boolean): void {
    const { follow, followedAt } = this;
    if (this.steadyFollow) {
      // The wave is measured at the raw point; only what the camera follows is eased.
      this.followWave(host);
      this.steadyFollow.update(follow, seaTime, fallen);
      return;
    }
    const { ride } = host.snapshot.status;
    const elapsed = seaTime - followedAt.seaTime;
    const velocity = follow.velocity!;
    // Changing the point we follow from deck to swimmer is not a burst of speed.
    const swimmer = !!this.poolWave && ride?.phase === 'fallen';
    if (swimmer !== followedAt.swimmer) {
      followedAt.swimmer = swimmer;
      velocity.x = velocity.y = velocity.z = 0;
    } else if (elapsed > 0 && elapsed < 0.5) {
      velocity.x = (follow.position.x - followedAt.x) / elapsed;
      velocity.y = (follow.position.y - followedAt.y) / elapsed;
      velocity.z = (follow.position.z - followedAt.z) / elapsed;
    } else if (!(elapsed >= 0)) {
      velocity.x = velocity.y = velocity.z = 0;
    }
    if (!(elapsed === 0)) Object.assign(followedAt, follow.position, { seaTime });
    this.followWave(host);
  }

  /** The crest of the wave at the followed point, for the ride view's lip. */
  private followWave(host: SurfZoneHost): void {
    const { follow } = this, wave = host.snapshot.status.ride?.wave;
    if (wave?.valid) {
      const { position } = follow;
      const surface = this.cameraSurface(host, position.x, position.z);
      this.followCrest.x = position.x - wave.aheadOfCrest * wave.directionX;
      this.followCrest.z = position.z - wave.aheadOfCrest * wave.directionZ;
      this.followCrest.y = surface + (1 - wave.faceFraction) * wave.faceHeight;
      follow.crest = this.followCrest;
    } else {
      follow.crest = undefined;
    }
  }

  constructor(scene: Scene) {
    // `?snapArms=old`: Snap's arms drawn as before snap-carve (`RIG_SWITCHES`, every rider this page draws).
    RIG_SWITCHES.snapArms = snapArmsSwitch().snapArms;
    // `?fallUp=on`: fallen, the drawn head is where the physics' head is (every rider this page draws).
    RIG_SWITCHES.fallUp = fallUpSwitch().fallUp;
    // `?fallBody=muscles`: fallen, the drawn limbs follow the physics' parts.
    RIG_SWITCHES.fallBody = fallBodySwitch().fallBody;
    // `?bodyMoves=clips`: the player's drawn upper body moves as the surfers in the owner's clips do (drawn only).
    this.setBodyMoves(true);
    // `?restPose=tall`: with it, the older resting shape, to compare (drawn only).
    RIG_SWITCHES.restPose = restPoseSwitch(gameSearch(), DEV_TOOLS).restPose;
    // `?backShape=human`: the drawn back with the surfer's own curve, rounded as the body folds (drawn only; every rider this page draws).
    RIG_SWITCHES.backShape = backShapeSwitch(gameSearch(), DEV_TOOLS).backShape;
    // `?duckDrawn=trail`: the player's duck-dive with the free leg trailing and the palms on the rails (drawn only).
    RIG_SWITCHES.duckDrawn = duckDrawnSwitch(gameSearch(), DEV_TOOLS).duckDrawn;
    // `?fallStart=slow`: as the feet leave the board the drawn body falls on from how it rode (drawn only; every rider this page draws).
    RIG_SWITCHES.fallStart = fallStartSwitch(gameSearch(), DEV_TOOLS).fallStart;
    RIG_SWITCHES.turnOver = turnOverSwitch(gameSearch(), DEV_TOOLS).turnOver;
    // `?topBody=on`: in a turn whose board has gone steeply up the wave the drawn body goes with the physics' (drawn only; every rider this page draws).
    RIG_SWITCHES.topBody = topBodySwitch(gameSearch(), DEV_TOOLS).topBody;
    // `?deepBody=on`: in a deep turn the inside hand and the knees stay out of the water beside the board (drawn only; the page's own surfer).
    RIG_SWITCHES.deepBody = deepBodySwitch(gameSearch(), DEV_TOOLS).deepBody;
    // `?turnStretch=long`: the long turn back drawn stretched, the arms long (drawn only; every rider this page draws).
    RIG_SWITCHES.turnStretch = turnStretchSwitch(gameSearch(), DEV_TOOLS).turnStretch;
    this.setFallView(fallViewSwitch().fallView);
    // `?turnTrunk=lean`, `?turnLead=on`, `?cutbackHand=back`, or `?turnBody=on` for all three: the turning body (drawn only;
    // every rider this page draws, another player's without the stick's lead: their stick is not on the wire).
    Object.assign(RIG_SWITCHES, { turnTrunk: undefined, turnLead: undefined, cutbackHand: undefined }, turnBodySwitches(gameSearch(), DEV_TOOLS));
    // `?rider=new` (step 3.2e): the new surfer's twist turns the hips by all of it (`RIG_SWITCHES.twistHips`).
    RIG_SWITCHES.twistHips = riderSwitch().rider === 'new' ? 'whole' : undefined;
    this.scene = scene;
    scene.add(this.poolScenery.group, this.seabed.mesh, this.farField.mesh, this.lipSheet.mesh, this.bubbles.mesh, this.spray.mesh, this.edgeWhitewater.group, this.board, this.surfer.group, this.leash.object, this.curtains.mesh, this.fan.group);
    this.leash.object.visible = false;
    this.board.visible = false;
    this.surfer.group.visible = false;
  }

  /** `?fallView=steady`, from the next picture; undefined, the camera as it ships. */
  setFallView(view: 'steady' | undefined): void {
    this.steadyFollow = view === 'steady' ? new SteadyFollow() : undefined;
  }

  /** The row in the settings for the surfer's new movements, from the next picture; nothing without `?bodyMoves=clips`. */
  setBodyMoves(on: boolean): void {
    RIG_SWITCHES.bodyMoves = on ? bodyMovesSwitch(gameSearch(), DEV_TOOLS).bodyMoves : undefined;
  }

  /** Rides as the player's surfer (G7 Part B): a new body loads, it is dressed, and the board is built in its design. */
  setSurfer(choice: SurferSettings): void {
    this.surfer.dress(outfitFor(choice), { accent: new Color(SUIT_COLORS[choice.color]) });
    if (choice.body !== this.surferBody) {
      this.surferBody = choice.body;
      void this.surfer.load(choice.body);
    }
    const design = BOARD_DESIGNS.find((candidate) => candidate.id === choice.board);
    if (design && design.id !== this.boardDesign) {
      this.boardDesign = design.id;
      const next = createBoardMesh(this.boardShape, design);
      for (const old of [...this.board.children]) {
        old.traverse((object) => {
          if (!(object instanceof Mesh)) return;
          object.geometry.dispose();
          for (const material of ([] as Material[]).concat(object.material)) material.dispose();
        });
        this.board.remove(old);
      }
      this.board.add(...next.children);
    }
  }

  get ready(): boolean {
    return this.host !== undefined;
  }

  /**
   * Build the surf zone (warm start and spin-up take a few seconds) and show it
   * on `water`. Resolves false when a later start superseded this one.
   */
  async start(
    settings: PhysicalSettings, seed: number, water: WaterSurface, overrides: Partial<SurfZoneConfig> = {},
    createHost: SurfZoneHostFactory = localSurfZone, gpuTier?: () => Promise<boolean>,
  ): Promise<boolean> {
    const start = ++this.starts;
    const swell = swellFor(settings);
    // The GPU tier builds a richer sea; the page decides, so its far field matches the worker's tank.
    // A spot that needs stage 2 raises a stage 1 tier, and then asks for the GPU (as SurfConditions' raisedWater).
    const stage = solverStage(settings.spot, settings.stage);
    const compute = stage !== settings.stage ? 'auto' : settings.compute;
    const tier = stage === 2 && compute === 'auto' && gpuTier !== undefined && await gpuTier();
    const config = surfZoneConfigFor(settings, seed, tier, overrides);
    // Superseded while asking for the GPU: never build it, and never drop the newer start's spin-up.
    if (start !== this.starts) return false;
    // A swept spot's contact needs the barrel files in the surf zone (Part B, PR 4).
    const barrelCases = sweptBarrelOn(config) ? await barrelCaseBytes(config.spot, config.poolTubeCase) : undefined;
    const waveCases = config.wave === 'library' ? await waveCaseBytes() : undefined;
    if (start !== this.starts) return false;
    const extras = { ...(barrelCases ? { barrelCases } : {}), ...(waveCases ? { waveCases } : {}) };
    const host = createHost(config, Object.keys(extras).length ? extras : undefined);
    // A superseded spin-up is let go at once, so its worker stops competing with the next one.
    this.dropPending?.();
    const dropped = new Promise<'dropped'>((resolve) => {
      this.dropPending = () => resolve('dropped');
    });
    const outcome = await Promise.race([host.ready.then(() => 'ready' as const), dropped]).catch((error) => {
      if (start === this.starts) this.dropPending = undefined;
      host.dispose();
      throw error;
    });
    if (outcome === 'dropped' || start !== this.starts) {
      host.dispose();
      return false;
    }
    this.dropPending = undefined;
    this.stop();
    this.host = host;
    host.setSprayLook(this.sprayLook);
    host.setParticleLevel(this.particleLevel);
    host.setSprayEnabled(this.sprayShown);
    this.config = config;
    // `?canyonPocket=on`: the meshes on the crest are built to move with the steep pocket's water (`pocketGlsl.ts`).
    pocketLook.on = config.canyonPocket === 'on';
    // `?canyonFace=steep`: the same, with the steep face (`steepGlsl.ts`).
    steepLook.on = config.canyonFace === 'steep';
    setSteepTop(config.canyonFaceTop);
    // `?trunk=mass` with `?rider=new` (step 3.5h): standing, the drawn trunk is the physics' folded one and the rig
    // adds no fold of its own (`RIG_SWITCHES.trunk`). **Read off the config that is actually in force, not off the
    // address**, because an online room's `overrides` clear `rider` and `trunk` for the physics (`main.ts`): taken
    // from the URL, joining a room from `?rider=new&trunk=mass` would stand the drawn hinge down on riders whose
    // physics has no fold at all — which is the very drawn-against-physical disagreement this switch exists to
    // remove. Every rider in a zone runs the zone's own config, the local one and the remote ones alike, so one flag
    // off `config` is one flag per rider. Without the new surfer there is no hip rotor to read, so the drawing keeps
    // its own hinge.
    // **And it is set HERE, beside `this.config`, not where the config is computed.** `RIG_SWITCHES` is a
    // module-level global read every frame by every rig on the page, so writing it before the supersession guards
    // let a start that is abandoned while awaiting the GPU tier reach in and change the drawn trunk of the ride
    // already running — the reviewer's catch. A superseded start must leave the live ride's drawing alone, and the
    // config is only "actually in force" once the host it belongs to has been accepted.
    RIG_SWITCHES.trunk = config.trunk === 'mass' && config.rider === 'new' ? 'mass' : undefined;
    // `?flows=three` (step 3.6z): the head and body led into the plan's turn and the trunk folding with it, drawn only.
    // Read off the config in force, as `trunk` above: an online room's overrides clear `flows`, and then the rig's turning
    // body is the address's own `?turnBody` switches, exactly as without it.
    this.flowsThree = config.flows === 'three';
    // `?standRise=slow|gentle|path`: the landing's pose goes over the rider's own rise; read off the config in force too.
    this.riderState.rise = standRiseTime(config.standRise);
    this.riderState.riseGentle = standRiseGentle(config.standRise);
    Object.assign(RIG_SWITCHES, { turnTrunk: undefined, turnLead: undefined, cutbackHand: undefined }, turnBodySwitches(gameSearch(), DEV_TOOLS),
      this.flowsThree ? { turnLead: 'on' as const, turnTrunk: 'into' as const } : {});
    this.storm = swell.storm;
    this.practice = settings.source === 'practice';
    const { init } = host;
    // A swept spot draws its barrel as one lofted surface: its water is never carved, and its lip strips are off.
    this.swept = sweptBarrelOn(config);
    // A swept spot without the crash (the Canyon) keeps its own white: its lip sheets and foam balls as before.
    this.sweptCrash = sweptCrashOn(config);
    // A rock floor in its own albedo where the spot has one (the Canyon's ledge, the 2026-10-22 playtest): drawn only.
    const rockCover = rockCoverFor(config.spot, config.canyonBed, config.canyonMiddle, config.canyonLine, config.significantHeight);
    water.setSource(new PhysicalSurfaceSource(new SnapshotSurfZone(host, { sweptBarrel: this.swept }), init.grid.spacing, rockCover));
    if (!this.sweptBarrel) {
      // `?barrelView=phase|front`: the curl flat-coloured by its slices' phase or front (a dev view, the tube review).
      const view = SWEPT_BARREL_VIEWS.find((candidate) => candidate === devParam('barrelView'));
      this.sweptBarrel = new SweptBarrel(water, async (spot) => {
        const bytes = await barrelCaseBytes(spot, this.config?.poolTubeCase);
        if (!bytes) throw new Error('No barrel case files');
        // The page draws what the surf zone feels: the same cases, as the same shape (`?tubeShape=c`).
        return libraryFromBytes(bytes, this.config?.tubeShape, spot, this.config?.heldRule);
      }, view, cameraWaterOld() ? 'old' : 'fast');
      // `?lipFoam=old` and `?lipBack=old`: the curl's foam and the Rich lip's background as before pool-barrel-drawing.
      if (lipFoamOld()) this.sweptBarrel.mesh.lipFoam = 'old';
      if (lipBackOld()) this.sweptBarrel.mesh.lipBack = 'old';
      // `?barrelHeight=old`: the Rich drawing reads the water's heights as before pool-barrel-perf (the same bits, slower).
      if (barrelHeightOld()) this.sweptBarrel.heights = 'old';
      // `?barrelMesh=old`: the mesh turns its triangles to face out as before pool-barrel-perf (the same indices, slower).
      if (barrelMeshOld()) this.sweptBarrel.mesh.faces = 'old';
      this.scene.add(this.sweptBarrel.mesh.mesh);
    }
    // The surfable tube's (the advisor's step 3 ruling) drawn as the surf zone feels it, switches and all.
    const face = this.swept && this.config.tubeShape !== 'bounded-C' ? tubeFaceWith(tubeFaceOf(BARREL_SPOTS[config.spot]?.faceAnchor !== undefined, config), config) : undefined;
    this.fan.setPeelingPool(config.peelingPool === true);
    this.spray.setPoolImpact(config.peelingPool === true);
    this.spray.setClearLens(config.sprayMist !== undefined, config.sprayMist === 'loose');
    this.sweptBarrel.setSpot(this.swept ? config.spot : undefined, this.swept, face);
    this.libraryOn = config.wave === 'library' && waveCases !== undefined;
    if (this.libraryOn) {
      // The library draws the wave: the old tube draws nothing (and leaves the water's seam mask to the library's).
      this.sweptBarrel.draw(NO_FRONT, 0, 0);
      if (!this.libraryZone) {
        this.libraryZone = new LibraryZone(water);
        this.scene.add(this.libraryZone.mesh.mesh);
      }
    } else this.libraryZone?.draw(NO_FRONT, 0);
    if (!this.spillingCurl) {
      this.spillingCurl = { mesh: new SpillingCurlMesh(water.materialUniforms), water };
      this.spillingCurl.mesh.rockBed = () => water.rockBed;
      this.scene.add(this.spillingCurl.mesh.mesh);
    }
    this.spillingCurl.drawn = undefined;
    if (!this.rollerFront) {
      this.rollerFront = { mesh: new RollerFrontMesh(water.materialUniforms), water };
      this.scene.add(this.rollerFront.mesh.mesh);
    }
    this.rollerFront.drawn = undefined;
    // A sea without the foam engine has today's flat foam, whatever the sea before it had.
    water.setFoamLace(this.foamEngineOn && this.foamLive !== undefined);
    this.lipSheet.mesh.visible = this.shown;
    water.setChop(chopForWind(settings.windSpeed));
    // A wet, darker aggregate under the peeling pool leaves headroom for
    // bright whitewater even with the ride build's midday body gain.
    const optics = config.peelingPool === true
      ? { turbidity: 0.68, bedAlbedo: [0.17, 0.195, 0.155] as const }
      : SPOT_OPTICS[settings.spot];
    water.setOptics(optics);
    this.farField.setOptics(optics);
    this.lipSheet.setOptics(optics);
    this.lipSheet.setShade(config.lipShade === 'slab', config.peelingPool === true);
    // Round G1's look switches, as the sea's config says (a room's: absent, so off).
    applyLookSwitches(config);
    // Round G8's `?bedFade`, the same way (a room's: absent, so off).
    applyBedFadeConfig(config);
    // Round G9's `?rippleKeep`, the same way (a room's: absent, so off).
    applyRippleKeepConfig(config);
    // Round G12's `?mapEdge`, the same way (a room's: absent, so off).
    applyMapEdgeConfig(config);
    // Round G13b's `?farWater`, the same way (a room's: absent, so off).
    applyFarWaterConfig(config);
    // Round G13b's `?barEdge`, the same way (a room's: absent, so off).
    applyBarEdgeConfig(config);
    // Round G15's `?faceLight`, the same way (a room's: absent, so off).
    applyFaceLightConfig(config);
    // `?waterMood`, the same way (a room's: absent, so off).
    applyWaterMoodConfig(config);
    // `?riderLight`, the same way (a room's: absent, so off).
    applyRiderLightConfig(config);
    applySuitSurfaceConfig(config);
    // `?poolSea=light`: its numbers for the Peeling tube, the Canyon's anywhere else.
    applyPoolLight(poolLightOf(config));
    // `?moodHours`, the same way (a room's: absent, so off).
    applyMoodHoursConfig(config);
    // `?foamLight`, the same way (a room's: absent, so off).
    applyFoamSnowConfig(config);
    // `?boardGroove`, the same way (a room's: absent, so off).
    applyBoardGrooveConfig(config);
    // `?boardDrops`, the same way (a room's: absent, so off).
    applyBoardDropsConfig(config);
    // `?paddleWater`, the same way (a room's: absent, so off).
    if (this.paddle) this.paddle.asked = config.paddleWater === 'on';
    this.curtains.setOptics(optics);
    const spot = seaSpot(config);
    // The tank this swell needs (the wave-sizes spec): the far field and seabed start at its edge.
    const tank = tankLayout(config);
    const offshoreDepth = tank.edgeDepth;
    const windowMin = init.windowXMin;
    const windowMax = windowMin + (init.grid.nx - 1) * init.grid.spacing;
    const leftX = windowMin + init.dx / 2;
    const rightX = windowMax - init.dx / 2;
    // Beyond the window the world continues each edge column's seabed; offshore it deepens to FAR_DEPTH. Over the edge
    // band (open sides), the window's own bed mirrored across the edge gives way to the edge column's, as its water does.
    const offshoreBed = (z: number) => offshoreDepth + (FAR_DEPTH - offshoreDepth) * smoothstep(tank.offshore, tank.offshore - FAR_SLOPE_LENGTH, z);
    const band = config.spot === 'pool' ? 0 : EDGE_BAND.fade;
    const bedDepth = (x: number, z: number) => {
      if (z < tank.offshore) return offshoreBed(z);
      const edge = tankDepth(spot, offshoreDepth, x < windowMin ? leftX : x > windowMax ? rightX : x, z, tank);
      if ((x >= windowMin && x <= windowMax) || band === 0) return edge;
      const share = bandBedWeight(x, { xMin: windowMin, xMax: windowMax });
      const mirrored = tankDepth(spot, offshoreDepth, mirrorX(x, windowMin, windowMax), z, tank);
      return mirrored + (edge - mirrored) * share;
    };
    this.focus = { ...init.focus };
    this.poolWave = config.peelingPool === true ? PoolWave.forPool(this.focus, config.significantHeight, config.tubeRun) : undefined;
    // The last tube's foam goes with its wave: the page draws the scene for the sky's light before the next picture, and its programs are none for a Canyon.
    this.dropPoolFoam();
    this.poolDepth = bedDepth;
    // The far ocean's hole takes in the edge band past each side edge.
    const hole = { xMin: windowMin - band, xMax: windowMax + band, zMin: tank.offshore, zMax: tank.shore };
    // The Wave Pool: walls and a deck around the window, no open ocean beyond, and a painted concrete floor.
    this.atPool = config.spot === 'pool';
    // The Barrel's straight reef starts near the +x wall: its overview stands down the reef's line, inside the walls.
    // On the straight Canyon map too: its waves start 65 m from the map's edge and run away from it (`CANYON_TERRACE`).
    this.camera.overviewSide = this.atPool && poolFloorOf(config) === 'straight' ? (POOL_STRAIGHT.side > 0 ? -1 : 1)
      : config.spot === 'canyon' && config.canyonLine === 'reef' ? -1 : 1;
    if (this.atPool) {
      this.poolScenery.show({ xMin: windowMin, xMax: windowMax, zBack: tank.offshore, zFront: poolDeckZ(), deck: POOL.deck, floor: POOL.feedDepth + 0.5 }, config.peelingPool === true);
      this.seabed.setPalette('#dfe6e4', '#a9c3c6');
    } else {
      this.poolScenery.hide();
      this.seabed.setPalette(DRY_SAND_COLOR, '#2f5f66');
    }
    this.farField.mesh.visible = this.shown && !this.atPool;
    this.seabed.useSandTexture(config.spot === 'canyon', config.tide);
    // `?mapEdge=natural` (round G12): the sand runs along shore as far as the far ocean does (FAR_EXTENT), and inland as
    // far, levelling off NATURAL_LAND_TOP over the sea; off, it ends SEABED_REACH from the focus along shore (beyond it the
    // far ocean's dry water, tucked under where the sand would be, is drawn as the beach: glossy and darker than the sand)
    // and LAND_REACH inland (beyond it the sky's photograph shows).
    // Past SEABED_REACH it is land and beach alone: under the far ocean's sea the bed would show through the far ocean's
    // fade into the sky, so the grid leaves it out seaward of NATURAL_SAND_SEAWARD.
    const natural = mapEdgeNatural() && !this.atPool;
    const seabedReach = natural ? FAR_EXTENT : SEABED_REACH;
    const seabedZMin = Math.min(-900, tank.offshore - 300);
    const sea = (xMin: number, xMax: number) => ({ xMin, xMax, zMin: seabedZMin - 1, zMax: NATURAL_SAND_SEAWARD });
    this.seabed.setDepthOnGrid(
      natural ? (x, z) => Math.max(bedDepth(x, z), -NATURAL_LAND_TOP) : bedDepth,
      gradedAxis(this.focus.x - seabedReach, this.focus.x + seabedReach, windowMin - band, windowMax + band, 2, 30),
      gradedAxis(seabedZMin, tank.shore + (natural ? FAR_EXTENT : LAND_REACH), tank.offshore, tank.shore, 2, 30),
      rockCover,
      natural ? [sea(-Infinity, this.focus.x - SEABED_REACH), sea(this.focus.x + SEABED_REACH, Infinity)] : undefined,
    );
    const profile = new FarFieldProfile(surfZoneSea(config), {
      referenceZ: tank.offshore,
      shoreZ: tank.shore,
      offshoreZ: Math.min(-FAR_EXTENT, tank.offshore - 300),
      shoreSamples: 181,
      offshoreSamples: 391,
      offshoreDepth: (z) => offshoreBed(z) + settings.tide,
      leftDepth: (z) => tankDepth(spot, offshoreDepth, leftX, z, tank) + settings.tide,
      rightDepth: (z) => tankDepth(spot, offshoreDepth, rightX, z, tank) + settings.tide,
    });
    const told = wholeSeaOn(config) ? surfZoneWholeSea(config) : undefined, whole = told && new FarWholeRows(told.whole, profile, { inner: tank.zoneInner, offshore: tank.offshore, place: told.place.z });
    this.farField.setProfile(profile, hole, this.focus, { extent: FAR_EXTENT, ...(whole ? { whole } : {}) });
    this.farField.setChop(chopForWind(settings.windSpeed));
    // The edge band (the owner, 2026-10-09): past the open sides the tank's own waves, mirrored, handed over to the far
    // ocean, whose rim holds on the drawn tank offshore. None at the Wave Pool, walled in.
    this.edgeBand ??= new EdgeBand(water, this.farField);
    this.farField.attachRim(this.edgeBand.rimUniforms);
    this.edgeBand.setSpot(this.atPool ? undefined : { zone: tank.zoneInner - tank.offshore });
    // A replacement sea can start at the same clock reading as the
    // previous one. Its first pose has no velocity or steering history.
    this.followedAt.seaTime = Number.NaN;
    this.steadyFollow?.reset();
    this.placedView = undefined;
    this.steerHeld = 0;
    if (this.poolWave) {
      // A machine restart can reuse the previous clock and pose.
      this.steerSent = this.crouchSent = this.compressSent = 0;
      this.paddling = this.asking = this.diving = false;
      this.riderMotion.reset();
      this.holds.reset();
      this.surfer.skinned?.resetMotion();
    }
    this.chosenView = this.defaultView;
    this.camera.setView(this.homeView);
    return true;
  }

  /** Supersede any start still spinning up, so it never takes over. */
  cancel(): void {
    this.starts += 1;
    this.dropPending?.();
    this.dropPending = undefined;
  }

  /** Let the running surf zone go (its worker, if any, ends). */
  stop(): void {
    this.host?.dispose();
    this.host = undefined;
    this.poolWave = undefined;
    this.swept = false;
    this.sweptCrash = false;
    this.sweptBarrel?.setSpot(undefined);
    this.pressureMap?.hide();
    this.board.visible = false;
    this.surfer.group.visible = false;
    this.leash.object.visible = false;
  }

  /** Request `steps` fixed physics steps (`SURF_ZONE_STEP` each). */
  /** The following view last chosen (or the overview), which profile and underwater toggles return to. */
  get homeView(): SpectatorView {
    return this.host && this.host.snapshot.rider[RIDER_SNAPSHOT.present] > 0 ? this.chosenView : this.idleView;
  }

  /** A lesson's view (spec L2): this ride view now, and for the rest of the session. */
  setRideView(view: RideView): void {
    this.chosenView = view;
    this.camera.setView(view);
  }

  /** Cycle the camera: in front, behind, to the side of the rider, then the overview of the break. */
  nextView(): SpectatorView {
    const order: (RideView | 'overview')[] = [...RIDE_VIEWS, 'overview'];
    const current = order.indexOf(this.camera.view as RideView | 'overview');
    const next = order[(current + 1) % order.length];
    this.chosenView = next;
    this.camera.setView(next);
    return next;
  }

  /**
   * The arrow keys steer toward the screen's left or right in any view: facing
   * the rider from the beach, the screen's right is the board's left. Returns the
   * board's steer (+1 its left). The mapping is read when a key is pressed (or
   * the other one), and held while it is: read every frame, a hard turn took the
   * board past side-on to the camera, the mapping flipped, and the held key
   * turned it back. With the board end-on to the camera, the last clear mapping
   * holds.
   */
  screenSteer(steer: number): number {
    const way = Math.sign(steer);
    if (way === 0) {
      this.steerHeld = 0;
      return 0;
    }
    if (way !== this.steerHeld) {
      this.steerHeld = way;
      this.cameraRight.setFromMatrixColumn(this.camera.camera.matrixWorld, 0).setY(0);
      this.boardLeft.set(1, 0, 0).applyQuaternion(this.board.quaternion).setY(0);
      if (this.cameraRight.lengthSq() > 1e-6 && this.boardLeft.lengthSq() > 1e-6) {
        const alignment = this.cameraRight.normalize().dot(this.boardLeft.normalize());
        if (Math.abs(alignment) > 0.25) this.steerSign = alignment > 0 ? 1 : -1;
      }
    }
    return steer * this.steerSign;
  }

  /** Put board and rider back in the lineup on the next advance (online, at `spawnAt` from then on); the waves carry on. */
  retry(spawnAt?: { x: number; z: number }): void {
    this.retryPending = true;
    this.spawnAt = spawnAt;
  }

  /** The other players' boards' sheets for the next batch (`setRemoteSheets`). */
  private boardSheets?: Float32Array;

  /**
   * Put the rider here on the next advance (a lesson's start, spec L2); the waves carry on from wherever they are. With `view` the picture is cut to the
   * rider in that view ('kept': the one it has, unswung), and without one in the view as it is (`cutToNewPlace`).
   */
  place(placement: RiderPlacement, view?: RideView | 'kept'): void {
    this.placePending = placement;
    this.placedView = view;
  }

  /** The view a placement asked for, until the rider is there. */
  private placedView?: RideView | 'kept';

  /**
   * The rider was put somewhere else at once: R, a placement, the rescue of one held down too long. The camera stands at them from the first picture that
   * shows them there. The way there is no speed for it to lead by: taken for one it is thousands of metres a second, and wherever the sea runs slower
   * than the pictures it threw the front view tens of metres past them for a second. Nor would a camera on its way arrive behind a lesson's card, where
   * the sea stands.
   */
  private cutToNewPlace(moves: number): void {
    if (moves === this.followedAt.moves) return;
    const view = this.placedView;
    this.placedView = undefined;
    this.followedAt.moves = moves;
    this.followedAt.seaTime = Number.NaN;
    this.steadyFollow?.reset();
    this.paddle?.sleep();
    if (view === undefined) this.camera.cut();
    else if (view === 'kept') this.camera.setView(this.camera.view);
    else this.setRideView(view);
  }

  /** Request `steps` fixed physics steps, with the player's input and (online) other boards' pushes on the water. */
  advance(steps: number, input?: Omit<RideRequest, 'retry'>, reactions?: ArrayLike<number>): void {
    const retry = this.retryPending;
    const spawnAt = retry ? this.spawnAt : undefined;
    const place = this.placePending;
    if (input || retry || place) {
      this.retryPending = false;
      this.spawnAt = undefined;
      this.placePending = undefined;
    }
    if (input) this.paddling = input.paddle;
    // The stick as the ride gets it, for the drawing only (`RiderVisualState.steer`).
    if (input) {
      this.steerSent = input.steer;
      this.crouchSent = input.crouch ?? 0;
      this.compressSent = input.compress ?? 0;
    }
    this.asking = Boolean(input && (input.popUp || input.reel));
    this.diving = (input?.duckDive ?? 0) > 0.3;
    const request = input || retry || place
      ? {
        paddle: false, popUp: false, steer: 0, ...input, retry,
        ...(spawnAt ? { spawnAt } : {}), ...(place ? { place } : {}), ...(this.stance ? { stance: this.stance } : {}), ...(this.slowBoard !== undefined ? { slowBoard: this.slowBoard } : {}), ...(this.quickHands !== undefined ? { quickHands: this.quickHands } : {}),
        ...(RIG_SWITCHES.bodyMoves === 'clips' ? { seesWhite: true } : {}),
        ...(this.boardSheets && this.host?.config.boardSpray === 'old' ? { boardSheets: this.boardSheets } : {}),
      } : undefined;
    this.boardSheets = undefined;
    this.host?.advance(steps, request, reactions);
  }

  /** Online (board-spray): the other players' boards' sheets, from their poses on this water, for the next batch of steps. */
  setRemoteSheets(packed: Float32Array | undefined): void {
    this.boardSheets = packed;
    // Drawn as curtains too, where the config draws them (spray-sheet).
    this.otherCurtains = this.host?.config.spraySheet === 'off' || this.host?.config.boardSpray === 'off' ? undefined : packed;
    this.otherFans = this.host?.config.boardSpray === undefined ? packed : undefined;
  }

  /** Other players' sheets for their fans (spray-rework), as last drawn. */
  private otherFans?: ArrayLike<number>;

  update(dt: number): void {
    const { host } = this;
    if (!host) return;
    const { status } = host.snapshot;
    const refreshVisuals = host !== this.visualHost || status !== this.visualStatus || this.visualsDirty
      || this.visualSprayLook !== this.spray.look || this.visualLipLook !== this.lipSheet.look;
    if (host !== this.trackedHost) {
      this.track = new SnapshotTrack(host.config.boardStep === 'water');
      this.trackedHost = host;
    }
    // The peeling face and the moving lip both use the latest snapshot. Even
    // one step of lag can draw the board and rider inside the steep face.
    let time = status.seaTime;
    let { board: pose, rider } = host.snapshot;
    let moves = status.ride?.resets ?? 0;
    if (!this.poolWave) {
      this.track.push(time, rider, pose, moves);
      time = this.track.sample(dt, this.drawnRider, this.drawnBoard) ?? time;
      moves = this.track.moves;
      pose = this.drawnBoard;
      rider = this.drawnRider;
    }
    const riding = rider[RIDER_SNAPSHOT.present] > 0;
    // Follow the rider's body once it is in the water, the board while it rides.
    const fallen = riding && rider[RIDER_SNAPSHOT.phase] === RIDER_PHASES.indexOf('fallen');
    this.follow.position.x = fallen ? rider[RIDER_SNAPSHOT.points] : pose[0];
    this.follow.position.y = fallen ? rider[RIDER_SNAPSHOT.points + 1] : pose[1];
    this.follow.position.z = fallen ? rider[RIDER_SNAPSHOT.points + 2] : pose[2];
    this.follow.heading = riding ? rider[RIDER_SNAPSHOT.heading] : 0;
    this.cutToNewPlace(moves);
    this.followMotion(host, time, fallen);
    this.camera.update(this.poolWave?.tube ? this.tubeScene : host, this.focus, dt, pose[7] > 0 ? this.follow : undefined);
    if (refreshVisuals) {
      this.farField.update(status.seaTime);
      // Swept barrels draw the jet; foam and spray draw the splash water. Extra splash ribbons form detached white bands.
      const thrown = host.snapshot.thrownPoints;
      if (thrown && host.snapshot.thrownTriangles) {
        // Both solo pool variants draw the same triangles the rider meets.
        this.lipSheet.showTriangles(thrown, host.snapshot.thrownPointCount ?? 0, THROWN_SHEET_STRIDE, host.snapshot.thrownTriangles, host.snapshot.thrownTriangleCount ?? 0, status.seaTime, this.poolWave);
        // Its cost, for the record (one entry kept, the latest): the page's build and the worker's thrown lip a step, ms.
        performance.clearMeasures('breakline:thrown-lip');
        performance.measure('breakline:thrown-lip', { start: 0, duration: 0, detail: {
          pageBuildMs: this.lipSheet.thrownBuildMs, workerMs: status.thrownLipMs, triangles: host.snapshot.thrownTriangleCount, points: host.snapshot.thrownPointCount,
        } });
      } else this.lipSheet.update(host.snapshot.lip, this.swept && this.sweptCrash ? 0 : host.snapshot.lipCount, host.init.dx);
      // `?tubeShade=on` (round G1): the thrown sheet's tips for the shade under it; drawn only.
      if (lookSwitchState.tubeShade && thrown && (host.snapshot.thrownPointCount ?? 0) > 0) {
        updateTubeShade(thrown, host.snapshot.thrownPointCount ?? 0, THROWN_SHEET_STRIDE, this.focus, loftMeanRay(this.sweptBarrel?.lastLoft) ?? { x: 0, z: 1 });
      } else clearTubeShade();
      this.bubbles.update({ positions: host.snapshot.bubbles, count: host.snapshot.bubbleCount });
      // Surface foam and spray show the swept whitewater; opaque foam balls obscure its opening.
      // The Peeling tube's live foam throws its landing itself: of the sea's round drops only those away from it are drawn.
      const spray = this.poolFoam?.foam && this.poolWave ? awayFromLanding(this.poolWave, host.snapshot.spray, host.snapshot.sprayCount, SPRAY_STRIDE, status.seaTime)
        : { particles: host.snapshot.spray, count: host.snapshot.sprayCount };
      this.spray.update(spray, !(this.swept && this.sweptCrash));
      // Mirrored past the open sides with the edge band's water (none at the Wave Pool).
      this.edgeWhitewater.update(this.edgeBand?.layout);
      this.visualHost = host;
      this.visualStatus = status;
      this.visualSprayLook = this.spray.look;
      this.visualLipLook = this.lipSheet.look;
      this.visualsDirty = false;
    }
    this.board.visible = this.shown && pose[7] > 0;
    this.board.position.set(pose[0], pose[1], pose[2]);
    this.board.quaternion.set(pose[3], pose[4], pose[5], pose[6]);
    if (this.poolWave) {
      const speed = this.board.visible && status.ride?.phase === 'standing' ? status.ride.speed : 0;
      poolWakeFor(this.poolWave).update(this.poolWave, time, this.board, this.boardShape, speed);
    }
    // The spray's curtains, carried with the drawn board (the snapshot's sheets are where it was at the snapshot).
    const snapshotBoard = host.snapshot.board;
    this.curtainOffset.set(pose[0] - snapshotBoard[0], pose[1] - snapshotBoard[1], pose[2] - snapshotBoard[2]);
    if (!(snapshotBoard[7] > 0)) this.curtainOffset.set(0, 0, 0);
    const cut = host.snapshot.groove;
    setGrooveFoam(this.splashOn);
    if (cut && this.splashOn && host.snapshot.splash) this.groove.fed.push(host.snapshot.splash, host.snapshot.splashCount ?? 0);
    if (cut && this.shown && pose[7] > 0) this.groove.update(cut, host.snapshot.grooveCount ?? 0, time, time - status.seaTime, this.curtainOffset, pose,
      host.snapshot.steep && { lanes: host.snapshot.steep, seaAt: (x, z) => sampleSurfaceHeight(host.snapshot.surface, host.init.grid, x, z) });
    else this.groove.clear();
    this.curtains.setStyle(host.config.boardSpray === 'old' ? 'glass' : 'smeared');
    // The thin glass rail sheet assumes horizontal water at the board and
    // cuts through a climbing deck. Here the fan carries the board's spray.
    // `?boardDrops=on`: nor does a board that has lost its surfer throw one, leave a white line or make mist (its drops fly on).
    const phase = host.snapshot.rider[RIDER_SNAPSHOT.phase];
    this.fan.ridden = phase !== RIDER_PHASES.indexOf('fallen');
    this.fan.lying = phase === RIDER_PHASES.indexOf('prone');
    // The splash is of a surfer on their feet: lying down the board's water stays today's (`splashBirths`).
    this.fan.bare = this.splashOn && !this.fan.lying;
    this.drawnAt = time;
    const noSheet = this.poolWave || this.fan.bare || (boardDrops.on && !this.fan.ridden);
    this.curtains.update(status.seaTime, host.snapshot.sheets, noSheet ? 0 : host.snapshot.sheetCount, this.curtainOffset, this.otherCurtains);
    this.curtains.mesh.visible = this.shown && this.sprayShown;
    if (host.config.snapSplash === 'on' && this.splashOn && host.snapshot.splash) {
      const water = this.rollerFront?.water;
      if (!this.snapSheet) this.scene?.add((this.snapSheet = new SnapSheetMesh(water?.materialUniforms, water?.mesh.material)).group);
      this.snapSheet!.sheet.share = this.splashSaid === 'less' ? SPLASH.less.share : 1;
      this.snapSheet!.update(status.seaTime, host.snapshot.splash, host.snapshot.splashCount ?? 0, this.curtainOffset, this.surfaceAt);
      this.snapSheet!.group.visible = this.shown && this.sprayShown;
    } else if (this.snapSheet) this.snapSheet.group.visible = false;
    this.updateFan();
    this.fan.group.visible = host.config.boardSpray === undefined && this.shown && this.sprayShown;
    this.surfer.group.visible = this.shown && riding;
    this.leash.object.visible = this.shown && riding && pose[7] > 0;
    if (riding) {
      readRiderSnapshot(rider, pose, this.riderState);
      // `?duckDrawn=old`: the two-body duck-dive drawn as before duck-drawn.
      if (this.duckDrawnOld) this.riderState.swim.ducking = false;
      // Beyond the snapshot (the animation-realism plan's phase 4): why the rider fell, as the ride's status names it (the
      // drawn fall's shape), and the player's stance (the leash's hand).
      this.riderState.separation = status.ride?.separation;
      this.riderState.stance = this.stance ?? 'regular';
      // `?flows=three` (step 3.6z): the rig's lead reads the plan's look from the snapshot in place of the raw stick.
      this.riderState.look = this.flowsThree ? status.ride?.look ?? 0 : 0;
      this.riderState.steer = this.flowsThree ? this.riderState.look : this.steerSent;
      // `?bodyMoves=clips`: what the player holds, and which hands really are at the water (the resting ones are not).
      Object.assign(this.riderState.held, { stick: this.steerSent, crouch: this.crouchSent, compress: this.compressSent });
      this.riderState.touch[0] = status.ride?.touch?.[0] ?? 0;
      this.riderState.touch[1] = status.ride?.touch?.[1] ?? 0;
      this.riderState.pumpSwing = status.ride?.pumpSwing ?? 0;
      this.riderState.phaseBegan = RIG_SWITCHES.bodyMoves === 'clips' && status.ride?.phase === this.riderState.phase ? status.ride.phaseBegan ?? Number.NaN : Number.NaN;
      this.riderState.ownRise = RIG_SWITCHES.bodyMoves === 'clips' ? status.ride?.ownRise : undefined;
      Object.assign(this.riderState.stroke, status.ride?.stroke ?? NO_STROKE);
      Object.assign(this.riderState.white, status.ride?.white ?? NO_WHITE);
      this.riderState.swim.holding = this.holds.update({
        fallen: this.riderState.phase === 'fallen', asked: this.asking, diving: this.diving, status: status.ride,
        chest: this.riderState.points[POINT.torso], board: this.riderState.boardPosition, turn: this.riderState.boardQuaternion,
      });
      this.riderState.water = RIG_SWITCHES.deepBody === 'on' ? this.surfaceAt : undefined;
      this.riderMotion.update(this.riderState, time);
      this.riderState.stroking = this.paddling && this.riderState.phase === 'prone' ? 1 : 0;
      this.riderState.clock = time;
      this.surfer.update(this.riderState, this.camera.camera.position);
      if (host.config.pressure) (this.pressureMap ??= new PressureMap()).update(this.surfer.skinned, status.ride?.press, this.riderState, time);
      const { leash } = this.riderState;
      // The leash is on the back foot: the right regular, the left goofy (the stances spec's setting); reeling, it runs
      // from the hand on the cord (the drawn rider's hand over hand), or the back foot's side's hand.
      const goofy = this.stance === 'goofy';
      this.leash.update(this.riderState.points[goofy ? POINT.leftFoot : POINT.rightFoot], leash.plug, {
        snapped: leash.snapped, hand: leash.reeling ? (leash.gripped ? leash.grip : this.riderState.points[goofy ? POINT.leftHand : POINT.rightHand]) : undefined,
      });
    } else {
      this.riderMotion.reset();
      this.holds.reset();
      this.pressureMap?.hide();
    }
    // Nothing but the ridden water is drawn under the surfer (`tubeLumps.ts`).
    if (this.poolWave?.tube) {
      const { points } = this.riderState, head = points[POINT.head], left = points[POINT.leftFoot], right = points[POINT.rightFoot];
      if (this.surfer.group.visible && this.shown) this.poolWave.rider(0.5 * head.x + 0.25 * (left.x + right.x), 0.5 * head.z + 0.25 * (left.z + right.z));
      else this.poolWave.rider();
    }
    this.paddle?.update(time, this.shown && riding && pose[7] > 0 ? this.riderState : undefined, this.surfer.skinned?.group, host, this.groove, this.fan, this.poolWave && this.surfaceAt);
  }

  /**
   * The edge band past the tank's open sides (the owner, 2026-10-09), and the far ocean's rim held on the drawn tank:
   * call once the water has uploaded this frame's heights. Hidden with the far ocean.
   */
  drawEdgeBand(): void {
    const band = this.edgeBand;
    if (!band) return;
    const shown = Boolean(this.host) && this.shown && this.farField.mesh.visible && this.farField.time === this.farField.time;
    band.update(shown);
    this.edgeWhitewater.group.visible = band.mesh.visible;
  }

  /**
   * The swept barrel (the Padang Padang spec, Part B, PR 3), lofted over the water as drawn: the page calls this once
   * the water has uploaded this frame's heights. Hidden, or at a spot without it, it draws nothing and masks nothing.
   */
  drawBarrel(): void {
    const { host, sweptBarrel } = this;
    if (!sweptBarrel) return;
    if (this.libraryOn && this.libraryZone && host) {
      this.libraryZone.draw(host.snapshot.zone, this.shown ? host.snapshot.zoneCount : 0);
      return;
    }
    if (!host || !this.swept || !this.shown) {
      sweptBarrel.draw(NO_FRONT, 0, 0, host?.snapshot.status);
      return;
    }
    sweptBarrel.draw(host.snapshot.front, host.snapshot.frontCount, this.config?.tide ?? 0, host.snapshot.status);
  }

  /**
   * The spilling lip's curls (the Canyon spilling lip) over the heights the water just uploaded: the page calls this once
   * the water has uploaded this frame's heights. Rebuilt only for a new snapshot, look or surface; none hidden.
   */
  drawCurl(): void {
    const curl = this.spillingCurl;
    if (!curl) return;
    const { host } = this;
    if (!host || !this.shown || host.snapshot.curlCount === 0) {
      curl.mesh.update(host?.snapshot.curl ?? new Float32Array(0), 0, () => 0);
      curl.drawn = undefined;
      return;
    }
    const { water, mesh } = curl;
    const look = water.drawnLook;
    const { status } = host.snapshot;
    const drawn = curl.drawn;
    if (drawn && drawn.status === status && drawn.surface === water.surfaceRevision && drawn.look === look) return;
    mesh.setLook(look);
    const { grid, surfaceData } = water;
    const { curl: slices, curlCount, steep } = host.snapshot;
    const sea = (x: number, z: number) => sampleSurfaceHeight(surfaceData, grid, x, z);
    // On the steep face the lip lands on the wall as it is drawn.
    const lip = steep ? this.steepLip ??= new SteepLip() : undefined;
    const pieces = this.foamLive !== undefined && look === 'rich';
    mesh.update(lip ? lip.over(slices, curlCount, steep!, sea, pieces) : slices, curlCount, lip ? lip.heightAt : sea, pieces && this.config?.lipThrow === 'steep');
    curl.drawn = { status, surface: water.surfaceRevision, look };
  }

  /**
   * The roller front (the Canyon roller front) over the heights the water just uploaded: the page calls this once the
   * water has uploaded this frame's heights. Its patches are laid out only for a new snapshot; the heights are read on
   * the GPU each frame. Rich only; none hidden, or with `?rollerFront=off` (`window.waterRollerFront(false)`).
   */
  drawRollerFront(view?: PerspectiveCamera): void {
    const front = this.rollerFront;
    if (!front) return;
    const { host } = this;
    const { water, mesh } = front;
    const look = host?.snapshot.rollerLook;
    if (!host || !look || look.length === 0 || !this.shown || water.drawnLook !== 'rich') {
      mesh.hide();
      front.drawn = undefined;
      return;
    }
    const { status } = host.snapshot;
    // Beside the live foam only what stands far from the camera is drawn: near, its pieces are the white.
    const beside = this.foamEngineOn, live = beside && this.foamLive !== undefined;
    mesh.setFar(beside, live);
    // The table itself is the water's roller texture, uploaded with its heights; the front uploads only its look.
    // The A/B switch only hides it, so turning it back on uploads nothing.
    if (rollerFrontMode.on && front.drawn?.status !== status) {
      mesh.update(host.snapshot.roller, look, water.materialUniforms.waterRollerColumns.value as number);
      front.drawn = { status };
    }
    mesh.mesh.visible = rollerFrontMode.on && mesh.hasBand && (!live || !view || mesh.reaches(view.position));
  }

  /**
   * The foam engine over the heights the water just uploaded; `?foamEngine=on`: its live pieces,
   * moved up to the sea's moment on `renderer`; hidden without its sections, as on a sea started with the row "New foam" off.
   */
  drawFoamEngine(view: PerspectiveCamera, renderer: WebGLRenderer): void {
    this.drawPoolFoam(view, renderer);
    if (!this.foamEngineOn) {
      this.foamLive?.update(renderer, undefined, view);
      return;
    }
    const snapshot = this.shown ? this.host?.snapshot : undefined;
    if (snapshot?.foamSections && this.rollerFront) this.loadFoamLive(this.rollerFront.water, snapshot.foamSections);
    if (this.foamLive) this.placeInFoam(this.foamLive);
    this.foamLive?.motion.wind.set(0, this.host?.config.windSpeed ?? 0);
    if (this.foamLive) this.foamLive.boardOn = this.splashOn;
    if (this.foamLive && this.splashOn) {
      if (!this.foamLive.board && this.surfer.group.visible) this.scene.add(this.foamLive.takeBoard(this.host?.config.snapSplash === 'foam', this.surfer.group, this.host?.config.snapSplash !== undefined, this.host?.config.splashVeil === 'torn').mesh);
      if (this.foamLive.board) this.foamLive.board.places.amount = this.splashSaid === 'less' ? SPLASH.less : SPLASH_FULL;
      this.foamLive.drawnAt = this.drawnAt;
    }
    if (this.foamLive) this.snapSheet?.prepare(renderer, this.foamLive.pieces.asset);
    this.foamLive?.update(renderer, this.rollerFront?.water.drawnLook === 'rich' ? snapshot : undefined, view);
  }

  /** The sea's time the drawn board stands at, s. */
  private drawnAt = Number.NaN;

  /** The player's row "Splash": off is today's spray. */
  splashAmount: 'off' | 'less' | 'full' = 'full';
  private readonly splashAsked = splashAmountSwitch();
  private get splashSaid(): 'off' | 'less' | 'full' { return this.splashAsked ?? this.splashAmount; }

  /** `?boardSplash=engine`, the row says some, and the engine is there to throw the board's water: today's splash is left out then, and only then. */
  private get splashOn(): boolean {
    return this.splashSaid !== 'off' && this.config?.boardSplash === 'engine' && this.foamEngineOn && this.foamLive !== undefined && this.rollerFront?.water.drawnLook === 'rich';
  }

  /** The surfer and the board stand in the foam, where they are shown. */
  private placeInFoam(foam: FoamLive): void {
    if (this.surfer.group.visible && this.shown) {
      const { points, boardPosition, boardQuaternion } = this.riderState;
      const [tail, nose] = [-0.75, 0.75].map((z) => new Vector3(0, 0, z).applyQuaternion(boardQuaternion).add(boardPosition));
      foam.setBody(points[POINT.leftFoot].clone().lerp(points[POINT.rightFoot], 0.5), points[POINT.head], tail, nose);
    } else foam.setBody();
  }

  /** The Peeling tube's live foam over the page's own copy of its wave (`?poolSea=foam|new`), once it is there; none on any other sea. */
  private takePoolFoam(): FoamLive | undefined {
    const wave = poolFoamOf(this.config) ? this.poolWave : undefined;
    const water = this.rollerFront?.water;
    if (this.poolFoam && this.poolFoam.wave !== wave) this.dropPoolFoam();
    if (!wave || !water) return undefined;
    if (!this.poolFoam) this.loadPoolFoam(wave, water);
    return this.poolFoam?.foam?.live;
  }

  private dropPoolFoam(): void {
    this.poolFoam?.foam?.dispose();
    this.poolFoam = undefined;
  }

  private drawPoolFoam(view: PerspectiveCamera, renderer: WebGLRenderer): void {
    const live = this.takePoolFoam(), water = this.rollerFront?.water;
    if (!live || !water) return;
    this.placeInFoam(live);
    live.motion.wind.set(0, this.host?.config.windSpeed ?? 0);
    live.update(renderer, this.shown && water.drawnLook === 'rich' ? this.host?.snapshot : undefined, view);
  }

  /** Until the pieces' pictures are in, and if they can't be fetched, the pool has today's foam. */
  private loadPoolFoam(wave: PoolWave, water: WaterSurface): void {
    const mine: NonNullable<typeof this.poolFoam> = this.poolFoam = { wave, load: 'loading' };
    const depth = this.poolDepth;
    const fetched = Promise.all([import('../scene/foamLive/PoolTubeFoam'), import('../scene/foamLive/piecesAsset')]).then(async ([{ PoolTubeFoam }, { loadPieces }]) => {
      const asset = await (this.poolPieces ??= loadPieces());
      // Another sea has begun meanwhile.
      if (this.poolFoam !== mine) return;
      mine.foam = new PoolTubeFoam(asset, water, this.lipSheet, this.scene, wave, depth);
      water.foamTone = this.toneFoam;
      mine.load = 'ready';
    }).catch((error: unknown) => {
      mine.load = 'failed';
      this.poolPieces = undefined;
      console.warn('The pool\'s live foam: no pieces, today\'s foam stays.', error);
    });
    this.foamFetched = Promise.all([this.foamFetched, fetched]).then(() => undefined);
  }

  /** Whether the sea in force carries the foam engine: its config says, not the address, since the row "New foam" decides at each sea's start. */
  private get foamEngineOn(): boolean {
    return this.config?.foamEngine === 'on';
  }

  /** Fetch the pieces' pictures once; until they are in, and if they can't be fetched, today's foam is drawn. */
  private loadFoamLive(water: WaterSurface, sections: Float32Array): void {
    if (this.foamLoad !== 'none') return;
    this.foamLoad = 'loading';
    const slope = foamSlopeSwitch();
    // Read now: the sea's worker takes this snapshot back while the pictures load, and its list is empty then.
    const { length } = sections;
    this.foamFetched = Promise.all([import('../scene/foamLive/FoamLive'), import('../scene/foamLive/piecesAsset'), import('../scene/foamLive/foamUnder'), import('../scene/foamLive/foamSteep')]).then(async ([{ FoamLive, foamCapacity, setFoamSlope }, { loadPieces }, { FoamUnder }, { SteepWall }]) => {
      if (slope !== undefined) setFoamSlope(slope);
      // One long step a picture counts its pieces at once: there is no second step to share the count with.
      const live = new FoamLive(await loadPieces(), water, foamCapacity({ length }), this.config?.dx ?? 1, foamPileSwitch() && !foamPaceSwitch(), undefined, foamOrderSwitches());
      this.scene.add(live.pieces.mesh);
      // The water is white under them. It takes its foam before they take their steps, so the fronts are carried on to its moment.
      const under = new FoamUnder(), lies = new FoamUnder('lies'), wall = new SteepWall();
      let of = this.host;
      water.setFoamLace(this.foamEngineOn);
      this.canyonTone = (surface, air, grid) => {
        const sea = this.foamEngineOn && this.shown && water.drawnLook === 'rich' ? this.host?.snapshot : undefined;
        const lag = sea ? sea.status.seaTime - live.time : Number.NaN;
        if (of !== this.host) lies.forget();
        of = this.host;
        const law = this.config?.foamWake === 'lies' ? lies : under;
        law.glow = this.config?.foamGlow;
        if (lag >= 0 && lag < 0.5) law.write(surface, air, grid, live.births.front, live.births.fronts, live.births.carried, lag, sea?.steep ? wall.read(sea.steep) : undefined, sea?.status.seaTime);
      };
      water.foamTone = this.toneFoam;
      this.foamLive = live;
      this.foamLoad = 'ready';
    }).catch((error: unknown) => {
      this.foamLoad = 'failed';
      console.warn('Foam engine: no pieces, today\'s foam stays.', error);
    });
  }

  /** The foam engine's live pieces, once their pictures are in, and how the fetch went (the capture tools). */
  get liveFoam(): FoamLive | undefined { return this.poolFoam ? this.poolFoam.foam?.live : this.foamLive; }
  get liveFoamLoad(): string { return this.poolFoam?.load ?? this.foamLoad; }

  /** What this sea hides until there is some: foam, lips, the white at its edges, and the sheets a ridden board throws. */
  get shownLater(): Object3D[] {
    const { host, foamLive, rollerFront, spillingCurl, edgeBand } = this;
    if (!host || !this.shown) return [];
    const { snapshot: { rollerLook, curl }, config } = host;
    return [
      foamLive && this.foamEngineOn && foamLive.pieces.mesh,
      this.poolFoam?.foam?.live.pieces.mesh,
      this.splashOn && foamLive?.board?.pieces.mesh,
      rollerFrontMode.on && rollerLook?.length && rollerFront?.mesh.mesh,
      curl?.length && spillingCurl?.mesh.mesh,
      this.libraryOn ? this.libraryZone?.mesh.mesh : this.swept && this.sweptBarrel?.mesh.mesh,
      edgeBand?.mesh.visible && this.edgeWhitewater.group,
      this.surfer.group.visible && this.sprayShown && this.curtains.mesh,
      this.surfer.group.visible && this.sprayShown && config.boardSpray === undefined && this.fan.group,
    ].filter((thing) => thing instanceof Object3D);
  }

  /** Fetches the live foam's pictures now, for a sea that has it, and not with its first picture. */
  fetchFoam(): void {
    if (this.shown) this.takePoolFoam();
    const sections = this.shown && this.foamEngineOn ? this.host?.snapshot.foamSections : undefined;
    if (sections && this.rollerFront) this.loadFoamLive(this.rollerFront.water, sections);
  }
  /** Settled once they are in, or could not be fetched; at once when nobody asked for them. */
  foamFetched: Promise<void> = Promise.resolve();

  /** The roller front's mesh, once a sea has started (the water sheet's checks). */
  get rollerFrontMesh(): RollerFrontMesh | undefined {
    return this.rollerFront?.mesh;
  }

  /** The spilling lip's mesh, once a sea has started (the water sheet's checks). */
  get curlMesh(): SpillingCurlMesh | undefined {
    return this.spillingCurl?.mesh;
  }

  /** The swept barrel's loft as last drawn, at a swept spot (the water sheet's curl shots). */
  get barrelLoft(): LoftResult | undefined {
    return this.libraryOn && this.libraryZone ? this.libraryZone.lastLoft : this.sweptBarrel?.lastLoft;
  }

  /** C2 step 3's overturn on the page (`?wave=library`): its last build's cost, ms (the fps trace's). */
  get libraryDrawMs(): number {
    return this.libraryZone?.lastMs ?? 0;
  }

  /** The swept barrel's mesh, once a swept spot has made it (the water sheet's views and before-and-after). */
  get barrelMesh(): SweptBarrelMesh | undefined {
    return this.sweptBarrel?.mesh;
  }

  /**
   * Dev A/B (the water sheet's `waterSheetTubeShape`): draw the running spot's cases as `shape` from now on, on the same
   * held sea; the surf zone's contact and crash keep the shape they started with (`SurfZoneConfig.tubeShape`).
   */
  async setDrawnTubeShape(shape: TubeShape): Promise<boolean> {
    const spot = this.config?.spot;
    const bytes = spot && this.swept ? await barrelCaseBytes(spot, this.config?.poolTubeCase) : undefined;
    if (!spot || !bytes || !this.sweptBarrel) return false;
    this.sweptBarrel.useLibrary(spot, libraryFromBytes(bytes, shape, spot, this.config?.heldRule));
    return true;
  }

  /** The Wave Lab rows for the running surf zone. */
  readout(): ReadoutRow[] {
    return this.host && this.config ? formatPhysicalReadout(this.config, this.host.snapshot.status, this.storm, this.practice) : [];
  }

  setSprayVisible(visible: boolean): void {
    this.sprayShown = visible;
    this.visualsDirty = true;
    this.host?.setSprayEnabled(visible);
    this.spray.mesh.visible = this.shown && visible;
    this.fan.group.visible = this.shown && visible && this.host?.config.boardSpray === undefined;
  }

  // The snapshot grid rounds off the throwing crest under a lowered camera.
  private readonly tubeScene = {
    heightAt: (x: number, z: number) => this.cameraSurface(this.host!, x, z),
    bedAt: (x: number, z: number) => this.host!.bedAt(x, z),
  };

  private cameraSurface(host: SurfZoneHost, x: number, z: number): number {
    return this.poolWave?.tube ? this.poolWave.surfaceAt(x, z, host.snapshot.status.seaTime) : host.heightAt(x, z);
  }

  cameraBelowSurface(margin = 0.1, position = this.camera.camera.position): boolean {
    if (!this.host) return false;
    const drawn = this.libraryOn && this.libraryZone
      ? this.libraryZone.waterAt(position.x, position.y, position.z, margin) : this.sweptBarrel?.waterAt(position.x, position.y, position.z, margin);
    if (drawn !== undefined) return drawn;
    return position.y < this.cameraSurface(this.host, position.x, position.z) - margin;
  }

  setVisible(visible: boolean): void {
    this.shown = visible;
    this.board.visible = visible && (this.host?.snapshot.board[7] ?? 0) > 0;
    this.surfer.group.visible = visible && (this.host?.snapshot.rider[RIDER_SNAPSHOT.present] ?? 0) > 0;
    this.leash.object.visible = this.surfer.group.visible && (this.host?.snapshot.board[7] ?? 0) > 0;
    this.seabed.mesh.visible = visible;
    this.farField.mesh.visible = visible && !this.atPool;
    this.poolScenery.group.visible = visible && this.atPool;
    this.lipSheet.mesh.visible = visible;
    this.bubbles.mesh.visible = visible;
    this.spray.mesh.visible = visible && this.sprayShown;
    this.curtains.mesh.visible = visible && this.sprayShown;
    if (this.snapSheet) this.snapSheet.group.visible &&= visible && this.sprayShown;
    this.fan.group.visible = visible && this.sprayShown && this.host?.config.boardSpray === undefined;
  }

  /**
   * The fan (spray-rework): its drops thrown from the snapshot's sheets since the last call, flown on the GPU; #171's
   * are the worker's (`?boardSpray=old`). Each frame, from `update`; dev tools stepping the sea call it each step.
   */
  updateFan(): void {
    const { host } = this;
    if (!host || host.config.boardSpray !== undefined) return;
    this.fan.update(host.snapshot.status.seaTime, host.snapshot.sheets, host.snapshot.sheetCount, this.otherFans, this.surfaceAt, host.config.windSpeed ?? 0, this.curtainOffset);
  }

  /** The water's height for the fan's drops and carve lines (the running sea's). */
  private readonly surfaceAt = (x: number, z: number) =>
    this.poolWave?.drawnAt(x, z, this.host?.snapshot.status.seaTime) ?? this.host?.heightAt(x, z) ?? 0;
}
