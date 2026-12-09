import { createHash } from 'node:crypto';
import { Quaternion, Vector3 } from 'three';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { carveReleaseSwitch, surfZoneConfigFor } from '../game/PhysicalMode';
import { physicalSettingsFor } from '../game/SurfConditions';
import { AttachedRider, type AttachedRiderOptions, type CarveRelease } from './AttachedRider';
import { BoardBody } from './BoardBody';
import { PlaneWater } from './PlaneWater';

const STEP = 1 / 60;
/** His address's rider options with the braced legs. */
const HIS: AttachedRiderOptions = { rider: 'new', feltFrame: 'deck', riderBody: 'two', stanceReach: 'keep', deepen: 'on', plantFloor: '6', flows: 'three', legTwist: 'braced' };
type Stance = 'none' | 'compress' | 'crouch' | 'snap';
type Drive = 'straight' | 'turn' | 'rev' | 'revR';

/** Today's rides (`525646bb`'s table, as `stanceFwd.test.ts`): flat water at 10 m/s; the stance from 0.2 s; the stick from 0.5 s. */
const TODAY: Record<string, [string, number]> = {
  'none:straight': ['2e5a37783dcf8bb3', 150], 'none:turn': ['e7f78076f8112123', 129], 'none:rev': ['def5af67b4a096dd', 129], 'none:revR': ['28a7c8f3b92c5798', 129],
  'compress:straight': ['b0dc9410b91497b2', 150], 'compress:turn': ['aca71d998ca6a679', 150], 'compress:rev': ['96aa8e7900e1b3ca', 150], 'compress:revR': ['63ce2c41732ff515', 150],
  'crouch:straight': ['f7d5731a6127412c', 150], 'crouch:turn': ['fada177d90b9e041', 150], 'crouch:rev': ['52b6c922b9329fe6', 150], 'crouch:revR': ['073c8dfc0f0df39e', 150],
  'snap:straight': ['22b08d5f023042a1', 150], 'snap:turn': ['13289817c5754de0', 130], 'snap:rev': ['8a8cb20fe8b2e082', 150], 'snap:revR': ['b417d3f5a5b8a365', 150],
};

function stick(drive: Drive, t: number): number {
  if (drive === 'straight') return 0;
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
  for (let n = 0; n < Math.round(seconds / STEP) && rider.attached; n += 1) {
    const t = n * STEP;
    const on = t >= 0.2 ? 1 : 0;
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
  return { frames, along, reach, probe, rider };
}

const digest = (frames: number[][]): string => createHash('sha256').update(JSON.stringify(frames)).digest('hex').slice(0, 16);
const ARMS: CarveRelease[] = ['r1', 'r2', 'r3'];

describe('step 3.9d: the exit, carve forward and release back (`?carveRelease=r1|r2|r3`)', () => {
  afterEach(() => { vi.unstubAllGlobals(); });

  it('is read only as its three values, off by default and pinned off online', () => {
    for (const v of ARMS) expect(carveReleaseSwitch(`?carveRelease=${v}`)).toEqual({ carveRelease: v });
    for (const search of ['', '?carveRelease', '?carveRelease=', '?carveRelease=on', '?carveRelease=r4', '?carveRelease=1']) expect(carveReleaseSwitch(search), search).toEqual({});
    const conditions = { swell: 'big', tide: 'mid', wind: 'calm', time: 'midday' } as const;
    const settings = physicalSettingsFor('canyon', conditions, { stage: 2, compute: 'cpu' });
    vi.stubGlobal('location', { search: '?canyonWaves=true&carveRelease=r1' });
    expect(surfZoneConfigFor(settings, 5, false).carveRelease).toBe('r1');
    expect(surfZoneConfigFor(settings, 5, false, { carveRelease: undefined }).carveRelease).toBeUndefined();
    vi.stubGlobal('location', { search: '?canyonWaves=true' });
    expect(surfZoneConfigFor(settings, 5, false).carveRelease).toBeUndefined();
  });

  it('off: every stance and drive rides as today, frame for frame', () => {
    for (const key of Object.keys(TODAY)) {
      const [stance, drive] = key.split(':') as [Stance, Drive];
      const r = ride(stance, drive);
      expect(digest(r.frames), key).toBe(TODAY[key][0]);
      expect(r.frames.length, key).toBe(TODAY[key][1]);
    }
  });

  it('on: tall, the crouch, Snap and straight rides are the base\'s (r1: the stance 10 cm forward), frame for frame', () => {
    for (const v of ARMS) {
      const base: Partial<AttachedRiderOptions> = v === 'r1' ? { stanceFwd: '10' } : {};
      for (const key of ['none:turn', 'none:rev', 'crouch:turn', 'crouch:rev', 'snap:turn', 'compress:straight', 'none:straight']) {
        const [stance, drive] = key.split(':') as [Stance, Drive];
        const a = ride(stance, drive, base);
        const b = ride(stance, drive, { carveRelease: v });
        expect(digest(b.frames), `${v} ${key}`).toBe(digest(a.frames));
        expect(b.probe.every((p) => p.n === 0 && p.sh === 0 && p.pu === 0), `${v} ${key}`).toBe(true);
      }
    }
  });

  it('on, Compress: the base\'s ride until the act; at the release his place goes back fast, the ankle within the feet\'s reach', () => {
    for (const v of ARMS) {
      const base: Partial<AttachedRiderOptions> = v === 'r1' ? { stanceFwd: '10' } : {};
      const a = ride('compress', 'turn', base);
      const b = ride('compress', 'turn', { carveRelease: v });
      // The first act: r2's onset at 0.5 s, else the release at 1.0 s. Until then, frame for frame.
      const act = v === 'r2' ? 30 : 60;
      for (let i = 0; i < act; i += 1) expect(b.frames[i], `${v} ${i}`).toEqual(a.frames[i]);
      // The pitch ankle hears its command PITCH_DELAY (0.1 s) later.
      expect(b.frames[act + 10], v).not.toEqual(a.frames[act + 10]);
      // One release acted on; the push lasts CR_PUSH_TIME (12 frames).
      expect(b.probe.at(-1)!.n, v).toBe(1);
      expect(b.probe.filter((p) => p.pu < 0).length, v).toBe(12);
      // His place 0.35 s after the release: back by at least 0.08 m against the base (r2: from where he steered, against the
      // base's own change; the lab's lever moves 0.10 m in 0.32 s on a held speed).
      const k = 60 + 21;
      const back = b.along[k] - a.along[k] - (v === 'r2' ? b.along[60] - a.along[60] : 0);
      expect(back, v).toBeLessThan(-0.08);
      // The pitch ankle never asks the feet past their heel or toe.
      expect(Math.max(...b.reach), v).toBeLessThan(1);
      // And he stays up to 2.5 s.
      expect(b.frames.length, v).toBe(150);
    }
  });
});
