import { describe, expect, it } from 'vitest';
import { poolStraightAt, poolStraightDepth } from '../pool';
import { PoolWave } from '../pool/PoolWave';
import { FOAM_SECTION_FIELD as F, FOAM_SECTION_STRIDE, FOAM_STAGE } from './foamSections';
import { FOAM_HEAD, HEAD_PIECE_STRIDE, layHeadPieces, SectionRows, writtenHeadHeight } from './headPieces';
import { ColumnSections } from './columnSections';
import type { FoamColumns } from './foamColumns';
import { TUBE_POWER, TubePower } from './tubePower';

const DT = 1 / 60;
const focus = poolStraightAt(40);

function pool(height: number) {
  const wave = new PoolWave(focus, height);
  const power = new TubePower(wave, poolStraightDepth);
  const sections = new ColumnSections(power);
  const column = (along: number) => Math.round((focus.x + along - sections.grid.xCenters[0]) / sections.grid.dx);
  return { wave, power, sections, column };
}
function run(sections: ColumnSections, from: number, seconds: number, each: (time: number) => void) {
  for (let n = 0; n <= seconds / DT; n += 1) {
    const time = from + n * DT;
    sections.update(time, DT);
    each(time);
  }
}

/** The advisor's table: how high the white stands so many seconds after the touchdown, m (docs/research/foam-engine/TUBE.md). */
const AT = [0.1, 0.3, 0.5, 0.8, 1, 1.2, 1.6, 2, 2.5, 3, 3.5, 4, 5, 6, 7, 8];
const TABLE = {
  big: { height: 1.8, along: -70, white: [0.58, 1.45, 1.93, 2.02, 1.9, 1.79, 1.69, 1.48, 1.17, 0.87, 0.68, 0.59, 0.4, 0.28, 0.19, 0.14] },
  small: { height: 1.5, along: -70, white: [0.53, 1.28, 1.65, 1.69, 1.67, 1.5, 1.43, 1.27, 1.02, 0.76, 0.58, 0.51, 0.35, 0.24, 0.17, 0.12] },
  // (At 1.2 s the advisor has 0.85: the ripples of the ridge raised at the landing, read as the wave's loss, were in it.)
  weak: { height: 1.8, along: -30, white: [0.38, 0.86, 0.96, 0.96, 0.88, 0.74, 0.84, 0.77, 0.63, 0.48, 0.36, 0.3, 0.21, 0.14] },
};

