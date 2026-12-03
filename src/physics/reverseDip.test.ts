import { createHash } from 'node:crypto';
import { Quaternion, Vector3 } from 'three';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { reverseDipSwitch, surfZoneConfigFor } from '../game/PhysicalMode';
import { physicalSettingsFor } from '../game/SurfConditions';
import { AttachedRider, BOARD_FIRST_CROSS, type AttachedRiderOptions } from './AttachedRider';
import { BoardBody } from './BoardBody';
import { PlaneWater } from './PlaneWater';

const STEP = 1 / 60;
/** His address's rider options with the braced legs (`?rider=new&feltFrame=deck&riderBody=two&stanceReach=keep&deepen=on&plantFloor=6&flows=three&legTwist=braced`). */
const HIS: AttachedRiderOptions = { rider: 'new', feltFrame: 'deck', riderBody: 'two', stanceReach: 'keep', deepen: 'on', plantFloor: '6', flows: 'three', legTwist: 'braced' };
type Stance = 'none' | 'compress' | 'crouch' | 'snap';
type Drive = 'straight' | 'turn' | 'rev' | 'revR';
type Arm = 'sink' | 'sink-pace' | 'up-pace';

/**
 * Today's rides, recorded at `525646bb` (3.8p's brief, before any line of 3.8p's code; `boardFirst.test.ts`'s table): the
 * digest of every frame below and the frame count. Flat water at 10 m/s; the stance from 0.2 s; `turn` the full stick from
 * 0.5 s for 0.5 s; `rev` the same and then the other side for 0.5 s (`revR` right first); `straight` no stick; to 2.5 s or
 * the fall.
 */
const TODAY: Record<string, [string, number]> = {
  'none:straight': ['2e5a37783dcf8bb3', 150], 'none:turn': ['e7f78076f8112123', 129], 'none:rev': ['def5af67b4a096dd', 129], 'none:revR': ['28a7c8f3b92c5798', 129],
  'compress:straight': ['b0dc9410b91497b2', 150], 'compress:turn': ['aca71d998ca6a679', 150], 'compress:rev': ['96aa8e7900e1b3ca', 150], 'compress:revR': ['63ce2c41732ff515', 150],
  'crouch:straight': ['f7d5731a6127412c', 150], 'crouch:turn': ['fada177d90b9e041', 150], 'crouch:rev': ['52b6c922b9329fe6', 150], 'crouch:revR': ['073c8dfc0f0df39e', 150],
  'snap:straight': ['22b08d5f023042a1', 150], 'snap:turn': ['13289817c5754de0', 130], 'snap:rev': ['8a8cb20fe8b2e082', 150], 'snap:revR': ['b417d3f5a5b8a365', 150],
};

/** The stick on each frame: a turn +1 from 0.5 s for 0.5 s; a reversal the same, then the other side for 0.5 s after `gap` s centred. */
function stick(drive: Drive, t: number, gap = 0): number {
  if (drive === 'straight') return 0;
  const first = drive === 'revR' ? -1 : 1;
  if (t >= 0.5 && t < 1.0) return first;
  if ((drive === 'rev' || drive === 'revR') && t >= 1.0 + gap && t < 1.5 + gap) return -first;
  return 0;
}

interface Probe { n: number; sd: number; sh: number; low: number; tg: number; up: number; pc: number }

/** Standing on flat water at 10 m/s, settled 0.3 s, then the stance from 0.2 s and the drive's stick, to `seconds`. */
function ride(stance: Stance, drive: Drive, options: Partial<AttachedRiderOptions> = {}, seconds = 2.5, gap = 0) {
  const board = new BoardBody();
  board.place(new Vector3(0, board.shape.centerOfMass.y, 0), new Quaternion(), new Vector3(0, 0, 10));
  const rider = new AttachedRider(board.shape, { phase: 'standing', ...HIS, ...options });
  board.attach(rider);
  const water = new PlaneWater();
  for (let i = 0; i < 18; i += 1) board.step(STEP, water);
  const frames: number[][] = [];
  const probe: Probe[] = [];
  const held: number[] = [];
  let reversal = -1;
  let last = 0;
  for (let n = 0; n < Math.round(seconds / STEP) && rider.attached; n += 1) {
    const t = n * STEP;
    const steer = stick(drive, t, gap);
    if (reversal < 0 && steer !== 0 && last !== 0 && steer === -last) reversal = n;
    if (steer !== 0) last = steer;
    const on = t >= 0.2 ? 1 : 0;
    Object.assign(rider, { steer, compress: stance === 'compress' ? on : 0, crouch: stance === 'crouch' ? on : 0, snap: stance === 'snap' ? on : 0 });
    board.step(STEP, water);
    frames.push([...board.position.toArray(), ...board.orientation.toArray(), ...board.velocity.toArray(), ...board.angularVelocity.toArray(),
      ...rider.position.toArray(), ...rider.velocity.toArray(), rider.bank.angle, rider.attached ? 1 : 0]);
    probe.push({ ...rider.reverseDipProbe });
    held.push((rider as unknown as { heldDepth: number }).heldDepth);
  }
  return { frames, probe, held, reversal };
}

