import { createHash } from 'node:crypto';
import { Quaternion, Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { AttachedRider, type AttachedRiderOptions } from './AttachedRider';
import { BoardBody } from './BoardBody';
import { PlaneWater } from './PlaneWater';

/**
 * `?bothHeld=deeper`: with the crouch (L2) and Compress (R2) both held, the deeper one counts
 * (`docs/research/stability/both-held/README.md`, whose five pass lines these are). `reverseDip.test.ts`'s flat water.
 */
const STEP = 1 / 60;
/** The owner's address's rider options of 2026-12-15, without `deepen=on`. */
const HIS: AttachedRiderOptions = {
  rider: 'new', feltFrame: 'deck', riderBody: 'two', stanceReach: 'keep', plantFloor: '6', flows: 'three', legTwist: 'braced',
  frontPump: 'legs', reverseDip: 'sink-pace-compress', fastRail: 'on',
};
const ON: AttachedRiderOptions = { ...HIS, bothHeld: 'deeper' };
const SPEEDS = [9, 10, 11, 12, 13];
const DRIVES = ['straight', 'turn', 'rev', 'revR'] as const;
type Drive = (typeof DRIVES)[number];
type Input = (t: number) => { crouch: number; compress: number };

/** The stick: full from 0.5 s for 0.5 s; in a reversal then full the other way for 0.5 s (`revR` right first). */
function stick(drive: Drive, t: number): number {
  if (drive === 'straight') return 0;
  const first = drive === 'revR' ? -1 : 1;
  if (t >= 0.5 && t < 1.0) return first;
  return drive !== 'turn' && t >= 1.0 && t < 1.5 ? -first : 0;
}

/** The stances held from 0.2 s, each at its trigger's travel. */
const held = (crouch: number, compress: number): Input => (t) => (t >= 0.2 ? { crouch, compress } : { crouch: 0, compress: 0 });
const R2 = held(0, 1);
const L2 = held(1, 0);
const BOTH = held(1, 1);

function ride(options: AttachedRiderOptions, input: Input, drive: Drive, speed = 10) {
  const board = new BoardBody();
  board.place(new Vector3(0, board.shape.centerOfMass.y, 0), new Quaternion(), new Vector3(0, 0, speed));
  const rider = new AttachedRider(board.shape, { phase: 'standing', ...options });
  board.attach(rider);
  const water = new PlaneWater();
  for (let i = 0; i < 18; i += 1) board.step(STEP, water);
  const inner = rider as unknown as { rdStance: number; heldDepth: number };
  const frames: number[][] = [];
  const steps: { t: number; stance: number; depth: number; n: number; sh: number; low: number; pc: number; up: number }[] = [];
  for (let n = 0; n < Math.round(2.5 / STEP) && rider.attached; n += 1) {
    const t = n * STEP;
    Object.assign(rider, { steer: stick(drive, t), snap: 0, ...input(t) });
    board.step(STEP, water);
    frames.push([...board.position.toArray(), ...board.orientation.toArray(), ...board.velocity.toArray(), ...board.angularVelocity.toArray(),
      ...rider.position.toArray(), ...rider.velocity.toArray(), rider.bank.angle, rider.attached ? 1 : 0]);
    const p = rider.reverseDipProbe;
    steps.push({ t, stance: inner.rdStance, depth: inner.heldDepth, n: p.n, sh: p.sh, low: p.low, pc: p.pc, up: p.up });
  }
  return { steps, frames: frames.length, digest: createHash('sha256').update(JSON.stringify(frames)).digest('hex').slice(0, 16) };
}

const same = (a: ReturnType<typeof ride>, b: ReturnType<typeof ride>, what: string): void => {
  expect(a.digest, what).toBe(b.digest);
  expect(a.frames, what).toBe(b.frames);
};

describe('both stances held, the deeper one counts (`?bothHeld=deeper`)', () => {
  it('line 1, off: L2 held with R2 still turns the reverse dip off, as today', () => {
    for (const drive of ['rev', 'revR'] as const) {
      const both = ride(HIS, BOTH, drive);
      expect(both.steps[60].n, drive).toBe(1);
      expect(both.steps.every((s) => s.sh === 0 && s.pc === 0), drive).toBe(true);
      expect(both.digest, drive).not.toBe(ride(HIS, R2, drive).digest);
    }
  });

  it.each(SPEEDS)('lines 2 and 3, on, %i m/s: L2 and R2 ride as R2 alone; R2 alone and L2 alone ride as with the switch off', (speed) => {
    for (const drive of DRIVES) {
      const r2 = ride(ON, R2, drive, speed);
      same(ride(ON, BOTH, drive, speed), r2, `both ${drive}`);
      same(r2, ride(HIS, R2, drive, speed), `R2 ${drive}`);
      same(ride(ON, L2, drive, speed), ride(HIS, L2, drive, speed), `L2 ${drive}`);
      // The reverse dip does run in the rides compared.
      if (drive === 'rev' || drive === 'revR') expect(r2.steps[60].sh, drive).toBe(1);
    }
  }, 120_000);

  it('line 4, on: the pump, L2 held and R2 let go and pressed again: 0.30 m and 0.195 m at once, and the dip on the step R2 is pressed', () => {
    const r2At = (t: number): boolean => t >= 0.2 && !(t >= 0.8 && t < 1.0 - 1e-9) && !(t >= 1.7 && t < 1.9);
    const pump: Input = (t) => ({ crouch: t >= 0.2 ? 1 : 0, compress: r2At(t) ? 1 : 0 });
    for (const drive of DRIVES) {
      const r = ride(ON, pump, drive);
      expect(r.frames, drive).toBe(150);
      for (const [i, s] of r.steps.entries()) {
        if (s.t < 0.2) continue;
        const asked = r2At(s.t) ? 0.3 : 0.195;
        expect(s.stance, `${drive} ${s.t}`).toBeCloseTo(asked, 9);
        // The legs' whole ask: the stance, and under it only the reverse dip's sink. It is written before the dip's clock
        // moves in the substep, so the frame the dip ends on still carries the sink's last trace (under a micrometre).
        if (s.sh === 0 && r.steps[i - 1].sh === 0) expect(s.depth, `${drive} ${s.t}`).toBeCloseTo(asked, 9);
        else expect(s.depth, `${drive} ${s.t}`).toBeGreaterThanOrEqual(asked - 1e-9);
      }
      if (drive !== 'rev' && drive !== 'revR') continue;
      expect(r2At(r.steps[59].t)).toBe(false);
      expect(r2At(r.steps[60].t)).toBe(true);
      expect(r.steps[59].sh, drive).toBe(0);
      expect(r.steps[60], drive).toMatchObject({ n: 1, sh: 1, pc: 1 });
      expect(r.steps[60].low, drive).toBeCloseTo(0.375, 9);
    }
  });

  it('line 5, on with `deepen=on` and a full L2: the tuck is deeper, so every ride is as with the switch off', () => {
    for (const speed of SPEEDS) {
      for (const drive of DRIVES) same(ride({ ...ON, deepen: 'on' }, BOTH, drive, speed), ride({ ...HIS, deepen: 'on' }, BOTH, drive, speed), `${drive} ${speed}`);
    }
  }, 120_000);

  it('the rule is by depth: a part-pulled trigger counts only at or past the other stance\'s depth', () => {
    const dips = (options: AttachedRiderOptions, crouch: number, compress: number): boolean => ride(options, held(crouch, compress), 'rev').steps[60].sh > 0;
    // Full L2 asks 0.65 of Compress's depth.
    expect(dips(ON, 1, 0.6)).toBe(false);
    expect(dips(ON, 1, 0.7)).toBe(true);
    // With the deepen button a half-pulled L2 is shallower than Compress, a full one deeper.
    expect(dips({ ...ON, deepen: 'on' }, 0.5, 1)).toBe(true);
    expect(dips({ ...ON, deepen: 'on' }, 1, 1)).toBe(false);
  });

  it('the other pieces that run only for Compress follow the same rule', () => {
    const pieces: Partial<AttachedRiderOptions>[] = [{ entryPace: 'pace-compress' }, { hipLead: 'compress' }, { carveRelease: 'r1' }];
    for (const piece of pieces) {
      const what = JSON.stringify(piece);
      same(ride({ ...ON, ...piece }, BOTH, 'turn'), ride({ ...HIS, ...piece }, R2, 'turn'), what);
      expect(ride({ ...HIS, ...piece }, BOTH, 'turn').digest, what).not.toBe(ride({ ...HIS, ...piece }, R2, 'turn').digest);
    }
    // `turnDip` and `up-pace` let Compress go for 0.25 s, so with L2 held the legs rise to the crouch, not to tall.
    expect(ride({ ...ON, turnDip: 'on' }, BOTH, 'turn').digest).not.toBe(ride({ ...HIS, turnDip: 'on' }, BOTH, 'turn').digest);
    expect(ride({ ...ON, reverseDip: 'up-pace' }, BOTH, 'rev').steps[60].up).toBe(1);
    expect(ride({ ...HIS, reverseDip: 'up-pace' }, BOTH, 'rev').steps[60].up).toBe(0);
  });
});
