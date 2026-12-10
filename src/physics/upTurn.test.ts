import { createHash } from 'node:crypto';
import { Quaternion, Vector3 } from 'three';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { surfZoneConfigFor, upTurnSwitch } from '../game/PhysicalMode';
import { physicalSettingsFor } from '../game/SurfConditions';
import {
  AttachedRider, UP_TURN_CEIL_HIGH, UP_TURN_CEIL_LOW, UP_TURN_RAIL_MARGIN, UP_TURN_SPEED_FLOOR, upTurnCeiling, upTurnSpeedScale,
  type AttachedRiderOptions,
} from './AttachedRider';
import { BoardBody } from './BoardBody';
import { PlaneWater } from './PlaneWater';

const STEP = 1 / 60;
const DEG = 180 / Math.PI;
/** His address's rider options with the braced legs (`hipLead.test.ts`'s). */
const HIS: AttachedRiderOptions = { rider: 'new', feltFrame: 'deck', riderBody: 'two', stanceReach: 'keep', deepen: 'on', plantFloor: '6', flows: 'three', legTwist: 'braced' };
type Stance = 'none' | 'compress' | 'crouch' | 'snap';
type Drive = 'straight' | 'turn' | 'rev' | 'revR';

/** Today's rides (`hipLead.test.ts`'s table, recorded at `525646bb`): the digest of every frame and the frame count. */
const TODAY: Record<string, [string, number]> = {
  'none:straight': ['2e5a37783dcf8bb3', 150], 'none:turn': ['e7f78076f8112123', 129], 'none:rev': ['def5af67b4a096dd', 129], 'none:revR': ['28a7c8f3b92c5798', 129],
  'compress:straight': ['b0dc9410b91497b2', 150], 'compress:turn': ['aca71d998ca6a679', 150], 'compress:rev': ['96aa8e7900e1b3ca', 150], 'compress:revR': ['63ce2c41732ff515', 150],
  'crouch:straight': ['f7d5731a6127412c', 150], 'crouch:turn': ['fada177d90b9e041', 150], 'crouch:rev': ['52b6c922b9329fe6', 150], 'crouch:revR': ['073c8dfc0f0df39e', 150],
  'snap:straight': ['22b08d5f023042a1', 150], 'snap:turn': ['13289817c5754de0', 130], 'snap:rev': ['8a8cb20fe8b2e082', 150], 'snap:revR': ['b417d3f5a5b8a365', 150],
};

/** The stick on each frame: a turn +1 from 0.5 s for 0.5 s; a reversal the same, then the other side for 0.5 s. */
function stick(drive: Drive, t: number): number {
  if (drive === 'straight') return 0;
  const first = drive === 'revR' ? -1 : 1;
  if (t >= 0.5 && t < 1.0) return first;
  if ((drive === 'rev' || drive === 'revR') && t >= 1.0 && t < 1.5) return -first;
  return 0;
}

interface Probe { act: number; n: number; base: number; k: number; cap: number; v: number }

/** `hipLead.test.ts`'s bench: standing on flat water at `speed` m/s, settled 0.3 s, then the stance from 0.2 s and the drive. */
function ride(stance: Stance, drive: Drive, options: Partial<AttachedRiderOptions> = {}, speed = 10, seconds = 2.5) {
  const board = new BoardBody();
  board.place(new Vector3(0, board.shape.centerOfMass.y, 0), new Quaternion(), new Vector3(0, 0, speed));
  const rider = new AttachedRider(board.shape, { phase: 'standing', ...HIS, ...options });
  board.attach(rider);
  const water = new PlaneWater();
  for (let i = 0; i < 18; i += 1) board.step(STEP, water);
  const frames: number[][] = [];
  const probe: Probe[] = [];
  for (let n = 0; n < Math.round(seconds / STEP) && rider.attached; n += 1) {
    const t = n * STEP;
    const on = t >= 0.2 ? 1 : 0;
    Object.assign(rider, { steer: stick(drive, t), compress: stance === 'compress' ? on : 0, crouch: stance === 'crouch' ? on : 0, snap: stance === 'snap' ? on : 0 });
    board.step(STEP, water);
    frames.push([...board.position.toArray(), ...board.orientation.toArray(), ...board.velocity.toArray(), ...board.angularVelocity.toArray(),
      ...rider.position.toArray(), ...rider.velocity.toArray(), rider.bank.angle, rider.attached ? 1 : 0]);
    probe.push({ ...rider.upTurnProbe });
  }
  return { frames, probe };
}

const digest = (frames: number[][]): string => createHash('sha256').update(JSON.stringify(frames)).digest('hex').slice(0, 16);

