import { readFileSync } from 'node:fs';
import { Quaternion, Vector3 } from 'three';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { leanMetresSwitch, surfZoneConfigFor } from '../game/PhysicalMode';
import { physicalSettingsFor } from '../game/SurfConditions';
import { AttachedRider, CROUCH_DEPTH, MANUAL_CROUCH_DEPTH, type AttachedRiderOptions } from './AttachedRider';
import { BoardBody } from './BoardBody';
import { PlaneWater } from './PlaneWater';

const STEP = 1 / 60;
/** His address's rider options with the braced legs and the three flows (the bench's). */
const HIS: AttachedRiderOptions = { rider: 'new', feltFrame: 'deck', riderBody: 'two', stanceReach: 'keep', deepen: 'on', plantFloor: '6', legTwist: 'braced', flows: 'three' };
type Stance = 'compress' | 'crouch' | 'none' | 'snap';

/** 3.8c's flat-water drive (as `leanMetres.test.ts`): `speed` m/s, settled 0.3 s, the stance from 0.2 s, the stick from 1.0 s for `stick` s. */
function ride(options: Partial<AttachedRiderOptions>, stance: Stance, { stick = 1.0, speed = 8.5, seconds = 3, steer = 1 } = {}) {
  const board = new BoardBody();
  board.place(new Vector3(0, board.shape.centerOfMass.y, 0), new Quaternion(), new Vector3(0, 0, speed));
  const rider = new AttachedRider(board.shape, { phase: 'standing', ...HIS, ...options });
  board.attach(rider);
  const water = new PlaneWater();
  for (let i = 0; i < 18; i += 1) board.step(STEP, water);
  const rd = rider as unknown as { heldDepth: number; dipClock: number };
  const frames: number[][] = [];
  const times: number[] = [];
  const held: number[] = [];
  const depth: number[] = [];
  const clock: number[] = [];
  for (let n = 0; n < Math.round(seconds / STEP) && rider.attached; n += 1) {
    const t = n * STEP;
    Object.assign(rider, { steer: t >= 1.0 && t < 1.0 + stick ? steer : 0, ...(stance === 'none' ? {} : { [stance]: t >= 0.2 ? 1 : 0 }) });
    board.step(STEP, water);
    frames.push([...board.position.toArray(), ...board.orientation.toArray(), ...board.velocity.toArray(), ...board.angularVelocity.toArray(),
      ...rider.position.toArray(), ...rider.velocity.toArray(), rider.bank.angle, rider.bank.rate, rider.leg.rest, rider.twistBody.angle, rider.twistBody.rate,
      rider.attached ? 1 : 0]);
    times.push(t);
    held.push(rd.heldDepth);
    depth.push(-rider.leg.rest);
    clock.push(rd.dipClock);
  }
  return { frames, times, held, depth, clock, rider };
}
const at = (r: { times: number[] }, t: number) => r.times.findIndex((x) => x >= t - 1e-9);

