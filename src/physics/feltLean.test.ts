import { createHash } from 'node:crypto';
import { Quaternion, Vector3 } from 'three';
import { afterEach, describe, expect, it } from 'vitest';
import { AttachedRider, type AttachedRiderOptions } from './AttachedRider';
import { BoardBody } from './BoardBody';
import { PlaneWater } from './PlaneWater';
import { DEFAULT_WEIGHTS, FELT_LEAN, PredictiveController, feltLeanWeight, type Design, type DesignWeights, type FeltLean } from './predictiveBalance';
import { WOBBLE } from './wobbleKnobs';

/**
 * `?feltLean=deep|turn` (`docs/research/stability/felt-lean/`): the balance carries its last surprise forward. First on the
 * balance alone, with a board made of its own model; then on the rider, on flat water.
 */
const RAD = Math.PI / 180;
/** The weights of the owner's address. */
const W = { ...DEFAULT_WEIGHTS, riderBody: 'two', plantFloor: 6, railRows: 'G12b' } as DesignWeights;
/** A point of the balance's own table (10 m/s, Compress, 10 deg of rail), so the board below can be exactly its picture. */
const SPEED = 10, DEPTH = 0.3, RAIL = 10 * RAD;
const N = 6;
const FORMS: FeltLean[] = ['deep', 'turn'];

interface Tick { sense: number[]; predicted: number[]; raw: number[]; sent: number[]; miss: number[]; weight: number; x: number[] }

/**
 * The balance on a board that moves as its own model says, plus `push` (rad/s a tick) on the lean's rate from the first tick:
 * what the picture does not know. Asked a lean of `lean` deg. Returns each tick as it was when its command was made.
 */
function run(form: FeltLean | undefined, { lean = 25, push = 0, ticks = 240, reset = -1 } = {}): { log: Tick[]; k: number[][] } {
  const c = new PredictiveController(W);
  if (form) c.feltLean = form;
  const design = (c as unknown as { blend(v: number, d: number, r: number): Design }).blend(SPEED, DEPTH, RAIL);
  const phi = design.phi.map((r) => r.slice()), gamma = design.gamma.map((r) => r.slice()), rows = design.c.map((r) => r.slice()), k = design.k.map((r) => r.slice());
  let x = new Array<number>(phi.length).fill(0);
  const log: Tick[] = [];
  for (let t = 0; t < ticks; t += 1) {
    if (t === reset) c.reset();
    const sense = [...rows.map((r) => r.reduce((s, q, j) => s + q * x[j], 0)), 0, 0];
    const u = c.tick(sense, SPEED, DEPTH, lean * RAD, 0, { ankle: 10, twist: 1e4 }, RAIL).slice();
    log.push({ sense, predicted: c.predicted.slice(0, 10), raw: [...c.raw], sent: u, miss: [...c.feltMiss], weight: c.feltWeight, x: x.slice() });
    x = phi.map((r, i) => r.reduce((s, q, j) => s + q * x[j], 0) + gamma[i][0] * u[0] + gamma[i][1] * u[1] + (i === 3 ? push : 0));
  }
  return { log, k };
}

