import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { Quaternion, Vector3 } from 'three';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { dipEndSwitch, surfZoneConfigFor } from '../game/PhysicalMode';
import { physicalSettingsFor } from '../game/SurfConditions';
import { AttachedRider, type AttachedRiderOptions } from './AttachedRider';
import { BoardBody } from './BoardBody';
import { PlaneWater } from './PlaneWater';

/**
 * `?dipEnd=release`: letting go of Compress ends the quicker turn back's sink (`docs/research/stability/pump-rise/`).
 * `bothHeld.test.ts`'s flat water at 11 m/s.
 */
const STEP = 1 / 60;
/** The owner's address's rider options of 2026-12-15, 18:50 UTC. */
const HIS: AttachedRiderOptions = {
  rider: 'new', feltFrame: 'deck', riderBody: 'two', stanceReach: 'keep', plantFloor: '6', flows: 'three', legTwist: 'braced',
  frontPump: 'legs', reverseDip: 'sink-pace-compress', fastRail: 'on', bothHeld: 'deeper',
};
const ON: AttachedRiderOptions = { ...HIS, dipEnd: 'release' };
interface Pad { steer: number; compress: number; crouch: number; snap?: number }
type Input = (n: number) => Pad;
/** The step the stick crosses, 1.0 s. */
const X = 60;

/** R2 down but for the steps in `gaps`, L2 as given, from 0.2 s; the stick over for 0.5 s, then the other way until `until`. */
const drive = (crouch: number, gaps: [number, number][] = [], until = 90): Input => (n) => ({
  steer: n >= 30 && n < X ? 1 : n >= X && n < until ? -1 : 0,
  compress: n >= 12 && !gaps.some(([a, b]) => n >= a && n < b) ? 1 : 0,
  crouch: n >= 12 ? crouch : 0,
});
const NEVER = 999;

function ride(options: AttachedRiderOptions, input: Input, steps = 150) {
  const board = new BoardBody();
  board.place(new Vector3(0, board.shape.centerOfMass.y, 0), new Quaternion(), new Vector3(0, 0, 11));
  const rider = new AttachedRider(board.shape, { phase: 'standing', ...options });
  board.attach(rider);
  const water = new PlaneWater();
  for (let i = 0; i < 18; i += 1) board.step(STEP, water);
  const inner = rider as unknown as { rdClock: number; heldDepth: number };
  const frames: number[][] = [];
  const at: { sh: number; pc: number; n: number; clock: number; depth: number }[] = [];
  for (let n = 0; n < steps && rider.attached; n += 1) {
    Object.assign(rider, { snap: 0, ...input(n) });
    board.step(STEP, water);
    frames.push([...board.position.toArray(), ...board.orientation.toArray(), ...board.velocity.toArray(), ...board.angularVelocity.toArray(),
      ...rider.position.toArray(), ...rider.velocity.toArray(), rider.bank.angle, rider.attached ? 1 : 0]);
    const p = rider.reverseDipProbe;
    at.push({ sh: p.sh, pc: p.pc, n: p.n, clock: inner.rdClock, depth: inner.heldDepth });
  }
  return { at, frames };
}
const digest = (frames: number[][]): string => createHash('sha256').update(JSON.stringify(frames)).digest('hex').slice(0, 16);
const same = (options: AttachedRiderOptions, other: AttachedRiderOptions, input: Input, what: string): void => {
  expect(digest(ride(options, input).frames), what).toBe(digest(ride(other, input).frames));
};
const smooth = (x: number): number => 1 - x * x * (3 - 2 * x);

