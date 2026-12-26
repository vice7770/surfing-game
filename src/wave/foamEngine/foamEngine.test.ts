import { describe, expect, it } from 'vitest';
import { BreakingPower } from './breakingPower';
import { FOAM_SECTIONS, FOAM_SECTION_FIELD, FOAM_SECTION_STRIDE, FOAM_STAGE, FoamSections, type LandingClock, type LipFront } from './foamSections';
import { STEEP_CLOCK, type FoamStart, type SteepStrip } from './foamStart';
import { impactTime } from '../SpillingCurl';
import { BREAK_LINE_FIELD, BREAK_LINE_STRIDE, BreakLine } from './breakLine';
import { boreDissipation } from '../FoamField';

const STEP = 1 / 60;
const DEPTH = 1.5;
const PACE = 5;

interface Crest { z: (t: number) => number; rise?: number; strength?: number | ((t: number, x: number) => number); on?: (t: number, x: number) => boolean;
  /** A trough this deep before its face, m, and how long only that breaks, s. */
  trough?: number; foot?: number }

/** A flat-bedded strip of sea with crests of a given shape running up it: only what the engine reads. */
class Strip {
  readonly nx: number;
  readonly nz: number;
  readonly dx: number;
  readonly xCenters: Float64Array;
  readonly zCenters: Float64Array;
  readonly restLevel = 0;
  readonly h: Float64Array;
  readonly bed: Float64Array;
  readonly strength: Float64Array;
  readonly cells: Int32Array;
  readonly power: BreakingPower;
  readonly sections: FoamSections;
  /** The game's waves, where a test has any. */
  front?: LipFront;
  count = 0;
  time = 10;

  constructor(readonly crests: Crest[], options: { width?: number; dx?: number; dz?: number; starts?: FoamStart; steep?: SteepStrip } = {}) {
    const { width = 20, dx = 1, dz = 1 } = options;
    this.dx = dx;
    this.nx = Math.round(width / dx);
    this.nz = Math.round(120 / dz);
    this.xCenters = Float64Array.from({ length: this.nx }, (_, i) => (i + 0.5) * dx);
    this.zCenters = Float64Array.from({ length: this.nz }, (_, i) => -100 + (i + 0.5) * dz);
    this.h = new Float64Array(this.nx * this.nz).fill(DEPTH);
    this.bed = new Float64Array(this.nx * this.nz).fill(-DEPTH);
    this.strength = new Float64Array(this.nx * this.nz);
    this.cells = new Int32Array(this.nx * this.nz);
    this.power = new BreakingPower(this);
    this.sections = new FoamSections(this, options.starts, options.steep);
    this.sections.logs = true;
    // The first step takes the sea as it stands: an empty one here.
    this.sections.update(this.time, STEP, this.power, PACE);
  }

  paint(): void {
    const { nx, nz, h, strength, cells, xCenters, zCenters, time } = this;
    this.count = 0;
    for (let iz = 0; iz < nz; iz += 1) {
      for (let ix = 0; ix < nx; ix += 1) {
        const i = iz * nx + ix;
        h[i] = DEPTH;
        strength[i] = 0;
        for (const crest of this.crests) {
          if (crest.on && !crest.on(time, xCenters[ix])) continue;
          // A crest at u = 0, breaking over the 3 m of its face.
          const u = zCenters[iz] - crest.z(time);
          if (u < -4 || u > 4) continue;
          h[i] = Math.max(h[i], DEPTH + (crest.rise ?? 1) * Math.exp(-((u / 2) ** 2)));
          h[i] -= (crest.trough ?? 0) * Math.exp(-((u - 2.5) ** 2));
          if (u < 1.5 && time - 10 < (crest.foot ?? 0)) continue;
          const b = typeof crest.strength === 'function' ? crest.strength(time, xCenters[ix]) : crest.strength ?? 0.5;
          if (u >= -0.5 && u <= 2.5) strength[i] = Math.max(strength[i], b * (1 - Math.abs(u - 1) / 3));
        }
        if (strength[i] > 0) cells[this.count++] = i;
      }
    }
  }

