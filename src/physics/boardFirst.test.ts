import { createHash } from 'node:crypto';
import { Quaternion, Vector3 } from 'three';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { boardFirstSwitch, surfZoneConfigFor } from '../game/PhysicalMode';
import { physicalSettingsFor } from '../game/SurfConditions';
import { AttachedRider, BOARD_FIRST_CAP, BOARD_FIRST_CROSS, type AttachedRiderOptions } from './AttachedRider';
import { BoardBody } from './BoardBody';
import { PlaneWater } from './PlaneWater';
import { CONTROL_STEP } from './predictiveBalance';

const STEP = 1 / 60;
/** His address's rider options with the braced legs (`?rider=new&feltFrame=deck&riderBody=two&stanceReach=keep&deepen=on&plantFloor=6&flows=three&legTwist=braced`). */
const HIS: AttachedRiderOptions = { rider: 'new', feltFrame: 'deck', riderBody: 'two', stanceReach: 'keep', deepen: 'on', plantFloor: '6', flows: 'three', legTwist: 'braced' };
type Stance = 'none' | 'compress' | 'crouch' | 'snap';
type Drive = 'straight' | 'turn' | 'rev' | 'revR';
type Arm = 'hips' | 'feet' | 'pace';

/**
 * Today's rides, recorded at `525646bb` (the brief, before any line of 3.8p's code): the digest of every frame below and
 * the frame count. Flat water at 10 m/s; the stance from 0.2 s; `turn` the full stick from 0.5 s for 0.5 s; `rev` the same
 * and then the other side for 0.5 s (`revR` right first); `straight` no stick; to 2.5 s or the fall.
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

interface Probe { on: number; ft: number; pc: number; tk: number; sd: number; end: number; n: number }

/**
 * Standing on flat water at 10 m/s, settled 0.3 s, then the stance from 0.2 s and the drive's stick, to `seconds`. Each
 * frame: the board's pose and motion, the body's centre, velocity and bank, attached; beside them the read-out, the
 * twist's and the ankle's commands sent and held, and the board's yaw rate about the world's up (+ the nose to the left).
 */
function ride(stance: Stance, drive: Drive, options: Partial<AttachedRiderOptions> = {}, seconds = 2.5, gap = 0) {
  const board = new BoardBody();
  board.place(new Vector3(0, board.shape.centerOfMass.y, 0), new Quaternion(), new Vector3(0, 0, 10));
  const rider = new AttachedRider(board.shape, { phase: 'standing', ...HIS, ...options });
  board.attach(rider);
  const water = new PlaneWater();
  for (let i = 0; i < 18; i += 1) board.step(STEP, water);
  const frames: number[][] = [];
  const probe: Probe[] = [];
  const sent: number[][] = [];
  const held: number[][] = [];
  const yaw: number[] = [];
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
    probe.push({ ...rider.boardFirstProbe });
    const r = rider as unknown as { predictor: { sent: number[]; held: number[] } };
    sent.push([r.predictor.sent[0], r.predictor.sent[1]]);
    held.push([r.predictor.held[0], r.predictor.held[1]]);
    yaw.push(board.angularVelocity.y);
  }
  return { frames, probe, sent, held, yaw, reversal };
}

const digest = (frames: number[][]): string => createHash('sha256').update(JSON.stringify(frames)).digest('hex').slice(0, 16);
const ARMS: Arm[] = ['hips', 'feet', 'pace'];