const digest = (frames: number[][]): string => createHash('sha256').update(JSON.stringify(frames)).digest('hex').slice(0, 16);
const ARMS: Arm[] = ['sink', 'sink-pace', 'up-pace'];
const idle = (p: Probe): boolean => p.n === 0 && p.sh === 0 && p.up === 0 && p.pc === 0;

describe('step 3.8r: the reverse turn through the body (`?reverseDip=sink|sink-pace|up-pace`)', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('is read only as its three values, off by default and pinned off online', () => {
    for (const v of ARMS) expect(reverseDipSwitch(`?reverseDip=${v}`)).toEqual({ reverseDip: v });
    expect(reverseDipSwitch('?reverseDip=SINK')).toEqual({ reverseDip: 'sink' });
    for (const search of ['', '?reverseDip', '?reverseDip=', '?reverseDip=on', '?reverseDip=up', '?reverseDip=v1']) expect(reverseDipSwitch(search), search).toEqual({});
    const conditions = { swell: 'big', tide: 'mid', wind: 'calm', time: 'midday' } as const;
    const settings = physicalSettingsFor('canyon', conditions, { stage: 2, compute: 'cpu' });
    vi.stubGlobal('location', { search: '?canyonWaves=true&reverseDip=sink-pace' });
    expect(surfZoneConfigFor(settings, 5, false).reverseDip).toBe('sink-pace');
    // An online room's overrides pin it off (`main.ts`).
    expect(surfZoneConfigFor(settings, 5, false, { reverseDip: undefined }).reverseDip).toBeUndefined();
    vi.stubGlobal('location', { search: '?canyonWaves=true' });
    expect(surfZoneConfigFor(settings, 5, false).reverseDip).toBeUndefined();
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

  it('on: a straight ride, a single turn and every Snap ride are today\'s, frame for frame, and nothing fires', () => {
    for (const arm of ARMS) {
      for (const key of Object.keys(TODAY)) {
        const [stance, drive] = key.split(':') as [Stance, Drive];
        if (!(drive === 'straight' || drive === 'turn' || stance === 'snap')) continue;
        const r = ride(stance, drive, { reverseDip: arm });
        expect(digest(r.frames), `${arm} ${key}`).toBe(TODAY[key][0]);
        expect(r.frames.length).toBe(TODAY[key][1]);
        expect(r.probe.every(idle), `${arm} ${key}`).toBe(true);
      }
    }
  });

  it('on: a reversal is today\'s up to the reversed stick; then each arm does its part, and the sink never stands him above his stance', () => {
    for (const arm of ARMS) {
      for (const stance of ['none', 'compress', 'crouch'] as Stance[]) {
        for (const drive of ['rev', 'revR'] as Drive[]) {
          const key = `${stance}:${drive}`;
          const today = ride(stance, drive);
          const r = ride(stance, drive, { reverseDip: arm });
          const at = r.reversal;
          expect(at, `${arm} ${key}`).toBe(60);
          expect(digest(r.frames.slice(0, at)), `${arm} ${key}`).toBe(digest(today.frames.slice(0, at)));
          expect(r.probe.slice(0, at).every(idle), `${arm} ${key}`).toBe(true);
          expect(r.probe[at].n, `${arm} ${key}`).toBe(1);
          expect(r.probe[at].sd).toBe(drive === 'rev' ? -1 : 1);
          // The doubled pace: from the reversal with `sink-pace` and `up-pace`, never with `sink`.
          if (arm === 'sink') expect(r.probe.every((p) => p.pc === 0)).toBe(true);
          else expect(r.probe[at].pc, `${arm} ${key}`).toBe(1);
          const sink = arm !== 'up-pace';
          const dipping = r.probe.map((p, i) => (p.sh > 0 ? i : -1)).filter((i) => i >= 0);
          if (sink && stance !== 'crouch') {
            // The half rung below the stance held: tall to 0.15 m, Compress to 0.375 m.
            expect(dipping.length, `${arm} ${key}`).toBeGreaterThan(0);
            expect(dipping[0]).toBe(at);
            expect(r.probe[at].low).toBeCloseTo(stance === 'compress' ? 0.375 : 0.15, 9);
            // Rule 12: the legs' target never above the stance held (Compress 0.30 m, tall 0).
            const stanceHeld = stance === 'compress' ? 0.3 : 0;
            for (let i = at + 1; i < r.probe.length; i += 1) if (r.probe[i].sh > 0) expect(r.probe[i].tg, `${arm} ${key} ${i}`).toBeGreaterThanOrEqual(stanceHeld - 1e-9);
            expect(digest(r.frames), `${arm} ${key}`).not.toBe(TODAY[key][0]);
          } else {
            // The tuck has no rung below it; and `up-pace` never sinks.
            expect(dipping.length, `${arm} ${key}`).toBe(0);
          }
          // The let-go: only `up-pace`, only with Compress held, for TURN_DIP_RISE (0.25 s) from the reversal.
          const up = r.probe.filter((p) => p.up === 1).length;
          if (arm === 'up-pace' && stance === 'compress') {
            expect(r.probe[at].up).toBe(1);
            expect(Math.abs(up * STEP - 0.25), `${arm} ${key}`).toBeLessThanOrEqual(STEP + 1e-9);
          } else expect(up, `${arm} ${key}`).toBe(0);
          // `sink` standing in the tuck does nothing at all.
          if (arm === 'sink' && stance === 'crouch') expect(digest(r.frames), key).toBe(TODAY[key][0]);
        }
      }
    }
  });

  it('on: the sink comes back to the stance held, and ends', () => {
    const r = ride('compress', 'rev', { reverseDip: 'sink' }, 3.5);
    const last = r.probe[r.probe.length - 1];
    expect(r.frames.length).toBeGreaterThan(Math.round(2.6 / STEP));
    expect(last.sh).toBe(0);
    expect(last.low).toBe(0);
  });

  it('on: a release, then the other side after more than BOARD_FIRST_CROSS centred, is not a reversal', () => {
    for (const arm of ARMS) {
      const late = ride('compress', 'rev', { reverseDip: arm }, 2.5, BOARD_FIRST_CROSS + 0.1);
      expect(late.probe.every(idle), arm).toBe(true);
      const lateToday = ride('compress', 'rev', {}, 2.5, BOARD_FIRST_CROSS + 0.1);
      expect(digest(late.frames), arm).toBe(digest(lateToday.frames));
      const soon = ride('compress', 'rev', { reverseDip: arm }, 2.5, BOARD_FIRST_CROSS - 0.1);
      expect(soon.probe[soon.probe.length - 1].n, arm).toBe(1);
    }
  });
});

describe('step 3.8t: the reverse turn in Compress only (`?reverseDip=sink-pace-compress`)', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('is read as its value, off by default and pinned off online', () => {
    expect(reverseDipSwitch('?reverseDip=sink-pace-compress')).toEqual({ reverseDip: 'sink-pace-compress' });
    expect(reverseDipSwitch('?reverseDip=SINK-PACE-COMPRESS')).toEqual({ reverseDip: 'sink-pace-compress' });
    for (const search of ['?reverseDip=compress', '?reverseDip=sink-compress', '?reverseDip=sink-pace-crouch']) expect(reverseDipSwitch(search), search).toEqual({});
    const conditions = { swell: 'big', tide: 'mid', wind: 'calm', time: 'midday' } as const;
    const settings = physicalSettingsFor('canyon', conditions, { stage: 2, compute: 'cpu' });
    vi.stubGlobal('location', { search: '?canyonWaves=true&reverseDip=sink-pace-compress' });
    expect(surfZoneConfigFor(settings, 5, false).reverseDip).toBe('sink-pace-compress');
    expect(surfZoneConfigFor(settings, 5, false, { reverseDip: undefined }).reverseDip).toBeUndefined();
  });

  it('a straight ride, a single turn and every Snap ride are today\'s, frame for frame, and nothing fires', () => {
    for (const key of Object.keys(TODAY)) {
      const [stance, drive] = key.split(':') as [Stance, Drive];
      if (!(drive === 'straight' || drive === 'turn' || stance === 'snap')) continue;
      const r = ride(stance, drive, { reverseDip: 'sink-pace-compress' });
      expect(digest(r.frames), key).toBe(TODAY[key][0]);
      expect(r.frames.length, key).toBe(TODAY[key][1]);
      expect(r.probe.every(idle), key).toBe(true);
    }
  });

  it('the gate: a Compress reversal is V2\'s (`sink-pace`) frame for frame; a tall or crouch reversal is today\'s, frame for frame', () => {
    for (const stance of ['none', 'compress', 'crouch'] as Stance[]) {
      for (const drive of ['rev', 'revR'] as Drive[]) {
        const key = `${stance}:${drive}`;
        const r = ride(stance, drive, { reverseDip: 'sink-pace-compress' }, 3.5);
        const at = r.reversal;
        expect(at, key).toBe(60);
        // The trigger sees the reversal in every stance (the count), whatever the gate.
        expect(r.probe[at].n, key).toBe(1);
        if (stance === 'compress') {
          const v2 = ride(stance, drive, { reverseDip: 'sink-pace' }, 3.5);
          expect(digest(r.frames), key).toBe(digest(v2.frames));
          expect(r.frames.length, key).toBe(v2.frames.length);
          expect(r.probe, key).toEqual(v2.probe);
          expect(r.probe[at].pc, key).toBe(1);
          expect(r.probe[at].sh, key).toBe(1);
          expect(digest(r.frames), key).not.toBe(digest(ride(stance, drive, {}, 3.5).frames));
        } else {
          const today = ride(stance, drive, {}, 3.5);
          expect(digest(r.frames), key).toBe(digest(today.frames));
          expect(r.frames.length, key).toBe(today.frames.length);
          // No sink, no doubled pace, no let-go on any frame.
          expect(r.probe.every((p) => p.sh === 0 && p.pc === 0 && p.up === 0 && p.low === 0), key).toBe(true);
        }
      }
    }
  });
});
