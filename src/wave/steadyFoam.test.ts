import { describe, expect, it } from 'vitest';
import { ROLLER_FIELD, ROLLER_SLOTS, ROLLER_STRIDE } from './rollerTable';
import { ROLLER_DEFAULTS } from './SpillingRoller';
import { STEADY_FOAM, SteadyFoam } from './steadyFoam';

const NX = 60;
const STEP = 1 / 60;
const CELERITY = 5;
/** A run's end passes by at most this fast: the scale's most change in a step. */
const SHARE = ROLLER_DEFAULTS.shoulderSlope * STEADY_FOAM.peel * CELERITY * STEP;

interface Run { from: number; to: number; wave: number; crest?: number; length?: number; scale?: number; thickness?: number; pace?: number }

class Bench {
  readonly foam = new SteadyFoam(NX, 1, ROLLER_DEFAULTS);
  readonly table = new Float64Array(ROLLER_SLOTS * NX * ROLLER_STRIDE);
  readonly waves = new Int32Array(ROLLER_SLOTS * NX);
  step(...runs: Run[]): void {
    this.foam.clear();
    for (const r of runs) {
      for (let c = r.from; c <= r.to; c += 1) {
        this.foam.add(c, r.wave, r.crest ?? 0, r.length ?? 8, r.scale ?? 1, r.thickness ?? 0.3, 0, CELERITY, 2, 0.05, r.pace ?? 0);
      }
    }
    this.foam.write(STEP, CELERITY, this.table, this.waves);
  }
  /** The most scale × thickness any slot holds in a column, and that slot. */
  layer(column: number): { thickness: number; scale: number; slot: number } {
    let best = { thickness: 0, scale: 0, slot: -1 };
    for (let slot = 0; slot < ROLLER_SLOTS; slot += 1) {
      const o = (slot * NX + column) * ROLLER_STRIDE;
      const scale = this.table[o + ROLLER_FIELD.scale];
      const thickness = scale * this.table[o + ROLLER_FIELD.thickness];
      if (thickness > best.thickness) best = { thickness, scale, slot };
    }
    return best;
  }
  scales = (): number[] => Array.from({ length: NX }, (_, c) => this.layer(c).scale);
}

describe('SteadyFoam', () => {
  it('lays the wave numbers of one crest as one run, full where two of them meet', () => {
    const b = new Bench();
    b.step({ from: 5, to: 24, wave: 3 }, { from: 25, to: 50, wave: 4, crest: 0.4 });
    for (let c = 10; c <= 45; c += 1) expect(b.layer(c).scale).toBe(1);
    expect(new Set(Array.from({ length: 40 }, (_, i) => b.layer(8 + i).slot)).size).toBe(1);
    expect(b.layer(5).scale).toBeCloseTo(0.2, 12);
    expect(b.layer(50).scale).toBeCloseTo(0.2, 12);
  });

  it('keeps two crests apart, each in a slot of its own', () => {
    const b = new Bench();
    b.step({ from: 5, to: 40, wave: 3 }, { from: 20, to: 55, wave: 2, crest: 60, thickness: 0.1 });
    const seats = (c: number) => Array.from({ length: ROLLER_SLOTS }, (_, s) => b.table[(s * NX + c) * ROLLER_STRIDE + ROLLER_FIELD.scale]).filter((v) => v > 0).length;
    expect(seats(12)).toBe(1);
    expect(seats(30)).toBe(2);
    expect(b.foam.crowded).toBe(0);
  });

  it('keeps its layer when a fifth wave number turns up on one crest', () => {
    // Four seats a column: today a scrap three columns long, its scale nearly 0, takes a full run's seat for a step.
    const b = new Bench();
    const four = [3, 4, 5, 6].map((wave) => ({ from: 5, to: 50, wave, scale: wave === 3 ? 1 : 0.2 }));
    b.step(...four);
    b.step({ from: 24, to: 27, wave: 1, scale: 0.001 }, ...four);
    for (let c = 10; c <= 45; c += 1) expect(b.layer(c).scale).toBe(1);
    expect(b.foam.crowded).toBe(0);
  });

  it('closes a gap under 4 m, and takes up no run under 4 m', () => {
    const b = new Bench();
    b.step({ from: 5, to: 20, wave: 3 }, { from: 24, to: 40, wave: 3 }, { from: 50, to: 52, wave: 5 });
    for (const c of [21, 22, 23]) expect(b.layer(c).scale).toBe(1);
    for (const c of [50, 51, 52]) expect(b.layer(c).scale).toBe(0);
  });

  it('changes the scale by at most the pace a run\'s end passes by, whatever comes and goes between two steps', () => {
    const b = new Bench();
    const whole: Run = { from: 5, to: 50, wave: 3 };
    b.step(whole);
    let last = b.scales();
    const changes = (count: number, ...runs: Run[]) => {
      for (let n = 0; n < count; n += 1) {
        b.step(...runs);
        const now = b.scales();
        for (let c = 0; c < NX; c += 1) expect(Math.abs(now[c] - last[c])).toBeLessThanOrEqual(SHARE + 1e-12);
        last = now;
      }
    };
    // A hole opens, the crest's number changes hands, a piece is born at full size, and then all goes.
    changes(30, { ...whole, to: 20 }, { ...whole, from: 31 });
    expect(b.layer(25).scale).toBeLessThan(0.6);
    changes(120, { ...whole, wave: 9 });
    expect(b.layer(25).scale).toBe(1);
    changes(5, whole, { from: 10, to: 40, wave: 4, crest: 50 });
    changes(100);
    expect(Math.max(...b.scales())).toBe(0);
  });

  it('goes over to another length, thickness and speed at a bounded pace, and carries the layer with its crest', () => {
    const b = new Bench();
    b.step({ from: 5, to: 50, wave: 3 });
    b.step({ from: 5, to: 50, wave: 3, length: 4, thickness: 0.15, crest: 0.1 });
    const o = (b.layer(25).slot * NX + 25) * ROLLER_STRIDE;
    expect(b.table[o + ROLLER_FIELD.length]).toBeCloseTo(8 - CELERITY * STEP, 12);
    expect(b.table[o + ROLLER_FIELD.thickness]).toBeCloseTo(0.3 * (1 - SHARE), 12);
    expect(b.table[o + ROLLER_FIELD.crest]).toBeCloseTo(0.1, 12);
    // A layer nothing asks for any more goes on at its crest's speed while it fades.
    const c = new Bench();
    c.step({ from: 5, to: 50, wave: 3, pace: 6 });
    c.step();
    const at = (c.layer(25).slot * NX + 25) * ROLLER_STRIDE;
    expect(c.table[at + ROLLER_FIELD.crest]).toBeCloseTo(6 * STEP, 12);
  });

  it('takes the first step, and the first after a reset, as it is', () => {
    const b = new Bench();
    b.step({ from: 5, to: 50, wave: 3 });
    expect(b.layer(25).scale).toBe(1);
    b.foam.reset();
    b.step({ from: 5, to: 50, wave: 4, crest: 30 });
    expect(b.layer(25).scale).toBe(1);
  });
});