describe('step 3.8p: the board-first reversal (`?boardFirst=hips|feet|pace`)', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('is read only as its three values, off by default and pinned off online', () => {
    for (const v of ARMS) expect(boardFirstSwitch(`?boardFirst=${v}`)).toEqual({ boardFirst: v });
    expect(boardFirstSwitch('?boardFirst=HIPS')).toEqual({ boardFirst: 'hips' });
    for (const search of ['', '?boardFirst', '?boardFirst=', '?boardFirst=on', '?boardFirst=1', '?boardFirst=r1']) expect(boardFirstSwitch(search), search).toEqual({});
    const conditions = { swell: 'big', tide: 'mid', wind: 'calm', time: 'midday' } as const;
    const settings = physicalSettingsFor('canyon', conditions, { stage: 2, compute: 'cpu' });
    vi.stubGlobal('location', { search: '?canyonWaves=true&boardFirst=feet' });
    expect(surfZoneConfigFor(settings, 5, false).boardFirst).toBe('feet');
    // An online room's overrides pin it off (`main.ts`).
    expect(surfZoneConfigFor(settings, 5, false, { boardFirst: undefined }).boardFirst).toBeUndefined();
    vi.stubGlobal('location', { search: '?canyonWaves=true' });
    expect(surfZoneConfigFor(settings, 5, false).boardFirst).toBeUndefined();
  });

  it('off: every stance and drive rides as today, frame for frame', () => {
    for (const key of Object.keys(TODAY)) {
      const [stance, drive] = key.split(':') as [Stance, Drive];
      const r = ride(stance, drive);
      expect(digest(r.frames), key).toBe(TODAY[key][0]);
      expect(r.frames.length, key).toBe(TODAY[key][1]);
      expect(r.probe.every((p) => p.n === 0 && p.on === 0)).toBe(true);
      expect(r.held.every((h) => Number.isNaN(h[0]) && Number.isNaN(h[1]))).toBe(true);
    }
  });

  it('on: a straight ride, a single turn and every Snap ride are today\'s, frame for frame, and nothing opens', () => {
    for (const arm of ARMS) {
      for (const key of Object.keys(TODAY)) {
        const [stance, drive] = key.split(':') as [Stance, Drive];
        if (!(drive === 'straight' || drive === 'turn' || stance === 'snap')) continue;
        const r = ride(stance, drive, { boardFirst: arm });
        expect(digest(r.frames), `${arm} ${key}`).toBe(TODAY[key][0]);
        expect(r.frames.length).toBe(TODAY[key][1]);
        expect(r.probe.every((p) => p.n === 0 && p.on === 0 && p.pc === 0), `${arm} ${key}`).toBe(true);
      }
    }
  });

  it('on: a reversal is today\'s up to the stick\'s reversal, then the window holds the hips the new way at the limit, and shuts by the cap', () => {
    const cap = Math.round(BOARD_FIRST_CAP / CONTROL_STEP);
    for (const arm of ARMS) {
      for (const stance of ['none', 'compress', 'crouch'] as Stance[]) {
        for (const drive of ['rev', 'revR'] as Drive[]) {
          const today = ride(stance, drive);
          const r = ride(stance, drive, { boardFirst: arm });
          const at = r.reversal;
          expect(at, `${arm} ${stance}:${drive}`).toBe(60);
          // Frame for frame today's until the frame the reversed stick is first read.
          expect(digest(r.frames.slice(0, at)), `${arm} ${stance}:${drive}`).toBe(digest(today.frames.slice(0, at)));
          expect(digest(r.frames), `${arm} ${stance}:${drive}`).not.toBe(TODAY[`${stance}:${drive}`][0]);
          const s = drive === 'rev' ? -1 : 1; // the new side, the rider's sign
          const open = r.probe.map((p, i) => (p.on ? i : -1)).filter((i) => i >= 0);
          expect(open.length).toBeGreaterThan(0);
          expect(open[0]).toBe(at);
          expect(open.length).toBeLessThanOrEqual(cap);
          expect(r.probe[at].sd).toBe(s);
          expect(r.probe[r.probe.length - 1].n).toBe(1);
          for (const i of open) {
            // The twist's command, the model's sign: −s × the limit (≤ 100 N·m); its reaction yaws the board the new way.
            expect(Math.sign(r.sent[i][1])).toBe(-s);
            expect(Math.abs(r.held[i][1])).toBeLessThanOrEqual(100);
            expect(Math.abs(r.sent[i][1])).toBeCloseTo(Math.abs(r.held[i][1]), 9);
            if (arm === 'hips') expect(Number.isNaN(r.held[i][0])).toBe(true);
            if (r.probe[i].ft) expect(r.sent[i][0]).toBeCloseTo(s * 0.25, 9);
          }
          // Shut, the controller's own loop.
          const after = open[open.length - 1] + 1;
          if (after < r.held.length) expect(Number.isNaN(r.held[after][1])).toBe(true);
          if (arm !== 'hips') expect(r.probe.some((p) => p.ft === 1), `${arm} ${stance}:${drive}`).toBe(true);
          if (arm === 'pace') expect(r.probe[at].pc).toBe(1);
          else expect(r.probe.every((p) => p.pc === 0)).toBe(true);
        }
      }
    }
  });

  it('on: the hips yaw the board the new way in the window (Compress, both sides)', () => {
    for (const drive of ['rev', 'revR'] as Drive[]) {
      const s = drive === 'rev' ? -1 : 1;
      const today = ride('compress', drive);
      const r = ride('compress', drive, { boardFirst: 'hips' });
      const at = r.reversal;
      // Four ticks in, the board's yaw rate is further the new way than today's (world up, + the nose toward the board's +x).
      expect(s * (r.yaw[at + 4] - today.yaw[at + 4])).toBeGreaterThan(0.1);
    }
  });

  it('on: a release, then the other side after more than BOARD_FIRST_CROSS centred, is not a reversal', () => {
    const late = ride('compress', 'rev', { boardFirst: 'hips' }, 2.5, BOARD_FIRST_CROSS + 0.1);
    expect(late.probe.every((p) => p.n === 0 && p.on === 0)).toBe(true);
    const lateToday = ride('compress', 'rev', {}, 2.5, BOARD_FIRST_CROSS + 0.1);
    expect(digest(late.frames)).toBe(digest(lateToday.frames));
    const soon = ride('compress', 'rev', { boardFirst: 'hips' }, 2.5, BOARD_FIRST_CROSS - 0.1);
    expect(soon.probe[soon.probe.length - 1].n).toBe(1);
  });
});
