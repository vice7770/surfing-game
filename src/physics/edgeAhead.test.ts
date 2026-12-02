import { Quaternion, Vector3 } from 'three';
import { afterEach, describe, expect, it } from 'vitest';
import { rollEdgeSwitch } from '../game/PhysicalMode';
import { AttachedRider, EDGE_AHEAD_READ, type AttachedRiderOptions } from './AttachedRider';
import { BoardBody } from './BoardBody';
import { PlaneWater } from './PlaneWater';
import { steadyTurn } from './predictiveBalance';
import { WOBBLE } from './wobbleKnobs';

const STEP = 1 / 60;
/** His address's rider options with the braced legs (`?rider=new&feltFrame=deck&riderBody=two&stanceReach=keep&deepen=on&plantFloor=6&legTwist=braced`). */
const HIS: AttachedRiderOptions = { rider: 'new', feltFrame: 'deck', riderBody: 'two', stanceReach: 'keep', deepen: 'on', plantFloor: '6', legTwist: 'braced' };

/** 3.8e's flat-water drive: 8.5 m/s, settled 0.3 s, the stance from 0.2 s, the stick from 1.0 s for `turnFor` s. */
function ride(options: Partial<AttachedRiderOptions>, stance: 'compress' | 'crouch' | 'none', side = 1, seconds = 3, turnFor = 1.0) {
  const board = new BoardBody();
  board.place(new Vector3(0, board.shape.centerOfMass.y, 0), new Quaternion(), new Vector3(0, 0, 8.5));
  const rider = new AttachedRider(board.shape, { phase: 'standing', ...HIS, ...options });
  board.attach(rider);
  const water = new PlaneWater();
  for (let i = 0; i < 18; i += 1) board.step(STEP, water);
  const frames: number[][] = [];
  const edge: { on: number; roll: number; moment: number; cut: number; sent: number }[] = [];
  for (let n = 0; n < Math.round(seconds / STEP) && rider.attached; n += 1) {
    const t = n * STEP;
    Object.assign(rider, { steer: t >= 1.0 && t < 1.0 + turnFor ? side : 0, ...(stance === 'none' ? {} : { [stance]: t >= 0.2 ? 1 : 0 }) });
    board.step(STEP, water);
    frames.push([...board.position.toArray(), ...board.orientation.toArray(), ...board.velocity.toArray(), ...board.angularVelocity.toArray(),
      ...rider.position.toArray(), ...rider.velocity.toArray(), rider.bank.angle, rider.bank.rate, rider.leg.rest, rider.twistBody.angle, rider.twistBody.rate,
      rider.attached ? 1 : 0]);
    edge.push({ ...rider.edgeProbe, sent: rider.metresProbe.sent });
  }
  return { frames, edge };
}

/** 3.8e's forced edge: the balance's prediction written after each step from tS 1.4 to 2.2 (board 22°, body 25°, rest 5°). */
function forced(edge: 'keep' | 'ahead', metres: 'moment' | 'height' = 'height') {
  const deg = Math.PI / 180;
  const board = new BoardBody();
  board.place(new Vector3(0, board.shape.centerOfMass.y, 0), new Quaternion(), new Vector3(0, 0, 10));
  const rider = new AttachedRider(board.shape, { phase: 'standing', ...HIS, leanMetres: metres, rollEdge: edge });
  board.attach(rider);
  const water = new PlaneWater();
  for (let i = 0; i < 18; i += 1) board.step(STEP, water);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const x = (rider as any).predictor.predicted as number[];
  const frames: number[][] = [];
  const probes: number[][] = [];
  for (let n = 0; n < 150 && rider.attached; n += 1) {
    const t = n * STEP;
    Object.assign(rider, { steer: t >= 1.0 && t < 2.0 ? 1 : 0, compress: t >= 0.2 ? 1 : 0 });
    board.step(STEP, water);
    if (t >= 1.4 && t < 2.2) { x[0] = -22 * deg; x[2] = -25 * deg; x[8] = 5 * deg; x[1] = 0; x[3] = 0; }
    frames.push([...board.position.toArray(), ...board.orientation.toArray(), rider.bank.angle]);
    probes.push([rider.edgeProbe.on, rider.edgeProbe.roll, rider.edgeProbe.moment, rider.edgeProbe.cut]);
  }
  return { frames, probes };
}

afterEach(() => {
  WOBBLE.edgeAhead = -1;
  WOBBLE.edgeReadout = 0;
});

