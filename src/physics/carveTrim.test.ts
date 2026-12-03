import { createHash } from 'node:crypto';
import { Quaternion, Vector3 } from 'three';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { carveTrimSwitch, surfZoneConfigFor } from '../game/PhysicalMode';
import { physicalSettingsFor } from '../game/SurfConditions';
import { AttachedRider, type AttachedRiderOptions, type CarveTrim } from './AttachedRider';
import { BoardBody } from './BoardBody';
import { PlaneWater } from './PlaneWater';

const STEP = 1 / 60;
/** His address's rider options with the braced legs (`?rider=new&feltFrame=deck&riderBody=two&stanceReach=keep&deepen=on&plantFloor=6&flows=three&legTwist=braced`). */
const HIS: AttachedRiderOptions = { rider: 'new', feltFrame: 'deck', riderBody: 'two', stanceReach: 'keep', deepen: 'on', plantFloor: '6', flows: 'three', legTwist: 'braced' };
type Stance = 'none' | 'compress' | 'crouch' | 'snap';
type Drive = 'straight' | 'turn' | 'long';

/**
 * Today's rides (`entryPace.test.ts`'s table, recorded at `525646bb`): the digest of every frame and the frame count. Flat
 * water at 10 m/s; the stance from 0.2 s; `turn` the full stick from 0.5 s for 0.5 s; `straight` no stick; to 2.5 s.
 */
const TODAY: Record<string, [string, number]> = {
  'none:straight': ['2e5a37783dcf8bb3', 150], 'none:turn': ['e7f78076f8112123', 129],
  'compress:straight': ['b0dc9410b91497b2', 150], 'compress:turn': ['aca71d998ca6a679', 150],
  'crouch:straight': ['f7d5731a6127412c', 150], 'crouch:turn': ['fada177d90b9e041', 150],
  'snap:straight': ['22b08d5f023042a1', 150], 'snap:turn': ['13289817c5754de0', 130],
};

/** The stick: `turn` +1 (the board's left) from 0.5 s for 0.5 s; `long` the same for 1.5 s. */
function stick(drive: Drive, t: number, side = 1): number {
  if (drive === 'turn') return t >= 0.5 && t < 1.0 ? side : 0;
  if (drive === 'long') return t >= 0.5 && t < 2.0 ? side : 0;
  return 0;
}

interface Probe { on: number; sh: number; sv: number; dz: number; rl: number; v: number }

/** Standing on flat water at `speed`, settled 0.3 s, then the stance from 0.2 s and the drive's stick, to `seconds`. */
function ride(stance: Stance, drive: Drive, options: Partial<AttachedRiderOptions> = {}, seconds = 2.5, side = 1, speed = 10) {
  const board = new BoardBody();
  board.place(new Vector3(0, board.shape.centerOfMass.y, 0), new Quaternion(), new Vector3(0, 0, speed));
  const rider = new AttachedRider(board.shape, { phase: 'standing', ...HIS, ...options });
  board.attach(rider);
  const water = new PlaneWater();
  for (let i = 0; i < 18; i += 1) board.step(STEP, water);
  const frames: number[][] = [];
  const probe: Probe[] = [];
  const target: number[] = [];
  for (let n = 0; n < Math.round(seconds / STEP) && rider.attached; n += 1) {
    const t = n * STEP;
    const on = t >= 0.2 ? 1 : 0;
    Object.assign(rider, { steer: stick(drive, t, side), compress: stance === 'compress' ? on : 0, crouch: stance === 'crouch' ? on : 0, snap: stance === 'snap' ? on : 0 });
    board.step(STEP, water);
    frames.push([...board.position.toArray(), ...board.orientation.toArray(), ...board.velocity.toArray(), ...board.angularVelocity.toArray(),
      ...rider.position.toArray(), ...rider.velocity.toArray(), rider.bank.angle, rider.attached ? 1 : 0]);
    probe.push({ ...rider.carveTrimProbe });
    target.push(rider.copTarget.z);
  }
  return { frames, probe, target };
}

const digest = (frames: number[][]): string => createHash('sha256').update(JSON.stringify(frames)).digest('hex').slice(0, 16);
const ARMS: CarveTrim[] = ['f10', 'f15', 'band', 'f15-all'];
const idle = (p: Probe): boolean => p.on === 0 && p.sh === 0 && p.dz === 0;

