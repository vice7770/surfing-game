import { describe, expect, it } from 'vitest';
import { CanyonPocket, POCKET_ANGLE, pocketAngle } from './CanyonPocket';
import { POCKET_HEAD, POCKET_LANES, POCKET_LANE_SPACING, POCKET_LANE_STRIDE, POCKET_SLOTS, POCKET_SLOT_FLOATS } from './pocketMap';
import type { ShallowWaterSolver } from './ShallowWaterSolver';
import type { SpillingFront } from './SpillingFront';

const DT = 1 / 60;
const ARM = -112;

/**
 * A sea for the pocket alone: one crest 1.7 m high running shoreward at 6 m/s, lying at an angle to the shore (0.3 m across
 * per metre along), its face 19.6° at its steepest; and foam pieces on the start peak's right arm (group 1, peeling −x).
 */
function sea(height = 1.7, width = 7.5) {
  const h = new Float64Array(1), bed = new Float64Array(1);
  const nx = 400;
  const state = { time: 0 };
  const crestAt = (x: number) => -100 + 6 * state.time + 0.3 * (ARM - x);
  const eta = (x: number, z: number) => { const u = (z - crestAt(x)) / width; return Math.abs(u) < 1 ? 0.5 * height * (1 + Math.cos(Math.PI * u)) : 0; };
  const solver = {
    get time() { return state.time; }, nx, h, bed, zCenters: Float64Array.of(-299.5), dz: Float64Array.of(1),
    cellIndex: (x: number) => Math.floor(x + 200),
    sampleCentered: (values: Float64Array, x: number, z: number) => (values === h ? 3 + eta(x, z) : -3),
  } as unknown as ShallowWaterSolver;
  const pieces: { id: number; group: number; direction: 1 | -1; frontX: number; speed: number; crest: Float64Array }[] = [];
  const add = (id: number, frontX: number, speed: number) => pieces.push({ id, group: 1, direction: -1, frontX, speed, crest: new Float64Array(nx) });
  const front = { waves: pieces } as unknown as SpillingFront;
  const pocket = new CanyonPocket({ 1: ARM, 4: 121 }, { 1: -179, 4: 178 }, [-200, 200]);
  let most = 0;
  const step = (seconds: number, each?: () => void) => {
    for (let n = Math.round(seconds / DT); n > 0; n -= 1) {
      state.time += DT;
      for (const piece of pieces) {
        piece.frontX -= piece.speed * DT;
        for (let c = 0; c < nx; c += 1) piece.crest[c] = crestAt(c - 199.5);
      }
      const before = Float32Array.from(pocket.lanes);
      pocket.update(solver, front, DT);
      // A lane keeps its slot and its place from step to step unless the run's first lane moved: compare by x.
      for (let slot = 0; slot < POCKET_SLOTS; slot += 1) {
        const head = slot * POCKET_SLOT_FLOATS;
        for (let i = 0; i < POCKET_LANES; i += 1) {
          const x = pocket.lanes[head] + POCKET_LANE_SPACING * i;
          const j = (x - before[head]) / POCKET_LANE_SPACING;
          if (!(j >= 0 && j < POCKET_LANES) || !(before[head + 1] > 0)) continue;
          most = Math.max(most, Math.abs(pocket.lanes[head + POCKET_HEAD + i * POCKET_LANE_STRIDE + 1] - before[head + POCKET_HEAD + j * POCKET_LANE_STRIDE + 1]));
        }
      }
      each?.();
    }
  };
  /** The moved face's angle at its half-height point in the lane at x, degrees: the sea's own slope there through the map. */
  const angleAt = (x: number): number => {
    const reading = pocket.read(x, crestAt(x) + 3)!;
    const pivot = reading.pivotZ;
    const own = (eta(x, pivot - 1e-4) - eta(x, pivot + 1e-4)) / 2e-4;
    return (Math.atan(own / (1 + pocket.map.shiftAt(x, pivot).sz)) * 180) / Math.PI;
  };
  return { pocket, pieces, add, step, angleAt, crestAt, kickMost: () => most };
}