describe('step 3.8g: the edge keyed on the balance\'s own loop run forward (`rollEdge=ahead`)', () => {
  it('reads `ahead` from the address, and nothing else new', () => {
    expect(rollEdgeSwitch('?rollEdge=ahead')).toEqual({ rollEdge: 'ahead' });
    expect(rollEdgeSwitch('?rollEdge=AHEAD')).toEqual({ rollEdge: 'ahead' });
    expect(rollEdgeSwitch('?rollEdge=keep')).toEqual({ rollEdge: 'keep' });
    expect(rollEdgeSwitch('?rollEdge=aheadx')).toEqual({});
  });

  it('keeps no design by default, and the read-out changes nothing it reads', () => {
    for (const metres of [undefined, 'moment', 'height'] as const) for (const stance of ['compress', 'crouch', 'none'] as const) {
      const off = ride({ leanMetres: metres }, stance);
      WOBBLE.edgeReadout = 1;
      const read = ride({ leanMetres: metres }, stance);
      WOBBLE.edgeReadout = 0;
      expect(off.frames.length).toBeGreaterThan(60);
      expect(read.frames).toEqual(off.frames);
    }
    const board = new BoardBody();
    const rider = new AttachedRider(board.shape, { phase: 'standing', ...HIS });
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    expect((rider as any).predictor.keepDesign).toBe(false);
  });

  it('at a horizon of 0 is `keep`, frame for frame and probe for probe (on flat water and with the edge forced)', () => {
    WOBBLE.edgeAhead = 0;
    for (const metres of ['moment', 'height'] as const) for (const stance of ['compress', 'crouch', 'none'] as const) for (const side of [1, -1]) {
      const keep = ride({ leanMetres: metres, rollEdge: 'keep' }, stance, side, 3, 2.0);
      const ahead = ride({ leanMetres: metres, rollEdge: 'ahead' }, stance, side, 3, 2.0);
      expect(ahead.frames).toEqual(keep.frames);
      expect(ahead.edge).toEqual(keep.edge);
    }
    const keep = forced('keep');
    const ahead = forced('ahead');
    expect(keep.probes.some((p) => p[3] > 0)).toBe(true);
    expect(ahead.frames).toEqual(keep.frames);
    expect(ahead.probes).toEqual(keep.probes);
  });

  it('runs the balance\'s own loop: one tick on is Φ x̂ + Γ (u + b̂) with the command sent, and its law is the tick\'s', () => {
    const board = new BoardBody();
    board.place(new Vector3(0, board.shape.centerOfMass.y, 0), new Quaternion(), new Vector3(0, 0, 8.5));
    WOBBLE.edgeReadout = 1;
    const rider = new AttachedRider(board.shape, { phase: 'standing', ...HIS });
    board.attach(rider);
    const water = new PlaneWater();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const pr = (rider as any).predictor;
    let checked = 0;
    for (let n = 0; n < 150 && rider.attached; n += 1) {
      const t = n * STEP;
      Object.assign(rider, { steer: t >= 1.0 && t < 2.0 ? 1 : 0, compress: t >= 0.2 ? 1 : 0 });
      const ticks = pr.ticks;
      board.step(STEP, water);
      if (pr.ticks !== ticks + 1 || t < 1.2) continue;
      const kept = pr.kept as { phi: number[][]; gamma: number[][]; k: number[][]; least: number; most: number; twist: number };
      const n0 = kept.phi.length;
      const xh = pr.predicted.slice(0, n0) as number[];
      const out: number[][] = [];
      expect(pr.ahead(pr.reference.x[2], pr.reference.x[6], [0, 1], out)).toBe(true);
      expect(out[0]).toEqual(xh);
      for (let r = 0; r < n0; r += 1) {
        let c = kept.gamma[r][0] * (pr.sent[0] + pr.bias[0]) + kept.gamma[r][1] * (pr.sent[1] + pr.bias[1]);
        for (let j = 0; j < n0; j += 1) c += kept.phi[r][j] * xh[j];
        expect(out[1][r]).toBeCloseTo(c, 12);
      }
      // The law at x̂ for the bank and twist this tick was asked (the reference's own x₂ and x₆: the lean asked moves within
      // the frame's substeps, so the rider's `leanAsked` after the step is not the tick's) is the tick's raw command.
      const bank = pr.reference.x[2] as number;
      const twist = pr.reference.x[6] as number;
      const tt = steadyTurn(kept.phi, kept.gamma, Math.tan(bank), twist);
      const f = Math.abs(bank) > 1e-6 ? bank / Math.tan(bank) : 1;
      const ref = Math.abs(bank) > 1e-6 ? { x: tt.x.map((v, j) => (j === 0 || j === 2 || j === 8 ? v * f : v)), u: [tt.u[0] * f, tt.u[1]] } : steadyTurn(kept.phi, kept.gamma, bank, twist);
      for (let j = 0; j < n0; j += 1) expect(ref.x[j]).toBeCloseTo(pr.reference.x[j], 10);
      for (let q = 0; q < 2; q += 1) {
        let c = ref.u[q] - pr.bias[q];
        for (let j = 0; j < n0; j += 1) c -= kept.k[q][j] * (xh[j] - ref.x[j]);
        expect(c).toBeCloseTo(pr.raw[q], 9);
      }
      checked += 1;
    }
    expect(checked).toBeGreaterThan(20);
    // The read-out logged every horizon while the stick was held.
    expect(rider.aheadProbe.roll.length).toBe(EDGE_AHEAD_READ.length);
  });

  it('at its horizon: tall untouched, the deep stances the plain arm until the first cut, the cut within the lean', () => {
    for (const metres of [undefined, 'moment', 'height'] as const) {
      const off = ride({ leanMetres: metres }, 'none', 1, 3, 2.0);
      const on = ride({ leanMetres: metres, rollEdge: 'ahead' }, 'none', 1, 3, 2.0);
      expect(on.frames).toEqual(off.frames);
      expect(on.edge.every((x) => x.on === 0 && x.cut === 0)).toBe(true);
      for (const stance of ['compress', 'crouch'] as const) for (const side of [1, -1]) {
        const plain = ride({ leanMetres: metres }, stance, side, 3, 2.0);
        const edge = ride({ leanMetres: metres, rollEdge: 'ahead' }, stance, side, 3, 2.0);
        const i = edge.edge.findIndex((e) => e.cut > 0);
        const cut = i < 0 ? edge.frames.length : i;
        expect(edge.frames.slice(0, cut)).toEqual(plain.frames.slice(0, cut));
        for (const x of edge.edge) {
          expect(x.cut).toBeGreaterThanOrEqual(0);
          if (metres) expect(x.cut).toBeLessThanOrEqual(Math.abs(x.sent) + 1e-12);
        }
      }
    }
  });
});
