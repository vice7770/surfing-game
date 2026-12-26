import { readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import { surfZoneConfigFor, testWaveSwitch } from './PhysicalMode';
import { physicalSettingsFor } from './SurfConditions';
import { TEST_WAVE_REEF_STARTS, TEST_WAVE_RESTART_DELAY, TEST_WAVE_STARTS, TestWaveRun, testWaveOverrides, testWaveStart } from './testWave';
import { CANYON_TERRACE } from '../wave/Bathymetry';
import { surfZoneSea } from '../wave/SurfZoneSimulation';
import { TEST_WAVE, foamFelt } from '../wave/testWave';

const medium = { swell: 'medium', tide: 'mid', wind: 'calm', time: 'midday' } as const;

describe('the test wave (`?testWave`)', () => {
  it('parses `?testWave=ride|catch` and `?testFoam=on`, and nothing else', () => {
    expect(testWaveSwitch('?testWave=ride')).toEqual({ testWave: 'ride' });
    expect(testWaveSwitch('?testWave=CATCH')).toEqual({ testWave: 'catch' });
    expect(testWaveSwitch('?testWave=ride&testFoam=on')).toEqual({ testWave: 'ride', testFoam: 'on' });
    for (const search of ['', '?testWave', '?testWave=', '?testWave=on', '?testWave=true', '?testFoam=on', '?canyonWaves=true']) {
      expect(testWaveSwitch(search), search).toEqual({});
    }
  });

  it('pins the spot, the layout, the wave and the seed whatever the menu says, and leaves the other switches be', () => {
    try {
      vi.stubGlobal('location', { search: '?canyonWaves=true&rider=new&feltFrame=deck&riderBody=two&stanceReach=keep&deepen=on&testWave=ride' });
      // The menu's choice (here the Wave Pool at Big) is overridden whole.
      const settings = physicalSettingsFor('pool', { ...medium, swell: 'big' }, { stage: 2, compute: 'cpu' });
      const config = surfZoneConfigFor(settings, 77, false, testWaveOverrides('ride'));
      expect(config).toMatchObject({
        spot: 'canyon', canyonBed: 'b', testWave: 'ride', significantHeight: TEST_WAVE.height, peakPeriod: 11, directionDegrees: 0,
        componentCount: 1, tide: 0, windSpeed: 0, startSeaTime: TEST_WAVE_STARTS.ride.seaTime,
        rider: 'new', feltFrame: 'deck', riderBody: 'two', stanceReach: 'keep', deepen: 'on',
      });
      expect(config.testFoam).toBeUndefined();
      expect(foamFelt(config)).toBe(false);
      expect(foamFelt({ ...config, testFoam: 'on' })).toBe(true);
      // One regular component, no random phase: the seed names nothing.
      const sea = surfZoneSea(config);
      expect(sea.components).toHaveLength(1);
      expect(sea.components[0]).toMatchObject({ omega: (2 * Math.PI) / 11, direction: 0, phase: 0 });
      expect(surfZoneSea({ ...config, seed: 9 }).components).toEqual(sea.components);
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it('starts where the wave breaks on the straight map with the slanted reef, and on every other map exactly where it always has', () => {
    // Measured on 2026-11-20 and ridden by every test-wave row of the stability report's baseline since.
    expect(TEST_WAVE_STARTS).toEqual({
      ride: { seaTime: 62.5, placement: { x: -93.5, z: -94.65, heading: (54 * Math.PI) / 180, speed: 7.7, phase: 'standing', followSurface: true, posture: 'plumb' }, life: 8 },
      catch: { seaTime: 58, placement: { x: -108, z: -109, heading: 0, speed: 1.7, phase: 'prone', followSurface: true }, life: 12.5 },
    });
    const address = '?canyonWaves=true&rider=new&canyonMiddle=shifted&barBreak=vb';
    const at = (search: string, mode: 'ride' | 'catch') => {
      vi.stubGlobal('location', { search });
      const config = surfZoneConfigFor(physicalSettingsFor('canyon', medium, { stage: 2, compute: 'cpu' }), TEST_WAVE.seed, false, testWaveOverrides(mode));
      const run = new TestWaveRun(mode, new Uint8Array(1), config.startSeaTime!);
      return { line: config.canyonLine, seaTime: config.startSeaTime, placement: run.placement, life: run.life };
    };
    try {
      for (const mode of ['ride', 'catch'] as const) {
        for (const [more, line] of [['', undefined], ['&canyonLine=straight&canyonHold=on', 'straight'], ['&canyonLine=', undefined], ['&canyonLine=on', undefined]] as const) {
          expect(at(`${address}&testWave=${mode}${more}`, mode), more).toEqual({ line, ...TEST_WAVE_STARTS[mode] });
        }
        const reef = TEST_WAVE_REEF_STARTS[mode];
        expect(at(`${address}&testWave=${mode}&canyonLine=reef`, mode)).toEqual({ line: 'reef', ...reef });
        // Named outright, whatever the address says.
        expect(testWaveStart(mode, 'reef')).toBe(reef);
        expect(testWaveStart(mode, 'straight')).toBe(TEST_WAVE_STARTS[mode]);
        expect(reef.placement.phase).toBe(TEST_WAVE_STARTS[mode].placement.phase);
      }
      // A wave this small breaks at the reef there, not in the start patch at x 135, and its white runs along it toward −x: lying where
      // the game's own Small day starts, standing on the reef on the white's open side, riding the way it runs.
      expect(TEST_WAVE_REEF_STARTS.catch.placement.x).toBe(CANYON_TERRACE.starts[0].x);
      expect(TEST_WAVE_REEF_STARTS.ride.placement.x).toBeLessThan(CANYON_TERRACE.reefFrom);
      expect(TEST_WAVE_REEF_STARTS.ride.placement.x).toBeGreaterThan(CANYON_TERRACE.reefTo);
      expect(Math.sin(TEST_WAVE_REEF_STARTS.ride.placement.heading)).toBeLessThan(0);
      expect(Math.sin(TEST_WAVE_STARTS.ride.placement.heading)).toBeGreaterThan(0);
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it('leaves every sea without it as it was, and an online room pins it off', () => {
    const config = surfZoneConfigFor(physicalSettingsFor('canyon', medium, { stage: 2, compute: 'cpu' }), 2, false);
    expect(config.testWave).toBeUndefined();
    expect(foamFelt(config)).toBe(true);
    expect(surfZoneSea(config).components).toHaveLength(24);
    // main.ts's room overrides name both, so the address never reaches a room's sea.
    const room = readFileSync(new URL('../main.ts', import.meta.url), 'utf8');
    const pinned = room.slice(room.indexOf('const overrides: Partial<SurfZoneConfig> = {'));
    const block = pinned.slice(0, pinned.indexOf('\n    };'));
    expect(block).toMatch(/\btestWave: undefined\b/);
    expect(block).toMatch(/\btestFoam: undefined\b/);
  });

  it('starts the same wave again 2 s after a fall or the wave\'s end, and waits for the restored sea', () => {
    const start = 50;
    const run = new TestWaveRun('ride', new Uint8Array([1, 2, 3]), start);
    expect(run.frame({ seaTime: start + 0.5, ride: { phase: 'standing' } })).toBe(false);
    // A fall at 51 s: nothing until 2 s later.
    expect(run.frame({ seaTime: start + 1, ride: { phase: 'fallen' } })).toBe(false);
    expect(run.frame({ seaTime: start + 1 + TEST_WAVE_RESTART_DELAY - 0.02, ride: { phase: 'fallen' } })).toBe(false);
    expect(run.frame({ seaTime: start + 1 + TEST_WAVE_RESTART_DELAY, ride: { phase: 'fallen' } })).toBe(true);
    run.restarted();
    // The host still reports the old sea for a frame or two: no second restart from it.
    expect(run.frame({ seaTime: start + 3.1, ride: { phase: 'fallen' } })).toBe(false);
    expect(run.frame({ seaTime: start + 0.02, ride: { phase: 'standing' } })).toBe(false);
    // Standing to the wave's end, then 2 s more.
    expect(run.frame({ seaTime: start + run.life, ride: { phase: 'standing' } })).toBe(false);
    expect(run.frame({ seaTime: start + run.life + TEST_WAVE_RESTART_DELAY, ride: { phase: 'standing' } })).toBe(true);
    expect(run.restarts).toBe(1);
    // Every restore gets its own copy (a worker takes the bytes).
    expect(run.seaCopy()).not.toBe(run.sea);
    expect([...run.seaCopy()]).toEqual([1, 2, 3]);
  });
});
