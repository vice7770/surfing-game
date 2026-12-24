import { Quaternion, Vector3 } from 'three';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { climbWaterSwitch, surfZoneConfigFor } from '../game/PhysicalMode';
import { physicalSettingsFor } from '../game/SurfConditions';
import { AttachedRider } from './AttachedRider';
import { PlaneWater } from './PlaneWater';
import { RideSession, type RideSessionOptions } from './RideSession';
import { deckHeight, RIDER_PARTS } from './riderPosture';

type Any = any;
const STEP = 1 / 60;

/** The lift on a body climbing back on, N, at the first moment: its parts at `places` (board frame: x, height over the deck, z), the board `down` m under and `pitch` degrees nose up. */
function lift(options: RideSessionOptions, places: readonly (readonly [number, number, number])[], down: number, pitch: number): number {
  const water = new PlaneWater({ depth: 6 }), session = new RideSession(options), { board } = session, rider = session.rider as Any;
  session.place({ x: 0, z: 0, heading: 0, speed: 0, phase: 'prone' }, water);
  board.place(new Vector3(0, -down, 0), new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), (-pitch * Math.PI) / 180), new Vector3());
  const parts = places.flatMap(([x, y, z]) => board.toWorld({ x, y: deckHeight(board.shape, z) + y, z }, new Vector3()).toArray());
  rider.climbFrom(parts, board);
  board.attach(rider);
  rider.waterForces(STEP, board, water);
  return rider.buoyancy.y;
}
/** Full lift of a whole body under water, N: 73 kg at the parts' own density. */
const FULL = (() => { const rider = new AttachedRider(new RideSession({}).board.shape) as Any; return 1025 * 9.81 * RIDER_PARTS.reduce((sum, _, i) => sum + rider.partVolumes[i], 0); })();

/** Lying on the deck (`riderPosture`'s prone places). */
const LYING = [[0, 0.1, -0.52], [0, 0.18, -0.08], [0, 0.32, 0.25], [0.28, 0.05, -0.1], [-0.28, 0.05, -0.1], [0.08, 0.05, -1.05], [-0.08, 0.05, -1.05]] as const;
/** The chest over the deck, hips and legs hanging below the board, within its outline. */
const HANGING = [[0, -0.4, -0.45], [0, 0.18, 0.2], [0, 0.32, 0.5], [0.15, 0.1, 0.2], [-0.15, 0.1, 0.2], [0.08, -0.6, -0.7], [-0.08, -0.6, -0.7]] as const;

describe('climbing back on, only the board itself is dry (`?climbWater=board`)', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('is read only as its value, off by default and pinned off online', () => {
    for (const value of ['board', 'lying']) expect(climbWaterSwitch(`?climbWater=${value}`)).toEqual({ climbWater: value });
    for (const search of ['', '?climbWater', '?climbWater=', '?climbWater=on', '?climbWater=off']) expect(climbWaterSwitch(search), search).toEqual({});
    const settings = physicalSettingsFor('canyon', { swell: 'big', tide: 'mid', wind: 'calm', time: 'midday' }, { stage: 2, compute: 'cpu' });
    vi.stubGlobal('location', { search: '?canyonWaves=true&climbWater=board' });
    expect(surfZoneConfigFor(settings, 5, false).climbWater).toBe('board');
    expect(surfZoneConfigFor(settings, 5, false, { climbWater: undefined }).climbWater).toBeUndefined();
    vi.stubGlobal('location', { search: '?canyonWaves=true' });
    expect(surfZoneConfigFor(settings, 5, false).climbWater).toBeUndefined();
  });

  it('a body whose hips and legs hang below a tilted board keeps their lift; as it ships it loses them', () => {
    const now = lift({}, HANGING, 1.2, 30), board = lift({ climbWater: 'board' }, HANGING, 1.2, 30);
    // Hips 20 kg and legs 15 of the 73 weigh in as wet: nearly the whole body's lift.
    expect(board).toBeGreaterThan(0.93 * FULL);
    expect(now).toBeLessThan(0.6 * FULL);
  });

  it('a body lying on a level board has exactly the lift it has today', () => {
    for (const down of [0.02, 0.1, 0.3, 1]) expect(lift({ climbWater: 'board' }, LYING, down, 0), `${down} m under`).toBe(lift({}, LYING, down, 0));
  });

  it('grows without a jump as a part passes up through the board', () => {
    let last: number | undefined;
    for (let y = -0.4; y <= 0.4; y += 0.01) {
      const here = lift({ climbWater: 'board' }, LYING.map(([x, h, z], i) => (i === 0 ? [x, y, z] : [x, h, z]) as [number, number, number]), 1.2, 0);
      if (last !== undefined) expect(Math.abs(here - last), `hips ${y.toFixed(2)} m over the deck`).toBeLessThan(25);
      last = here;
    }
  });

  it("a surfer lying nose up under still water tips over backwards; with 'lying' they float back to where they rest", () => {
    const settle = (options: RideSessionOptions): { on: boolean; head: number; y: number } => {
      const water = new PlaneWater({ depth: 6 }), session = new RideSession(options), { board } = session;
      session.place({ x: 0, z: 0, heading: 0, speed: 0, phase: 'prone' }, water);
      board.place(new Vector3(0, -0.5, 0), new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), (-55 * Math.PI) / 180), new Vector3());
      board.attach(session.rider);
      for (let n = 0; n < 600; n += 1) session.step(STEP, water, { paddle: false, popUp: false, steer: 0 });
      return { on: session.rider.attached, head: session.renderPoint(2, new Vector3()).y, y: new Vector3(0, 1, 0).applyQuaternion(board.orientation).y };
    };
    for (const options of [{}, { climbWater: 'board' }] as const) expect(settle(options).on).toBe(false);
    const lying = settle({ climbWater: 'lying' });
    expect(lying.on).toBe(true);
    expect(lying.head).toBeGreaterThan(0.18);
    expect(lying.y).toBeGreaterThan(0.98);
  });

  it('changes nothing before a climb: lying, paddling and standing are the same to the last bit', () => {
    const run = (options: RideSessionOptions): number[] => {
      const water = new PlaneWater({ depth: 6 }), session = new RideSession(options), out: number[] = [];
      session.place({ x: 0, z: 0, heading: 0, speed: 0, phase: 'prone' }, water);
      for (let n = 0; n < 240; n += 1) { session.step(STEP, water, { paddle: n > 60, popUp: false, steer: 0 }); out.push(...session.board.position.toArray(), ...session.board.orientation.toArray(), ...session.rider.position.toArray()); }
      session.place({ x: 0, z: 0, heading: 0, speed: 6, phase: 'standing', followSurface: true }, water);
      for (let n = 0; n < 60; n += 1) { session.step(STEP, water, { paddle: false, popUp: false, steer: 0.4 }); out.push(...session.board.position.toArray(), ...session.rider.position.toArray()); }
      return out;
    };
    expect(run({ climbWater: 'board' })).toEqual(run({}));
  });
});
