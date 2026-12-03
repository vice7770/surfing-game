import { createHash } from 'node:crypto';
import { Quaternion, Vector3 } from 'three';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { stanceFwdSwitch, surfZoneConfigFor } from '../game/PhysicalMode';
import { physicalSettingsFor } from '../game/SurfConditions';
import { AttachedRider, type AttachedRiderOptions, type StanceFwd } from './AttachedRider';
import { BoardBody } from './BoardBody';
import { PlaneWater } from './PlaneWater';
import { RIDER_PARTS, riderPose, stanceFeet, type PosePhase } from './riderPosture';

const STEP = 1 / 60;
/** His address's rider options with the braced legs (`?rider=new&feltFrame=deck&riderBody=two&stanceReach=keep&deepen=on&plantFloor=6&flows=three&legTwist=braced`). */
const HIS: AttachedRiderOptions = { rider: 'new', feltFrame: 'deck', riderBody: 'two', stanceReach: 'keep', deepen: 'on', plantFloor: '6', flows: 'three', legTwist: 'braced' };
type Stance = 'none' | 'compress' | 'crouch' | 'snap';
type Drive = 'straight' | 'turn' | 'rev' | 'revR';

/**
 * Today's rides, recorded at `525646bb` (the table of `boardFirst.test.ts`, `reverseDip.test.ts` and `entryPace.test.ts`):
 * the digest of every frame below and the frame count. Flat water at 10 m/s; the stance from 0.2 s; `turn` the full stick
 * from 0.5 s for 0.5 s; `rev` the same and then the other side for 0.5 s (`revR` right first); to 2.5 s or the fall.
 */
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

/** Standing on flat water at 10 m/s, settled 0.3 s, then the stance from 0.2 s and the drive's stick, to `seconds`. */
function ride(stance: Stance, drive: Drive, options: Partial<AttachedRiderOptions> = {}, seconds = 2.5) {
  const board = new BoardBody();
  board.place(new Vector3(0, board.shape.centerOfMass.y, 0), new Quaternion(), new Vector3(0, 0, 10));
  const rider = new AttachedRider(board.shape, { phase: 'standing', ...HIS, ...options });
  board.attach(rider);
  const water = new PlaneWater();
  for (let i = 0; i < 18; i += 1) board.step(STEP, water);
  const frames: number[][] = [];
  const along: number[] = [];
  const forward = new Vector3();
  for (let n = 0; n < Math.round(seconds / STEP) && rider.attached; n += 1) {
    const t = n * STEP;
    const on = t >= 0.2 ? 1 : 0;
    Object.assign(rider, { steer: stick(drive, t), compress: stance === 'compress' ? on : 0, crouch: stance === 'crouch' ? on : 0, snap: stance === 'snap' ? on : 0 });
    board.step(STEP, water);
    frames.push([...board.position.toArray(), ...board.orientation.toArray(), ...board.velocity.toArray(), ...board.angularVelocity.toArray(),
      ...rider.position.toArray(), ...rider.velocity.toArray(), rider.bank.angle, rider.attached ? 1 : 0]);
    // The rider's centre of mass along the board from its centre of mass (m, + toward the nose).
    forward.set(0, 0, 1).applyQuaternion(board.orientation);
    along.push(board.toLocal(rider.position.clone(), new Vector3()).z);
  }
  return { frames, along, rider };
}

const digest = (frames: number[][]): string => createHash('sha256').update(JSON.stringify(frames)).digest('hex').slice(0, 16);
const ARMS: StanceFwd[] = ['5', '10', '15'];
const PHASES: PosePhase[] = ['standing', 'landing', 'push', 'prone'];

