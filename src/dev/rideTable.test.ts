import { describe, expect, it } from 'vitest';
import { FaceRide } from './faceRide';
import { ALL, LIMITS, LOT, W, Z, answer, off, sense, type Table } from './rideTable';

const ride = (): FaceRide => new FaceRide({ shape: 'round', side: -1, top: 80, contact: 'square', start: 0.3, up: 180, high: 0.5, stance: 'R2', button: 'none', speed: 9, heading: 57, ahead: 6, along: 3.5, trials: {} } as never, {});
const table = (more: Partial<Table> = {}): Table => ({ from: 0, ticks: 6, hold: 3, parts: ['rest', 'swing'], n: Z, high: 2, S: new Float64Array(7 * W), K: new Float64Array(2 * 2 * Z), ...more });

describe('a stored ride\'s table', () => {
  it('finds nothing off where the surfer is on the ride, and tells how far off the place is', () => {
    const run = ride(), own = new Float64Array(W), now = new Float64Array(W), dx = new Float64Array(Z);
    for (let n = 0; n < 12; n += 1) run.step();
    sense(run, own, 0); off(own, own, 0, dx);
    for (const x of dx) expect(x).toBeCloseTo(0, 6);
    now.set(own); const along = ALL.findIndex(([name]) => name === 'along'); now[along + 1] += 0.2; off(now, own, 0, dx);
    expect(dx[along]).toBeCloseTo(0.2 / ALL[along][1], 9);
    expect(dx.filter((x) => Math.abs(x) > 1e-6)).toHaveLength(1);
  });

  it('sends the ride\'s own numbers when nothing is off, and takes the row of the tick', () => {
    const K = new Float64Array(2 * 2 * Z), dx = new Float64Array(Z), sent: Record<string, number> = {}; K[2 * Z] = 0.5; // second row, `rest`, by the first thing told
    answer(table({ K }), 4, dx, (p) => (p === 'rest' ? 0.05 : 30), (p, to) => { sent[p] = to; });
    expect(sent).toEqual({ rest: 0.05, swing: 30 });
    dx[0] = 0.4; answer(table({ K }), 2, dx, () => 0.05, (p, to) => { sent[p] = to; }); expect(sent.rest).toBe(0.05);
    answer(table({ K }), 3, dx, () => 0.05, (p, to) => { sent[p] = to; }); expect(sent.rest).toBeCloseTo(0.05 + 0.5 * 0.4 * LOT.rest, 5);
  });

  it('keeps inside the balance\'s own limits', () => {
    const K = new Float64Array(2 * 2 * Z), dx = new Float64Array(Z), sent: Record<string, number> = {}; K[0] = 100; K[Z] = -100; dx[0] = 1;
    answer(table({ K }), 0, dx, () => 0, (p, to) => { sent[p] = to; });
    expect(sent).toEqual({ rest: LIMITS.rest[1], swing: LIMITS.swing[0] });
  });
});
