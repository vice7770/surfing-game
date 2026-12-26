import { describe, expect, it } from 'vitest';
import { STEEP_FLOATS, STEEP_HEAD, STEEP_LANE_SPACING, STEEP_LANE_STRIDE, STEEP_SLOT_FLOATS } from '../wave/steepMap';
import { SurfZoneRunner } from '../wave/SurfZoneRunner';
import { LocalSurfZone } from '../game/SurfZoneHost';
import { between, keep, mixSteep, pairs } from './betweenSteps';

describe('pictures between two steps', () => {
  it('finds the same drops again when some have gone and some are new', () => {
    const a = [1, 2, 3, 4], b = [1.1, 3.1, 4.1, 9];
    expect([...pairs(4, 4, 1, (i, j) => Math.abs(a[i] - b[j]) < 0.3)]).toEqual([0, -1, 1, 2]);
  });

  it('blends a steep wall by its number and by the place of its lanes, in whatever seat it stands', () => {
    const a = new Float32Array(STEEP_FLOATS), b = new Float32Array(STEEP_FLOATS), out = new Float32Array(STEEP_FLOATS), S = STEEP_SLOT_FLOATS;
    const put = (list: Float32Array, o: number, x0: number, front: number, add: number) => { list.set([x0, 5, -3, 9, front, -1, 42, 0], o); for (let i = 0; i < 5; i += 1) list.fill(x0 + i * STEEP_LANE_SPACING + add, o + STEEP_HEAD + i * STEEP_LANE_STRIDE, o + STEEP_HEAD + (i + 1) * STEEP_LANE_STRIDE); };
    put(a, 0, 10, 20, 0); put(b, S, 10 - STEEP_LANE_SPACING, 19, 0.4);
    mixSteep(a, b, 0.25, out);
    expect(out[4]).toBeCloseTo(19.75, 5);
    // The lane at x = 12 is the second of `a` and the third of `b`.
    expect(out[STEEP_HEAD + STEEP_LANE_STRIDE]).toBeCloseTo(12.1, 5);
    // `b`'s last lane is one short: `a`'s last stays as it was.
    expect(out[STEEP_HEAD + 4 * STEEP_LANE_STRIDE]).toBeCloseTo(18, 5);
  });

  it('stands a quarter of the way between two steps of a sea, and leaves the sea alone', () => {
    const zone = new LocalSurfZone({ spot: 'beach', seed: 3, significantHeight: 1.4, peakPeriod: 9, directionDegrees: 10, spreading: 12, tide: 0, componentCount: 8, alongShore: 40, dx: 2, fineSpacing: 2, coarseSpacing: 4, spinUpPeriods: 1 }, { rider: true }), { snapshot } = zone;
    expect(zone.runner).toBeInstanceOf(SurfZoneRunner);
    const a = keep(snapshot); zone.advance(1, { paddle: true, popUp: false, steer: 0, retry: false }); const b = keep(snapshot);
    between(a, b, 0.25, snapshot);
    expect(snapshot.status.seaTime).toBeCloseTo(a.status.seaTime + 0.25 / 60, 9);
    for (let i = 0; i < snapshot.surface.length; i += 997) expect(snapshot.surface[i]).toBeCloseTo(a.surface[i] + 0.25 * (b.surface[i] - a.surface[i]), 5);
    for (let i = 0; i < 3; i += 1) expect(snapshot.board[i]).toBeCloseTo(a.board[i] + 0.25 * (b.board[i] - a.board[i]), 9);
    zone.refresh();
    expect(snapshot.surface).toEqual(b.surface); expect(snapshot.board).toEqual(b.board);
  });
});