describe('step 3.8n: the surfer sinks into each turn on his own (`turnDip: sink | sink-lean`, rule 13)', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('reads `sink` and `sink-lean` beside 3.8d\'s `on`, and nothing else', () => {
    expect(leanMetresSwitch('?turnDip=sink')).toEqual({ turnDip: 'sink' });
    expect(leanMetresSwitch('?turnDip=Sink-Lean')).toEqual({ turnDip: 'sink-lean' });
    expect(leanMetresSwitch('?turnDip=on')).toEqual({ turnDip: 'on' });
    for (const search of ['', '?turnDip', '?turnDip=1', '?turnDip=sinklean', '?turnDip=dip']) expect(leanMetresSwitch(search), search).toEqual({});
  });

  it('is off by default and pinned off in an online room', () => {
    const conditions = { swell: 'medium', tide: 'mid', wind: 'calm', time: 'midday' } as const;
    vi.stubGlobal('location', { search: '?turnDip=sink' });
    expect(surfZoneConfigFor(physicalSettingsFor('canyon', conditions, { stage: 2, compute: 'cpu' }), 5, false).turnDip).toBe('sink');
    const room = readFileSync(new URL('../main.ts', import.meta.url), 'utf8');
    const pinned = room.slice(room.indexOf('const overrides: Partial<SurfZoneConfig> = {'));
    expect(pinned.slice(0, pinned.indexOf('\n    };'))).toMatch(/\bturnDip: undefined\b/);
    expect(surfZoneConfigFor(physicalSettingsFor('canyon', conditions, { stage: 2, compute: 'cpu' }), 5, false, { turnDip: undefined }).turnDip).toBeUndefined();
    vi.stubGlobal('location', { search: '' });
    expect(surfZoneConfigFor(physicalSettingsFor('canyon', conditions, { stage: 2, compute: 'cpu' }), 5, false).turnDip).toBeUndefined();
  });

  it('changes nothing before the stick, on a straight ride, in the crouch (already the tuck), or under Snap', () => {
    for (const arm of ['sink', 'sink-lean'] as const) {
      for (const stance of ['none', 'compress'] as const) {
        const off = ride({}, stance);
        const on = ride({ turnDip: arm }, stance);
        const before = at(off, 1.0);
        expect(on.frames.slice(0, before)).toEqual(off.frames.slice(0, before));
        expect(on.frames).not.toEqual(off.frames);
        // A straight ride: the stick never leaves its deadband, so the dip never fires.
        expect(ride({ turnDip: arm }, stance, { stick: 0 }).frames).toEqual(ride({}, stance, { stick: 0 }).frames);
        // A stick inside its deadband (0.05) is no onset.
        expect(ride({ turnDip: arm }, stance, { steer: 0.04 }).frames).toEqual(ride({}, stance, { steer: 0.04 }).frames);
      }
      expect(ride({ turnDip: arm }, 'crouch').frames).toEqual(ride({}, 'crouch').frames);
      const snapOff = ride({}, 'snap');
      const snapOn = ride({ turnDip: arm }, 'snap');
      expect(snapOff.frames.length).toBeGreaterThan(70);
      expect(snapOn.frames).toEqual(snapOff.frames);
      expect(snapOn.clock.every((c) => c === -1)).toBe(true);
    }
  });

  it('sinks to the next rung at the legs\' own pace, holds it, and comes back to the stance held, never above it', () => {
    for (const [stance, from, low] of [['none', 0, CROUCH_DEPTH], ['compress', CROUCH_DEPTH, MANUAL_CROUCH_DEPTH]] as const) {
      // A short stick, so the rider is up for the whole cycle on flat water.
      const r = ride({ turnDip: 'sink' }, stance, { stick: 0.3, speed: 9 });
      const onset = at(r, 1.0);
      // The target goes to the low at the onset; the legs follow at their own pace (no step in the depth).
      expect(r.held[onset]).toBeCloseTo(low, 6);
      for (let i = onset; i < r.depth.length - 1; i += 1) expect(Math.abs(r.depth[i + 1] - r.depth[i])).toBeLessThan(2.5 * STEP + 1e-9);
      expect(Math.max(...r.depth.slice(onset, at(r, 1.6)))).toBeGreaterThan(from + 0.6 * (low - from));
      // The stick back inside at 1.3 s starts the return: the target eases back to the stance held over TURN_DIP_RETURN,
      // never shallower than it, and the dip ends once the legs are home.
      for (let i = onset; i < r.held.length; i += 1) expect(r.held[i]).toBeGreaterThanOrEqual(from - 1e-9);
      const end = at(r, 2.2);
      expect(end).toBeGreaterThan(0);
      expect(r.held[end]).toBeCloseTo(from, 6);
      expect(r.clock[end]).toBe(-1);
    }
  });

  it('`sink-lean` is `sink` until the legs pass the stance held, then asks the lower body for more lean only', () => {
    const sink = ride({ turnDip: 'sink' }, 'compress', { speed: 10 });
    const lean = ride({ turnDip: 'sink-lean' }, 'compress', { speed: 10 });
    const onset = at(sink, 1.0);
    expect(lean.frames.slice(0, onset + 1)).toEqual(sink.frames.slice(0, onset + 1));
    expect(lean.frames).not.toEqual(sink.frames);
  });

  it('3.8d\'s `on` is unchanged: Compress let go for 0.25 s, then pressed again', () => {
    const r = ride({ turnDip: 'on' }, 'compress');
    expect(r.held[at(r, 1.1)]).toBe(0);
    expect(r.held[at(r, 1.3)]).toBeCloseTo(CROUCH_DEPTH, 6);
  });
});
