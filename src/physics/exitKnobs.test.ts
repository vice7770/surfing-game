import { Quaternion, Vector3 } from 'three';
import { afterEach, describe, expect, it } from 'vitest';
import { AttachedRider, EXIT_TWIST_TICKS, type AttachedRiderOptions } from './AttachedRider';
import { BoardBody } from './BoardBody';
import { PlaneWater } from './PlaneWater';
import { PLAN_BOUNDS, PLAN_FREE, PLAN_VALUES, PlannedTurn } from './plannedTurn';
import { WOBBLE, wobbleOff } from './wobbleKnobs';

const STEP = 1 / 60;
/** His address's rider options with the braced legs (`?rider=new&feltFrame=deck&riderBody=two&stanceReach=keep&deepen=on&plantFloor=6&legTwist=braced`). */
const HIS: AttachedRiderOptions = { rider: 'new', feltFrame: 'deck', riderBody: 'two', stanceReach: 'keep', deepen: 'on', plantFloor: '6', legTwist: 'braced' };

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = any;

/**
 * Standing on flat water at 10 m/s, settled 0.3 s, then Compress from 0.2 s and the full stick from 0.5 s for 0.5 s, to
 * `seconds`. (Flat water does not carry a board as the wave does: with the bench's 2 s stick from 1.0 s every flat-water
 * ride falls before the release, so the release comes sooner here; the rider is still up 0.3 s after it.) Each frame: the
 * board's pose and motion, the body's centre, velocity and bank, attached; and beside them the lean asked (rad) and the
 * twist's command before its clamp (`raw[1]`, N·m) and sent. `release` is the first frame with the stick back at 0.
 */
function ride(seconds = 2.2, plan?: PlannedTurn) {
  const board = new BoardBody();
  board.place(new Vector3(0, board.shape.centerOfMass.y, 0), new Quaternion(), new Vector3(0, 0, 10));
  const rider = new AttachedRider(board.shape, { phase: 'standing', ...HIS });
  board.attach(rider);
  if (plan) rider.plannedTurn = plan;
  const water = new PlaneWater();
  for (let i = 0; i < 18; i += 1) board.step(STEP, water);
  const frames: number[][] = [];
  const ask: number[] = [];
  const raw: number[] = [];
  const sent: number[] = [];
  const parts: number[][] = [];
  let release = -1;
  let last = 0;
  for (let n = 0; n < Math.round(seconds / STEP) && rider.attached; n += 1) {
    const t = n * STEP;
    const steer = t >= 0.5 && t < 1.0 ? 1 : 0;
    if (steer === 0 && last !== 0 && release < 0) release = n;
    last = steer;
    Object.assign(rider, { steer, compress: t >= 0.2 ? 1 : 0 });
    board.step(STEP, water);
    frames.push([...board.position.toArray(), ...board.orientation.toArray(), ...board.velocity.toArray(), ...board.angularVelocity.toArray(),
      ...rider.position.toArray(), ...rider.velocity.toArray(), rider.bank.angle, rider.attached ? 1 : 0]);
    const r = rider as unknown as Any;
    ask.push(r.leanAsked);
    raw.push(r.predictor.raw[1]);
    sent.push(r.predictor.sent[1]);
    if (plan) parts.push([...plan.now]);
  }
  return { frames, ask, raw, sent, parts, release, plan };
}