describe('the felt lean, the balance alone (`PredictiveController.feltLean`)', () => {
  afterEach(() => { WOBBLE.feltWeight = 1; });

  it('its weights: from 20 to 30 deg of the deck\'s roll, whole; from 8 to 16 deg of the lean, to three quarters', () => {
    expect(FELT_LEAN.deep.by).toBe(0);
    expect(FELT_LEAN.turn.by).toBe(2);
    for (const side of [1, -1]) {
      for (const [deg, w] of [[0, 0], [20, 0], [25, 0.5], [30, 1], [70, 1]]) expect(feltLeanWeight('deep', side * deg * RAD), `deep ${deg}`).toBeCloseTo(w, 12);
      for (const [deg, w] of [[0, 0], [8, 0], [12, 0.375], [16, 0.75], [60, 0.75]]) expect(feltLeanWeight('turn', side * deg * RAD), `turn ${deg}`).toBeCloseTo(w, 12);
    }
  });

  it('where the board does what the picture says there is no surprise, and the commands are today\'s', () => {
    const today = run(undefined).log;
    expect(today.every((t) => t.weight === 0 && t.miss.every((m) => m === 0))).toBe(true);
    for (const form of FORMS) {
      const on = run(form).log;
      expect(Math.max(...on.map((t) => t.weight)), form).toBeGreaterThan(0);
      for (let i = 0; i < on.length; i += 1) {
        for (const m of on[i].miss) expect(Math.abs(m), `${form} ${i}`).toBeLessThan(1e-9);
        for (let q = 0; q < 2; q += 1) expect(Math.abs(on[i].raw[q] - today[i].raw[q]), `${form} ${i}`).toBeLessThan(1e-6);
      }
    }
  });

  it('each miss is the sense that arrives less the forecast made for its moment, before any correction', () => {
    for (const form of FORMS) {
      const { log } = run(form, { push: 0.01 });
      for (let i = 0; i < log.length; i += 1) {
        if (i < N) {
          expect(log[i].miss, `${form} ${i}`).toEqual([0, 0, 0, 0]);
          expect(log[i].weight).toBe(0);
          continue;
        }
        const y = log[i - N].sense, f = log[i - N].predicted;
        expect(log[i].miss, `${form} ${i}`).toEqual([y[0] - y[5] - f[0], y[1] - y[6] - f[1], y[0] - f[2], y[1] - f[3]]);
        // The sense's moment is the state the forecast was made for: the deck's roll, its rate, the lean, its rate.
        const x = log[i - N].x;
        [x[0], x[1], x[2], x[3]].forEach((v, q) => expect(log[i].miss[q]).toBeCloseTo(v - f[q], 12));
        expect(log[i].weight, `${form} ${i}`).toBe(feltLeanWeight(form, log[i].predicted[FELT_LEAN[form].by]));
      }
    }
  });

  it('only the command changes: on its first tick, by the gains on the weighted miss, the forecast itself the same', () => {
    const today = run(undefined, { push: 0.01 }).log;
    for (const form of FORMS) {
      const { log, k } = run(form, { push: 0.01 });
      const first = log.findIndex((t) => t.weight > 0);
      expect(first, form).toBeGreaterThan(N);
      // Up to it, bit for bit.
      for (let i = 0; i < first; i += 1) { expect(log[i].raw, `${form} ${i}`).toEqual(today[i].raw); expect(log[i].predicted).toEqual(today[i].predicted); }
      const t = log[first];
      expect(t.predicted, form).toEqual(today[first].predicted);
      for (let q = 0; q < 2; q += 1) {
        const added = -t.weight * t.miss.reduce((s, m, j) => s + k[q][j] * m, 0);
        expect(t.raw[q] - today[first].raw[q], `${form} ${q}`).toBeCloseTo(added, 10);
        expect(added).not.toBe(0);
      }
    }
  });

  it('where the board leans faster than the picture says, the forecast the command reads is nearer to it, on all four states', () => {
    for (const form of FORMS) {
      // A lean of 45 deg, so the deck is past 30 and both weights are whole.
      const { log } = run(form, { lean: 45, push: 0.01 });
      const most = FELT_LEAN[form].most;
      for (const t of log.slice(-30)) {
        expect(t.weight, form).toBeCloseTo(most, 12);
        for (let q = 0; q < 4; q += 1) {
          const before = Math.abs(t.x[q] - t.predicted[q]), after = Math.abs(t.x[q] - t.predicted[q] - t.weight * t.miss[q]);
          expect(before, `${form} ${q}`).toBeGreaterThan(1e-4);
          expect(after, `${form} ${q}`).toBeLessThan((1 - most + 0.02) * before);
        }
      }
    }
  });

  it('with the knob at 0 it is today\'s balance, bit for bit; a reset forgets the forecasts', () => {
    const today = run(undefined, { push: 0.01 }).log;
    WOBBLE.feltWeight = 0;
    for (const form of FORMS) {
      const { log } = run(form, { push: 0.01 });
      log.forEach((t, i) => { expect(t.raw, `${form} ${i}`).toEqual(today[i].raw); expect(t.sent).toEqual(today[i].sent); });
    }
    WOBBLE.feltWeight = 1;
    const { log } = run('deep', { push: 0.01, reset: 120 });
    expect(log[119].weight).toBeGreaterThan(0);
    for (let i = 120; i < 120 + N; i += 1) { expect(log[i].weight, `${i}`).toBe(0); expect(log[i].miss).toEqual([0, 0, 0, 0]); }
  });
});