  step(clock?: LandingClock): void {
    this.time += STEP;
    this.paint();
    this.power.read(this.cells, this.count, this.strength);
    this.sections.update(this.time, STEP, this.power, PACE, clock, undefined, this.front);
  }

  run(seconds: number, each?: () => void): this {
    for (let n = 0; n < Math.round(seconds / STEP); n += 1) { this.step(); each?.(); }
    return this;
  }

  kinds(kind: string): number { return this.sections.events.filter((e) => e.kind === kind).length; }

  live(): number[] { return [...this.sections.stage.keys()].filter((k) => this.sections.stage[k] !== FOAM_STAGE.none); }

  balance(): number { return (this.sections.stored() + this.sections.settled) / this.sections.taken; }
}

const running = (from = -80): ((t: number) => number) => (t) => from + PACE * (t - 10);

describe('the power a metre of breaking crest loses (plan Q15)', () => {
  it('is a full bore from the water ahead up to the crest, times the root of its strength, once, whatever its rows', () => {
    const one = new Strip([{ z: running() }]).run(1);
    expect(one.power.count).toBe(one.nx);
    const j = 0;
    const { ahead, tall, strength, rise } = one.power;
    expect(one.power.power[j]).toBeCloseTo(1025 * Math.sqrt(strength[j]) * boreDissipation(ahead[j], ahead[j] + tall[j]), 6);
    // The lip keeps the old reading until it has a limit of its own (LAWS.md).
    expect(one.power.lip[j]).toBeCloseTo(1025 * strength[j] * boreDissipation(DEPTH, DEPTH + rise[j]), 6);
    // Averaged over the crest's run through the rows, half as wide rows read the same; adding the cells up doubles.
    const mean = (dz: number) => {
      const sea = new Strip([{ z: running() }], { width: 2, dz });
      let watts = 0;
      let cells = 0;
      let steps = 0;
      sea.run(2, () => {
        watts += sea.power.total() / 2;
        for (let n = 0; n < sea.count; n += 1) cells += (1025 * sea.strength[sea.cells[n]] * boreDissipation(DEPTH, sea.h[sea.cells[n]])) / sea.nx;
        steps += 1;
      });
      return { watts: watts / steps, cells: cells / steps };
    };
    const coarse = mean(1);
    const fine = mean(0.5);
    expect(fine.watts / coarse.watts).toBeGreaterThan(0.97);
    expect(fine.watts / coarse.watts).toBeLessThan(1.15);
    expect(fine.cells / coarse.cells).toBeGreaterThan(1.8);
  });

  it('keeps the watts of a crest when its width is split over twice the columns', () => {
    const wide = new Strip([{ z: running() }], { dx: 1 }).run(3);
    const split = new Strip([{ z: running() }], { dx: 0.5 }).run(3);
    expect(split.power.total()).toBeCloseTo(wide.power.total(), 6);
    expect(split.sections.taken).toBeCloseTo(wide.sections.taken, 6);
  });

  it('adds nothing where nothing is lost, and for four times the strength twice the energy, four times in the lip', () => {
    const none = new Strip([{ z: running(), strength: 0 }, { z: running(-40), rise: 0 }]).run(2);
    expect(none.sections.taken).toBe(0);
    expect(none.live()).toHaveLength(0);
    const once = new Strip([{ z: running(), strength: 0.2 }]).run(4);
    const twice = new Strip([{ z: running(), strength: 0.8 }]).run(4);
    expect(once.sections.taken).toBeGreaterThan(0);
    expect(twice.power.total() / once.power.total()).toBeCloseTo(2, 9);
    expect((twice.sections.taken + twice.sections.aloft) / (once.sections.taken + once.sections.aloft)).toBeCloseTo(2, 9);
    const k = once.live()[0];
    expect(twice.sections.rolled[k] / once.sections.rolled[k]).toBeCloseTo(2, 9);
    expect((twice.sections.fall[k] + twice.sections.fallen[k]) / (once.sections.fall[k] + once.sections.fallen[k])).toBeCloseTo(4, 9);
  });

  it('reads no cell past the list\'s count', () => {
    const sea = new Strip([{ z: running() }]).run(0.5);
    expect(sea.power.read(sea.cells, 0, sea.strength)).toBe(0);
    expect(sea.power.total()).toBe(0);
  });
});