describe('letting go of Compress ends the sink (`?dipEnd=release`)', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('is read only as `release`, off by default and pinned off online', () => {
    expect(dipEndSwitch('?rider=new&dipEnd=release&fastRail=on')).toEqual({ dipEnd: 'release' });
    for (const search of ['', '?dipEnd', '?dipEnd=', '?dipEnd=on', '?dipEnd=Release', '?dipEnd=off', '?reverseDip=sink']) expect(dipEndSwitch(search), search).toEqual({});
    const settings = physicalSettingsFor('canyon', { swell: 'big', tide: 'mid', wind: 'calm', time: 'midday' }, { stage: 2, compute: 'cpu' });
    vi.stubGlobal('location', { search: '?rider=new&dipEnd=release' });
    expect(surfZoneConfigFor(settings, 5, false).dipEnd).toBe('release');
    const room = readFileSync(new URL('../main.ts', import.meta.url), 'utf8');
    const pinned = room.slice(room.indexOf('const overrides: Partial<SurfZoneConfig> = {'));
    expect(pinned.slice(0, pinned.indexOf('\n    };'))).toMatch(/\bdipEnd: undefined\b/);
    vi.stubGlobal('location', { search: '' });
    expect(surfZoneConfigFor(settings, 5, false).dipEnd).toBeUndefined();
  });

  it.each([1, 0])('L2 at %i: the sink is let out over 0.15 s from the let-go, and the legs are asked the stance still held', (crouch) => {
    for (const late of [6, 27, 36]) {
      const go = X + late;
      const input = drive(crouch, [[go, NEVER]], X + 60);
      const on = ride(ON, input), off = ride(HIS, input);
      const what = `let go +${late}`;
      // Today's, up to the let-go; the sink full, and it runs on for its whole time with the switch off.
      expect(digest(on.frames.slice(0, go)), what).toBe(digest(off.frames.slice(0, go)));
      expect(on.at[go - 1].sh, what).toBe(1);
      expect(off.at[X + 41].sh, what).toBe(1);
      for (let n = go; n < go + 9; n += 1) {
        // Within a frame of the smoothstep: the frame has several substeps.
        expect(on.at[n].sh, `${what} ${n}`).toBeLessThanOrEqual(smooth((n - go) / 9) + 1e-9);
        expect(on.at[n].sh, `${what} ${n}`).toBeGreaterThanOrEqual(smooth((n + 1 - go) / 9) - 1e-9);
      }
      for (const s of on.at.slice(go + 10)) expect(s, what).toMatchObject({ sh: 0, clock: -1 });
      // The stance's own depth, less only what the balance's knees fold (nothing above it).
      expect(Math.min(...on.at.slice(go + 11).map((s) => s.depth)), what).toBeCloseTo(crouch ? 0.195 : 0, 9);
    }
  });

  it('the doubled lean pace is not the sink\'s: it goes on after the let-go and ends as the stick leaves', () => {
    const go = X + 3;
    const on = ride(ON, drive(1, [[go, NEVER]], X + 8)), off = ride(HIS, drive(1, [[go, NEVER]], X + 8));
    expect(on.at.slice(0, X + 12).map((s) => s.pc)).toEqual(off.at.slice(0, X + 12).map((s) => s.pc));
    expect(on.at[go + 3].pc).toBe(1);
    expect(on.at[X + 9].pc).toBe(0);
  });

  it('a let-go inside the sink\'s own return never deepens it', () => {
    const go = X + 55;
    const on = ride(ON, drive(1, [[go, NEVER]])), off = ride(HIS, drive(1, [[go, NEVER]]));
    expect(off.at[go].sh).toBeLessThan(1);
    expect(off.at[go].sh).toBeGreaterThan(0);
    for (let n = go; n < go + 12; n += 1) expect(on.at[n].sh).toBeLessThanOrEqual(off.at[n].sh);
    expect(on.at[go + 10].sh).toBe(0);
  });

  it('Compress pressed again does not bring the old sink back; a new crossing starts a new one, also while the old is let out', () => {
    const back = ride(ON, drive(1, [[X + 12, X + 18]], 100));
    expect(back.at.slice(X + 22).every((s) => s.sh === 0)).toBe(true);
    const again = (cross: number, press: number): Input => (n) => ({ ...drive(1, [[X + 18, press]], cross)(n), ...(n >= cross ? { steer: 1 } : {}) });
    for (const [cross, press] of [[X + 36, X + 36], [X + 22, X + 22]]) {
      const r = ride(ON, again(cross, press));
      expect(r.at[cross - 1].n).toBe(1);
      for (let n = cross; n < cross + 30; n += 1) expect(r.at[n], `${cross} ${n}`).toMatchObject({ n: 2, sh: 1 });
    }
  });

  it('does nothing while Compress is held, with no sink running, under Snap, or without a `reverseDip` that sinks', () => {
    for (const crouch of [0, 1]) {
      same(ON, HIS, drive(crouch), `held, L2 ${crouch}`);
      // Let go before the stick crosses: no sink starts (the gate), and after one has ended.
      same(ON, HIS, drive(crouch, [[40, 50]], 60), `one turn, L2 ${crouch}`);
      same(ON, HIS, drive(crouch, [[X - 2, NEVER]]), `let go before the crossing, L2 ${crouch}`);
      same({ ...ON, reverseDip: undefined }, { ...HIS, reverseDip: undefined }, drive(crouch, [[X + 20, NEVER]]), 'no reverseDip');
      same({ ...ON, reverseDip: 'up-pace' }, { ...HIS, reverseDip: 'up-pace' }, drive(crouch, [[X + 20, NEVER]]), 'up-pace');
      // Snap ends the sink itself, at once.
      const snap: Input = (n) => ({ ...drive(crouch, [[X + 20, NEVER]])(n), snap: n >= X + 15 ? 1 : 0 });
      same(ON, HIS, snap, `Snap, L2 ${crouch}`);
    }
  });
});