describe('CanyonPocket', () => {
  it('asks for one smooth curve of angle: steepest just ahead of the foam, falling away on both sides', () => {
    let top = -Infinity, at = 0;
    for (let d = -12; d <= 18; d += 0.05) if (pocketAngle(d) > top) { top = pocketAngle(d); at = d; }
    expect(top).toBeCloseTo(41, 1);
    expect(at).toBeGreaterThan(0);
    expect(at).toBeLessThan(3);
    for (let d = at; d < 18; d += 0.05) expect(pocketAngle(d + 0.05)).toBeLessThanOrEqual(pocketAngle(d) + 1e-9);
    for (let d = at; d > -12; d -= 0.05) expect(pocketAngle(d - 0.05)).toBeLessThanOrEqual(pocketAngle(d) + 1e-9);
    for (const [d, angle] of POCKET_ANGLE) expect(pocketAngle(d)).toBeCloseTo(angle, 9);
    // The owner's curve of 2026-12-15: 40° at 2 m, 35° at 4 m, 28° at 6 m, 21° at 9 m.
    expect(pocketAngle(2)).toBeGreaterThanOrEqual(40);
    expect(pocketAngle(4)).toBeCloseTo(35, 9);
    expect(pocketAngle(6)).toBeCloseTo(28, 9);
    expect(pocketAngle(9)).toBeCloseTo(21, 9);
  });

  it('squeezes the face beside moving foam to the curve, with nothing at the take-off and no jump in a lane\'s squeeze', () => {
    const { pocket, add, pieces, step, angleAt, kickMost } = sea();
    add(1000001, ARM - 20, 3.8);
    step(5);
    const front = pieces[0].frontX;
    for (const ahead of [0, 2, 4, 6, 9]) {
      const x = Math.round((front - ahead) / 2) * 2;
      expect(Math.abs(angleAt(x) - pocketAngle(front - x)), `${ahead} m ahead`).toBeLessThan(1.5);
    }
    // 14 m ahead the curve is under the sea's own 19.6°: nothing is moved.
    expect(pocket.read(Math.round((front - 14) / 2) * 2, -70)!.squeeze).toBe(0);
    // Nothing within 11 m of the arm's peak, whatever the curve asks.
    for (let x = ARM - 10; x <= ARM; x += 2) expect(pocket.read(x, -70)?.squeeze ?? 0).toBe(0);
    // The order's 2 % of full strength (0.62) a step.
    expect(kickMost()).toBeLessThanOrEqual(0.02 * 0.62);
    expect(kickMost()).toBeLessThanOrEqual(0.35 / 60 + 1e-6);
    expect(kickMost()).toBeGreaterThan(0);
  });

  it('lets a lane enter and leave a run with no squeeze, also on a gentle shoulder where the curve\'s end still asks for some', () => {
    // A face 1.2 m high and 9.7° at its steepest: under the curve's last knots (12° at 15 m ahead, 10° beyond).
    const { pocket, add, pieces, step } = sea(1.2, 11);
    add(1000001, ARM - 20, 3.8);
    let checked = 0;
    step(6, () => {
      const front = pieces[0].frontX;
      for (let x = Math.ceil((front - 21) / 2) * 2; x <= front + 17; x += 2) {
        const ahead = front - x;
        const squeeze = pocket.read(x, -70)?.squeeze ?? 0;
        if (ahead >= 15 || ahead <= -11) { expect(squeeze, `${ahead} m ahead`).toBe(0); checked += 1; }
      }
    });
    expect(checked).toBeGreaterThan(1000);
    // Beside the foam it still squeezes this gentle face, as far as the map lets it.
    expect(pocket.read(Math.round((pieces[0].frontX - 2) / 2) * 2, -70)!.squeeze).toBeGreaterThan(0.6);
  });

  it('follows the leading foam: a piece born ahead takes the pocket within a second, and foam trailing far behind starts none', () => {
    const { pocket, add, pieces, step } = sea();
    add(1000001, ARM - 20, 3.8);
    step(3);
    add(1000002, pieces[0].frontX - 5.5, 3.8);
    add(1000003, ARM - 14, 1);
    let late = 0;
    step(3, () => {
      const lead = pieces[1].frontX;
      const reading = pocket.read(lead, -80)!;
      if (reading.frontX - lead > 1) late += DT;
    });
    expect(late).toBeLessThan(1);
    expect(late).toBeGreaterThan(0.2);
    // One run: every lane answers from the leader's front, and the foam trailing 30 m behind has no squeeze beside it.
    expect(pocket.read(pieces[1].frontX - 2, -80)!.leadX).toBeCloseTo(pieces[1].frontX, 6);
    expect(pocket.read(Math.round(pieces[2].frontX / 2) * 2 - 2, -80)?.squeeze ?? 0).toBe(0);
  });

  it('keeps one run on a crest that lies at an angle, and two sections far apart never squeeze the same water', () => {
    const { pocket, add, pieces, step } = sea();
    add(1000001, ARM - 20, 3.8);
    step(3);
    // More foam on the same crest: one piece 5 m behind the leader, one 24 m behind (its crest 7 m further out to sea),
    // and a section breaking 22 m ahead.
    add(1000002, pieces[0].frontX + 5, 3.8);
    add(1000003, pieces[0].frontX + 24, 2);
    add(1000004, pieces[0].frontX - 22, 3.8);
    let most = 0;
    step(4, () => {
      for (let x = pieces[3].frontX - 16; x <= pieces[0].frontX + 30; x += 1) {
        for (let z = -110; z <= -50; z += 2) most = Math.max(most, -pocket.map.shiftAt(x, z).sz);
      }
    });
    // Never more squeeze anywhere than one lane may carry: the runs' shifts do not add up.
    expect(most).toBeLessThanOrEqual(0.72 + 1e-6);
    expect(most).toBeGreaterThan(0.4);
    // The two pieces behind the leader answer from its run; the far section has its own.
    const lead = pocket.read(pieces[0].frontX, -70)!;
    expect(pocket.read(pieces[1].frontX, -70)!.wave).toBe(lead.wave);
    expect(pocket.read(pieces[2].frontX, -70)?.wave ?? lead.wave).toBe(lead.wave);
    expect(pocket.read(pieces[3].frontX - 2, -70)!.wave).not.toBe(lead.wave);
  });

  it('lets go once the foam stops: no pocket beside a front that stands still', () => {
    const { pocket, add, pieces, step } = sea();
    add(1000001, ARM - 20, 3.8);
    step(4);
    const x = Math.round((pieces[0].frontX - 2) / 2) * 2;
    expect(pocket.read(x, -70)!.squeeze).toBeGreaterThan(0.4);
    pieces[0].speed = 0;
    step(0.5);
    expect(pocket.read(x, -70)!.squeeze).toBeGreaterThan(0.4);
    step(3.5);
    expect(pocket.live).toBe(false);
  });
});