describe('step 3.9q: the up turn\'s rail and lean (`?upTurn=rail|speed|ceiling`)', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('is read only as its three values, off by default and pinned off online', () => {
    for (const v of ['rail', 'speed', 'ceiling'] as const) {
      expect(upTurnSwitch(`?upTurn=${v}`)).toEqual({ upTurn: v });
      expect(upTurnSwitch(`?upTurn=${v.toUpperCase()}`)).toEqual({ upTurn: v });
    }
    for (const search of ['', '?upTurn', '?upTurn=', '?upTurn=on', '?upTurn=pace', '?upTurn=push']) expect(upTurnSwitch(search), search).toEqual({});
    const conditions = { swell: 'big', tide: 'mid', wind: 'calm', time: 'midday' } as const;
    const settings = physicalSettingsFor('canyon', conditions, { stage: 2, compute: 'cpu' });
    vi.stubGlobal('location', { search: '?canyonWaves=true&upTurn=rail' });
    expect(surfZoneConfigFor(settings, 5, false).upTurn).toBe('rail');
    // An online room's overrides pin it off (`main.ts`).
    expect(surfZoneConfigFor(settings, 5, false, { upTurn: undefined }).upTurn).toBeUndefined();
    vi.stubGlobal('location', { search: '?canyonWaves=true' });
    expect(surfZoneConfigFor(settings, 5, false).upTurn).toBeUndefined();
  });

  it('the speed\'s scale and the ceiling, as registered', () => {
    expect(upTurnSpeedScale(0)).toBe(1);
    expect(upTurnSpeedScale(10)).toBe(1);
    expect(upTurnSpeedScale(11)).toBeCloseTo(0.65, 12);
    expect(upTurnSpeedScale(12)).toBeCloseTo(UP_TURN_SPEED_FLOOR, 12);
    expect(upTurnSpeedScale(20)).toBeCloseTo(UP_TURN_SPEED_FLOOR, 12);
    expect(upTurnSpeedScale(Number.NaN)).toBe(1);
    expect(upTurnCeiling(5)).toBe(UP_TURN_CEIL_HIGH);
    expect(upTurnCeiling(9)).toBe(UP_TURN_CEIL_HIGH);
    expect(upTurnCeiling(10.5) * DEG).toBeCloseTo(46, 10);
    expect(upTurnCeiling(12)).toBeCloseTo(UP_TURN_CEIL_LOW, 12);
    expect(upTurnCeiling(30)).toBeCloseTo(UP_TURN_CEIL_LOW, 12);
    expect(UP_TURN_RAIL_MARGIN * DEG).toBeCloseTo(2, 12);
  });

  it('off: every stance and drive rides as today, frame for frame, and the read-out stays idle', () => {
    for (const key of Object.keys(TODAY)) {
      const [stance, drive] = key.split(':') as [Stance, Drive];
      const r = ride(stance, drive);
      expect(digest(r.frames), key).toBe(TODAY[key][0]);
      expect(r.frames.length, key).toBe(TODAY[key][1]);
      expect(r.probe.every((p) => p.act === 0 && p.n === 0 && p.v === 0), key).toBe(true);
    }
  });

  it('rail: every straight ride is today\'s, frame for frame, and never latches', () => {
    for (const stance of ['none', 'compress', 'crouch', 'snap'] as Stance[]) {
      const r = ride(stance, 'straight', { upTurn: 'rail' });
      expect(digest(r.frames), stance).toBe(TODAY[`${stance}:straight`][0]);
      expect(r.probe.every((p) => p.act === 0 && p.n === 0), stance).toBe(true);
    }
  });

  it('rail: one latch a press, the cap acting only after it', () => {
    for (const drive of ['turn', 'rev'] as Drive[]) {
      const r = ride('compress', drive, { upTurn: 'rail' }, 12);
      const last = r.probe[r.probe.length - 1];
      expect(last.n, drive).toBeGreaterThanOrEqual(1);
      expect(last.n, drive).toBeLessThanOrEqual(drive === 'turn' ? 1 : 2);
      const first = r.probe.findIndex((p) => p.n > 0);
      expect(first, drive).toBeGreaterThanOrEqual(30);
      expect(r.probe.slice(0, first).every((p) => p.act === 0), drive).toBe(true);
    }
  });

  it('speed and ceiling: at 8 m/s every ride is off\'s, frame for frame; at 12 m/s each acts', () => {
    for (const arm of ['speed', 'ceiling'] as const) {
      for (const key of ['none:turn', 'compress:turn', 'compress:rev', 'crouch:straight']) {
        const [stance, drive] = key.split(':') as [Stance, Drive];
        expect(digest(ride(stance, drive, { upTurn: arm }, 8).frames), `${arm} ${key}`).toBe(digest(ride(stance, drive, {}, 8).frames));
      }
    }
    const fast = ride('compress', 'turn', { upTurn: 'speed' }, 12);
    expect(fast.probe.some((p) => p.act === 1 && p.k < 1)).toBe(true);
    const ceil = ride('compress', 'turn', { upTurn: 'ceiling' }, 12);
    expect(ceil.probe.some((p) => p.v > 9 && p.cap < 50)).toBe(true);
  });
});