describe('step 3.9b: the stance further forward (`?stanceFwd=5|10|15`)', () => {
  afterEach(() => { vi.unstubAllGlobals(); });

  it('is read only as its three values, off by default and pinned off online', () => {
    for (const v of ARMS) expect(stanceFwdSwitch(`?stanceFwd=${v}`)).toEqual({ stanceFwd: v });
    for (const search of ['', '?stanceFwd', '?stanceFwd=', '?stanceFwd=on', '?stanceFwd=0', '?stanceFwd=20', '?stanceFwd=0.1', '?stanceFwd=-10']) expect(stanceFwdSwitch(search), search).toEqual({});
    const conditions = { swell: 'big', tide: 'mid', wind: 'calm', time: 'midday' } as const;
    const settings = physicalSettingsFor('canyon', conditions, { stage: 2, compute: 'cpu' });
    vi.stubGlobal('location', { search: '?canyonWaves=true&stanceFwd=10' });
    expect(surfZoneConfigFor(settings, 5, false).stanceFwd).toBe('10');
    // An online room's overrides pin it off (`main.ts`).
    expect(surfZoneConfigFor(settings, 5, false, { stanceFwd: undefined }).stanceFwd).toBeUndefined();
    vi.stubGlobal('location', { search: '?canyonWaves=true' });
    expect(surfZoneConfigFor(settings, 5, false).stanceFwd).toBeUndefined();
  });

  it('the posture: forward 0 is today\'s exactly; forward d moves the feet, the upright parts, their support and the base by d, and nothing lying', () => {
    const board = new BoardBody();
    const shape = board.shape;
    expect(stanceFeet(shape, 0)).toEqual(stanceFeet(shape));
    for (const phase of PHASES) for (const stance of ['regular', 'goofy'] as const) expect(riderPose(shape, phase, stance, 0)).toEqual(riderPose(shape, phase, stance));
    for (const v of ARMS) {
      const d = Number(v) / 100;
      const today = stanceFeet(shape);
      const moved = stanceFeet(shape, d);
      expect(moved.rear - today.rear).toBeCloseTo(d, 12);
      expect(moved.front - moved.rear).toBeCloseTo(0.63, 12);
      // The front foot (and the support's front edge, 6 cm ahead of it) stays on the deck.
      expect(moved.front + 0.06).toBeLessThan(shape.length / 2);
      for (const phase of PHASES) {
        for (const stance of ['regular', 'goofy'] as const) {
          const a = riderPose(shape, phase, stance);
          const b = riderPose(shape, phase, stance, d);
          const upright = phase === 'standing' || phase === 'landing';
          expect(b.base.z - a.base.z, `${v} ${phase}`).toBeCloseTo(d, 12);
          expect(b.support.zMin - a.support.zMin, `${v} ${phase}`).toBeCloseTo(upright ? d : 0, 12);
          expect(b.support.zMax - a.support.zMax, `${v} ${phase}`).toBeCloseTo(upright ? d : 0, 12);
          for (let i = 0; i < RIDER_PARTS.length; i += 1) {
            expect(b.parts[i * 3] - a.parts[i * 3], `${v} ${phase} ${i} x`).toBe(0);
            expect(b.parts[i * 3 + 2] - a.parts[i * 3 + 2], `${v} ${phase} ${i} z`).toBeCloseTo(upright ? d : 0, 12);
          }
        }
      }
    }
  });

  it('off: every stance and drive rides as today, frame for frame', () => {
    for (const key of Object.keys(TODAY)) {
      const [stance, drive] = key.split(':') as [Stance, Drive];
      const r = ride(stance, drive);
      expect(digest(r.frames), key).toBe(TODAY[key][0]);
      expect(r.frames.length, key).toBe(TODAY[key][1]);
      expect(r.rider.stanceForward).toBe(0);
    }
  });

  it('on: the rider stands d further forward on a straight ride, in every stance, and stays up', () => {
    for (const v of ARMS) {
      const d = Number(v) / 100;
      for (const stance of ['none', 'compress', 'crouch'] as Stance[]) {
        const today = ride(stance, 'straight');
        const r = ride(stance, 'straight', { stanceFwd: v });
        expect(r.rider.stanceForward).toBeCloseTo(d, 12);
        expect(r.frames.length, `${v} ${stance}`).toBe(150);
        expect(digest(r.frames), `${v} ${stance}`).not.toBe(TODAY[`${stance}:straight`][0]);
        // The stance point and the feet sit d forward (the rider's own), and his centre of mass in the board's frame follows
        // them forward: over 0.5-2.5 s by 0.4-1.2 d on the mean (the body settles back some as the board trims under it).
        const feet = (r.rider as unknown as { feet: { rear: number; front: number } }).feet;
        expect(feet.rear - stanceFeet(new BoardBody().shape).rear).toBeCloseTo(d, 12);
        const shift = r.along.slice(30).map((x, i) => x - today.along[30 + i]);
        const mean = shift.reduce((a, b) => a + b, 0) / shift.length;
        expect(mean, `${v} ${stance}`).toBeGreaterThan(0.4 * d);
        expect(mean, `${v} ${stance}`).toBeLessThan(1.2 * d);
      }
    }
  });
});
