import { readFileSync } from 'node:fs';
import { Quaternion, Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { leanMetresSwitch } from '../game/PhysicalMode';
import { AttachedRider, CROUCH_DEPTH, MANUAL_CROUCH_DEPTH, type AttachedRiderOptions } from './AttachedRider';
import { BoardBody } from './BoardBody';
import { PlaneWater } from './PlaneWater';

const STEP = 1 / 60;
/** His address's rider options with the braced legs and the three flows (the bench's). */
const HIS: AttachedRiderOptions = { rider: 'new', feltFrame: 'deck', riderBody: 'two', stanceReach: 'keep', deepen: 'on', plantFloor: '6', legTwist: 'braced', flows: 'three' };
type Stance = 'compress' | 'crouch' | 'none' | 'snap';

/** 3.8n's flat-water drive (`turnDip.test.ts`): `speed` m/s, the stance from 0.2 s, the stick from 1.0 s for `stick` s. */
function ride(options: Partial<AttachedRiderOptions>, stance: Stance, { stick = 1.0, speed = 8.5, seconds = 3, steer = 1 } = {}) {
  const board = new BoardBody();
  board.place(new Vector3(0, board.shape.centerOfMass.y, 0), new Quaternion(), new Vector3(0, 0, speed));
  const rider = new AttachedRider(board.shape, { phase: 'standing', ...HIS, ...options });
  board.attach(rider);
  const water = new PlaneWater();
  for (let i = 0; i < 18; i += 1) board.step(STEP, water);
  const rd = rider as unknown as { heldDepth: number; dipClock: number; heading: Quaternion; dipProbe: { low: number }; leanProbe: { speedThrough: number } };
  const frames: number[][] = [];
  const times: number[] = [];
  const held: number[] = [];
  const clock: number[] = [];
  const low: number[] = [];
  const rail: number[] = [];
  const speedThrough: number[] = [];
  for (let n = 0; n < Math.round(seconds / STEP) && rider.attached; n += 1) {
    const t = n * STEP;
    Object.assign(rider, { steer: t >= 1.0 && t < 1.0 + stick ? steer : 0, ...(stance === 'none' ? {} : { [stance]: t >= 0.2 ? 1 : 0 }) });
    board.step(STEP, water);
    frames.push([...board.position.toArray(), ...board.orientation.toArray(), ...board.velocity.toArray(), ...board.angularVelocity.toArray(),
      ...rider.position.toArray(), ...rider.velocity.toArray(), rider.bank.angle, rider.bank.rate, rider.leg.rest, rider.twistBody.angle, rider.twistBody.rate,
      rider.attached ? 1 : 0]);
    times.push(t);
    held.push(rd.heldDepth);
    clock.push(rd.dipClock);
    speedThrough.push(rd.leanProbe.speedThrough);
    low.push(rd.dipProbe.low);
    // The board's rail toward the steer as `prepareBank` reads it (flat water: the surface is level), deg.
    const side = new Vector3(1, 0, 0).applyQuaternion(rd.heading);
    const up = new Vector3(0, 1, 0).applyQuaternion(board.orientation);
    rail.push((Math.sign(steer) * Math.atan2(up.dot(side), up.y) * 180) / Math.PI);
  }
  return { frames, times, held, clock, low, rail, speedThrough };
}
const at = (r: { times: number[] }, t: number) => r.times.findIndex((x) => x >= t - 1e-9);

describe('step 3.8q: the dip\'s order and depth (`turnDip: sink-rail | sink-half | on-fast`, rule 13)', () => {
  it('reads the three new values beside 3.8n\'s, and nothing else; main.ts still pins the switch off online', () => {
    expect(leanMetresSwitch('?turnDip=sink-rail')).toEqual({ turnDip: 'sink-rail' });
    expect(leanMetresSwitch('?turnDip=Sink-Half')).toEqual({ turnDip: 'sink-half' });
    expect(leanMetresSwitch('?turnDip=on-fast')).toEqual({ turnDip: 'on-fast' });
    for (const search of ['?turnDip=rail', '?turnDip=half', '?turnDip=fast', '?turnDip=on-gate']) expect(leanMetresSwitch(search), search).toEqual({});
    const room = readFileSync(new URL('../main.ts', import.meta.url), 'utf8');
    const pinned = room.slice(room.indexOf('const overrides: Partial<SurfZoneConfig> = {'));
    expect(pinned.slice(0, pinned.indexOf('\n    };'))).toMatch(/\bturnDip: undefined\b/);
  });

  it('changes nothing on a straight ride, in the crouch (already the tuck), or under Snap', () => {
    for (const arm of ['sink-rail', 'sink-half', 'on-fast'] as const) {
      for (const stance of ['none', 'compress'] as const) {
        expect(ride({ turnDip: arm }, stance, { stick: 0 }).frames).toEqual(ride({}, stance, { stick: 0 }).frames);
        expect(ride({ turnDip: arm }, stance, { steer: 0.04 }).frames).toEqual(ride({}, stance, { steer: 0.04 }).frames);
      }
      expect(ride({ turnDip: arm }, 'crouch').frames).toEqual(ride({}, 'crouch').frames);
      const snapOn = ride({ turnDip: arm }, 'snap');
      expect(snapOn.frames).toEqual(ride({}, 'snap').frames);
      expect(snapOn.clock.every((c) => c === -1)).toBe(true);
    }
  });

  it('`sink-rail` waits for the board\'s rail (8°) or 0.6 s, and is the switch off until then', () => {
    for (const stance of ['none', 'compress'] as const) {
      const off = ride({}, stance);
      const on = ride({ turnDip: 'sink-rail' }, stance);
      const sink = ride({ turnDip: 'sink' }, stance);
      const onset = at(on, 1.0);
      const start = on.clock.findIndex((c) => c >= 0);
      // The sink starts after the stick's onset (3.8n's starts at it), when the rail reaches 8° or at the 0.6 s cap.
      expect(sink.clock[onset]).toBeGreaterThanOrEqual(0);
      expect(sink.clock[onset]).toBeLessThan(STEP);
      expect(on.clock[onset]).toBe(-1);
      expect(start).toBeGreaterThan(onset);
      expect(on.rail[start] >= 8 - 1e-6 || on.times[start] >= 1.6 - 1e-6).toBe(true);
      for (let i = onset; i < start; i += 1) expect(on.rail[i]).toBeLessThan(8 + 0.5);
      expect(on.times[start]).toBeLessThanOrEqual(1.6 + 1e-6);
      // Until the start, every frame is the switch off's, bit for bit; after it, the sink to the next rung.
      expect(on.frames.slice(0, start)).toEqual(off.frames.slice(0, start));
      expect(on.frames).not.toEqual(off.frames);
      expect(on.low[start]).toBeCloseTo(stance === 'none' ? CROUCH_DEPTH : MANUAL_CROUCH_DEPTH, 6);
    }
    // The stick back inside its deadband before the start disarms it: a 0.1 s stick on a board not yet on its rail.
    const short = ride({ turnDip: 'sink-rail' }, 'compress', { stick: 0.1 });
    expect(short.clock.every((c) => c === -1)).toBe(true);
    expect(short.frames).toEqual(ride({}, 'compress', { stick: 0.1 }).frames);
  });

  it('`sink-half` goes half the gap to the next rung: tall to 0.15 m, Compress to 0.375 m, never above the stance held', () => {
    for (const [stance, from, low] of [['none', 0, CROUCH_DEPTH / 2], ['compress', CROUCH_DEPTH, (CROUCH_DEPTH + MANUAL_CROUCH_DEPTH) / 2]] as const) {
      const r = ride({ turnDip: 'sink-half' }, stance, { stick: 0.3, speed: 9 });
      const onset = at(r, 1.0);
      expect(r.clock[onset]).toBeGreaterThanOrEqual(0);
      expect(r.held[onset]).toBeCloseTo(low, 6);
      for (let i = onset; i < r.held.length; i += 1) expect(r.held[i]).toBeGreaterThanOrEqual(from - 1e-9);
      expect(r.held[at(r, 2.2)]).toBeCloseTo(from, 6);
    }
  });

  it('`on-fast` is 3.8d\'s `on` when the board is fast at the onset and the switch off when it is not (the gate 7.5 m/s)', () => {
    for (const speed of [7, 9, 11]) {
      const fast = ride({ turnDip: 'on-fast' }, 'compress', { speed });
      const v = fast.speedThrough[at(fast, 1.0) - 1];
      const same = v >= 7.5 ? ride({ turnDip: 'on' }, 'compress', { speed }) : ride({}, 'compress', { speed });
      expect(fast.frames, `${speed} m/s, ${v.toFixed(2)} at the onset`).toEqual(same.frames);
      expect(ride({ turnDip: 'on' }, 'compress', { speed }).frames).not.toEqual(ride({}, 'compress', { speed }).frames);
    }
    // Both sides of the gate are reached on this drive.
    const vs = [7, 11].map((speed) => { const r = ride({}, 'compress', { speed }); return r.speedThrough[at(r, 1.0) - 1]; });
    expect(vs[0]).toBeLessThan(7.5);
    expect(vs[1]).toBeGreaterThan(7.5);
  });
});
