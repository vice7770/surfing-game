import { readFileSync } from 'node:fs';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { PRESETS, resolveGraphics } from '../../game/Graphics';
import { REFRACTED_SPREADING, surfZoneConfigFor } from '../../game/PhysicalMode';
import { defaultSettings, type GraphicsSettings } from '../../game/Settings';
import { physicalSettingsFor } from '../../game/SurfConditions';
import { foamEngineConfig, foamEngineSwitch, setFoamEngineWanted } from '../../scene/water/foamEngine';
import { CANYON } from '../Bathymetry';
import { SurfZoneSimulation, type SurfZoneConfig } from '../SurfZoneSimulation';
import { BREAK_LINE_FIELD as L, BREAK_LINE_STRIDE, BreakLine } from './breakLine';
import { FOAM_BIRTH_CAPACITY, FOAM_BIRTH_STRIDE, FOAM_FRONT_FIELD as R, FOAM_FRONT_STRIDE, FoamBirths } from './foamBirths';
import { FOAM_SECTIONS, FOAM_SECTION_STRIDE, FOAM_STAGE } from './foamSections';

const canyon: SurfZoneConfig = {
  spot: 'canyon', seed: 3, significantHeight: 1.4, peakPeriod: 11, directionDegrees: 0, spreading: REFRACTED_SPREADING, tide: 0,
  componentCount: 12, alongShore: CANYON.alongShore, dx: 1, fineSpacing: 1, coarseSpacing: 4, spinUpPeriods: 1,
};

const differ = (a: ArrayLike<number>, b: ArrayLike<number>) => {
  let count = a.length === b.length ? 0 : 1;
  for (let i = 0; i < a.length; i += 1) if (!Object.is(a[i], b[i])) count += 1;
  return count;
};