describe('the life of a stretch of crest (plan Q12, Q16, Q20)', () => {
  it('forms, lands once, rolls while it is fed, collapses and leaves lace, and every joule is somewhere', () => {
    const sea = new Strip([{ z: running(), on: (t) => t < 14 }]).run(14);
    const stages = sea.sections.events.filter((e) => e.x === 0.5).map((e) => e.kind);
    expect(stages).toEqual(['formation', 'impact', 'rolling', 'collapse', 'lace']);
    const landed = sea.sections.events.find((e) => e.kind === 'impact')!;
    expect(landed.age).toBeGreaterThan(0.5);
    expect(landed.age).toBeLessThan(0.65);
    expect(sea.balance()).toBeCloseTo(1, 9);
  });

  it('gives nothing to the throw or the body before the lip has landed', () => {
    const sea = new Strip([{ z: running() }]).run(0.4);
    const k = sea.live()[0];
    expect(sea.sections.stage[k]).toBe(FOAM_STAGE.formation);
    expect(sea.sections.held[k]).toBeGreaterThan(0);
    expect(sea.sections.fast[k] + sea.sections.slow[k]).toBe(0);
  });

  it('lets the lip fall from the whole crest, also where the wave first breaks down in its trough', () => {
    const sea = new Strip([{ z: running(), trough: 1, foot: 0.1 }]);
    sea.step();
    expect(sea.power.rise[0]).toBeLessThan(0);
    expect(sea.power.tall[0]).toBeGreaterThan(0.8);
    sea.run(3);
    const landed = sea.sections.events.filter((e) => e.kind === 'impact');
    expect(landed.length).toBe(sea.nx);
    for (const { age } of landed) expect(Math.abs(age - impactTime(sea.sections.tall[sea.live()[0]]))).toBeLessThan(0.1);
  });

  it('lands with the curl, also where the curl reaches a crest only after it has formed or drops out for a step: once, and no foam before', () => {
    const sea = new Strip([{ z: running(), trough: 1, foot: 0.1 }]);
    const { nx } = sea;
    const reached = (column: number) => 10.1 + 0.02 * column;
    const clock = { age: new Float64Array(nx), wave: new Int32Array(nx), impact: new Float64Array(nx).fill(0.8), crest: new Float64Array(nx) };
    for (let n = 0; n < 180; n += 1) {
      const time = sea.time + STEP;
      for (let column = 0; column < nx; column += 1) {
        const here = time >= reached(column) && !(time > 10.7 && time < 10.74);
        clock.wave[column] = here ? 0 : -1;
        clock.age[column] = here ? time - reached(column) : Number.NaN;
        clock.crest[column] = running()(time);
      }
      sea.step(clock);
      for (const k of sea.live()) {
        if (sea.time < reached(Math.floor(k / FOAM_SECTIONS.perColumn)) + 0.8 - STEP) expect(sea.sections.rolled[k] + sea.sections.fallen[k]).toBe(0);
      }
    }
    const landings = sea.sections.events.filter((e) => e.kind === 'impact');
    expect(landings.length).toBe(nx);
    for (const { x, time } of landings) expect(Math.abs(time - reached(Math.floor(x)) - 0.8)).toBeLessThan(2 * STEP);
  });

  it('waits for its lip however long only the foot breaks, and lands once', () => {
    const sea = new Strip([{ z: running(), trough: 1, foot: 0.5 }]).run(3);
    expect(sea.kinds('impact')).toBe(sea.nx);
    expect(sea.kinds('collapse') + sea.kinds('fed')).toBe(0);
  });

  it('waits for a wave of its own where the last wave to break there has long run on, and settles as lace where none comes', () => {
    const sea = new Strip([{ z: running() }]);
    // Its own wave comes at 12.3 s.
    sea.front = { lipFrom: (_column, _z, time) => (time >= 12.3 ? 12.3 : Number.POSITIVE_INFINITY) };
    sea.run(5);
    const landed = sea.sections.events.filter((e) => e.kind === 'impact');
    expect(landed).toHaveLength(sea.nx);
    for (const e of landed) expect(Math.abs(e.time - 12.3 - impactTime(sea.sections.tall[sea.live()[0]]))).toBeLessThan(0.1);
    // None comes: no lip and no front, and what it took up lies there as lace once it stops.
    const faint = new Strip([{ z: running(), on: (t) => t < 13 }]);
    faint.front = { lipFrom: () => Number.POSITIVE_INFINITY };
    faint.run(3);
    expect(faint.kinds('impact')).toBe(0);
    faint.run(1);
    expect(faint.kinds('lace')).toBe(faint.nx);
    expect(faint.sections.fallen.some((joules) => joules > 0)).toBe(true);
    expect(faint.balance()).toBeCloseTo(1, 9);
    // Where the front says nothing the lip falls from the moment the crest breaks; and the very steep strip asks nobody.
    const again = new Strip([{ z: running() }]);
    again.front = { lipFrom: () => Number.NEGATIVE_INFINITY };
    expect(again.run(1).kinds('impact')).toBe(again.nx);
    const strip = new Strip([{ z: running() }], { starts: 'steep', steep: () => 1 });
    strip.front = { lipFrom: () => Number.POSITIVE_INFINITY };
    expect(strip.run(1).kinds('impact')).toBe(strip.nx);
  });

  it('waits for its own lip also where the crest broke feebly before and stopped: it starts anew, and no foam at once', () => {
    // Only the foot breaks for 0.2 s, then nothing; from 11 s on the same crest breaks whole.
    const sea = new Strip([{ z: running(), trough: 1, foot: 0.5, on: (t) => t < 10.2 || t > 11 }]).run(4);
    const landed = sea.sections.events.filter((e) => e.kind === 'impact');
    expect(landed).toHaveLength(sea.nx);
    for (const e of landed) expect(e.time).toBeGreaterThan(11.3);
    expect(sea.kinds('formation')).toBe(2 * sea.nx);
    expect(sea.kinds('fed') + sea.kinds('joined')).toBe(0);
  });

  it('rolls longer for the same energy fed in slowly than for a short hard landing', () => {
    const ride = (strength: number, seconds: number) => {
      const sea = new Strip([{ z: running(), strength, on: (t) => t < 10 + seconds }], { width: 1 });
      let rolling = 0;
      sea.run(12, () => { for (const k of sea.live()) if (sea.sections.stage[k] === FOAM_STAGE.rolling) rolling += STEP; });
      return { rolling, energy: sea.sections.taken };
    };
    const hard = ride(0.9, 1.5);
    // The root of the strength: a sixteenth of it, for four times as long, is the same energy.
    const slow = ride(0.9 / 16, 6);
    expect(slow.energy / hard.energy).toBeGreaterThan(0.93);
    expect(slow.energy / hard.energy).toBeLessThan(1.07);
    expect(slow.rolling).toBeGreaterThan(4 * hard.rolling);
  });

  it('is changed by neither being drawn again nor a new owner on the crest', () => {
    const clockOf = (restart: number) => {
      const sea = new Strip([{ z: running() }]);
      const n = sea.nx;
      const clock = { age: new Float64Array(n), wave: new Int32Array(n), impact: new Float64Array(n).fill(0.6), crest: new Float64Array(n) };
      const out = new Float32Array(n * FOAM_SECTIONS.perColumn * FOAM_SECTION_STRIDE);
      for (let s = 0; s < 240; s += 1) {
        const t = s * STEP;
        // A new wave's id takes the crest over and its curl's clock starts again.
        clock.age.fill(t < restart ? t : t - restart);
        clock.wave.fill(t < restart ? 1 : 2);
        clock.crest.fill(running()(sea.time + STEP));
        sea.step(clock);
        for (let draws = 0; draws < (restart > 100 ? 1 : 3); draws += 1) sea.sections.write(out, sea.time);
      }
      return sea;
    };
    const plain = clockOf(1000);
    const taken = clockOf(2);
    expect(plain.kinds('impact')).toBe(plain.nx);
    expect(taken.sections.events).toEqual(plain.sections.events);
    expect(taken.sections.taken).toBe(plain.sections.taken);
    expect([...taken.sections.slow]).toEqual([...plain.sections.slow]);
  });

  it('gives the same event log however often the page draws', () => {
    const play = (every: number) => {
      const sea = new Strip([{ z: running(), on: (t, x) => t > 10 + 0.1 * x && t < 15 }, { z: running(-95), on: (t) => t > 12 }]);
      const out = new Float32Array(sea.nx * FOAM_SECTIONS.perColumn * FOAM_SECTION_STRIDE);
      let n = 0;
      sea.run(8, () => { if (++n % every === 0) sea.sections.write(out, sea.time); });
      return sea.sections.events;
    };
    const smooth = play(1);
    expect(smooth.length).toBeGreaterThan(100);
    expect(play(4)).toEqual(smooth);
    expect(play(7)).toEqual(smooth);
  });

  it('carries on through a merge: one crest runs into another, and neither lands again', () => {
    // The faster crest behind catches the slower one ahead after 4 s.
    const ahead = (t: number) => -68 + 5 * (t - 10);
    const sea = new Strip([{ z: (t) => Math.min(ahead(t), -80 + 8 * (t - 10)) }, { z: ahead }]).run(7);
    expect(sea.kinds('formation')).toBe(2 * sea.nx);
    expect(sea.kinds('impact')).toBe(2 * sea.nx);
    expect(sea.kinds('merged')).toBe(sea.nx);
    const last = sea.sections.events.filter((e) => e.kind === 'merged').at(-1)!;
    expect(sea.sections.events.filter((e) => e.kind === 'impact' && e.tick >= last.tick)).toHaveLength(0);
    expect(sea.live()).toHaveLength(sea.nx);
    expect(sea.balance()).toBeCloseTo(1, 9);
  });

  it('carries on through a split along the crest: only the gap collapses, and closing it is no landing', () => {
    const gap = (t: number, x: number) => !(t > 12 && t < 13.5 && x > 8 && x < 12);
    const sea = new Strip([{ z: running(), on: gap }]).run(6);
    expect(sea.kinds('impact')).toBe(sea.nx);
    expect(sea.kinds('collapse')).toBe(4);
    expect(sea.kinds('fed')).toBe(4);
    expect(sea.kinds('formation')).toBe(sea.nx);
  });

  it('shows no second landing when a crest breaks on while its own lace still floats', () => {
    const sea = new Strip([{ z: running(), on: (t) => t < 12 || t > 19 }]).run(11);
    expect(sea.kinds('lace')).toBeGreaterThanOrEqual(sea.nx);
    expect(sea.kinds('joined')).toBe(sea.nx);
    expect(sea.kinds('impact')).toBe(sea.nx);
  });

  it('carries on through a split across shore: the second crest inherits the landing', () => {
    // One broad broken crest whose front runs away from its back.
    const back = (t: number) => -80 + 3 * (t - 10);
    const sea = new Strip([{ z: back }, { z: (t) => back(t) + 1 + Math.max(0, t - 12) * 4 }]).run(6);
    expect(sea.kinds('impact')).toBe(sea.nx);
    expect(sea.kinds('split')).toBe(sea.nx);
    expect(sea.balance()).toBeCloseTo(1, 9);
  });

  it('keeps every stretch on its own metre of beach when the window slides, and shows no landing at the edge it opens', () => {
    const still = new Strip([{ z: running() }]).run(6);
    const slid = new Strip([{ z: running() }]).run(3);
    for (let i = 0; i < slid.nx; i += 1) slid.xCenters[i] += 4;
    slid.run(3);
    expect(slid.kinds('impact')).toBe(slid.nx);
    expect(slid.kinds('found')).toBe(4);
    expect(slid.balance()).toBeCloseTo(1, 9);
    const at = (sea: Strip, x: number) => {
      const k = sea.live().find((n) => sea.xCenters[Math.floor(n / FOAM_SECTIONS.perColumn)] === x)!;
      return [sea.sections.id[k], sea.sections.slow[k], sea.sections.landedAt[k], sea.sections.crest[k]];
    };
    for (const x of [4.5, 10.5, 19.5]) expect(at(slid, x)).toEqual(at(still, x));
  });

  it('shows no landing for the crests already broken when it takes a sea up', () => {
    const sea = new Strip([{ z: running() }]).run(3);
    sea.sections.reset();
    sea.run(2);
    expect(sea.kinds('found')).toBe(sea.nx);
    expect(sea.kinds('impact')).toBe(0);
  });

  it('writes each stretch where it lies', () => {
    const sea = new Strip([{ z: running() }]).run(3);
    const out = new Float32Array(sea.nx * FOAM_SECTIONS.perColumn * FOAM_SECTION_STRIDE);
    expect(sea.sections.write(out, sea.time)).toBe(sea.nx);
    // Written for a water one step newer than the one they read: each piece has gone on at its own speed, and the rest is the same.
    const later = new Float32Array(out.length);
    sea.sections.write(later, sea.time, STEP);
    for (let o = 0; o < sea.nx * FOAM_SECTION_STRIDE; o += FOAM_SECTION_STRIDE) {
      const F = FOAM_SECTION_FIELD;
      expect(out[o + F.speed]).toBeGreaterThan(0);
      expect(later[o + F.z] - out[o + F.z]).toBeCloseTo(out[o + F.speed] * STEP, 4);
      later[o + F.z] = out[o + F.z];
    }
    expect(later).toEqual(out);
    const F = FOAM_SECTION_FIELD;
    expect(out[F.stage]).toBe(FOAM_STAGE.rolling);
    expect(Math.abs(out[F.z] - running()(sea.time))).toBeLessThan(1);
    expect(out[F.speed]).toBeCloseTo(PACE, 0);
    expect(out[F.normalZ]).toBeCloseTo(1, 6);
    expect(out[F.landed]).toBeGreaterThan(2);
  });
});