const STEP = 1 / 60;
/** The rider's options of the owner's address (2026-12-15). */
const HIS: AttachedRiderOptions = {
  rider: 'new', feltFrame: 'deck', riderBody: 'two', stanceReach: 'keep', plantFloor: '6', flows: 'three', legTwist: 'braced',
  frontPump: 'legs', reverseDip: 'sink-pace-compress', fastRail: 'on', bothHeld: 'deeper',
};

/** Compress held from 0.2 s on flat water, the stick full from 0.5 s for `hold` s. */
function ride(options: AttachedRiderOptions, speed: number, hold: number) {
  const board = new BoardBody();
  board.place(new Vector3(0, board.shape.centerOfMass.y, 0), new Quaternion(), new Vector3(0, 0, speed));
  const rider = new AttachedRider(board.shape, { phase: 'standing', ...options });
  board.attach(rider);
  const water = new PlaneWater();
  for (let i = 0; i < 18; i += 1) board.step(STEP, water);
  const predictor = (rider as unknown as { predictor: PredictiveController }).predictor;
  const frames: string[] = [];
  const weight: number[] = [];
  for (let n = 0; n < 150 && rider.attached; n += 1) {
    const t = n * STEP;
    Object.assign(rider, { steer: t >= 0.5 && t < 0.5 + hold ? 1 : 0, compress: t >= 0.2 ? 1 : 0, crouch: 0, snap: 0 });
    board.step(STEP, water);
    frames.push(JSON.stringify([...board.position.toArray(), ...board.orientation.toArray(), ...board.velocity.toArray(), ...board.angularVelocity.toArray(), ...rider.position.toArray(), rider.bank.angle]));
    weight.push(predictor.feltWeight);
  }
  return { frames, weight, form: predictor.feltLean, digest: createHash('sha256').update(frames.join('\n')).digest('hex') };
}

describe('the felt lean, the rider (`AttachedRiderOptions.feltLean`)', () => {
  it('reaches the balance only as its two values', () => {
    const shape = new BoardBody().shape;
    const form = (o: Record<string, unknown>) => (new AttachedRider(shape, { phase: 'standing', ...HIS, ...o } as AttachedRiderOptions) as unknown as { predictor: PredictiveController }).predictor.feltLean;
    expect(form({})).toBeUndefined();
    expect(form({ feltLean: 'deep' })).toBe('deep');
    expect(form({ feltLean: 'turn' })).toBe('turn');
    for (const v of ['on', '', 'Deep', true, 1, null]) expect(form({ feltLean: v }), String(v)).toBeUndefined();
  });

  it('a straight ride is today\'s frame for frame; a turn is, up to the first frame the weight opens, and parts from there', () => {
    for (const speed of [9, 11]) {
      const straight = ride(HIS, speed, 0), turn = ride(HIS, speed, 1);
      for (const feltLean of FORMS) {
        const s = ride({ ...HIS, feltLean }, speed, 0);
        expect(s.digest, `${feltLean} ${speed}`).toBe(straight.digest);
        expect(s.weight.every((w) => w === 0)).toBe(true);
        const t = ride({ ...HIS, feltLean }, speed, 1);
        const opens = t.weight.findIndex((w) => w > 0);
        if (opens < 0) { expect(t.digest, `${feltLean} ${speed}`).toBe(turn.digest); continue; }
        expect(opens, `${feltLean} ${speed}`).toBeGreaterThan(30);
        expect(t.frames.slice(0, opens), `${feltLean} ${speed}`).toEqual(turn.frames.slice(0, opens));
        expect(t.digest, `${feltLean} ${speed}`).not.toBe(turn.digest);
      }
    }
  });
});
