import { createHash } from 'node:crypto';
import { Quaternion, Vector3 } from 'three';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { exitEarlySwitch, surfZoneConfigFor } from '../game/PhysicalMode';
import { physicalSettingsFor } from '../game/SurfConditions';
import { AttachedRider, type AttachedRiderOptions, type ExitEarly } from './AttachedRider';
import { BoardBody } from './BoardBody';
import { PlaneWater } from './PlaneWater';

const STEP = 1 / 60;
/** His address's rider options with the braced legs. */
const HIS: AttachedRiderOptions = { rider: 'new', feltFrame: 'deck', riderBody: 'two', stanceReach: 'keep', deepen: 'on', plantFloor: '6', flows: 'three', legTwist: 'braced' };
type Stance = 'none' | 'compress' | 'crouch' | 'snap';
type Drive = 'straight' | 'turn' | 'rev' | 'revR' | 'ease' | 'repush';

/** Today's rides (`525646bb`'s table, as `stanceFwd.test.ts`): flat water at 10 m/s; the stance from 0.2 s; the stick from 0.5 s. */
const TODAY: Record<string, [string, number]> = {
  'none:straight': ['2e5a37783dcf8bb3', 150], 'none:turn': ['e7f78076f8112123', 129], 'none:rev': ['def5af67b4a096dd', 129], 'none:revR': ['28a7c8f3b92c5798', 129],
  'compress:straight': ['b0dc9410b91497b2', 150], 'compress:turn': ['aca71d998ca6a679', 150], 'compress:rev': ['96aa8e7900e1b3ca', 150], 'compress:revR': ['63ce2c41732ff515', 150],
  'crouch:straight': ['f7d5731a6127412c', 150], 'crouch:turn': ['fada177d90b9e041', 150], 'crouch:rev': ['52b6c922b9329fe6', 150], 'crouch:revR': ['073c8dfc0f0df39e', 150],
  'snap:straight': ['22b08d5f023042a1', 150], 'snap:turn': ['13289817c5754de0', 130], 'snap:rev': ['8a8cb20fe8b2e082', 150], 'snap:revR': ['b417d3f5a5b8a365', 150],
};

function stick(drive: Drive, t: number): number {
  if (drive === 'straight') return 0;
  // 3.9e: the eased release, 1 to 0 linearly over 0.3 s centred on 1.0 s (0.85 to 1.15 s).
  if (drive === 'ease') return t >= 0.5 && t < 0.85 ? 1 : t >= 0.85 && t < 1.15 ? (1.15 - t) / 0.3 : 0;
  // 3.9e: eased to 0.5 by 0.95 s, pushed back to 1 at 1.1 s, then let go in one step at 1.4 s.
  if (drive === 'repush') return t >= 0.5 && t < 0.8 ? 1 : t >= 0.8 && t < 1.1 ? Math.max(0.5, 1 - (t - 0.8) / 0.3) : t >= 1.1 && t < 1.4 ? 1 : 0;
  const first = drive === 'revR' ? -1 : 1;
  if (t >= 0.5 && t < 1.0) return first;
  if ((drive === 'rev' || drive === 'revR') && t >= 1.0 && t < 1.5) return -first;
  return 0;
}

function ride(stance: Stance, drive: Drive, options: Partial<AttachedRiderOptions> = {}, seconds = 2.5) {
  const board = new BoardBody();
  board.place(new Vector3(0, board.shape.centerOfMass.y, 0), new Quaternion(), new Vector3(0, 0, 10));
  const rider = new AttachedRider(board.shape, { phase: 'standing', ...HIS, ...options });
  board.attach(rider);
  const water = new PlaneWater();
  for (let i = 0; i < 18; i += 1) board.step(STEP, water);
  const frames: number[][] = [];
  const along: number[] = [];
  const reach: number[] = [];
  const probe: { n: number; ph: number; sh: number; pu: number }[] = [];
  const sticks: number[] = [];
  for (let n = 0; n < Math.round(seconds / STEP) && rider.attached; n += 1) {
    const t = n * STEP;
    const on = t >= 0.2 ? 1 : 0;
    sticks.push(stick(drive, t));
    Object.assign(rider, { steer: stick(drive, t), compress: stance === 'compress' ? on : 0, crouch: stance === 'crouch' ? on : 0, snap: stance === 'snap' ? on : 0 });
    board.step(STEP, water);
    frames.push([...board.position.toArray(), ...board.orientation.toArray(), ...board.velocity.toArray(), ...board.angularVelocity.toArray(),
      ...rider.position.toArray(), ...rider.velocity.toArray(), rider.bank.angle, rider.attached ? 1 : 0]);
    along.push(board.toLocal(rider.position.clone(), new Vector3()).z);
    // The pitch ankle's torque over what the feet can hold at their heel or toe (the support's ends from the stance point).
    const rd = rider as unknown as { standingBody: { torque: number }; legLoad: number; support: { zMin: number; zMax: number }; base: { z: number } };
    const lever = rd.standingBody.torque >= 0 ? rd.base.z - rd.support.zMin : rd.support.zMax - rd.base.z;
    reach.push(rd.legLoad > 0 ? Math.abs(rd.standingBody.torque) / (rd.legLoad * lever) : 0);
    probe.push({ ...rider.carveReleaseProbe });
  }
  return { frames, along, reach, probe, rider, sticks };
}

