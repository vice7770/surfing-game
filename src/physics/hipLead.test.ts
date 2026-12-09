import { createHash } from 'node:crypto';
import { Quaternion, Vector3 } from 'three';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { hipLeadSwitch, surfZoneConfigFor } from '../game/PhysicalMode';
import { physicalSettingsFor } from '../game/SurfConditions';
import { AttachedRider, BOARD_FIRST_CROSS, HIP_LEAD_TIME, HIP_LEAD_TORQUE, type AttachedRiderOptions } from './AttachedRider';
import { BoardBody } from './BoardBody';
import { PlaneWater } from './PlaneWater';
import { WOBBLE } from './wobbleKnobs';

const STEP = 1 / 60;
/** His address's rider options with the braced legs (`entryPace.test.ts`'s). */
const HIS: AttachedRiderOptions = { rider: 'new', feltFrame: 'deck', riderBody: 'two', stanceReach: 'keep', deepen: 'on', plantFloor: '6', flows: 'three', legTwist: 'braced' };
type Stance = 'none' | 'compress' | 'crouch' | 'snap';
type Drive = 'straight' | 'turn' | 'rev' | 'revR';

/** Today's rides (`entryPace.test.ts`'s table, recorded at `525646bb`): the digest of every frame and the frame count. */
const TODAY: Record<string, [string, number]> = {
  'none:straight': ['2e5a37783dcf8bb3', 150], 'none:turn': ['e7f78076f8112123', 129], 'none:rev': ['def5af67b4a096dd', 129], 'none:revR': ['28a7c8f3b92c5798', 129],
  'compress:straight': ['b0dc9410b91497b2', 150], 'compress:turn': ['aca71d998ca6a679', 150], 'compress:rev': ['96aa8e7900e1b3ca', 150], 'compress:revR': ['63ce2c41732ff515', 150],
  'crouch:straight': ['f7d5731a6127412c', 150], 'crouch:turn': ['fada177d90b9e041', 150], 'crouch:rev': ['52b6c922b9329fe6', 150], 'crouch:revR': ['073c8dfc0f0df39e', 150],
  'snap:straight': ['22b08d5f023042a1', 150], 'snap:turn': ['13289817c5754de0', 130], 'snap:rev': ['8a8cb20fe8b2e082', 150], 'snap:revR': ['b417d3f5a5b8a365', 150],
};
const ONSET = 30;

/** The stick on each frame: a turn +1 from 0.5 s for 0.5 s; a reversal the same, then the other side for 0.5 s after `gap` s centred. */
function stick(drive: Drive, t: number, gap = 0): number {
  if (drive === 'straight') return 0;
  const first = drive === 'revR' ? -1 : 1;
  if (t >= 0.5 && t < 1.0) return first;
  if ((drive === 'rev' || drive === 'revR') && t >= 1.0 + gap && t < 1.5 + gap) return -first;
  return 0;
}

interface Probe { n: number; on: number; ck: number; dm: number; ac: number }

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
  for (let n = 0; n < Math.round(seconds / STEP) && rider.attached; n += 1) {
    const t = n * STEP;
    const on = t >= 0.2 ? 1 : 0;
    Object.assign(rider, { steer: stick(drive, t, gap), compress: stance === 'compress' ? on : 0, crouch: stance === 'crouch' ? on : 0, snap: stance === 'snap' ? on : 0 });
    board.step(STEP, water);
    frames.push([...board.position.toArray(), ...board.orientation.toArray(), ...board.velocity.toArray(), ...board.angularVelocity.toArray(),
      ...rider.position.toArray(), ...rider.velocity.toArray(), rider.bank.angle, rider.attached ? 1 : 0]);
    probe.push({ ...rider.hipLeadProbe });
  }
  return { frames, probe };
}

const digest = (frames: number[][]): string => createHash('sha256').update(JSON.stringify(frames)).digest('hex').slice(0, 16);
const idle = (p: Probe): boolean => p.n === 0 && p.on === 0 && p.dm === 0;
const ON: Partial<AttachedRiderOptions> = { hipLead: 'compress' };