describe('step 3.8i: the exit knobs (probes only)', () => {
  afterEach(() => {
    WOBBLE.exitPace = 1;
    WOBBLE.exitTwist = 0;
  });

  it('are at their identity by default', () => {
    expect(WOBBLE.exitPace).toBe(1);
    expect(WOBBLE.exitTwist).toBe(0);
    expect(wobbleOff()).toBe(true);
    expect(EXIT_TWIST_TICKS).toBe(18);
  });

  it('`exitPace` is today\'s ride until the release, then the lean asked comes back that much faster', () => {
    const today = ride();
    expect(today.release).toBeGreaterThan(20);
    // Up at least 19 frames after it, so the twist's 18 ticks and the one after are all read.
    expect(today.frames.length).toBeGreaterThan(today.release + EXIT_TWIST_TICKS);
    WOBBLE.exitPace = 4;
    expect(wobbleOff()).toBe(false);
    const fast = ride();
    expect(fast.release).toBe(today.release);
    // Frame for frame the same before the release; the lean asked the same through the last frame the stick was held.
    expect(fast.frames.slice(0, today.release)).toEqual(today.frames.slice(0, today.release));
    expect(fast.ask.slice(0, today.release)).toEqual(today.ask.slice(0, today.release));
    expect(fast.frames).not.toEqual(today.frames);
    // On the release's own frame the lean asked comes down by 4 × today's step (both still far from 0).
    const r = today.release;
    const stepToday = today.ask[r - 1] - today.ask[r];
    const stepFast = fast.ask[r - 1] - fast.ask[r];
    expect(stepToday).toBeGreaterThan(0);
    expect(stepFast).toBeCloseTo(4 * stepToday, 9);
  });

  it('`exitTwist` 1 holds the twist\'s command at the release\'s value, 2 sets it to 0, for 18 ticks; today\'s before', () => {
    const today = ride();
    const r = today.release;
    for (const knob of [1, 2]) {
      WOBBLE.exitTwist = knob;
      const run = ride();
      expect(run.frames.slice(0, r)).toEqual(today.frames.slice(0, r));
      expect(run.raw.slice(0, r)).toEqual(today.raw.slice(0, r));
      const held = knob === 1 ? today.sent[r - 1] : 0;
      // One control tick per frame: the release's frame and the 17 after it carry the knob's command, then the loop's own.
      for (let k = 0; k < EXIT_TWIST_TICKS; k += 1) expect(run.raw[r + k]).toBe(held);
      expect(run.raw[r + EXIT_TWIST_TICKS]).not.toBe(held);
      expect(run.frames).not.toEqual(today.frames);
    }
  });

  it('`exitTwist` 3 asks for the twist body\'s own angle at the release; today\'s before', () => {
    const today = ride();
    const r = today.release;
    WOBBLE.exitTwist = 3;
    const run = ride();
    expect(run.frames.slice(0, r)).toEqual(today.frames.slice(0, r));
    expect(run.frames).not.toEqual(today.frames);
  });

  it('a ride with no release is today\'s whatever the knobs', () => {
    const straight = () => {
      const board = new BoardBody();
      board.place(new Vector3(0, board.shape.centerOfMass.y, 0), new Quaternion(), new Vector3(0, 0, 10));
      const rider = new AttachedRider(board.shape, { phase: 'standing', ...HIS });
      board.attach(rider);
      const water = new PlaneWater();
      const frames: number[][] = [];
      for (let n = 0; n < 90 && rider.attached; n += 1) {
        Object.assign(rider, { steer: 0, compress: n * STEP >= 0.2 ? 1 : 0 });
        board.step(STEP, water);
        frames.push([...board.position.toArray(), ...board.orientation.toArray(), ...rider.position.toArray(), rider.bank.angle]);
      }
      return frames;
    };
    const today = straight();
    WOBBLE.exitPace = 4;
    WOBBLE.exitTwist = 2;
    expect(straight()).toEqual(today);
  });

  it('part 2: a planned turn from the release starts its clock there, on the press\'s side, over 1.0 s at 0.2 s knots', () => {
    const today = ride();
    const r = today.release;
    // A plan of zeros from the release rides as today, bit for bit.
    const zeros = ride(2.2, new PlannedTurn(new Array(PLAN_VALUES).fill(0), { from: 'release', step: 0.2 }));
    expect(zeros.frames).toEqual(today.frames);
    // A full plan (each channel's knots at half its bound): today's ride until the release's frame, its clock started there.
    const values = PLAN_BOUNDS.flatMap((b) => new Array(PLAN_FREE).fill(0.5 * b));
    const plan = new PlannedTurn(values, { from: 'release', step: 0.2 });
    expect(plan.span).toBeCloseTo(1.0, 12);
    const run = ride(2.2, plan);
    expect(run.frames.slice(0, r + 1)).toEqual(today.frames.slice(0, r + 1));
    expect(run.frames).not.toEqual(today.frames);
    expect(run.plan!.side).toBe(1);
    // Its parts are 0 before the release and on the release's own tick (τ = 0), then the plan's own.
    for (let k = 0; k <= r; k += 1) expect(run.parts[k]).toEqual([0, 0, 0, 0]);
    expect(run.parts[r + 1][1]).toBeCloseTo(plan.partAt(1, 1 / 60), 12);
    expect(run.parts[r + 1][1]).toBeGreaterThan(0);
    // The default timing is 3.6x's (2.0 s at 0.4 s knots, from the press).
    const press = new PlannedTurn(values);
    expect(press.from).toBe('press');
    expect(press.span).toBe(2.0);
    expect(press.partAt(1, 0.2)).toBe(0.5 * 100 * 0.5);
  });
});
