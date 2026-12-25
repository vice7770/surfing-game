import { describe, expect, it } from 'vitest';
import { canyonReefConfig } from '../src/game/PhysicalMode';
import type { SurfZoneConfig } from '../src/wave/SurfZoneSimulation';
import { OFF_ON_REEF, misbuilt } from './stability-address';

type Switches = Parameters<typeof misbuilt>[0];
const asBuilt = (asked: Record<string, string>, off: readonly string[] = []): Switches =>
  Object.fromEntries(Object.entries(asked).map(([key, value]) => [key, { asked: value, built: off.includes(key) ? null : value }]));
const names = (switches: Switches): string[] => misbuilt(switches).map(([key]) => key);

describe('which switches of an address refuse a ride of the stability report', () => {
  const SANDBARS = { canyonMiddle: 'shifted', barBreak: 'vb', canyonHold: 'on', canyonHoldLimit: '6', canyonPocket: 'on' };

  it('on the straight map the switches of the sandbars are built as nothing, and that is right', () => {
    const asked = { canyonLine: 'reef', standRise: 'path', ...SANDBARS };
    expect(names(asBuilt(asked, OFF_ON_REEF))).toEqual([]);
    // Another one that is missing still refuses, and so does one of these five if it were built after all.
    expect(names(asBuilt(asked, [...OFF_ON_REEF, 'standRise']))).toEqual(['standRise']);
    expect(names(asBuilt(asked, OFF_ON_REEF.filter((key) => key !== 'barBreak')))).toEqual(['barBreak']);
  });

  it('on any other map a missing one of them refuses the ride', () => {
    const asked = { canyonMiddle: 'shifted', barBreak: 'vb' };
    expect(names(asBuilt(asked, OFF_ON_REEF))).toEqual(['canyonMiddle', 'barBreak']);
    expect(names(asBuilt({ canyonLine: 'straight', ...asked }, OFF_ON_REEF))).toEqual(['canyonMiddle', 'barBreak']);
    expect(names(asBuilt(asked))).toEqual([]);
  });

  it('takes the list from what the game does', () => {
    const config = { spot: 'canyon', canyonLine: 'reef', canyonBed: 'b', spreading: 1, canyonAgeJoin: 1, ...SANDBARS } as unknown as SurfZoneConfig;
    const gone = (c: SurfZoneConfig): string[] => { const left = canyonReefConfig(c); return Object.keys(c).filter((key) => !(key in left)); };
    expect(gone(config).sort()).toEqual([...OFF_ON_REEF].sort());
    expect(gone({ ...config, canyonLine: 'straight' } as SurfZoneConfig)).toEqual([]);
  });

  it('leaves out what only the page reads, and knows a switch that is built as another value', () => {
    expect(names({ bodyMoves: { asked: 'clips', built: null }, canyonHold: { asked: 'on', built: '5' } })).toEqual([]);
  });
});
