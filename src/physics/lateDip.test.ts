import { createHash } from 'node:crypto';
import { Quaternion, Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { AttachedRider, LATE_DIP_WAIT, type AttachedRiderOptions } from './AttachedRider';
import { BoardBody } from './BoardBody';
import { PlaneWater } from './PlaneWater';

/**
 * `?lateDip=on`: the turn back when Compress comes up to 0.2 s after the stick crosses
 * (`docs/research/stability/late-press/BRIEF.md` §2, each rule below). `bothHeld.test.ts`'s flat water and rider.
 */
const STEP = 1 / 60;
/** The owner's address's rider options since 2026-12-15. */
const OFF: AttachedRiderOptions = {
  rider: 'new', feltFrame: 'deck', riderBody: 'two', stanceReach: 'keep', plantFloor: '6', flows: 'three', legTwist: 'braced',
  frontPump: 'legs', reverseDip: 'sink-pace-compress', fastRail: 'on', bothHeld: 'deeper',
};
const ON: AttachedRiderOptions = { ...OFF, lateDip: 'on' };
/** The frame the stick crosses on. */
const CROSS = 60;
interface Keys { steer: number; crouch: number; compress: number; snap: number }
type Input = (n: number) => Keys;

/** Full one way from 0.5 s, the other way from 1.0 to 1.6 s; R2 from 0.2 s, let go at 0.7 s, pressed `late` frames after the stick. */
function pump(late: number, first = 1, crouch = 1, change: (n: number, keys: Keys) => Partial<Keys> = () => ({})): Input {
  return (n) => {
    const keys = {
      steer: n >= 30 && n < CROSS ? first : n >= CROSS && n < 96 ? -first : 0,
      crouch: n >= 12 ? crouch : 0, compress: n >= 12 && !(n >= 42 && n < CROSS + late) ? 1 : 0, snap: 0,
    };
    return { ...keys, ...change(n, keys) };
  };
}

function ride(options: AttachedRiderOptions, input: Input) {
  const board = new BoardBody();
  board.place(new Vector3(0, board.shape.centerOfMass.y, 0), new Quaternion(), new Vector3(0, 0, 10));
  const rider = new AttachedRider(board.shape, { phase: 'standing', ...options });
  board.attach(rider);
  const water = new PlaneWater();
  for (let i = 0; i < 18; i += 1) board.step(STEP, water);
  const inner = rider as unknown as { rdClock: number };
  const frames: number[][] = [];
  const steps: { n: number; sd: number; sh: number; low: number; pc: number; clock: number }[] = [];
  for (let n = 0; n < 150 && rider.attached; n += 1) {
    Object.assign(rider, input(n));
    board.step(STEP, water);
    frames.push([...board.position.toArray(), ...board.orientation.toArray(), ...board.velocity.toArray(), ...board.angularVelocity.toArray(),
      ...rider.position.toArray(), ...rider.velocity.toArray(), rider.bank.angle, rider.attached ? 1 : 0]);
    const p = rider.reverseDipProbe;
    steps.push({ n: p.n, sd: p.sd, sh: p.sh, low: p.low, pc: p.pc, clock: inner.rdClock });
  }
  const starts = steps.flatMap((s, i) => (s.clock >= 0 && (i === 0 || steps[i - 1].clock < 0 || s.clock < steps[i - 1].clock) ? [i] : []));
  return { steps, starts, digest: createHash('sha256').update(JSON.stringify(frames)).digest('hex').slice(0, 16) };
}

const same = (input: Input, options: Partial<AttachedRiderOptions> = {}): void => {
  expect(ride({ ...ON, ...options }, input).digest).toBe(ride({ ...OFF, ...options }, input).digest);
};

describe('the turn back when Compress comes a moment late (`?lateDip=on`)', () => {
  it('off: a late press starts nothing, as today', () => {
    for (const late of [3, 6, 12]) {
      const r = ride(OFF, pump(late));
      expect(r.steps[CROSS].n).toBe(1);
      expect(r.starts).toEqual([]);
    }
  });

  it('on: a press up to 0.2 s late starts it on the step of the press, both ways, with L2 held and with R2 alone, once', () => {
    expect(LATE_DIP_WAIT).toBe(0.2);
    for (const first of [1, -1]) {
      for (const crouch of [1, 0]) {
        for (const late of [1, 3, 6, 12]) {
          const what = `${first} ${crouch} ${late}`;
          const r = ride(ON, pump(late, first, crouch));
          expect(r.starts, what).toEqual([CROSS + late]);
          expect(r.steps[CROSS + late - 1], what).toMatchObject({ n: 1, sd: 0, sh: 0, pc: 0 });
          // The same sink as a press in time (half way from Compress's 0.30 m to the 0.45 m tuck), the same pace, counted once.
          expect(r.steps[CROSS + late], what).toMatchObject({ n: 1, sh: 1, pc: 1 });
          expect(r.steps[CROSS + late].low, what).toBeCloseTo(0.375, 9);
          expect(r.steps[CROSS + late].sd, what).toBe(ride(ON, pump(0, first, crouch)).steps[CROSS].sd);
        }
      }
    }
  }, 120_000);

  it('on: the clocks are those of a press in time, shifted by the lateness', () => {
    const inTime = ride(ON, pump(0)), late = ride(ON, pump(6));
    for (let i = 0; i < 30; i += 1) {
      expect(late.steps[CROSS + 6 + i].clock, `${i}`).toBeCloseTo(inTime.steps[CROSS + i].clock, 9);
      expect(late.steps[CROSS + 6 + i].sh, `${i}`).toBe(inTime.steps[CROSS + i].sh);
    }
  });

  it('on: after 0.2 s the reversal is forgotten', () => {
    for (const late of [13, 14, 20]) same(pump(late));
  });

  it('on: the stick leaving the new side forgets it, even if it comes back', () => {
    same(pump(6, 1, 1, (n) => (n >= CROSS + 3 && n < CROSS + 5 ? { steer: 0 } : {})));
    same(pump(6, 1, 1, (n) => (n >= CROSS + 3 ? { steer: 0 } : {})));
  });

  it('on: Snap forgets it, and Snap held on the press starts nothing', () => {
    expect(ride(ON, pump(6, 1, 1, (n) => (n >= CROSS + 2 && n < CROSS + 4 ? { snap: 1 } : {}))).starts).toEqual([]);
    same(pump(6, 1, 1, (n) => (n >= CROSS + 2 && n < CROSS + 4 ? { snap: 1 } : {})));
    same(pump(6, 1, 1, (n) => (n >= CROSS + 6 && n < CROSS + 10 ? { snap: 1 } : {})));
  });

  it('on: it starts once for a reversal: R2 let go and pressed again within the 0.2 s starts nothing more', () => {
    const r = ride(ON, pump(2, 1, 1, (n) => (n >= CROSS + 5 && n < CROSS + 8 ? { compress: 0 } : {})));
    expect(r.starts).toEqual([CROSS + 2]);
  });

  it('on: the stick thrown back again is a new reversal with its own 0.2 s', () => {
    const back = pump(0, 1, 1, (n) => ({ steer: n >= 30 && n < CROSS ? 1 : n >= CROSS && n < CROSS + 6 ? -1 : n >= CROSS + 6 && n < 96 ? 1 : 0, compress: n >= 12 && !(n >= 42 && n < CROSS + 16) ? 1 : 0 }));
    const r = ride(ON, back);
    expect(r.starts).toEqual([CROSS + 16]);
    expect(r.steps[CROSS + 16].n).toBe(2);
  });

  it('on: Compress down before the stick crosses, a single turn, a straight ride and L2 alone ride as with the switch off', () => {
    for (const first of [1, -1]) for (const crouch of [1, 0]) for (const late of [-6, -3, 0]) same(pump(late, first, crouch));
    same(pump(6, 1, 1, (n) => ({ steer: n >= 30 && n < CROSS ? 1 : 0 })));
    same(pump(6, 1, 1, () => ({ steer: 0 })));
    same(pump(6, 1, 1, () => ({ compress: 0 })));
  }, 120_000);

  it('follows the stance that counts: L2 held without `bothHeld`, and the tuck with `deepen=on`, start nothing', () => {
    same(pump(6), { bothHeld: undefined });
    same(pump(6), { deepen: 'on' });
    expect(ride(ON, pump(6, 1, 1, (n) => (n >= CROSS + 6 ? { compress: 0.6 } : {}))).starts).toEqual([]);
  });

  it('acts only with `reverseDip=sink-pace-compress`', () => {
    for (const reverseDip of [undefined, 'sink', 'sink-pace', 'up-pace'] as const) same(pump(6), { reverseDip });
  });
});
