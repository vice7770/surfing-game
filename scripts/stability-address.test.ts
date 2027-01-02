import { readFileSync } from 'node:fs';
import { afterEach, describe, expect, it } from 'vitest';
import { canyonReefConfig } from '../src/game/PhysicalMode';
import type { SurfZoneConfig } from '../src/wave/SurfZoneSimulation';
import { OFF_ON_REEF, misbuilt, switchesOf, withoutSets } from './stability-address';
import { configOf } from './timing-ride';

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
    // The Wave Pool's tube is no matter of a ride on the Canyon, and a Canyon that had one would be wrong.
    expect(names({ tubeRun: { asked: 'on', built: null } })).toEqual([]);
    expect(names({ tubeRun: { asked: 'on', built: 'on' } })).toEqual(['tubeRun']);
  });

  it('takes a word that means "as if it weren\'t there" for what it is, and no other word of that switch', () => {
    const none = (asked: Record<string, string>): string[] => names(Object.fromEntries(Object.entries(asked).map(([key, value]) => [key, { asked: value, built: null }])));
    expect(none({ railWet: 'off', canyonStart: 'here' })).toEqual([]);
    expect(none({ railWet: 'on', canyonStart: 'along' })).toEqual(['railWet', 'canyonStart']);
    expect(names({ railWet: { asked: 'off', built: 'on' }, canyonStart: { asked: 'here', built: 'along' } })).toEqual(['railWet', 'canyonStart']);
  });

  it('takes the sets out of a count of moves, and nothing else', () => {
    expect(withoutSets('?rider=new&seaSets=on&snapMove=light')).toBe('?rider=new&snapMove=light');
    expect(withoutSets('?rider=new&snapMove=light')).toBe('?rider=new&snapMove=light');
  });

  describe('the list of the page itself', () => {
    const before = Object.getOwnPropertyDescriptor(globalThis, 'location');
    afterEach(() => { if (before) Object.defineProperty(globalThis, 'location', before); else delete (globalThis as { location?: unknown }).location; });

    // 30 December: `railWet=off` and `canyonStart=here` came into the list, and both reports refused every ride of the game's own address.
    it('is one that both reports ride: every switch in it is built as it says', () => {
      const page = readFileSync(new URL('../index.html', import.meta.url), 'utf8'), own = /<meta\s+name="breakline-switches"\s+content="([^"]*)"/.exec(page)![1];
      const list = `?${own.trim().split(/\s+/).join('&')}`;
      const asked = switchesOf(list), config = configOf(list, 'big', 1) as Record<string, unknown>;
      expect(asked.size).toBeGreaterThan(90);
      expect(names(Object.fromEntries([...asked].map(([key, value]) => [key, {
        asked: value, built: key === 'canyonWaves' ? (config.canyonBed === 'b' ? 'true' : null) : config[key] === undefined || config[key] === null ? null : String(config[key]),
      }])))).toEqual([]);
    });
  });
});