describe('when the foam starts (`foamStart`)', () => {
  const run = (starts?: FoamStart, steep?: SteepStrip) => {
    const sea = new Strip([{ z: running(), on: (t) => t < 16 }], { starts, steep });
    const line = new BreakLine(sea.nx * FOAM_SECTIONS.perColumn, sea.dx);
    const out = new Float32Array(line.capacity * FOAM_SECTION_STRIDE);
    const L = BREAK_LINE_FIELD;
    const rows: number[][] = [];
    const states: number[] = [];
    let input = 0;
    line.read(out, sea.sections.write(out, sea.time), sea.time);
    sea.run(9, () => {
      input += sea.power.total() * STEP;
      const n = sea.sections.write(out, sea.time);
      states.push(...out.subarray(0, n * FOAM_SECTION_STRIDE));
      line.read(out, n, sea.time);
      for (let k = 0; k < line.count; k += 1) rows.push([sea.time, ...line.rows.subarray(k * BREAK_LINE_STRIDE, (k + 1) * BREAK_LINE_STRIDE)]);
    });
    const falling = rows.filter((r) => r[1 + L.since] < 0);
    const landed = sea.sections.events.filter((e) => e.kind === 'impact');
    return { sea, rows, states, falling, landed, input, fed: (x: number) => falling.filter((r) => Math.abs(r[1 + L.x] - x) < 0.1).reduce((sum, r) => sum + r[1 + L.rolling] * STEP, 0) };
  };

  it('waits for the landing unless told otherwise, and on the steep strip only where there is one', () => {
    const today = run();
    expect(today.sea.sections.early).toBe(0);
    for (const same of [run('landing', () => 1), run('steep', () => 0), run('steep')]) {
      expect(same.states).toEqual(today.states);
      expect(same.rows).toEqual(today.rows);
      expect(same.sea.sections.events).toEqual(today.sea.sections.events);
    }
  });

  it('feeds the front from the first moment with what the wave loses beyond the lip\'s share, and counts every joule once', () => {
    const today = run('landing');
    const crest = run('crest');
    const { sections } = crest.sea;
    expect(crest.falling.length).toBe(today.falling.length);
    expect(crest.falling.every((r) => r[1 + BREAK_LINE_FIELD.rolling] > 0)).toBe(true);
    // The lip keeps its own reading: it lands when and with what it landed before.
    expect(crest.landed.map((e) => [e.time, e.id, e.energy])).toEqual(today.landed.map((e) => [e.time, e.id, e.energy]));
    for (const name of ['taken', 'missed', 'aloft'] as const) expect(sections[name]).toBe(today.sea.sections[name]);
    expect((sections.taken + sections.missed + sections.aloft) / crest.input).toBeCloseTo(1, 9);
    expect(crest.sea.balance()).toBeCloseTo(1, 9);
    expect(sections.aloft).toBeGreaterThan(0);
    expect(sections.early / sections.aloft).toBeCloseTo(1, 9);
    expect((sections.foamed - today.sea.sections.foamed) / sections.early).toBeCloseTo(1, 9);
  });

  it('lets the lip on the steep strip fall from the whole crest, also where the wave first breaks down in its trough', () => {
    const falls = (steep: SteepStrip) => {
      const sea = new Strip([{ z: running(), trough: 1, foot: 0.1 }], { starts: 'steep', steep }).run(3), landed = sea.sections.events.filter((e) => e.kind === 'impact');
      expect(landed.length).toBe(sea.nx);
      return { age: landed.map((e) => e.age), tall: sea.sections.tall[sea.live()[0]] };
    };
    const { age, tall } = falls(() => 1);
    expect(tall).toBeGreaterThan(0.8);
    for (const a of age) expect(Math.abs(a - STEEP_CLOCK * impactTime(tall))).toBeLessThan(0.1);
  });

  it('starts and lands sooner by the share of steep strip a place has, and nowhere beside it', () => {
    const today = run('landing');
    const steep = run('steep', (x) => (x < 7 ? 1 : x < 14 ? 0.5 : 0));
    const crest = run('crest', (x) => (x < 7 ? 1 : 0));
    const lands = (of: ReturnType<typeof run>, x: number) => of.landed.find((e) => Math.abs(e.x - x) < 0.1)!.age;
    expect(STEEP_CLOCK * impactTime(1)).toBeCloseTo(0.36, 9);
    expect(lands(steep, 3.5) / lands(today, 3.5)).toBeCloseTo(STEEP_CLOCK, 1);
    expect(lands(steep, 10.5) / lands(today, 10.5)).toBeCloseTo((1 + STEEP_CLOCK) / 2, 1);
    expect(lands(steep, 17.5)).toBe(lands(today, 17.5));
    expect(steep.fed(3.5)).toBeGreaterThan(0);
    expect(steep.fed(17.5)).toBe(0);
    // On every wave the foam starts at once; only the strip's lip falls faster.
    expect(lands(crest, 3.5)).toBe(lands(steep, 3.5));
    expect(lands(crest, 17.5)).toBe(lands(today, 17.5));
    expect(crest.fed(17.5)).toBeGreaterThan(0);
  });
});

