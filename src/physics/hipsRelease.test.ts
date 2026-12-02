import { createHash } from 'node:crypto';
import { Quaternion, Vector3 } from 'three';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { hipsReleaseSwitch, surfZoneConfigFor } from '../game/PhysicalMode';
import { physicalSettingsFor } from '../game/SurfConditions';
import { AttachedRider, EXIT_TWIST_TICKS, type AttachedRiderOptions } from './AttachedRider';
import { BoardBody } from './BoardBody';
import { PlaneWater } from './PlaneWater';
import { WOBBLE, wobbleOff } from './wobbleKnobs';

const STEP = 1 / 60;
/** His address's rider options with the braced legs (`?rider=new&feltFrame=deck&riderBody=two&stanceReach=keep&deepen=on&plantFloor=6&legTwist=braced`). */
const HIS: AttachedRiderOptions = { rider: 'new', feltFrame: 'deck', riderBody: 'two', stanceReach: 'keep', deepen: 'on', plantFloor: '6', legTwist: 'braced' };
type Stance = 'none' | 'compress' | 'crouch' | 'snap';

/**
 * Today's rides, recorded at `070d4034` (the base, before any line of 3.8k's code): the digest of every frame below (the
 * board's pose and motion, the body's centre, velocity and bank, attached), the frame count and the release's frame. The
 * turn: the stance from 0.2 s, the full stick from 0.5 s for 0.5 s, to 2.2 s; the straight ride: the stance alone, to 1.5 s.
 * Every turn is still up 69–72 frames after its release, so the 18 ticks are all read.
 */
const TODAY: Record<string, { digest: string; frames: number; release?: number }> = {
  'none:turn': { digest: 'e7f78076f8112123', frames: 129, release: 60 },
  'none:straight': { digest: '18a8d165229efa9e', frames: 90 },
  'compress:turn': { digest: 'c8258a56611b7ba0', frames: 132, release: 60 },
  'compress:straight': { digest: 'd829c364924cabed', frames: 90 },
  'crouch:turn': { digest: '389cf9c1a46bff96', frames: 132, release: 60 },
  'crouch:straight': { digest: 'abd985a90a911048', frames: 90 },
  'snap:turn': { digest: '13289817c5754de0', frames: 130, release: 60 },
  'snap:straight': { digest: '63ee6301e955796f', frames: 90 },
};

/**
 * Standing on flat water at 10 m/s, settled 0.3 s, then the stance from 0.2 s and (with `steerOn`) the full stick from
 * 0.5 s for 0.5 s, to `seconds`; `letGo` ≥ 0 lets the stance go from that frame on. Each frame: the board's pose and
 * motion, the body's centre, velocity and bank, attached; beside them the commands before the clamp (`raw`, [ankle rad,
 * twist N·m]) and the twist's sent, and the switch's read-out. `release` is the first frame with the stick back at 0.
 */
function ride(stance: Stance, options: Partial<AttachedRiderOptions> = {}, seconds = 2.2, steerOn = true, letGo = -1) {
  const board = new BoardBody();
  board.place(new Vector3(0, board.shape.centerOfMass.y, 0), new Quaternion(), new Vector3(0, 0, 10));
  const rider = new AttachedRider(board.shape, { phase: 'standing', ...HIS, ...options });
  board.attach(rider);
  const water = new PlaneWater();
  for (let i = 0; i < 18; i += 1) board.step(STEP, water);
  const frames: number[][] = [];
  const raw: number[][] = [];
  const sent: number[] = [];
  const on: number[] = [];
  let release = -1;
  let last = 0;
  for (let n = 0; n < Math.round(seconds / STEP) && rider.attached; n += 1) {
    const t = n * STEP;
    const steer = steerOn && t >= 0.5 && t < 1.0 ? 1 : 0;
    if (steer === 0 && last !== 0 && release < 0) release = n;
    last = steer;
    const held = t >= 0.2 && (letGo < 0 || n < letGo) ? 1 : 0;
    Object.assign(rider, { steer, compress: stance === 'compress' ? held : 0, crouch: stance === 'crouch' ? held : 0, snap: stance === 'snap' ? held : 0 });
    board.step(STEP, water);
    frames.push([...board.position.toArray(), ...board.orientation.toArray(), ...board.velocity.toArray(), ...board.angularVelocity.toArray(),
      ...rider.position.toArray(), ...rider.velocity.toArray(), rider.bank.angle, rider.attached ? 1 : 0]);
    const r = rider as unknown as { predictor: { raw: number[]; sent: number[] } };
    raw.push([r.predictor.raw[0], r.predictor.raw[1]]);
    sent.push(r.predictor.sent[1]);
    on.push(rider.hipsProbe.on);
  }
  return { frames, raw, sent, on, release };
}

const digest = (frames: number[][]): string => createHash('sha256').update(JSON.stringify(frames)).digest('hex').slice(0, 16);