describe('step 3.9l: the hip\'s throw at the turn\'s onset (`?hipLead=compress`)', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    WOBBLE.hipLeadTorque = -1;
    WOBBLE.hipLeadTime = -1;
  });

  it('is read only as its value, off by default and pinned off online', () => {
    expect(hipLeadSwitch('?hipLead=compress')).toEqual({ hipLead: 'compress' });
    expect(hipLeadSwitch('?hipLead=Compress')).toEqual({ hipLead: 'compress' });
    for (const search of ['', '?hipLead', '?hipLead=', '?hipLead=on', '?hipLead=all', '?hipLead=tall']) expect(hipLeadSwitch(search), search).toEqual({});
    const conditions = { swell: 'big', tide: 'mid', wind: 'calm', time: 'midday' } as const;
    const settings = physicalSettingsFor('canyon', conditions, { stage: 2, compute: 'cpu' });
    vi.stubGlobal('location', { search: '?canyonWaves=true&hipLead=compress' });
    expect(surfZoneConfigFor(settings, 5, false).hipLead).toBe('compress');
    // An online room's overrides pin it off (`main.ts`).
    expect(surfZoneConfigFor(settings, 5, false, { hipLead: undefined }).hipLead).toBeUndefined();
    vi.stubGlobal('location', { search: '?canyonWaves=true' });
    expect(surfZoneConfigFor(settings, 5, false).hipLead).toBeUndefined();
  });

  it('off: every stance and drive rides as today, frame for frame, and nothing fires', () => {
    for (const key of Object.keys(TODAY)) {
      const [stance, drive] = key.split(':') as [Stance, Drive];
      const r = ride(stance, drive);
      expect(digest(r.frames), key).toBe(TODAY[key][0]);
      expect(r.frames.length, key).toBe(TODAY[key][1]);
      expect(r.probe.every(idle), key).toBe(true);
    }
  });

  it('on: every straight ride and every tall, crouch and Snap ride is today\'s, frame for frame, and nothing fires', () => {
    for (const key of Object.keys(TODAY)) {
      const [stance, drive] = key.split(':') as [Stance, Drive];
      if (stance === 'compress' && drive !== 'straight') continue;
      const r = ride(stance, drive, ON);
      expect(digest(r.frames), key).toBe(TODAY[key][0]);
      expect(r.frames.length, key).toBe(TODAY[key][1]);
      expect(r.probe.every(idle), key).toBe(true);
    }
  });

  it('the built-in cell is part 2\'s E1g: 100 N·m for 0.10 s', () => {
    expect(HIP_LEAD_TORQUE).toBe(100);
    expect(HIP_LEAD_TIME).toBe(0.1);
  });

  it('on, Compress: today\'s up to the onset; then the throw away from the steer at HIP_LEAD_TORQUE for HIP_LEAD_TIME, once', () => {
    for (const drive of ['turn', 'rev', 'revR'] as Drive[]) {
      const side = drive === 'revR' ? -1 : 1;
      const r = ride('compress', drive, ON);
      expect(digest(r.frames.slice(0, ONSET)), drive).toBe(digest(ride('compress', drive).frames.slice(0, ONSET)));
      expect(r.probe.slice(0, ONSET).every(idle), drive).toBe(true);
      expect(r.probe[ONSET].n, drive).toBe(1);
      expect(r.probe[ONSET].on, drive).toBe(1);
      // The upper body away from the steer: the demand's sign is −side (a negative swing torque pushes the body to +x).
      expect(r.probe[ONSET].dm, drive).toBe(-side * HIP_LEAD_TORQUE);
      const window = r.probe.map((p, i) => (p.on === 1 ? i : -1)).filter((i) => i >= 0);
      expect(window[0], drive).toBe(ONSET);
      expect(window.length, drive).toBeGreaterThanOrEqual(Math.floor(HIP_LEAD_TIME / STEP) - 1);
      expect(window.length, drive).toBeLessThanOrEqual(Math.ceil(HIP_LEAD_TIME / STEP) + 1);
      expect(window[window.length - 1] - window[0] + 1, drive).toBe(window.length);
      expect(r.probe.slice(window[window.length - 1] + 1).every((p) => p.on === 0 && p.dm === 0), drive).toBe(true);
      // Never at a reversal: one throw on the whole ride.
      expect(r.probe[r.probe.length - 1].n, drive).toBe(1);
      expect(digest(r.frames), drive).not.toBe(TODAY[`compress:${drive}`][0]);
    }
  });

  it('on: a second onset only after the stick has been centred longer than BOARD_FIRST_CROSS', () => {
    const soon = ride('compress', 'rev', ON, 2.5, BOARD_FIRST_CROSS - 0.1);
    expect(soon.probe[soon.probe.length - 1].n).toBe(1);
    const late = ride('compress', 'rev', ON, 2.5, BOARD_FIRST_CROSS + 0.1);
    expect(late.probe[late.probe.length - 1].n).toBe(2);
  });

  it('the sweep\'s knobs (probes only) move the torque, within SWING_TORQUE, and the window', () => {
    WOBBLE.hipLeadTorque = 150;
    WOBBLE.hipLeadTime = 0.06;
    const r = ride('compress', 'turn', ON);
    expect(r.probe[ONSET].dm).toBe(-150);
    const n = r.probe.filter((p) => p.on === 1).length;
    expect(n).toBeGreaterThanOrEqual(3);
    expect(n).toBeLessThanOrEqual(5);
    WOBBLE.hipLeadTorque = 500;
    WOBBLE.hipLeadTime = -1;
    expect(ride('compress', 'turn', ON).probe[ONSET].dm).toBe(-200);
  });
});
