import { Scene } from 'three';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { FlatSurfaceSource } from '../scene/FlatSurfaceSource';
import { WaterSurface } from '../scene/WaterSurface';
import { POOL_TUBE_CASES, loadBarrelCaseBytes } from '../wave/barrel/barrelLibrary';
import type { SurfZoneConfig } from '../wave/SurfZoneSimulation';
import { DEFAULT_PHYSICAL_SETTINGS, PhysicalMode, barrelCaseBytes, resetBarrelCaseBytes, type HostExtras } from './PhysicalMode';
import type { SurfZoneHost } from './SurfZoneHost';

// The page's fetch of the barrel files, stubbed: a module mock, so this file keeps it to itself.
vi.mock('../wave/barrel/barrelLibrary', async (actual) => ({
  ...(await actual<typeof import('../wave/barrel/barrelLibrary')>()),
  loadBarrelCaseBytes: vi.fn(async () => [new Uint8Array([1, 2, 3])]),
}));

const quick = { alongShore: 40, dx: 2, fineSpacing: 2, coarseSpacing: 4, spinUpPeriods: 1, componentCount: 8 };

/** Start the mode at each spot with a host that never gets ready, and what each start handed its host. */
async function extrasFor(spots: ('pool' | 'canyon')[], poolWaves: 'barrel' | 'training' = 'barrel') {
  const water = new WaterSurface(new FlatSurfaceSource());
  const mode = new PhysicalMode(new Scene());
  const extras: (HostExtras | undefined)[] = [];
  const capture = (config: SurfZoneConfig, extra?: HostExtras) => {
    extras.push(extra);
    return { config, ready: new Promise<void>(() => {}), dispose: () => {} } as unknown as SurfZoneHost;
  };
  for (const spot of spots) {
    // The Wave Pool's straight Barrel is the swept one (`SWEPT_BARREL`).
    void mode.start({ ...DEFAULT_PHYSICAL_SETTINGS, spot, ...(spot === 'pool' ? { poolWaves } : {}) }, 1, water, quick, capture);
    for (let i = 0; i < 5; i += 1) await Promise.resolve();
  }
  mode.cancel();
  return extras;
}

// The older tubes are off in the game (`withoutOldTubes`); `?oldTubes=on` brings them back for comparisons, contact and all.
describe('the barrel files for the contact (the Padang Padang spec, Part B, PR 4), with ?oldTubes=on', () => {
  beforeEach(() => { vi.stubGlobal('location', { search: '?oldTubes=on' }); });
  afterEach(() => { vi.unstubAllGlobals(); });

  it('hands the barrel case bytes to the host at a swept spot, and none elsewhere', async () => {
    resetBarrelCaseBytes();
    const extras = await extrasFor(['pool', 'canyon']);
    expect(extras).toHaveLength(2);
    expect(Array.from(extras[0]!.barrelCases![0])).toEqual([1, 2, 3]);
    expect(extras[1]?.barrelCases).toBeUndefined();
  });

  it('fetches them once for every start', async () => {
    resetBarrelCaseBytes();
    vi.mocked(loadBarrelCaseBytes).mockClear();
    await extrasFor(['pool', 'pool']);
    expect(loadBarrelCaseBytes).toHaveBeenCalledTimes(1);
  });

  it('fetches the Wave Pool\'s a38 by default and by name once, and its own cases apart (`?poolTubeCase=pool`)', async () => {
    resetBarrelCaseBytes();
    vi.mocked(loadBarrelCaseBytes).mockClear();
    await barrelCaseBytes('pool');
    await barrelCaseBytes('pool', 'a38');
    expect(loadBarrelCaseBytes).toHaveBeenCalledTimes(1);
    expect(vi.mocked(loadBarrelCaseBytes).mock.calls[0][0]!.map((entry) => entry.id)).toEqual(['periodic-canyon23-a38-l13']);
    await barrelCaseBytes('pool', 'pool');
    expect(loadBarrelCaseBytes).toHaveBeenCalledTimes(2);
    expect(vi.mocked(loadBarrelCaseBytes).mock.calls[1][0]!.map((entry) => entry.id)).toEqual([...POOL_TUBE_CASES]);
  });

  it('starts a swept spot without the contact when the files fail to load, and tries again next time', async () => {
    resetBarrelCaseBytes();
    vi.mocked(loadBarrelCaseBytes).mockRejectedValueOnce(new Error('offline'));
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const extras = await extrasFor(['pool', 'pool']);
    expect(extras).toHaveLength(2);
    expect(extras[0]?.barrelCases).toBeUndefined();
    expect(extras[1]?.barrelCases).toBeDefined();
    warn.mockRestore();
  });
});

describe('the game as it is, without the older tubes', () => {
  it('asks for no barrel files on the pool’s training wave or at the Canyon', async () => {
    resetBarrelCaseBytes();
    vi.mocked(loadBarrelCaseBytes).mockClear();
    const extras = await extrasFor(['pool', 'canyon'], 'training');
    expect(extras).toHaveLength(2);
    expect(extras.every((extra) => extra?.barrelCases === undefined)).toBe(true);
    expect(loadBarrelCaseBytes).not.toHaveBeenCalled();
  });
});
