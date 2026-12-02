import { Quaternion, Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { rollEdgeSwitch } from '../game/PhysicalMode';
import { AttachedRider, type AttachedRiderOptions } from './AttachedRider';
import { BoardBody } from './BoardBody';
import { PlaneWater } from './PlaneWater';

const STEP = 1 / 60;
/** His address's rider options with the braced legs (`?rider=new&feltFrame=deck&riderBody=two&stanceReach=keep&deepen=on&plantFloor=6&legTwist=braced`). */
const HIS: AttachedRiderOptions = { rider: 'new', feltFrame: 'deck', riderBody: 'two', stanceReach: 'keep', deepen: 'on', plantFloor: '6', legTwist: 'braced' };

/** 3.8d's flat-water drive: 8.5 m/s, settled 0.3 s, the stance from 0.2 s, the stick from 1.0 s for `turnFor` s. */
function ride(options: Partial<AttachedRiderOptions>, stance: 'compress' | 'crouch' | 'none', side = 1, seconds = 3, turnFor = 1.0) {
  const board = new BoardBody();
  board.place(new Vector3(0, board.shape.centerOfMass.y, 0), new Quaternion(), new Vector3(0, 0, 8.5));
  const rider = new AttachedRider(board.shape, { phase: 'standing', ...HIS, ...options });
  board.attach(rider);
  const water = new PlaneWater();
  for (let i = 0; i < 18; i += 1) board.step(STEP, water);
  const frames: number[][] = [];
  const edge: { on: number; roll: number; moment: number; cut: number; sent: number }[] = [];
  const times: number[] = [];
  for (let n = 0; n < Math.round(seconds / STEP) && rider.attached; n += 1) {
    const t = n * STEP;
    Object.assign(rider, { steer: t >= 1.0 && t < 1.0 + turnFor ? side : 0, ...(stance === 'none' ? {} : { [stance]: t >= 0.2 ? 1 : 0 }) });
    board.step(STEP, water);
    frames.push([...board.position.toArray(), ...board.orientation.toArray(), ...board.velocity.toArray(), ...board.angularVelocity.toArray(),
      ...rider.position.toArray(), ...rider.velocity.toArray(), rider.bank.angle, rider.bank.rate, rider.leg.rest, rider.twistBody.angle, rider.twistBody.rate,
      rider.attached ? 1 : 0]);
    edge.push({ ...rider.edgeProbe, sent: rider.metresProbe.sent });
    times.push(t);
  }
  return { frames, edge, times, rider };
}

/** The first frame on which the edge has cut the lean (the frames before it must be the plain arm's), or the ride's end. */
const firstCut = (r: ReturnType<typeof ride>): number => {
  const i = r.edge.findIndex((e) => e.cut > 0);
  return i < 0 ? r.frames.length : i;
};

describe('step 3.8e: the board stopped before the edge while the stick is held (`rollEdge`)', () => {
  it('reads only its three values from the address', () => {
    expect(rollEdgeSwitch('?rollEdge=on')).toEqual({ rollEdge: 'on' });
    expect(rollEdgeSwitch('?rollEdge=LOW')).toEqual({ rollEdge: 'low' });
    expect(rollEdgeSwitch('?rollEdge=tall')).toEqual({ rollEdge: 'tall' });
    expect(rollEdgeSwitch('?rollEdge=keep')).toEqual({ rollEdge: 'keep' });
    expect(rollEdgeSwitch('?rollEdge=1')).toEqual({});
    expect(rollEdgeSwitch('')).toEqual({});
  });

  it('is absent by default: a ride without it is the ride with it undefined, frame for frame', () => {
    for (const stance of ['compress', 'crouch', 'none'] as const) {
      const a = ride({ leanMetres: 'moment' }, stance);
      const b = ride({ leanMetres: 'moment', rollEdge: undefined }, stance);
      expect(a.frames.length).toBeGreaterThan(60);
      expect(b.frames).toEqual(a.frames);
      expect(a.edge.every((e) => e.on === 0 && e.cut === 0)).toBe(true);
    }
  });

  it('leaves standing tall as it is, frame for frame, with `on` and `low`, alone and with `leanMetres`', () => {
    for (const metres of [undefined, 'moment', 'height'] as const) {
      const off = ride({ leanMetres: metres }, 'none', 1, 3, 2.0);
      for (const e of ['on', 'low'] as const) {
        const on = ride({ leanMetres: metres, rollEdge: e }, 'none', 1, 3, 2.0);
        expect(on.frames).toEqual(off.frames);
        expect(on.edge.every((x) => x.on === 0 && x.cut === 0)).toBe(true);
      }
    }
  });

  it('in the deep stances, is the plain arm until it first cuts, and the cut is never negative nor more than the lean', () => {
    for (const metres of [undefined, 'moment', 'height'] as const) for (const stance of ['compress', 'crouch'] as const) for (const side of [1, -1]) {
      const plain = ride({ leanMetres: metres }, stance, side, 3, 2.0);
      for (const e of ['on', 'low'] as const) {
        const edge = ride({ leanMetres: metres, rollEdge: e }, stance, side, 3, 2.0);
        const cut = firstCut(edge);
        expect(edge.frames.slice(0, cut)).toEqual(plain.frames.slice(0, cut));
        for (const x of edge.edge) {
          expect(x.cut).toBeGreaterThanOrEqual(0);
          // `sent` is `leanMetres`' own lean sent (the lean asked itself without it, which the probe reads as 0 then).
          if (metres) expect(x.cut).toBeLessThanOrEqual(Math.abs(x.sent) + 1e-12);
        }
        // Before the stick nothing is asked and the edge never acts.
        const before = edge.times.findIndex((t) => t >= 1.0);
        expect(edge.edge.slice(0, before).every((x) => x.on === 0 && x.cut === 0)).toBe(true);
      }
    }
  });

  it('cuts the lean toward the body\'s own at the lean\'s pace at the edge, and lets it back out after the release', () => {
    // On flat water the board rolls over by itself with little moment (the balance's own estimate stays under 60 N·m), so
    // the edge is reached here by writing the balance's prediction after each step, which `edgeLean` reads on the next
    // tick: the board at 22° toward the steer, the body at 25°, the ankle's rest 5° the other way (a moment of about
    // 800 N·m/rad × 8° = 112 N·m), from tS 1.4 while the stick is held (1.0-2.0).
    const deg = Math.PI / 180;
    const board = new BoardBody();
    board.place(new Vector3(0, board.shape.centerOfMass.y, 0), new Quaternion(), new Vector3(0, 0, 10));
    const rider = new AttachedRider(board.shape, { phase: 'standing', ...HIS, leanMetres: 'moment', rollEdge: 'on' });
    board.attach(rider);
    const water = new PlaneWater();
    for (let i = 0; i < 18; i += 1) board.step(STEP, water);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const x = (rider as any).predictor.predicted as number[];
    const cuts: number[] = [];
    const ons: number[] = [];
    for (let n = 0; n < 150 && rider.attached; n += 1) {
      const t = n * STEP;
      Object.assign(rider, { steer: t >= 1.0 && t < 2.0 ? 1 : 0, compress: t >= 0.2 ? 1 : 0 });
      board.step(STEP, water);
      if (t >= 1.4 && t < 2.2) { x[0] = -22 * deg; x[2] = -25 * deg; x[8] = 5 * deg; x[1] = 0; x[3] = 0; }
      cuts.push(rider.edgeProbe.cut);
      ons.push(rider.edgeProbe.on);
    }
    const first = ons.findIndex((o) => o === 1);
    expect(first).toBeGreaterThan(Math.round(1.4 / STEP));
    expect(first).toBeLessThan(Math.round(1.5 / STEP));
    // The cut grows at most the lean's pace (1.4 rad/s) per tick and stops at the lean less the body's 25°.
    for (let i = 1; i < cuts.length; i += 1) expect(Math.abs(cuts[i] - cuts[i - 1])).toBeLessThanOrEqual(1.4 * STEP + 1e-9);
    expect(Math.max(...cuts)).toBeGreaterThan(5 * deg);
    // Let go of the stick (tS 2.0): the edge is off and the cut eases back to 0.
    const release = Math.round(2.0 / STEP) + 1;
    expect(ons.slice(release).every((o) => o === 0)).toBe(true);
    if (cuts.length > release + 40) expect(cuts[cuts.length - 1]).toBe(0);
  });

  it('`tall` includes standing tall', () => {
    const off = ride({ leanMetres: 'moment' }, 'none', 1, 3, 2.0);
    const tall = ride({ leanMetres: 'moment', rollEdge: 'tall' }, 'none', 1, 3, 2.0);
    const cut = firstCut(tall);
    expect(tall.frames.slice(0, cut)).toEqual(off.frames.slice(0, cut));
    expect(tall.edge.some((x) => x.roll !== 0)).toBe(true);
  });

  it('`keep` is `on` while the stick is held, and after the release its lean sent never rises while the cut eases out', () => {
    const deg = Math.PI / 180;
    const drive = (edge: 'on' | 'keep') => {
      const board = new BoardBody();
      board.place(new Vector3(0, board.shape.centerOfMass.y, 0), new Quaternion(), new Vector3(0, 0, 10));
      const rider = new AttachedRider(board.shape, { phase: 'standing', ...HIS, leanMetres: 'height', rollEdge: edge });
      board.attach(rider);
      const water = new PlaneWater();
      for (let i = 0; i < 18; i += 1) board.step(STEP, water);
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const x = (rider as any).predictor.predicted as number[];
      const frames: number[][] = [];
      const sent: number[] = [];
      for (let n = 0; n < 150 && rider.attached; n += 1) {
        const t = n * STEP;
        Object.assign(rider, { steer: t >= 1.0 && t < 2.0 ? 1 : 0, compress: t >= 0.2 ? 1 : 0 });
        board.step(STEP, water);
        // As above: the balance's prediction written at the edge from tS 1.4, the body at 25°.
        if (t >= 1.4 && t < 2.2) { x[0] = -22 * deg; x[2] = -25 * deg; x[8] = 5 * deg; x[1] = 0; x[3] = 0; }
        frames.push([...board.position.toArray(), ...board.orientation.toArray(), rider.bank.angle]);
        sent.push(rider.metresProbe.sent - rider.edgeProbe.cut);
      }
      return { frames, sent };
    };
    const on = drive('on');
    const keep = drive('keep');
    const release = Math.round(2.0 / STEP);
    expect(keep.frames.slice(0, release)).toEqual(on.frames.slice(0, release));
    // After the release, while the cut is still out, the lean sent never rises (toward the steer).
    for (let i = release + 1; i < keep.sent.length; i += 1) expect(keep.sent[i]).toBeLessThanOrEqual(keep.sent[i - 1] + 1e-12);
  });
});