const digest = (frames: number[][]): string => createHash('sha256').update(JSON.stringify(frames)).digest('hex').slice(0, 16);
const ARMS: ExitEarly[] = ['x1', 'x2'];
/** Each arm's 3.9d twin on a step release: x1 is r3, x2 is r1. */
const TWIN: Record<ExitEarly, Partial<AttachedRiderOptions>> = { x1: { carveRelease: 'r3' }, x2: { carveRelease: 'r1' } };
/** Each arm's base before any act: x1 today's stance, x2 the stance 10 cm forward. */
const BASE: Record<ExitEarly, Partial<AttachedRiderOptions>> = { x1: {}, x2: { stanceFwd: '10' } };

describe('step 3.9e: the exit starts as the stick eases back (`?exitEarly=x1|x2`)', () => {
  afterEach(() => { vi.unstubAllGlobals(); });

  it('is read only as its two values, off by default and pinned off online', () => {
    for (const v of ARMS) expect(exitEarlySwitch(`?exitEarly=${v}`)).toEqual({ exitEarly: v });
    for (const search of ['', '?exitEarly', '?exitEarly=', '?exitEarly=on', '?exitEarly=x3', '?exitEarly=1']) expect(exitEarlySwitch(search), search).toEqual({});
    const conditions = { swell: 'big', tide: 'mid', wind: 'calm', time: 'midday' } as const;
    const settings = physicalSettingsFor('canyon', conditions, { stage: 2, compute: 'cpu' });
    vi.stubGlobal('location', { search: '?canyonWaves=true&exitEarly=x1' });
    expect(surfZoneConfigFor(settings, 5, false).exitEarly).toBe('x1');
    expect(surfZoneConfigFor(settings, 5, false, { exitEarly: undefined }).exitEarly).toBeUndefined();
    vi.stubGlobal('location', { search: '?canyonWaves=true' });
    expect(surfZoneConfigFor(settings, 5, false).exitEarly).toBeUndefined();
  });

  it('off: every stance and drive rides as today, frame for frame', () => {
    for (const key of Object.keys(TODAY)) {
      const [stance, drive] = key.split(':') as [Stance, Drive];
      const r = ride(stance, drive);
      expect(digest(r.frames), key).toBe(TODAY[key][0]);
      expect(r.frames.length, key).toBe(TODAY[key][1]);
    }
  });

  it('on, a step release: each arm rides as its 3.9d twin (x1 r3, x2 r1), frame for frame', () => {
    for (const v of ARMS) {
      for (const key of ['compress:turn', 'compress:rev', 'none:turn', 'crouch:turn', 'snap:turn', 'compress:straight']) {
        const [stance, drive] = key.split(':') as [Stance, Drive];
        expect(digest(ride(stance, drive, { exitEarly: v }).frames), `${v} ${key}`).toBe(digest(ride(stance, drive, TWIN[v]).frames));
      }
    }
  });

  it('on, eased: tall, the crouch and Snap ride the base\'s, frame for frame, with no act', () => {
    for (const v of ARMS) {
      for (const stance of ['none', 'crouch', 'snap'] as Stance[]) {
        const a = ride(stance, 'ease', BASE[v]);
        const b = ride(stance, 'ease', { exitEarly: v });
        expect(digest(b.frames), `${v} ${stance}`).toBe(digest(a.frames));
        expect(b.probe.every((p) => p.n === 0 && p.sh === 0 && p.pu === 0), `${v} ${stance}`).toBe(true);
      }
    }
  });

  it('on, Compress, eased: the act comes as the stick passes 0.7 of its peak, before the centre; once; the ankle within reach', () => {
    for (const v of ARMS) {
      const a = ride('compress', 'ease', BASE[v]);
      const b = ride('compress', 'ease', { exitEarly: v });
      // The first frame with the stick under 0.7 (0.95 s), and the first inside the deadband (1.15 s).
      const act = b.sticks.findIndex((s, i) => i > 30 && s < 0.7);
      const centre = b.sticks.findIndex((s, i) => i > 30 && s <= 0.05);
      expect(act, v).toBe(57);
      expect(centre - act, v).toBe(12);
      for (let i = 0; i < act; i += 1) expect(b.frames[i], `${v} ${i}`).toEqual(a.frames[i]);
      expect(b.frames[act + 10], v).not.toEqual(a.frames[act + 10]);
      // The act's frame: the release's phase, the target 0.15 m back and the push; one release only, the centre adds none.
      expect(b.probe[act].ph, v).toBe(2);
      expect(b.probe[act].pu, v).toBeLessThan(0);
      expect(b.probe[act - 1].pu, v).toBe(0);
      expect(b.probe.at(-1)!.n, v).toBe(1);
      expect(b.probe.filter((p) => p.pu < 0).length, v).toBe(12);
      // His place 0.35 s after the act: at least 0.08 m back against the base.
      expect(b.along[act + 21] - a.along[act + 21], v).toBeLessThan(-0.08);
      expect(Math.max(...b.reach), v).toBeLessThan(1);
      expect(b.frames.length, v).toBe(150);
    }
  });

  it('on, Compress: a stick pushed again after the early act ends the release and re-arms; the later step release acts', () => {
    for (const v of ARMS) {
      const b = ride('compress', 'repush', { exitEarly: v });
      const acts = b.probe.map((p, i) => (i > 0 && p.n > b.probe[i - 1].n ? i : -1)).filter((i) => i >= 0);
      // The early act as the stick passes 0.7 (0.89 s), and the step release at 1.4 s.
      expect(acts, v).toEqual([54, 84]);
      // Between them, after the push again (1.1 s, frame 66), the release has ended: the phase is the return or idle.
      expect([0, 3]).toContain(b.probe[67].ph);
    }
  });
});
