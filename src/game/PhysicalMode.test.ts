import { readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import { Quaternion, Scene, Texture, Vector3 } from 'three';
import { WaterSurface } from '../scene/WaterSurface';
import { RIG_SWITCHES } from '../scene/rig/stanceBlend';
import { readPieces, type PiecesInfo } from '../scene/foamLive/piecesAsset';
import { FlatSurfaceSource } from '../scene/FlatSurfaceSource';
import { SPOT_OPTICS } from '../scene/waterOptics';
import { stormSwell } from '../wave/StormSwell';
import { PARTICLE_BUDGETS } from '../wave/particleBudget';
import {
  DEFAULT_PHYSICAL_SETTINGS, GPU_TIER_COMPONENTS, LAB_SPREADING_FLOOR, PRACTICE_SWELL, PhysicalMode,
  REFRACTED_SPREADING, TANK_SWELL_LIMITS, chopForWind, balanceLimitRows, formatPhysicalReadout, labHeightLimit, labRawSea, labSpreadingFor, practiceSwell, spreadingFor,
  balanceKneesSwitch, legPaceSwitch, backFootSwitch, pressureSwitch, comeUpSwitch, leanInSwitch, quickHandsSwitch, railWetSwitch, turnHoldSwitch, turnBackSwitch, wallGlideSwitch, deckReadSwitch, snapLineSwitch, slowBoardSwitch, lyingSwitch, barBreakSwitch, canyonHoldSwitch, canyonLineSwitch, canyonFaceSwitch, seaSetsSwitch, swellFormSwitch, canyonMiddleSwitch, canyonAgeJoinSwitch, canyonBeachLookSwitch, poolHeldOld, poolReefShort, poolReachLong, canyonBedSwitch, canyonPocketSwitch, canyonJoinSwitch, canyonStartSwitch, canyonReefSeqSwitch, canyonTubeSwitch, startAlongSwitch, startOutSwitch, strokeSwitch, surfaceMotionSwitch, flowWSwitch, swimSwitch, frothSwitch, foamLayerSwitch, rollerToeSwitch, extensionSwitch, snapSwitch, snapQuickSwitch, snapPivotSwitch, snapRecentreSwitch, snapUpturnSwitch, snapDepthSwitch, snapStampSwitch, agileSwitch, legDriveSwitch, hullSwitch, carveFlexSwitch, snapLegsSwitch, snapCrossSwitch, legPowerSwitch, waveSwitch, riderSwitch, feltFrameSwitch, kneeRoomSwitch, stanceReachSwitch, ankleLimitSwitch, ankleRangeSwitch, bankClampSwitch, bodyBankSwitch, askCapSwitch, stanceDeepSwitch, deepenSwitch, armCarrySwitch, buoyFrameSwitch, waterHeelSwitch, mountAgreeSwitch, riderBodySwitch, riderCostSwitch, plantFloorSwitch, plantSpeedSwitch, faceTrimSwitch, holdLineSwitch, leanPaceSwitch, turnGainsSwitch, driftSwitches, entrySwitches, turnFirstSwitch, deepPictureSwitch, fastRailSwitch, bothHeldSwitch, waterPictureSwitch, standRiseSwitch, kneeEndSwitch, slipAimSwitch, calmTurnSwitches, cueLaterSwitch, deckHollowSwitch, snapArmsSwitch, snapFanSwitch, boardSpraySwitch, spraySheetSwitch, duckDrawnOld, poolTubeCaseSwitch, plainHeightSwitch, contactRowsSwitch, deviceTrafficSwitches, formatDevice, barrelGpuSwitch, poolFloorSwitch, poolSizeSwitch, poolWindowSwitch, poolRefConfig, barrelHeightOld, cameraWaterOld, barrelMeshOld, surfZoneConfigFor, tubeFaceSwitches, tubeShapeSwitch, swellFor, swellHeightLimit, type PhysicalSettings,
} from './PhysicalMode';
import { SURF_SPOTS, physicalSettingsFor, swellChoice } from './SurfConditions';
import { LocalSurfZone, type SurfZoneHost } from './SurfZoneHost';
import { SurfZoneWorkerCore, type SurfZoneReply } from './SurfZoneWorkerCore';
import { WorkerSurfZone, type WorkerPort } from './WorkerSurfZone';
import { SurfZoneSimulation, alongShoreOf, rideLineupAlong, rideLineupOffset, sweptBarrelOn, withoutOldTubes, type SurfZoneConfig } from '../wave/SurfZoneSimulation';
import { TUBE_RUN } from '../wave/pool/PoolWave';
import { encodeSurfZoneState } from '../wave/surfZoneState';
import { POOL_REF } from '../wave/pool';
import { RIDER_PHASES, RIDER_SNAPSHOT } from '../wave/SurfZoneRunner';

const quick = { alongShore: 40, dx: 2, fineSpacing: 2, coarseSpacing: 4, spinUpPeriods: 1, componentCount: 8 };

describe('PhysicalMode', () => {
  it('preserves supplied sea configurations, and sets no grid of its own', async () => {
    const water = new WaterSurface(new FlatSurfaceSource());
    const mode = new PhysicalMode(new Scene());
    const warnings = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const capture = (spot: 'pool' | 'canyon', overrides: Partial<SurfZoneConfig> = {}) =>
      new Promise<SurfZoneConfig>((resolve) => {
        void mode.start({ ...DEFAULT_PHYSICAL_SETTINGS, spot }, 5, water, overrides, (config) => {
          resolve(config);
          return { config, ready: new Promise<void>(() => {}), dispose: () => {} } as unknown as SurfZoneHost;
        });
      });
    try {
      const room = await capture('canyon', { seed: 42, componentCount: 24 });
      expect(room).toMatchObject({ seed: 42, componentCount: 24 });
      expect(room.dx).toBeUndefined();
      expect(room.fineSpacing).toBeUndefined();
      mode.cancel();
      expect(await capture('canyon', { dx: 1, fineSpacing: 0.5 })).toMatchObject({ dx: 1, fineSpacing: 0.5 });
      mode.cancel();
      for (const spot of ['pool', 'canyon'] as const) {
        expect((await capture(spot)).dx, spot).toBeUndefined();
        mode.cancel();
      }
    } finally {
      mode.cancel();
      water.dispose();
      warnings.mockRestore();
    }
  });

  it('turns the Canyon\'s spilling lip off for `?spillingCurl=0` (a dev switch), and leaves it on otherwise', async () => {
    const water = new WaterSurface(new FlatSurfaceSource());
    const mode = new PhysicalMode(new Scene());
    const capture = () => new Promise<SurfZoneConfig>((resolve) => {
      void mode.start({ ...DEFAULT_PHYSICAL_SETTINGS, spot: 'canyon' }, 5, water, {}, (config) => {
        resolve(config);
        return { config, ready: new Promise<void>(() => {}), dispose: () => {} } as unknown as SurfZoneHost;
      });
    });
    try {
      vi.stubGlobal('location', { search: '?spillingCurl=0' });
      expect((await capture()).spillingCurl).toBe(false);
      mode.cancel();
      vi.stubGlobal('location', { search: '' });
      expect((await capture()).spillingCurl).toBeUndefined();
    } finally {
      vi.unstubAllGlobals();
      mode.cancel();
      water.dispose();
    }
  });

  it('starts the rider `?startOut=<m>` seaward of the take-off (a dev switch), and at the spot\'s own start otherwise', () => {
    expect(startOutSwitch('?startOut=11')).toEqual({ startOut: 11 });
    expect(startOutSwitch('?startOut=-2.5')).toEqual({ startOut: -2.5 });
    for (const search of ['', '?startOut', '?startOut=', '?startOut=far', '?startOut=Infinity']) expect(startOutSwitch(search), search).toEqual({});
    const big = physicalSettingsFor('canyon', { swell: 'big', tide: 'mid', wind: 'calm', time: 'midday' }, { stage: 2, compute: 'cpu' });
    try {
      vi.stubGlobal('location', { search: '?startOut=6' });
      const compared = surfZoneConfigFor(big, 5, false);
      expect(compared.startOut).toBe(6);
      // The short arm's start at the Canyon's Big, 6 m out, in place of its own (11 m since canyon-long-wave).
      expect(rideLineupOffset(compared)).toBe(6);
      vi.stubGlobal('location', { search: '' });
      const own = surfZoneConfigFor(big, 5, false);
      expect(own.startOut).toBeUndefined();
      // Its own: 3 m out at Big's beach peak since canyon-beach-break (11 m on the reef before).
      expect(rideLineupOffset(own)).toBe(3);
    } finally {
      vi.unstubAllGlobals();
    }
  });

  // The `?canyonTube=on` and `?tubeShape=c` dev switches: the Canyon's reef with its swept tubes (its default from the tube
  // from Basilisk, 2026-10-22, until canyon-beach-break, 2026-10-23, when the owner turned it off: "spilling waves are
  // supposed to be the default for the Canyon"), and the authored bounded-C in place of the cases' own frames; an online
  // room's config keeps the defaults.
  it('turns the Canyon\'s tubes on with `?canyonTube=on`, and draws the bounded-C with `?tubeShape=c` (dev switches)', () => {
    expect(canyonTubeSwitch('?canyonTube=on')).toEqual({ sweptBarrel: true });
    for (const search of ['', '?canyonTube', '?canyonTube=off']) expect(canyonTubeSwitch(search), search).toEqual({});
    expect(tubeShapeSwitch('?tubeShape=c')).toEqual({ tubeShape: 'bounded-C' });
    expect(tubeShapeSwitch('?tubeShape=basilisk')).toEqual({});
    const canyon = physicalSettingsFor('canyon', { swell: 'big', tide: 'mid', wind: 'calm', time: 'midday' }, { stage: 2, compute: 'cpu' });
    const pool = physicalSettingsFor('pool', { swell: 'big', tide: 'mid', wind: 'calm', time: 'midday' }, { stage: 2, compute: 'cpu' });
    try {
      expect(surfZoneConfigFor(canyon, 5, false).sweptBarrel).toBeUndefined();
      vi.stubGlobal('location', { search: '?canyonTube=on' });
      expect(surfZoneConfigFor(canyon, 5, false).sweptBarrel).toBe(true);
      // Only the Canyon's: the pool stays without its older tube, as every sea of the game's (`withoutOldTubes`).
      expect(sweptBarrelOn(surfZoneConfigFor(pool, 5, false))).toBe(false);
      expect(surfZoneConfigFor(canyon, 5, false, { sweptBarrel: undefined }).sweptBarrel).toBeUndefined();
      vi.stubGlobal('location', { search: '?tubeShape=c' });
      expect(surfZoneConfigFor(pool, 5, false).tubeShape).toBe('bounded-C');
      expect(surfZoneConfigFor(pool, 5, false, { tubeShape: 'basilisk' }).tubeShape).toBe('basilisk');
    } finally {
      vi.unstubAllGlobals();
    }
  });

  // The owner, 2026-12-23: "the wave pool is the last one that was worked on, remove the other tubes actually from usage they should not be in game".
  it('leaves the older tubes out of the game\'s seas; the Peeling tube and the Canyon stay as they were', () => {
    const sea = (spot: 'pool' | 'canyon', waves?: 'peeling') =>
      surfZoneConfigFor(physicalSettingsFor(spot, { swell: 'big', tide: 'mid', wind: 'calm', time: 'midday', ...(waves ? { waves } : {}) }, { stage: 2, compute: 'cpu' }), 5, false);
    expect(sea('pool').lips).toBe(false);
    expect(sweptBarrelOn(sea('pool'))).toBe(false);
    expect(sea('canyon')).not.toHaveProperty('lips');
    expect(sea('pool', 'peeling')).toMatchObject({ peelingPool: true, sweptBarrel: false });
    expect(sea('pool', 'peeling')).not.toHaveProperty('lips');
    try {
      vi.stubGlobal('location', { search: '?oldTubes=on' });
      expect(sea('pool')).not.toHaveProperty('lips');
    } finally {
      vi.unstubAllGlobals();
    }
  });

  // A room's sea is the same on every client: main.ts's room overrides give the spot's own tubes back, so they have to leave the older ones out again,
  // and whatever one player's `?oldTubes=on` says.
  it('leaves the older tubes out of an online room too, whatever `?oldTubes` says', () => {
    const room = readFileSync(new URL('../main.ts', import.meta.url), 'utf8');
    const block = room.slice(room.indexOf('const overrides: Partial<SurfZoneConfig> = {'));
    const pinned = block.slice(0, block.indexOf('\n    };'));
    expect(pinned).toMatch(/\blips: undefined\b/);
    expect(pinned.indexOf('...withoutOldTubes({ spot: room.spot })')).toBeGreaterThan(pinned.indexOf('sweptBarrel: undefined'));
    const conditions = { swell: 'big', tide: 'mid', wind: 'calm', time: 'midday' } as const;
    try {
      for (const search of ['', '?oldTubes=on', '?canyonTube=on']) {
        vi.stubGlobal('location', { search });
        for (const spot of ['pool', 'canyon'] as const) {
          const sea = surfZoneConfigFor(physicalSettingsFor(spot, conditions, { stage: 2, compute: 'cpu' }), 5, false, { lips: undefined, sweptBarrel: undefined, ...withoutOldTubes({ spot }) });
          expect(sweptBarrelOn(sea), `${spot} ${search}`).toBe(false);
          expect(sea.lips, `${spot} ${search}`).toBe(spot === 'canyon' ? undefined : false);
        }
      }
    } finally {
      vi.unstubAllGlobals();
    }
  });

  // The Wave Pool's straight Barrel's tube switches (pool-tube-cases, 2026-11-03; pool-tube-face, 2026-11-04): its tube
  // case, the Canyon's a38 by default since the owner's call (`?poolTubeCase=pool` for its own runs, `=a38` the default
  // by name), and the surfable tube's A/Bs; the Barrel's alone, and an online room's config keeps the defaults.
  it('draws the Barrel\'s tube from a38 unless `?poolTubeCase=pool`, and takes the surfable tube\'s switches (dev switches)', () => {
    expect(poolTubeCaseSwitch('?poolTubeCase=pool')).toEqual({ poolTubeCase: 'pool' });
    expect(poolTubeCaseSwitch('?poolTubeCase=POOL')).toEqual({ poolTubeCase: 'pool' });
    expect(poolTubeCaseSwitch('?poolTubeCase=a38')).toEqual({ poolTubeCase: 'a38' });
    for (const search of ['', '?poolTubeCase', '?poolTubeCase=', '?poolTubeCase=a49', '?poolTubeCase=own']) expect(poolTubeCaseSwitch(search), search).toEqual({});
    expect(tubeFaceSwitches('?tubeFace=old&tubeFrom=piece')).toEqual({ tubeFace: 'old', tubeFrom: 'piece' });
    expect(tubeFaceSwitches('?tubeLag=0&tubeClock=old')).toEqual({ tubeLag: 0, tubeClock: 'old' });
    for (const search of ['', '?tubeFace=new', '?tubeFrom=lip', '?tubeLag=1', '?tubeClock=new']) expect(tubeFaceSwitches(search), search).toEqual({});
    const barrel: PhysicalSettings = { ...physicalSettingsFor('pool', { swell: 'medium', tide: 'mid', wind: 'calm', time: 'midday' }, { stage: 2, compute: 'cpu' }), poolWaves: 'barrel' };
    const training = physicalSettingsFor('pool', { swell: 'medium', tide: 'mid', wind: 'calm', time: 'midday' }, { stage: 2, compute: 'cpu' });
    try {
      // Unset: the default, a38 (`barrelCasesFor`), as every online room runs it.
      expect(surfZoneConfigFor(barrel, 5, false).poolTubeCase).toBeUndefined();
      vi.stubGlobal('location', { search: '?poolTubeCase=pool&tubeFace=old&tubeFrom=piece' });
      expect(surfZoneConfigFor(barrel, 5, false)).toMatchObject({ poolTubeCase: 'pool', tubeFace: 'old', tubeFrom: 'piece' });
      // Only the Barrel's: Training and the other spots ignore them.
      expect(surfZoneConfigFor(training, 5, false).poolTubeCase).toBeUndefined();
      expect(surfZoneConfigFor(training, 5, false).tubeFace).toBeUndefined();
      // An online room's overrides pin the defaults.
      const online = surfZoneConfigFor(barrel, 5, false, { poolTubeCase: undefined, tubeFace: undefined, tubeFrom: undefined, tubeLag: undefined, tubeClock: undefined });
      expect([online.poolTubeCase, online.tubeFace, online.tubeFrom, online.tubeLag, online.tubeClock]).toEqual([undefined, undefined, undefined, undefined, undefined]);
    } finally {
      vi.unstubAllGlobals();
    }
  });

  // Step 7, Q1's switches (pool-tube-wall, 2026-11-04): each piece's A/B alone; the Barrel's alone; online rooms pin them.
  it('takes step 7\'s switches at the Barrel alone, and an online room pins their defaults (dev switches)', () => {
    expect(tubeFaceSwitches('?tubeAnchor=old')).toEqual({ tubeAnchor: 'old' });
    expect(tubeFaceSwitches('?tubeForm=old&tubeThrow=break')).toEqual({ tubeForm: 'old', tubeThrow: 'break' });
    expect(tubeFaceSwitches('?wallFlow=OLD')).toEqual({ wallFlow: 'old' });
    expect(tubeFaceSwitches('?tubeAnchor=old&tubeForm=old&wallFlow=old&tubeFace=old')).toEqual({ tubeAnchor: 'old', tubeForm: 'old', wallFlow: 'old', tubeFace: 'old' });
    for (const search of ['?tubeAnchor=new', '?tubeForm=1', '?tubeThrow=contour', '?tubeThrow=old', '?wallFlow=new', '?wallFlow']) expect(tubeFaceSwitches(search), search).toEqual({});
    const barrel: PhysicalSettings = { ...physicalSettingsFor('pool', { swell: 'medium', tide: 'mid', wind: 'calm', time: 'midday' }, { stage: 2, compute: 'cpu' }), poolWaves: 'barrel' };
    const training = physicalSettingsFor('pool', { swell: 'medium', tide: 'mid', wind: 'calm', time: 'midday' }, { stage: 2, compute: 'cpu' });
    try {
      const unset = surfZoneConfigFor(barrel, 5, false);
      expect([unset.tubeAnchor, unset.tubeForm, unset.tubeThrow, unset.wallFlow]).toEqual([undefined, undefined, undefined, undefined]);
      vi.stubGlobal('location', { search: '?tubeAnchor=old&tubeForm=old&tubeThrow=break&wallFlow=old' });
      expect(surfZoneConfigFor(barrel, 5, false)).toMatchObject({ tubeAnchor: 'old', tubeForm: 'old', tubeThrow: 'break', wallFlow: 'old' });
      const plain = surfZoneConfigFor(training, 5, false);
      expect([plain.tubeAnchor, plain.tubeForm, plain.tubeThrow, plain.wallFlow]).toEqual([undefined, undefined, undefined, undefined]);
      const online = surfZoneConfigFor(barrel, 5, false, { tubeAnchor: undefined, tubeForm: undefined, tubeThrow: undefined, wallFlow: undefined });
      expect([online.tubeAnchor, online.tubeForm, online.tubeThrow, online.wallFlow]).toEqual([undefined, undefined, undefined, undefined]);
    } finally {
      vi.unstubAllGlobals();
    }
  });

  // The step 7 follow-up's switches (pool-tube-contact, 2026-11-05): each piece's A/B alone; the Barrel's alone; online pins.
  it('takes the step 7 follow-up\'s switches at the Barrel alone, and an online room pins their defaults (dev switches)', () => {
    expect(tubeFaceSwitches('?tubeContact=old')).toEqual({ tubeContact: 'old' });
    expect(tubeFaceSwitches('?tubeCap=OLD&tubeMerge=old')).toEqual({ tubeCap: 'old', tubeMerge: 'old' });
    expect(tubeFaceSwitches('?tubeGuard=ON&wallFlow=old')).toEqual({ wallFlow: 'old', tubeGuard: 'on' });
    // The guard is opt-in: `=old` and anything else leave it off (no key).
    for (const search of ['?tubeContact=new', '?tubeCap=0.3', '?tubeMerge', '?tubeGuard=1', '?tubeGuard=old', '?tubeGuard']) expect(tubeFaceSwitches(search), search).toEqual({});
    const barrel: PhysicalSettings = { ...physicalSettingsFor('pool', { swell: 'medium', tide: 'mid', wind: 'calm', time: 'midday' }, { stage: 2, compute: 'cpu' }), poolWaves: 'barrel' };
    const training = physicalSettingsFor('pool', { swell: 'medium', tide: 'mid', wind: 'calm', time: 'midday' }, { stage: 2, compute: 'cpu' });
    const keys = (c: Record<string, unknown>) => [c.tubeContact, c.tubeCap, c.tubeMerge, c.tubeGuard];
    try {
      expect(keys(surfZoneConfigFor(barrel, 5, false) as never)).toEqual([undefined, undefined, undefined, undefined]);
      vi.stubGlobal('location', { search: '?tubeContact=old&tubeCap=old&tubeMerge=old&tubeGuard=on' });
      expect(surfZoneConfigFor(barrel, 5, false)).toMatchObject({ tubeContact: 'old', tubeCap: 'old', tubeMerge: 'old', tubeGuard: 'on' });
      expect(keys(surfZoneConfigFor(training, 5, false) as never)).toEqual([undefined, undefined, undefined, undefined]);
      const online = surfZoneConfigFor(barrel, 5, false, { tubeContact: undefined, tubeCap: undefined, tubeMerge: undefined, tubeGuard: undefined });
      expect(keys(online as never)).toEqual([undefined, undefined, undefined, undefined]);
    } finally {
      vi.unstubAllGlobals();
    }
  });

  // pool-barrel-perf's switches (2026-11-06): each output-identical speed-up's old path; the contact's at the Barrel alone, the
  // plain surface's everywhere; online rooms pin both worker ones; the three drawing ones are the page's own.
  it('takes pool-barrel-perf\'s switches, the worker\'s in the config and pinned online, the drawing\'s on the page (dev switches)', () => {
    expect(plainHeightSwitch('?plainHeight=OLD')).toEqual({ plainHeight: 'old' });
    expect(contactRowsSwitch('?contactRows=old')).toEqual({ contactRows: 'old' });
    for (const search of ['', '?plainHeight=new', '?plainHeight', '?contactRows=on']) {
      expect(plainHeightSwitch(search), search).toEqual({});
      expect(contactRowsSwitch(search), search).toEqual({});
    }
    expect([barrelHeightOld('?barrelHeight=old'), cameraWaterOld('?cameraWater=Old'), barrelMeshOld('?barrelMesh=old')]).toEqual([true, true, true]);
    expect([barrelHeightOld(''), cameraWaterOld('?cameraWater=fast'), barrelMeshOld('?barrelMesh')]).toEqual([false, false, false]);
    const barrel: PhysicalSettings = { ...physicalSettingsFor('pool', { swell: 'medium', tide: 'mid', wind: 'calm', time: 'midday' }, { stage: 2, compute: 'cpu' }), poolWaves: 'barrel' };
    const training = physicalSettingsFor('pool', { swell: 'medium', tide: 'mid', wind: 'calm', time: 'midday' }, { stage: 2, compute: 'cpu' });
    const canyon = physicalSettingsFor('canyon', { swell: 'medium', tide: 'mid', wind: 'calm', time: 'midday' }, { stage: 2, compute: 'cpu' });
    const keys = (c: Record<string, unknown>) => [c.plainHeight, c.contactRows];
    try {
      expect(keys(surfZoneConfigFor(barrel, 5, false) as never)).toEqual([undefined, undefined]);
      vi.stubGlobal('location', { search: '?plainHeight=old&contactRows=old' });
      expect(keys(surfZoneConfigFor(barrel, 5, false) as never)).toEqual(['old', 'old']);
      expect(keys(surfZoneConfigFor(training, 5, false) as never)).toEqual(['old', undefined]);
      expect(keys(surfZoneConfigFor(canyon, 5, false) as never)).toEqual(['old', undefined]);
      const online = surfZoneConfigFor(barrel, 5, false, { plainHeight: undefined, contactRows: undefined });
      expect(keys(online as never)).toEqual([undefined, undefined]);
    } finally {
      vi.unstubAllGlobals();
    }
  });

  // barrel-gpu's switches (2026-11-06): each output-identical change's old path, at every spot; online rooms pin them.
  it('takes barrel-gpu\'s switches at every spot, and an online room pins their defaults (dev switches)', () => {
    expect(deviceTrafficSwitches('?deviceWater=OLD&launchWater=old&devicePlunge=old')).toEqual({ deviceWater: 'old', launchWater: 'old', devicePlunge: 'old' });
    expect(deviceTrafficSwitches('?launchWater=old')).toEqual({ launchWater: 'old' });
    for (const search of ['', '?deviceWater=runs', '?launchWater', '?devicePlunge=on']) expect(deviceTrafficSwitches(search), search).toEqual({});
    const keys = (c: Record<string, unknown>) => [c.deviceWater, c.launchWater, c.devicePlunge];
    const barrel: PhysicalSettings = { ...physicalSettingsFor('pool', { swell: 'medium', tide: 'mid', wind: 'calm', time: 'midday' }, { stage: 2, compute: 'auto' }), poolWaves: 'barrel' };
    const canyon = physicalSettingsFor('canyon', { swell: 'medium', tide: 'mid', wind: 'calm', time: 'midday' }, { stage: 2, compute: 'auto' });
    try {
      expect(keys(surfZoneConfigFor(barrel, 5, true) as never)).toEqual([undefined, undefined, undefined]);
      vi.stubGlobal('location', { search: '?deviceWater=old&launchWater=old&devicePlunge=old' });
      expect(keys(surfZoneConfigFor(barrel, 5, true) as never)).toEqual(['old', 'old', 'old']);
      expect(keys(surfZoneConfigFor(canyon, 5, true) as never)).toEqual(['old', 'old', 'old']);
      const online = surfZoneConfigFor(canyon, 5, true, { deviceWater: undefined, launchWater: undefined, devicePlunge: undefined });
      expect(keys(online as never)).toEqual([undefined, undefined, undefined]);
    } finally {
      vi.unstubAllGlobals();
    }
  });

  // barrel-gpu's switch (2026-11-06): the straight Barrel's periodic sea back on the CPU, at the Barrel alone; online pins it.
  it('takes barrel-gpu\'s switch at the Barrel alone, and an online room pins its default (dev switch)', () => {
    expect(barrelGpuSwitch('?barrelGpu=OFF')).toEqual({ barrelGpu: 'off' });
    for (const search of ['', '?barrelGpu=on', '?barrelGpu', '?barrelGpu=old']) expect(barrelGpuSwitch(search), search).toEqual({});
    const barrel: PhysicalSettings = { ...physicalSettingsFor('pool', { swell: 'medium', tide: 'mid', wind: 'calm', time: 'midday' }, { stage: 2, compute: 'auto' }), poolWaves: 'barrel' };
    const training = physicalSettingsFor('pool', { swell: 'medium', tide: 'mid', wind: 'calm', time: 'midday' }, { stage: 2, compute: 'auto' });
    try {
      expect(surfZoneConfigFor(barrel, 5, true).barrelGpu).toBeUndefined();
      vi.stubGlobal('location', { search: '?barrelGpu=off' });
      expect(surfZoneConfigFor(barrel, 5, true).barrelGpu).toBe('off');
      expect(surfZoneConfigFor(training, 5, true).barrelGpu).toBeUndefined();
      expect(surfZoneConfigFor(barrel, 5, true, { barrelGpu: undefined }).barrelGpu).toBeUndefined();
    } finally {
      vi.unstubAllGlobals();
    }
  });

  // pool-ledge-floor's switch (2026-11-08): the straight Barrel on the steeper ledge, at the Barrel alone; online pins it.
  it('takes pool-ledge-floor\'s switch at the Barrel alone, and an online room pins its default (dev switch)', () => {
    expect(poolFloorSwitch('?poolFloor=LEDGE')).toEqual({ poolFloor: 'ledge' });
    // after-tube's shallow inside (2026-11-11, ruling 12): the same switch's other value.
    expect(poolFloorSwitch('?poolFloor=Inside')).toEqual({ poolFloor: 'inside' });
    for (const search of ['', '?poolFloor=old', '?poolFloor', '?poolFloor=knee']) expect(poolFloorSwitch(search), search).toEqual({});
    const barrel: PhysicalSettings = { ...physicalSettingsFor('pool', { swell: 'medium', tide: 'mid', wind: 'calm', time: 'midday' }, { stage: 2, compute: 'auto' }), poolWaves: 'barrel' };
    const training = physicalSettingsFor('pool', { swell: 'medium', tide: 'mid', wind: 'calm', time: 'midday' }, { stage: 2, compute: 'auto' });
    try {
      expect(surfZoneConfigFor(barrel, 5, true).poolFloor).toBeUndefined();
      vi.stubGlobal('location', { search: '?poolFloor=ledge' });
      expect(surfZoneConfigFor(barrel, 5, true).poolFloor).toBe('ledge');
      expect(surfZoneConfigFor(training, 5, true).poolFloor).toBeUndefined();
      expect(surfZoneConfigFor(barrel, 5, true, { poolFloor: undefined }).poolFloor).toBeUndefined();
    } finally {
      vi.unstubAllGlobals();
    }
  });

  // pool-look-reference's switch (2026-11-11, ruling 13): the straight Barrel at the reference size; online pins the default.
  it('takes `?poolSize=ref` at the straight Barrel alone: its wave, period and case; an online room pins its default (dev switch)', () => {
    expect(poolSizeSwitch('?poolSize=ref')).toEqual({ poolSize: 'ref' });
    expect(poolSizeSwitch('?poolSize=REF ')).toEqual({ poolSize: 'ref' });
    for (const search of ['', '?poolSize', '?poolSize=', '?poolSize=big', '?poolSize=2', '?poolsize=ref']) expect(poolSizeSwitch(search), search).toEqual({});
    const conditions = { swell: 'medium', tide: 'mid', wind: 'calm', time: 'midday' } as const;
    const barrel: PhysicalSettings = { ...physicalSettingsFor('pool', conditions, { stage: 2, compute: 'auto' }), poolWaves: 'barrel' };
    const training = physicalSettingsFor('pool', conditions, { stage: 2, compute: 'auto' });
    const before = surfZoneConfigFor(barrel, 5, true);
    const trainingBefore = surfZoneConfigFor(training, 5, true);
    try {
      expect(before.poolSize).toBeUndefined();
      expect(before.peakPeriod).toBe(10);
      expect(before.poolTubeCase).toBeUndefined();
      vi.stubGlobal('location', { search: '?poolSize=ref' });
      const ref = surfZoneConfigFor(barrel, 5, true);
      expect(ref.poolSize).toBe('ref');
      expect(ref.peakPeriod).toBe(10.5);
      expect(ref.significantHeight).toBeCloseTo(POOL_REF.edgeHeight * Math.SQRT2, 12);
      expect(ref.poolTubeCase).toBe('big');
      // The reference size replaces the Small / Big choice.
      const small: PhysicalSettings = { ...physicalSettingsFor('pool', { ...conditions, swell: 'small' }, { stage: 2, compute: 'auto' }), poolWaves: 'barrel' };
      expect(surfZoneConfigFor(small, 5, true)).toEqual(ref);
      // Everything else is the default's config.
      expect({ ...ref, poolSize: undefined, peakPeriod: 10, significantHeight: before.significantHeight, poolTubeCase: undefined, heldRule: undefined }).toEqual({ ...before, poolSize: undefined, poolTubeCase: undefined });
      // Training and an online room's pin: the config as without the switch.
      expect(surfZoneConfigFor(training, 5, true)).toEqual(trainingBefore);
      expect(surfZoneConfigFor(barrel, 5, true, { poolSize: undefined })).toEqual({ ...before, poolSize: undefined });
      // The A-frame layout never takes it; the ledge is dropped under it; the inside and another tube case's ask stay or go.
      vi.stubGlobal('location', { search: '?poolSize=ref&poolBarrel=aframe' });
      expect(surfZoneConfigFor(barrel, 5, true).peakPeriod).toBe(10);
      expect(surfZoneConfigFor(barrel, 5, true).poolTubeCase).toBeUndefined();
      vi.stubGlobal('location', { search: '?poolSize=ref&poolFloor=ledge' });
      expect(surfZoneConfigFor(barrel, 5, true)).toEqual(ref);
      // Step 4, build 3 (ruling 16's call 1): a tube case named in the URL wins over `big`; nothing else changes, and
      // anything but a38 or pool is no name. The jet-step held rule stays (it moves no case but `big`).
      vi.stubGlobal('location', { search: '?poolSize=ref&poolFloor=ledge&poolTubeCase=pool' });
      expect(surfZoneConfigFor(barrel, 5, true)).toEqual({ ...ref, poolTubeCase: 'pool' });
      vi.stubGlobal('location', { search: '?poolSize=ref&poolTubeCase=a38' });
      expect(surfZoneConfigFor(barrel, 5, true)).toEqual({ ...ref, poolTubeCase: 'a38' });
      expect(surfZoneConfigFor(barrel, 5, true).heldRule).toBe('jet-step');
      for (const search of ['?poolSize=ref&poolTubeCase=big', '?poolSize=ref&poolTubeCase=', '?poolSize=ref&poolTubeCase=other']) {
        vi.stubGlobal('location', { search });
        expect(surfZoneConfigFor(barrel, 5, true), search).toEqual(ref);
      }
      // An online room's pin leaves the default's case choice as it was.
      vi.stubGlobal('location', { search: '?poolSize=ref&poolTubeCase=a38' });
      expect(surfZoneConfigFor(barrel, 5, true, { poolSize: undefined })).toEqual({ ...before, poolSize: undefined, poolTubeCase: 'a38' });
      vi.stubGlobal('location', { search: '?poolSize=ref&poolFloor=inside' });
      expect(surfZoneConfigFor(barrel, 5, true)).toEqual({ ...ref, poolFloor: 'inside' });
    } finally {
      vi.unstubAllGlobals();
    }
    expect(poolRefConfig(before)).toBe(before);
  });

  // pool-look-reference step 2 (ruling 14): the reference size's window is 311 m by itself; `?poolWindow` is its A/B.
  it('takes `?poolWindow=<m>` only together with `?poolSize=ref`: the first build\'s 280 m window for A/Bs (dev switch)', () => {
    expect(poolWindowSwitch('?poolWindow=280')).toEqual({ poolWindow: 280 });
    expect(poolWindowSwitch('?poolWindow= 296.4 ')).toEqual({ poolWindow: 296 });
    expect(poolWindowSwitch('?poolWindow=240')).toEqual({ poolWindow: 240 });
    expect(poolWindowSwitch('?poolWindow=400')).toEqual({ poolWindow: 400 });
    for (const search of ['', '?poolWindow', '?poolWindow=', '?poolWindow=wide', '?poolWindow=239', '?poolWindow=401', '?poolWindow=-280', '?poolWindow=0', '?poolwindow=280']) expect(poolWindowSwitch(search), search).toEqual({});
    const conditions = { swell: 'medium', tide: 'mid', wind: 'calm', time: 'midday' } as const;
    const barrel: PhysicalSettings = { ...physicalSettingsFor('pool', conditions, { stage: 2, compute: 'auto' }), poolWaves: 'barrel' };
    const training = physicalSettingsFor('pool', conditions, { stage: 2, compute: 'auto' });
    const canyon = physicalSettingsFor('canyon', conditions, { stage: 2, compute: 'auto' });
    const before = surfZoneConfigFor(barrel, 5, true);
    const trainingBefore = surfZoneConfigFor(training, 5, true);
    const canyonBefore = surfZoneConfigFor(canyon, 5, true);
    try {
      // The default carries no width: the pool's 280 m.
      expect(before.alongShore).toBeUndefined();
      expect(alongShoreOf(before)).toBe(280);
      vi.stubGlobal('location', { search: '?poolSize=ref' });
      const ref = surfZoneConfigFor(barrel, 5, true);
      expect(ref.alongShore).toBeUndefined();
      expect(alongShoreOf(ref)).toBe(311);
      vi.stubGlobal('location', { search: '?poolSize=ref&poolWindow=280' });
      const first = surfZoneConfigFor(barrel, 5, true);
      expect(first).toEqual({ ...ref, alongShore: 280 });
      expect(alongShoreOf(first)).toBe(280);
      // An online room pins the size, so the window does nothing there; nor at Training, the A-frame or another spot.
      expect(surfZoneConfigFor(barrel, 5, true, { poolSize: undefined })).toEqual({ ...before, poolSize: undefined });
      expect(surfZoneConfigFor(training, 5, true)).toEqual(trainingBefore);
      expect(surfZoneConfigFor(canyon, 5, true)).toEqual(canyonBefore);
      vi.stubGlobal('location', { search: '?poolSize=ref&poolWindow=280&poolBarrel=aframe' });
      expect(surfZoneConfigFor(barrel, 5, true).alongShore).toBeUndefined();
      // Without the size it does nothing.
      vi.stubGlobal('location', { search: '?poolWindow=311' });
      expect(surfZoneConfigFor(barrel, 5, true)).toEqual(before);
      expect(surfZoneConfigFor(training, 5, true)).toEqual(trainingBefore);
      expect(surfZoneConfigFor(canyon, 5, true)).toEqual(canyonBefore);
    } finally {
      vi.unstubAllGlobals();
    }
    expect(poolRefConfig(before, 311)).toBe(before);
  });

  // pool-look-reference step 4 (ruling 16): the reference size's tube case is held by the jet-step test; `?poolHeld=old` is its A/B.
  it('holds the reference size\'s tube case by the jet-step test; `?poolHeld=old` only together with `?poolSize=ref` (dev switch)', () => {
    expect(poolHeldOld('?poolHeld=old')).toBe(true);
    expect(poolHeldOld('?poolHeld= OLD ')).toBe(true);
    for (const search of ['', '?poolHeld', '?poolHeld=', '?poolHeld=new', '?poolheld=old']) expect(poolHeldOld(search), search).toBe(false);
    const conditions = { swell: 'medium', tide: 'mid', wind: 'calm', time: 'midday' } as const;
    const barrel: PhysicalSettings = { ...physicalSettingsFor('pool', conditions, { stage: 2, compute: 'auto' }), poolWaves: 'barrel' };
    const training = physicalSettingsFor('pool', conditions, { stage: 2, compute: 'auto' });
    const canyon = physicalSettingsFor('canyon', conditions, { stage: 2, compute: 'auto' });
    const before = surfZoneConfigFor(barrel, 5, true);
    const trainingBefore = surfZoneConfigFor(training, 5, true);
    const canyonBefore = surfZoneConfigFor(canyon, 5, true);
    try {
      expect(before.heldRule).toBeUndefined();
      expect('heldRule' in before).toBe(false);
      vi.stubGlobal('location', { search: '?poolSize=ref' });
      const ref = surfZoneConfigFor(barrel, 5, true);
      expect(ref.heldRule).toBe('jet-step');
      vi.stubGlobal('location', { search: '?poolSize=ref&poolHeld=old' });
      const old = surfZoneConfigFor(barrel, 5, true);
      expect('heldRule' in old).toBe(false);
      expect({ ...old, heldRule: 'jet-step' }).toEqual(ref);
      // An online room pins the size, so neither the rule nor its switch reaches it; nor Training, the A-frame or another spot.
      expect(surfZoneConfigFor(barrel, 5, true, { poolSize: undefined })).toEqual({ ...before, poolSize: undefined });
      expect('heldRule' in surfZoneConfigFor(barrel, 5, true, { poolSize: undefined })).toBe(false);
      expect(surfZoneConfigFor(training, 5, true)).toEqual(trainingBefore);
      expect(surfZoneConfigFor(canyon, 5, true)).toEqual(canyonBefore);
      vi.stubGlobal('location', { search: '?poolSize=ref&poolBarrel=aframe' });
      expect('heldRule' in surfZoneConfigFor(barrel, 5, true)).toBe(false);
      // Without the size the switch does nothing.
      vi.stubGlobal('location', { search: '?poolHeld=old' });
      expect(surfZoneConfigFor(barrel, 5, true)).toEqual(before);
      vi.stubGlobal('location', { search: '?poolTubeCase=pool' });
      expect('heldRule' in surfZoneConfigFor(barrel, 5, true)).toBe(false);
    } finally {
      vi.unstubAllGlobals();
    }
    expect(poolRefConfig(before, undefined, true)).toBe(before);
  });

  // pool-look-reference step 4 (ruling 16): the reference size's reef is 1.11 times longer along its line; `?poolReef=short` is its A/B.
  it('lays the reference size\'s reef on its longer line; `?poolReef=short` only together with `?poolSize=ref` (dev switch)', () => {
    expect(poolReefShort('?poolReef=short')).toBe(true);
    expect(poolReefShort('?poolReef= SHORT ')).toBe(true);
    for (const search of ['', '?poolReef', '?poolReef=', '?poolReef=long', '?poolreef=short']) expect(poolReefShort(search), search).toBe(false);
    const conditions = { swell: 'medium', tide: 'mid', wind: 'calm', time: 'midday' } as const;
    const barrel: PhysicalSettings = { ...physicalSettingsFor('pool', conditions, { stage: 2, compute: 'auto' }), poolWaves: 'barrel' };
    const training = physicalSettingsFor('pool', conditions, { stage: 2, compute: 'auto' });
    const canyon = physicalSettingsFor('canyon', conditions, { stage: 2, compute: 'auto' });
    const before = surfZoneConfigFor(barrel, 5, true);
    const trainingBefore = surfZoneConfigFor(training, 5, true);
    const canyonBefore = surfZoneConfigFor(canyon, 5, true);
    try {
      expect('poolReef' in before).toBe(false);
      vi.stubGlobal('location', { search: '?poolSize=ref' });
      const ref = surfZoneConfigFor(barrel, 5, true);
      expect('poolReef' in ref).toBe(false);
      vi.stubGlobal('location', { search: '?poolSize=ref&poolReef=short' });
      const short = surfZoneConfigFor(barrel, 5, true);
      expect(short).toEqual({ ...ref, poolReef: 'short' });
      // An online room pins the size, so the switch does not reach it; nor Training, the A-frame or another spot.
      expect(surfZoneConfigFor(barrel, 5, true, { poolSize: undefined })).toEqual({ ...before, poolSize: undefined });
      expect('poolReef' in surfZoneConfigFor(barrel, 5, true, { poolSize: undefined })).toBe(false);
      expect(surfZoneConfigFor(training, 5, true)).toEqual(trainingBefore);
      expect(surfZoneConfigFor(canyon, 5, true)).toEqual(canyonBefore);
      vi.stubGlobal('location', { search: '?poolSize=ref&poolReef=short&poolBarrel=aframe' });
      expect('poolReef' in surfZoneConfigFor(barrel, 5, true)).toBe(false);
      // Without the size the switch does nothing.
      vi.stubGlobal('location', { search: '?poolReef=short' });
      expect(surfZoneConfigFor(barrel, 5, true)).toEqual(before);
      expect(surfZoneConfigFor(training, 5, true)).toEqual(trainingBefore);
      expect(surfZoneConfigFor(canyon, 5, true)).toEqual(canyonBefore);
    } finally {
      vi.unstubAllGlobals();
    }
    expect(poolRefConfig(before, undefined, false, true)).toBe(before);
  });

  // pool-look-reference step 5 (ruling 17): `?poolReach=long` takes the reference size's tube front to s 150 along the long reef.
  it('takes the reference size\'s front to s 150 with `?poolReach=long`, only with `?poolSize=ref` and the long reef (dev switch)', () => {
    expect(poolReachLong('?poolReach=long')).toBe(true);
    expect(poolReachLong('?poolReach= LONG ')).toBe(true);
    for (const search of ['', '?poolReach', '?poolReach=', '?poolReach=short', '?poolreach=long']) expect(poolReachLong(search), search).toBe(false);
    const conditions = { swell: 'medium', tide: 'mid', wind: 'calm', time: 'midday' } as const;
    const barrel: PhysicalSettings = { ...physicalSettingsFor('pool', conditions, { stage: 2, compute: 'auto' }), poolWaves: 'barrel' };
    const training = physicalSettingsFor('pool', conditions, { stage: 2, compute: 'auto' });
    const canyon = physicalSettingsFor('canyon', conditions, { stage: 2, compute: 'auto' });
    const before = surfZoneConfigFor(barrel, 5, true);
    const trainingBefore = surfZoneConfigFor(training, 5, true);
    const canyonBefore = surfZoneConfigFor(canyon, 5, true);
    try {
      expect('poolReach' in before).toBe(false);
      vi.stubGlobal('location', { search: '?poolSize=ref' });
      const ref = surfZoneConfigFor(barrel, 5, true);
      expect('poolReach' in ref).toBe(false);
      vi.stubGlobal('location', { search: '?poolSize=ref&poolReach=long' });
      expect(surfZoneConfigFor(barrel, 5, true)).toEqual({ ...ref, poolReach: 'long' });
      // An online room pins the size, so the switch does not reach it; nor Training or another spot.
      expect(surfZoneConfigFor(barrel, 5, true, { poolSize: undefined })).toEqual({ ...before, poolSize: undefined });
      expect(surfZoneConfigFor(training, 5, true)).toEqual(trainingBefore);
      expect(surfZoneConfigFor(canyon, 5, true)).toEqual(canyonBefore);
      // The short reef keeps the pool's own reach: the switch is not read with it.
      vi.stubGlobal('location', { search: '?poolSize=ref&poolReef=short&poolReach=long' });
      expect(surfZoneConfigFor(barrel, 5, true)).toEqual({ ...ref, poolReef: 'short' });
      // Without the size the switch does nothing.
      vi.stubGlobal('location', { search: '?poolReach=long' });
      expect(surfZoneConfigFor(barrel, 5, true)).toEqual(before);
      expect(surfZoneConfigFor(training, 5, true)).toEqual(trainingBefore);
      expect(surfZoneConfigFor(canyon, 5, true)).toEqual(canyonBefore);
    } finally {
      vi.unstubAllGlobals();
    }
    expect(poolRefConfig(before, undefined, false, false, true)).toBe(before);
  });

  // The DEVICE row (barrel-gpu): where the water steps and, on the GPU, what its step moves.
  it('says in the DEVICE row where the water steps, why the CPU, and the GPU step\'s traffic', () => {
    const config = { spot: 'pool', compute: 'auto', stage: 2 } as SurfZoneConfig;
    const pipeline = { deviceUploadBytes: 12 * 1024, deviceUploadMean: 30 * 1024, deviceReadbackBytes: 3682 * 1024, deviceFullWater: 0, deviceFullPlunge: 1, deviceLayouts: 0 };
    const status = (extra: Record<string, unknown>) => ({ compute: 'gpu', pipelineMs: pipeline, ...extra }) as never;
    expect(formatDevice(config, status({}))).toBe('GPU · 12 kB up (30 mean), 3,682 kB back a step · whole water 0, plunge zone 1, layout 0 in the last second');
    expect(formatDevice(config, status({ compute: 'cpu', deviceNote: 'periodic along shore, kept on the CPU (?barrelGpu=off)' })))
      .toBe('CPU · the water steps here: periodic along shore, kept on the CPU (?barrelGpu=off)');
    expect(formatDevice({ ...config, compute: 'cpu' }, status({ compute: 'cpu' }))).toBe('CPU · the water steps here: Water simulation: fast');
    expect(formatDevice(config, status({ compute: 'cpu' }))).toBe('CPU · the water steps here');
  });

  // Ruling 4's rank 1 (form-clock, 2026-11-11): the C1 formation clock's switch; the Barrel's alone; online rooms pin it.
  it('takes `?formClock=old` and `?formClock=c1` at the Barrel alone, and an online room pins the default (dev switch)', () => {
    expect(tubeFaceSwitches('?formClock=old')).toEqual({ formClock: 'old' });
    expect(tubeFaceSwitches('?formClock=C1&tubeCap=old')).toEqual({ tubeCap: 'old', formClock: 'c1' });
    for (const search of ['?formClock', '?formClock=', '?formClock=on', '?formClock=new', '?formClock=1']) expect(tubeFaceSwitches(search), search).toEqual({});
    const barrel: PhysicalSettings = { ...physicalSettingsFor('pool', { swell: 'medium', tide: 'mid', wind: 'calm', time: 'midday' }, { stage: 2, compute: 'cpu' }), poolWaves: 'barrel' };
    const training = physicalSettingsFor('pool', { swell: 'medium', tide: 'mid', wind: 'calm', time: 'midday' }, { stage: 2, compute: 'cpu' });
    try {
      expect(surfZoneConfigFor(barrel, 5, false).formClock).toBeUndefined();
      for (const value of ['old', 'c1'] as const) {
        vi.stubGlobal('location', { search: `?formClock=${value}` });
        expect(surfZoneConfigFor(barrel, 5, false).formClock).toBe(value);
        expect(surfZoneConfigFor(training, 5, false).formClock).toBeUndefined();
        expect(surfZoneConfigFor(barrel, 5, false, { formClock: undefined }).formClock).toBeUndefined();
      }
    } finally {
      vi.unstubAllGlobals();
    }
  });

  // Ruling 5 (tube-seam, 2026-11-11): the seam blend's switch and its two tuning inputs; the Barrel's alone; online rooms pin it.
  it('takes `?tubeSeam=blend` (with `?seamTau=on,full`, `?seamBand=m`) at the Barrel alone, and an online room pins the default (dev switch)', () => {
    expect(tubeFaceSwitches('?tubeSeam=blend')).toEqual({ tubeSeam: 'blend' });
    expect(tubeFaceSwitches('?tubeSeam=Blend&formClock=c1')).toEqual({ formClock: 'c1', tubeSeam: 'blend' });
    expect(tubeFaceSwitches('?tubeSeam=blend&seamTau=-0.75,0&seamBand=0.3')).toEqual({ tubeSeam: 'blend', seamTau: [-0.75, 0], seamBand: 0.3 });
    expect(tubeFaceSwitches('?tubeSeam=blend&seamTau=0,-1&seamBand=x')).toEqual({ tubeSeam: 'blend' });
    // The tuning inputs do nothing without the switch.
    for (const search of ['?tubeSeam', '?tubeSeam=', '?tubeSeam=on', '?tubeSeam=old', '?seamTau=-0.75,0', '?seamBand=0.3', '?seamTau=-0.75,0&seamBand=0.3']) expect(tubeFaceSwitches(search), search).toEqual({});
    const barrel: PhysicalSettings = { ...physicalSettingsFor('pool', { swell: 'medium', tide: 'mid', wind: 'calm', time: 'midday' }, { stage: 2, compute: 'cpu' }), poolWaves: 'barrel' };
    const training = physicalSettingsFor('pool', { swell: 'medium', tide: 'mid', wind: 'calm', time: 'midday' }, { stage: 2, compute: 'cpu' });
    try {
      const plain = surfZoneConfigFor(barrel, 5, false);
      expect(plain.tubeSeam).toBeUndefined();
      expect(plain.seamTau).toBeUndefined();
      expect(plain.seamBand).toBeUndefined();
      vi.stubGlobal('location', { search: '?tubeSeam=blend&seamTau=-0.75,0&seamBand=0.3' });
      expect(surfZoneConfigFor(barrel, 5, false)).toMatchObject({ tubeSeam: 'blend', seamTau: [-0.75, 0], seamBand: 0.3 });
      expect(surfZoneConfigFor(training, 5, false).tubeSeam).toBeUndefined();
      const room = surfZoneConfigFor(barrel, 5, false, { tubeSeam: undefined, seamTau: undefined, seamBand: undefined });
      expect(room.tubeSeam).toBeUndefined();
      expect(room.seamTau).toBeUndefined();
      expect(room.seamBand).toBeUndefined();
    } finally {
      vi.unstubAllGlobals();
    }
  });

  // Ruling 6 (wall-body, 2026-11-11): the streamline wall water's switch; read with the seam blend alone; online rooms pin it.
  // Ruling 7's step 1 (crest-line, 2026-11-11): the crest line's switch; the Barrel's alone; online rooms pin it.
  it('takes `?crestLine=sub` or `top` at the Barrel alone, and an online room pins the default (dev switch)', () => {
    expect(tubeFaceSwitches('?crestLine=sub')).toEqual({ crestLine: 'sub' });
    expect(tubeFaceSwitches('?crestLine=Sub&formClock=c1')).toEqual({ formClock: 'c1', crestLine: 'sub' });
    expect(tubeFaceSwitches('?crestLine=top')).toEqual({ crestLine: 'top' });
    for (const search of ['?crestLine', '?crestLine=', '?crestLine=on', '?crestLine=old', '?crestLine=1']) expect(tubeFaceSwitches(search), search).toEqual({});
    const barrel: PhysicalSettings = { ...physicalSettingsFor('pool', { swell: 'medium', tide: 'mid', wind: 'calm', time: 'midday' }, { stage: 2, compute: 'cpu' }), poolWaves: 'barrel' };
    const training = physicalSettingsFor('pool', { swell: 'medium', tide: 'mid', wind: 'calm', time: 'midday' }, { stage: 2, compute: 'cpu' });
    try {
      expect(surfZoneConfigFor(barrel, 5, false).crestLine).toBeUndefined();
      vi.stubGlobal('location', { search: '?crestLine=sub' });
      expect(surfZoneConfigFor(barrel, 5, false).crestLine).toBe('sub');
      expect(surfZoneConfigFor(training, 5, false).crestLine).toBeUndefined();
      expect(surfZoneConfigFor(barrel, 5, false, { crestLine: undefined }).crestLine).toBeUndefined();
    } finally {
      vi.unstubAllGlobals();
    }
  });

  // Ruling 17 (pool-look-reference step 5, 2026-11-12): the early course's switch turns the seam blend and the crest line on.
  it('takes `?tubeForm=early`, which turns `tubeSeam=blend` and `crestLine=top` on; an online room pins the default (dev switch)', () => {
    expect(tubeFaceSwitches('?tubeForm=early')).toEqual({ tubeForm: 'early', tubeSeam: 'blend', crestLine: 'top' });
    expect(tubeFaceSwitches('?tubeForm= Early &wallBody=stream')).toEqual({ tubeForm: 'early', tubeSeam: 'blend', crestLine: 'top', wallBody: 'stream' });
    expect(tubeFaceSwitches('?tubeForm=early&tubeSeam=blend&crestLine=top')).toEqual({ tubeForm: 'early', tubeSeam: 'blend', crestLine: 'top' });
    // A crest line or a course given with it is kept (`tubeFaceOf`: the course given wins).
    expect(tubeFaceSwitches('?tubeForm=early&crestLine=sub')).toEqual({ tubeForm: 'early', tubeSeam: 'blend', crestLine: 'sub' });
    expect(tubeFaceSwitches('?tubeForm=early&seamTau=-1,-0.25&seamBand=0.3')).toEqual({ tubeForm: 'early', tubeSeam: 'blend', crestLine: 'top', seamTau: [-1, -0.25], seamBand: 0.3 });
    // `old` is as it was; anything else is nothing.
    expect(tubeFaceSwitches('?tubeForm=old')).toEqual({ tubeForm: 'old' });
    for (const search of ['?tubeForm', '?tubeForm=', '?tubeForm=on', '?tubeForm=late', '?tubeform=early']) expect(tubeFaceSwitches(search), search).toEqual({});
    const barrel: PhysicalSettings = { ...physicalSettingsFor('pool', { swell: 'medium', tide: 'mid', wind: 'calm', time: 'midday' }, { stage: 2, compute: 'cpu' }), poolWaves: 'barrel' };
    const training = physicalSettingsFor('pool', { swell: 'medium', tide: 'mid', wind: 'calm', time: 'midday' }, { stage: 2, compute: 'cpu' });
    try {
      const plain = surfZoneConfigFor(barrel, 5, false);
      expect(plain.tubeForm).toBeUndefined();
      vi.stubGlobal('location', { search: '?tubeForm=early' });
      expect(surfZoneConfigFor(barrel, 5, false)).toEqual({ ...plain, tubeForm: 'early', tubeSeam: 'blend', crestLine: 'top' });
      expect(surfZoneConfigFor(training, 5, false).tubeForm).toBeUndefined();
      // An online room pins all three.
      const room = surfZoneConfigFor(barrel, 5, false, { tubeForm: undefined, tubeSeam: undefined, crestLine: undefined });
      expect(room).toEqual({ ...plain, tubeForm: undefined, tubeSeam: undefined, crestLine: undefined });
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it('takes `?wallFoot=dug` with the seam blend alone, at the Barrel alone, and an online room pins the default (ruling 21)', () => {
    expect(tubeFaceSwitches('?wallFoot=dug')).toEqual({});
    expect(tubeFaceSwitches('?tubeSeam=blend&wallFoot=dug')).toEqual({ tubeSeam: 'blend', wallFoot: 'dug' });
    expect(tubeFaceSwitches('?tubeForm=early&loftMesh=arc&wallFoot= Dug ')).toEqual({ tubeForm: 'early', tubeSeam: 'blend', crestLine: 'top', loftMesh: 'arc', wallFoot: 'dug' });
    for (const search of ['?tubeSeam=blend&wallFoot', '?tubeSeam=blend&wallFoot=', '?tubeSeam=blend&wallFoot=on', '?tubeSeam=blend&wallfoot=dug']) expect(tubeFaceSwitches(search), search).toEqual({ tubeSeam: 'blend' });
    const barrel: PhysicalSettings = { ...physicalSettingsFor('pool', { swell: 'medium', tide: 'mid', wind: 'calm', time: 'midday' }, { stage: 2, compute: 'cpu' }), poolWaves: 'barrel' };
    const training = physicalSettingsFor('pool', { swell: 'medium', tide: 'mid', wind: 'calm', time: 'midday' }, { stage: 2, compute: 'cpu' });
    try {
      vi.stubGlobal('location', { search: '?tubeSeam=blend' });
      const blend = surfZoneConfigFor(barrel, 5, false);
      expect(blend.wallFoot).toBeUndefined();
      vi.stubGlobal('location', { search: '?tubeSeam=blend&wallFoot=dug' });
      expect(surfZoneConfigFor(barrel, 5, false)).toEqual({ ...blend, wallFoot: 'dug' });
      expect(surfZoneConfigFor(training, 5, false).wallFoot).toBeUndefined();
      const room = surfZoneConfigFor(barrel, 5, false, { tubeSeam: undefined, wallFoot: undefined });
      expect(room.wallFoot).toBeUndefined();
      expect(room.tubeSeam).toBeUndefined();
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it('takes `?loftMesh=arc` at the Barrel alone, and an online room pins the default (dev switch; ruling 18\'s build 2)', () => {
    expect(tubeFaceSwitches('?loftMesh=arc')).toEqual({ loftMesh: 'arc' });
    expect(tubeFaceSwitches('?tubeForm=early&anchorLine=smooth&loftMesh= Arc ')).toEqual({ tubeForm: 'early', tubeSeam: 'blend', crestLine: 'top', anchorLine: 'smooth', loftMesh: 'arc' });
    for (const search of ['?loftMesh', '?loftMesh=', '?loftMesh=on', '?loftMesh=old', '?loftmesh=arc']) expect(tubeFaceSwitches(search), search).toEqual({});
    const barrel: PhysicalSettings = { ...physicalSettingsFor('pool', { swell: 'medium', tide: 'mid', wind: 'calm', time: 'midday' }, { stage: 2, compute: 'cpu' }), poolWaves: 'barrel' };
    const training = physicalSettingsFor('pool', { swell: 'medium', tide: 'mid', wind: 'calm', time: 'midday' }, { stage: 2, compute: 'cpu' });
    try {
      const plain = surfZoneConfigFor(barrel, 5, false);
      expect(plain.loftMesh).toBeUndefined();
      vi.stubGlobal('location', { search: '?loftMesh=arc' });
      expect(surfZoneConfigFor(barrel, 5, false)).toEqual({ ...plain, loftMesh: 'arc' });
      expect(surfZoneConfigFor(training, 5, false).loftMesh).toBeUndefined();
      const room = surfZoneConfigFor(barrel, 5, false, { loftMesh: undefined });
      expect(room).toEqual({ ...plain, loftMesh: undefined });
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it('takes `?anchorLine=smooth` at the Barrel alone, and an online room pins the default (dev switch; ruling 18\'s build 1)', () => {
    expect(tubeFaceSwitches('?anchorLine=smooth')).toEqual({ anchorLine: 'smooth' });
    expect(tubeFaceSwitches('?tubeForm=early&anchorLine= Smooth ')).toEqual({ tubeForm: 'early', tubeSeam: 'blend', crestLine: 'top', anchorLine: 'smooth' });
    for (const search of ['?anchorLine', '?anchorLine=', '?anchorLine=on', '?anchorLine=old', '?anchorline=smooth']) expect(tubeFaceSwitches(search), search).toEqual({});
    // `?tubeForm=early` alone is as it was: the switch adds nothing by itself.
    expect(tubeFaceSwitches('?tubeForm=early')).toEqual({ tubeForm: 'early', tubeSeam: 'blend', crestLine: 'top' });
    const barrel: PhysicalSettings = { ...physicalSettingsFor('pool', { swell: 'medium', tide: 'mid', wind: 'calm', time: 'midday' }, { stage: 2, compute: 'cpu' }), poolWaves: 'barrel' };
    const training = physicalSettingsFor('pool', { swell: 'medium', tide: 'mid', wind: 'calm', time: 'midday' }, { stage: 2, compute: 'cpu' });
    try {
      const plain = surfZoneConfigFor(barrel, 5, false);
      expect(plain.anchorLine).toBeUndefined();
      vi.stubGlobal('location', { search: '?tubeForm=early&anchorLine=smooth' });
      expect(surfZoneConfigFor(barrel, 5, false)).toEqual({ ...plain, tubeForm: 'early', tubeSeam: 'blend', crestLine: 'top', anchorLine: 'smooth' });
      expect(surfZoneConfigFor(training, 5, false).anchorLine).toBeUndefined();
      const room = surfZoneConfigFor(barrel, 5, false, { tubeForm: undefined, tubeSeam: undefined, crestLine: undefined, anchorLine: undefined });
      expect(room).toEqual({ ...plain, tubeForm: undefined, tubeSeam: undefined, crestLine: undefined, anchorLine: undefined });
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it('takes `?wallBody=stream` with `?tubeSeam=blend` alone, at the Barrel alone, and an online room pins the default (dev switch)', () => {
    expect(tubeFaceSwitches('?tubeSeam=blend&wallBody=stream')).toEqual({ tubeSeam: 'blend', wallBody: 'stream' });
    expect(tubeFaceSwitches('?wallBody=Stream&tubeSeam=blend&formClock=c1')).toEqual({ formClock: 'c1', tubeSeam: 'blend', wallBody: 'stream' });
    for (const search of ['?wallBody=stream', '?wallBody', '?wallBody=on&tubeSeam=blend', '?wallBody=old&tubeSeam=blend']) expect('wallBody' in tubeFaceSwitches(search), search).toBe(false);
    const barrel: PhysicalSettings = { ...physicalSettingsFor('pool', { swell: 'medium', tide: 'mid', wind: 'calm', time: 'midday' }, { stage: 2, compute: 'cpu' }), poolWaves: 'barrel' };
    const training = physicalSettingsFor('pool', { swell: 'medium', tide: 'mid', wind: 'calm', time: 'midday' }, { stage: 2, compute: 'cpu' });
    try {
      expect(surfZoneConfigFor(barrel, 5, false).wallBody).toBeUndefined();
      vi.stubGlobal('location', { search: '?tubeSeam=blend&wallBody=stream' });
      expect(surfZoneConfigFor(barrel, 5, false)).toMatchObject({ tubeSeam: 'blend', wallBody: 'stream' });
      expect(surfZoneConfigFor(training, 5, false).wallBody).toBeUndefined();
      const room = surfZoneConfigFor(barrel, 5, false, { tubeSeam: undefined, seamTau: undefined, seamBand: undefined, wallBody: undefined });
      expect(room.tubeSeam).toBeUndefined();
      expect(room.wallBody).toBeUndefined();
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it('takes `?afterTube=roller` at the Barrel alone, and an online room pins the default (dev switch)', () => {
    expect(tubeFaceSwitches('?afterTube=roller')).toEqual({ afterTube: 'roller' });
    expect(tubeFaceSwitches('?afterTube=Roller&tubeSeam=blend')).toEqual({ tubeSeam: 'blend', afterTube: 'roller' });
    for (const search of ['', '?afterTube', '?afterTube=on', '?afterTube=old']) expect('afterTube' in tubeFaceSwitches(search), search).toBe(false);
    const barrel: PhysicalSettings = { ...physicalSettingsFor('pool', { swell: 'medium', tide: 'mid', wind: 'calm', time: 'midday' }, { stage: 2, compute: 'cpu' }), poolWaves: 'barrel' };
    const training = physicalSettingsFor('pool', { swell: 'medium', tide: 'mid', wind: 'calm', time: 'midday' }, { stage: 2, compute: 'cpu' });
    try {
      expect(surfZoneConfigFor(barrel, 5, false).afterTube).toBeUndefined();
      vi.stubGlobal('location', { search: '?afterTube=roller' });
      expect(surfZoneConfigFor(barrel, 5, false).afterTube).toBe('roller');
      expect(surfZoneConfigFor(training, 5, false).afterTube).toBeUndefined();
      expect(surfZoneConfigFor(barrel, 5, false, { afterTube: undefined }).afterTube).toBeUndefined();
    } finally {
      vi.unstubAllGlobals();
    }
  });

  // Ruling 3's switches (pool-tube-track, 2026-11-05): each piece's A/B alone; the Barrel's alone; online rooms pin them.
  it('takes ruling 3\'s switches at the Barrel alone, and an online room pins their defaults (dev switches)', () => {
    expect(tubeFaceSwitches('?tubeTrack=on')).toEqual({ tubeTrack: 'on' });
    expect(tubeFaceSwitches('?tubeInertia=OLD&tubeRetire=old')).toEqual({ tubeInertia: 'old', tubeRetire: 'old' });
    // Step 2 of the surfer track: `?tubeInertia=path` keeps the path rule under `?wallBody=stream`.
    expect(tubeFaceSwitches('?tubeInertia=Path')).toEqual({ tubeInertia: 'path' });
    // The smooth wall, the buoyancy and the drop rule are opt-in: `=on` turns each on; `=old` and anything else leave them off.
    expect(tubeFaceSwitches('?tubeBuoy=ON&tubeDrop=on&tubeCap=old')).toEqual({ tubeCap: 'old', tubeBuoy: 'on', tubeDrop: 'on' });
    for (const search of ['?tubeTrack=old', '?tubeTrack=new', '?tubeInertia', '?tubeRetire=1', '?tubeBuoy=old', '?tubeDrop=', '?tubeDrop=old']) expect(tubeFaceSwitches(search), search).toEqual({});
    const barrel: PhysicalSettings = { ...physicalSettingsFor('pool', { swell: 'medium', tide: 'mid', wind: 'calm', time: 'midday' }, { stage: 2, compute: 'cpu' }), poolWaves: 'barrel' };
    const training = physicalSettingsFor('pool', { swell: 'medium', tide: 'mid', wind: 'calm', time: 'midday' }, { stage: 2, compute: 'cpu' });
    const keys = (c: Record<string, unknown>) => [c.tubeTrack, c.tubeInertia, c.tubeRetire, c.tubeBuoy, c.tubeDrop];
    try {
      expect(keys(surfZoneConfigFor(barrel, 5, false) as never)).toEqual([undefined, undefined, undefined, undefined, undefined]);
      vi.stubGlobal('location', { search: '?tubeTrack=on&tubeInertia=old&tubeRetire=old&tubeBuoy=on&tubeDrop=on' });
      expect(surfZoneConfigFor(barrel, 5, false)).toMatchObject({ tubeTrack: 'on', tubeInertia: 'old', tubeRetire: 'old', tubeBuoy: 'on', tubeDrop: 'on' });
      expect(keys(surfZoneConfigFor(training, 5, false) as never)).toEqual([undefined, undefined, undefined, undefined, undefined]);
      const online = surfZoneConfigFor(barrel, 5, false, { tubeTrack: undefined, tubeInertia: undefined, tubeRetire: undefined, tubeBuoy: undefined, tubeDrop: undefined });
      expect(keys(online as never)).toEqual([undefined, undefined, undefined, undefined, undefined]);
    } finally {
      vi.unstubAllGlobals();
    }
  });

  // The `?canyonBed=old` dev switch (the reef bed, 2026-10-22; repointed by canyon-b, 2026-11-01): main's Canyon from before
  // version B (the reef with a beach peak either side), carried in the config, so the worker builds that bed and the
  // seabed is drawn from it; absent or anything else, today's (version B).
  it('reads the Canyon\'s steep pocket switch: on, or its foam limit alone; version B only, and never from a room', () => {
    expect(canyonPocketSwitch('?canyonPocket=on')).toEqual({ canyonPocket: 'on' });
    expect(canyonPocketSwitch('?canyonPocket=CAP')).toEqual({ canyonPocket: 'cap' });
    for (const search of ['', '?canyonPocket', '?canyonPocket=', '?canyonPocket=off', '?canyonPocket=true']) expect(canyonPocketSwitch(search), search).toEqual({});
    const canyon = physicalSettingsFor('canyon', { swell: 'practice', tide: 'mid', wind: 'calm', time: 'midday' }, { stage: 2, compute: 'cpu' });
    const pool = physicalSettingsFor('pool', { swell: 'medium', tide: 'mid', wind: 'calm', time: 'midday' }, { stage: 2, compute: 'cpu' });
    try {
      vi.stubGlobal('location', { search: '?canyonWaves=true&canyonPocket=on' });
      expect(surfZoneConfigFor(canyon, 1, true).canyonPocket).toBe('on');
      expect(surfZoneConfigFor(pool, 1, true).canyonPocket).toBeUndefined();
      // `?pocketBand=old`: the drawn foam's lower edge left as today's, for A/Bs; a room's sea drops it too.
      expect(surfZoneConfigFor(canyon, 1, true).pocketBand).toBeUndefined();
      vi.stubGlobal('location', { search: '?canyonWaves=true&canyonPocket=on&pocketBand=old' });
      expect(surfZoneConfigFor(canyon, 1, true).pocketBand).toBe('old');
      expect(surfZoneConfigFor(canyon, 1, true, { canyonPocket: undefined, pocketBand: undefined }).pocketBand).toBeUndefined();
      vi.stubGlobal('location', { search: '?canyonWaves=true&canyonPocket=on' });
      // A room's sea overrides it away, as it does every dev switch.
      expect(surfZoneConfigFor(canyon, 1, true, { canyonBed: 'reef', canyonPocket: undefined }).canyonPocket).toBeUndefined();
      // Today's Canyon (version C) has no such arms: the switch does nothing there.
      vi.stubGlobal('location', { search: '?canyonPocket=on' });
      expect(surfZoneConfigFor(canyon, 1, true).canyonPocket).toBeUndefined();
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it('runs the Canyon\'s old bed with `?canyonBed=old` (a dev switch), and the reef bed otherwise', () => {
    expect(canyonBedSwitch('?canyonBed=old')).toEqual({ canyonBed: 'old' });
    for (const search of ['', '?canyonBed', '?canyonBed=', '?canyonBed=reef', '?canyonBed=OLD']) expect(canyonBedSwitch(search), search).toEqual({});
    const medium = physicalSettingsFor('canyon', { swell: 'medium', tide: 'mid', wind: 'calm', time: 'midday' }, { stage: 2, compute: 'cpu' });
    try {
      vi.stubGlobal('location', { search: '?canyonBed=old' });
      expect(surfZoneConfigFor(medium, 5, false).canyonBed).toBe('old');
      // A config that fixes the bed (an online room's: the reef bed on every client) keeps it.
      expect(surfZoneConfigFor(medium, 5, false, { canyonBed: 'reef' }).canyonBed).toBe('reef');
      vi.stubGlobal('location', { search: '' });
      expect(surfZoneConfigFor(medium, 5, false).canyonBed).toBeUndefined();
    } finally {
      vi.unstubAllGlobals();
    }
  });

  // The `?canyonWaves` dev switch (the owner, 2026-11-05: "an option like ?canyonwaves=true to allow me to use the previous
  // waves"): 'true' or 'b', version B (the waves version C replaced); 'a' or 'old', version A; either spelling of the name;
  // `?canyonBed` wins over it, it over `?canyonRamp`; an online room's config fixes the default.
  it('brings back the Canyon\'s previous waves with `?canyonWaves=true` (a dev switch), and keeps the default otherwise', () => {
    for (const search of ['?canyonWaves=true', '?canyonwaves=true', '?canyonWaves=TRUE', '?canyonWaves=b', '?canyonWaves=true&canyonRamp=half']) {
      expect(canyonBedSwitch(search), search).toEqual({ canyonBed: 'b' });
    }
    for (const search of ['?canyonWaves=a', '?canyonwaves=old']) expect(canyonBedSwitch(search), search).toEqual({ canyonBed: 'old' });
    expect(canyonBedSwitch('?canyonBed=old&canyonWaves=true')).toEqual({ canyonBed: 'old' });
    for (const search of ['?canyonWaves', '?canyonWaves=', '?canyonWaves=false', '?canyonWaves=c']) expect(canyonBedSwitch(search), search).toEqual({});
    const medium = physicalSettingsFor('canyon', { swell: 'medium', tide: 'mid', wind: 'calm', time: 'midday' }, { stage: 2, compute: 'cpu' });
    try {
      vi.stubGlobal('location', { search: '?canyonwaves=true' });
      expect(surfZoneConfigFor(medium, 5, false).canyonBed).toBe('b');
      expect(surfZoneConfigFor(medium, 5, false, { canyonBed: 'reef' }).canyonBed).toBe('reef');
    } finally {
      vi.unstubAllGlobals();
    }
  });

  // The `?canyonRamp=half` dev switch (canyon-c, 2026-11-04: the water-physics advisor's option (b), the owner's call):
  // today's Canyon with its bank's edge ramp halved, as the 'half' layout, so the worker builds that bed and its own take-off
  // and starts; `?canyonBed=b` or `=old` win over it; an online room's config fixes the default.
  it('halves the Canyon bank\'s edge ramp with `?canyonRamp=half` (a dev switch), and keeps the default otherwise', () => {
    expect(canyonBedSwitch('?canyonRamp=half')).toEqual({ canyonBed: 'half' });
    expect(canyonBedSwitch('?canyonRamp=HALF')).toEqual({ canyonBed: 'half' });
    expect(canyonBedSwitch('?canyonBed=b&canyonRamp=half')).toEqual({ canyonBed: 'b' });
    expect(canyonBedSwitch('?canyonBed=half')).toEqual({});
    for (const search of ['', '?canyonRamp', '?canyonRamp=', '?canyonRamp=full', '?canyonRamp=0.5']) expect(canyonBedSwitch(search), search).toEqual({});
    const medium = physicalSettingsFor('canyon', { swell: 'medium', tide: 'mid', wind: 'calm', time: 'midday' }, { stage: 2, compute: 'cpu' });
    try {
      vi.stubGlobal('location', { search: '?canyonRamp=half' });
      expect(surfZoneConfigFor(medium, 5, false).canyonBed).toBe('half');
      expect(surfZoneConfigFor(medium, 5, false, { canyonBed: 'reef' }).canyonBed).toBe('reef');
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it('starts the rider `?startAlong=<m>` along the shore from the take-off (a dev switch), and at the spot\'s own place otherwise', () => {
    expect(startAlongSwitch('?startAlong=8')).toEqual({ startAlong: 8 });
    expect(startAlongSwitch('?startAlong=-2.5')).toEqual({ startAlong: -2.5 });
    for (const search of ['', '?startAlong', '?startAlong=', '?startAlong=far', '?startAlong=Infinity']) expect(startAlongSwitch(search), search).toEqual({});
    const tube = physicalSettingsFor('pool', { swell: 'big', tide: 'mid', wind: 'calm', time: 'midday', waves: 'peeling' }, { stage: 2, compute: 'cpu' });
    try {
      vi.stubGlobal('location', { search: '?tubeRun=on&startAlong=8' });
      const compared = surfZoneConfigFor(tube, 5, false);
      // Nearer the break by 8 m, and no nearer to the beach.
      expect([rideLineupAlong(compared), rideLineupOffset(compared)]).toEqual([8, 13]);
      vi.stubGlobal('location', { search: '?tubeRun=on' });
      const own = surfZoneConfigFor(tube, 5, false);
      expect(own).not.toHaveProperty('startAlong');
      expect([rideLineupAlong(own), rideLineupOffset(own)]).toEqual([TUBE_RUN.start, 13]);
    } finally { vi.unstubAllGlobals(); }
    expect(rideLineupAlong({ spot: 'canyon', startAlong: 0 })).toBe(0);
  });

  // The `?canyonStart=old` dev switch (2026-11-08): the Canyon's rider at its take-off, as before the start moved 10 m left.
  it('starts the Canyon rider at its take-off with `?canyonStart=old` (a dev switch), and 10 m screen-left of it otherwise', () => {
    expect(canyonStartSwitch('?canyonStart=old')).toEqual({ canyonStart: 'old' });
    for (const search of ['', '?canyonStart', '?canyonStart=new']) expect(canyonStartSwitch(search), search).toEqual({});
    expect(rideLineupAlong({ spot: 'canyon' })).toBe(-10);
    expect(rideLineupAlong({ spot: 'canyon', canyonStart: 'old' })).toBe(0);
    expect(rideLineupAlong({ spot: 'pool' })).toBe(0);
    // `along`: 15 m further along the wave (-x) on the straight map on Medium, no nearer to the beach; on Small and Big, and on every other map and spot, today's.
    expect(canyonStartSwitch('?canyonStart=along')).toEqual({ canyonStart: 'along' });
    const straight = { spot: 'canyon', canyonBed: 'b', canyonLine: 'reef' } as const, along = { ...straight, canyonStart: 'along' } as const;
    for (const [height, further] of [[0.6, 0], [0.9, 0], [1.15, 7.5], [1.4, 15], [1.9, 7.5], [2.4, 0], [3, 0]]) {
      expect(rideLineupAlong({ ...straight, significantHeight: height }) - rideLineupAlong({ ...along, significantHeight: height }), `${height}`).toBeCloseTo(further, 9);
      expect(rideLineupOffset({ ...along, significantHeight: height }), `${height}`).toBe(rideLineupOffset({ ...straight, significantHeight: height }));
    }
    expect(rideLineupAlong({ spot: 'canyon', canyonStart: 'along' })).toBe(-10);
    expect(rideLineupAlong({ spot: 'pool', canyonStart: 'along' })).toBe(0);
    const conditions = { swell: 'medium', tide: 'mid', wind: 'calm', time: 'midday' } as const;
    try {
      vi.stubGlobal('location', { search: '?canyonStart=old' });
      expect(surfZoneConfigFor(physicalSettingsFor('canyon', conditions, { stage: 2, compute: 'cpu' }), 5, false).canyonStart).toBe('old');
      expect(surfZoneConfigFor(physicalSettingsFor('pool', conditions, { stage: 2, compute: 'cpu' }), 5, false).canyonStart).toBeUndefined();
      expect(surfZoneConfigFor(physicalSettingsFor('canyon', conditions, { stage: 2, compute: 'cpu' }), 5, false, { canyonStart: undefined }).canyonStart).toBeUndefined();
    } finally {
      vi.unstubAllGlobals();
    }
  });

  // The `?canyonJoin=zone` dev switch (canyon-c, 2026-11-04): version C's bank passing its breaking age by its take-off zone
  // (the branch's head at ca567450) in place of its bed, carried in the config to the worker at the Canyon only; online
  // rooms run the default.
  it('passes the Canyon bank\'s breaking age by its take-off zone with `?canyonJoin=zone` (a dev switch), and by its bed otherwise', () => {
    expect(canyonJoinSwitch('?canyonJoin=zone')).toEqual({ canyonJoin: 'zone' });
    expect(canyonJoinSwitch('?canyonJoin=ZONE')).toEqual({ canyonJoin: 'zone' });
    for (const search of ['', '?canyonJoin', '?canyonJoin=', '?canyonJoin=bed', '?canyonJoin=0']) expect(canyonJoinSwitch(search), search).toEqual({});
    const conditions = { swell: 'medium', tide: 'mid', wind: 'calm', time: 'midday' } as const;
    try {
      vi.stubGlobal('location', { search: '?canyonJoin=zone' });
      expect(surfZoneConfigFor(physicalSettingsFor('canyon', conditions, { stage: 2, compute: 'cpu' }), 5, false).canyonJoin).toBe('zone');
      expect(surfZoneConfigFor(physicalSettingsFor('pool', conditions, { stage: 2, compute: 'cpu' }), 5, false).canyonJoin).toBeUndefined();
      expect(surfZoneConfigFor(physicalSettingsFor('canyon', conditions, { stage: 2, compute: 'cpu' }), 5, false, { canyonJoin: undefined }).canyonJoin).toBeUndefined();
    } finally {
      vi.unstubAllGlobals();
    }
  });

  // The `?canyonBeachLook=off` dev switch (canyon-beach-look): the Canyon's beach peaks drawn as the solver breaks them,
  // carried in the config to the worker at the Canyon only; online rooms run the default.
  it('draws the Canyon beach peaks as the solver breaks them with `?canyonBeachLook=off` (a dev switch), and as the reef otherwise', () => {
    expect(canyonBeachLookSwitch('?canyonBeachLook=off')).toEqual({ canyonBeachLook: false });
    for (const search of ['', '?canyonBeachLook', '?canyonBeachLook=on', '?canyonBeachLook=0']) expect(canyonBeachLookSwitch(search), search).toEqual({});
    const conditions = { swell: 'medium', tide: 'mid', wind: 'calm', time: 'midday' } as const;
    try {
      vi.stubGlobal('location', { search: '?canyonBeachLook=off' });
      expect(surfZoneConfigFor(physicalSettingsFor('canyon', conditions, { stage: 2, compute: 'cpu' }), 5, false).canyonBeachLook).toBe(false);
      expect(surfZoneConfigFor(physicalSettingsFor('pool', conditions, { stage: 2, compute: 'cpu' }), 5, false).canyonBeachLook).toBeUndefined();
      expect(surfZoneConfigFor(physicalSettingsFor('canyon', conditions, { stage: 2, compute: 'cpu' }), 5, false, { canyonBeachLook: undefined }).canyonBeachLook).toBeUndefined();
    } finally {
      vi.unstubAllGlobals();
    }
  });

  // The `?stroke=old` dev switch (canyon-catch, 2026-10-29): every spot's paddler with hands broadside to water that
  // outruns them, as before, carried in the config to the worker; anything else leaves the default (the feathering hand).
  it('paddles with the stroke as before canyon-catch with `?stroke=old` (a dev switch), and today\'s otherwise', () => {
    expect(strokeSwitch('?stroke=old')).toEqual({ stroke: 'old' });
    expect(strokeSwitch('?stroke=OLD')).toEqual({ stroke: 'old' });
    for (const search of ['', '?stroke', '?stroke=', '?stroke=feather', '?stroke=new']) expect(strokeSwitch(search), search).toEqual({});
    const conditions = { swell: 'medium', tide: 'mid', wind: 'calm', time: 'midday' } as const;
    try {
      vi.stubGlobal('location', { search: '?stroke=old' });
      for (const spot of ['pool', 'canyon'] as const) {
        expect(surfZoneConfigFor(physicalSettingsFor(spot, conditions, { stage: 2, compute: 'cpu' }), 5, false).stroke, spot).toBe('old');
      }
      // An online room's config fixes it: the default on every client.
      expect(surfZoneConfigFor(physicalSettingsFor('canyon', conditions, { stage: 2, compute: 'cpu' }), 5, false, { stroke: undefined }).stroke).toBeUndefined();
      vi.stubGlobal('location', { search: '' });
      expect(surfZoneConfigFor(physicalSettingsFor('canyon', conditions, { stage: 2, compute: 'cpu' }), 5, false).stroke).toBeUndefined();
    } finally {
      vi.unstubAllGlobals();
    }
  });

  // The `?flowW=kinematic` dev switch (3.9g): every spot's bodies feel the kinematic upward flow, opt-in; an online
  // room's config fixes the default.
  it('feels the kinematic upward flow with `?flowW=kinematic` (an opt-in dev switch), and the default otherwise', () => {
    expect(flowWSwitch('?flowW=kinematic')).toEqual({ flowW: 'kinematic' });
    expect(flowWSwitch('?flowW=Kinematic')).toEqual({ flowW: 'kinematic' });
    for (const search of ['', '?flowW', '?flowW=', '?flowW=on', '?flowW=old', '?surfaceMotion=old']) expect(flowWSwitch(search), search).toEqual({});
    const conditions = { swell: 'medium', tide: 'mid', wind: 'calm', time: 'midday' } as const;
    try {
      vi.stubGlobal('location', { search: '?flowW=kinematic' });
      for (const spot of ['pool', 'canyon'] as const) {
        expect(surfZoneConfigFor(physicalSettingsFor(spot, conditions, { stage: 2, compute: 'cpu' }), 5, false).flowW, spot).toBe('kinematic');
      }
      expect(surfZoneConfigFor(physicalSettingsFor('canyon', conditions, { stage: 2, compute: 'cpu' }), 5, false, { flowW: undefined }).flowW).toBeUndefined();
      vi.stubGlobal('location', { search: '' });
      expect(surfZoneConfigFor(physicalSettingsFor('canyon', conditions, { stage: 2, compute: 'cpu' }), 5, false).flowW).toBeUndefined();
    } finally {
      vi.unstubAllGlobals();
    }
  });

  // The `?surfaceMotion=old` dev switch (popup-moving-face, 2026-10-29): every spot's bodies sample the sea's surface held
  // still through their step, as before, carried in the config to the worker; anything else leaves the default (moving).
  it('holds the sea\'s surface still through the bodies\' step with `?surfaceMotion=old` (a dev switch), and moves it otherwise', () => {
    expect(surfaceMotionSwitch('?surfaceMotion=old')).toEqual({ surfaceMotion: 'old' });
    expect(surfaceMotionSwitch('?surfaceMotion=OLD')).toEqual({ surfaceMotion: 'old' });
    for (const search of ['', '?surfaceMotion', '?surfaceMotion=', '?surfaceMotion=new', '?stroke=old']) expect(surfaceMotionSwitch(search), search).toEqual({});
    const conditions = { swell: 'medium', tide: 'mid', wind: 'calm', time: 'midday' } as const;
    try {
      vi.stubGlobal('location', { search: '?surfaceMotion=old' });
      for (const spot of ['pool', 'canyon'] as const) {
        expect(surfZoneConfigFor(physicalSettingsFor(spot, conditions, { stage: 2, compute: 'cpu' }), 5, false).surfaceMotion, spot).toBe('old');
      }
      // An online room's config fixes it: the default on every client.
      expect(surfZoneConfigFor(physicalSettingsFor('canyon', conditions, { stage: 2, compute: 'cpu' }), 5, false, { surfaceMotion: undefined }).surfaceMotion).toBeUndefined();
      vi.stubGlobal('location', { search: '' });
      expect(surfZoneConfigFor(physicalSettingsFor('canyon', conditions, { stage: 2, compute: 'cpu' }), 5, false).surfaceMotion).toBeUndefined();
    } finally {
      vi.unstubAllGlobals();
    }
  });

  // The `?duckDrawn=old` dev switch (duck-drawn, 2026-10-31): the page's own two-body duck-dive drawn as before; drawing
  // only, so nothing goes to the sea's config.
  it('draws the two-body duck-dive as before with `?duckDrawn=old` (a dev switch), and as the dive otherwise', () => {
    expect(duckDrawnOld('?duckDrawn=old')).toBe(true);
    expect(duckDrawnOld('?duckDrawn=OLD')).toBe(true);
    for (const search of ['', '?duckDrawn', '?duckDrawn=', '?duckDrawn=new', '?duckBody=old']) expect(duckDrawnOld(search), search).toBe(false);
  });

  // The `?spraySheet=off` dev switch (spray-sheet, 2026-10-30): the boards' spray as drops at once, carried in the config
  // to the worker; anything else leaves the default (the curtain that tears into them).
  it('throws the boards\' spray as drops at once with `?spraySheet=off` (a dev switch), and as a curtain otherwise', () => {
    expect(spraySheetSwitch('?spraySheet=off')).toEqual({ spraySheet: 'off' });
    expect(spraySheetSwitch('?spraySheet=OFF')).toEqual({ spraySheet: 'off' });
    for (const search of ['', '?spraySheet', '?spraySheet=', '?spraySheet=on', '?boardSpray=off']) expect(spraySheetSwitch(search), search).toEqual({});
    const conditions = { swell: 'medium', tide: 'mid', wind: 'calm', time: 'midday' } as const;
    try {
      vi.stubGlobal('location', { search: '?spraySheet=off' });
      for (const spot of ['pool', 'canyon'] as const) {
        expect(surfZoneConfigFor(physicalSettingsFor(spot, conditions, { stage: 2, compute: 'cpu' }), 5, false).spraySheet, spot).toBe('off');
      }
      // An online room's config fixes it: the default on every client.
      expect(surfZoneConfigFor(physicalSettingsFor('canyon', conditions, { stage: 2, compute: 'cpu' }), 5, false, { spraySheet: undefined }).spraySheet).toBeUndefined();
      vi.stubGlobal('location', { search: '' });
      expect(surfZoneConfigFor(physicalSettingsFor('canyon', conditions, { stage: 2, compute: 'cpu' }), 5, false).spraySheet).toBeUndefined();
    } finally {
      vi.unstubAllGlobals();
    }
  });

  // The `?boardSpray=off` dev switch (board-spray, 2026-10-29): no spray off the boards, carried in the config to the
  // worker; anything else leaves the default (the sheets off the rails and tail).
  it('throws no spray off the boards with `?boardSpray=off` (a dev switch), and throws it otherwise', () => {
    expect(boardSpraySwitch('?boardSpray=off')).toEqual({ boardSpray: 'off' });
    expect(boardSpraySwitch('?boardSpray=OFF')).toEqual({ boardSpray: 'off' });
    // `?boardSpray=old` (spray-rework, 2026-10-31): #171's spray, the worker's round drops and the clear curtain.
    expect(boardSpraySwitch('?boardSpray=old')).toEqual({ boardSpray: 'old' });
    expect(boardSpraySwitch('?boardSpray=OLD')).toEqual({ boardSpray: 'old' });
    for (const search of ['', '?boardSpray', '?boardSpray=', '?boardSpray=on', '?froth=old']) expect(boardSpraySwitch(search), search).toEqual({});
    const conditions = { swell: 'medium', tide: 'mid', wind: 'calm', time: 'midday' } as const;
    try {
      vi.stubGlobal('location', { search: '?boardSpray=off' });
      for (const spot of ['pool', 'canyon'] as const) {
        expect(surfZoneConfigFor(physicalSettingsFor(spot, conditions, { stage: 2, compute: 'cpu' }), 5, false).boardSpray, spot).toBe('off');
      }
      // An online room's config fixes it: the default on every client.
      expect(surfZoneConfigFor(physicalSettingsFor('canyon', conditions, { stage: 2, compute: 'cpu' }), 5, false, { boardSpray: undefined }).boardSpray).toBeUndefined();
      vi.stubGlobal('location', { search: '' });
      expect(surfZoneConfigFor(physicalSettingsFor('canyon', conditions, { stage: 2, compute: 'cpu' }), 5, false).boardSpray).toBeUndefined();
    } finally {
      vi.unstubAllGlobals();
    }
  });

  // The `?snapRecentre=old` dev switch (snap-recentre, 2026-11-06): every spot's rider leaving the weight over the tail
  // after Snap, as before; anything else, and an online room, leave the default (the weight centred again).
  it('leaves the weight over the tail after Snap with `?snapRecentre=old` (a dev switch), and centres it otherwise', () => {
    expect(snapRecentreSwitch('?snapRecentre=old')).toEqual({ snapRecentre: 'old' });
    expect(snapRecentreSwitch('?snapRecentre=OLD')).toEqual({ snapRecentre: 'old' });
    for (const search of ['', '?snapRecentre', '?snapRecentre=', '?snapRecentre=on', '?snap=off']) expect(snapRecentreSwitch(search), search).toEqual({});
    const conditions = { swell: 'medium', tide: 'mid', wind: 'calm', time: 'midday' } as const;
    try {
      vi.stubGlobal('location', { search: '?snapRecentre=old' });
      for (const spot of ['pool', 'canyon'] as const) {
        expect(surfZoneConfigFor(physicalSettingsFor(spot, conditions, { stage: 2, compute: 'cpu' }), 5, false).snapRecentre, spot).toBe('old');
      }
      expect(surfZoneConfigFor(physicalSettingsFor('canyon', conditions, { stage: 2, compute: 'cpu' }), 5, false, { snapRecentre: undefined }).snapRecentre).toBeUndefined();
      vi.stubGlobal('location', { search: '' });
      expect(surfZoneConfigFor(physicalSettingsFor('canyon', conditions, { stage: 2, compute: 'cpu' }), 5, false).snapRecentre).toBeUndefined();
    } finally {
      vi.unstubAllGlobals();
    }
  });

  // The `?snapUpturn=old` dev switch (snap-upturn, 2026-11-08): with `?snapPivot=lean`, every spot's rider leaning a Snap
  // up the face as far as a top turn, as before; anything else, and an online room, leave the default (the steer's rail).
  it('leans a Snap up the face as far as a top turn with `?snapUpturn=old` (a dev switch), and the steer\'s rail otherwise', () => {
    expect(snapUpturnSwitch('?snapUpturn=old')).toEqual({ snapUpturn: 'old' });
    expect(snapUpturnSwitch('?snapUpturn=OLD')).toEqual({ snapUpturn: 'old' });
    for (const search of ['', '?snapUpturn', '?snapUpturn=', '?snapUpturn=on', '?snapPivot=lean']) expect(snapUpturnSwitch(search), search).toEqual({});
    const conditions = { swell: 'medium', tide: 'mid', wind: 'calm', time: 'midday' } as const;
    try {
      vi.stubGlobal('location', { search: '?snapUpturn=old' });
      for (const spot of ['pool', 'canyon'] as const) {
        expect(surfZoneConfigFor(physicalSettingsFor(spot, conditions, { stage: 2, compute: 'cpu' }), 5, false).snapUpturn, spot).toBe('old');
      }
      expect(surfZoneConfigFor(physicalSettingsFor('canyon', conditions, { stage: 2, compute: 'cpu' }), 5, false, { snapUpturn: undefined }).snapUpturn).toBeUndefined();
      vi.stubGlobal('location', { search: '' });
      expect(surfZoneConfigFor(physicalSettingsFor('canyon', conditions, { stage: 2, compute: 'cpu' }), 5, false).snapUpturn).toBeUndefined();
    } finally {
      vi.unstubAllGlobals();
    }
  });

  // The `?snapArms=old` dev switch (snap-carve, 2026-11-08): the page's drawing only, Snap's arms as before.
  it('draws Snap\'s arms as before with `?snapArms=old` (a page drawing switch), and following the turn otherwise', () => {
    expect(snapArmsSwitch('?snapArms=old')).toEqual({ snapArms: 'old' });
    expect(snapArmsSwitch('?snapArms=OLD')).toEqual({ snapArms: 'old' });
    for (const search of ['', '?snapArms', '?snapArms=', '?snapArms=new', '?snapDepth=deep']) expect(snapArmsSwitch(search), search).toEqual({});
  });

  // The `?snapDepth=deep` dev switch (snap-carve, 2026-11-08): opt-in, every spot's rider loading Snap to the tube tuck's
  // depth; anything else, and an online room, leave the default (Compress's depth).
  it('loads Snap to the tube tuck with `?snapDepth=deep` (an opt-in dev switch), and as deep as Compress otherwise', () => {
    expect(snapDepthSwitch('?snapDepth=deep')).toEqual({ snapDepth: 'deep' });
    expect(snapDepthSwitch('?snapDepth=DEEP')).toEqual({ snapDepth: 'deep' });
    for (const search of ['', '?snapDepth', '?snapDepth=', '?snapDepth=old', '?snap=off']) expect(snapDepthSwitch(search), search).toEqual({});
    const conditions = { swell: 'medium', tide: 'mid', wind: 'calm', time: 'midday' } as const;
    try {
      vi.stubGlobal('location', { search: '?snapDepth=deep' });
      for (const spot of ['pool', 'canyon'] as const) {
        expect(surfZoneConfigFor(physicalSettingsFor(spot, conditions, { stage: 2, compute: 'cpu' }), 5, false).snapDepth, spot).toBe('deep');
      }
      expect(surfZoneConfigFor(physicalSettingsFor('canyon', conditions, { stage: 2, compute: 'cpu' }), 5, false, { snapDepth: undefined }).snapDepth).toBeUndefined();
      vi.stubGlobal('location', { search: '' });
      expect(surfZoneConfigFor(physicalSettingsFor('canyon', conditions, { stage: 2, compute: 'cpu' }), 5, false).snapDepth).toBeUndefined();
    } finally {
      vi.unstubAllGlobals();
    }
  });
  // The `?agile=on` dev switch (rider-agile, 2026-11-09): opt-in, every spot's rider with its two legs acting apart;
  // anything else, and an online room, leave the default.
  it('uses the agile legs with `?agile=on` (an opt-in dev switch), and rides as before otherwise', () => {
    expect(agileSwitch('?agile=on')).toEqual({ agile: 'on' });
    expect(agileSwitch('?agile=ON')).toEqual({ agile: 'on' });
    for (const search of ['', '?agile', '?agile=', '?agile=off', '?snapStamp=on']) expect(agileSwitch(search), search).toEqual({});
    const conditions = { swell: 'medium', tide: 'mid', wind: 'calm', time: 'midday' } as const;
    try {
      vi.stubGlobal('location', { search: '?agile=on' });
      for (const spot of ['pool', 'canyon'] as const) {
        expect(surfZoneConfigFor(physicalSettingsFor(spot, conditions, { stage: 2, compute: 'cpu' }), 5, false).agile, spot).toBe('on');
      }
      expect(surfZoneConfigFor(physicalSettingsFor('canyon', conditions, { stage: 2, compute: 'cpu' }), 5, false, { agile: undefined }).agile).toBeUndefined();
      vi.stubGlobal('location', { search: '' });
      expect(surfZoneConfigFor(physicalSettingsFor('canyon', conditions, { stage: 2, compute: 'cpu' }), 5, false).agile).toBeUndefined();
    } finally {
      vi.unstubAllGlobals();
    }
  });
  // The `?legDrive=on` dev switch (leg-drive, 2026-11-10): opt-in, every spot's rider righting itself at a rail change by
  // its legs; anything else, and an online room, leave the default.
  it('uses the leg drive with `?legDrive=on` (an opt-in dev switch), and rides as before otherwise', () => {
    expect(legDriveSwitch('?legDrive=on')).toEqual({ legDrive: 'on' });
    expect(legDriveSwitch('?legDrive=ON')).toEqual({ legDrive: 'on' });
    // `?legDrive=turn` (step 3.2t): 'on' and the compressed turn's lead-in too, in COMPRESS_PULL's place.
    expect(legDriveSwitch('?legDrive=turn')).toEqual({ legDrive: 'turn' });
    expect(legDriveSwitch('?legDrive=TURN')).toEqual({ legDrive: 'turn' });
    for (const search of ['', '?legDrive', '?legDrive=', '?legDrive=off', '?legDrive=yes', '?agile=on']) expect(legDriveSwitch(search), search).toEqual({});
    const conditions = { swell: 'medium', tide: 'mid', wind: 'calm', time: 'midday' } as const;
    try {
      vi.stubGlobal('location', { search: '?legDrive=on' });
      for (const spot of ['pool', 'canyon'] as const) {
        expect(surfZoneConfigFor(physicalSettingsFor(spot, conditions, { stage: 2, compute: 'cpu' }), 5, false).legDrive, spot).toBe('on');
      }
      expect(surfZoneConfigFor(physicalSettingsFor('canyon', conditions, { stage: 2, compute: 'cpu' }), 5, false, { legDrive: undefined }).legDrive).toBeUndefined();
      vi.stubGlobal('location', { search: '?legDrive=turn' });
      for (const spot of ['pool', 'canyon'] as const) {
        expect(surfZoneConfigFor(physicalSettingsFor(spot, conditions, { stage: 2, compute: 'cpu' }), 5, false).legDrive, spot).toBe('turn');
      }
      vi.stubGlobal('location', { search: '' });
      expect(surfZoneConfigFor(physicalSettingsFor('canyon', conditions, { stage: 2, compute: 'cpu' }), 5, false).legDrive).toBeUndefined();
    } finally {
      vi.unstubAllGlobals();
    }
  });

  // The `?hull=rail` dev switch (step 3.2u): opt-in, the board's real rail band with the buried rail's suction, in
  // place of the flat sheet every patch's single normal came from; `?railSuction=off` keeps the section and drops the
  // grip, `?compressPull=off` deletes the old rider's unpaired compressed-turn pull. Anything else leaves the default.
  it('shapes the hull with `?hull=rail` (an opt-in dev switch), and rides as before otherwise', () => {
    expect(hullSwitch('?hull=rail')).toEqual({ hull: 'rail' });
    expect(hullSwitch('?hull=RAIL')).toEqual({ hull: 'rail' });
    expect(hullSwitch('?hull=rail&railSuction=off')).toEqual({ hull: 'rail', railSuction: 'off' });
    expect(hullSwitch('?compressPull=off')).toEqual({ compressPull: 'off' });
    expect(hullSwitch('?hull=rail&railSuction=off&compressPull=off')).toEqual({ hull: 'rail', railSuction: 'off', compressPull: 'off' });
    for (const search of ['', '?hull', '?hull=', '?hull=flat', '?hull=on', '?railSuction=on', '?compressPull=on', '?legDrive=on']) expect(hullSwitch(search), search).toEqual({});
    const conditions = { swell: 'medium', tide: 'mid', wind: 'calm', time: 'midday' } as const;
    try {
      vi.stubGlobal('location', { search: '?hull=rail&compressPull=off' });
      for (const spot of ['pool', 'canyon'] as const) {
        const config = surfZoneConfigFor(physicalSettingsFor(spot, conditions, { stage: 2, compute: 'cpu' }), 5, false);
        expect(config.hull, spot).toBe('rail');
        expect(config.compressPull, spot).toBe('off');
        expect(config.railSuction, spot).toBeUndefined();
      }
      vi.stubGlobal('location', { search: '' });
      const plain = surfZoneConfigFor(physicalSettingsFor('canyon', conditions, { stage: 2, compute: 'cpu' }), 5, false);
      expect(plain.hull).toBeUndefined();
      expect(plain.railSuction).toBeUndefined();
      expect(plain.compressPull).toBeUndefined();
    } finally {
      vi.unstubAllGlobals();
    }
  });

  // The `?carveFlex=on` dev switch (carve-flex, 2026-11-10): opt-in, every spot's standing rider flexing its legs with a
  // stick-only carve's load; anything else, and an online room, leave the default.
  it('flexes the legs in a carve with `?carveFlex=on` (an opt-in dev switch), and rides as before otherwise', () => {
    expect(carveFlexSwitch('?carveFlex=on')).toEqual({ carveFlex: 'on' });
    expect(carveFlexSwitch('?carveFlex=ON')).toEqual({ carveFlex: 'on' });
    for (const search of ['', '?carveFlex', '?carveFlex=', '?carveFlex=off', '?legDrive=on']) expect(carveFlexSwitch(search), search).toEqual({});
    const conditions = { swell: 'medium', tide: 'mid', wind: 'calm', time: 'midday' } as const;
    try {
      vi.stubGlobal('location', { search: '?carveFlex=on' });
      for (const spot of ['pool', 'canyon'] as const) {
        expect(surfZoneConfigFor(physicalSettingsFor(spot, conditions, { stage: 2, compute: 'cpu' }), 5, false).carveFlex, spot).toBe('on');
      }
      expect(surfZoneConfigFor(physicalSettingsFor('canyon', conditions, { stage: 2, compute: 'cpu' }), 5, false, { carveFlex: undefined }).carveFlex).toBeUndefined();
      vi.stubGlobal('location', { search: '' });
      expect(surfZoneConfigFor(physicalSettingsFor('canyon', conditions, { stage: 2, compute: 'cpu' }), 5, false).carveFlex).toBeUndefined();
    } finally {
      vi.unstubAllGlobals();
    }
  });

  // The `?snapLegs=drive` dev switch (snap-legs, 2026-11-10): opt-in, every spot's rider under Snap extending the legs as
  // the board comes round; anything else, and an online room, leave the default.
  it('drives the legs through a Snap with `?snapLegs=drive` (an opt-in dev switch), and rides as before otherwise', () => {
    expect(snapLegsSwitch('?snapLegs=drive')).toEqual({ snapLegs: 'drive' });
    expect(snapLegsSwitch('?snapLegs=DRIVE')).toEqual({ snapLegs: 'drive' });
    for (const search of ['', '?snapLegs', '?snapLegs=', '?snapLegs=on', '?snapLegs=off', '?carveFlex=on']) expect(snapLegsSwitch(search), search).toEqual({});
    const conditions = { swell: 'medium', tide: 'mid', wind: 'calm', time: 'midday' } as const;
    try {
      vi.stubGlobal('location', { search: '?snapLegs=drive' });
      for (const spot of ['pool', 'canyon'] as const) {
        expect(surfZoneConfigFor(physicalSettingsFor(spot, conditions, { stage: 2, compute: 'cpu' }), 5, false).snapLegs, spot).toBe('drive');
      }
      expect(surfZoneConfigFor(physicalSettingsFor('canyon', conditions, { stage: 2, compute: 'cpu' }), 5, false, { snapLegs: undefined }).snapLegs).toBeUndefined();
      vi.stubGlobal('location', { search: '' });
      expect(surfZoneConfigFor(physicalSettingsFor('canyon', conditions, { stage: 2, compute: 'cpu' }), 5, false).snapLegs).toBeUndefined();
    } finally {
      vi.unstubAllGlobals();
    }
  });

  // The `?snapCross=on` dev switch (snap-cross, 2026-11-10): opt-in, every spot's rider under Snap weighting the tail only
  // once the body has come over the board; anything else, and an online room, leave the default.
  it('waits for the body to cross before Snap weights the tail with `?snapCross=on` (an opt-in dev switch), and rides as before otherwise', () => {
    expect(snapCrossSwitch('?snapCross=on')).toEqual({ snapCross: 'on' });
    expect(snapCrossSwitch('?snapCross=ON')).toEqual({ snapCross: 'on' });
    for (const search of ['', '?snapCross', '?snapCross=', '?snapCross=off', '?snapCross=drive', '?snapLegs=drive']) expect(snapCrossSwitch(search), search).toEqual({});
    const conditions = { swell: 'medium', tide: 'mid', wind: 'calm', time: 'midday' } as const;
    try {
      vi.stubGlobal('location', { search: '?snapCross=on' });
      for (const spot of ['pool', 'canyon'] as const) {
        expect(surfZoneConfigFor(physicalSettingsFor(spot, conditions, { stage: 2, compute: 'cpu' }), 5, false).snapCross, spot).toBe('on');
      }
      expect(surfZoneConfigFor(physicalSettingsFor('canyon', conditions, { stage: 2, compute: 'cpu' }), 5, false, { snapCross: undefined }).snapCross).toBeUndefined();
      vi.stubGlobal('location', { search: '' });
      expect(surfZoneConfigFor(physicalSettingsFor('canyon', conditions, { stage: 2, compute: 'cpu' }), 5, false).snapCross).toBeUndefined();
    } finally {
      vi.unstubAllGlobals();
    }
  });

  // The `?rider=new` dev switch (the new surfer, docs/research/new-rider; step 3.1): opt-in, every spot's rider the new surfer;
  // anything else, and an online room, the old rider. The room's pin is read from main.ts: removing it fails here.
  it('rides the new surfer with `?rider=new` (an opt-in dev switch), and the old rider otherwise', () => {
    expect(riderSwitch('?rider=new')).toEqual({ rider: 'new' });
    expect(riderSwitch('?rider=NEW')).toEqual({ rider: 'new' });
    for (const search of ['', '?rider', '?rider=', '?rider=old', '?rider=on', '?legPower=cap']) expect(riderSwitch(search), search).toEqual({});
    const conditions = { swell: 'medium', tide: 'mid', wind: 'calm', time: 'midday' } as const;
    try {
      vi.stubGlobal('location', { search: '?rider=new' });
      for (const spot of ['pool', 'canyon'] as const) {
        expect(surfZoneConfigFor(physicalSettingsFor(spot, conditions, { stage: 2, compute: 'cpu' }), 5, false).rider, spot).toBe('new');
      }
      // An online room pins it to the default: main.ts's room overrides name it, and they win over the address.
      const room = readFileSync(new URL('../main.ts', import.meta.url), 'utf8');
      const pinned = room.slice(room.indexOf('const overrides: Partial<SurfZoneConfig> = {'));
      expect(pinned.slice(0, pinned.indexOf('\n    };'))).toMatch(/\brider: undefined\b/);
      expect(surfZoneConfigFor(physicalSettingsFor('canyon', conditions, { stage: 2, compute: 'cpu' }), 5, false, { rider: undefined }).rider).toBeUndefined();
      vi.stubGlobal('location', { search: '' });
      expect(surfZoneConfigFor(physicalSettingsFor('canyon', conditions, { stage: 2, compute: 'cpu' }), 5, false).rider).toBeUndefined();
    } finally {
      vi.unstubAllGlobals();
    }
  });

  // The `?feltFrame=deck` dev switch (step 3.3c, the wave-shape advisor's second ruling of 2026-11-15): opt-in, every spot's
  // standing rider keeps the felt vertical's 0.1 s low pass on the DECK's own axes, as a body-fixed sensor does, instead of in
  // the world; anything else, and an online room, the world frame as before. The room's pin is read from main.ts: removing it
  // fails here.
  it('holds the felt vertical on the deck\'s axes with `?feltFrame=deck` (an opt-in dev switch), and in the world otherwise', () => {
    expect(feltFrameSwitch('?feltFrame=deck')).toEqual({ feltFrame: 'deck' });
    expect(feltFrameSwitch('?feltFrame=DECK')).toEqual({ feltFrame: 'deck' });
    for (const search of ['', '?feltFrame', '?feltFrame=', '?feltFrame=world', '?feltFrame=on', '?rider=new']) {
      expect(feltFrameSwitch(search), search).toEqual({});
    }
    const conditions = { swell: 'medium', tide: 'mid', wind: 'calm', time: 'midday' } as const;
    try {
      vi.stubGlobal('location', { search: '?feltFrame=deck' });
      for (const spot of ['pool', 'canyon'] as const) {
        expect(surfZoneConfigFor(physicalSettingsFor(spot, conditions, { stage: 2, compute: 'cpu' }), 5, false).feltFrame, spot).toBe('deck');
      }
      // An online room pins it to the default: main.ts's room overrides name it, and they win over the address.
      const room = readFileSync(new URL('../main.ts', import.meta.url), 'utf8');
      const pinned = room.slice(room.indexOf('const overrides: Partial<SurfZoneConfig> = {'));
      expect(pinned.slice(0, pinned.indexOf('\n    };'))).toMatch(/\bfeltFrame: undefined\b/);
      expect(surfZoneConfigFor(physicalSettingsFor('canyon', conditions, { stage: 2, compute: 'cpu' }), 5, false, { feltFrame: undefined }).feltFrame).toBeUndefined();
      vi.stubGlobal('location', { search: '' });
      expect(surfZoneConfigFor(physicalSettingsFor('canyon', conditions, { stage: 2, compute: 'cpu' }), 5, false).feltFrame).toBeUndefined();
    } finally {
      vi.unstubAllGlobals();
    }
  });

  // The `?kneeRoom=achieved` dev switch (step 3.3f): opt-in, the new surfer's balance reads the knees' travel left at the
  // depth its leg has reached rather than at the one commanded, so its own knee drop stops spending the whole of
  // Compress's travel on a standing stance; anything else, and an online room, the commanded depth as before.
  it('reads the knees\' travel where the leg is with `?kneeRoom=achieved` (an opt-in dev switch), and at the commanded depth otherwise', () => {
    expect(kneeRoomSwitch('?kneeRoom=achieved')).toEqual({ kneeRoom: 'achieved' });
    expect(kneeRoomSwitch('?kneeRoom=ACHIEVED')).toEqual({ kneeRoom: 'achieved' });
    for (const search of ['', '?kneeRoom', '?kneeRoom=', '?kneeRoom=held', '?kneeRoom=on', '?buoyFrame=hull']) {
      expect(kneeRoomSwitch(search), search).toEqual({});
    }
    const conditions = { swell: 'medium', tide: 'mid', wind: 'calm', time: 'midday' } as const;
    try {
      vi.stubGlobal('location', { search: '?kneeRoom=achieved' });
      for (const spot of ['pool', 'canyon'] as const) {
        expect(surfZoneConfigFor(physicalSettingsFor(spot, conditions, { stage: 2, compute: 'cpu' }), 5, false).kneeRoom, spot).toBe('achieved');
      }
      // An online room pins it to the default: main.ts's room overrides name it, and removing that pin fails here.
      const room = readFileSync(new URL('../main.ts', import.meta.url), 'utf8');
      const pinned = room.slice(room.indexOf('const overrides: Partial<SurfZoneConfig> = {'));
      expect(pinned.slice(0, pinned.indexOf('\n    };'))).toMatch(/\bkneeRoom: undefined\b/);
      expect(surfZoneConfigFor(physicalSettingsFor('canyon', conditions, { stage: 2, compute: 'cpu' }), 5, false, { kneeRoom: undefined }).kneeRoom).toBeUndefined();
      vi.stubGlobal('location', { search: '' });
      expect(surfZoneConfigFor(physicalSettingsFor('canyon', conditions, { stage: 2, compute: 'cpu' }), 5, false).kneeRoom).toBeUndefined();
    } finally {
      vi.unstubAllGlobals();
    }
  });

  // The `?stanceReach=keep` dev switch (step 3.3h, the owner's ruling of 2026-11-16): opt-in, a deep crouch keeps the
  // riding stance's hip range and free arms, so Compress keeps its catching reach as well as its lower centre of mass;
  // anything else, and an online room, the stance's own room as before.
  it('keeps a deep crouch\'s reach with `?stanceReach=keep` (an opt-in dev switch), and uses the stance\'s own room otherwise', () => {
    expect(stanceReachSwitch('?stanceReach=keep')).toEqual({ stanceReach: 'keep' });
    expect(stanceReachSwitch('?stanceReach=KEEP')).toEqual({ stanceReach: 'keep' });
    for (const search of ['', '?stanceReach', '?stanceReach=', '?stanceReach=on', '?stanceReach=cut', '?kneeRoom=achieved']) {
      expect(stanceReachSwitch(search), search).toEqual({});
    }
    const conditions = { swell: 'medium', tide: 'mid', wind: 'calm', time: 'midday' } as const;
    try {
      vi.stubGlobal('location', { search: '?stanceReach=keep' });
      for (const spot of ['pool', 'canyon'] as const) {
        expect(surfZoneConfigFor(physicalSettingsFor(spot, conditions, { stage: 2, compute: 'cpu' }), 5, false).stanceReach, spot).toBe('keep');
      }
      // An online room pins it to the default: main.ts's room overrides name it, and removing that pin fails here.
      const room = readFileSync(new URL('../main.ts', import.meta.url), 'utf8');
      const pinned = room.slice(room.indexOf('const overrides: Partial<SurfZoneConfig> = {'));
      expect(pinned.slice(0, pinned.indexOf('\n    };'))).toMatch(/\bstanceReach: undefined\b/);
      expect(surfZoneConfigFor(physicalSettingsFor('canyon', conditions, { stage: 2, compute: 'cpu' }), 5, false, { stanceReach: undefined }).stanceReach).toBeUndefined();
      vi.stubGlobal('location', { search: '' });
      expect(surfZoneConfigFor(physicalSettingsFor('canyon', conditions, { stage: 2, compute: 'cpu' }), 5, false).stanceReach).toBeUndefined();
    } finally {
      vi.unstubAllGlobals();
    }
  });

  // The `?ankleLimit=feet` dev switch (step 3.3i): opt-in, the ankle's torque is bounded by the moment the soles can
  // transmit (`legLoad` × the feet's half-width across, the 93 N·m `AttachedRider`'s own note derives); anything else,
  // and an online room, the ankle unbounded as it always was.
  it('bounds the ankle\'s torque with `?ankleLimit=feet` (an opt-in dev switch), and leaves it unbounded otherwise', () => {
    expect(ankleLimitSwitch('?ankleLimit=feet')).toEqual({ ankleLimit: 'feet' });
    expect(ankleLimitSwitch('?ankleLimit=FEET')).toEqual({ ankleLimit: 'feet' });
    for (const search of ['', '?ankleLimit', '?ankleLimit=', '?ankleLimit=on', '?ankleLimit=sole', '?stanceReach=keep']) {
      expect(ankleLimitSwitch(search), search).toEqual({});
    }
    const conditions = { swell: 'medium', tide: 'mid', wind: 'calm', time: 'midday' } as const;
    try {
      vi.stubGlobal('location', { search: '?ankleLimit=feet' });
      for (const spot of ['pool', 'canyon'] as const) {
        expect(surfZoneConfigFor(physicalSettingsFor(spot, conditions, { stage: 2, compute: 'cpu' }), 5, false).ankleLimit, spot).toBe('feet');
      }
      // An online room pins it to the default: main.ts's room overrides name it, and removing that pin fails here.
      const room = readFileSync(new URL('../main.ts', import.meta.url), 'utf8');
      const pinned = room.slice(room.indexOf('const overrides: Partial<SurfZoneConfig> = {'));
      expect(pinned.slice(0, pinned.indexOf('\n    };'))).toMatch(/\bankleLimit: undefined\b/);
      expect(surfZoneConfigFor(physicalSettingsFor('canyon', conditions, { stage: 2, compute: 'cpu' }), 5, false, { ankleLimit: undefined }).ankleLimit).toBeUndefined();
      vi.stubGlobal('location', { search: '' });
      expect(surfZoneConfigFor(physicalSettingsFor('canyon', conditions, { stage: 2, compute: 'cpu' }), 5, false).ankleLimit).toBeUndefined();
    } finally {
      vi.unstubAllGlobals();
    }
  });

  // The `?ankleRange=load|wide` dev switch (step 3.3k): opt-in, the bound on the rest the balance may command at the
  // ankle — read off the live sole (`load`) or doubled (`wide`); anything else, and an online room, the shipped
  // ±14.32° (`ANKLE_REST_RANGE`, which step 3.3j measured at its stop at the fall in 62 of 72 runs).
  it('moves the commanded ankle rest\'s bound with `?ankleRange=load|wide` (an opt-in dev switch), and ships it otherwise', () => {
    expect(ankleRangeSwitch('?ankleRange=load')).toEqual({ ankleRange: 'load' });
    expect(ankleRangeSwitch('?ankleRange=WIDE')).toEqual({ ankleRange: 'wide' });
    for (const search of ['', '?ankleRange', '?ankleRange=', '?ankleRange=on', '?ankleRange=feet', '?ankleLimit=feet']) {
      expect(ankleRangeSwitch(search), search).toEqual({});
    }
    const conditions = { swell: 'medium', tide: 'mid', wind: 'calm', time: 'midday' } as const;
    try {
      vi.stubGlobal('location', { search: '?ankleRange=load' });
      for (const spot of ['pool', 'canyon'] as const) {
        expect(surfZoneConfigFor(physicalSettingsFor(spot, conditions, { stage: 2, compute: 'cpu' }), 5, false).ankleRange, spot).toBe('load');
      }
      // An online room pins it to the default: main.ts's room overrides name it, and removing that pin fails here.
      const room = readFileSync(new URL('../main.ts', import.meta.url), 'utf8');
      const pinned = room.slice(room.indexOf('const overrides: Partial<SurfZoneConfig> = {'));
      expect(pinned.slice(0, pinned.indexOf('\n    };'))).toMatch(/\bankleRange: undefined\b/);
      expect(surfZoneConfigFor(physicalSettingsFor('canyon', conditions, { stage: 2, compute: 'cpu' }), 5, false, { ankleRange: undefined }).ankleRange).toBeUndefined();
      vi.stubGlobal('location', { search: '' });
      expect(surfZoneConfigFor(physicalSettingsFor('canyon', conditions, { stage: 2, compute: 'cpu' }), 5, false).ankleRange).toBeUndefined();
    } finally {
      vi.unstubAllGlobals();
    }
  });

  // The `?bankClamp=off` dev switch (step 3.4i): opt-in, the 70° clamp on the MEASURED bank lifted at
  // `AttachedRider.frame`'s three sites — the reading the ankle's own spring and the body's frame are built on, and
  // which step 3.4h found at 70.00 exactly in 21 of 24 runs; anything else, and an online room, the clamp as it ships.
  it('lifts the measured bank\'s 70° clamp with `?bankClamp=off` (an opt-in dev switch), and clamps it otherwise', () => {
    expect(bankClampSwitch('?bankClamp=off')).toEqual({ bankClamp: 'off' });
    expect(bankClampSwitch('?bankClamp=OFF')).toEqual({ bankClamp: 'off' });
    for (const search of ['', '?bankClamp', '?bankClamp=', '?bankClamp=on', '?bankClamp=lift', '?ankleRange=load']) {
      expect(bankClampSwitch(search), search).toEqual({});
    }
    const conditions = { swell: 'medium', tide: 'mid', wind: 'calm', time: 'midday' } as const;
    try {
      vi.stubGlobal('location', { search: '?bankClamp=off' });
      for (const spot of ['pool', 'canyon'] as const) {
        expect(surfZoneConfigFor(physicalSettingsFor(spot, conditions, { stage: 2, compute: 'cpu' }), 5, false).bankClamp, spot).toBe('off');
      }
      // An online room pins it to the default: main.ts's room overrides name it, and removing that pin fails here.
      const room = readFileSync(new URL('../main.ts', import.meta.url), 'utf8');
      const pinned = room.slice(room.indexOf('const overrides: Partial<SurfZoneConfig> = {'));
      expect(pinned.slice(0, pinned.indexOf('\n    };'))).toMatch(/\bbankClamp: undefined\b/);
      expect(surfZoneConfigFor(physicalSettingsFor('canyon', conditions, { stage: 2, compute: 'cpu' }), 5, false, { bankClamp: undefined }).bankClamp).toBeUndefined();
      vi.stubGlobal('location', { search: '' });
      expect(surfZoneConfigFor(physicalSettingsFor('canyon', conditions, { stage: 2, compute: 'cpu' }), 5, false).bankClamp).toBeUndefined();
    } finally {
      vi.unstubAllGlobals();
    }
  });

  // The `?bodyBank=hip` dev switch (step 3.5i): opt-in, `project`'s free centre of pressure gains the trunk rotor's
  // own angular momentum rate, the third term of the centre-of-pressure identity. `tip` goes from 90 of 90 Canyon
  // riders to 66 of 90; anything else, and an online room, the contact's bound exactly as it ships.
  it('counts the trunk rotor\'s moment in the contact\'s bound with `?bodyBank=hip` (an opt-in dev switch), and leaves it out otherwise', () => {
    expect(bodyBankSwitch('?bodyBank=hip')).toEqual({ bodyBank: 'hip' });
    expect(bodyBankSwitch('?bodyBank=HIP')).toEqual({ bodyBank: 'hip' });
    expect(bodyBankSwitch('?bodyBank=%20hip%20')).toEqual({ bodyBank: 'hip' });
    for (const search of ['', '?bodyBank', '?bodyBank=', '?bodyBank=on', '?bodyBank=lean', '?bankClamp=off']) {
      expect(bodyBankSwitch(search), search).toEqual({});
    }
    const conditions = { swell: 'medium', tide: 'mid', wind: 'calm', time: 'midday' } as const;
    try {
      vi.stubGlobal('location', { search: '?bodyBank=hip' });
      for (const spot of ['pool', 'canyon'] as const) {
        expect(surfZoneConfigFor(physicalSettingsFor(spot, conditions, { stage: 2, compute: 'cpu' }), 5, false).bodyBank, spot).toBe('hip');
      }
      // An online room pins it to the default: main.ts's room overrides name it, and removing that pin fails here.
      const room = readFileSync(new URL('../main.ts', import.meta.url), 'utf8');
      const pinned = room.slice(room.indexOf('const overrides: Partial<SurfZoneConfig> = {'));
      expect(pinned.slice(0, pinned.indexOf('\n    };'))).toMatch(/\bbodyBank: undefined\b/);
      expect(surfZoneConfigFor(physicalSettingsFor('canyon', conditions, { stage: 2, compute: 'cpu' }), 5, false, { bodyBank: undefined }).bodyBank).toBeUndefined();
      vi.stubGlobal('location', { search: '' });
      expect(surfZoneConfigFor(physicalSettingsFor('canyon', conditions, { stage: 2, compute: 'cpu' }), 5, false).bodyBank).toBeUndefined();
    } finally {
      vi.unstubAllGlobals();
    }
  });

  // The `?askCap=1.5|2|4|4.5|9` dev switch (step 3.5a): opt-in, the minimum carved radius the rider's COMMANDED lean is
  // bounded by, m, so the bound is atan(v²/(g R_min)) at every speed in place of the shipped 4.5 m with no ask at all
  // off the plane; anything else, and an online room, the cap as it ships.
  it('bounds the commanded lean on `?askCap=1.5|2|4|4.5|9`\'s own minimum radius (an opt-in dev switch), and on the shipped 4.5 m turn otherwise', () => {
    expect(askCapSwitch('?askCap=1.5')).toEqual({ askCap: '1.5' });
    expect(askCapSwitch('?askCap=2')).toEqual({ askCap: '2' });
    expect(askCapSwitch('?askCap=4')).toEqual({ askCap: '4' });
    expect(askCapSwitch('?askCap=4.5')).toEqual({ askCap: '4.5' });
    expect(askCapSwitch('?askCap=9')).toEqual({ askCap: '9' });
    // `Number(null) === 0` and `Number('')  === 0`, so every value is matched as a string and none is parsed: a bare
    // switch, a blank, a re-spelling of the same number and anything outside the four are all the shipped cap.
    for (const search of ['', '?askCap', '?askCap=', '?askCap=on', '?askCap=2.0', '?askCap=1.50', '?askCap=0',
      '?askCap=2m', '?askCap=3', '?askCap=20', '?askCap=-2', '?askCap=9.0', '?bankClamp=off']) {
      expect(askCapSwitch(search), search).toEqual({});
    }
    const conditions = { swell: 'medium', tide: 'mid', wind: 'calm', time: 'midday' } as const;
    try {
      vi.stubGlobal('location', { search: '?askCap=2' });
      for (const spot of ['pool', 'canyon'] as const) {
        expect(surfZoneConfigFor(physicalSettingsFor(spot, conditions, { stage: 2, compute: 'cpu' }), 5, false).askCap, spot).toBe('2');
      }
      // An online room pins it to the default: main.ts's room overrides name it, and removing that pin fails here.
      const room = readFileSync(new URL('../main.ts', import.meta.url), 'utf8');
      const pinned = room.slice(room.indexOf('const overrides: Partial<SurfZoneConfig> = {'));
      expect(pinned.slice(0, pinned.indexOf('\n    };'))).toMatch(/\baskCap: undefined\b/);
      expect(surfZoneConfigFor(physicalSettingsFor('canyon', conditions, { stage: 2, compute: 'cpu' }), 5, false, { askCap: undefined }).askCap).toBeUndefined();
      vi.stubGlobal('location', { search: '' });
      expect(surfZoneConfigFor(physicalSettingsFor('canyon', conditions, { stage: 2, compute: 'cpu' }), 5, false).askCap).toBeUndefined();
    } finally {
      vi.unstubAllGlobals();
    }
  });

  // The `?stanceDeep` dev switch (step 3.5b; **shipped by default since step 3.5c**, the owner's ruling D of
  // 2026-11-17 "keep the row"): the stance ladder's fourth rung — the tube tuck's 0.45 m — is read by the balance's
  // plant and by its gain schedule, instead of every leg past Compress's 0.30 m being designed and coupled as
  // Compress. `off` is the old three-row plant, kept so a ride can be priced against this track's published history;
  // `on` says the shipped behaviour out loud, so step 3.5b's own addresses keep working. An online room is pinned to
  // the ship default, which is now the fourth rung.
  it('carries `?stanceDeep=off` and `=on` (the row ships; `off` is the old 0.30 m clamp), and ignores anything else', () => {
    expect(stanceDeepSwitch('?stanceDeep=off')).toEqual({ stanceDeep: 'off' });
    expect(stanceDeepSwitch('?stanceDeep=OFF')).toEqual({ stanceDeep: 'off' });
    expect(stanceDeepSwitch('?stanceDeep=on')).toEqual({ stanceDeep: 'on' });
    expect(stanceDeepSwitch('?stanceDeep=ON')).toEqual({ stanceDeep: 'on' });
    for (const search of ['', '?stanceDeep', '?stanceDeep=', '?stanceDeep=deep', '?stanceDeep=0', '?stanceReach=keep']) {
      expect(stanceDeepSwitch(search), search).toEqual({});
    }
    const conditions = { swell: 'medium', tide: 'mid', wind: 'calm', time: 'midday' } as const;
    try {
      for (const [search, want] of [['?stanceDeep=off', 'off'], ['?stanceDeep=on', 'on']] as const) {
        vi.stubGlobal('location', { search });
        for (const spot of ['pool', 'canyon'] as const) {
          expect(surfZoneConfigFor(physicalSettingsFor(spot, conditions, { stage: 2, compute: 'cpu' }), 5, false).stanceDeep, `${spot} ${search}`).toBe(want);
        }
      }
      // An online room pins it to the default: main.ts's room overrides name it, and removing that pin fails here.
      // The pin is still `undefined`, and `undefined` is now the fourth rung rather than the 0.30 m clamp.
      const room = readFileSync(new URL('../main.ts', import.meta.url), 'utf8');
      const pinned = room.slice(room.indexOf('const overrides: Partial<SurfZoneConfig> = {'));
      expect(pinned.slice(0, pinned.indexOf('\n    };'))).toMatch(/\bstanceDeep: undefined\b/);
      expect(surfZoneConfigFor(physicalSettingsFor('canyon', conditions, { stage: 2, compute: 'cpu' }), 5, false, { stanceDeep: undefined }).stanceDeep).toBeUndefined();
      vi.stubGlobal('location', { search: '' });
      expect(surfZoneConfigFor(physicalSettingsFor('canyon', conditions, { stage: 2, compute: 'cpu' }), 5, false).stanceDeep).toBeUndefined();
    } finally {
      vi.unstubAllGlobals();
    }
  });

  // The `?deepen=on` dev switch (step 3.5b, the owner's ruling C): opt-in, full manual crouch reaches the tube tuck's
  // 0.45 m anywhere and Compress does not fade it away, so the crouch key deepens whatever stance is held — on the
  // owner's input only, with no clock and no stamina; anything else, and an online room, the tuck under a curl only.
  it('deepens the held stance to the tuck with `?deepen=on` (an opt-in dev switch), and keeps the tube gate otherwise', () => {
    expect(deepenSwitch('?deepen=on')).toEqual({ deepen: 'on' });
    expect(deepenSwitch('?deepen=ON')).toEqual({ deepen: 'on' });
    for (const search of ['', '?deepen', '?deepen=', '?deepen=off', '?deepen=dip', '?snapDepth=deep']) {
      expect(deepenSwitch(search), search).toEqual({});
    }
    const conditions = { swell: 'medium', tide: 'mid', wind: 'calm', time: 'midday' } as const;
    try {
      vi.stubGlobal('location', { search: '?deepen=on' });
      for (const spot of ['pool', 'canyon'] as const) {
        expect(surfZoneConfigFor(physicalSettingsFor(spot, conditions, { stage: 2, compute: 'cpu' }), 5, false).deepen, spot).toBe('on');
      }
      // An online room pins it to the default: main.ts's room overrides name it, and removing that pin fails here.
      const room = readFileSync(new URL('../main.ts', import.meta.url), 'utf8');
      const pinned = room.slice(room.indexOf('const overrides: Partial<SurfZoneConfig> = {'));
      expect(pinned.slice(0, pinned.indexOf('\n    };'))).toMatch(/\bdeepen: undefined\b/);
      expect(surfZoneConfigFor(physicalSettingsFor('canyon', conditions, { stage: 2, compute: 'cpu' }), 5, false, { deepen: undefined }).deepen).toBeUndefined();
      vi.stubGlobal('location', { search: '' });
      expect(surfZoneConfigFor(physicalSettingsFor('canyon', conditions, { stage: 2, compute: 'cpu' }), 5, false).deepen).toBeUndefined();
    } finally {
      vi.unstubAllGlobals();
    }
  });

  // The `?armCarry=on|rest` dev switch (step 3.5g; `engine-target.md` rows 4, 5 and 15, on the owner's "geometry rows
  // first" of 2026-11-18): opt-in, the arm carriage channel — the drawn standing hands get a HEIGHT, a SPREAD and a
  // LEFT/RIGHT of their own, answering the player's own stick and NEVER leg depth (V7 found four carriages inside the
  // Tall band with the narrowest and lowest arms at its deepest leg position, so both depth links are refuted).
  // `rest` is the rest carriage alone. Drawing only: no part mass moves and no force is added. Anything else, and an
  // online room, the shipped one-scalar spread.
  it('carries `?armCarry=on` and `=rest` (an opt-in dev switch), and ignores anything else', () => {
    expect(armCarrySwitch('?armCarry=on')).toEqual({ armCarry: 'on' });
    expect(armCarrySwitch('?armCarry=ON')).toEqual({ armCarry: 'on' });
    expect(armCarrySwitch('?armCarry=rest')).toEqual({ armCarry: 'rest' });
    expect(armCarrySwitch('?armCarry=REST')).toEqual({ armCarry: 'rest' });
    for (const search of ['', '?armCarry', '?armCarry=', '?armCarry=off', '?armCarry=over', '?armCarry=1', '?snapArms=old']) {
      expect(armCarrySwitch(search), search).toEqual({});
    }
    const conditions = { swell: 'medium', tide: 'mid', wind: 'calm', time: 'midday' } as const;
    try {
      for (const [search, want] of [['?armCarry=on', 'on'], ['?armCarry=rest', 'rest']] as const) {
        vi.stubGlobal('location', { search });
        for (const spot of ['pool', 'canyon'] as const) {
          expect(surfZoneConfigFor(physicalSettingsFor(spot, conditions, { stage: 2, compute: 'cpu' }), 5, false).armCarry, `${spot} ${search}`).toBe(want);
        }
      }
      // An online room pins it to the default: main.ts's room overrides name it, and removing that pin fails here.
      // The drawn hands ARE on the wire (`RIDER_SNAPSHOT.points`), so an unpinned switch would reach other players.
      const room = readFileSync(new URL('../main.ts', import.meta.url), 'utf8');
      const pinned = room.slice(room.indexOf('const overrides: Partial<SurfZoneConfig> = {'));
      expect(pinned.slice(0, pinned.indexOf('\n    };'))).toMatch(/\barmCarry: undefined\b/);
      expect(surfZoneConfigFor(physicalSettingsFor('canyon', conditions, { stage: 2, compute: 'cpu' }), 5, false, { armCarry: undefined }).armCarry).toBeUndefined();
      vi.stubGlobal('location', { search: '' });
      expect(surfZoneConfigFor(physicalSettingsFor('canyon', conditions, { stage: 2, compute: 'cpu' }), 5, false).armCarry).toBeUndefined();
    } finally {
      vi.unstubAllGlobals();
    }
  });

  // The `?buoyFrame=hull` dev switch (step 3.3d, the wave-shape advisor's item 2): opt-in, every spot's board resolves the
  // water's hydrostatic support along the HULL's own normal where the deck is dry and the patch planes, instead of along the
  // water's surface normal; anything else, and an online room, the surface normal as before. It is a hull law and it changes
  // every spot's drive, so the room's pin matters: it is read from main.ts and removing it fails here.
  it('points the hydrostatic support along the hull with `?buoyFrame=hull` (an opt-in dev switch), and at the water\'s surface otherwise', () => {
    expect(buoyFrameSwitch('?buoyFrame=hull')).toEqual({ buoyFrame: 'hull' });
    expect(buoyFrameSwitch('?buoyFrame=HULL')).toEqual({ buoyFrame: 'hull' });
    for (const search of ['', '?buoyFrame', '?buoyFrame=', '?buoyFrame=surface', '?buoyFrame=on', '?feltFrame=deck']) {
      expect(buoyFrameSwitch(search), search).toEqual({});
    }
    const conditions = { swell: 'medium', tide: 'mid', wind: 'calm', time: 'midday' } as const;
    try {
      vi.stubGlobal('location', { search: '?buoyFrame=hull' });
      for (const spot of ['pool', 'canyon'] as const) {
        expect(surfZoneConfigFor(physicalSettingsFor(spot, conditions, { stage: 2, compute: 'cpu' }), 5, false).buoyFrame, spot).toBe('hull');
      }
      // An online room pins it to the default: main.ts's room overrides name it, and they win over the address.
      const room = readFileSync(new URL('../main.ts', import.meta.url), 'utf8');
      const pinned = room.slice(room.indexOf('const overrides: Partial<SurfZoneConfig> = {'));
      expect(pinned.slice(0, pinned.indexOf('\n    };'))).toMatch(/\bbuoyFrame: undefined\b/);
      expect(surfZoneConfigFor(physicalSettingsFor('canyon', conditions, { stage: 2, compute: 'cpu' }), 5, false, { buoyFrame: undefined }).buoyFrame).toBeUndefined();
      vi.stubGlobal('location', { search: '' });
      expect(surfZoneConfigFor(physicalSettingsFor('canyon', conditions, { stage: 2, compute: 'cpu' }), 5, false).buoyFrame).toBeUndefined();
    } finally {
      vi.unstubAllGlobals();
    }
  });

  // The `?legPower=cap` dev switch (ruling 27's A-lite, 2026-11-12): opt-in, every spot's standing rider's contact kept from
  // making energy on steep water; anything else, and an online room, leave the default.
  it('caps the legs\' power with `?legPower=cap` (an opt-in dev switch), and rides as before otherwise', () => {
    expect(legPowerSwitch('?legPower=cap')).toEqual({ legPower: 'cap' });
    expect(legPowerSwitch('?legPower=CAP')).toEqual({ legPower: 'cap' });
    for (const search of ['', '?legPower', '?legPower=', '?legPower=off', '?legPower=on', '?legDrive=on']) expect(legPowerSwitch(search), search).toEqual({});
    const conditions = { swell: 'medium', tide: 'mid', wind: 'calm', time: 'midday' } as const;
    try {
      vi.stubGlobal('location', { search: '?legPower=cap' });
      for (const spot of ['pool', 'canyon'] as const) {
        expect(surfZoneConfigFor(physicalSettingsFor(spot, conditions, { stage: 2, compute: 'cpu' }), 5, false).legPower, spot).toBe('cap');
      }
      // An online room pins it to the default: main.ts's room overrides name it, and they win over the address.
      const room = readFileSync(new URL('../main.ts', import.meta.url), 'utf8');
      const pinned = room.slice(room.indexOf('const overrides: Partial<SurfZoneConfig> = {'));
      expect(pinned.slice(0, pinned.indexOf('\n    };'))).toMatch(/\blegPower: undefined\b/);
      expect(surfZoneConfigFor(physicalSettingsFor('canyon', conditions, { stage: 2, compute: 'cpu' }), 5, false, { legPower: undefined }).legPower).toBeUndefined();
      vi.stubGlobal('location', { search: '' });
      expect(surfZoneConfigFor(physicalSettingsFor('canyon', conditions, { stage: 2, compute: 'cpu' }), 5, false).legPower).toBeUndefined();
    } finally {
      vi.unstubAllGlobals();
    }
  });

  // The `?wave=library` dev switch (C2 step 3, 2026-11-13): opt-in, the 2 m pool's breaking wave from the Basilisk library;
  // read on the pool's Barrel alone, and an online room leaves the default.
  it('takes the pool\'s wave from the library with `?wave=library` (an opt-in dev switch), and as before otherwise', () => {
    expect(waveSwitch('?wave=library')).toEqual({ wave: 'library' });
    expect(waveSwitch('?wave=LIBRARY ')).toEqual({ wave: 'library' });
    for (const search of ['', '?wave', '?wave=', '?wave=sea', '?waves=library']) expect(waveSwitch(search), search).toEqual({});
    const conditions = { swell: 'medium', tide: 'mid', wind: 'calm', time: 'midday' } as const;
    try {
      vi.stubGlobal('location', { search: '?poolSize=ref&wave=library' });
      expect(surfZoneConfigFor(physicalSettingsFor('pool', { ...conditions, waves: 'barrel' }, { stage: 2, compute: 'cpu' }), 5, false).wave).toBe('library');
      for (const spot of ['pool', 'canyon'] as const) {
        expect(surfZoneConfigFor(physicalSettingsFor(spot, conditions, { stage: 2, compute: 'cpu' }), 5, false).wave, spot).toBeUndefined();
      }
      const room = readFileSync(new URL('../main.ts', import.meta.url), 'utf8');
      const pinned = room.slice(room.indexOf('const overrides: Partial<SurfZoneConfig> = {'));
      expect(pinned.slice(0, pinned.indexOf('\n    };'))).toMatch(/\bwave: undefined\b/);
      vi.stubGlobal('location', { search: '?poolSize=ref' });
      expect(surfZoneConfigFor(physicalSettingsFor('pool', { ...conditions, waves: 'barrel' }, { stage: 2, compute: 'cpu' }), 5, false).wave).toBeUndefined();
    } finally {
      vi.unstubAllGlobals();
    }
  });

  // The `?waterHeel=tilt|predict` dev switch (step 3.3p): opt-in, the new surfer's balance reads its internal model's
  // three HEEL derivatives at the board's heel against the WATER and takes the face's own tilt as a measured input,
  // instead of reading them at the board's roll from the world's level. Measured and NOT a fix (Part 39): it doubles the
  // unsteered ride and halves the owner's own low-speed cell, so the room's pin matters and is read from main.ts here.
  it('reads the water\'s derivatives at the heel against the water with `?waterHeel=tilt|predict` (an opt-in dev switch), and at the world\'s level otherwise', () => {
    expect(waterHeelSwitch('?waterHeel=tilt')).toEqual({ waterHeel: 'tilt' });
    expect(waterHeelSwitch('?waterHeel=TILT')).toEqual({ waterHeel: 'tilt' });
    expect(waterHeelSwitch('?waterHeel=predict')).toEqual({ waterHeel: 'predict' });
    // Step 3.4e's fourth cell of the 2x2: the reference's own steady turn alone.
    expect(waterHeelSwitch('?waterHeel=ref')).toEqual({ waterHeel: 'ref' });
    expect(waterHeelSwitch('?waterHeel=REF')).toEqual({ waterHeel: 'ref' });
    for (const search of ['', '?waterHeel', '?waterHeel=', '?waterHeel=level', '?waterHeel=on', '?waterHeel=reference', '?buoyFrame=hull']) {
      expect(waterHeelSwitch(search), search).toEqual({});
    }
    const conditions = { swell: 'medium', tide: 'mid', wind: 'calm', time: 'midday' } as const;
    try {
      vi.stubGlobal('location', { search: '?waterHeel=predict' });
      for (const spot of ['pool', 'canyon'] as const) {
        expect(surfZoneConfigFor(physicalSettingsFor(spot, conditions, { stage: 2, compute: 'cpu' }), 5, false).waterHeel, spot).toBe('predict');
      }
      // An online room pins it to the default: main.ts's room overrides name it, and they win over the address.
      const room = readFileSync(new URL('../main.ts', import.meta.url), 'utf8');
      const pinned = room.slice(room.indexOf('const overrides: Partial<SurfZoneConfig> = {'));
      expect(pinned.slice(0, pinned.indexOf('\n    };'))).toMatch(/\bwaterHeel: undefined\b/);
      expect(surfZoneConfigFor(physicalSettingsFor('canyon', conditions, { stage: 2, compute: 'cpu' }), 5, false, { waterHeel: undefined }).waterHeel).toBeUndefined();
      vi.stubGlobal('location', { search: '' });
      expect(surfZoneConfigFor(physicalSettingsFor('canyon', conditions, { stage: 2, compute: 'cpu' }), 5, false).waterHeel).toBeUndefined();
    } finally {
      vi.unstubAllGlobals();
    }
  });

  // The `?mountAgree=deck|felt|both` dev switch (step 3.4e): opt-in, the moment the new surfer stands up made to agree
  // with its own stated argument — the body square to the deck at ANY entry speed (the shipped mount flips the rule at
  // PLANING_SPEED, nine runs of eighteen each way on the owner's own cell), and/or the felt vertical's low pass seeded
  // at the face's own normal (the shipped seed is the WORLD's vertical, which reaches the face's normal at 0.250 s).
  it('makes the mount agree with its own argument with `?mountAgree=deck|felt|both` (an opt-in dev switch), and mounts as it ships otherwise', () => {
    expect(mountAgreeSwitch('?mountAgree=deck')).toEqual({ mountAgree: 'deck' });
    expect(mountAgreeSwitch('?mountAgree=DECK')).toEqual({ mountAgree: 'deck' });
    expect(mountAgreeSwitch('?mountAgree=felt')).toEqual({ mountAgree: 'felt' });
    expect(mountAgreeSwitch('?mountAgree=both')).toEqual({ mountAgree: 'both' });
    for (const search of ['', '?mountAgree', '?mountAgree=', '?mountAgree=on', '?mountAgree=level', '?waterHeel=tilt']) {
      expect(mountAgreeSwitch(search), search).toEqual({});
    }
    const conditions = { swell: 'medium', tide: 'mid', wind: 'calm', time: 'midday' } as const;
    try {
      vi.stubGlobal('location', { search: '?mountAgree=both' });
      for (const spot of ['pool', 'canyon'] as const) {
        expect(surfZoneConfigFor(physicalSettingsFor(spot, conditions, { stage: 2, compute: 'cpu' }), 5, false).mountAgree, spot).toBe('both');
      }
      // An online room pins it to the default: main.ts's room overrides name it, and they win over the address.
      const room = readFileSync(new URL('../main.ts', import.meta.url), 'utf8');
      const pinned = room.slice(room.indexOf('const overrides: Partial<SurfZoneConfig> = {'));
      expect(pinned.slice(0, pinned.indexOf('\n    };'))).toMatch(/\bmountAgree: undefined\b/);
      expect(surfZoneConfigFor(physicalSettingsFor('canyon', conditions, { stage: 2, compute: 'cpu' }), 5, false, { mountAgree: undefined }).mountAgree).toBeUndefined();
      vi.stubGlobal('location', { search: '' });
      expect(surfZoneConfigFor(physicalSettingsFor('canyon', conditions, { stage: 2, compute: 'cpu' }), 5, false).mountAgree).toBeUndefined();
    } finally {
      vi.unstubAllGlobals();
    }
  });

  // The `?riderBody=two` dev switch (step 3.4a): opt-in, the new surfer's balance runs its internal plant with the
  // rider's body as a segment of its own — an inertia in the frontal plane about its own centre of mass — instead of a
  // point mass on a massless leg whose reaction is the substituted `τ / h − m g θ`. `control` is the same assembly at
  // zero inertia, which reproduces the shipped plant; `symmetric` is the coupling made consistent on its own.
  it('runs the balance\'s plant on a two-body rider with `?riderBody=two|control|symmetric` (an opt-in dev switch), and on the point mass otherwise', () => {
    expect(riderBodySwitch('?riderBody=two')).toEqual({ riderBody: 'two' });
    expect(riderBodySwitch('?riderBody=TWO')).toEqual({ riderBody: 'two' });
    expect(riderBodySwitch('?riderBody=control')).toEqual({ riderBody: 'control' });
    expect(riderBodySwitch('?riderBody=symmetric')).toEqual({ riderBody: 'symmetric' });
    for (const search of ['', '?riderBody', '?riderBody=', '?riderBody=point', '?riderBody=on', '?waterHeel=tilt']) {
      expect(riderBodySwitch(search), search).toEqual({});
    }
    const conditions = { swell: 'medium', tide: 'mid', wind: 'calm', time: 'midday' } as const;
    try {
      vi.stubGlobal('location', { search: '?riderBody=two' });
      for (const spot of ['pool', 'canyon'] as const) {
        expect(surfZoneConfigFor(physicalSettingsFor(spot, conditions, { stage: 2, compute: 'cpu' }), 5, false).riderBody, spot).toBe('two');
      }
      // An online room pins it to the default: main.ts's room overrides name it, and they win over the address.
      const room = readFileSync(new URL('../main.ts', import.meta.url), 'utf8');
      const pinned = room.slice(room.indexOf('const overrides: Partial<SurfZoneConfig> = {'));
      expect(pinned.slice(0, pinned.indexOf('\n    };'))).toMatch(/\briderBody: undefined\b/);
      expect(surfZoneConfigFor(physicalSettingsFor('canyon', conditions, { stage: 2, compute: 'cpu' }), 5, false, { riderBody: undefined }).riderBody).toBeUndefined();
      vi.stubGlobal('location', { search: '' });
      expect(surfZoneConfigFor(physicalSettingsFor('canyon', conditions, { stage: 2, compute: 'cpu' }), 5, false).riderBody).toBeUndefined();
    } finally {
      vi.unstubAllGlobals();
    }
  });

  // The `?riderCost=point|fixed|plant` dev switch (step 3.4b): opt-in, the balance designs its gains against two costs
  // the shipped design does not have — the bank's cost as each stance's own limit (`feetReach`, 3.2n) and the capture
  // point's rank-one cost (`captureScale`, 3.2j) — with the capture point's own lean divergence rate ω₀ the point
  // mass's with its feet held (`point`, which is 3.2j's and 3.2n's own design and the control), the body's own held
  // (`fixed`), or the plant's own solved rate (`plant`).
  it('designs the balance against its two optional costs with `?riderCost=point|fixed|plant` (an opt-in dev switch), and against neither otherwise', () => {
    expect(riderCostSwitch('?riderCost=point')).toEqual({ riderCost: 'point' });
    expect(riderCostSwitch('?riderCost=PLANT')).toEqual({ riderCost: 'plant' });
    expect(riderCostSwitch('?riderCost=fixed')).toEqual({ riderCost: 'fixed' });
    for (const search of ['', '?riderCost', '?riderCost=', '?riderCost=on', '?riderCost=two', '?riderCost=solved', '?riderBody=two']) {
      expect(riderCostSwitch(search), search).toEqual({});
    }
    const conditions = { swell: 'medium', tide: 'mid', wind: 'calm', time: 'midday' } as const;
    try {
      vi.stubGlobal('location', { search: '?riderCost=plant' });
      for (const spot of ['pool', 'canyon'] as const) {
        expect(surfZoneConfigFor(physicalSettingsFor(spot, conditions, { stage: 2, compute: 'cpu' }), 5, false).riderCost, spot).toBe('plant');
      }
      // An online room pins it to the default: main.ts's room overrides name it, and they win over the address.
      const room = readFileSync(new URL('../main.ts', import.meta.url), 'utf8');
      const pinned = room.slice(room.indexOf('const overrides: Partial<SurfZoneConfig> = {'));
      expect(pinned.slice(0, pinned.indexOf('\n    };'))).toMatch(/\briderCost: undefined\b/);
      expect(surfZoneConfigFor(physicalSettingsFor('canyon', conditions, { stage: 2, compute: 'cpu' }), 5, false, { riderCost: undefined }).riderCost).toBeUndefined();
      vi.stubGlobal('location', { search: '' });
      expect(surfZoneConfigFor(physicalSettingsFor('canyon', conditions, { stage: 2, compute: 'cpu' }), 5, false).riderCost).toBeUndefined();
    } finally {
      vi.unstubAllGlobals();
    }
  });

  // The `?plantFloor=4.5|5|6` dev switch (step 3.4m): opt-in, the lowest MEASURED row of the balance's own water table
  // its internal model may be built on, so a design below 4 m/s stops inheriting row '4' — the table's own
  // sign-turnover row (yaw moment per radian of slip +143.8 at 4 against +41.3, −28.6 and −161.0 at 4.5, 5 and 6).
  // '4.5' is the row the game's own board picks out down there by its draft. Anything else, the shipped floor of 4.
  it('builds the balance\'s plant off a higher measured row with `?plantFloor=4.5|5|6` (an opt-in dev switch), and off the shipped 4 m/s floor otherwise', () => {
    expect(plantFloorSwitch('?plantFloor=4.5')).toEqual({ plantFloor: '4.5' });
    expect(plantFloorSwitch('?plantFloor=5')).toEqual({ plantFloor: '5' });
    expect(plantFloorSwitch('?plantFloor=6')).toEqual({ plantFloor: '6' });
    // Not a free number: only the three rows the sensitivity measured, and nothing below 4, where no honest row exists.
    for (const search of ['', '?plantFloor', '?plantFloor=', '?plantFloor=4', '?plantFloor=1.3', '?plantFloor=on',
      '?plantFloor=4.50', '?plantFloor=5.5', '?plantFloor=7', '?plantFloor=0', '?riderBody=two']) {
      expect(plantFloorSwitch(search), search).toEqual({});
    }
    const conditions = { swell: 'medium', tide: 'mid', wind: 'calm', time: 'midday' } as const;
    try {
      vi.stubGlobal('location', { search: '?plantFloor=4.5' });
      for (const spot of ['pool', 'canyon'] as const) {
        expect(surfZoneConfigFor(physicalSettingsFor(spot, conditions, { stage: 2, compute: 'cpu' }), 5, false).plantFloor, spot).toBe('4.5');
      }
      // An online room pins it to the default: main.ts's room overrides name it, and they win over the address.
      const room = readFileSync(new URL('../main.ts', import.meta.url), 'utf8');
      const pinned = room.slice(room.indexOf('const overrides: Partial<SurfZoneConfig> = {'));
      expect(pinned.slice(0, pinned.indexOf('\n    };'))).toMatch(/\bplantFloor: undefined\b/);
      expect(surfZoneConfigFor(physicalSettingsFor('canyon', conditions, { stage: 2, compute: 'cpu' }), 5, false, { plantFloor: undefined }).plantFloor).toBeUndefined();
      vi.stubGlobal('location', { search: '' });
      expect(surfZoneConfigFor(physicalSettingsFor('canyon', conditions, { stage: 2, compute: 'cpu' }), 5, false).plantFloor).toBeUndefined();
    } finally {
      vi.unstubAllGlobals();
    }
  });

  // The `?plantSpeed=face` dev switch (step 3.5w): opt-in, the balance's water tables read at the equivalent speed.
  it('reads the balance\'s water tables at the equivalent speed with `?plantSpeed=face` (an opt-in dev switch), pinned off online', () => {
    expect(plantSpeedSwitch('?plantSpeed=face')).toEqual({ plantSpeed: 'face' });
    expect(plantSpeedSwitch('?plantSpeed=FACE')).toEqual({ plantSpeed: 'face' });
    expect(plantSpeedSwitch('?plantSpeed=taper')).toEqual({ plantSpeed: 'taper' });
    for (const search of ['', '?plantSpeed', '?plantSpeed=', '?plantSpeed=on', '?plantSpeed=1.68', '?plantFloor=6']) {
      expect(plantSpeedSwitch(search), search).toEqual({});
    }
    const conditions = { swell: 'medium', tide: 'mid', wind: 'calm', time: 'midday' } as const;
    try {
      vi.stubGlobal('location', { search: '?plantSpeed=face' });
      for (const spot of ['pool', 'canyon'] as const) {
        expect(surfZoneConfigFor(physicalSettingsFor(spot, conditions, { stage: 2, compute: 'cpu' }), 5, false).plantSpeed, spot).toBe('face');
      }
      const room = readFileSync(new URL('../main.ts', import.meta.url), 'utf8');
      const pinned = room.slice(room.indexOf('const overrides: Partial<SurfZoneConfig> = {'));
      expect(pinned.slice(0, pinned.indexOf('\n    };'))).toMatch(/\bplantSpeed: undefined\b/);
      expect(surfZoneConfigFor(physicalSettingsFor('canyon', conditions, { stage: 2, compute: 'cpu' }), 5, false, { plantSpeed: undefined }).plantSpeed).toBeUndefined();
      vi.stubGlobal('location', { search: '' });
      expect(surfZoneConfigFor(physicalSettingsFor('canyon', conditions, { stage: 2, compute: 'cpu' }), 5, false).plantSpeed).toBeUndefined();
    } finally {
      vi.unstubAllGlobals();
    }
  });

  // The `?faceTrim=on|model` dev switch (step 3.5r): opt-in, the face's tilt is a sensed input of the new surfer's
  // balance model ('on' also holds the face's neutral trim). Anything but the two values, off; online rooms pin it off.
  it('carries the face in the balance\'s own model with `?faceTrim=on|model` (an opt-in dev switch), and no face otherwise', () => {
    expect(faceTrimSwitch('?faceTrim=on')).toEqual({ faceTrim: 'on' });
    expect(faceTrimSwitch('?faceTrim=ON')).toEqual({ faceTrim: 'on' });
    expect(faceTrimSwitch('?faceTrim=model')).toEqual({ faceTrim: 'model' });
    for (const search of ['', '?faceTrim', '?faceTrim=', '?faceTrim=off', '?faceTrim=tilt', '?waterHeel=tilt']) {
      expect(faceTrimSwitch(search), search).toEqual({});
    }
    const conditions = { swell: 'medium', tide: 'mid', wind: 'calm', time: 'midday' } as const;
    try {
      vi.stubGlobal('location', { search: '?faceTrim=on' });
      for (const spot of ['pool', 'canyon'] as const) {
        expect(surfZoneConfigFor(physicalSettingsFor(spot, conditions, { stage: 2, compute: 'cpu' }), 5, false).faceTrim, spot).toBe('on');
      }
      const room = readFileSync(new URL('../main.ts', import.meta.url), 'utf8');
      const pinned = room.slice(room.indexOf('const overrides: Partial<SurfZoneConfig> = {'));
      expect(pinned.slice(0, pinned.indexOf('\n    };'))).toMatch(/\bfaceTrim: undefined\b/);
      expect(surfZoneConfigFor(physicalSettingsFor('canyon', conditions, { stage: 2, compute: 'cpu' }), 5, false, { faceTrim: undefined }).faceTrim).toBeUndefined();
      vi.stubGlobal('location', { search: '' });
      expect(surfZoneConfigFor(physicalSettingsFor('canyon', conditions, { stage: 2, compute: 'cpu' }), 5, false).faceTrim).toBeUndefined();
    } finally {
      vi.unstubAllGlobals();
    }
  });

  // The `?turnGains=firm` dev switch (step 3.6b): opt-in; anything but the one value, off; online rooms pin it off.
  it('firms the balance\'s gains while a lean is asked with `?turnGains=firm` (an opt-in dev switch), and not otherwise', () => {
    expect(turnGainsSwitch('?turnGains=firm')).toEqual({ turnGains: 'firm' });
    expect(turnGainsSwitch('?turnGains=FIRM')).toEqual({ turnGains: 'firm' });
    for (const search of ['', '?turnGains', '?turnGains=', '?turnGains=off', '?turnGains=on', '?leanPace=stance']) {
      expect(turnGainsSwitch(search), search).toEqual({});
    }
    const conditions = { swell: 'medium', tide: 'mid', wind: 'calm', time: 'midday' } as const;
    try {
      vi.stubGlobal('location', { search: '?rider=new&turnGains=firm' });
      expect(surfZoneConfigFor(physicalSettingsFor('canyon', conditions, { stage: 2, compute: 'cpu' }), 5, false).turnGains).toBe('firm');
      const room = readFileSync(new URL('../main.ts', import.meta.url), 'utf8');
      const pinned = room.slice(room.indexOf('const overrides: Partial<SurfZoneConfig> = {'));
      expect(pinned.slice(0, pinned.indexOf('\n    };'))).toMatch(/\bturnGains: undefined\b/);
      vi.stubGlobal('location', { search: '' });
      expect(surfZoneConfigFor(physicalSettingsFor('canyon', conditions, { stage: 2, compute: 'cpu' }), 5, false).turnGains).toBeUndefined();
    } finally {
      vi.unstubAllGlobals();
    }
  });

  // The step 3.6h dev switches (`?pushAnkle`, `?pushTwist`, `?wobbleNotch`): opt-in; only the listed values; online rooms
  // pin them off.
  it('scales and notches the balance\'s feedback with `?pushAnkle`, `?pushTwist` and `?wobbleNotch` (opt-in dev switches), and not otherwise', () => {
    expect(driftSwitches('?pushAnkle=0.5')).toEqual({ pushAnkle: '0.5' });
    expect(driftSwitches('?pushTwist=0.75&wobbleNotch=2')).toEqual({ pushTwist: '0.75', wobbleNotch: '2' });
    expect(driftSwitches('?pushAnkle=0.35&pushTwist=0.25&wobbleNotch=1')).toEqual({ pushAnkle: '0.35', pushTwist: '0.25', wobbleNotch: '1' });
    for (const search of ['', '?pushAnkle', '?pushAnkle=', '?pushAnkle=1', '?pushAnkle=0', '?pushAnkle=0.50', '?pushAnkle=2', '?pushTwist=on', '?wobbleNotch=on', '?wobbleNotch=3', '?turnGains=firm']) {
      expect(driftSwitches(search), search).toEqual({});
    }
    const conditions = { swell: 'medium', tide: 'mid', wind: 'calm', time: 'midday' } as const;
    try {
      vi.stubGlobal('location', { search: '?rider=new&pushAnkle=0.5&pushTwist=0.75&wobbleNotch=2' });
      const on = surfZoneConfigFor(physicalSettingsFor('canyon', conditions, { stage: 2, compute: 'cpu' }), 5, false);
      expect([on.pushAnkle, on.pushTwist, on.wobbleNotch]).toEqual(['0.5', '0.75', '2']);
      const room = readFileSync(new URL('../main.ts', import.meta.url), 'utf8');
      const pinned = room.slice(room.indexOf('const overrides: Partial<SurfZoneConfig> = {'));
      for (const key of ['pushAnkle', 'pushTwist', 'wobbleNotch']) expect(pinned.slice(0, pinned.indexOf('\n    };'))).toMatch(new RegExp(`\\b${key}: undefined\\b`));
      vi.stubGlobal('location', { search: '' });
      const off = surfZoneConfigFor(physicalSettingsFor('canyon', conditions, { stage: 2, compute: 'cpu' }), 5, false);
      expect([off.pushAnkle, off.pushTwist, off.wobbleNotch]).toEqual([undefined, undefined, undefined]);
    } finally {
      vi.unstubAllGlobals();
    }
  });

  // The step 3.6j dev switch (`?turnFirst`): opt-in; only `aim` and `on`; online rooms pin it off.
  it('turns first with `?turnFirst=aim|on` (an opt-in dev switch), and not otherwise', () => {
    expect(turnFirstSwitch('?turnFirst=aim')).toEqual({ turnFirst: 'aim' });
    expect(turnFirstSwitch('?turnFirst=on')).toEqual({ turnFirst: 'on' });
    for (const search of ['', '?turnFirst', '?turnFirst=', '?turnFirst=On', '?turnFirst=off', '?turnFirst=1', '?turnFirst=both', '?turnAim=board']) {
      expect(turnFirstSwitch(search), search).toEqual({});
    }
    const conditions = { swell: 'medium', tide: 'mid', wind: 'calm', time: 'midday' } as const;
    try {
      vi.stubGlobal('location', { search: '?rider=new&turnFirst=on' });
      const on = surfZoneConfigFor(physicalSettingsFor('canyon', conditions, { stage: 2, compute: 'cpu' }), 5, false);
      expect(on.turnFirst).toBe('on');
      const room = readFileSync(new URL('../main.ts', import.meta.url), 'utf8');
      const pinned = room.slice(room.indexOf('const overrides: Partial<SurfZoneConfig> = {'));
      expect(pinned.slice(0, pinned.indexOf('\n    };'))).toMatch(/\bturnFirst: undefined\b/);
      vi.stubGlobal('location', { search: '' });
      const off = surfZoneConfigFor(physicalSettingsFor('canyon', conditions, { stage: 2, compute: 'cpu' }), 5, false);
      expect(off.turnFirst).toBeUndefined();
    } finally {
      vi.unstubAllGlobals();
    }
  });

  // The step 3.6t dev switch (`?deepPicture`): opt-in; only `on`; online rooms pin it off.
  it('designs the deep stances on the validated picture with `?deepPicture=on` (an opt-in dev switch), and not otherwise', () => {
    expect(deepPictureSwitch('?deepPicture=on')).toEqual({ deepPicture: 'on' });
    for (const search of ['', '?deepPicture', '?deepPicture=', '?deepPicture=On', '?deepPicture=off', '?deepPicture=1', '?deepPicture=deep', '?turnFirst=on']) {
      expect(deepPictureSwitch(search), search).toEqual({});
    }
    const conditions = { swell: 'medium', tide: 'mid', wind: 'calm', time: 'midday' } as const;
    try {
      vi.stubGlobal('location', { search: '?rider=new&deepPicture=on' });
      const on = surfZoneConfigFor(physicalSettingsFor('canyon', conditions, { stage: 2, compute: 'cpu' }), 5, false);
      expect(on.deepPicture).toBe('on');
      const room = readFileSync(new URL('../main.ts', import.meta.url), 'utf8');
      const pinned = room.slice(room.indexOf('const overrides: Partial<SurfZoneConfig> = {'));
      expect(pinned.slice(0, pinned.indexOf('\n    };'))).toMatch(/\bdeepPicture: undefined\b/);
      vi.stubGlobal('location', { search: '' });
      const off = surfZoneConfigFor(physicalSettingsFor('canyon', conditions, { stage: 2, compute: 'cpu' }), 5, false);
      expect(off.deepPicture).toBeUndefined();
    } finally {
      vi.unstubAllGlobals();
    }
  });

  // The step 3.9v phase 2 dev switch (`?fastRail`): opt-in; only `on` and `early`, as written; online rooms pin it off.
  it('reads the fast-turn hold with `?fastRail=on` or `?fastRail=early` (an opt-in dev switch), and not otherwise', () => {
    expect(fastRailSwitch('?fastRail=on')).toEqual({ fastRail: 'on' });
    expect(fastRailSwitch('?fastRail=early')).toEqual({ fastRail: 'early' });
    expect(fastRailSwitch('?rider=new&fastRail=on&deepPicture=on')).toEqual({ fastRail: 'on' });
    for (const search of ['', '?fastRail', '?fastRail=', '?fastRail=On', '?fastRail=ON', '?fastRail=Early', '?fastRail=off', '?fastRail=1',
      '?fastRail=G12b', '?fastRail=G12', '?railRows=G12b', '?deepPicture=on']) {
      expect(fastRailSwitch(search), search).toEqual({});
    }
    const conditions = { swell: 'medium', tide: 'mid', wind: 'calm', time: 'midday' } as const;
    try {
      vi.stubGlobal('location', { search: '?rider=new&fastRail=on' });
      const on = surfZoneConfigFor(physicalSettingsFor('canyon', conditions, { stage: 2, compute: 'cpu' }), 5, false);
      expect(on.fastRail).toBe('on');
      vi.stubGlobal('location', { search: '?rider=new&fastRail=early' });
      const early = surfZoneConfigFor(physicalSettingsFor('canyon', conditions, { stage: 2, compute: 'cpu' }), 5, false);
      expect(early.fastRail).toBe('early');
      const room = readFileSync(new URL('../main.ts', import.meta.url), 'utf8');
      const pinned = room.slice(room.indexOf('const overrides: Partial<SurfZoneConfig> = {'));
      expect(pinned.slice(0, pinned.indexOf('\n    };'))).toMatch(/\bfastRail: undefined\b/);
      vi.stubGlobal('location', { search: '' });
      const off = surfZoneConfigFor(physicalSettingsFor('canyon', conditions, { stage: 2, compute: 'cpu' }), 5, false);
      expect(off.fastRail).toBeUndefined();
      vi.stubGlobal('location', { search: '?rider=new&fastRail=off' });
      expect(surfZoneConfigFor(physicalSettingsFor('canyon', conditions, { stage: 2, compute: 'cpu' }), 5, false).fastRail).toBeUndefined();
    } finally {
      vi.unstubAllGlobals();
    }
  });

  // The `?bothHeld` dev switch (2026-12-15): opt-in; only `deeper`, as written; online rooms pin it off.
  it('counts the deeper of the stances held with `?bothHeld=deeper` (an opt-in dev switch), and not otherwise', () => {
    expect(bothHeldSwitch('?rider=new&bothHeld=deeper&fastRail=on')).toEqual({ bothHeld: 'deeper' });
    for (const search of ['', '?bothHeld', '?bothHeld=', '?bothHeld=Deeper', '?bothHeld=on', '?bothHeld=off', '?bothHeld=1', '?deepen=on']) {
      expect(bothHeldSwitch(search), search).toEqual({});
    }
    const conditions = { swell: 'medium', tide: 'mid', wind: 'calm', time: 'midday' } as const;
    const config = () => surfZoneConfigFor(physicalSettingsFor('canyon', conditions, { stage: 2, compute: 'cpu' }), 5, false);
    try {
      vi.stubGlobal('location', { search: '?rider=new&bothHeld=deeper' });
      expect(config().bothHeld).toBe('deeper');
      const room = readFileSync(new URL('../main.ts', import.meta.url), 'utf8');
      const pinned = room.slice(room.indexOf('const overrides: Partial<SurfZoneConfig> = {'));
      expect(pinned.slice(0, pinned.indexOf('\n    };'))).toMatch(/\bbothHeld: undefined\b/);
      vi.stubGlobal('location', { search: '' });
      expect(config().bothHeld).toBeUndefined();
    } finally {
      vi.unstubAllGlobals();
    }
  });

  // The `?waterPicture` dev switch (2026-12-16): opt-in; only `on`, `quick`, `tall`, `plan` and `face`, as written; online rooms pin it off.
  it('reads the balance that knows the water with `?waterPicture=on`, `=quick`, `=tall`, `=plan` or `=face` (an opt-in dev switch), and not otherwise', () => {
    expect(waterPictureSwitch('?rider=new&waterPicture=on&fastRail=on')).toEqual({ waterPicture: 'on' });
    expect(waterPictureSwitch('?waterPicture=quick')).toEqual({ waterPicture: 'quick' });
    expect(waterPictureSwitch('?waterPicture=tall&standRise=slow&kneeEnd=release')).toEqual({ waterPicture: 'tall' });
    expect(waterPictureSwitch('?waterPicture=plan&standRise=gentle&balanceKnees=off&foamLayer=steady')).toEqual({ waterPicture: 'plan' });
    expect(waterPictureSwitch('?waterPicture=face&standRise=gentle&balanceKnees=off&foamLayer=steady')).toEqual({ waterPicture: 'face' });
    for (const search of ['', '?waterPicture', '?waterPicture=', '?waterPicture=On', '?waterPicture=Plan', '?waterPicture=Face', '?waterPicture=Quick', '?waterPicture=Tall', '?waterPicture=deep', '?waterPicture=off', '?waterPicture=1', '?deepPicture=on', '?twistPicture=on']) {
      expect(waterPictureSwitch(search), search).toEqual({});
    }
    const conditions = { swell: 'medium', tide: 'mid', wind: 'calm', time: 'midday' } as const;
    const config = () => surfZoneConfigFor(physicalSettingsFor('canyon', conditions, { stage: 2, compute: 'cpu' }), 5, false);
    try {
      vi.stubGlobal('location', { search: '?rider=new&waterPicture=quick' });
      expect(config().waterPicture).toBe('quick');
      vi.stubGlobal('location', { search: '?rider=new&waterPicture=face' });
      expect(config().waterPicture).toBe('face');
      const room = readFileSync(new URL('../main.ts', import.meta.url), 'utf8');
      const pinned = room.slice(room.indexOf('const overrides: Partial<SurfZoneConfig> = {'));
      expect(pinned.slice(0, pinned.indexOf('\n    };'))).toMatch(/\bwaterPicture: undefined\b/);
      vi.stubGlobal('location', { search: '' });
      expect(config().waterPicture).toBeUndefined();
    } finally {
      vi.unstubAllGlobals();
    }
  });

  // The `?standRise` and `?kneeEnd` dev switches (2026-12-16): opt-in; only `slow` and `release`, as written; online rooms pin them off.
  it('reads the slower rise with `?standRise=slow` and the knees that let go with `?kneeEnd=release` (opt-in dev switches), each alone, and not otherwise', () => {
    expect(standRiseSwitch('?rider=new&standRise=slow&kneeEnd=release')).toEqual({ standRise: 'slow' });
    expect(kneeEndSwitch('?rider=new&standRise=slow&kneeEnd=release')).toEqual({ kneeEnd: 'release' });
    for (const search of ['', '?standRise', '?standRise=', '?standRise=Slow', '?standRise=on', '?standRise=1.2', '?waterPicture=tall', '?kneeEnd=release']) expect(standRiseSwitch(search), search).toEqual({});
    for (const search of ['', '?kneeEnd', '?kneeEnd=', '?kneeEnd=Release', '?kneeEnd=on', '?kneeEnd=0.15', '?waterPicture=tall', '?dipEnd=release']) expect(kneeEndSwitch(search), search).toEqual({});
    const conditions = { swell: 'medium', tide: 'mid', wind: 'calm', time: 'midday' } as const;
    const config = () => surfZoneConfigFor(physicalSettingsFor('canyon', conditions, { stage: 2, compute: 'cpu' }), 5, false);
    try {
      vi.stubGlobal('location', { search: '?rider=new&standRise=slow&kneeEnd=release' });
      expect(config()).toMatchObject({ standRise: 'slow', kneeEnd: 'release' });
      const room = readFileSync(new URL('../main.ts', import.meta.url), 'utf8');
      const pinned = room.slice(room.indexOf('const overrides: Partial<SurfZoneConfig> = {'));
      expect(pinned.slice(0, pinned.indexOf('\n    };'))).toMatch(/\bstandRise: undefined, kneeEnd: undefined\b/);
      vi.stubGlobal('location', { search: '' });
      expect(config().standRise).toBeUndefined();
      expect(config().kneeEnd).toBeUndefined();
    } finally {
      vi.unstubAllGlobals();
    }
  });

  // The `?legPace` dev switch (2026-12-17): opt-in; only `feet`, as written; online rooms pin it off.
  it('reads the legs that wait for the feet with `?legPace=feet` (an opt-in dev switch), and not otherwise', () => {
    expect(legPaceSwitch('?rider=new&waterPicture=on&legPace=feet')).toEqual({ legPace: 'feet' });
    for (const search of ['', '?legPace', '?legPace=', '?legPace=Feet', '?legPace=on', '?legPace=0.15', '?balanceKnees=off', '?leanPace=feet']) expect(legPaceSwitch(search), search).toEqual({});
    const conditions = { swell: 'medium', tide: 'mid', wind: 'calm', time: 'midday' } as const;
    const config = () => surfZoneConfigFor(physicalSettingsFor('canyon', conditions, { stage: 2, compute: 'cpu' }), 5, false);
    try {
      vi.stubGlobal('location', { search: '?rider=new&legPace=feet' });
      expect(config().legPace).toBe('feet');
      const room = readFileSync(new URL('../main.ts', import.meta.url), 'utf8');
      const pinned = room.slice(room.indexOf('const overrides: Partial<SurfZoneConfig> = {'));
      expect(pinned.slice(0, pinned.indexOf('\n    };'))).toMatch(/\blegPace: undefined\b/);
      vi.stubGlobal('location', { search: '' });
      expect(config().legPace).toBeUndefined();
    } finally {
      vi.unstubAllGlobals();
    }
  });

  // The `?backFoot` dev switch (2026-12-17): opt-in; only `press`, as written; online rooms pin it off.
  it('reads the press of the back foot with `?backFoot=press` (an opt-in dev switch), and not otherwise', () => {
    expect(backFootSwitch('?rider=new&waterPicture=face&comeUp=quick&backFoot=press')).toEqual({ backFoot: 'press' });
    for (const search of ['', '?backFoot', '?backFoot=', '?backFoot=Press', '?backFoot=on', '?comeUp=press']) expect(backFootSwitch(search), search).toEqual({});
    const conditions = { swell: 'medium', tide: 'mid', wind: 'calm', time: 'midday' } as const;
    const config = () => surfZoneConfigFor(physicalSettingsFor('canyon', conditions, { stage: 2, compute: 'cpu' }), 5, false);
    try {
      vi.stubGlobal('location', { search: '?rider=new&backFoot=press' });
      expect(config().backFoot).toBe('press');
      const room = readFileSync(new URL('../main.ts', import.meta.url), 'utf8');
      const pinned = room.slice(room.indexOf('const overrides: Partial<SurfZoneConfig> = {'));
      expect(pinned.slice(0, pinned.indexOf('\n    };'))).toMatch(/\bbackFoot: undefined\b/);
      vi.stubGlobal('location', { search: '' });
      expect(config().backFoot).toBeUndefined();
    } finally {
      vi.unstubAllGlobals();
    }
  });

  // The `?comeUp` dev switch (2026-12-17): opt-in; only `quick` or `across`, as written; online rooms pin it off.
  it('reads the surfer who stands up out of a turn with `?comeUp=quick` (an opt-in dev switch), and not otherwise', () => {
    expect(comeUpSwitch('?rider=new&waterPicture=plan&legPace=feet&comeUp=quick')).toEqual({ comeUp: 'quick' });
    expect(comeUpSwitch('?rider=new&waterPicture=plan&legPace=feet&comeUp=across')).toEqual({ comeUp: 'across' });
    for (const search of ['', '?comeUp', '?comeUp=', '?comeUp=Quick', '?comeUp=on', '?comeUp=4', '?legPace=quick', '?waterPicture=quick']) expect(comeUpSwitch(search), search).toEqual({});
    const conditions = { swell: 'medium', tide: 'mid', wind: 'calm', time: 'midday' } as const;
    const config = () => surfZoneConfigFor(physicalSettingsFor('canyon', conditions, { stage: 2, compute: 'cpu' }), 5, false);
    try {
      vi.stubGlobal('location', { search: '?rider=new&comeUp=quick' });
      expect(config().comeUp).toBe('quick');
      const room = readFileSync(new URL('../main.ts', import.meta.url), 'utf8');
      const pinned = room.slice(room.indexOf('const overrides: Partial<SurfZoneConfig> = {'));
      expect(pinned.slice(0, pinned.indexOf('\n    };'))).toMatch(/\bcomeUp: undefined\b/);
      vi.stubGlobal('location', { search: '' });
      expect(config().comeUp).toBeUndefined();
    } finally {
      vi.unstubAllGlobals();
    }
  });

  // The `?leanIn` dev switch (2026-12-17): opt-in; only `quick`, as written; online rooms pin it off.
  it('reads the quicker lean into a turn with `?leanIn=quick` (an opt-in dev switch), and not otherwise', () => {
    expect(leanInSwitch('?rider=new&waterPicture=plan&legPace=feet&leanIn=quick')).toEqual({ leanIn: 'quick' });
    for (const search of ['', '?leanIn', '?leanIn=', '?leanIn=Quick', '?leanIn=on', '?leanIn=4', '?comeUp=quick', '?leanIn=%20quick', '?leanIn=quick%20']) expect(leanInSwitch(search), search).toEqual({});
    const conditions = { swell: 'medium', tide: 'mid', wind: 'calm', time: 'midday' } as const;
    const config = () => surfZoneConfigFor(physicalSettingsFor('canyon', conditions, { stage: 2, compute: 'cpu' }), 5, false);
    try {
      vi.stubGlobal('location', { search: '?rider=new&leanIn=quick' });
      expect(config().leanIn).toBe('quick');
      const room = readFileSync(new URL('../main.ts', import.meta.url), 'utf8');
      const pinned = room.slice(room.indexOf('const overrides: Partial<SurfZoneConfig> = {'));
      expect(pinned.slice(0, pinned.indexOf('\n    };'))).toMatch(/\bleanIn: undefined\b/);
      vi.stubGlobal('location', { search: '' });
      expect(config().leanIn).toBeUndefined();
    } finally {
      vi.unstubAllGlobals();
    }
  });

  // The `?quickHands` dev switch (`docs/research/stability/real-turns/README.md`, 2026-12-28): only `off` (the row in the settings, and nothing until it is turned on there), `on` and `late`, as written; online rooms pin it off.
  it('gives a quick hand a quick turn with `?quickHands=off|on|late`, and not otherwise', () => {
    for (const value of ['off', 'on', 'late'] as const) expect(quickHandsSwitch(`?rider=new&waterPicture=face&quickHands=${value}`)).toEqual({ quickHands: value });
    for (const search of ['', '?quickHands', '?quickHands=', '?quickHands=On', '?quickHands=Off', '?quickHands=1', '?quickhands=on', '?quickHands=%20on']) expect(quickHandsSwitch(search), search).toEqual({});
    const conditions = { swell: 'medium', tide: 'mid', wind: 'calm', time: 'midday' } as const;
    const config = (spot: 'pool' | 'canyon' = 'canyon') => surfZoneConfigFor(physicalSettingsFor(spot, conditions, { stage: 2, compute: 'cpu' }), 5, false);
    try {
      vi.stubGlobal('location', { search: '?rider=new&quickHands=late' });
      for (const spot of ['pool', 'canyon'] as const) expect(config(spot).quickHands, spot).toBe('late');
      const room = readFileSync(new URL('../main.ts', import.meta.url), 'utf8');
      const pinned = room.slice(room.indexOf('const overrides: Partial<SurfZoneConfig> = {'));
      expect(pinned.slice(0, pinned.indexOf('\n    };'))).toMatch(/\bquickHands: undefined\b/);
      vi.stubGlobal('location', { search: '' });
      expect(config().quickHands).toBeUndefined();
    } finally {
      vi.unstubAllGlobals();
    }
  });

  // The `?pressure` dev switch (`docs/research/pressure-map/README.md`): the word alone, beside the page's own list; online rooms pin it off.
  it('tells where the feet press with `?pressure`, and not otherwise', () => {
    for (const search of ['?pressure', '?pressure&sound', '?rider=new&pressure=1']) expect(pressureSwitch(search), search).toEqual({ pressure: true });
    for (const search of ['', '?', '?Pressure', '?plain', '?slowBoard=pressure']) expect(pressureSwitch(search), search).toEqual({});
    const config = () => surfZoneConfigFor(physicalSettingsFor('canyon', { swell: 'medium', tide: 'mid', wind: 'calm', time: 'midday' }, { stage: 2, compute: 'cpu' }), 5, false);
    try {
      vi.stubGlobal('location', { search: '?pressure' });
      expect(config().pressure).toBe(true);
      const room = readFileSync(new URL('../main.ts', import.meta.url), 'utf8');
      const pinned = room.slice(room.indexOf('const overrides: Partial<SurfZoneConfig> = {'));
      expect(pinned.slice(0, pinned.indexOf('\n    };'))).toMatch(/\bpressure: undefined\b/);
      vi.stubGlobal('location', { search: '?sound' });
      expect('pressure' in config()).toBe(false);
    } finally {
      vi.unstubAllGlobals();
    }
  });

  // The `?slowBoard` dev switch (`docs/research/stability/slow-square/BRIEF.md`, 2026-12-23): opt-in; only `square`, as written; online rooms pin it off.
  it('stands the surfer square to the water on a slow board with `?slowBoard=square` (an opt-in dev switch), and not otherwise', () => {
    expect(slowBoardSwitch('?rider=new&waterPicture=face&slowBoard=square')).toEqual({ slowBoard: 'square' });
    for (const search of ['', '?slowBoard', '?slowBoard=', '?slowBoard=Square', '?slowBoard=on', '?slowBoard=off', '?slowBoard=1', '?slowboard=square', '?slowBoard=%20square', '?slowBoard=square%20']) expect(slowBoardSwitch(search), search).toEqual({});
    const conditions = { swell: 'medium', tide: 'mid', wind: 'calm', time: 'midday' } as const;
    const config = (spot: 'pool' | 'canyon' = 'canyon') => surfZoneConfigFor(physicalSettingsFor(spot, conditions, { stage: 2, compute: 'cpu' }), 5, false);
    try {
      vi.stubGlobal('location', { search: '?rider=new&slowBoard=square' });
      for (const spot of ['pool', 'canyon'] as const) expect(config(spot).slowBoard, spot).toBe('square');
      const room = readFileSync(new URL('../main.ts', import.meta.url), 'utf8');
      const pinned = room.slice(room.indexOf('const overrides: Partial<SurfZoneConfig> = {'));
      expect(pinned.slice(0, pinned.indexOf('\n    };'))).toMatch(/\bslowBoard: undefined\b/);
      expect(surfZoneConfigFor(physicalSettingsFor('canyon', conditions, { stage: 2, compute: 'cpu' }), 5, false, { slowBoard: undefined }).slowBoard).toBeUndefined();
      vi.stubGlobal('location', { search: '' });
      expect(config().slowBoard).toBeUndefined();
    } finally {
      vi.unstubAllGlobals();
    }
  });

  // The `?lying` dev switch (`docs/research/stability/lying-body/DESIGN.md`, 2026-12-23): opt-in; only `body`, as written; online rooms pin it off.
  it('gives the lying surfer a body of their own with `?lying=body` (an opt-in dev switch), and not otherwise', () => {
    expect(lyingSwitch('?rider=new&waterPicture=face&lying=body')).toEqual({ lying: 'body' });
    for (const search of ['', '?lying', '?lying=', '?lying=Body', '?lying=on', '?lying=off', '?lying=1', '?Lying=body', '?riderBody=two', '?lying=%20body', '?lying=body%20']) expect(lyingSwitch(search), search).toEqual({});
    const conditions = { swell: 'medium', tide: 'mid', wind: 'calm', time: 'midday' } as const;
    const config = (spot: 'pool' | 'canyon' = 'canyon') => surfZoneConfigFor(physicalSettingsFor(spot, conditions, { stage: 2, compute: 'cpu' }), 5, false);
    try {
      vi.stubGlobal('location', { search: '?rider=new&lying=body' });
      for (const spot of ['pool', 'canyon'] as const) expect(config(spot).lying, spot).toBe('body');
      const room = readFileSync(new URL('../main.ts', import.meta.url), 'utf8');
      const pinned = room.slice(room.indexOf('const overrides: Partial<SurfZoneConfig> = {'));
      expect(pinned.slice(0, pinned.indexOf('\n    };'))).toMatch(/\blying: undefined\b/);
      expect(surfZoneConfigFor(physicalSettingsFor('canyon', conditions, { stage: 2, compute: 'cpu' }), 5, false, { lying: undefined }).lying).toBeUndefined();
      vi.stubGlobal('location', { search: '' });
      expect(config().lying).toBeUndefined();
    } finally {
      vi.unstubAllGlobals();
    }
  });

  // The `?turnHold` dev switch (30 December 2026): opt-in; only `free`, as written; online rooms pin it off.
  it('leaves the balance its own pace in the turn back with `?turnHold=free`, and not otherwise', () => {
    expect(turnHoldSwitch('?turnForce=on&turnHold=free')).toEqual({ turnHold: 'free' });
    for (const search of ['', '?turnHold', '?turnHold=', '?turnHold=Free', '?turnHold=on', '?turnHold=free%20', '?turnForce=on']) expect(turnHoldSwitch(search), search).toEqual({});
    const conditions = { swell: 'medium', tide: 'mid', wind: 'calm', time: 'midday' } as const;
    try {
      vi.stubGlobal('location', { search: '?rider=new&turnForce=on&turnHold=free' });
      expect(surfZoneConfigFor(physicalSettingsFor('canyon', conditions, { stage: 2, compute: 'cpu' }), 5, false).turnHold).toBe('free');
    } finally { vi.unstubAllGlobals(); }
    const room = readFileSync(new URL('../main.ts', import.meta.url), 'utf8');
    const pinned = room.slice(room.indexOf('const overrides: Partial<SurfZoneConfig> = {'));
    expect(pinned.slice(0, pinned.indexOf('\n    };'))).toMatch(/\bturnHold: undefined\b/);
  });

  // The `?turnBack` dev switch (1 January 2027): opt-in; only `long`, as written; the page's own list says `own`; online rooms pin it off.
  it('makes the turn back the long one with `?turnBack=long`, and not otherwise', () => {
    expect(turnBackSwitch('?turnForce=on&turnBack=long')).toEqual({ turnBack: 'long' });
    for (const search of ['', '?turnBack', '?turnBack=', '?turnBack=Long', '?turnBack=on', '?turnBack=own', '?turnBack=long%20', '?turnForce=on']) expect(turnBackSwitch(search), search).toEqual({});
    const conditions = { swell: 'medium', tide: 'mid', wind: 'calm', time: 'midday' } as const;
    try {
      vi.stubGlobal('location', { search: '?rider=new&turnForce=on&turnBack=long' });
      expect(surfZoneConfigFor(physicalSettingsFor('canyon', conditions, { stage: 2, compute: 'cpu' }), 5, false).turnBack).toBe('long');
    } finally { vi.unstubAllGlobals(); }
    const room = readFileSync(new URL('../main.ts', import.meta.url), 'utf8');
    const pinned = room.slice(room.indexOf('const overrides: Partial<SurfZoneConfig> = {'));
    expect(pinned.slice(0, pinned.indexOf('\n    };'))).toMatch(/\bturnBack: undefined\b/);
  });

  // The `?deckRead` dev switch (30 December 2026): only `board`, as written; the page's own list says `board`; online rooms pin it off.
  it('lets the balance read the deck on the board itself with `?deckRead=board` (on in the list of the page), and not otherwise', () => {
    expect(deckReadSwitch('?rider=new&waterPicture=face&deckRead=board')).toEqual({ deckRead: 'board' });
    for (const search of ['', '?deckRead', '?deckRead=', '?deckRead=Board', '?deckRead=on', '?deckRead=off', '?deckRead=1', '?deckread=board', '?deckRead=%20board', '?deckRead=board%20']) expect(deckReadSwitch(search), search).toEqual({});
    const conditions = { swell: 'medium', tide: 'mid', wind: 'calm', time: 'midday' } as const;
    const config = (spot: 'pool' | 'canyon' = 'canyon') => surfZoneConfigFor(physicalSettingsFor(spot, conditions, { stage: 2, compute: 'cpu' }), 5, false);
    try {
      vi.stubGlobal('location', { search: '?rider=new&deckRead=board' });
      for (const spot of ['pool', 'canyon'] as const) expect(config(spot).deckRead, spot).toBe('board');
      vi.stubGlobal('location', { search: '' });
      expect(config().deckRead).toBeUndefined();
    } finally {
      vi.unstubAllGlobals();
    }
    const read = (path: string): string => readFileSync(new URL(path, import.meta.url), 'utf8');
    const room = read('../main.ts'), pinned = room.slice(room.indexOf('const overrides: Partial<SurfZoneConfig> = {'));
    expect(pinned.slice(0, pinned.indexOf('\n    };'))).toMatch(/\bdeckRead: undefined\b/);
    // In the game: the page's own list has it on, and the piece `balance` leaves it out.
    expect(read('../../index.html')).toMatch(/\bwaterPicture=face deckRead=board\b/);
    expect(read('../devTools.ts')).toMatch(/\bbalance: \{ deckRead: undefined \}/);
  });
  // The `?snapLine` dev switch (31 December 2026): opt-in; only `free`, `throw` and `always`, as written; online rooms pin it off.
  it('lets the Snap answer from a straight line with `?snapLine=free|throw|always` (an opt-in dev switch), and not otherwise', () => {
    for (const form of ['free', 'throw', 'always']) expect(snapLineSwitch(`?rider=new&waterPicture=face&snapLine=${form}`)).toEqual({ snapLine: form });
    for (const search of ['', '?snapLine', '?snapLine=', '?snapLine=Throw', '?snapLine=on', '?snapLine=off', '?snapLine=1', '?snapline=throw', '?snapLine=%20throw', '?snapLine=throw%20', '?snapLine=Always']) expect(snapLineSwitch(search), search).toEqual({});
    const conditions = { swell: 'medium', tide: 'mid', wind: 'calm', time: 'midday' } as const;
    const config = (spot: 'pool' | 'canyon' = 'canyon') => surfZoneConfigFor(physicalSettingsFor(spot, conditions, { stage: 2, compute: 'cpu' }), 5, false);
    try {
      vi.stubGlobal('location', { search: '?rider=new&snapLine=throw' });
      for (const spot of ['pool', 'canyon'] as const) expect(config(spot).snapLine, spot).toBe('throw');
      vi.stubGlobal('location', { search: '?rider=new&snapLine=always' });
      expect(config().snapLine).toBe('always');
      vi.stubGlobal('location', { search: '' });
      expect(config().snapLine).toBeUndefined();
    } finally {
      vi.unstubAllGlobals();
    }
    const read = (path: string): string => readFileSync(new URL(path, import.meta.url), 'utf8');
    const room = read('../main.ts'), pinned = room.slice(room.indexOf('const overrides: Partial<SurfZoneConfig> = {'));
    expect(pinned.slice(0, pinned.indexOf('\n    };'))).toMatch(/\bsnapLine: undefined\b/);
    // In the game: the page's own list of switches has it on, and one word leaves it out.
    expect(read('../../index.html')).toMatch(/\bsnapMove=light snapLine=always\b/);
    expect(read('../devTools.ts')).toMatch(/\bline: \{ snapLine: undefined \}/);
    expect(read('../devTools.ts')).toMatch(/\balways: \{ snapLine: 'throw' \}/);
  });

  // The `?seaSets` dev switch: the Canyon's alone; online rooms pin it off. The page's own list of switches has it on, and one word leaves it out.
  it('brings the Canyon`s waves in sets with `?seaSets=on`, as the page`s own list asks, and not otherwise', () => {
    expect(seaSetsSwitch('?canyonLine=reef&seaSets=on')).toEqual({ seaSets: 'on' });
    for (const search of ['', '?seaSets', '?seaSets=', '?seaSets=off', '?seaSets=1', '?seasets=on']) expect(seaSetsSwitch(search), search).toEqual({});
    const conditions = { swell: 'big', tide: 'mid', wind: 'calm', time: 'midday' } as const;
    const config = (spot: 'pool' | 'canyon' = 'canyon') => surfZoneConfigFor(physicalSettingsFor(spot, conditions, { stage: 2, compute: 'cpu' }), 5, false);
    try {
      vi.stubGlobal('location', { search: '?canyonWaves=true&canyonLine=reef&seaSets=on' });
      expect(config().seaSets).toBe('on');
      expect(config('pool').seaSets).toBeUndefined();
      const room = readFileSync(new URL('../main.ts', import.meta.url), 'utf8');
      const pinned = room.slice(room.indexOf('const overrides: Partial<SurfZoneConfig> = {'));
      expect(pinned.slice(0, pinned.indexOf('\n    };'))).toMatch(/\bseaSets: undefined\b/);
      expect(readFileSync(new URL('../../index.html', import.meta.url), 'utf8')).toMatch(/\bcanyonLine=reef seaSets=on\b/);
      expect(readFileSync(new URL('../devTools.ts', import.meta.url), 'utf8')).toMatch(/\bsets: \{ seaSets: undefined \}/);
      vi.stubGlobal('location', { search: '' });
      expect(config().seaSets).toBeUndefined();
    } finally {
      vi.unstubAllGlobals();
    }
  });

  // The `?swellForm` dev switch: the Canyon's alone, its own word as written; online rooms pin it off.
  it('brings the Canyon`s waves as whole waves with `?swellForm=whole`, and not otherwise', () => {
    expect(swellFormSwitch('?canyonLine=reef&swellForm=whole')).toEqual({ swellForm: 'whole' });
    for (const search of ['', '?swellForm', '?swellForm=', '?swellForm=on', '?swellForm=Whole', '?swellform=whole']) expect(swellFormSwitch(search), search).toEqual({});
    const conditions = { swell: 'big', tide: 'mid', wind: 'calm', time: 'midday' } as const;
    const config = (spot: 'pool' | 'canyon' = 'canyon') => surfZoneConfigFor(physicalSettingsFor(spot, conditions, { stage: 2, compute: 'cpu' }), 5, false);
    try {
      vi.stubGlobal('location', { search: '?canyonWaves=true&canyonLine=reef&swellForm=whole' });
      expect(config().swellForm).toBe('whole');
      expect(config('pool').swellForm).toBeUndefined();
      const room = readFileSync(new URL('../main.ts', import.meta.url), 'utf8');
      const pinned = room.slice(room.indexOf('const overrides: Partial<SurfZoneConfig> = {'));
      expect(pinned.slice(0, pinned.indexOf('\n    };'))).toMatch(/\bswellForm: undefined\b/);
      vi.stubGlobal('location', { search: '' });
      expect(config().swellForm).toBeUndefined();
    } finally {
      vi.unstubAllGlobals();
    }
  });

  // The `?wallGlide` dev switch: opt-in; only its own words, as written; online rooms pin it off.
  it('lets the board carry at steep angles what towed plates carry with `?wallGlide=on` (an opt-in dev switch), and not otherwise', () => {
    expect(wallGlideSwitch('?rider=new&waterPicture=face&wallGlide=on')).toEqual({ wallGlide: 'on' });
    for (const search of ['', '?wallGlide', '?wallGlide=', '?wallGlide=On', '?wallGlide=off', '?wallGlide=1', '?wallGlide=true', '?wallglide=on', '?wallGlide=%20on', '?wallGlide=on%20']) expect(wallGlideSwitch(search), search).toEqual({});
    const conditions = { swell: 'medium', tide: 'mid', wind: 'calm', time: 'midday' } as const;
    const config = (spot: 'pool' | 'canyon' = 'canyon') => surfZoneConfigFor(physicalSettingsFor(spot, conditions, { stage: 2, compute: 'cpu' }), 5, false);
    try {
      vi.stubGlobal('location', { search: '?rider=new&wallGlide=on' });
      for (const spot of ['pool', 'canyon'] as const) expect(config(spot).wallGlide, spot).toBe('on');
      const room = readFileSync(new URL('../main.ts', import.meta.url), 'utf8');
      const pinned = room.slice(room.indexOf('const overrides: Partial<SurfZoneConfig> = {'));
      expect(pinned.slice(0, pinned.indexOf('\n    };'))).toMatch(/\bwallGlide: undefined\b/);
      vi.stubGlobal('location', { search: '' });
      expect(config().wallGlide).toBeUndefined();
    } finally {
      vi.unstubAllGlobals();
    }
  });

  // The `?railWet` dev switch (3.8m, brought here 2026-12-23): opt-in; only `on`, as written; online rooms pin it off.
  it('lets the water climb the tilted board with `?railWet=on` (an opt-in dev switch), and not otherwise', () => {
    expect(railWetSwitch('?rider=new&waterPicture=face&railWet=on')).toEqual({ railWet: 'on' });
    for (const search of ['', '?railWet', '?railWet=', '?railWet=On', '?railWet=ON', '?railWet=off', '?railWet=1', '?railWet=wet', '?railWet=true', '?railPlant=wet', '?deckHollow=on', '?railWet=%20on', '?railWet=on%20']) expect(railWetSwitch(search), search).toEqual({});
    const conditions = { swell: 'medium', tide: 'mid', wind: 'calm', time: 'midday' } as const;
    const config = (spot: 'pool' | 'canyon' = 'canyon') => surfZoneConfigFor(physicalSettingsFor(spot, conditions, { stage: 2, compute: 'cpu' }), 5, false);
    try {
      vi.stubGlobal('location', { search: '?rider=new&railWet=on' });
      for (const spot of ['pool', 'canyon'] as const) expect(config(spot).railWet, spot).toBe('on');
      const room = readFileSync(new URL('../main.ts', import.meta.url), 'utf8');
      const pinned = room.slice(room.indexOf('const overrides: Partial<SurfZoneConfig> = {'));
      expect(pinned.slice(0, pinned.indexOf('\n    };'))).toMatch(/\brailWet: undefined\b/);
      expect(surfZoneConfigFor(physicalSettingsFor('canyon', conditions, { stage: 2, compute: 'cpu' }), 5, false, { railWet: undefined }).railWet).toBeUndefined();
      vi.stubGlobal('location', { search: '' });
      expect(config().railWet).toBeUndefined();
    } finally {
      vi.unstubAllGlobals();
    }
  });

  // `?standRise=gentle` and the `?balanceKnees` dev switch (2026-12-16): opt-in; only `gentle` and `off`, as written; online rooms pin them off.
  it('reads the gentle rise with `?standRise=gentle` and a balance that leaves the knees alone with `?balanceKnees=off` (opt-in dev switches), each alone, and not otherwise', () => {
    expect(standRiseSwitch('?rider=new&standRise=gentle&balanceKnees=off')).toEqual({ standRise: 'gentle' });
    expect(balanceKneesSwitch('?rider=new&standRise=gentle&balanceKnees=off')).toEqual({ balanceKnees: 'off' });
    expect(standRiseSwitch('?standRise=Gentle')).toEqual({});
    // `path` (2026-12-24, `docs/research/stability/one-rise/README.md`): `gentle` with the pose and the legs going one way once a stance is held.
    expect(standRiseSwitch('?rider=new&standRise=path&balanceKnees=off')).toEqual({ standRise: 'path' });
    for (const search of ['?standRise=Path', '?standRise=paths', '?standRise=low', '?risePath=on']) expect(standRiseSwitch(search), search).toEqual({});
    for (const search of ['', '?balanceKnees', '?balanceKnees=', '?balanceKnees=Off', '?balanceKnees=on', '?balanceKnees=0', '?waterPicture=plan', '?kneeEnd=release']) expect(balanceKneesSwitch(search), search).toEqual({});
    const conditions = { swell: 'medium', tide: 'mid', wind: 'calm', time: 'midday' } as const;
    const config = () => surfZoneConfigFor(physicalSettingsFor('canyon', conditions, { stage: 2, compute: 'cpu' }), 5, false);
    try {
      vi.stubGlobal('location', { search: '?rider=new&waterPicture=plan&standRise=gentle&balanceKnees=off' });
      expect(config()).toMatchObject({ waterPicture: 'plan', standRise: 'gentle', balanceKnees: 'off' });
      vi.stubGlobal('location', { search: '?rider=new&waterPicture=face&standRise=path' });
      expect(config()).toMatchObject({ waterPicture: 'face', standRise: 'path' });
      const room = readFileSync(new URL('../main.ts', import.meta.url), 'utf8');
      const pinned = room.slice(room.indexOf('const overrides: Partial<SurfZoneConfig> = {'));
      expect(pinned.slice(0, pinned.indexOf('\n    };'))).toMatch(/\bbalanceKnees: undefined\b/);
      vi.stubGlobal('location', { search: '' });
      expect(config().balanceKnees).toBeUndefined();
    } finally {
      vi.unstubAllGlobals();
    }
  });

  // The step 3.6s dev switch (`?slipAim`): opt-in; only `loose`, `game` and `both`; online rooms pin it off.
  it('aims the slip the board makes with `?slipAim=loose|game|both` (an opt-in dev switch), and not otherwise', () => {
    expect(slipAimSwitch('?slipAim=loose')).toEqual({ slipAim: 'loose' });
    expect(slipAimSwitch('?slipAim=game')).toEqual({ slipAim: 'game' });
    expect(slipAimSwitch('?slipAim=both')).toEqual({ slipAim: 'both' });
    for (const search of ['', '?slipAim', '?slipAim=', '?slipAim=Loose', '?slipAim=off', '?slipAim=1', '?slipAim=on', '?turnFirst=aim']) {
      expect(slipAimSwitch(search), search).toEqual({});
    }
    const conditions = { swell: 'medium', tide: 'mid', wind: 'calm', time: 'midday' } as const;
    try {
      vi.stubGlobal('location', { search: '?rider=new&slipAim=both' });
      const on = surfZoneConfigFor(physicalSettingsFor('canyon', conditions, { stage: 2, compute: 'cpu' }), 5, false);
      expect(on.slipAim).toBe('both');
      const room = readFileSync(new URL('../main.ts', import.meta.url), 'utf8');
      const pinned = room.slice(room.indexOf('const overrides: Partial<SurfZoneConfig> = {'));
      expect(pinned.slice(0, pinned.indexOf('\n    };'))).toMatch(/\bslipAim: undefined\b/);
      vi.stubGlobal('location', { search: '' });
      const off = surfZoneConfigFor(physicalSettingsFor('canyon', conditions, { stage: 2, compute: 'cpu' }), 5, false);
      expect(off.slipAim).toBeUndefined();
    } finally {
      vi.unstubAllGlobals();
    }
  });

  // The step 3.6u dev switches (`?deepScope`, `?slipShare`): opt-in; only `stance` and `third`; online rooms pin them off.
  it('scopes the deep picture and the slip share to the entry mark with `?deepScope=stance` and `?slipShare=third` (opt-in dev switches), and not otherwise', () => {
    expect(calmTurnSwitches('?deepScope=stance')).toEqual({ deepScope: 'stance' });
    expect(calmTurnSwitches('?slipShare=third')).toEqual({ slipShare: 'third' });
    expect(calmTurnSwitches('?deepPicture=on&deepScope=stance&slipShare=third')).toEqual({ deepScope: 'stance', slipShare: 'third' });
    for (const search of ['', '?deepScope', '?deepScope=', '?deepScope=Stance', '?deepScope=on', '?slipShare=1/3', '?slipShare=0.33', '?slipShare=Third', '?slipAim=game', '?deepPicture=on']) {
      expect(calmTurnSwitches(search), search).toEqual({});
    }
    const conditions = { swell: 'medium', tide: 'mid', wind: 'calm', time: 'midday' } as const;
    try {
      vi.stubGlobal('location', { search: '?rider=new&deepPicture=on&deepScope=stance&slipShare=third' });
      const on = surfZoneConfigFor(physicalSettingsFor('canyon', conditions, { stage: 2, compute: 'cpu' }), 5, false);
      expect(on.deepScope).toBe('stance');
      expect(on.slipShare).toBe('third');
      expect(on.deepPicture).toBe('on');
      const room = readFileSync(new URL('../main.ts', import.meta.url), 'utf8');
      const pinned = room.slice(room.indexOf('const overrides: Partial<SurfZoneConfig> = {'));
      expect(pinned.slice(0, pinned.indexOf('\n    };'))).toMatch(/\bdeepScope: undefined\b/);
      expect(pinned.slice(0, pinned.indexOf('\n    };'))).toMatch(/\bslipShare: undefined\b/);
      vi.stubGlobal('location', { search: '' });
      const off = surfZoneConfigFor(physicalSettingsFor('canyon', conditions, { stage: 2, compute: 'cpu' }), 5, false);
      expect(off.deepScope).toBeUndefined();
      expect(off.slipShare).toBeUndefined();
    } finally {
      vi.unstubAllGlobals();
    }
  });

  // The step 3.6w dev switch (`?slipEnd`): opt-in; only `release`; online rooms pin it off.
  it('ends the slip share at the release with `?slipEnd=release` (opt-in dev switch), and not otherwise', () => {
    expect(calmTurnSwitches('?slipEnd=release')).toEqual({ slipEnd: 'release' });
    expect(calmTurnSwitches('?deepPicture=on&deepScope=stance&slipShare=third&slipEnd=release')).toEqual({ deepScope: 'stance', slipShare: 'third', slipEnd: 'release' });
    for (const search of ['?slipEnd', '?slipEnd=', '?slipEnd=Release', '?slipEnd=on', '?slipEnd=centre']) {
      expect(calmTurnSwitches(search), search).toEqual({});
    }
    const conditions = { swell: 'medium', tide: 'mid', wind: 'calm', time: 'midday' } as const;
    try {
      vi.stubGlobal('location', { search: '?rider=new&deepPicture=on&deepScope=stance&slipShare=third&slipEnd=release' });
      const on = surfZoneConfigFor(physicalSettingsFor('canyon', conditions, { stage: 2, compute: 'cpu' }), 5, false);
      expect(on.slipEnd).toBe('release');
      expect(on.slipShare).toBe('third');
      const room = readFileSync(new URL('../main.ts', import.meta.url), 'utf8');
      const pinned = room.slice(room.indexOf('const overrides: Partial<SurfZoneConfig> = {'));
      expect(pinned.slice(0, pinned.indexOf('\n    };'))).toMatch(/\bslipEnd: undefined\b/);
      vi.stubGlobal('location', { search: '' });
      const off = surfZoneConfigFor(physicalSettingsFor('canyon', conditions, { stage: 2, compute: 'cpu' }), 5, false);
      expect(off.slipEnd).toBeUndefined();
    } finally {
      vi.unstubAllGlobals();
    }
  });

  // The step 3.6i dev switches (`?turnAim`, `?turnPlan`, `?notchScope`): opt-in; only the listed values; online rooms pin them off.
  it('aims and plans the turn and scopes the notch with `?turnAim`, `?turnPlan` and `?notchScope` (opt-in dev switches), and not otherwise', () => {
    expect(entrySwitches('?turnAim=board')).toEqual({ turnAim: 'board' });
    expect(entrySwitches('?turnPlan=0.25&notchScope=state')).toEqual({ turnPlan: '0.25', notchScope: 'state' });
    expect(entrySwitches('?turnAim=board&turnPlan=0.15&notchScope=stance')).toEqual({ turnAim: 'board', turnPlan: '0.15', notchScope: 'stance' });
    for (const search of ['', '?turnAim', '?turnAim=on', '?turnPlan=1', '?turnPlan=0.250', '?turnPlan=', '?notchScope=on', '?notchScope=both', '?wobbleNotch=1']) {
      expect(entrySwitches(search), search).toEqual({});
    }
    const conditions = { swell: 'medium', tide: 'mid', wind: 'calm', time: 'midday' } as const;
    try {
      vi.stubGlobal('location', { search: '?rider=new&turnAim=board&turnPlan=0.5&wobbleNotch=1&notchScope=stance' });
      const on = surfZoneConfigFor(physicalSettingsFor('canyon', conditions, { stage: 2, compute: 'cpu' }), 5, false);
      expect([on.turnAim, on.turnPlan, on.notchScope]).toEqual(['board', '0.5', 'stance']);
      const room = readFileSync(new URL('../main.ts', import.meta.url), 'utf8');
      const pinned = room.slice(room.indexOf('const overrides: Partial<SurfZoneConfig> = {'));
      for (const key of ['turnAim', 'turnPlan', 'notchScope']) expect(pinned.slice(0, pinned.indexOf('\n    };'))).toMatch(new RegExp(`\\b${key}: undefined\\b`));
      vi.stubGlobal('location', { search: '' });
      const off = surfZoneConfigFor(physicalSettingsFor('canyon', conditions, { stage: 2, compute: 'cpu' }), 5, false);
      expect([off.turnAim, off.turnPlan, off.notchScope]).toEqual([undefined, undefined, undefined]);
    } finally {
      vi.unstubAllGlobals();
    }
  });

  // The `?leanPace=stance` dev switch (step 3.6b): opt-in, the lean asked's pace at the stance's height. Anything but the
  // one value, off; online rooms pin it off.
  it('paces the lean asked at the stance\'s height with `?leanPace=stance` (an opt-in dev switch), and not otherwise', () => {
    expect(leanPaceSwitch('?leanPace=stance')).toEqual({ leanPace: 'stance' });
    expect(leanPaceSwitch('?leanPace=STANCE')).toEqual({ leanPace: 'stance' });
    for (const search of ['', '?leanPace', '?leanPace=', '?leanPace=off', '?leanPace=on', '?leanPace=fast', '?holdLine=ref']) {
      expect(leanPaceSwitch(search), search).toEqual({});
    }
    const conditions = { swell: 'medium', tide: 'mid', wind: 'calm', time: 'midday' } as const;
    try {
      vi.stubGlobal('location', { search: '?rider=new&leanPace=stance' });
      for (const spot of ['pool', 'canyon'] as const) {
        expect(surfZoneConfigFor(physicalSettingsFor(spot, conditions, { stage: 2, compute: 'cpu' }), 5, false).leanPace, spot).toBe('stance');
      }
      const room = readFileSync(new URL('../main.ts', import.meta.url), 'utf8');
      const pinned = room.slice(room.indexOf('const overrides: Partial<SurfZoneConfig> = {'));
      expect(pinned.slice(0, pinned.indexOf('\n    };'))).toMatch(/\bleanPace: undefined\b/);
      vi.stubGlobal('location', { search: '' });
      expect(surfZoneConfigFor(physicalSettingsFor('canyon', conditions, { stage: 2, compute: 'cpu' }), 5, false).leanPace).toBeUndefined();
    } finally {
      vi.unstubAllGlobals();
    }
  });

  // The `?holdLine=ref` dev switch (step 3.5s): opt-in, the new surfer's balance holds the line with the stick centred.
  // Anything but the one value, off; online rooms pin it off.
  it('holds the line with the stick centred with `?holdLine=ref` (an opt-in dev switch), and holds none otherwise', () => {
    expect(holdLineSwitch('?holdLine=ref')).toEqual({ holdLine: 'ref' });
    expect(holdLineSwitch('?holdLine=REF')).toEqual({ holdLine: 'ref' });
    for (const search of ['', '?holdLine', '?holdLine=', '?holdLine=off', '?holdLine=lean', '?holdLine=on', '?faceTrim=on']) {
      expect(holdLineSwitch(search), search).toEqual({});
    }
    const conditions = { swell: 'medium', tide: 'mid', wind: 'calm', time: 'midday' } as const;
    try {
      vi.stubGlobal('location', { search: '?faceTrim=on&holdLine=ref' });
      for (const spot of ['pool', 'canyon'] as const) {
        expect(surfZoneConfigFor(physicalSettingsFor(spot, conditions, { stage: 2, compute: 'cpu' }), 5, false).holdLine, spot).toBe('ref');
      }
      const room = readFileSync(new URL('../main.ts', import.meta.url), 'utf8');
      const pinned = room.slice(room.indexOf('const overrides: Partial<SurfZoneConfig> = {'));
      expect(pinned.slice(0, pinned.indexOf('\n    };'))).toMatch(/\bholdLine: undefined\b/);
      expect(surfZoneConfigFor(physicalSettingsFor('canyon', conditions, { stage: 2, compute: 'cpu' }), 5, false, { holdLine: undefined }).holdLine).toBeUndefined();
      vi.stubGlobal('location', { search: '' });
      expect(surfZoneConfigFor(physicalSettingsFor('canyon', conditions, { stage: 2, compute: 'cpu' }), 5, false).holdLine).toBeUndefined();
    } finally {
      vi.unstubAllGlobals();
    }
  });

  // The `?cueLater=on` dev switch (step 3.5u): opt-in, the pop-up cue the player is shown waits until the board can carry
  // a stand. Anything but the one value, off; online rooms pin it off.
  it('holds the player\'s cue back with `?cueLater=on` (an opt-in dev switch), and shows it as it ships otherwise', () => {
    expect(cueLaterSwitch('?cueLater=on')).toEqual({ cueLater: 'on' });
    expect(cueLaterSwitch('?cueLater=ON')).toEqual({ cueLater: 'on' });
    for (const search of ['', '?cueLater', '?cueLater=', '?cueLater=off', '?cueLater=3.6', '?holdLine=ref']) {
      expect(cueLaterSwitch(search), search).toEqual({});
    }
    const conditions = { swell: 'medium', tide: 'mid', wind: 'calm', time: 'midday' } as const;
    try {
      vi.stubGlobal('location', { search: '?cueLater=on' });
      for (const spot of ['pool', 'canyon'] as const) {
        expect(surfZoneConfigFor(physicalSettingsFor(spot, conditions, { stage: 2, compute: 'cpu' }), 5, false).cueLater, spot).toBe('on');
      }
      const room = readFileSync(new URL('../main.ts', import.meta.url), 'utf8');
      const pinned = room.slice(room.indexOf('const overrides: Partial<SurfZoneConfig> = {'));
      expect(pinned.slice(0, pinned.indexOf('\n    };'))).toMatch(/\bcueLater: undefined\b/);
      expect(surfZoneConfigFor(physicalSettingsFor('canyon', conditions, { stage: 2, compute: 'cpu' }), 5, false, { cueLater: undefined }).cueLater).toBeUndefined();
      vi.stubGlobal('location', { search: '' });
      expect(surfZoneConfigFor(physicalSettingsFor('canyon', conditions, { stage: 2, compute: 'cpu' }), 5, false).cueLater).toBeUndefined();
    } finally {
      vi.unstubAllGlobals();
    }
  });

  // The `?deckHollow=on` dev switch (deck-hollow, 2026-11-10): opt-in, every spot's banked planing board keeping its deck
  // and the rider's legs dry in the open hollow; anything else, and an online room, leave the default.
  it('keeps the hollow over a banked deck with `?deckHollow=on` (an opt-in dev switch), and rides as before otherwise', () => {
    expect(deckHollowSwitch('?deckHollow=on')).toEqual({ deckHollow: 'on' });
    expect(deckHollowSwitch('?deckHollow=ON')).toEqual({ deckHollow: 'on' });
    // 3.8j: `?deckHollow=dry`, the hollow plus the tail's air path (Vicente's rule 12), its own value of the same switch.
    expect(deckHollowSwitch('?deckHollow=dry')).toEqual({ deckHollow: 'dry' });
    expect(deckHollowSwitch('?deckHollow=Dry')).toEqual({ deckHollow: 'dry' });
    for (const search of ['', '?deckHollow', '?deckHollow=', '?deckHollow=off', '?deckHollow=wet', '?deckHollow=dryer', '?agile=on']) expect(deckHollowSwitch(search), search).toEqual({});
    const conditions = { swell: 'medium', tide: 'mid', wind: 'calm', time: 'midday' } as const;
    try {
      vi.stubGlobal('location', { search: '?deckHollow=on' });
      for (const spot of ['pool', 'canyon'] as const) {
        expect(surfZoneConfigFor(physicalSettingsFor(spot, conditions, { stage: 2, compute: 'cpu' }), 5, false).deckHollow, spot).toBe('on');
      }
      expect(surfZoneConfigFor(physicalSettingsFor('canyon', conditions, { stage: 2, compute: 'cpu' }), 5, false, { deckHollow: undefined }).deckHollow).toBeUndefined();
      vi.stubGlobal('location', { search: '?deckHollow=dry' });
      for (const spot of ['pool', 'canyon'] as const) {
        expect(surfZoneConfigFor(physicalSettingsFor(spot, conditions, { stage: 2, compute: 'cpu' }), 5, false).deckHollow, spot).toBe('dry');
      }
      // Online rooms pin it off (`main.ts`), whatever the value.
      expect(surfZoneConfigFor(physicalSettingsFor('canyon', conditions, { stage: 2, compute: 'cpu' }), 5, false, { deckHollow: undefined }).deckHollow).toBeUndefined();
      vi.stubGlobal('location', { search: '' });
      expect(surfZoneConfigFor(physicalSettingsFor('canyon', conditions, { stage: 2, compute: 'cpu' }), 5, false).deckHollow).toBeUndefined();
    } finally {
      vi.unstubAllGlobals();
    }
  });
  // The `?snapStamp=on` dev switch (snap-stamp, 2026-11-08): opt-in, every spot's rider stamping on a full steer under
  // Snap; anything else, and an online room, leave the default (Snap's carve).
  it('stamps on a full steer under Snap with `?snapStamp=on` (an opt-in dev switch), and carves as before otherwise', () => {
    expect(snapStampSwitch('?snapStamp=on')).toEqual({ snapStamp: 'on' });
    expect(snapStampSwitch('?snapStamp=ON')).toEqual({ snapStamp: 'on' });
    for (const search of ['', '?snapStamp', '?snapStamp=', '?snapStamp=off', '?snap=off']) expect(snapStampSwitch(search), search).toEqual({});
    const conditions = { swell: 'medium', tide: 'mid', wind: 'calm', time: 'midday' } as const;
    try {
      vi.stubGlobal('location', { search: '?snapStamp=on' });
      for (const spot of ['pool', 'canyon'] as const) {
        expect(surfZoneConfigFor(physicalSettingsFor(spot, conditions, { stage: 2, compute: 'cpu' }), 5, false).snapStamp, spot).toBe('on');
      }
      expect(surfZoneConfigFor(physicalSettingsFor('canyon', conditions, { stage: 2, compute: 'cpu' }), 5, false, { snapStamp: undefined }).snapStamp).toBeUndefined();
      vi.stubGlobal('location', { search: '' });
      expect(surfZoneConfigFor(physicalSettingsFor('canyon', conditions, { stage: 2, compute: 'cpu' }), 5, false).snapStamp).toBeUndefined();
    } finally {
      vi.unstubAllGlobals();
    }
  });

  // The `?snapPivot=lean` dev switch (snap-lean, 2026-11-05): opt-in, every spot's rider leaning Snap for its own turn,
  // carried in the config to the worker; anything else, and an online room, leave the default (the steer's 50°).
  it('leans Snap for its own turn with `?snapPivot=lean` (an opt-in dev switch), and as the steer asks otherwise', () => {
    expect(snapPivotSwitch('?snapPivot=lean')).toEqual({ snapPivot: 'lean' });
    expect(snapPivotSwitch('?snapPivot=LEAN')).toEqual({ snapPivot: 'lean' });
    for (const search of ['', '?snapPivot', '?snapPivot=', '?snapPivot=old', '?snapPivot=on', '?snapQuick=old']) expect(snapPivotSwitch(search), search).toEqual({});
    const conditions = { swell: 'medium', tide: 'mid', wind: 'calm', time: 'midday' } as const;
    try {
      vi.stubGlobal('location', { search: '?snapPivot=lean' });
      for (const spot of ['pool', 'canyon'] as const) {
        expect(surfZoneConfigFor(physicalSettingsFor(spot, conditions, { stage: 2, compute: 'cpu' }), 5, false).snapPivot, spot).toBe('lean');
      }
      expect(surfZoneConfigFor(physicalSettingsFor('canyon', conditions, { stage: 2, compute: 'cpu' }), 5, false, { snapPivot: undefined }).snapPivot).toBeUndefined();
      vi.stubGlobal('location', { search: '' });
      expect(surfZoneConfigFor(physicalSettingsFor('canyon', conditions, { stage: 2, compute: 'cpu' }), 5, false).snapPivot).toBeUndefined();
    } finally {
      vi.unstubAllGlobals();
    }
  });

  // The `?snapQuick=old` dev switch (snap-quick, 2026-11-05): every spot's rider setting Snap up at the calm pace, as
  // before, carried in the config to the worker; anything else, and an online room, leave the default (full effort).
  it('sets Snap up at the calm pace with `?snapQuick=old` (a dev switch), and at full effort otherwise', () => {
    expect(snapQuickSwitch('?snapQuick=old')).toEqual({ snapQuick: 'old' });
    expect(snapQuickSwitch('?snapQuick=OLD')).toEqual({ snapQuick: 'old' });
    for (const search of ['', '?snapQuick', '?snapQuick=', '?snapQuick=new', '?snap=off']) expect(snapQuickSwitch(search), search).toEqual({});
    const conditions = { swell: 'medium', tide: 'mid', wind: 'calm', time: 'midday' } as const;
    try {
      vi.stubGlobal('location', { search: '?snapQuick=old' });
      for (const spot of ['pool', 'canyon'] as const) {
        expect(surfZoneConfigFor(physicalSettingsFor(spot, conditions, { stage: 2, compute: 'cpu' }), 5, false).snapQuick, spot).toBe('old');
      }
      expect(surfZoneConfigFor(physicalSettingsFor('canyon', conditions, { stage: 2, compute: 'cpu' }), 5, false, { snapQuick: undefined }).snapQuick).toBeUndefined();
      vi.stubGlobal('location', { search: '' });
      expect(surfZoneConfigFor(physicalSettingsFor('canyon', conditions, { stage: 2, compute: 'cpu' }), 5, false).snapQuick).toBeUndefined();
    } finally {
      vi.unstubAllGlobals();
    }
  });

  // The `?snapFan=old` dev switch (snap-fan, 2026-11-05): every spot's boards throwing as before (a steep jet's exit),
  // carried in the config to the worker; anything else, and an online room, leave the default. (Other players' spin, on
  // the page, reads the switch itself: `RemoteSpray`.)
  it('throws the boards\' spray as before snap-fan with `?snapFan=old` (a dev switch), and the default otherwise', () => {
    expect(snapFanSwitch('?snapFan=old')).toEqual({ snapFan: 'old' });
    expect(snapFanSwitch('?snapFan=OLD')).toEqual({ snapFan: 'old' });
    for (const search of ['', '?snapFan', '?snapFan=', '?snapFan=new', '?snapQuick=old']) expect(snapFanSwitch(search), search).toEqual({});
    const conditions = { swell: 'medium', tide: 'mid', wind: 'calm', time: 'midday' } as const;
    try {
      vi.stubGlobal('location', { search: '?snapFan=old' });
      for (const spot of ['pool', 'canyon'] as const) {
        expect(surfZoneConfigFor(physicalSettingsFor(spot, conditions, { stage: 2, compute: 'cpu' }), 5, false).snapFan, spot).toBe('old');
      }
      expect(surfZoneConfigFor(physicalSettingsFor('canyon', conditions, { stage: 2, compute: 'cpu' }), 5, false, { snapFan: undefined }).snapFan).toBeUndefined();
      vi.stubGlobal('location', { search: '' });
      expect(surfZoneConfigFor(physicalSettingsFor('canyon', conditions, { stage: 2, compute: 'cpu' }), 5, false).snapFan).toBeUndefined();
    } finally {
      vi.unstubAllGlobals();
    }
  });

  // The `?extension=old` dev switch (compress-exit, 2026-10-29): every spot's rider letting Compress go as before,
  // carried in the config to the worker; anything else leaves the default (the legs no faster than the spring's catch).
  it('extends the legs at their full pace letting Compress go with `?extension=old` (a dev switch), and caught otherwise', () => {
    expect(extensionSwitch('?extension=old')).toEqual({ extension: 'old' });
    expect(extensionSwitch('?extension=OLD')).toEqual({ extension: 'old' });
    for (const search of ['', '?extension', '?extension=', '?extension=new', '?froth=old']) expect(extensionSwitch(search), search).toEqual({});
    const conditions = { swell: 'medium', tide: 'mid', wind: 'calm', time: 'midday' } as const;
    try {
      vi.stubGlobal('location', { search: '?extension=old' });
      for (const spot of ['pool', 'canyon'] as const) {
        expect(surfZoneConfigFor(physicalSettingsFor(spot, conditions, { stage: 2, compute: 'cpu' }), 5, false).extension, spot).toBe('old');
      }
      // An online room's config fixes it: the default on every client.
      expect(surfZoneConfigFor(physicalSettingsFor('canyon', conditions, { stage: 2, compute: 'cpu' }), 5, false, { extension: undefined }).extension).toBeUndefined();
      vi.stubGlobal('location', { search: '' });
      expect(surfZoneConfigFor(physicalSettingsFor('canyon', conditions, { stage: 2, compute: 'cpu' }), 5, false).extension).toBeUndefined();
    } finally {
      vi.unstubAllGlobals();
    }
  });

  // The `?snap=off` dev switch (the snap stance, 2026-11-03): every spot's rider ignores Snap's input, carried in the
  // config to the worker; an online room's config fixes the default.
  it('ignores Snap with `?snap=off` (a dev switch), and keeps it otherwise', () => {
    expect(snapSwitch('?snap=off')).toEqual({ snap: 'off' });
    expect(snapSwitch('?snap=OFF')).toEqual({ snap: 'off' });
    for (const search of ['', '?snap', '?snap=', '?snap=on', '?extension=old']) expect(snapSwitch(search), search).toEqual({});
    const conditions = { swell: 'medium', tide: 'mid', wind: 'calm', time: 'midday' } as const;
    try {
      vi.stubGlobal('location', { search: '?snap=off' });
      for (const spot of ['pool', 'canyon'] as const) {
        expect(surfZoneConfigFor(physicalSettingsFor(spot, conditions, { stage: 2, compute: 'cpu' }), 5, false).snap, spot).toBe('off');
      }
      expect(surfZoneConfigFor(physicalSettingsFor('canyon', conditions, { stage: 2, compute: 'cpu' }), 5, false, { snap: undefined }).snap).toBeUndefined();
      vi.stubGlobal('location', { search: '' });
      expect(surfZoneConfigFor(physicalSettingsFor('canyon', conditions, { stage: 2, compute: 'cpu' }), 5, false).snap).toBeUndefined();
    } finally {
      vi.unstubAllGlobals();
    }
  });

  // The `?foamLayer=steady` dev switch (2026-12-16): the Canyon's foam layer held steady between two steps; off by default.
  it('holds the Canyon\'s foam layer steady with `?foamLayer=steady` (a dev switch), at no other spot, and not by default', () => {
    expect(foamLayerSwitch('?foamLayer=steady')).toEqual({ foamLayer: 'steady' });
    for (const search of ['', '?foamLayer', '?foamLayer=', '?foamLayer=on', '?froth=old']) expect(foamLayerSwitch(search), search).toEqual({});
    const conditions = { swell: 'big', tide: 'mid', wind: 'calm', time: 'midday' } as const;
    const layer = (spot: 'pool' | 'canyon', overrides = {}) =>
      surfZoneConfigFor(physicalSettingsFor(spot, conditions, { stage: 2, compute: 'cpu' }), 5, false, overrides).foamLayer;
    try {
      vi.stubGlobal('location', { search: '?foamLayer=steady' });
      expect(layer('canyon')).toBe('steady');
      for (const spot of ['pool'] as const) expect(layer(spot), spot).toBeUndefined();
      // An online room's config fixes it: the default on every client.
      expect(layer('canyon', { foamLayer: undefined })).toBeUndefined();
      vi.stubGlobal('location', { search: '' });
      expect(layer('canyon')).toBeUndefined();
    } finally {
      vi.unstubAllGlobals();
    }
  });

  // The `?rollerToe=stage` dev switch (2026-12-25): with the steady layer alone, so an online room, which pins that absent, has it off.
  it('holds the Canyon\'s foam layer to a roller\'s length with `?rollerToe=stage` and the steady layer (a dev switch), at no other spot', () => {
    expect(rollerToeSwitch('?foamLayer=steady&rollerToe=stage')).toEqual({ rollerToe: 'stage' });
    for (const search of ['', '?rollerToe=stage', '?foamLayer=steady', '?foamLayer=steady&rollerToe=old', '?foamLayer=steady&rollerToe=on']) expect(rollerToeSwitch(search), search).toEqual({});
    const conditions = { swell: 'big', tide: 'mid', wind: 'calm', time: 'midday' } as const;
    const config = (spot: 'pool' | 'canyon', overrides = {}) => surfZoneConfigFor(physicalSettingsFor(spot, conditions, { stage: 2, compute: 'cpu' }), 5, false, overrides);
    try {
      vi.stubGlobal('location', { search: '?foamLayer=steady&rollerToe=stage' });
      expect(config('canyon').rollerToe).toBe('stage');
      for (const spot of ['pool'] as const) expect(config(spot).rollerToe, spot).toBeUndefined();
      const toe = (overrides = {}) => new SurfZoneSimulation({ ...config('canyon', overrides), ...quick }, 'warm').roller!.options.toe;
      expect(toe()).toBe('stage');
      expect(toe({ foamLayer: undefined })).toBeUndefined();
      vi.stubGlobal('location', { search: '?foamLayer=steady' });
      expect(config('canyon').rollerToe).toBeUndefined();
      expect(toe()).toBeUndefined();
    } finally {
      vi.unstubAllGlobals();
    }
  });

  // The `?froth=old` dev switch (bottom-stop, 2026-10-29): a roller's froth on the boards as before, carried in the
  // config to the worker; anything else leaves the default (only where the lens reaches, at most its grip).
  it('drags boards with a roller\'s froth as before bottom-stop with `?froth=old` (a dev switch), and today\'s otherwise', () => {
    expect(frothSwitch('?froth=old')).toEqual({ froth: 'old' });
    expect(frothSwitch('?froth=OLD')).toEqual({ froth: 'old' });
    for (const search of ['', '?froth', '?froth=', '?froth=new', '?swim=old']) expect(frothSwitch(search), search).toEqual({});
    const conditions = { swell: 'big', tide: 'mid', wind: 'calm', time: 'midday' } as const;
    try {
      vi.stubGlobal('location', { search: '?froth=old' });
      for (const spot of ['pool', 'canyon'] as const) {
        expect(surfZoneConfigFor(physicalSettingsFor(spot, conditions, { stage: 2, compute: 'cpu' }), 5, false).froth, spot).toBe('old');
      }
      // An online room's config fixes it: the default on every client.
      expect(surfZoneConfigFor(physicalSettingsFor('canyon', conditions, { stage: 2, compute: 'cpu' }), 5, false, { froth: undefined }).froth).toBeUndefined();
      vi.stubGlobal('location', { search: '' });
      expect(surfZoneConfigFor(physicalSettingsFor('canyon', conditions, { stage: 2, compute: 'cpu' }), 5, false).froth).toBeUndefined();
    } finally {
      vi.unstubAllGlobals();
    }
  });

  // The `?swim=old` dev switch (swim-back, 2026-10-29): every spot's fallen surfer back on the board as before, carried
  // in the config to the worker; anything else leaves the default (the reel to the hand, the climb from the water).
  it('gets back on the board as before swim-back with `?swim=old` (a dev switch), and today\'s otherwise', () => {
    expect(swimSwitch('?swim=old')).toEqual({ swim: 'old' });
    expect(swimSwitch('?swim=OLD')).toEqual({ swim: 'old' });
    for (const search of ['', '?swim', '?swim=', '?swim=new', '?stroke=old']) expect(swimSwitch(search), search).toEqual({});
    const conditions = { swell: 'medium', tide: 'mid', wind: 'calm', time: 'midday' } as const;
    try {
      vi.stubGlobal('location', { search: '?swim=old' });
      for (const spot of ['pool', 'canyon'] as const) {
        expect(surfZoneConfigFor(physicalSettingsFor(spot, conditions, { stage: 2, compute: 'cpu' }), 5, false).swim, spot).toBe('old');
      }
      // An online room's config fixes it: the default on every client.
      expect(surfZoneConfigFor(physicalSettingsFor('canyon', conditions, { stage: 2, compute: 'cpu' }), 5, false, { swim: undefined }).swim).toBeUndefined();
      vi.stubGlobal('location', { search: '' });
      expect(surfZoneConfigFor(physicalSettingsFor('canyon', conditions, { stage: 2, compute: 'cpu' }), 5, false).swim).toBeUndefined();
    } finally {
      vi.unstubAllGlobals();
    }
  });

  // The `?canyonReefSeq=off` dev switch (canyon-reef-sequence): the Canyon's reef counting its onsets as main did, carried
  // in the config to the worker; anything else, or another spot, leaves the default.
  it('counts the Canyon reef\'s onsets as main did with `?canyonReefSeq=off` (a dev switch), and in sequence otherwise', () => {
    expect(canyonReefSeqSwitch('?canyonReefSeq=off')).toEqual({ canyonReefSeq: false });
    expect(canyonReefSeqSwitch('?canyonReefSeq=OFF')).toEqual({ canyonReefSeq: false });
    for (const search of ['', '?canyonReefSeq', '?canyonReefSeq=', '?canyonReefSeq=on', '?canyonReefSeq=0']) expect(canyonReefSeqSwitch(search), search).toEqual({});
    const medium = physicalSettingsFor('canyon', { swell: 'medium', tide: 'mid', wind: 'calm', time: 'midday' }, { stage: 2, compute: 'cpu' });
    const pool = physicalSettingsFor('pool', { swell: 'medium', tide: 'mid', wind: 'calm', time: 'midday' }, { stage: 2, compute: 'cpu' });
    try {
      vi.stubGlobal('location', { search: '?canyonReefSeq=off' });
      expect(surfZoneConfigFor(medium, 5, false).canyonReefSeq).toBe(false);
      expect(surfZoneConfigFor(pool, 5, false).canyonReefSeq).toBeUndefined();
      // An online room's config fixes it: the default on every client.
      expect(surfZoneConfigFor(medium, 5, false, { canyonReefSeq: undefined }).canyonReefSeq).toBeUndefined();
    } finally {
      vi.unstubAllGlobals();
    }
  });

  // The `?canyonAgeJoin=<J>` dev switch (canyon-wave-r2): the Canyon's breaking-age join alone, 0 for rule A, carried in
  // the config to the worker; anything else leaves the layout's own.
  it('runs the Canyon\'s breaking-age join from `?canyonAgeJoin=<J>` (a dev switch), and its layout\'s otherwise', () => {
    expect(canyonAgeJoinSwitch('?canyonAgeJoin=0')).toEqual({ canyonAgeJoin: 0 });
    expect(canyonAgeJoinSwitch('?canyonAgeJoin=0.35')).toEqual({ canyonAgeJoin: 0.35 });
    for (const search of ['', '?canyonAgeJoin', '?canyonAgeJoin=', '?canyonAgeJoin=-1', '?canyonAgeJoin=off']) expect(canyonAgeJoinSwitch(search), search).toEqual({});
    const medium = physicalSettingsFor('canyon', { swell: 'medium', tide: 'mid', wind: 'calm', time: 'midday' }, { stage: 2, compute: 'cpu' });
    const pool = physicalSettingsFor('pool', { swell: 'medium', tide: 'mid', wind: 'calm', time: 'midday' }, { stage: 2, compute: 'cpu' });
    try {
      vi.stubGlobal('location', { search: '?canyonAgeJoin=0' });
      expect(surfZoneConfigFor(medium, 5, false).canyonAgeJoin).toBe(0);
      expect(surfZoneConfigFor(pool, 5, false).canyonAgeJoin).toBeUndefined();
      // An online room's config fixes it: the default on every client.
      expect(surfZoneConfigFor(medium, 5, false, { canyonAgeJoin: undefined }).canyonAgeJoin).toBeUndefined();
    } finally {
      vi.unstubAllGlobals();
    }
  });

  // The `?barBreak=vb|kennedy` dev switch (canyon-bar-break W1, 2026-12-08): Canyon B's bars on a published breaking rule,
  // carried in the config to the worker at the Canyon alone (version B alone reads it); online rooms pin it off.
  it('carries Canyon B\'s published breaking rule from `?barBreak=vb|kennedy` (a dev switch), and nothing otherwise', () => {
    expect(barBreakSwitch('?barBreak=vb')).toEqual({ barBreak: 'vb' });
    expect(barBreakSwitch('?barBreak=Kennedy')).toEqual({ barBreak: 'kennedy' });
    for (const search of ['', '?barBreak', '?barBreak=', '?barBreak=on', '?barBreak=0.45']) expect(barBreakSwitch(search), search).toEqual({});
    const medium = physicalSettingsFor('canyon', { swell: 'medium', tide: 'mid', wind: 'calm', time: 'midday' }, { stage: 2, compute: 'cpu' });
    const pool = physicalSettingsFor('pool', { swell: 'medium', tide: 'mid', wind: 'calm', time: 'midday' }, { stage: 2, compute: 'cpu' });
    try {
      vi.stubGlobal('location', { search: '?canyonWaves=true&barBreak=vb' });
      expect([surfZoneConfigFor(medium, 5, false).canyonBed, surfZoneConfigFor(medium, 5, false).barBreak]).toEqual(['b', 'vb']);
      expect(surfZoneConfigFor(pool, 5, false).barBreak).toBeUndefined();
      // An online room's config fixes it: the default on every client.
      expect(surfZoneConfigFor(medium, 5, false, { barBreak: undefined }).barBreak).toBeUndefined();
    } finally {
      vi.unstubAllGlobals();
    }
    expect(readFileSync(new URL('../main.ts', import.meta.url), 'utf8')).toMatch(/canyonAgeJoin: undefined, barBreak: undefined,/);
  });

  // The `?canyonLine=straight` dev switch (canyon-straight, 2026-12-15): version B's outer arms run on to the map's edges,
  // carried in the config to the worker at the Canyon alone (version B alone reads it); online rooms pin it off.
  it('carries version B\'s straight line from `?canyonLine=straight` (a dev switch), and nothing otherwise', () => {
    expect(canyonLineSwitch('?canyonLine=straight')).toEqual({ canyonLine: 'straight' });
    expect(canyonLineSwitch('?canyonWaves=true&canyonMiddle=shifted&canyonLine=straight&barBreak=vb')).toEqual({ canyonLine: 'straight' });
    expect(canyonLineSwitch('?canyonWaves=true&canyonLine=%20STRAIGHT%20')).toEqual({ canyonLine: 'straight' });
    for (const search of ['', '?canyonLine', '?canyonLine=', '?canyonLine=on', '?canyonLine=true', '?canyonline=straight', '?canyonLine=level', '?canyonLine=arc']) expect(canyonLineSwitch(search), search).toEqual({});
    const medium = physicalSettingsFor('canyon', { swell: 'medium', tide: 'mid', wind: 'calm', time: 'midday' }, { stage: 2, compute: 'cpu' });
    const pool = physicalSettingsFor('pool', { swell: 'medium', tide: 'mid', wind: 'calm', time: 'midday' }, { stage: 2, compute: 'cpu' });
    try {
      vi.stubGlobal('location', { search: '?canyonWaves=true&canyonMiddle=shifted&canyonLine=straight' });
      const config = surfZoneConfigFor(medium, 5, false);
      expect([config.canyonBed, config.canyonMiddle, config.canyonLine]).toEqual(['b', 'shifted', 'straight']);
      expect(surfZoneConfigFor(pool, 5, false).canyonLine).toBeUndefined();
      // An online room's config fixes it: the default on every client.
      expect(surfZoneConfigFor(medium, 5, false, { canyonBed: 'reef', canyonMiddle: undefined, canyonLine: undefined }).canyonLine).toBeUndefined();
      // Without the switch the config has no such key: the sea's config is as it was.
      vi.stubGlobal('location', { search: '?canyonWaves=true&canyonMiddle=shifted' });
      expect('canyonLine' in surfZoneConfigFor(medium, 5, false)).toBe(false);
      vi.stubGlobal('location', { search: '?canyonWaves=true&canyonLine=level' });
      expect('canyonLine' in surfZoneConfigFor(medium, 5, false)).toBe(false);
    } finally {
      vi.unstubAllGlobals();
    }
  });

  // `?canyonLine=reef` (canyon-reef, 2026-12-23): the straight map with the slanted reef. It brings its layout, its swell
  // and its breaking by itself, whatever else the address asks of the sandbars; off it, the config is as it was.
  it('carries the straight map from `?canyonLine=reef` alone, with its narrow swell and without what belongs to the sandbars', () => {
    expect(canyonLineSwitch('?canyonLine=reef')).toEqual({ canyonLine: 'reef' });
    const conditions = { tide: 'mid', wind: 'calm', time: 'midday' } as const;
    const canyon = (swell: 'small' | 'medium' | 'big') => physicalSettingsFor('canyon', { swell, ...conditions }, { stage: 2, compute: 'cpu' });
    const pool = physicalSettingsFor('pool', { swell: 'medium', ...conditions }, { stage: 2, compute: 'cpu' });
    const sandbars = '?canyonWaves=true&canyonMiddle=shifted&canyonPocket=on&barBreak=vb&canyonHold=on&holdLimit=0.85';
    try {
      vi.stubGlobal('location', { search: '' });
      const today = surfZoneConfigFor(canyon('medium'), 5, false);
      for (const search of ['?canyonLine=reef', `${sandbars}&canyonLine=reef`]) {
        vi.stubGlobal('location', { search });
        const config = surfZoneConfigFor(canyon('medium'), 5, false);
        expect([config.canyonBed, config.canyonLine, config.spreading], search).toEqual(['b', 'reef', 6000]);
        for (const key of ['canyonMiddle', 'canyonPocket', 'barBreak', 'canyonHold', 'canyonHoldLimit']) expect(key in config, `${search} ${key}`).toBe(false);
        // The size of the day is the game's own.
        expect([config.significantHeight, config.peakPeriod, config.directionDegrees]).toEqual([today.significantHeight, today.peakPeriod, today.directionDegrees]);
        expect(surfZoneConfigFor(pool, 5, false).canyonLine).toBeUndefined();
      }
      for (const swell of ['small', 'big'] as const) expect(surfZoneConfigFor(canyon(swell), 5, false).spreading).toBe(6000);
      // A sea asked for broader than the game's own (the Wave Lab's) stays as asked.
      expect(surfZoneConfigFor({ ...canyon('medium'), spreading: 40 }, 5, false).spreading).toBe(40);
      // An online room's config pins the line off: today's sea on every client.
      expect(surfZoneConfigFor(canyon('medium'), 5, false, { canyonBed: 'reef', canyonLine: undefined, canyonMiddle: undefined })).toMatchObject({ canyonBed: 'reef', canyonLine: undefined, spreading: 150 });
      vi.stubGlobal('location', { search: `${sandbars}&canyonLine=straight` });
      expect(surfZoneConfigFor(canyon('medium'), 5, false)).toMatchObject({ canyonMiddle: 'shifted', barBreak: 'vb', canyonHold: 5, spreading: 150 });
    } finally {
      vi.unstubAllGlobals();
    }
  });

  // `?paddleWater=on` (2026-12-29): the water round a surfer who lies on the board, at every spot and never in a room's sea.
  it('carries the water round a paddler from `?paddleWater=on`, and nothing without it or in a room', () => {
    const settings = physicalSettingsFor('canyon', { swell: 'medium', tide: 'mid', wind: 'calm', time: 'midday' }, { stage: 2, compute: 'cpu' });
    try {
      vi.stubGlobal('location', { search: '?paddleWater=on' });
      expect(surfZoneConfigFor(settings, 5, false).paddleWater).toBe('on');
      expect(surfZoneConfigFor(settings, 5, false, { paddleWater: undefined }).paddleWater).toBeUndefined();
      vi.stubGlobal('location', { search: '?paddleWater=off' });
      expect('paddleWater' in surfZoneConfigFor(settings, 5, false)).toBe(false);
    } finally {
      vi.unstubAllGlobals();
    }
  });

  // `?lipThrow=steep` (canyon-bend, 2026-12-29): the drawn lip only off a steep face, at the Canyon alone and never in a room's sea.
  it('carries the lip off steep faces from `?lipThrow=steep` at the Canyon alone, and nothing without it', () => {
    const settings = (spot: 'canyon' | 'pool') => physicalSettingsFor(spot, { swell: 'medium', tide: 'mid', wind: 'calm', time: 'midday' }, { stage: 2, compute: 'cpu' });
    try {
      vi.stubGlobal('location', { search: '?lipThrow=steep' });
      expect(surfZoneConfigFor(settings('canyon'), 5, false).lipThrow).toBe('steep');
      expect('lipThrow' in surfZoneConfigFor(settings('pool'), 5, false)).toBe(false);
      expect(surfZoneConfigFor(settings('canyon'), 5, false, { lipThrow: undefined }).lipThrow).toBeUndefined();
      vi.stubGlobal('location', { search: '' });
      expect('lipThrow' in surfZoneConfigFor(settings('canyon'), 5, false)).toBe(false);
    } finally {
      vi.unstubAllGlobals();
    }
  });

  // `?canyonFace=steep` (canyon-steep, 2026-12-23): the steep face beside the white, on the slanted reef alone.
  it('carries the steep face from `?canyonFace=steep` on the slanted reef alone, never beside the pocket, never online', () => {
    expect(canyonFaceSwitch('?canyonFace=steep')).toEqual({ canyonFace: 'steep' });
    expect(canyonFaceSwitch('?canyonFace=steep&canyonFaceTop=70,78')).toEqual({ canyonFace: 'steep', canyonFaceTop: [70, 78] });
    for (const top of ['70', '70,95', 'x,80', '10,80']) expect(canyonFaceSwitch(`?canyonFace=steep&canyonFaceTop=${top}`), top).toEqual({ canyonFace: 'steep' });
    expect(canyonFaceSwitch('?canyonFaceTop=70,78')).toEqual({});
    // The pace the wall's water is reckoned from: with the steep face alone, the half height's or a real face's.
    expect(canyonFaceSwitch('?canyonFace=steep&steepPace=half')).toEqual({ canyonFace: 'steep', steepPace: 'half' });
    expect(canyonFaceSwitch('?canyonFace=steep&steepPace=crest')).toEqual({ canyonFace: 'steep' });
    expect(canyonFaceSwitch('?canyonFace=steep&steepPace=face')).toEqual({ canyonFace: 'steep', steepPace: 'face' });
    for (const pace of ['half', 'face']) expect(canyonFaceSwitch(`?steepPace=${pace}`)).toEqual({});
    for (const search of ['', '?canyonFace', '?canyonFace=on', '?canyonface=steep']) expect(canyonFaceSwitch(search), search).toEqual({});
    const canyon = physicalSettingsFor('canyon', { swell: 'medium', tide: 'mid', wind: 'calm', time: 'midday' }, { stage: 2, compute: 'cpu' });
    const pool = physicalSettingsFor('pool', { swell: 'medium', tide: 'mid', wind: 'calm', time: 'midday' }, { stage: 2, compute: 'cpu' });
    try {
      vi.stubGlobal('location', { search: '?canyonLine=reef&canyonFace=steep' });
      expect(surfZoneConfigFor(canyon, 5, false)).toMatchObject({ canyonLine: 'reef', canyonFace: 'steep' });
      expect('canyonFace' in surfZoneConfigFor(pool, 5, false)).toBe(false);
      expect(surfZoneConfigFor(canyon, 5, false, { canyonBed: 'reef', canyonLine: undefined, canyonFace: undefined }).canyonFace).toBeUndefined();
      vi.stubGlobal('location', { search: '?canyonLine=reef&canyonFace=steep&canyonPocket=on' });
      const both = surfZoneConfigFor(canyon, 5, false);
      expect([both.canyonFace, 'canyonPocket' in both]).toEqual(['steep', false]);
      for (const search of ['?canyonFace=steep', '?canyonWaves=true&canyonLine=straight&canyonHold=on&canyonFace=steep']) {
        vi.stubGlobal('location', { search });
        expect('canyonFace' in surfZoneConfigFor(canyon, 5, false), search).toBe(false);
      }
    } finally {
      vi.unstubAllGlobals();
    }
  });

  // The `?canyonHold=on` dev switch (canyon-hold, 2026-12-16): version B's outer arms' waves wait for their own white, at
  // one pace; carried in the config at the Canyon alone; online rooms pin it off.
  it('carries the held break\'s pace from `?canyonHold=on` (5 m/s) or a number, a limit beside it, and nothing otherwise', () => {
    expect(canyonHoldSwitch('?canyonHold=on')).toEqual({ canyonHold: 5 });
    expect(canyonHoldSwitch('?canyonWaves=true&canyonLine=straight&canyonHold=%20ON%20')).toEqual({ canyonHold: 5 });
    expect(canyonHoldSwitch('?canyonHold=3.8')).toEqual({ canyonHold: 3.8 });
    expect(canyonHoldSwitch('?canyonHold=on&holdLimit=0.85')).toEqual({ canyonHold: 5, canyonHoldLimit: 0.85 });
    expect(canyonHoldSwitch('?canyonHold=6&holdLimit=3')).toEqual({ canyonHold: 6 });
    for (const search of ['', '?canyonHold', '?canyonHold=', '?canyonHold=off', '?canyonHold=true', '?canyonhold=on', '?canyonHold=1', '?canyonHold=40', '?holdLimit=0.85']) expect(canyonHoldSwitch(search), search).toEqual({});
    const medium = physicalSettingsFor('canyon', { swell: 'medium', tide: 'mid', wind: 'calm', time: 'midday' }, { stage: 2, compute: 'cpu' });
    const pool = physicalSettingsFor('pool', { swell: 'medium', tide: 'mid', wind: 'calm', time: 'midday' }, { stage: 2, compute: 'cpu' });
    try {
      vi.stubGlobal('location', { search: '?canyonWaves=true&canyonMiddle=shifted&canyonLine=straight&canyonHold=on' });
      expect(surfZoneConfigFor(medium, 5, false).canyonHold).toBe(5);
      expect(surfZoneConfigFor(pool, 5, false).canyonHold).toBeUndefined();
      // An online room's config fixes it: the default on every client.
      expect(surfZoneConfigFor(medium, 5, false, { canyonBed: 'reef', canyonHold: undefined, canyonHoldLimit: undefined }).canyonHold).toBeUndefined();
      // Without the switch the config has no such key: the sea's config is as it was.
      vi.stubGlobal('location', { search: '?canyonWaves=true&canyonMiddle=shifted&canyonLine=straight' });
      expect('canyonHold' in surfZoneConfigFor(medium, 5, false)).toBe(false);
    } finally {
      vi.unstubAllGlobals();
    }
  });

  // The `?canyonMiddle=shifted` dev switch (canyon-middle W4, 2026-12-12; W4c removed 'joined', 'rips' and 'whole' at the
  // owner's pick): version B's middle peak, carried in the config to the worker at the Canyon alone (version B alone reads
  // it); online rooms pin it off.
  it('carries version B\'s middle peak from `?canyonMiddle=shifted` (a dev switch), and nothing otherwise', () => {
    expect(canyonMiddleSwitch('?canyonMiddle=shifted')).toEqual({ canyonMiddle: 'shifted' });
    expect(canyonMiddleSwitch('?canyonWaves=true&canyonMiddle=shifted&barBreak=vb')).toEqual({ canyonMiddle: 'shifted' });
    expect(canyonMiddleSwitch('?canyonWaves=true&canyonMiddle=%20SHIFTED%20&barBreak=vb')).toEqual({ canyonMiddle: 'shifted' });
    // The removed layouts read as any unknown value: nothing.
    for (const search of ['', '?canyonMiddle', '?canyonMiddle=', '?canyonMiddle=on', '?canyonMiddle=true', '?canyonmiddle=shifted', '?canyonMiddle=joined', '?canyonMiddle=Rips', '?canyonMiddle=WHOLE']) expect(canyonMiddleSwitch(search), search).toEqual({});
    const medium = physicalSettingsFor('canyon', { swell: 'medium', tide: 'mid', wind: 'calm', time: 'midday' }, { stage: 2, compute: 'cpu' });
    const pool = physicalSettingsFor('pool', { swell: 'medium', tide: 'mid', wind: 'calm', time: 'midday' }, { stage: 2, compute: 'cpu' });
    try {
      vi.stubGlobal('location', { search: '?canyonWaves=true&canyonMiddle=shifted' });
      expect([surfZoneConfigFor(medium, 5, false).canyonBed, surfZoneConfigFor(medium, 5, false).canyonMiddle]).toEqual(['b', 'shifted']);
      expect(surfZoneConfigFor(pool, 5, false).canyonMiddle).toBeUndefined();
      // A removed layout: version B as it is, no key.
      vi.stubGlobal('location', { search: '?canyonWaves=true&canyonMiddle=whole' });
      expect(surfZoneConfigFor(medium, 5, false).canyonBed).toBe('b');
      expect('canyonMiddle' in surfZoneConfigFor(medium, 5, false)).toBe(false);
      // An online room's config fixes it: the default on every client.
      expect(surfZoneConfigFor(medium, 5, false, { canyonBed: 'reef', canyonMiddle: undefined }).canyonMiddle).toBeUndefined();
      // Without the switch the config has no such key: the sea's config is as it was.
      vi.stubGlobal('location', { search: '?canyonWaves=true' });
      expect('canyonMiddle' in surfZoneConfigFor(medium, 5, false)).toBe(false);
    } finally {
      vi.unstubAllGlobals();
    }
    expect(readFileSync(new URL('../main.ts', import.meta.url), 'utf8')).toMatch(/barBreak: undefined, canyonMiddle: undefined,/);
  });

  it('uploads snapshot visuals once while the camera keeps moving, and refreshes same-time restores and settings', async () => {
    const water = new WaterSurface(new FlatSurfaceSource());
    const mode = new PhysicalMode(new Scene());
    await mode.start({ ...DEFAULT_PHYSICAL_SETTINGS, spot: 'canyon' }, 5, water, quick);
    const local = mode.host as LocalSurfZone;
    const visualUpdates = [
      vi.spyOn(mode.farField, 'update'), vi.spyOn(mode.lipSheet, 'update'),
      vi.spyOn(mode.bubbles, 'update'), vi.spyOn(mode.spray, 'update'),
    ];
    const camera = vi.spyOn(mode.camera, 'update');
    const refresh = () => { mode.update(1 / 120); water.update(); };
    for (let frame = 0; frame < 120; frame += 1) refresh();
    for (const update of visualUpdates) expect(update).toHaveBeenCalledTimes(1);
    expect(camera).toHaveBeenCalledTimes(120);
    const seaTime = local.snapshot.status.seaTime;
    const revision = water.surfaceRevision;
    local.refresh();
    refresh();
    for (const update of visualUpdates) expect(update).toHaveBeenCalledTimes(2);
    expect(water.surfaceRevision).toBe(revision + 1);
    const sea = encodeSurfZoneState(local.runner.simulation.exportState());
    local.restore(sea);
    expect(local.snapshot.status.seaTime).toBe(seaTime);
    refresh();
    for (const update of visualUpdates) expect(update).toHaveBeenCalledTimes(3);
    mode.setParticleLevel('low');
    refresh();
    for (const update of visualUpdates) expect(update).toHaveBeenCalledTimes(4);
    mode.spray.setLook('rich');
    mode.lipSheet.setLook('rich');
    refresh();
    for (const update of visualUpdates) expect(update).toHaveBeenCalledTimes(5);
    const enabled = vi.spyOn(local, 'setSprayEnabled');
    mode.setSprayVisible(false);
    refresh();
    expect(enabled).toHaveBeenCalledWith(false);
    for (const update of visualUpdates) expect(update).toHaveBeenCalledTimes(6);
    // A new host may begin at the same sea time and must replace every displayed buffer.
    await mode.start({ ...DEFAULT_PHYSICAL_SETTINGS, spot: 'canyon' }, 5, water, quick);
    refresh();
    for (const update of visualUpdates) expect(update).toHaveBeenCalledTimes(7);
    mode.stop();
    water.dispose();
  });

  it('lets buoys and storms reach 4 m, and the Canyon 3 m as before (wave sizes)', () => {
    expect(TANK_SWELL_LIMITS.height.max).toBe(4);
    expect(swellHeightLimit('pool')).toBe(4);
    expect(swellHeightLimit('canyon')).toBe(3);
    const storm = { ...DEFAULT_PHYSICAL_SETTINGS, source: 'storm' as const, stormWindSpeed: 30, stormFetchKm: 2000, stormDurationHours: 96, stormDistanceKm: 0 };
    expect(swellFor({ ...storm, spot: 'pool' }).significantHeight).toBe(4);
    expect(swellFor({ ...storm, spot: 'canyon' }).significantHeight).toBe(3);
    expect(swellFor({ ...DEFAULT_PHYSICAL_SETTINGS, source: 'buoy', spot: 'canyon', significantHeight: 3.8 }).significantHeight).toBe(3);
    expect(swellFor({ ...DEFAULT_PHYSICAL_SETTINGS, source: 'buoy', spot: 'pool', significantHeight: 3.8 }).significantHeight).toBe(3.8);
  });

  it('gives Practice\'s groundswell at the tank\'s edge and a buoy\'s in deep water (wave sizes)', async () => {
    const water = new WaterSurface(new FlatSurfaceSource());
    const mode = new PhysicalMode(new Scene());
    const configs: SurfZoneConfig[] = [];
    const capture = (config: SurfZoneConfig) => {
      configs.push(config);
      return { config, ready: new Promise<void>(() => {}), dispose: () => {} } as unknown as SurfZoneHost;
    };
    void mode.start({ ...DEFAULT_PHYSICAL_SETTINGS, source: 'practice' }, 1, water, quick, capture);
    void mode.start({ ...DEFAULT_PHYSICAL_SETTINGS, source: 'buoy' }, 1, water, quick, capture);
    await Promise.resolve();
    mode.cancel();
    expect(configs[0].heightAt).toBe('edge');
    expect(configs[1].heightAt ?? 'deep').toBe('deep');
  });

  it('maps the spread slider from groundswell to windswell spreading', () => {
    expect(spreadingFor(0)).toBeCloseTo(24, 12);
    expect(spreadingFor(1)).toBeCloseTo(4, 12);
    expect(spreadingFor(0.5)).toBeCloseTo(Math.sqrt(24 * 4), 9);
    expect(spreadingFor(3)).toBeCloseTo(4, 12);
  });

  it('takes buoy values directly and derives them from a storm in storm mode', () => {
    const buoy = swellFor(DEFAULT_PHYSICAL_SETTINGS);
    expect(buoy).toEqual({
      significantHeight: DEFAULT_PHYSICAL_SETTINGS.significantHeight,
      peakPeriod: DEFAULT_PHYSICAL_SETTINGS.peakPeriod,
      spreading: spreadingFor(DEFAULT_PHYSICAL_SETTINGS.spread),
    });
    const settings = { ...DEFAULT_PHYSICAL_SETTINGS, source: 'storm' as const, stormWindSpeed: 18, stormFetchKm: 600, stormDurationHours: 36, stormDistanceKm: 4000 };
    const storm = stormSwell({ windSpeed: 18, fetchKm: 600, durationHours: 36, distanceKm: 4000 });
    const derived = swellFor(settings);
    expect(derived.storm).toEqual(storm);
    expect(derived.significantHeight).toBeCloseTo(storm.significantHeight, 12);
    expect(derived.peakPeriod).toBeCloseTo(storm.peakPeriod, 12);
    expect(derived.spreading).toBe(storm.spreading);
    expect(derived.bandwidth).toBe(storm.bandwidth);
  });

  it('keeps a derived storm swell inside what the tank can carry', () => {
    const near = swellFor({ ...DEFAULT_PHYSICAL_SETTINGS, source: 'storm', stormWindSpeed: 28, stormFetchKm: 2000, stormDurationHours: 96, stormDistanceKm: 200 });
    expect(near.storm!.significantHeight).toBeGreaterThan(4);
    expect(near.significantHeight).toBe(3);
    expect(near.peakPeriod).toBe(18);
  });

  it('practises on a steady groundswell whatever the buoy and storm say', () => {
    const practice = swellFor({ ...DEFAULT_PHYSICAL_SETTINGS, source: 'practice', significantHeight: 0.5, peakPeriod: 7, spread: 1 });
    expect(practice).toEqual(PRACTICE_SWELL);
    expect(practice.bandwidth).toBeLessThan(0.1);
    expect(practice.spreading).toBeGreaterThan(spreadingFor(0));
    expect(practice.directionDegrees).toBeDefined();
  });

  it('practises the pool on its own machine wave and the Canyon on the shared groundswell', () => {
    expect(swellFor({ ...DEFAULT_PHYSICAL_SETTINGS, spot: 'pool', source: 'practice' })).toEqual(practiceSwell('pool'));
    expect(practiceSwell('pool')).not.toEqual(PRACTICE_SWELL);
    expect(swellFor({ ...DEFAULT_PHYSICAL_SETTINGS, spot: 'canyon', source: 'practice' })).toEqual(PRACTICE_SWELL);
  });

  it('takes a spot’s own spreading when it sets one, and the spread slider’s otherwise', () => {
    expect(swellFor({ ...DEFAULT_PHYSICAL_SETTINGS, spot: 'canyon', source: 'buoy', spreading: 150 }).spreading).toBe(150);
    expect(swellFor({ ...DEFAULT_PHYSICAL_SETTINGS, source: 'buoy' }).spreading).toBe(spreadingFor(DEFAULT_PHYSICAL_SETTINGS.spread));
  });

  // The 2026-10-21 playtest: the lab's buoy (s 8 from 10°) crossed the Canyon's crests in V's.
  describe('the Wave Lab’s sea', () => {
    const lab: PhysicalSettings = { ...DEFAULT_PHYSICAL_SETTINGS, source: 'buoy', lab: true };
    const storms = [
      { stormWindSpeed: 18, stormFetchKm: 600, stormDurationHours: 36, stormDistanceKm: 3000 },
      { stormWindSpeed: 28, stormFetchKm: 2000, stormDurationHours: 96, stormDistanceKm: 200 },
      { stormWindSpeed: 12, stormFetchKm: 100, stormDurationHours: 6, stormDistanceKm: 0 },
      { stormWindSpeed: 30, stormFetchKm: 2000, stormDurationHours: 96, stormDistanceKm: 10000 },
    ];

    it('maps the spread at the break from the game’s refracted groundswell to the advisor’s floor', () => {
      expect(labSpreadingFor(0)).toBe(REFRACTED_SPREADING);
      expect(labSpreadingFor(0.5)).toBeCloseTo(150 / Math.SQRT2, 9);
      expect(labSpreadingFor(1)).toBe(LAB_SPREADING_FLOOR);
      expect(LAB_SPREADING_FLOOR).toBe(75);
      expect(labSpreadingFor(-1)).toBe(150);
      expect(labSpreadingFor(3)).toBe(75);
    });

    it('brings every buoy swell in square to the beach and long-crested, whatever the sliders say', () => {
      for (const spot of SURF_SPOTS) {
        for (const spread of [0, 0.3, 0.5, 0.6, 1]) {
          for (const directionDegrees of [-40, -10, 0, 10, 40]) {
            const settings = { ...lab, spot, spread, directionDegrees };
            const sea = swellFor(settings, false);
            expect(sea.directionDegrees).toBe(0);
            expect(sea.spreading).toBeGreaterThanOrEqual(LAB_SPREADING_FLOOR);
            expect(sea.spreading).toBeCloseTo(labSpreadingFor(spread), 12);
            const config = surfZoneConfigFor(settings, 1, true);
            expect(config.directionDegrees).toBe(0);
            expect(config.spreading).toBeGreaterThanOrEqual(LAB_SPREADING_FLOOR);
          }
        }
      }
    });

    it('brings every storm’s swell in square to the beach, no broader than the floor', () => {
      for (const spot of SURF_SPOTS) {
        for (const storm of storms) {
          const settings: PhysicalSettings = { ...lab, spot, source: 'storm', directionDegrees: 25, ...storm };
          const sea = swellFor(settings, false);
          expect(sea.directionDegrees).toBe(0);
          expect(sea.spreading).toBe(Math.max(LAB_SPREADING_FLOOR, sea.storm!.spreading));
          expect(sea.spreading).toBeGreaterThanOrEqual(LAB_SPREADING_FLOOR);
          expect(surfZoneConfigFor(settings, 1, false)).toMatchObject({ directionDegrees: 0, spreading: sea.spreading });
        }
      }
    });

    it('runs no bigger than each spot’s Big, a buoy’s height and a storm’s alike', () => {
      for (const spot of SURF_SPOTS) {
        const big = physicalSettingsFor(spot, { swell: 'big', tide: 'mid', wind: 'calm', time: 'midday' }, { stage: 2, compute: 'auto' }).significantHeight;
        if (spot !== 'pool') expect(big).toBe(swellChoice(spot, 'big').significantHeight);
        expect(labHeightLimit(spot)).toBeCloseTo(big, 12);
        expect(labHeightLimit(spot)).toBeLessThanOrEqual(swellHeightLimit(spot));
        expect(swellFor({ ...lab, spot, significantHeight: 4 }, false).significantHeight).toBeCloseTo(big, 12);
        expect(swellFor({ ...lab, spot, significantHeight: 1 }, false).significantHeight).toBe(1);
        expect(swellFor({ ...lab, spot, source: 'storm', ...storms[1] }, false).significantHeight).toBeCloseTo(big, 12);
      }
      expect(labHeightLimit('canyon')).toBe(2.4);
      expect(labHeightLimit('pool')).toBeCloseTo(1.05 * Math.SQRT2, 12);
    });

    it('keeps the raw spread and direction behind the dev flag ?labRawSea=1', () => {
      expect(labRawSea('?labRawSea=1')).toBe(true);
      expect(labRawSea('')).toBe(false);
      expect(labRawSea('?labRawSea=0')).toBe(false);
      expect(labRawSea()).toBe(false);
      const buoy = { ...lab, spot: 'canyon' as const, significantHeight: 4, spread: 0.6, directionDegrees: 10 };
      expect(swellFor(buoy, true)).toEqual({ significantHeight: 2.4, peakPeriod: buoy.peakPeriod, spreading: spreadingFor(0.6) });
      expect(surfZoneConfigFor(buoy, 1, false)).toMatchObject({ directionDegrees: 0, spreading: labSpreadingFor(0.6) });
      const storm = { ...lab, source: 'storm' as const, ...storms[0] };
      expect(swellFor(storm, true).spreading).toBe(swellFor(storm, true).storm!.spreading);
      expect(swellFor(storm, true).directionDegrees).toBeUndefined();
    });

    it('leaves Surf’s and Practice’s seas exactly as they were', () => {
      for (const spot of SURF_SPOTS) {
        for (const size of ['practice', 'small', 'medium', 'big'] as const) {
          const settings = physicalSettingsFor(spot, { swell: size, tide: 'mid', wind: 'calm', time: 'midday' }, { stage: 2, compute: 'auto' });
          expect(settings.lab).toBeUndefined();
          const sea = swellFor(settings, false);
          // Neither the lab nor its dev flag reaches them.
          expect(swellFor(settings, true)).toEqual(sea);
          const config = surfZoneConfigFor(settings, 1, true);
          if (spot === 'pool') {
            // The pool's machine wave (Practice rides Medium) takes the spread slider's old groundswell, as before.
            expect(config).toMatchObject({ significantHeight: settings.significantHeight, spreading: spreadingFor(0), directionDegrees: 0 });
          } else if (size === 'practice') {
            expect(sea).toEqual(practiceSwell(spot));
          } else {
            const choice = swellChoice(spot, size);
            expect(config).toMatchObject({
              significantHeight: choice.significantHeight, peakPeriod: choice.peakPeriod, spreading: choice.spreading, directionDegrees: 0,
            });
          }
        }
      }
      // Practice from the lab is Surf's practice.
      expect(swellFor({ ...lab, spot: 'canyon', source: 'practice' }, false)).toEqual(PRACTICE_SWELL);
    });
  });

  it('roughens the chop more under onshore than offshore wind', () => {
    expect(chopForWind(12)).toBeGreaterThan(chopForWind(-12));
    expect(chopForWind(-12)).toBeGreaterThan(chopForWind(0));
    expect(chopForWind(0)).toBeGreaterThan(0);
  });

  it('builds the Wave Pool on stage 2 even when the water tier or a dev asks for stage 1', async () => {
    const scene = new Scene();
    const water = new WaterSurface(new FlatSurfaceSource());
    const mode = new PhysicalMode(scene);
    const built: SurfZoneConfig[] = [];
    const gpuTier = vi.fn(async () => false);
    const factory = (config: SurfZoneConfig): SurfZoneHost => {
      built.push(config);
      return new LocalSurfZone(config);
    };
    // The Fast tier's water: stage 1 on the CPU.
    expect(await mode.start({ ...DEFAULT_PHYSICAL_SETTINGS, spot: 'pool', stage: 1, compute: 'cpu' }, 5, water, quick, factory, gpuTier)).toBe(true);
    expect(built[0].stage).toBe(2);
    expect(built[0].compute).toBe('auto');
    expect(gpuTier).toHaveBeenCalled();
    mode.stop();
  }, 60_000);

  it.each(['big', 'small'] as const)('restarts the %s peeling wave straight after a hard right turn', async swell => {
    const water = new WaterSurface(new FlatSurfaceSource());
    const mode = new PhysicalMode(new Scene());
    const settings = physicalSettingsFor('pool', {
      waves: 'peeling', swell, tide: 'mid', wind: 'calm', time: 'midday',
    }, { stage: 2, compute: 'cpu' });
    mode.camera.resize(16 / 9);
    const draw = vi.spyOn(mode.surfer, 'update');
    const launch = async (seed: number) => {
      expect(await mode.start(settings, seed, water, quick)).toBe(true);
      mode.update(0);
      const { camera } = mode.camera;
      camera.updateMatrixWorld();
      // The first pose must match the new snapshot, including the hands.
      const posed = draw.mock.lastCall![0];
      expect(posed).toMatchObject({ phase: 'prone', heading: 0, steer: 0, stroking: 0, yawRate: 0, speed: 0 });
      expect(mode.camera.view).toBe(mode.defaultView);
      expect(camera.zoom).toBe(1);
      expect(mode.camera.swing).toBe(0);
      expect(mode.host!.snapshot.rider[RIDER_SNAPSHOT.heading]).toBeCloseTo(0, 9);
      if (mode.defaultView === 'front') expect(mode.screenSteer(1)).toBe(1);
      const start = [mode.host!.snapshot.status.seaTime, ...mode.board.position.toArray()];
      mode.advance(60, { paddle: true, popUp: false, steer: 0 });
      mode.update(1 / 60);
      return [...start, ...mode.board.position.toArray(), mode.host!.snapshot.rider[RIDER_SNAPSHOT.heading]];
    };
    try {
      const first = await launch(1);
      for (const seed of [1, 2]) {
        // Leave the previous session with right steer, a swung camera, and
        // the opposite input mapping. Exercise both Replay and New wave.
        mode.advance(105, { paddle: true, popUp: false, steer: 1 });
        mode.setRideView('behind');
        mode.update(1 / 60);
        mode.camera.steerSwing(1, 0.2);
        mode.update(1 / 60);
        mode.camera.camera.updateMatrixWorld();
        mode.screenSteer(0);
        expect(mode.screenSteer(1)).toBe(-1);
        expect(mode.camera.swing).toBeGreaterThan(0);
        mode.defaultView = seed === 1 ? 'side' : 'overview';
        expect(await launch(seed)).toEqual(first);
      }
    } finally {
      draw.mockRestore();
      mode.stop();
      water.dispose();
    }
  }, 30_000);

  it.each(['peeling', 'training'] as const)('uses the correct rider clock after a late %s pool snapshot', async waves => {
    const water = new WaterSurface(new FlatSurfaceSource());
    const mode = new PhysicalMode(new Scene());
    const draw = vi.spyOn(mode.surfer, 'update');
    const settings = physicalSettingsFor('pool', {
      waves, swell: 'big', tide: 'mid', wind: 'calm', time: 'midday',
    }, { stage: 2, compute: 'cpu' });
    try {
      expect(await mode.start(settings, 1, water, quick)).toBe(true);
      mode.update(1 / 60);
      const oldPosition = mode.board.position.clone();
      // Four simulation steps arrive together on a fast display.
      mode.advance(4, { paddle: true, popUp: false, steer: 0 });
      mode.update(1 / 120);
      const { board, rider, status } = mode.host!.snapshot;
      const latest = new Vector3().fromArray(board);
      const drawn = draw.mock.lastCall![0];
      expect(latest.distanceTo(oldPosition)).toBeGreaterThan(0);
      if (waves === 'peeling') {
        expect(drawn.clock).toBe(status.seaTime);
        expect(mode.board.position).toEqual(latest);
        expect(mode.board.quaternion.toArray()).toEqual(Array.from(board.slice(3, 7)));
        drawn.points.forEach((point, i) => {
          expect(point).toEqual(new Vector3().fromArray(rider, RIDER_SNAPSHOT.points + 3 * i));
        });
      } else {
        expect(drawn.clock).toBeLessThan(status.seaTime);
        expect(mode.board.position.distanceTo(latest)).toBeGreaterThan(0);
      }
    } finally {
      draw.mockRestore();
      mode.stop();
      water.dispose();
    }
  });

  it.each(['peeling', 'canyon'] as const)('passes from the board to the fallen surfer (`?fallView=steady`): %s', async where => {
    const water = new WaterSurface(new FlatSurfaceSource()), mode = new PhysicalMode(new Scene());
    const settings = where === 'canyon' ? { ...DEFAULT_PHYSICAL_SETTINGS, spot: 'canyon' as const }
      : physicalSettingsFor('pool', { waves: 'peeling', swell: 'big', tide: 'mid', wind: 'calm', time: 'midday' }, { stage: 2, compute: 'cpu' });
    /** How far the look turns from picture to picture, degrees: gliding, then over a fall from the board. */
    const watch = async (view?: 'steady') => {
      mode.setFallView(view);
      expect(await mode.start(settings, 5, water, quick)).toBe(true);
      const look = new Vector3(), last = new Vector3(), turns: number[] = [], places: number[] = [];
      const { session } = (mode.host as LocalSurfZone).runner;
      for (let i = 0; i < 90; i += 1) {
        if (i === 45) session!.separate('balance');
        mode.advance(1, { paddle: i < 45, popUp: false, steer: 0 });
        mode.update(1 / 60);
        mode.camera.camera.getWorldDirection(look);
        if (i > 1) turns.push(look.angleTo(last) * 180 / Math.PI);
        last.copy(look); places.push(...mode.camera.camera.position.toArray(), ...mode.camera.camera.quaternion.toArray());
      }
      expect(mode.host!.snapshot.rider[RIDER_SNAPSHOT.phase]).toBe(RIDER_PHASES.indexOf('fallen'));
      return { riding: Math.max(...turns.slice(10, 40)), fall: Math.max(...turns.slice(40)), places };
    };
    try {
      const today = await watch(), steady = await watch('steady');
      // The Wave Pool's own guard stops the lead at a fall, so its look turns less than on the Canyon; steady, neither turns.
      expect(today.fall).toBeGreaterThan(where === 'canyon' ? 3 : 0.4);
      expect(steady.fall).toBeLessThan(0.3);
      expect(steady.places.slice(0, 44 * 7)).toEqual(today.places.slice(0, 44 * 7));
    } finally {
      mode.stop();
      water.dispose();
    }
  }, 30_000);

  it('follows a point that does not jump at a fall in the Wave Pool (`?fallView=steady`)', async () => {
    const water = new WaterSurface(new FlatSurfaceSource()), mode = new PhysicalMode(new Scene());
    const settings = physicalSettingsFor('pool', { waves: 'peeling', swell: 'big', tide: 'mid', wind: 'calm', time: 'midday' }, { stage: 2, compute: 'cpu' });
    const { follow } = mode as unknown as { follow: { position: { x: number; y: number; z: number }; velocity: { x: number; y: number; z: number } } };
    /** The followed point and the speed the view leads by, a picture at a time: paddling, then thrown off at picture 60. */
    const watch = async (view?: 'steady') => {
      mode.setFallView(view);
      expect(await mode.start(settings, 5, water, quick)).toBe(true);
      const points: Vector3[] = [], leads: Vector3[] = [];
      const { session } = (mode.host as LocalSurfZone).runner;
      for (let i = 0; i < 180; i += 1) {
        if (i === 60) session!.separate('balance');
        mode.advance(1, { paddle: i < 60, popUp: false, steer: 0 });
        mode.update(1 / 60);
        points.push(new Vector3().copy(follow.position)); leads.push(new Vector3().copy(follow.velocity));
      }
      const hips = new Vector3().fromArray(mode.host!.snapshot.rider, RIDER_SNAPSHOT.points);
      /** The most a picture's way differs from the one before it, m, and the most the lead changes in one, m/s. */
      const from = 50, most = (rows: Vector3[], of: (i: number) => number) => Math.max(...rows.slice(from).map((_, i) => of(i + from)));
      return { points, off: hips.distanceTo(points[179]),
        jump: most(points, i => points[i].clone().sub(points[i - 1]).distanceTo(points[i - 1].clone().sub(points[i - 2]))),
        lead: most(leads, i => leads[i].distanceTo(leads[i - 1])) };
    };
    try {
      const today = await watch(), steady = await watch('steady');
      // From the board to the hips at once, half a metre, and the lead stopped; then neither, and the board to the bit before it.
      expect(today.jump).toBeGreaterThan(0.4);
      expect(today.lead).toBeGreaterThan(1);
      expect(steady.jump).toBeLessThan(0.01);
      expect(steady.lead).toBeLessThan(0.2);
      expect(steady.points.slice(0, 60)).toEqual(today.points.slice(0, 60));
      // Two seconds after the fall it is at the hips.
      expect(steady.off).toBeLessThan(0.01);
    } finally {
      mode.stop();
      water.dispose();
    }
  }, 30_000);

  it('shows the physical sea on the shared water surface and frames its break', async () => {
    const scene = new Scene();
    const water = new WaterSurface(new FlatSurfaceSource());
    const mode = new PhysicalMode(scene);
    const waterOptics = vi.spyOn(water, 'setOptics');
    const farOptics = vi.spyOn(mode.farField, 'setOptics');
    expect(await mode.start({ ...DEFAULT_PHYSICAL_SETTINGS, spot: 'canyon' }, 5, water, quick)).toBe(true);
    const local = mode.host as LocalSurfZone;
    const simulation = local.runner.simulation;
    expect(waterOptics).toHaveBeenCalledWith(SPOT_OPTICS.canyon);
    expect(farOptics).toHaveBeenCalledWith(SPOT_OPTICS.canyon);
    water.update();
    expect(water.grid.nz).toBe(local.init.grid.nz);
    expect(mode.seabed.mesh.visible).toBe(true);
    expect(scene.children).toContain(mode.seabed.mesh);
    expect(scene.children).toContain(mode.farField.mesh);
    expect(mode.farField.mesh.visible).toBe(true);
    expect(scene.children).toContain(mode.lipSheet.mesh);
    expect(mode.lipSheet.mesh.visible).toBe(true);
    expect(scene.children).toContain(mode.bubbles.mesh);
    expect(mode.farField.textureSize.width).toBe(simulation.sea.components.length + 1);
    expect(mode.focus).toEqual(simulation.breakPoint());
    mode.advance(1);
    mode.update(1 / 60);
    // The front view, elevated on the beach side of the rider.
    expect(mode.camera.camera.position.y).toBeGreaterThan(mode.board.position.y + 2);
    expect(mode.camera.camera.position.z).toBeGreaterThan(mode.board.position.z);
    expect(mode.farField.temporalPhases[0]).toBeCloseTo((simulation.sea.components[0].omega * simulation.seaTime) % (2 * Math.PI), 4);
    const crest = simulation.solver.cellIndex(0, -60);
    simulation.lip.launch(crest, { x: 0, z: 5 }, simulation.solver.surfaceAt(crest) + 3, 0.5);
    // Once the strip has left the crest, the drawn sheet covers it.
    for (let step = 0; step < 18; step += 1) {
      mode.advance(1);
      mode.update(1 / 60);
    }
    expect(mode.lipSheet.mesh.geometry.index!.count).toBeGreaterThan(0);
    simulation.foam.source.fill(0);
    simulation.foam.source[crest] = 40;
    simulation.foam.reindexSources();
    local.runner.bubbles.update(simulation, 1 / 60);
    local.refresh();
    mode.update(1 / 30);
    expect(mode.bubbles.mesh.geometry.drawRange.count).toBeGreaterThan(0);
    const board = local.runner.board!;
    expect(scene.children).toContain(mode.board);
    expect(mode.board.visible).toBe(true);
    expect(mode.board.position.toArray()).toEqual(board.position.toArray());
    // The drawn pose is interpolated between snapshots: equal to the physics board's to rounding.
    mode.board.quaternion.toArray().forEach((value, k) => expect(value).toBeCloseTo(board.orientation.toArray()[k], 12));
    // The rider lies prone on the board, drawn from the snapshot, and the ride camera follows.
    expect(scene.children).toContain(mode.surfer.group);
    expect(mode.surfer.group.visible).toBe(true);
    // Facing the rider from the beach the screen's right is the board's left; from behind, its right.
    mode.camera.camera.updateMatrixWorld();
    expect(mode.screenSteer(1)).toBe(1);
    expect(mode.screenSteer(0)).toBe(0);
    mode.camera.setView('behind');
    mode.update(1 / 60);
    mode.camera.camera.updateMatrixWorld();
    expect(mode.screenSteer(1)).toBe(-1);
    // Held, a key keeps the way it steered when pressed, even once the board has turned past side-on to the
    // camera: re-read each frame, a hard turn flipped the mapping mid-turn and the key turned the board back.
    const facing = mode.board.quaternion.clone();
    mode.board.quaternion.multiply(new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), Math.PI));
    expect(mode.screenSteer(1)).toBe(-1);
    expect(mode.screenSteer(0.4)).toBe(-0.4);
    // A new press, or the other key, reads the board as it now faces.
    expect(mode.screenSteer(0)).toBe(0);
    expect(mode.screenSteer(1)).toBe(1);
    expect(mode.screenSteer(-1)).toBe(-1);
    mode.board.quaternion.copy(facing);
    mode.screenSteer(0);
    mode.camera.setView('front');
    mode.update(1 / 60);
    expect(mode.homeView).toBe('front');
    expect(mode.nextView()).toBe('behind');
    expect(mode.nextView()).toBe('side');
    expect(mode.nextView()).toBe('overview');
    expect(mode.nextView()).toBe('front');
    // The owner, 2026-10-22: the right stick swings the ride view round the rider, lying down too.
    mode.update(1 / 60);
    for (let frame = 0; frame < 30; frame += 1) {
      mode.camera.steerSwing(1, 1 / 60);
      mode.update(1 / 60);
    }
    mode.camera.steerSwing(0, 1);
    const swung = mode.camera.swing;
    expect(swung).toBeGreaterThan(0.5);
    expect(mode.readout().find((row) => row.label === 'RIDER')?.value).toMatch(/^PRONE · \d+\.\d m\/s/);
    mode.advance(1, { paddle: false, popUp: true, steer: 0 });
    mode.update(1 / 60);
    expect(local.runner.session!.rider.phase).toBe('push');
    mode.retry();
    // The slow-board row goes with every request, as the stance does.
    mode.slowBoard = false;
    const sent = vi.spyOn(local, 'advance');
    mode.advance(1);
    expect(sent.mock.lastCall![1]).toMatchObject({ retry: true, slowBoard: false });
    // The row "Quick moves" too, but only once the player has chosen: until then the address counts.
    expect(sent.mock.lastCall![1]).not.toHaveProperty('quickHands');
    mode.quickHands = 'late';
    mode.update(1 / 60);
    expect(local.runner.session!.rider.phase).toBe('prone');
    // White water is looked for only for the drawing that shows it (`?bodyMoves=clips`).
    mode.advance(1, { paddle: false, popUp: false, steer: 0 });
    expect(sent.mock.lastCall![1]).toMatchObject({ quickHands: 'late' });
    expect(sent.mock.lastCall![1]).not.toHaveProperty('seesWhite');
    try {
      RIG_SWITCHES.bodyMoves = 'clips';
      mode.advance(1, { paddle: false, popUp: false, steer: 0 });
      expect(sent.mock.lastCall![1]).toMatchObject({ seesWhite: true });
    } finally {
      RIG_SWITCHES.bodyMoves = undefined;
    }
    expect(local.runner.status().ride!.resets).toBe(1);
    // Popping up and paddling out again keep it; the camera button starts the next view from its own framing.
    expect(mode.camera.swing).toBe(swung);
    expect(mode.camera.view).toBe('front');
    expect(mode.nextView()).toBe('behind');
    expect(mode.camera.swing).toBe(0);
    mode.setVisible(false);
    expect(mode.board.visible).toBe(false);
    expect(mode.surfer.group.visible).toBe(false);
    expect(mode.lipSheet.mesh.visible).toBe(false);
    expect(mode.bubbles.mesh.visible).toBe(false);
    expect(mode.seabed.mesh.visible).toBe(false);
    expect(mode.farField.mesh.visible).toBe(false);
    mode.stop();
    expect(mode.ready).toBe(false);
  });

  it('gives the sea it starts the water look for its spray, and the running sea every change (G9: Classic keeps its spray)', async () => {
    const water = new WaterSurface(new FlatSurfaceSource());
    const mode = new PhysicalMode(new Scene());
    mode.setSprayLook('classic');
    expect(await mode.start({ ...DEFAULT_PHYSICAL_SETTINGS, spot: 'canyon' }, 1, water, quick, (config) => new LocalSurfZone(config, {}))).toBe(true);
    const host = mode.host as LocalSurfZone;
    expect(host.runner.spray.look).toBe('classic');
    mode.setSprayLook('rich');
    expect(host.runner.spray.look).toBe('rich');
  });

  it('gives the sea it starts the Particles level, the running sea every change, and draws the lip sheet at its detail', async () => {
    const water = new WaterSurface(new FlatSurfaceSource());
    const mode = new PhysicalMode(new Scene());
    mode.setParticleLevel('low');
    expect(await mode.start({ ...DEFAULT_PHYSICAL_SETTINGS, spot: 'canyon' }, 1, water, quick, (config) => new LocalSurfZone(config, {}))).toBe(true);
    const host = mode.host as LocalSurfZone;
    expect([host.runner.spray.level, host.runner.bubbles.level]).toEqual(['low', 'low']);
    expect((mode.lipSheet as unknown as { subdivisions: number }).subdivisions).toBe(PARTICLE_BUDGETS.low.lipSubdivisions);
    mode.setParticleLevel('high');
    expect([host.runner.spray.level, host.runner.bubbles.level]).toEqual(['high', 'high']);
    expect((mode.lipSheet as unknown as { subdivisions: number }).subdivisions).toBe(PARTICLE_BUDGETS.high.lipSubdivisions);
  });

  it('keeps the camera above the new crest at snapshot time, even between grid rows', async () => {
    const water = new WaterSurface(new FlatSurfaceSource()), mode = new PhysicalMode(new Scene());
    const settings = physicalSettingsFor('pool', {
      waves: 'peeling', swell: 'big', tide: 'mid', wind: 'calm', time: 'midday',
    }, { stage: 2, compute: 'cpu' });
    try {
      expect(await mode.start(settings, 1, water, { ...quick, tubeRun: 'on' })).toBe(true);
      const wave = mode.poolWave!, host = mode.host!, pass = wave.release(0) + 0.95;
      const x = wave.focus.x, z = wave.focus.z + wave.speed * pass + 0.145;
      Object.assign(host.snapshot.status, { seaTime: 5 + pass });
      const camera = vi.spyOn(mode.camera, 'update');
      mode.update(0);
      const scene = camera.mock.lastCall![0];
      const grid = vi.spyOn(host, 'heightAt').mockReturnValue(1.664);
      expect(scene.heightAt(x, z)).toBeCloseTo(1.944, 3);
      expect(grid).not.toHaveBeenCalled();
      expect(scene.bedAt(x, z)).toBe(host.bedAt(x, z));
      // Put the lowered Behind view at that very point, 15 degrees below the pivot.
      const follow = { position: { x, y: 0.8, z: z + Math.hypot(6.5, 2.1) * Math.cos(Math.PI / 12) }, heading: 0 };
      mode.camera.setView('behind');
      mode.camera.update(scene, wave.focus, 0, follow);
      mode.camera.steerLift(-1, 1);
      mode.camera.cut();
      mode.camera.update(scene, wave.focus, 0, follow);
      const eye = mode.camera.camera.position;
      expect(eye.z).toBeCloseTo(z, 5);
      expect(eye.y - wave.surfaceAt(x, eye.z, 5 + pass)).toBeCloseTo(0.8, 5);
    } finally {
      mode.stop();
      water.dispose();
    }
  });

  it.each(['small', 'big'] as const)('opens the %s peeling tube in the saved view and cycles the regular surf cameras', async swell => {
    const water = new WaterSurface(new FlatSurfaceSource());
    const mode = new PhysicalMode(new Scene());
    const settings = physicalSettingsFor('pool', {
      waves: 'peeling', swell, tide: 'mid', wind: 'calm', time: 'midday',
    }, { stage: 2, compute: 'cpu' });
    try {
      mode.defaultView = 'behind';
      expect(await mode.start(settings, 1, water, quick)).toBe(true);
      expect(mode.camera.view).toBe('behind');
      for (const view of ['side', 'overview', 'front', 'behind']) {
        expect(mode.nextView()).toBe(view);
        mode.update(0);
        expect(mode.camera.camera.zoom).toBe(1);
      }
    } finally {
      mode.stop();
      water.dispose();
    }
  });

  it('frames a riderless sea from its idle view, and a ride from the default view', async () => {
    const water = new WaterSurface(new FlatSurfaceSource());
    const mode = new PhysicalMode(new Scene());
    mode.idleView = 'cinematic';
    expect(await mode.start({ ...DEFAULT_PHYSICAL_SETTINGS, spot: 'canyon' }, 1, water, quick, (config) => new LocalSurfZone(config, {}))).toBe(true);
    expect(mode.homeView).toBe('cinematic');
    expect(mode.camera.view).toBe('cinematic');
    mode.defaultView = 'side';
    expect(await mode.start({ ...DEFAULT_PHYSICAL_SETTINGS, spot: 'canyon' }, 1, water, quick)).toBe(true);
    expect(mode.homeView).toBe('side');
  });

  it("stands at a lesson's rider from the first picture that shows them placed, and does not leap when the held sea goes on", async () => {
    const water = new WaterSurface(new FlatSurfaceSource());
    const mode = new PhysicalMode(new Scene());
    expect(await mode.start({ ...DEFAULT_PHYSICAL_SETTINGS, spot: 'canyon' }, 1, water, quick)).toBe(true);
    const { camera } = mode.camera, here = { x: mode.focus.x + 10, z: mode.focus.z + 20, heading: 0, speed: 0, phase: 'prone' as const };
    const away = () => camera.position.distanceTo(mode.board.position), still = () => { mode.update(0); mode.update(0); };
    // Pictures of the sea before anybody was placed, while the card holds it.
    still();
    const first = camera.position.clone();
    mode.place(here, 'side');
    still();
    expect(camera.position.distanceTo(first)).toBe(0);
    mode.advance(1);
    still();
    expect(mode.camera.view).toBe('side');
    expect(away()).toBeLessThan(15);
    const placed = camera.position.clone(), look = camera.getWorldDirection(new Vector3());
    for (let step = 0; step < 6; step += 1) {
      mode.advance(1);
      mode.update(1 / 60);
      expect(camera.position.distanceTo(placed)).toBeLessThan(0.5);
      expect(camera.getWorldDirection(new Vector3()).angleTo(look)).toBeLessThan(0.05);
    }
    // The same start again in the view the player has taken meanwhile, unswung.
    mode.camera.setView('behind');
    mode.place({ ...here, x: here.x - 20, z: here.z - 30 }, 'kept');
    mode.advance(1);
    mode.update(0);
    expect(mode.camera.view).toBe('behind');
    expect(away()).toBeLessThan(8);
    mode.stop();
    water.dispose();
  });

  it.each([['steady', 1], ['steady', 4], [undefined, 1], [undefined, 4]] as const)('stands at the surfer at once after R, and takes the way there for no speed (`fallView` %s, the sea a step every %i pictures)', async (fallView, every) => {
    const water = new WaterSurface(new FlatSurfaceSource());
    const mode = new PhysicalMode(new Scene());
    mode.setFallView(fallView);
    expect(await mode.start({ ...DEFAULT_PHYSICAL_SETTINGS, spot: 'canyon' }, 1, water, quick)).toBe(true);
    const { camera } = mode.camera, { follow } = mode as unknown as { follow: { velocity: { x: number; z: number } } };
    let picture = 0;
    /** The furthest the camera is from the board, and the fastest it takes the surfer to be, over `pictures`. */
    const watch = (pictures: number) => {
      let far = 0, fast = 0;
      for (let i = 0; i < pictures; i += 1) {
        picture += 1;
        if (picture % every === 0) mode.advance(1);
        mode.update(1 / 60);
        far = Math.max(far, camera.position.distanceTo(mode.board.position));
        fast = Math.max(fast, Math.hypot(follow.velocity.x, follow.velocity.z));
      }
      return { far, fast };
    };
    watch(every);
    for (const view of ['front', 'behind', 'side'] as const) {
      mode.setRideView(view);
      const lineup = { x: mode.board.position.x, z: mode.board.position.z };
      for (const moved of [1, 6, 40]) {
        mode.place({ x: lineup.x + moved / 5, z: lineup.z + moved, heading: 0, speed: 2, phase: 'prone' });
        watch(20 * every);
        // The player's own swing round the surfer is not lost by it.
        for (let i = 0; i < 20; i += 1) mode.camera.steerSwing(1, 1 / 60);
        const { swing } = mode.camera;
        mode.retry();
        const here = `${view}, ${moved} m`, from = mode.board.position.clone(), after = watch(60);
        expect(from.distanceTo(mode.board.position), here).toBeGreaterThan(0.8 * moved);
        expect(after.far, here).toBeLessThan(16);
        expect(after.fast, here).toBeLessThan(5);
        expect(mode.camera.view).toBe(view);
        expect(mode.camera.swing, here).toBeCloseTo(swing, 6);
        mode.camera.setView(view);
      }
    }
    mode.stop();
    water.dispose();
  });

  it('lets the tube\'s live foam go as another sea takes over, before anything draws it', async () => {
    vi.stubGlobal('location', { search: '?poolSea=new' });
    const scene = new Scene(), water = new WaterSurface(new FlatSurfaceSource()), mode = new PhysicalMode(scene);
    const info = JSON.parse(readFileSync('public/assets/foam-engine/pieces.json', 'utf8')) as PiecesInfo;
    const picture = () => Object.assign(new Texture(), { image: { width: info.cells[0] * info.pixels, height: info.cells[1] * info.pixels } });
    Object.assign(mode, { poolPieces: Promise.resolve(readPieces(info, picture(), picture())) });
    try {
      const tube = physicalSettingsFor('pool', { waves: 'peeling', swell: 'big', tide: 'mid', wind: 'calm', time: 'midday' }, { stage: 2, compute: 'cpu' });
      expect(await mode.start(tube, 5, water, quick)).toBe(true);
      mode.setVisible(true);
      mode.fetchFoam();
      await mode.foamFetched;
      const { mesh } = mode.liveFoam!.pieces;
      expect(mesh.parent).toBe(scene);
      // The page takes the sky's light from the scene right after this, with the Canyon's steep face on: a program of the tube's foam can't be made then.
      expect(await mode.start({ ...DEFAULT_PHYSICAL_SETTINGS, spot: 'canyon' }, 5, water, quick)).toBe(true);
      expect([mesh.parent === null, mode.liveFoam === undefined]).toEqual([true, true]);
    } finally {
      vi.unstubAllGlobals();
      mode.stop();
      water.dispose();
    }
  });

  it('begins the water round a paddler anew after R', async () => {
    vi.stubGlobal('location', { search: '?paddleWater=on' });
    const water = new WaterSurface(new FlatSurfaceSource()), mode = new PhysicalMode(new Scene());
    vi.unstubAllGlobals();
    expect(await mode.start({ ...DEFAULT_PHYSICAL_SETTINGS, spot: 'canyon' }, 1, water, quick)).toBe(true);
    const picture = () => { mode.advance(1); mode.update(1 / 60); };
    picture();
    const sleep = vi.spyOn(mode.paddle!, 'sleep');
    picture();
    expect(sleep).not.toHaveBeenCalled();
    mode.retry();
    for (let n = 0; n < 5; n += 1) picture();
    expect(sleep).toHaveBeenCalledTimes(1);
    mode.stop();
    water.dispose();
  });

  it('rides as the chosen surfer: the body loaded once, dressed, and the board in its design', () => {
    const mode = new PhysicalMode(new Scene());
    const load = vi.spyOn(mode.surfer, 'load').mockResolvedValue();
    const dress = vi.spyOn(mode.surfer, 'dress');
    mode.setSurfer({ body: 'surfer3', outfit: 'vest', color: 'coral', board: 'midnight' });
    expect(load).toHaveBeenCalledWith('surfer3');
    expect(dress).toHaveBeenLastCalledWith('vestShorts', { accent: expect.objectContaining({ r: expect.any(Number) }) });
    const colours = () => {
      const found: string[] = [];
      mode.board.traverse((object) => {
        type Coloured = { color?: { getHexString(): string } };
        const materials = ([] as Coloured[]).concat((object as unknown as { material?: Coloured | Coloured[] }).material ?? []);
        for (const material of materials) if (material.color) found.push(`#${material.color.getHexString()}`);
      });
      return found;
    };
    expect(colours()).toContain('#2c3a50');
    mode.setSurfer({ body: 'surfer3', outfit: 'fullsuit', color: 'teal', board: 'classic' });
    expect(load).toHaveBeenCalledTimes(1);
    expect(colours()).not.toContain('#2c3a50');
  });

  it('disposes a failed worker', async () => {
    const water = new WaterSurface(new FlatSurfaceSource());
    const mode = new PhysicalMode(new Scene());
    const dispose = vi.fn(), error = new Error('worker failed');
    const start = mode.start(DEFAULT_PHYSICAL_SETTINGS, 1, water, quick, (config) =>
      ({ config, ready: Promise.reject(error), dispose }) as unknown as SurfZoneHost);
    await expect(start).rejects.toBe(error);
    expect(dispose).toHaveBeenCalledTimes(1);
    expect(mode.ready).toBe(false);
    water.dispose();
  });

  it('begins again on a fresh worker when one has broken down, time after time, and leaves no other running', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const water = new WaterSurface(new FlatSurfaceSource()), mode = new PhysicalMode(new Scene()), running = new Set<WorkerPort>(), ports: WorkerPort[] = [];
    const factory = (config: SurfZoneConfig): SurfZoneHost => {
      const core = new SurfZoneWorkerCore((data) => queueMicrotask(() => port.onmessage?.({ data } as MessageEvent<SurfZoneReply>)));
      const port: WorkerPort = { onmessage: null, onerror: null, postMessage: (request) => queueMicrotask(() => core.handle(request)), terminate: () => { running.delete(port); } };
      running.add(port);
      ports.push(port);
      return new WorkerSurfZone(config, port);
    };
    const begin = () => mode.start({ ...DEFAULT_PHYSICAL_SETTINGS, spot: 'pool' }, 1, water, quick, factory);
    await begin();
    for (let n = 1; n <= 3; n += 1) {
      expect([[...running], mode.host!.broke]).toEqual([[ports[n - 1]], undefined]);
      ports[n - 1].onerror!({ message: 'boom' } as ErrorEvent);
      expect([running.size, mode.host!.broke?.message]).toEqual([0, 'boom']);
      // Nothing happens to it by being drawn or stepped.
      mode.advance(1);
      mode.update(0);
      expect(await begin()).toBe(true);
    }
    expect([ports.length, [...running]]).toEqual([4, [ports[3]]]);
    vi.restoreAllMocks();
    water.dispose();
  });

  it('lets go of a superseded surf zone at once, without waiting for its spin-up', async () => {
    const water = new WaterSurface(new FlatSurfaceSource());
    const mode = new PhysicalMode(new Scene());
    const dispose = vi.fn();
    const neverReady = (config: SurfZoneConfig) => ({ config, ready: new Promise<void>(() => {}), dispose }) as unknown as SurfZoneHost;
    const stuck = mode.start({ ...DEFAULT_PHYSICAL_SETTINGS, spot: 'canyon' }, 1, water, quick, neverReady);
    const next = mode.start({ ...DEFAULT_PHYSICAL_SETTINGS, spot: 'pool' }, 1, water, quick);
    expect(await stuck).toBe(false);
    expect(dispose).toHaveBeenCalledTimes(1);
    expect(await next).toBe(true);
    const cancelled = mode.start({ ...DEFAULT_PHYSICAL_SETTINGS, spot: 'canyon' }, 1, water, quick, neverReady);
    mode.cancel();
    expect(await cancelled).toBe(false);
    expect(dispose).toHaveBeenCalledTimes(2);
    expect(mode.config?.spot).toBe('pool');
  });

  it('lets only the latest of overlapping starts take over', async () => {
    const water = new WaterSurface(new FlatSurfaceSource());
    const mode = new PhysicalMode(new Scene());
    const first = mode.start({ ...DEFAULT_PHYSICAL_SETTINGS, spot: 'canyon' }, 1, water, quick);
    const second = mode.start({ ...DEFAULT_PHYSICAL_SETTINGS, spot: 'pool' }, 1, water, quick);
    expect(await first).toBe(false);
    expect(await second).toBe(true);
    expect(mode.config?.spot).toBe('pool');
    const third = mode.start({ ...DEFAULT_PHYSICAL_SETTINGS, spot: 'canyon' }, 1, water, quick);
    mode.cancel();
    expect(await third).toBe(false);
    expect(mode.config?.spot).toBe('pool');
  });

  it("turns the surfer's new movements off and on at once with their row, and never on without `?bodyMoves=clips`", () => {
    try {
      vi.stubGlobal('location', { search: '?rider=new&bodyMoves=clips' });
      const mode = new PhysicalMode(new Scene());
      expect(RIG_SWITCHES.bodyMoves).toBe('clips');
      mode.setBodyMoves(false);
      expect(RIG_SWITCHES.bodyMoves).toBeUndefined();
      mode.setBodyMoves(true);
      expect(RIG_SWITCHES.bodyMoves).toBe('clips');
      vi.stubGlobal('location', { search: '?rider=new' });
      const without = new PhysicalMode(new Scene());
      without.setBodyMoves(true);
      expect(RIG_SWITCHES.bodyMoves).toBeUndefined();
      // The page hands the row over as it starts and at every change of the settings.
      const page = readFileSync(new URL('../main.ts', import.meta.url), 'utf8');
      expect(page).toContain('\n    game.setBodyMoves(gameplay.bodyMoves);');
      expect(page).toContain('\n  applyGameplay();');
      expect(page).toContain("\n    if (change === 'gameplay') applyGameplay();");
    } finally {
      vi.unstubAllGlobals();
      Object.assign(RIG_SWITCHES, { bodyMoves: undefined, twistHips: undefined });
    }
  });

  // The reviewer's catch on PR #431's study branch: `RIG_SWITCHES` is a module-level global that every rig on the
  // page reads each frame, and the drawn-trunk flag used to be written where the config is computed - after the GPU
  // await and BEFORE the supersession guard. A start abandoned while asking for the tier could therefore reach in and
  // change the trunk of the ride already running, and then return false without putting it back.
  it('never lets a superseded start change the live ride\'s drawn trunk (`RIG_SWITCHES.trunk`)', async () => {
    const water = new WaterSurface(new FlatSurfaceSource());
    const mode = new PhysicalMode(new Scene());
    RIG_SWITCHES.trunk = undefined;
    // The ride that is running draws the rig's own hinge.
    expect(await mode.start({ ...DEFAULT_PHYSICAL_SETTINGS, spot: 'canyon' }, 1, water, quick)).toBe(true);
    expect(RIG_SWITCHES.trunk).toBeUndefined();
    // A start that asks for the physics trunk, suspended inside the GPU await (the pool raises stage 1 to 2, which is
    // what makes `compute` 'auto' and the tier worth asking for).
    let release = (): void => {};
    const gpuTier = (): Promise<boolean> => new Promise<boolean>((resolve) => { release = () => resolve(false); });
    const never = (): SurfZoneHost => { throw new Error('a superseded start must not build a surf zone'); };
    const stuck = mode.start(
      { ...DEFAULT_PHYSICAL_SETTINGS, spot: 'pool', stage: 1, compute: 'cpu' }, 5, water,
      { ...quick, trunk: 'mass', rider: 'new' }, never, gpuTier,
    );
    // Superseded, and only then let go of the tier.
    expect(await mode.start({ ...DEFAULT_PHYSICAL_SETTINGS, spot: 'canyon' }, 1, water, quick)).toBe(true);
    release();
    expect(await stuck).toBe(false);
    // The abandoned start never reached the page's drawing.
    expect(RIG_SWITCHES.trunk).toBeUndefined();
    // And the switch still works on a start that IS accepted.
    expect(await mode.start({ ...DEFAULT_PHYSICAL_SETTINGS, spot: 'canyon' }, 1, water, { ...quick, trunk: 'mass', rider: 'new' })).toBe(true);
    expect(RIG_SWITCHES.trunk).toBe('mass');
    RIG_SWITCHES.trunk = undefined;
    mode.stop();
  }, 60_000);

  it('describes the running sea, solver cost and next set in the Wave Lab readout', async () => {
    const mode = new PhysicalMode(new Scene());
    const water = new WaterSurface(new FlatSurfaceSource());
    await mode.start({ ...DEFAULT_PHYSICAL_SETTINGS, spot: 'canyon', significantHeight: 1.8, peakPeriod: 12 }, 2, water, quick);
    const rows = mode.readout();
    const value = (label: string) => rows.find((row) => row.label === label)?.value;
    expect(value('SPOT')).toBe('CANYON');
    expect(value('SWELL')).toMatch(/^Hs 1\.8 m · Tp 12\.0 s · 10°$/);
    expect(value('SOLVER')).toMatch(/cells · \d+\.\d ms\/step$/);
    // The worker's whole step (pool-barrel-perf): the telemetry's way to tell the worker from the page.
    expect(value('WORKER')).toMatch(/^\d+\.\d ms a step \(16\.7 keeps real time\) · water \d+\.\d · contact \d+\.\d · snapshot \d+\.\d$/);
    // The water's device (barrel-gpu): this local host steps it on the CPU.
    expect(value('DEVICE')).toMatch(/^CPU · the water steps here/);
    expect(value('NEXT SET')).toBe('in 25 s');
    expect(value('BREAKER')).toMatch(/^ξ \d+\.\d\d · (SPILLING|PLUNGING|SURGING)$/);
    // The Canyon's terrace (the canyon spilling prototype) may already have broken a wave during the spin-up.
    expect(value('PEEL')).toMatch(/^waiting for a break$|^.+ · \d+° \(needs ≥ \d+°\)$/);
    expect(value('WIND')).toBe('calm');
    expect(value('BREAKING')).toMatch(/^\d+ % of the surf zone$/);
    expect(value('STORM')).toBeUndefined();
    expect(value('LIP')).toBe('no lip yet');
    expect(formatPhysicalReadout(mode.config!, mode.host!.snapshot.status)).toEqual(rows);
  });

  it('shows the rider against the crest in the readout', async () => {
    const mode = new PhysicalMode(new Scene());
    const water = new WaterSurface(new FlatSurfaceSource());
    await mode.start({ ...DEFAULT_PHYSICAL_SETTINGS, spot: 'canyon' }, 2, water, quick);
    const status = mode.host!.snapshot.status;
    const wave = {
      valid: true, directionX: 0, directionZ: 1, aheadOfCrest: 4.2, crestSpeed: 5.1, faceHeight: 1.2, faceFraction: 0.55, crestBreaking: 0,
      curlDistance: Infinity, curlSide: 0, speedOverGround: 6, speedShoreward: 3, speedAlongCrest: 5, requiredSpeed: 7.2,
    };
    const ride = { phase: 'standing' as const, speed: 6, boardSpeed: 6.2, cue: false, popUp: { outcome: 'none' as const, duration: 0, landingPeak: 0, frontShare: 0 }, resets: 0, balance: 1, wave,
      leash: { snapped: false, tension: 0, distance: 0, reeling: false }, duck: 0, boardInReach: false, knock: 0, breath: 1, rescues: 0 };
    const value = (rows: { label: string; value: string }[], label: string) => rows.find((row) => row.label === label)?.value;
    const rows = formatPhysicalReadout(mode.config!, { ...status, ride });
    expect(value(rows, 'CREST')).toBe('c 5.1 m/s · need 7.2 m/s');
    expect(value(rows, 'FACE')).toBe('4.2 m ahead · 55 % up');
    const closeOut = formatPhysicalReadout(mode.config!, { ...status, ride: { ...ride, wave: { ...wave, requiredSpeed: Infinity } } });
    expect(value(closeOut, 'CREST')).toBe('c 5.1 m/s · close-out');
    const behind = formatPhysicalReadout(mode.config!, { ...status, ride: { ...ride, wave: { ...wave, aheadOfCrest: -2 } } });
    expect(value(behind, 'FACE')).toBe('2.0 m behind the crest');
    const flat = formatPhysicalReadout(mode.config!, { ...status, ride: { ...ride, wave: { ...wave, valid: false } } });
    expect(value(flat, 'CREST')).toBe('no wave face here');
    expect(value(flat, 'FACE')).toBeUndefined();
  });

  it('builds the sea from a storm and reports it', async () => {
    const mode = new PhysicalMode(new Scene());
    const water = new WaterSurface(new FlatSurfaceSource());
    await mode.start({ ...DEFAULT_PHYSICAL_SETTINGS, source: 'storm', stormWindSpeed: 18, stormFetchKm: 600, stormDurationHours: 36, stormDistanceKm: 4000 }, 2, water, quick);
    const storm = stormSwell({ windSpeed: 18, fetchKm: 600, durationHours: 36, distanceKm: 4000 });
    expect(mode.storm).toEqual(storm);
    expect(mode.config!.significantHeight).toBeCloseTo(storm.significantHeight, 12);
    expect(mode.config!.bandwidth).toBe(storm.bandwidth);
    const rows = mode.readout();
    const value = (label: string) => rows.find((row) => row.label === label)?.value;
    expect(value('SWELL')).toMatch(/^Hs 1\.4 m · Tp 13\.5 s · 10°$/);
    expect(value('STORM')).toBe('Hs 7.1 m · Tp 13.5 s · fetch-limited · arrives after 4.4 days');
    expect(value('SPREAD')).toBe('s 75 · band ±14 %');
  });

  it('builds the GPU tier\'s richer sea only when a GPU answers and the water may use it', async () => {
    const water = new WaterSurface(new FlatSurfaceSource());
    const { componentCount: _count, ...coarse } = quick;
    const asked: string[] = [];
    const probe = (answer: boolean) => async () => {
      asked.push(String(answer));
      return answer;
    };
    const mode = new PhysicalMode(new Scene());
    await mode.start(DEFAULT_PHYSICAL_SETTINGS, 2, water, { ...coarse, spinUpPeriods: 0.2 }, undefined, probe(true));
    expect(mode.config!.componentCount).toBe(GPU_TIER_COMPONENTS);
    expect(mode.readout().find((row) => row.label === 'SOLVER')?.value).toContain(`${GPU_TIER_COMPONENTS} components`);
    await mode.start({ ...DEFAULT_PHYSICAL_SETTINGS, compute: 'cpu' }, 2, water, { ...coarse, spinUpPeriods: 0.2 }, undefined, probe(true));
    expect(mode.config!.componentCount).toBeUndefined();
    await mode.start(DEFAULT_PHYSICAL_SETTINGS, 2, water, { ...coarse, spinUpPeriods: 0.2 }, undefined, probe(false));
    expect(mode.config!.componentCount).toBeUndefined();
    expect(asked).toEqual(['true', 'false']);
    mode.stop();
  });

  it('runs practice on the same solver with only the incoming swell changed', async () => {
    const mode = new PhysicalMode(new Scene());
    const water = new WaterSurface(new FlatSurfaceSource());
    const natural = { ...DEFAULT_PHYSICAL_SETTINGS, spot: 'canyon' as const, directionDegrees: -30 };
    await mode.start({ ...natural, source: 'practice' }, 2, water, quick);
    const practice = mode.config!;
    expect(practice).toMatchObject({
      spot: 'canyon', stage: 2, tide: natural.tide, windSpeed: natural.windSpeed,
      significantHeight: PRACTICE_SWELL.significantHeight, peakPeriod: PRACTICE_SWELL.peakPeriod,
      spreading: PRACTICE_SWELL.spreading, bandwidth: PRACTICE_SWELL.bandwidth, directionDegrees: PRACTICE_SWELL.directionDegrees,
    });
    const rows = mode.readout();
    expect(rows.find((row) => row.label === 'SWELL')?.value).toMatch(/practice/);
    mode.stop();
  });
});

// The balance bar's limit moved from under the HUD bar to the dev tools' readout (2026-11-25; `?rider=new`).
describe('balanceLimitRows', () => {
  const ride = (over: object) => ({ phase: 'standing', balance: 0.42, balanceLimit: { limit: 'margin', margin: 0.42, grip: 0.9, knee: 0.7, across: true, past: 0, toward: 'left' }, ...over }) as unknown as NonNullable<Parameters<typeof balanceLimitRows>[0]>;
  it('names the nearest limit and the edge while standing', () => {
    expect(balanceLimitRows(ride({}))).toEqual([{ label: 'BALANCE', value: 'margin nearest · reserve 0.42 · margin 0.42 toward left · grip 0.90 · knee 0.70' }]);
  });
  it('names the limit that let go, across or not, and the speed, once off the board', () => {
    expect(balanceLimitRows(ride({ phase: 'fallen', broke: { limit: 'margin', across: true, speed: 8, steer: 0 } }))).toEqual([{ label: 'BALANCE LET GO', value: 'margin off the side (across) · 8.0 m/s' }]);
    expect(balanceLimitRows(ride({ phase: 'fallen', broke: { limit: 'grip', across: false, speed: 5, steer: 0 } }))[0]?.value).toBe('grip · 5.0 m/s');
  });
  it('has nothing to say with no limit', () => {
    expect(balanceLimitRows(ride({ phase: 'prone', balanceLimit: undefined }))).toEqual([]);
  });
});
