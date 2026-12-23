import { describe, expect, it } from 'vitest';
import { BIT_STRIP_STRIDE, bitPower, bitShare, layBitStrips, slotShows, slabPlace, type BitSlab } from './foamBitStrips';
import { FOAM_SECTION_FIELD as F, FOAM_SECTION_STRIDE, FOAM_SECTIONS, FOAM_STAGE } from '../../wave/foamEngine/foamSections';
import { HEAD_PIECE_STRIDE, SectionRows, layHeadPieces } from '../../wave/foamEngine/headPieces';

const SLAB: BitSlab = { wide: 6, columns: 72, bins: 12, slots: 160, power: 21_000 };
const TAU = FOAM_SECTIONS.fast;
/** Rows as `FoamSections.write` puts them, one a metre from x0. */
function crest(columns: number, x0: number, make: (n: number) => Partial<Record<keyof typeof F, number>> = () => ({})): SectionRows {
  const rows = new Float32Array(columns * FOAM_SECTION_STRIDE);
  for (let n = 0; n < columns; n += 1) {
    const whole = { x: x0 + n, z: -80, stage: FOAM_STAGE.rolling, power: 3000, body: 6000, fast: 10_500 * TAU, since: 2, foot: 4.4, height: 1.3, variant: 7 + n, speed: 6, ...make(n) };
    for (const [key, value] of Object.entries(whole)) rows[n * FOAM_SECTION_STRIDE + F[key as keyof typeof F]] = value;
  }
  return new SectionRows(rows, columns, 1);
}
/** The strips of a crest: where each stands along the slab, about where along the beach, and how many of its slots show. */
function strips(rows: SectionRows, time = 40): { slab: number; x: number; shows: number; bin: number }[] {
  const pieces = new Float32Array(100 * HEAD_PIECE_STRIDE);
  const count = layHeadPieces(rows, pieces);
  const out = new Float32Array(600 * BIT_STRIP_STRIDE);
  const n = layBitStrips(rows, pieces, count, SLAB, time, out);
  return Array.from({ length: n }, (_, k) => {
    const o = k * BIT_STRIP_STRIDE;
    return { slab: out[o + 24], x: out[o + 20] + (out[o + 25] - 0.5) * out[o + 21], shows: out[o + 26], bin: out[o + 27] };
  });
}
const shown = (n: number, slots = 160) => Array.from({ length: slots }, (_, s) => slotShows(n, s)).reduce((a, b) => a + b, 0);

describe('how many of the baked particles show', () => {
  it('is none without power, twice as many for twice the power, and all of them at the baked roller\'s own', () => {
    expect(bitShare(0, 21_000)).toBe(0);
    expect(bitShare(8000, 21_000)).toBeCloseTo(2 * bitShare(4000, 21_000), 9);
    expect(bitShare(21_000, 21_000)).toBe(1);
    expect(bitShare(90_000, 21_000)).toBe(1);
    for (const n of [0, 1, 3, 10, 40, 80, 120]) expect(shown(n)).toBeCloseTo(n, 0);
    expect(shown(80)).toBeCloseTo(2 * shown(40), 6);
    expect(shown(160)).toBeGreaterThan(155);
  });

  it('comes from the power over the last half second, so a step without it leaves no gap', () => {
    // The stores as `FoamSections` steps them, with 12 kW that drop out in every fifth step.
    let fast = 0;
    let last = 0;
    let jump = 0;
    for (let n = 0; n < 240; n += 1) {
      const p = n % 5 === 4 ? 0 : 15_000;
      fast = p * TAU + (fast - p * TAU) * Math.exp(-1 / 60 / TAU);
      const now = 160 * bitShare(bitPower(fast, 10 + n / 60), 21_000);
      if (n > 0) jump = Math.max(jump, Math.abs(now - last));
      last = now;
    }
    expect(last / 160).toBeCloseTo(12_000 / 21_000, 1);
    expect(jump).toBeLessThan(5);
    // A landing lets go what its lip held in one step; what shows of it grows over a quarter of a second.
    expect(bitPower(21_000 * TAU, -0.01)).toBe(0);
    for (let since = -1 / 60; since < 0.5; since += 1 / 60) expect(160 * (bitPower(21_000 * TAU, since + 1 / 60) - bitPower(21_000 * TAU, since)) / 21_000).toBeLessThan(11);
    expect(bitPower(21_000 * TAU, 0.3)).toBeCloseTo(21_000, 6);
  });

  it('takes a slot in and out by its size, never at once', () => {
    for (let slot = 0; slot < 160; slot += 1) {
      let last = 0;
      for (let n = 0; n <= 176; n += 0.5) {
        const now = slotShows(n, slot);
        expect(now).toBeGreaterThanOrEqual(last);
        if (slot > 4) expect(now - last).toBeLessThan(0.2);
        last = now;
      }
    }
  });
});

describe('the strips of baked particles along a crest', () => {
  it('stand side by side, each once, at every moment', () => {
    for (const time of [0, 11.3, 40, 77.77]) {
      const laid = strips(crest(40, -150.5, (n) => ({ z: -80 + 2 * Math.sin(n / 7) })), time).sort((a, b) => a.slab - b.slab);
      expect(laid.length).toBeGreaterThan(75);
      laid.forEach((s, n) => {
        if (n) expect(s.slab - laid[n - 1].slab).toBeCloseTo(0.5, 5);
        if (n) expect(s.x).toBeGreaterThan(laid[n - 1].x);
        expect(s.bin).toBe((((Math.round(s.slab / 0.5) % 12) + 12) % 12));
      });
    }
  });

  it('stand where the head draws that place of the slab', () => {
    const time = 40;
    for (const s of strips(crest(40, -150.5), time)) expect(slabPlace(s.x, -80, time, SLAB)).toBeCloseTo(s.slab + 0.25, 2);
  });

  it('show by the power where they stand', () => {
    const laid = strips(crest(60, -150.5, (n) => ({ fast: (n < 30 ? 5250 : 10_500) * TAU })));
    const mean = (from: number, to: number) => { const some = laid.filter((s) => s.x > from && s.x < to); return some.reduce((a, s) => a + s.shows, 0) / some.length; };
    expect(mean(-145, -125)).toBeCloseTo(40, 3);
    expect(mean(-115, -95)).toBeCloseTo(80, 3);
    // Between the two it runs over, and at the crest's end to nothing.
    const near = laid.sort((a, b) => a.x - b.x);
    near.forEach((s, n) => { if (n) expect(Math.abs(s.shows - near[n - 1].shows)).toBeLessThan(25); });
    expect(near[0].shows).toBeLessThan(15);
  });
});
