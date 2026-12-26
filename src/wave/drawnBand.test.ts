import { readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import { REFRACTED_SPREADING, surfZoneConfigFor } from '../game/PhysicalMode';
import { physicalSettingsFor } from '../game/SurfConditions';
import { bandReachConfig, bandReachSwitch, foamBodyConfig, foamBodySwitch } from '../scene/water/foamBody';
import { CANYON } from './Bathymetry';
import { frayBand } from './drawnEdges';
import { SurfZoneSimulation, type SurfZoneConfig } from './SurfZoneSimulation';
import { DRAWN_BAND, DrawnBandBuilder, applyClock, clipToWater, easeToe, rampRun, type BandPieceLook } from './drawnBand';
import { BAND_LOOK_FIELD, BAND_LOOK_OLD, BAND_LOOK_STRIDE } from './SpillingCurl';
import { ROLLER_FIELD, ROLLER_SLOTS, ROLLER_STRIDE } from './SpillingRoller';

const NX = 40;

/** A piece's entry: its crest, length down the face and scale (the rest marks its source in `thickness`). */
function entry(crest: number, length: number, scale: number, mark = 0): Float32Array {
  const e = new Float32Array(ROLLER_STRIDE);
  e[ROLLER_FIELD.crest] = crest;
  e[ROLLER_FIELD.length] = length;
  e[ROLLER_FIELD.scale] = scale;
  e[ROLLER_FIELD.thickness] = mark;
  return e;
}

function look(base: number, since: number, height = 2): BandPieceLook {
  return { base, since, age: since + 1, height, direction: 1 };
}

const scaleAt = (table: Float32Array, slot: number, column: number) => table[(slot * NX + column) * ROLLER_STRIDE + ROLLER_FIELD.scale];
const fieldAt = (table: Float32Array, slot: number, column: number, field: number) => table[(slot * NX + column) * ROLLER_STRIDE + field];
const none = () => 0;

function build(builder: DrawnBandBuilder, white: (column: number, crest: number, length: number) => number = none) {
  const table = new Float32Array(ROLLER_SLOTS * NX * ROLLER_STRIDE);
  const bandLook = new Float32Array(ROLLER_SLOTS * NX * BAND_LOOK_STRIDE);
  const age = new Float64Array(ROLLER_SLOTS * NX);
  const direction = new Int8Array(ROLLER_SLOTS * NX);
  const counts = builder.build(table, bandLook, age, direction, white);
  return { table, bandLook, age, direction, counts: { ...counts } };
}

describe('the band drawn by crest: the merge', () => {
  it('draws two ids on one crest as one band: the largest scale, both spans, the oldest landed clock and water', () => {
    const builder = new DrawnBandBuilder(NX, 1);
    for (let column = 5; column <= 30; column += 1) {
      // An old id, long landed, its white from 0.4 m below the crest; and a new one on the same crest (0.3 m on),
      // just landed, its white a strip at its landing line, 2 m down.
      builder.add(column, entry(-100.0, 6, 0.8, 1), 0, look(-100.4, 3));
      builder.add(column, entry(-98.0, 1, 1, 2), 0, look(-100.1, 0.2));
    }
    const { table, bandLook, counts } = build(builder);
    expect(counts.crests).toBe(26);
    expect(counts.runs).toBe(1);
    // Mid-run (the ends ramp): one entry, slot 0, nothing in slot 1.
    for (let column = 12; column <= 23; column += 1) {
      expect(scaleAt(table, 0, column)).toBeCloseTo(1, 6);
      expect(fieldAt(table, 0, column, ROLLER_FIELD.crest)).toBeCloseTo(-100, 5);
      expect(fieldAt(table, 0, column, ROLLER_FIELD.length)).toBeCloseTo(6, 5);
      expect(fieldAt(table, 0, column, ROLLER_FIELD.thickness)).toBe(1);
      expect(bandLook[(0 * NX + column) * BAND_LOOK_STRIDE + BAND_LOOK_FIELD.since]).toBeCloseTo(3, 6);
      expect(scaleAt(table, 1, column)).toBe(0);
    }
  });

  it('keeps crests further apart than mergeReach as two bands, each in its own slot', () => {
    const builder = new DrawnBandBuilder(NX, 1);
    for (let column = 5; column <= 30; column += 1) {
      builder.add(column, entry(-100, 4, 1), 0, look(-100, 2));
      builder.add(column, entry(-100 + DRAWN_BAND.mergeReach + 0.3, 4, 1), 0, look(-100 + DRAWN_BAND.mergeReach + 0.3, 2));
    }
    const { table, counts } = build(builder);
    expect(counts.runs).toBe(2);
    expect(counts.dropped).toBe(0);
    expect(scaleAt(table, 0, 18)).toBeCloseTo(1, 6);
    expect(scaleAt(table, 1, 18)).toBeCloseTo(1, 6);
  });

  it('seats every crest a column holds, where the per-id table dropped the pieces past its four seats', () => {
    // Six ids, two crests: the per-id table had four seats; by crest there are two bands and none is left out.
    const builder = new DrawnBandBuilder(NX, 1, 8);
    for (let column = 5; column <= 30; column += 1) {
      for (let k = 0; k < 3; k += 1) builder.add(column, entry(-100 + 0.2 * k, 4, 1), 0, look(-100 + 0.2 * k, 2 - k));
      for (let k = 0; k < 3; k += 1) builder.add(column, entry(-80 + 0.2 * k, 4, 1), 0, look(-80 + 0.2 * k, 2 - k));
    }
    const { table, counts } = build(builder);
    expect(counts.pieces).toBe(6 * 26);
    expect(counts.runs).toBe(2);
    expect(counts.dropped).toBe(0);
    for (let column = 12; column <= 23; column += 1) {
      expect(scaleAt(table, 0, column)).toBeCloseTo(1, 6);
      expect(scaleAt(table, 1, column)).toBeCloseTo(1, 6);
    }
  });

  it('draws nothing for a column whose pieces are all before landing', () => {
    const builder = new DrawnBandBuilder(NX, 1);
    builder.add(10, entry(-100, 4, 0), 0, look(-100, -0.3));
    const { table, counts } = build(builder);
    expect(counts.crests).toBe(0);
    expect(table.every((value) => value === 0)).toBe(true);
  });
});

describe('the band drawn by crest: the bridge', () => {
  /** Two runs of one crest, columns 5–14 and 15 + gap … 34, the gap white or not. */
  function gapped(gap: number) {
    const builder = new DrawnBandBuilder(NX, 1);
    for (let column = 5; column <= 34; column += 1) {
      if (column >= 15 && column < 15 + gap) continue;
      builder.add(column, entry(-100, 5, 1), 0, look(-100, 2));
    }
    return builder;
  }

  it('fills a gap of up to bridgeGap where the felt whitewater breaks across it, as one band', () => {
    const { table, counts } = build(gapped(6), () => 0.3);
    expect(counts.runs).toBe(2);
    expect(counts.bridged).toBe(1);
    expect(counts.bridgedColumns).toBe(6);
    for (let column = 12; column <= 26; column += 1) expect(scaleAt(table, 0, column)).toBeCloseTo(1, 6);
    expect(fieldAt(table, 0, 17, ROLLER_FIELD.length)).toBeCloseTo(5, 6);
  });

  it('leaves a gap clear where the water does not break across it (whitewater under 0.1 in a column)', () => {
    const { table, counts } = build(gapped(6), (column) => (column === 18 ? 0.05 : 0.3));
    expect(counts.bridged).toBe(0);
    for (let column = 15; column < 21; column += 1) expect(scaleAt(table, 0, column) + scaleAt(table, 1, column)).toBe(0);
  });

  it('bridges no gap wider than bridgeGap, however white', () => {
    const { counts } = build(gapped(7), () => 1);
    expect(counts.bridged).toBe(0);
  });

  it('bridges no gap between two crests further apart than bridgeJump', () => {
    const builder = new DrawnBandBuilder(NX, 1);
    for (let column = 5; column <= 14; column += 1) builder.add(column, entry(-100, 5, 1), 0, look(-100, 2));
    for (let column = 18; column <= 34; column += 1) builder.add(column, entry(-96, 5, 1), 0, look(-96, 2));
    expect(build(builder, () => 1).counts.bridged).toBe(0);
  });
});

describe('the band drawn by crest: the soft ends', () => {
  it('ramps each run up from its ends by at most rampPerMetre a metre, so it fades in over 5 m', () => {
    const builder = new DrawnBandBuilder(NX, 1);
    for (let column = 5; column <= 30; column += 1) builder.add(column, entry(-100, 5, 1), 0, look(-100, 2));
    const { table } = build(builder);
    const rise = DRAWN_BAND.rampPerMetre;
    for (let column = 5; column <= 30; column += 1) {
      const fromEnd = Math.min(column - 5, 30 - column) + 1;
      expect(scaleAt(table, 0, column)).toBeCloseTo(Math.min(1, rise * fromEnd), 6);
    }
    // Full within 5 m of the end, never above the piece's own.
    expect(scaleAt(table, 0, 9)).toBeCloseTo(1, 6);
    expect(scaleAt(table, 0, 4)).toBe(0);
  });

  it('ramps after the landing flash: a just-landed piece stays faint where the ramp is higher', () => {
    const table = new Float32Array(ROLLER_SLOTS * NX * ROLLER_STRIDE);
    for (let column = 5; column <= 30; column += 1) table[column * ROLLER_STRIDE + ROLLER_FIELD.scale] = column === 18 ? 0.1 : 1;
    rampRun(table, 0, NX, 5, 30, 0.2);
    expect(scaleAt(table, 0, 18)).toBeCloseTo(0.1, 6);
    expect(scaleAt(table, 0, 5)).toBeCloseTo(0.2, 6);
  });

  it('writes the look and the fray\'s ages only where it draws, and the old look elsewhere', () => {
    const builder = new DrawnBandBuilder(NX, 1);
    for (let column = 5; column <= 30; column += 1) builder.add(column, entry(-100, 5, 1), 0, look(-100, 2, 1.7));
    const { bandLook, age } = build(builder);
    expect(bandLook[(0 * NX + 10) * BAND_LOOK_STRIDE + BAND_LOOK_FIELD.height]).toBeCloseTo(1.7, 6);
    expect(age[10]).toBeCloseTo(3, 9);
    expect(bandLook[(0 * NX + 2) * BAND_LOOK_STRIDE + BAND_LOOK_FIELD.since]).toBe(BAND_LOOK_OLD);
    expect(bandLook[(0 * NX + 2) * BAND_LOOK_STRIDE + BAND_LOOK_FIELD.height]).toBe(0);
    expect(age[2]).toBeNaN();
  });
});

describe('the band drawn by crest: the memory of a crest\'s white (phase 0d, the notch)', () => {
  /** One column's crest at z −100 moving at 5 m/s toward the beach, drawn at `time` with its white landed `since` s ago. */
  function drawnAt(builder: DrawnBandBuilder, time: number, since: number, base = -100) {
    builder.clear();
    const e = entry(base, 5, 1);
    e[ROLLER_FIELD.flowZ] = 5;
    builder.add(10, e, 0, { base, since, age: since + 0.9, height: 2, direction: 1 });
    return build2(builder, time);
  }
  function build2(builder: DrawnBandBuilder, time: number) {
    const table = new Float32Array(ROLLER_SLOTS * NX * ROLLER_STRIDE);
    return { ...builder.build(table, undefined, undefined, undefined, none, time) };
  }
  const clock = { since: 0, age: 0, scale: 0, reach: 0 };

  it('gives a crest it drew white that white\'s clock, carried at the crest\'s speed', () => {
    const builder = new DrawnBandBuilder(NX, 1);
    expect(drawnAt(builder, 10, 3).remembered).toBe(1);
    // 0.1 s on, the crest has moved 0.5 m: a new id on it takes the clock, 3.1 s since it landed.
    expect(builder.clock(10, -99.5, 10.1, clock)).toBe(true);
    expect(clock.since).toBeCloseTo(3.1, 9);
    expect(clock.age).toBeCloseTo(4.0, 9);
    expect(clock.scale).toBe(1);
    expect(clock.reach).toBeCloseTo(5, 6);
    // Not in another column, nor on another crest (further than mergeReach from where the remembered one now stands).
    expect(builder.clock(11, -99.5, 10.1, clock)).toBe(false);
    expect(builder.clock(10, -99.5 + DRAWN_BAND.mergeReach + 0.1, 10.1, clock)).toBe(false);
  });

  it('keeps a crest not drawn for a build up to memoryHold, then forgets it', () => {
    const builder = new DrawnBandBuilder(NX, 1);
    drawnAt(builder, 10, 3);
    // A build with nothing drawn in the column keeps the memory while young.
    builder.clear();
    expect(build2(builder, 10.2).remembered).toBe(1);
    expect(builder.clock(10, -99, 10.2, clock)).toBe(true);
    expect(builder.clock(10, -100 + 5 * (DRAWN_BAND.memoryHold + 0.1), 10 + DRAWN_BAND.memoryHold + 0.1, clock)).toBe(false);
    builder.clear();
    expect(build2(builder, 10 + DRAWN_BAND.memoryHold + 0.1).remembered).toBe(0);
  });

  it('remembers nothing before its white lands, and the oldest white where two remembered crests could match', () => {
    const builder = new DrawnBandBuilder(NX, 1);
    expect(drawnAt(builder, 10, -0.2).remembered).toBe(0);
    builder.clear();
    const a = entry(-100, 5, 1);
    const b = entry(-98.6, 5, 1);
    builder.add(10, a, 0, { base: -100, since: 1, age: 2, height: 2, direction: 1 });
    builder.add(10, b, 0, { base: -98.6, since: 4, age: 5, height: 2, direction: 1 });
    build2(builder, 20);
    // Merged into one crest (1.4 m apart): its clock is the oldest piece's.
    expect(builder.clock(10, -100, 20, clock)).toBe(true);
    expect(clock.since).toBeCloseTo(4, 9);
  });

  it('draws a piece that took the clock at least as white and as far down the face as the crest was', () => {
    const young = entry(-100, 2, 0.2);
    applyClock(young, 0, -100, { since: 3, age: 4, scale: 0.9, reach: 7 });
    expect(young[ROLLER_FIELD.scale]).toBeCloseTo(0.9, 6);
    expect(young[ROLLER_FIELD.crest] + young[ROLLER_FIELD.length]).toBeCloseTo(-93, 5);
    // Whiter or longer already: kept. Cut to nothing: stays nothing.
    const long = entry(-100, 9, 1);
    applyClock(long, 0, -100, { since: 3, age: 4, scale: 0.9, reach: 7 });
    expect([long[ROLLER_FIELD.scale], long[ROLLER_FIELD.length]]).toEqual([1, 9]);
    const none = entry(-100, 2, 0);
    applyClock(none, 0, -100, { since: 3, age: 4, scale: 0.9, reach: 7 });
    expect(none[ROLLER_FIELD.scale]).toBe(0);
  });

  it('remembers each piece\'s reach below its own crest line, so a piece that took the clock gives back no more (G14)', () => {
    // A crest held still: its old id (white 5 m down from −100) and a younger id 0.9 m on, which takes the clock each build.
    // Measured below the old id's line, the younger's toe gave back 0.9 m more every build (262 m at Big, seed 1).
    const builder = new DrawnBandBuilder(NX, 1);
    for (let k = 0; k < 20; k += 1) {
      const time = 10 + k / 60;
      builder.clear();
      builder.add(10, entry(-100, 5, 1), 0, { base: -100, since: 3 + k / 60, age: 4, height: 2, direction: 1 });
      const young = entry(-99.1, 1, 1);
      if (builder.clock(10, -99.1, time, clock)) applyClock(young, 0, -99.1, clock);
      builder.add(10, young, 0, { base: -99.1, since: 0.2, age: 0.5, height: 2, direction: 1 });
      build2(builder, time);
    }
    expect(builder.clock(10, -99.1, 10 + 20 / 60, clock)).toBe(true);
    expect(clock.reach).toBeCloseTo(5, 6);
  });

  it('with ownReach (?bandReach=lens), follows the crest\'s own lens while it is drawn, and carries the reach on without it', () => {
    // The old id's lens shortens from 8 m to 2 m (a bore up the swash); a younger id 0.5 m on takes the clock each build.
    const run = (ownReach: boolean, oldGoes: boolean) => {
      const builder = new DrawnBandBuilder(NX, 1, undefined, ownReach);
      for (let k = 0; k < 30; k += 1) {
        const time = 10 + k / 60;
        builder.clear();
        const old = 8 - (6 * Math.min(k, 20)) / 20;
        if (!(oldGoes && k >= 10)) builder.add(10, entry(-100, old, 1), 0, { base: -100, since: 3 + k / 60, age: 4, height: 2, direction: 1 });
        const young = entry(-99.5, 1, 1);
        const took = builder.clock(10, -99.5, time, clock);
        if (took) applyClock(young, 0, -99.5, clock);
        builder.add(10, young, 0, { base: -99.5, since: 0.2, age: 0.5, height: 2, direction: 1, inherited: took });
        build2(builder, time);
      }
      expect(builder.clock(10, -99.5, 10 + 30 / 60, clock)).toBe(true);
      return clock.reach;
    };
    // Held (the fix alone): the 8 m reach stays while the lens is 2 m. Followed: 2 m.
    expect(run(false, false)).toBeCloseTo(8, 5);
    expect(run(true, false)).toBeCloseTo(2, 5);
    // Phase 0d's notch: the old lens gone (after 10 builds, at 5.3 m), only the younger id left: the reach its lens last
    // had is carried on (held, the longest it ever had).
    expect(run(true, true)).toBeCloseTo(5.3, 5);
    expect(run(false, true)).toBeCloseTo(8, 5);
  });

  it('with a foot (the straight map), lets a reach go down to what the crest\'s section measures now once only newer pieces are left', () => {
    // The strip on the beach (Big, seed 1, 54 s): the old id's lens gone at 9 m of reach, a younger id's section 3 m long.
    const run = (foot: number | undefined, seconds: number) => {
      const builder = new DrawnBandBuilder(NX, 1, undefined, true);
      builder.add(10, entry(-17, 9, 1), 0, { base: -17, since: 9, age: 10, height: 1, direction: 1 });
      build2(builder, 10);
      let drawn = Number.NaN;
      for (let k = 1; k <= Math.round(60 * seconds); k += 1) {
        const time = 10 + k / 60;
        builder.clear();
        const young = entry(-17, 3, 0.1);
        expect(builder.clock(10, -17, time, clock)).toBe(true);
        applyClock(young, 0, -17, clock);
        drawn = young[ROLLER_FIELD.length];
        builder.add(10, young, 0, { base: -17, since: clock.since, age: clock.age, height: 1, direction: 1, inherited: true, foot });
        build2(builder, time);
      }
      return drawn;
    };
    expect(run(undefined, 5)).toBeCloseTo(9, 5);
    // No jump at first, most of it gone after two thirds of a second, and never shorter than the section itself.
    expect(run(3, 1 / 60)).toBeCloseTo(9, 5);
    expect(run(3, 2 / 3)).toBeLessThan(4);
    expect(run(3, 5)).toBeCloseTo(3, 3);
    // A section that reaches further than the memory changes nothing.
    expect(run(12, 5)).toBeCloseTo(9, 5);
  });

  it('forgets everything when the time goes back (a sea restored)', () => {
    const builder = new DrawnBandBuilder(NX, 1);
    drawnAt(builder, 10, 3);
    expect(builder.clock(10, -100, 5, clock)).toBe(false);
    builder.clear();
    expect(build2(builder, 5).remembered).toBe(0);
  });
});

describe('the band drawn by crest: the water\'s edge (G14)', () => {
  it('cuts an entry at the water\'s edge, drops one whose crest is dry, and leaves entries on water as they were', () => {
    const table = new Float32Array(ROLLER_SLOTS * NX * ROLLER_STRIDE);
    const put = (slot: number, column: number, e: Float32Array) => table.set(e, (slot * NX + column) * ROLLER_STRIDE);
    put(0, 5, entry(-20, 12, 1, 7));
    put(1, 5, entry(-60, 8, 0.6, 7));
    put(0, 6, entry(-3, 4, 1, 7));
    put(0, 7, entry(-20, 12, 1, 7));
    const before = table.slice();
    // The water runs out at z −10 in columns 5 and 6, and nowhere in column 7.
    const edge = (column: number, crest: number, toe: number) => (column === 7 || toe <= -10 ? toe : Math.max(crest, -10));
    expect(clipToWater(table, NX, edge)).toBe(2);
    expect(fieldAt(table, 0, 5, ROLLER_FIELD.length)).toBeCloseTo(10, 6);
    expect(fieldAt(table, 0, 5, ROLLER_FIELD.crest)).toBe(-20);
    expect(scaleAt(table, 0, 5)).toBe(1);
    expect(scaleAt(table, 0, 6)).toBe(0);
    // Untouched: the entry on water seaward of the edge, the column with no edge, everything but the cut fields.
    for (const [slot, column] of [[1, 5], [0, 7]]) {
      const o = (slot * NX + column) * ROLLER_STRIDE;
      expect(Array.from(table.subarray(o, o + ROLLER_STRIDE))).toEqual(Array.from(before.subarray(o, o + ROLLER_STRIDE)));
    }
    expect(fieldAt(table, 0, 5, ROLLER_FIELD.thickness)).toBe(7);
  });
});

// The switch in a whole Canyon sea (the S3 roller test's Medium sea: Hs 1.4 m, Tp 11 s, on its own 240 m window).
describe('?foamBody=band in a Canyon sea', () => {
  const canyon: SurfZoneConfig = {
    spot: 'canyon', seed: 3, significantHeight: 1.4, peakPeriod: 11, directionDegrees: 0, spreading: REFRACTED_SPREADING, tide: 0,
    componentCount: 12, alongShore: CANYON.alongShore, dx: 1, fineSpacing: 1, coarseSpacing: 4, spinUpPeriods: 1,
  };

  it('leaves everything felt bit for bit as off, draws the band by crest, and off writes today\'s copy (P12)', () => {
    const off = new SurfZoneSimulation(canyon, 'warm');
    const on = new SurfZoneSimulation({ ...canyon, foamBody: 'band' }, 'warm');
    const { nx } = off.solver;
    const size = ROLLER_SLOTS * nx;
    const drawnOff = new Float32Array(size * ROLLER_STRIDE);
    const drawnOn = new Float32Array(size * ROLLER_STRIDE);
    const today = new Float32Array(size * ROLLER_STRIDE);
    const lookOff = new Float32Array(size * BAND_LOOK_STRIDE);
    const lookOn = new Float32Array(size * BAND_LOOK_STRIDE);
    const lookToday = new Float32Array(size * BAND_LOOK_STRIDE);
    const same = (a: ArrayLike<number>, b: ArrayLike<number>) => {
      let differ = 0;
      for (let i = 0; i < a.length; i += 1) if (!Object.is(a[i], b[i])) differ += 1;
      return differ;
    };
    let drawn = 0;
    let lit = 0;
    let dryUnder = 0;
    for (let frame = 1; frame <= 2 * 11 * 30; frame += 1) {
      off.step(1 / 30);
      on.step(1 / 30);
      if (frame % 10 !== 0) continue;
      expect(off.writeRoller(drawnOff, lookOff)).toBe(nx);
      expect(on.writeRoller(drawnOn, lookOn)).toBe(nx);
      // Felt: the roller's table, the water, the felt whitewater and breaking, the foam field.
      const feltOff = off as unknown as { whitewater: Float64Array };
      const feltOn = on as unknown as { whitewater: Float64Array };
      expect(same(off.roller!.table, on.roller!.table)).toBe(0);
      expect(same(off.solver.h, on.solver.h) + same(off.solver.qx, on.solver.qx) + same(off.solver.qz, on.solver.qz)).toBe(0);
      expect(same(feltOff.whitewater, feltOn.whitewater) + same(off.breaking.strength, on.breaking.strength)).toBe(0);
      expect(same(off.feltBreaking, on.feltBreaking) + same(off.foam.dense, on.foam.dense)).toBe(0);
      // Off: today's copy, as `writeRoller` wrote it before the switch (the felt table, the curl's cut, the fray).
      today.set(off.roller!.table);
      off.curl!.drawBand(today, off.spilling!, off.roller!, off.solver.time, lookToday);
      frayBand(today, ROLLER_SLOTS, nx, ROLLER_STRIDE, ROLLER_FIELD.scale, off.solver.time,
        { direction: off.spilling!.options.direction, age: off.curl!.bandAge, young: off.curl!.span,
          ...(off.spilling!.options.groups?.length ? { directions: off.curl!.bandDirection } : {}) });
      expect(same(drawnOff, today) + same(lookOff, lookToday)).toBe(0);
      for (let o = 0; o < drawnOff.length; o += ROLLER_STRIDE) {
        if (drawnOff[o + ROLLER_FIELD.scale] > 0) drawn += 1;
        if (drawnOn[o + ROLLER_FIELD.scale] > 0) lit += 1;
      }
      // G14: every entry the band draws ends on water (no cell under `dryDepth` between its crest and its toe).
      const { h, zCenters, nz } = on.solver;
      for (let lens = 0; lens < size; lens += 1) {
        const o = lens * ROLLER_STRIDE;
        if (!(drawnOn[o + ROLLER_FIELD.scale] > 0)) continue;
        const column = lens % nx;
        const crest = drawnOn[o + ROLLER_FIELD.crest];
        const toe = crest + drawnOn[o + ROLLER_FIELD.length];
        for (let iz = 0; iz < nz; iz += 1) if (zCenters[iz] >= crest && zCenters[iz] <= toe && h[iz * nx + column] < DRAWN_BAND.dryDepth) dryUnder += 1;
      }
    }
    expect(on.roller!.counts.born).toBeGreaterThan(0);
    expect(drawn).toBeGreaterThan(0);
    expect(lit).toBeGreaterThan(0);
    expect(on.bandCounts!.dropped).toBe(0);
    expect(dryUnder).toBe(0);
  }, 900_000);

  it('travels in the sea\'s config from the address, and a room pins it absent', () => {
    const conditions = { swell: 'big', tide: 'mid', wind: 'calm', time: 'midday' } as const;
    const settings = physicalSettingsFor('canyon', conditions, { stage: 2, compute: 'cpu' });
    vi.stubGlobal('location', { search: '' });
    expect(surfZoneConfigFor(settings, 5, false)).not.toHaveProperty('foamBody');
    for (const search of ['', '?foamBody', '?foamBody=on', '?foamBody=shade', '?foambody=band']) expect(foamBodySwitch(search), search).toBe('off');
    expect(foamBodyConfig('?foamBody=band')).toEqual({ foamBody: 'band' });
    // G14's `?bandReach=lens`: off by default, and only with the band.
    for (const search of ['', '?bandReach', '?bandReach=on', '?bandreach=lens']) expect(bandReachSwitch(search), search).toBe('held');
    expect(bandReachConfig('?bandReach=lens')).toEqual({});
    expect(bandReachConfig('?foamBody=band')).toEqual({});
    expect(bandReachConfig('?foamBody=band&bandReach=lens')).toEqual({ bandReach: 'lens' });
    vi.stubGlobal('location', { search: '?foamBody=band' });
    expect(surfZoneConfigFor(settings, 5, false).foamBody).toBe('band');
    expect(surfZoneConfigFor(settings, 5, false, { foamBody: undefined }).foamBody).toBeUndefined();
    vi.unstubAllGlobals();
    expect(readFileSync('src/main.ts', 'utf8')).toContain('foamBody: undefined');
    expect(readFileSync('src/main.ts', 'utf8')).toContain('bandReach: undefined');
  });
});

describe('easeToe (the steep pocket\'s drawn foam, checkpoint 2)', () => {
  const nx = 12;
  /** One slot's entries: [column, crest, reach] with scale 1. */
  const table = (slot: number, entries: number[][]): Float32Array => {
    const out = new Float32Array(ROLLER_SLOTS * nx * ROLLER_STRIDE);
    for (const [column, crest, reach] of entries) {
      const o = (slot * nx + column) * ROLLER_STRIDE;
      out[o + ROLLER_FIELD.crest] = crest;
      out[o + ROLLER_FIELD.length] = reach;
      out[o + ROLLER_FIELD.scale] = 1;
      out[o + ROLLER_FIELD.thickness] = 0.3;
    }
    return out;
  };
  const reach = (t: Float32Array, slot: number, column: number) => t[(slot * nx + column) * ROLLER_STRIDE + ROLLER_FIELD.length];
  const toe = (t: Float32Array, slot: number, column: number) => t[(slot * nx + column) * ROLLER_STRIDE + ROLLER_FIELD.crest] + reach(t, slot, column);

  it('lets the lower edge step by no more than the step along a run, and ends a run in a slope, never lengthening a reach', () => {
    // A new piece (columns 2 to 4, long reaches) beside the old foam's young front (5 to 8), the crest line at an angle.
    const entries = [[2, -66.0, 3.5], [3, -66.3, 4.8], [4, -66.8, 5.9], [5, -66.5, 1.5], [6, -67.3, 2.7], [7, -67.7, 3.5], [8, -68.0, 4.2]];
    const before = table(1, entries), eased = table(1, entries);
    easeToe(eased, nx, 0, nx - 1, 0.9);
    for (let column = 2; column < 8; column += 1) expect(Math.abs(toe(eased, 1, column + 1) - toe(eased, 1, column)), `columns ${column} and ${column + 1}`).toBeLessThanOrEqual(0.9 + 1e-5);
    for (let column = 2; column <= 8; column += 1) expect(reach(eased, 1, column)).toBeLessThanOrEqual(reach(before, 1, column) + 1e-6);
    // The run's two ends: a reach of the step at most, from the crest line.
    expect(reach(eased, 1, 2)).toBeCloseTo(0.9, 5);
    expect(reach(eased, 1, 8)).toBeCloseTo(0.9, 5);
    // The young column the wall stood beside keeps its own reach, and nothing but reaches changed.
    expect(reach(eased, 1, 5)).toBeCloseTo(1.5, 5);
    for (let i = 0; i < eased.length; i += 1) if (i % ROLLER_STRIDE !== ROLLER_FIELD.length) expect(eased[i]).toBe(before[i]);
  });

  it('eases only its own stretch of columns, reading the column just outside as it stands', () => {
    const entries = [[3, -60, 5], [4, -60, 5], [5, -60, 5], [6, -60, 5], [7, -60, 0.5]];
    const eased = table(0, entries);
    easeToe(eased, nx, 5, 6, 0.9);
    // Columns 3 and 4 lie outside: untouched. Column 5 has a long neighbour outside, so only column 6's short one holds it.
    expect([3, 4].map((column) => reach(eased, 0, column))).toEqual([5, 5]);
    expect(reach(eased, 0, 6)).toBeCloseTo(1.4, 5);
    expect(reach(eased, 0, 5)).toBeCloseTo(2.3, 5);
    expect(reach(eased, 0, 7)).toBeCloseTo(0.5, 5);
    // A table with no foam in the stretch is left as it is.
    const empty = table(0, [[1, -60, 4]]), copy = Float32Array.from(empty);
    easeToe(empty, nx, 5, 9, 0.9);
    expect(Array.from(empty)).toEqual(Array.from(copy));
  });
});