describe('?foamEngine=on in a Canyon sea', () => {
  it('reads the sea and leaves every number in it as it was, counts its energy once, and is the same however it is drawn', () => {
    const off = new SurfZoneSimulation(canyon, 'warm');
    const on = new SurfZoneSimulation({ ...canyon, foamEngine: 'on' }, 'warm');
    expect(off.foamEngine).toBeUndefined();
    expect(off.foamSectionCapacity).toBe(0);
    const { sections, power } = on.foamEngine!;
    const drawn = new Float32Array(on.foamSectionCapacity * FOAM_SECTION_STRIDE);
    let input = 0;
    // The live foam beside it, as the page would run it.
    const line = new BreakLine(on.foamSectionCapacity, on.solver.dx);
    const births = new FoamBirths(on.foamSectionCapacity);
    const out = new Float32Array(FOAM_BIRTH_CAPACITY * FOAM_BIRTH_STRIDE);
    const water = { height: (x: number, z: number) => (on.solver.sampleCentered(on.solver.h, x, z) > 0.05 ? 0 : Number.NaN) };
    line.read(drawn, on.writeFoamSections(drawn), on.solver.time);
    const before = sections.foamed;
    let joules = 0;
    let old: number[][] = [];
    let places = 0;
    let held = 0;
    let emptied = 0;
    // Every stretch that lands of its own: when it formed, when it landed, and when the game's own lip over it lands: the one it waits under, first seen there at `seen`.
    const lips = new Map<number, { formed: number; landed: number; lip: number; seen: number }>();
    const { curl } = on;
    for (let frame = 1; frame <= 2 * 11 * 30; frame += 1) {
      off.step(1 / 30);
      on.step(1 / 30);
      input += power.total() / 30;
      for (let k = 0; k < sections.stage.length; k += 1) {
        if (sections.stage[k] === FOAM_STAGE.none || sections.stage[k] >= FOAM_STAGE.collapse) continue;
        let one = lips.get(sections.id[k]);
        if (!one) lips.set(sections.id[k], (one = { formed: sections.formedAt[k], landed: Number.NaN, lip: Number.NaN, seen: Number.NaN }));
        if (!Number.isNaN(one.landed)) continue;
        one.landed = sections.landedAt[k];
        const column = Math.floor(k / FOAM_SECTIONS.perColumn);
        if (!(curl!.wave[column] >= 0) || !(Math.abs(curl!.crest[column] - sections.crest[k]) <= FOAM_SECTIONS.reachMost)) continue;
        if (Number.isNaN(one.seen)) one.seen = on.solver.time;
        one.lip = on.solver.time - (curl!.age[column] - curl!.impact[column]);
      }
      line.read(drawn, on.writeFoamSections(drawn), on.solver.time);
      for (let o = 0; o < line.count * BREAK_LINE_STRIDE; o += BREAK_LINE_STRIDE) joules += ((line.rows[o + L.rolling] + line.rows[o + L.landing]) * line.rows[o + L.width]) / 30;
      for (const back of [1 / 60, 0]) births.step(line, on.solver.time - back, 1 / 60, { x: 0, y: 3, z: 0, pixel: 0.0015 }, water, out);
      // The foam lying at a place a moment ago is still there, whatever became of its section's number.
      const now = Array.from({ length: births.fronts }, (_, n) => [...births.front.subarray(n * FOAM_FRONT_STRIDE, (n + 1) * FOAM_FRONT_STRIDE)]);
      for (const p of old) {
        const x = p[R.x] + (p[R.normalX] * p[R.pace]) / 30;
        const z = p[R.z] + (p[R.normalZ] * p[R.pace]) / 30;
        if (p[R.foam] < 0.05 || Number.isNaN(water.height(x, z))) continue;
        places += 1;
        if (!now.some((q) => Math.abs(q[R.x] - x) < 0.75 && Math.abs(q[R.z] - z) < 2.5 && q[R.foam] > 0.8 * p[R.foam])) emptied += 1;
      }
      old = now;
      // A page that draws now and then, unevenly.
      if (frame % 7 === 0) on.writeFoamSections(drawn);
      if (frame % 10 !== 0) continue;
      for (const [name, a, b] of [
        ['h', off.solver.h, on.solver.h], ['qx', off.solver.qx, on.solver.qx], ['qz', off.solver.qz, on.solver.qz],
        ['breaking', off.breaking.strength, on.breaking.strength], ['felt', off.feltBreaking, on.feltBreaking],
        ['whitewater', off.whitewaterStrength, on.whitewaterStrength], ['roller', off.roller!.table, on.roller!.table],
        ['air', off.aeration.air, on.aeration.air], ['turbulence', off.aeration.turbulence, on.aeration.turbulence],
        ['dissipation', off.foam.dissipation, on.foam.dissipation],
      ] as const) expect(differ(a, b), `${name} at frame ${frame}`).toBe(0);
      // The white it draws, which nothing felt reads, is less over the whole sea: with the engine on, that of a crest without a wave of its own waits
      // for its lip too. Not in every cell: where a run of white now ends elsewhere, its frayed end (`drawnEdges`) lies elsewhere too.
      const sum = (values: Float64Array) => values.reduce((total, value) => total + value, 0);
      const less = sum(off.foam.dense) - sum(on.foam.dense);
      expect(less, `white at frame ${frame}`).toBeGreaterThan(-1e-6);
      held = Math.max(held, less);
    }
    expect(held).toBeGreaterThan(0.1);
    // No foam before the lip has landed: no stretch lands in the step it forms, and where a lip of the game has reached it by then both land together.
    const own = [...lips.values()].filter(({ formed, landed }) => landed > formed + 1e-6);
    expect(own.length).toBeGreaterThan(20);
    expect(own.filter(({ formed, landed }) => landed - formed < 1.5 / 30).length).toBe(0);
    const apart = own.filter(({ landed, seen }) => seen < landed).map(({ landed, lip }) => Math.abs(landed - lip));
    expect(apart.length).toBeGreaterThan(20);
    expect(Math.max(...apart)).toBeLessThan(0.15);
    // Lips have landed, and nobody wrote it down: the log is for tools.
    expect(sections.fallen.some((joules) => joules > 0)).toBe(true);
    expect(sections.eventCount).toBe(0);
    expect(sections.taken).toBeGreaterThan(0);
    expect((sections.taken + sections.missed + sections.aloft) / input).toBeCloseTo(1, 9);
    expect((sections.stored() + sections.settled) / sections.taken).toBeCloseTo(1, 9);
    // The door hands on what the sea lost, and the fronts hold steady at their places.
    expect(joules / (sections.foamed - before)).toBeGreaterThan(0.98);
    expect(joules / (sections.foamed - before)).toBeLessThan(1.02);
    expect(sections.foamed / sections.taken).toBeGreaterThan(0.95);
    expect((births.born + births.waiting() + births.dry) / births.thrown).toBeCloseTo(1, 6);
    expect(places).toBeGreaterThan(1000);
    expect(emptied / places).toBeLessThan(0.005);
    if (process.env.FOAM_TABLE) console.log({ joules, foamed: sections.foamed, taken: sections.taken, aloft: sections.aloft, missed: sections.missed, places, emptied });
    // Handed to another player's sea: the crests already broken there show no landing.
    const copy = new SurfZoneSimulation({ ...canyon, foamEngine: 'on' }, 'warm');
    copy.foamEngine!.sections.logs = true;
    copy.importState(on.exportState());
    copy.step(1 / 30);
    const kinds = copy.foamEngine!.sections.events.map((e) => e.kind);
    expect(kinds.length).toBeGreaterThan(0);
    expect(kinds.every((kind) => kind === 'found')).toBe(true);
  }, 900_000);

  it('travels in the sea\'s config from the address, only at the Canyon with its lip, and a room pins it absent', () => {
    const settings = physicalSettingsFor('canyon', { swell: 'big', tide: 'mid', wind: 'calm', time: 'midday' }, { stage: 2, compute: 'cpu' });
    vi.stubGlobal('location', { search: '' });
    expect(surfZoneConfigFor(settings, 5, false)).not.toHaveProperty('foamEngine');
    for (const search of ['', '?foamEngine', '?foamEngine=off', '?foamengine=on']) expect(foamEngineSwitch(search), search).toBe(false);
    expect(foamEngineConfig('?foamEngine=on')).toEqual({ foamEngine: 'on' });
    for (const start of ['landing', 'steep', 'crest']) expect(foamEngineConfig(`?foamEngine=on&foamStart=${start}`)).toEqual({ foamEngine: 'on', foamStart: start });
    expect(foamEngineConfig('?foamEngine=on&foamStart=soon')).toEqual({ foamEngine: 'on' });
    expect(foamEngineConfig('?foamStart=crest')).toEqual({});
    vi.stubGlobal('location', { search: '?foamEngine=on' });
    expect(surfZoneConfigFor(settings, 5, false).foamEngine).toBe('on');
    expect(surfZoneConfigFor(settings, 5, false, { foamEngine: undefined }).foamEngine).toBeUndefined();
    vi.unstubAllGlobals();
    expect(readFileSync('src/main.ts', 'utf8')).toContain('foamEngine: undefined, foamStart: undefined');
    expect(new SurfZoneSimulation({ ...canyon, foamEngine: 'on', spillingCurl: false }, 'warm').foamEngine).toBeUndefined();
  });

  it("is left out of a sea's config while the row \"New foam\" says off, and the page hands the row over", () => {
    const settings = physicalSettingsFor('canyon', { swell: 'medium', tide: 'mid', wind: 'calm', time: 'midday' }, { stage: 2, compute: 'cpu' });
    try {
      vi.stubGlobal('location', { search: '?foamEngine=on&foamStart=crest' });
      setFoamEngineWanted(false);
      const off = surfZoneConfigFor(settings, 5, false);
      vi.stubGlobal('location', { search: '' });
      expect(off).toStrictEqual(surfZoneConfigFor(settings, 5, false));
      setFoamEngineWanted(true);
      expect(surfZoneConfigFor(settings, 5, false)).not.toHaveProperty('foamEngine');
      vi.stubGlobal('location', { search: '?foamEngine=on&foamStart=crest' });
      expect(surfZoneConfigFor(settings, 5, false)).toMatchObject({ foamEngine: 'on', foamStart: 'crest' });
    } finally {
      setFoamEngineWanted(true);
      vi.unstubAllGlobals();
    }
    expect(readFileSync('src/main.ts', 'utf8')).toContain('\n    setFoamEngineWanted(resolved.newFoam);');
  });

  describe('with the shorter push of `?rollerToe=stage`', () => {
    const settings = physicalSettingsFor('canyon', { swell: 'medium', tide: 'mid', wind: 'calm', time: 'midday' }, { stage: 2, compute: 'cpu' });
    const both = '?foamLayer=steady&foamEngine=on&rollerToe=stage', alone = '?foamLayer=steady&rollerToe=stage';
    const sea = (search: string, row: boolean) => {
      vi.stubGlobal('location', { search });
      setFoamEngineWanted(row);
      return surfZoneConfigFor(settings, 5, false);
    };
    afterEach(() => {
      setFoamEngineWanted(true);
      vi.unstubAllGlobals();
    });

    it('the row gives the next sea both or neither, and off is the sea of the address without them', () => {
      const today = sea('?foamLayer=steady', true);
      expect(sea(both, true)).toStrictEqual({ ...today, foamEngine: 'on', rollerToe: 'stage' });
      expect(sea(both, false)).toStrictEqual(today);
      expect(sea(both, true)).toMatchObject({ foamEngine: 'on', rollerToe: 'stage' });
    });

    it('the push without the engine in the address works by itself, whatever the row says', () => {
      for (const row of [true, false]) {
        expect(sea(alone, row).rollerToe).toBe('stage');
        expect(sea(alone, row)).not.toHaveProperty('foamEngine');
      }
    });

    it('the ride program, which has no row, gets both from the address', () => {
      // As it starts: `setFoamEngineWanted` is the page's alone.
      vi.stubGlobal('location', { search: both });
      expect(surfZoneConfigFor(settings, 5, false)).toMatchObject({ foamEngine: 'on', rollerToe: 'stage' });
      for (const file of ['scripts/stability-ride.ts', 'docs/research/roller-toe-2026-12-25/pair.ts']) expect(readFileSync(file, 'utf8'), file).not.toContain('setFoamEngineWanted');
    });

    it('at Low, and with the Classic look anywhere, there is neither; from Medium up on Rich water, both', () => {
      const at = (graphics: Partial<GraphicsSettings>) => {
        const { foamEngine, rollerToe } = sea(both, resolveGraphics({ ...defaultSettings().graphics, ...graphics }, undefined, 2).newFoam);
        return [foamEngine, rollerToe];
      };
      expect(at({ preset: 'low', ...PRESETS.low })).toEqual([undefined, undefined]);
      for (const preset of ['medium', 'high', 'ultra'] as const) {
        expect(at({ preset, ...PRESETS[preset] }), preset).toEqual(['on', 'stage']);
        expect(at({ preset, ...PRESETS[preset], waterLook: 'classic' }), preset).toEqual([undefined, undefined]);
      }
    });
  });
});
