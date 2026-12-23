import { Quaternion, Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import type { WaterSample } from '../physics/SurfWater';
import type { FaceRide } from './faceRide';
import { tryOn, type Trials } from './knowWall';

const TICK = 1 / 60;
type Wall = NonNullable<Trials['wall']>;

/** What the surfer is told, tick by tick, on the way along a wall 70° steep at its crest and level behind it. The wall runs to the beach (+z) at 7 m/s, the board points along the wave and goes the same way at 4 m/s. */
function told(wall: Partial<Wall>, readsRoll = false): { tilt: number; weight: number }[] {
  const face = { time: 0 };
  const water = {
    sampleAt(_x: number, _y: number, z: number, out: WaterSample): void {
      const ahead = z - 7 * face.time;
      const slope = ahead < 0 ? 0 : (70 * Math.PI / 180) * Math.max(0, 1 - ahead / 2.5);
      out.normalX = 0; out.normalY = Math.cos(slope); out.normalZ = Math.sin(slope);
    },
  };
  const board = { position: new Vector3(0, 0, 3), velocity: new Vector3(0, 0, 4), orientation: new Quaternion() };
  const rider = { heading: new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), Math.PI / 2), predictor: { tick: (): number[] => [0, 0] }, readsRoll };
  const said = tryOn({ face, water, session: { rider, board }, side: 1, time: 0 } as unknown as FaceRide, { wall: { ahead: 0.3, from: 25, full: 45, as: 'frame', ...wall } });
  const all: { tilt: number; weight: number }[] = [];
  for (let n = 0; n < 60; n += 1) {
    (rider.predictor.tick as (...all: unknown[]) => number[])([0, 0, 0, 0, 0, 0, 0], 5, 0, 0, undefined, { twist: 100 });
    all.push({ ...said });
    face.time += TICK;
    board.position.z += 4 * TICK;
  }
  return all;
}

const jump = (all: { tilt: number }[]): number => Math.max(...all.slice(1).map((one, i) => Math.abs(one.tilt - all[i].tilt)));

describe('the wall told to the surfer ahead of time', () => {
  it('jumped to level at full weight as soon as the look ahead passed the crest', () => {
    const all = told({});
    expect(jump(all)).toBeGreaterThan(40);
    expect(all.some((one) => one.weight === 1 && Math.abs(one.tilt) < 1)).toBe(true);
  });

  it('keeps the steepest water on the way there with `steepest`', () => {
    for (const readsRoll of [false, true]) {
      const all = told({ steepest: true }, readsRoll);
      expect(jump(all)).toBeLessThan(4);
      // Until the board itself is over the crest (a second in), what is told is the crest's own 70°.
      expect(all[50].tilt).toBeGreaterThan(66);
      expect(all[50].weight).toBe(1);
    }
  });

  it('says how far a surfer square to that water leans across the board, with `rollRead`', () => {
    // The wall straight across the board: both ways of reading it are the slope. The board turned 60° up it: asin(sin 70° · cos 60°) = 28°, where the level reading says atan(tan 70° · cos 60°) = 54°.
    const face = { time: 0 }, sin = Math.sin(70 * Math.PI / 180), cos = Math.cos(70 * Math.PI / 180);
    const water = { sampleAt: (_x: number, _y: number, _z: number, out: WaterSample): void => { out.normalX = 0; out.normalY = cos; out.normalZ = sin; } };
    const at = (degrees: number, readsRoll: boolean): number => {
      const rider = { heading: new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), degrees * Math.PI / 180), predictor: { tick: (): number[] => [0, 0] }, readsRoll };
      const said = tryOn({ face, water, session: { rider, board: { position: new Vector3(), velocity: new Vector3(), orientation: new Quaternion() } }, side: 1, time: 0 } as unknown as FaceRide, { wall: { ahead: 0.3, from: 25, full: 45, as: 'frame', steepest: true } });
      (rider.predictor.tick as (...all: unknown[]) => number[])([0, 0, 0, 0, 0, 0, 0], 5, 0, 0, undefined, { twist: 100 });
      return said.tilt;
    };
    expect(at(90, true)).toBeCloseTo(70, 9);
    expect(at(90, false)).toBeCloseTo(70, 9);
    expect(at(150, true)).toBeCloseTo(Math.asin(sin * 0.5) * 180 / Math.PI, 9);
    expect(at(150, false)).toBeCloseTo(Math.atan((sin / cos) * 0.5) * 180 / Math.PI, 9);
  });
});
