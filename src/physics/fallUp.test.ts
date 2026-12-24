import { Vector3 } from 'three';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { fallUpSwitch, surfZoneConfigFor } from '../game/PhysicalMode';
import { physicalSettingsFor } from '../game/SurfConditions';
import { PlaneWater } from './PlaneWater';
import { RideSession, type RideSessionOptions } from './RideSession';
import type { SurfWater } from './SurfWater';

const STEP = 1 / 60;
const HELD = { paddle: false, popUp: false, steer: 0, reel: true };
const REST = { paddle: false, popUp: false, steer: 0 };

/** Deep water as rough everywhere as `breaking` says. */
function sea(breaking = 0): SurfWater {
  const water = new PlaneWater({ depth: 8 });
  return { surfaceAt: (x, z) => water.surfaceAt(x, z), addReaction: () => {}, sampleAt: (x, y, z, out) => { const s = water.sampleAt(x, y, z, out); s.breaking = breaking; return s; } };
}
/** A surfer who fell and is `down` m under, 6 m from the board (out of the hands' reach and the leash's pull). */
function sunk(options: RideSessionOptions, water: SurfWater, down = 2): RideSession {
  const session = new RideSession(options);
  session.place({ x: 0, z: 0, heading: 0, speed: 0, phase: 'prone' }, water);
  session.separate('balance');
  session.step(STEP, water, REST);
  for (const node of session.surfer.nodes) { node.position.add(new Vector3(6, -down, 0)); node.velocity.set(0, 0, 0); }
  (session.leash as unknown as { snapped: boolean }).snapped = true;
  return session;
}
/** Seconds until the head is out, the button held or not. */
function up(options: RideSessionOptions, input: typeof REST): number {
  const water = sea(), session = sunk(options, water);
  for (let n = 1; n < 900; n += 1) { session.step(STEP, water, input); if (n > 5 && !session.surfer.underwater) return n * STEP; }
  return Infinity;
}

describe('after a fall the get-up button swims up too (`?fallUp=on`)', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('is read only as its value, off by default and pinned off online', () => {
    expect(fallUpSwitch('?fallUp=on')).toEqual({ fallUp: 'on' });
    for (const search of ['', '?fallUp', '?fallUp=', '?fallUp=board', '?fallUp=off']) expect(fallUpSwitch(search), search).toEqual({});
    const settings = physicalSettingsFor('canyon', { swell: 'big', tide: 'mid', wind: 'calm', time: 'midday' }, { stage: 2, compute: 'cpu' });
    vi.stubGlobal('location', { search: '?canyonWaves=true&fallUp=on' });
    expect(surfZoneConfigFor(settings, 5, false).fallUp).toBe('on');
    expect(surfZoneConfigFor(settings, 5, false, { fallUp: undefined }).fallUp).toBeUndefined();
    vi.stubGlobal('location', { search: '?canyonWaves=true' });
    expect(surfZoneConfigFor(settings, 5, false).fallUp).toBeUndefined();
  });

  it('held, it brings the head out sooner; let go, the surfer floats up as today', () => {
    const today = up({}, HELD);
    expect(up({ fallUp: 'on' }, HELD)).toBeLessThan(0.7 * today);
    expect(up({ fallUp: 'on' }, REST)).toBe(up({}, REST));
    expect(today).toBe(up({}, REST));
  });

  it('in water too rough to swim in it moves nothing and costs no breath', () => {
    const run = (options: RideSessionOptions, input: typeof REST) => {
      const water = sea(1), session = sunk(options, water);
      for (let n = 0; n < 60; n += 1) session.step(STEP, water, input);
      return [session.breath.level, ...session.surfer.nodes.flatMap((node) => node.position.toArray())];
    };
    expect(run({ fallUp: 'on' }, HELD)).toEqual(run({}, REST));
  });

  it('swimming up costs the breath of swimming, and with the head out the arms rest', () => {
    const water = sea(), session = sunk({ fallUp: 'on' }, water), rested = sunk({}, water);
    for (let n = 0; n < 60; n += 1) { session.step(STEP, water, HELD); rested.step(STEP, water, HELD); }
    expect(session.breath.level).toBeLessThan(rested.breath.level);
    for (let n = 0; n < 300; n += 1) session.step(STEP, water, HELD);
    let strokes = 0;
    for (let n = 0; n < 120; n += 1) { session.step(STEP, water, HELD); if (!session.surfer.underwater && session.surfer.lastForces.swim.lengthSq() > 0) strokes += 1; }
    expect(strokes).toBe(0);
  });

  it('changes nothing while riding or paddling: the same to the last bit', () => {
    const run = (options: RideSessionOptions): number[] => {
      const water = new PlaneWater({ depth: 6 }), session = new RideSession(options), out: number[] = [];
      session.place({ x: 0, z: 0, heading: 0, speed: 0, phase: 'prone' }, water);
      for (let n = 0; n < 240; n += 1) { session.step(STEP, water, { paddle: n > 60, popUp: false, reel: n > 120, steer: 0 }); out.push(...session.board.position.toArray(), ...session.rider.position.toArray(), session.breath.level); }
      session.place({ x: 0, z: 0, heading: 0, speed: 6, phase: 'standing', followSurface: true }, water);
      for (let n = 0; n < 60; n += 1) { session.step(STEP, water, { paddle: false, popUp: false, steer: 0.4 }); out.push(...session.board.position.toArray(), ...session.rider.position.toArray()); }
      return out;
    };
    expect(run({ fallUp: 'on' })).toEqual(run({}));
  });
});