describe('the tube\'s sections', () => {
  it.each(['big', 'small', 'weak'] as const)('stand as high as the advisor worked out: %s', (name) => {
    const { height, along, white } = TABLE[name];
    const { sections, column } = pool(height);
    sections.covers = false;
    const c = column(along);
    const seen: number[] = [];
    run(sections, 24 - along / 5.5, 14, (time) => {
      const since = time - sections.landedAt[c];
      if (sections.stage[c] === FOAM_STAGE.none || seen.length >= white.length || since < AT[seen.length]) return;
      seen.push(sections.white(c, AT[seen.length]));
    });
    const off = seen.map((tall, n) => `${AT[n]} s ${tall.toFixed(2)} for ${white[n]}`).filter((_, n) => Math.abs(seen[n] - white[n]) > Math.max(0.03, 0.1 * white[n]));
    expect(seen.length).toBe(white.length);
    expect(off).toEqual([]);
  });

  it('let a thin lip\'s white grow by the little it brings, with no jump when the roller takes over', () => {
    const { power, sections, column } = pool(1.8);
    const c = column(-30);
    let last = 0;
    let jump = 0;
    let early = 0;
    run(sections, 24 + 30 / 5.5, 5, (time) => {
      if (sections.stage[c] === FOAM_STAGE.none) return;
      const since = time - sections.landedAt[c];
      const white = sections.white(c, since);
      expect(white).toBeLessThanOrEqual(Math.max(power.splash(c, since), sections.roller(c)) + 1e-9);
      jump = Math.max(jump, white - last);
      last = white;
      if (since > 0.3 && !early) early = white / power.splash(c, since);
    });
    expect(early).toBeGreaterThan(0.3);
    expect(early).toBeLessThan(0.7);
    // Three times as fast as it lands would be 0.3 m a step.
    expect(jump).toBeLessThan(0.15);
  });

  it.each([1.8, 1.5])('count each joule once, and never give a %s m wave\'s foam more than the wave has lost', (height) => {
    const { power, sections } = pool(height);
    let input = 0;
    let most = 0;
    let least = 0;
    run(sections, 15, 30, () => {
      for (let c = 0; c < sections.grid.nx; c += 1) {
        input += (power.lip[c] + power.pulse[c]) * DT * sections.grid.dx;
        if (sections.stage[c] === FOAM_STAGE.none) continue;
        least = Math.min(least, sections.fast[c], sections.slow[c], sections.over[c], sections.spent[c] - sections.over[c]);
        most = Math.max(most, (sections.fast[c] + sections.slow[c] + sections.spent[c]) / Math.max(1, power.landed[c] + power.given[c]));
      }
    });
    expect(input).toBeGreaterThan(0);
    expect(sections.taken / input).toBeCloseTo(1, 9);
    expect((sections.stored() + sections.settled) / input).toBeCloseTo(1, 9);
    expect(least).toBeGreaterThan(-1e-6);
    expect(most).toBeLessThan(1.01);
  });

  it('start in the step of the touchdown, on the line the lip lands on, and go through their stages in order', () => {
    const { wave, sections } = pool(1.8);
    const before = new Uint8Array(sections.grid.nx);
    let landings = 0;
    run(sections, 12, 40, (time) => {
      for (let c = 0; c < sections.grid.nx; c += 1) {
        const stage = sections.stage[c];
        if (stage === before[c]) continue;
        const x = sections.grid.xCenters[c];
        if (stage === FOAM_STAGE.impact && time > 13) {
          landings += 1;
          // (Where the crest is let down as the lip falls, the fall itself grows shorter: a landing can be a step and a bit old.)
          expect(time - sections.landedAt[c]).toBeLessThan(1.5 * DT);
          if (Math.abs(x - focus.x + 70) < 20) expect(sections.z[c] - wave.sectionAt(x, time).crest).toBeGreaterThan(2.5);
        } else if (stage !== FOAM_STAGE.none && time > 13) expect(stage).toBe(before[c] + 1);
        before[c] = stage;
      }
    });
    expect(landings).toBeGreaterThan(2 * sections.grid.nx);
  });

  it('are written so that a head\'s top is the white\'s, over the water it is drawn on', () => {
    const { power, sections } = pool(1.8);
    const out = new Float32Array(sections.grid.nx * FOAM_SECTION_STRIDE);
    let high = 0;
    let off = 0;
    run(sections, 30, 6, (time) => {
      const count = sections.write(out, time);
      for (let n = 0; n < count; n += 1) {
        const o = n * FOAM_SECTION_STRIDE;
        if (out[o + F.stage] === FOAM_STAGE.lace) continue;
        const c = Math.round((out[o + F.x] - sections.grid.xCenters[0]) / sections.grid.dx);
        const under = power.under(c, sections.z[c] + 0.5 * Math.max(1, sections.foot[c]), time);
        const tall = writtenHeadHeight(out, o);
        off = Math.max(off, Math.abs(tall - Math.max(0, sections.white(c, time - sections.landedAt[c]) - under)));
        if (tall > 0) high = Math.max(high, tall + under);
      }
    });
    expect(off).toBeLessThan(0.001);
    expect(high).toBeGreaterThan(1.8);
    expect(high).toBeLessThan(1.15 * 1.8);
  });

  it('lay no piece of a head more than a metre past the lip\'s touchdown into the open tube', () => {
    const { sections } = pool(1.8);
    const out = new Float32Array(sections.grid.nx * FOAM_SECTION_STRIDE);
    const pieces = new Float32Array(420 * HEAD_PIECE_STRIDE);
    let most = 0;
    let past = 0;
    run(sections, 30, 8, (time) => {
      const rows = new SectionRows(out, sections.write(out, time), sections.grid.dx);
      let tip = Infinity;
      for (let c = 0; c < sections.grid.nx; c += 1) if (sections.stage[c] === FOAM_STAGE.impact) tip = Math.min(tip, sections.grid.xCenters[c]);
      const laid = layHeadPieces(rows, pieces);
      // (Not what the wave before left there.)
      for (let n = 0; n < laid; n += 1) {
        const ahead = tip - pieces[n * HEAD_PIECE_STRIDE + 20];
        if (tip < Infinity && ahead < 20 && pieces[n * HEAD_PIECE_STRIDE + 25] < 2) past = Math.max(past, ahead);
      }
      most = Math.max(most, laid);
    });
    expect(past).toBeLessThan(1.01);
    expect(most).toBeGreaterThan(20);
    expect(most).toBeLessThan(420);
    expect(FOAM_HEAD.width * TUBE_POWER.dx).toBe(1);
  });
});

describe('any other wave', () => {
  /** A straight roller with no falling lip, on whole metres: it breaks at 10 s over 40 m of crest and loses 20 kW a metre for 3 s. */
  function roller(): FoamColumns {
    const nx = 40;
    const all = (v: number) => new Float64Array(nx).fill(v);
    const breaks = new Uint8Array(nx);
    const crest = all(0);
    const pulse = all(0);
    return {
      grid: { nx, dx: 1, xCenters: Float64Array.from({ length: nx }, (_, c) => c + 0.5) },
      breaks, landedAt: all(10), lip: all(0), pulse, crest, height: all(1.2), broke: all(1.2), speed: all(4), back: all(0), foot: all(3), cover: all(1),
      under: () => 0,
      step: (time) => {
        const on = time >= 10 && time < 13;
        breaks.fill(on ? 1 : 0);
        pulse.fill(on ? 20_000 : 0);
        crest.fill(-100 + 4 * (time - 10));
      },
      reset: () => {},
    };
  }

  it('gets its heads by filling in the same columns, a falling lip or none', () => {
    const sections = new ColumnSections(roller());
    const rows = new Float32Array(sections.grid.nx * FOAM_SECTION_STRIDE);
    const pieces = new Float32Array(100 * HEAD_PIECE_STRIDE);
    let tall = 0;
    let laid = 0;
    let before = 0;
    run(sections, 9, 14, (time) => {
      const count = sections.write(rows, time);
      if (time < 10 - DT) before += count;
      if (Math.abs(time - 10.5) < DT / 2) {
        tall = writtenHeadHeight(rows, 20 * FOAM_SECTION_STRIDE);
        laid = layHeadPieces(new SectionRows(rows, count, sections.grid.dx), pieces);
      }
    });
    expect(before).toBe(0);
    // Half a second of 20 kW is some 8 kJ on 1.2 m of wave.
    expect(tall).toBeGreaterThan(0.6);
    expect(tall).toBeLessThanOrEqual(1.2);
    expect(laid).toBeGreaterThan(10);
    expect((sections.stored() + sections.settled) / (40 * 60_000)).toBeCloseTo(1, 2);
    // And in the end it is gone.
    expect(sections.write(rows, 23)).toBe(0);
  });
});