describe('step 3.8z: weight forward in a carve (`?carveTrim=f10|f15|band|f15-all`)', () => {
  afterEach(() => { vi.unstubAllGlobals(); });

  it('is read only as its four values, off by default and pinned off online', () => {
    for (const v of ARMS) expect(carveTrimSwitch(`?carveTrim=${v}`)).toEqual({ carveTrim: v });
    expect(carveTrimSwitch('?carveTrim=F15')).toEqual({ carveTrim: 'f15' });
    for (const search of ['', '?carveTrim', '?carveTrim=', '?carveTrim=on', '?carveTrim=f20', '?carveTrim=all']) expect(carveTrimSwitch(search), search).toEqual({});
    const conditions = { swell: 'big', tide: 'mid', wind: 'calm', time: 'midday' } as const;
    const settings = physicalSettingsFor('canyon', conditions, { stage: 2, compute: 'cpu' });
    vi.stubGlobal('location', { search: '?canyonWaves=true&carveTrim=band' });
    expect(surfZoneConfigFor(settings, 5, false).carveTrim).toBe('band');
    // An online room's overrides pin it off (`main.ts`).
    expect(surfZoneConfigFor(settings, 5, false, { carveTrim: undefined }).carveTrim).toBeUndefined();
    vi.stubGlobal('location', { search: '?canyonWaves=true' });
    expect(surfZoneConfigFor(settings, 5, false).carveTrim).toBeUndefined();
  });

  it('off: every stance and drive rides as today, frame for frame', () => {
    for (const key of Object.keys(TODAY)) {
      const [stance, drive] = key.split(':') as [Stance, Drive];
      const r = ride(stance, drive);
      expect(digest(r.frames), key).toBe(TODAY[key][0]);
      expect(r.frames.length, key).toBe(TODAY[key][1]);
      expect(r.probe.every(idle), key).toBe(true);
    }
  });

  it('on: a straight ride, every Snap ride, and (but for f15-all) every tall and crouched ride are today\'s, frame for frame', () => {
    for (const arm of ARMS) {
      for (const key of Object.keys(TODAY)) {
        const [stance, drive] = key.split(':') as [Stance, Drive];
        if (!(drive === 'straight' || stance === 'snap' || (arm !== 'f15-all' && stance !== 'compress'))) continue;
        const r = ride(stance, drive, { carveTrim: arm });
        expect(digest(r.frames), `${arm} ${key}`).toBe(TODAY[key][0]);
        expect(r.frames.length, `${arm} ${key}`).toBe(TODAY[key][1]);
        expect(r.probe.every((p) => p.on === 0 && p.sh === 0), `${arm} ${key}`).toBe(true);
      }
    }
  });

  it('on, Compress: today\'s until the rail passes 25° toward the stick; the shift eases in at 1/0.2 s, adds to the trim\'s target, and eases back out once the gate shuts', () => {
    for (const side of [1, -1]) {
      for (const arm of ['f10', 'f15', 'band'] as CarveTrim[]) {
        const today = ride('compress', 'long', {}, 3.5, side);
        const r = ride('compress', 'long', { carveTrim: arm }, 3.5, side);
        const first = r.probe.findIndex((p) => p.on === 1);
        expect(first, `${arm} ${side}`).toBeGreaterThan(30);
        // The gate is the rail toward the stick past 25°, with the stick held.
        for (const [i, p] of r.probe.entries()) {
          const held = Math.abs(stick('long', i * STEP, side)) > 0.05;
          expect(p.on, `${arm} ${side} ${i}`).toBe(held && p.rl > 25 ? 1 : 0);
        }
        // Today's up to and including the frame the gate first opens (the shift acts from the next substep's target).
        expect(digest(r.frames.slice(0, first)), `${arm} ${side}`).toBe(digest(today.frames.slice(0, first)));
        expect(r.probe.slice(0, first).every(idle), `${arm} ${side}`).toBe(true);
        // The share's pace: never more than STEP / 0.2 a frame, and it reaches 1 if the gate stays open 0.2 s.
        for (let i = 1; i < r.probe.length; i += 1) expect(Math.abs(r.probe[i].sh - r.probe[i - 1].sh)).toBeLessThanOrEqual(STEP / 0.2 + 1e-9);
        // The trim's target is today's plus the shift (the trim is not held here, so today's is 0).
        for (const [i, p] of r.probe.entries()) expect(r.target[i], `${arm} ${side} ${i}`).toBeCloseTo(p.sh * p.sv, 12);
        // The shift: the arm's size; band's by the speed, between 0.09 and 0.14 m.
        for (const p of r.probe) {
          if (arm === 'f10') expect(p.sv).toBe(0.1);
          else if (arm === 'f15') expect(p.sv).toBe(0.15);
          else {
            const x = Math.min(1, Math.max(0, p.v - 6));
            expect(p.sv).toBeCloseTo(0.09 + 0.05 * x, 12);
          }
        }
        // Released at 2.0 s: back to today's target within 0.2 s.
        const back = Math.round(2.0 / STEP) + Math.ceil(0.2 / STEP) + 1;
        expect(r.probe.slice(back).every((p) => p.sh === 0 && p.on === 0), `${arm} ${side}`).toBe(true);
        expect(Math.max(...r.probe.map((p) => p.sh)), `${arm} ${side}`).toBeGreaterThan(0.5);
      }
    }
  });

  it('on, f15-all: acts standing tall and crouched too, on the same gate', () => {
    let opened = 0;
    for (const stance of ['none', 'crouch'] as Stance[]) {
      const r = ride(stance, 'long', { carveTrim: 'f15-all' }, 3.5);
      for (const [i, p] of r.probe.entries()) {
        const held = Math.abs(stick('long', i * STEP)) > 0.05;
        expect(p.on).toBe(held && p.rl > 25 ? 1 : 0);
        expect(r.target[i]).toBeCloseTo(p.sh * 0.15, 12);
      }
      if (r.probe.some((p) => p.on === 1)) opened += 1;
    }
    expect(opened).toBeGreaterThan(0);
  });

  it('amendment A, f15-steer: the gate is the stick held while planing (no rail condition), Compress only; today\'s before the stick and off Compress', () => {
    expect(carveTrimSwitch('?carveTrim=f15-steer')).toEqual({ carveTrim: 'f15-steer' });
    for (const key of Object.keys(TODAY)) {
      const [stance, drive] = key.split(':') as [Stance, Drive];
      if (!(drive === 'straight' || stance !== 'compress')) continue;
      const r = ride(stance, drive, { carveTrim: 'f15-steer' });
      expect(digest(r.frames), `f15-steer ${key}`).toBe(TODAY[key][0]);
      expect(r.probe.every((p) => p.on === 0 && p.sh === 0), `f15-steer ${key}`).toBe(true);
    }
    for (const side of [1, -1]) {
      const today = ride('compress', 'turn', {}, 2.5, side);
      const r = ride('compress', 'turn', { carveTrim: 'f15-steer' }, 2.5, side);
      // At 10 m/s on flat water the board planes throughout: the gate is the stick (0.5 s to 1.0 s), from its first frame.
      for (const [i, p] of r.probe.entries()) expect(p.on, `${side} ${i}`).toBe(Math.abs(stick('turn', i * STEP, side)) > 0.05 ? 1 : 0);
      expect(digest(r.frames.slice(0, 30))).toBe(digest(today.frames.slice(0, 30)));
      for (const [i, p] of r.probe.entries()) {
        expect(p.sv).toBe(0.15);
        expect(r.target[i]).toBeCloseTo(p.sh * 0.15, 12);
      }
      expect(Math.max(...r.probe.map((p) => p.sh))).toBe(1);
      const back = 60 + Math.ceil(0.2 / STEP) + 1;
      expect(r.probe.slice(back).every((p) => p.sh === 0)).toBe(true);
    }
  });

  it('on: a fall or a landing drops the share at once; the trim held adds to the shift', () => {
    const board = new BoardBody();
    board.place(new Vector3(0, board.shape.centerOfMass.y, 0), new Quaternion(), new Vector3(0, 0, 10));
    const rider = new AttachedRider(board.shape, { phase: 'standing', ...HIS, carveTrim: 'f15' });
    board.attach(rider);
    const water = new PlaneWater();
    for (let i = 0; i < 18; i += 1) board.step(STEP, water);
    let seen = false;
    for (let n = 0; n < 150 && rider.attached; n += 1) {
      const t = n * STEP;
      Object.assign(rider, { steer: t >= 0.5 && t < 2.0 ? 1 : 0, compress: t >= 0.2 ? 1 : 0, trim: 1 });
      board.step(STEP, water);
      const p = rider.carveTrimProbe;
      if (p.sh > 0) seen = true;
      // The trim held at +1: TRIM_PRESSURE (0.2) × half the feet's span, plus the shift.
      const span = 0.63;
      if (rider.upright && rider.phase === 'standing') expect(rider.copTarget.z).toBeCloseTo((0.2 * span) / 2 + p.sh * p.sv, 6);
      else expect(p.sh).toBe(0);
    }
    expect(seen).toBe(true);
  });
});