describe('step 3.8k: the hips let go at the release, Compress and the crouch only (`?hipsRelease=on`)', () => {
  afterEach(() => {
    WOBBLE.releaseFor = -1;
    WOBBLE.exitTwist = 0;
    vi.unstubAllGlobals();
  });

  it('is read only as `on`, off by default and pinned off online', () => {
    expect(hipsReleaseSwitch('?hipsRelease=on')).toEqual({ hipsRelease: 'on' });
    expect(hipsReleaseSwitch('?hipsRelease=ON')).toEqual({ hipsRelease: 'on' });
    for (const search of ['', '?hipsRelease', '?hipsRelease=', '?hipsRelease=off', '?hipsRelease=1', '?hipsRelease=only']) expect(hipsReleaseSwitch(search), search).toEqual({});
    const conditions = { swell: 'big', tide: 'mid', wind: 'calm', time: 'midday' } as const;
    const settings = physicalSettingsFor('canyon', conditions, { stage: 2, compute: 'cpu' });
    vi.stubGlobal('location', { search: '?canyonWaves=true&hipsRelease=on' });
    expect(surfZoneConfigFor(settings, 5, false).hipsRelease).toBe('on');
    // An online room's overrides pin it off (`main.ts`).
    expect(surfZoneConfigFor(settings, 5, false, { hipsRelease: undefined }).hipsRelease).toBeUndefined();
    vi.stubGlobal('location', { search: '?canyonWaves=true' });
    expect(surfZoneConfigFor(settings, 5, false).hipsRelease).toBeUndefined();
    expect(WOBBLE.releaseFor).toBe(-1);
    expect(wobbleOff()).toBe(true);
  });

  it('off: every stance rides as today, frame for frame, whatever the `releaseFor` knob', () => {
    for (const knob of [-1, 0.4]) {
      WOBBLE.releaseFor = knob;
      for (const stance of ['none', 'compress', 'crouch', 'snap'] as Stance[]) {
        const turn = ride(stance);
        expect(digest(turn.frames), `${stance}:turn ${knob}`).toBe(TODAY[`${stance}:turn`].digest);
        expect(turn.frames.length).toBe(TODAY[`${stance}:turn`].frames);
        expect(turn.release).toBe(TODAY[`${stance}:turn`].release);
        expect(turn.on.every((v) => v === 0)).toBe(true);
        expect(digest(ride(stance, {}, 1.5, false).frames), `${stance}:straight ${knob}`).toBe(TODAY[`${stance}:straight`].digest);
      }
    }
  });

  it('on: tall and Snap ride as today, frame for frame, and so does every straight ride', () => {
    for (const stance of ['none', 'snap'] as Stance[]) {
      const turn = ride(stance, { hipsRelease: 'on' });
      expect(digest(turn.frames), stance).toBe(TODAY[`${stance}:turn`].digest);
      expect(turn.on.every((v) => v === 0)).toBe(true);
    }
    for (const stance of ['none', 'compress', 'crouch', 'snap'] as Stance[]) {
      expect(digest(ride(stance, { hipsRelease: 'on' }, 1.5, false).frames), stance).toBe(TODAY[`${stance}:straight`].digest);
    }
  });

  it('on: Compress and the crouch are today\'s until the release, then the twist\'s command is 0 for 18 ticks', () => {
    expect(EXIT_TWIST_TICKS).toBe(18);
    for (const stance of ['compress', 'crouch'] as Stance[]) {
      const today = ride(stance);
      const run = ride(stance, { hipsRelease: 'on' });
      const r = today.release;
      expect(r).toBe(60);
      expect(run.release).toBe(r);
      // Frame for frame the same before the release, the commands too.
      expect(run.frames.slice(0, r)).toEqual(today.frames.slice(0, r));
      expect(run.raw.slice(0, r)).toEqual(today.raw.slice(0, r));
      // On the release's first tick only the twist's command differs: the ankle's is today's, the twist's 0 (sent 0).
      expect(run.raw[r][0]).toBe(today.raw[r][0]);
      expect(today.raw[r][1]).not.toBe(0);
      // The release's frame and the 17 after it carry 0, sent 0 (no clamp binds a 0); then the loop's own.
      for (let k = 0; k < EXIT_TWIST_TICKS; k += 1) {
        expect(run.raw[r + k][1], `${stance} ${k}`).toBe(0);
        expect(run.sent[r + k]).toBe(0);
        expect(run.on[r + k]).toBe(1);
      }
      expect(run.raw[r + EXIT_TWIST_TICKS][1]).not.toBe(0);
      expect(run.on[r + EXIT_TWIST_TICKS]).toBe(0);
      expect(run.on.slice(0, r).every((v) => v === 0)).toBe(true);
      expect(run.frames).not.toEqual(today.frames);
    }
  });

  it('acts only while the deep stance is held: Compress let go at the release rides as today', () => {
    const today = ride('compress', {}, 2.2, true, 60);
    const run = ride('compress', { hipsRelease: 'on' }, 2.2, true, 60);
    expect(run.release).toBe(60);
    expect(run.frames).toEqual(today.frames);
    expect(run.on.every((v) => v === 0)).toBe(true);
  });

  it('the `releaseFor` knob (probes only) sets the window: 0.2 s is 12 ticks, 0.4 s is 24', () => {
    for (const [seconds, ticks] of [[0.2, 12], [0.4, 24]]) {
      WOBBLE.releaseFor = seconds;
      expect(wobbleOff()).toBe(false);
      const run = ride('compress', { hipsRelease: 'on' });
      const r = run.release;
      for (let k = 0; k < ticks; k += 1) expect(run.raw[r + k][1]).toBe(0);
      expect(run.raw[r + ticks][1]).not.toBe(0);
      expect(run.on.filter((v) => v === 1).length).toBe(ticks);
    }
  });

  it('3.8i\'s `exitTwist` knob, when set, wins over the switch', () => {
    WOBBLE.exitTwist = 2;
    for (const stance of ['none', 'compress'] as Stance[]) {
      const knob = ride(stance);
      const both = ride(stance, { hipsRelease: 'on' });
      expect(both.frames).toEqual(knob.frames);
      expect(both.on.every((v) => v === 0)).toBe(true);
    }
  });
});