describe('the door filled from the sections (`BreakLine`)', () => {
  const read = (every: number, seconds = 9) => {
    const sea = new Strip([{ z: running(), on: (t) => t < 16 }]);
    const line = new BreakLine(sea.nx * FOAM_SECTIONS.perColumn, sea.dx);
    const out = new Float32Array(line.capacity * FOAM_SECTION_STRIDE);
    const L = BREAK_LINE_FIELD;
    let joules = 0;
    let before = 0;
    let last = sea.time;
    let step = 0;
    const seen: number[][] = [];
    line.read(out, sea.sections.write(out, sea.time), sea.time);
    sea.run(seconds, () => {
      step += 1;
      if (step % every) return;
      line.read(out, sea.sections.write(out, sea.time), sea.time);
      for (let n = 0; n < line.count; n += 1) {
        const row = [...line.rows.subarray(n * BREAK_LINE_STRIDE, (n + 1) * BREAK_LINE_STRIDE)];
        if (n === 0) seen.push(row);
        joules += (row[L.rolling] + row[L.landing]) * row[L.width] * (sea.time - last);
        if (row[L.since] < 0) before = Math.max(before, row[L.rolling] + row[L.landing]);
      }
      last = sea.time;
    });
    return { sea, joules, before, seen };
  };

  it('hands on every joule of a break once, as rolling or as landing, however many states the page misses', () => {
    for (const every of [1, 4]) {
      const { sea, joules, before, seen } = read(every);
      expect(joules / sea.sections.foamed, `every ${every}`).toBeCloseTo(1, 2);
      expect(sea.sections.foamed / sea.sections.taken).toBeCloseTo(1, 2);
      // Nothing while the lip falls; its landing is hardest at the touch and over within a second.
      expect(before).toBe(0);
      const L = BREAK_LINE_FIELD;
      const falls = seen.filter((row) => row[L.landing] > 0);
      const hardest = Math.max(...falls.map((row) => row[L.landing]));
      expect(falls.findIndex((row) => row[L.landing] === hardest)).toBeLessThan(2);
      expect(falls.find((row) => row[L.since] > 1)![L.landing]).toBeLessThan(0.05 * hardest);
    }
  });

  it('gives each place the numbers any wave has', () => {
    const { sea, seen } = read(1, 4);
    const L = BREAK_LINE_FIELD;
    const row = seen[seen.length - 1];
    expect(Math.abs(row[L.z] - running()(sea.time))).toBeLessThan(1);
    expect([row[L.normalX], row[L.normalZ], row[L.width], row[L.thrown]].map((v) => v + 0)).toEqual([0, 1, 1, 0]);
    expect(row[L.pace]).toBeCloseTo(PACE, 0);
    expect(row[L.depth]).toBeCloseTo(DEPTH, 1);
    expect(row[L.height]).toBeGreaterThan(0.7);
    expect(row[L.down]).toBeCloseTo(Math.sqrt(2 * 9.81 * row[L.height]), 3);
    expect(row[L.ahead] / row[L.height]).toBeGreaterThan(0.4);
    expect(row[L.rolling]).toBeGreaterThan(100);
    const fall = seen.find((r) => r[L.landing] > 0)!;
    expect(fall[L.lip]).toBeCloseTo((2.5 * fall[L.landing]) / (1025 * (fall[L.down] ** 2 + fall[L.forward] ** 2)), 4);
    expect(seen[0][L.since]).toBeLessThan(0);
  });
});
