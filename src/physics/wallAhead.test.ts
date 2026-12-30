import { describe, expect, it } from 'vitest';
import { turnWallSwitch } from '../game/PhysicalMode';
import { PlaneWater } from './PlaneWater';
import { RideSession, type RideSessionOptions } from './RideSession';
import type { WaterSample } from './SurfWater';
import { TurnForce } from './turnForce';
import { WALL_AHEAD, WallAhead } from './wallAhead';

/** The surfer's own switches of the version for the test, as `snapMove.test.ts` has them. */
const GAME: RideSessionOptions = {
  rider: 'new', feltFrame: 'deck', riderBody: 'two', stanceReach: 'keep', plantFloor: '6', flows: 'three', legTwist: 'braced', deckHollow: 'dry', frontPump: 'legs', reverseDip: 'sink-pace-compress', climbUnder: 'on', fastRail: 'on',
  bothHeld: 'deeper', waterPicture: 'face', legPace: 'feet', standRise: 'path', balanceKnees: 'off', comeUp: 'across', leanIn: 'quick', slowBoard: 'square', turnForce: 'on', turnHold: 'free', snapMove: 'light',
};
const STEP = 1 / 60, DEG = 180 / Math.PI, PACE = 5, FOOT = 2;

/** A wave that goes toward +z at PACE: a face of 8 degrees up to FOOT m behind the surfer's start, then a wall of `angle` as far as the crest 2 m on, and a gentle back. */
class Wave extends PlaneWater {
  time = 0;
  private readonly wall: PlaneWater;
  private readonly back: PlaneWater;
  constructor(angle: number) {
    const gentle = Math.tan(8 / DEG), steep = Math.tan(angle / DEG);
    super({ slopeX: 0, slopeZ: -gentle, flow: { x: 0, y: 0, z: 0 } });
    this.wall = new PlaneWater({ slopeX: 0, slopeZ: -steep, level: FOOT * (gentle - steep) });
    this.back = new PlaneWater({ slopeX: 0, slopeZ: 0.2, level: FOOT * gentle + 2 * steep + (FOOT + 2) * 0.2 });
  }
  private at(z: number): PlaneWater | undefined { return z < -FOOT - 2 ? this.back : z < -FOOT ? this.wall : undefined; }
  override surfaceAt(x: number, z: number): number { const own = z - PACE * this.time; return this.at(own)?.surfaceAt(x, own) ?? super.surfaceAt(x, own); }
  override sampleAt(x: number, y: number, z: number, out: WaterSample): WaterSample { const own = z - PACE * this.time; return this.at(own)?.sampleAt(x, y, own, out) ?? super.sampleAt(x, y, own, out); }
}

/** The low turn up that wave with the full stick from the start on, toward +x (`side` 1) or -x: per step the lean asked and the tilt under the board, deg, + into the wave, and all that says a ride is the same. */
function ride(options: RideSessionOptions, angle: number, side = 1, stick = 1, frames = 80) {
  const water = new Wave(angle), session = new RideSession(options), rider = session.rider as unknown as { leanProbe: { ask: number }; bank: { angle: number }; turnForce?: TurnForce; waterUp: { y: number } };
  session.place({ x: 0, z: 0, heading: (side * 80) / DEG, speed: 9, phase: 'standing' }, water);
  return Array.from({ length: frames }, (_, i) => {
    session.step(STEP, water, { paddle: false, popUp: false, steer: side * stick });
    water.time = (i + 1) * STEP;
    const { centerOfMass: c, orientation: q } = session.board, wall = rider.turnForce?.wall;
    return { ask: side * rider.leanProbe.ask * DEG, slope: Math.acos(Math.min(1, rider.waterUp.y)) * DEG, say: wall?.share ?? 0, soon: (wall?.soon ?? 0) * side * DEG, row: [c.x * side, c.y, c.z, q.w, q.x, q.y * side, q.z * side, rider.bank.angle * side] };
  });
}

describe('`turnWall=ahead`: the low turn sees a steep wall coming', () => {
  it('is the turn without it to the last digit where no steep wall comes, and without the stick', () => {
    const rows = (r: ReturnType<typeof ride>): number[][] => r.map((s) => s.row);
    expect(rows(ride({ ...GAME, turnWall: 'ahead' }, 24))).toEqual(rows(ride(GAME, 24)));
    expect(rows(ride({ ...GAME, turnWall: 'ahead' }, 55, 1, 0))).toEqual(rows(ride(GAME, 55, 1, 0)));
  });

  it('brings the lean asked up before the wall is under the board, the same to both sides', () => {
    const plain = ride(GAME, 55), seen = ride({ ...GAME, turnWall: 'ahead' }, 55), other = ride({ ...GAME, turnWall: 'ahead' }, 55, -1), near = 20;
    expect(seen[near].slope).toBeLessThan(10);
    expect(seen[near].soon).toBeLessThan(-20);
    expect(seen[near].say).toBe(1);
    expect(seen[near].ask).toBeLessThan(plain[near].ask - 10);
    seen.slice(0, near + 1).forEach((s, i) => s.row.forEach((v, k) => expect(other[i].row[k], `${i}, ${k}`).toBeCloseTo(v, 6)));
  });

  it('asks for the lean of the turn on level water less the tilt to come, and only where that comes up on the inside', () => {
    const asked = (soon: number, share: number, stick = 1): number => {
      const t = new TurnForce(); t.wall = new WallAhead(); t.wall.soon = soon / DEG; t.wall.share = share;
      return t.lean(stick, 7.5, 0.65)! * DEG;
    };
    const level = asked(0, 1);
    expect(asked(-30, 1)).toBeCloseTo(level - 30, 9);
    expect(asked(-60, 1)).toBeLessThan(0);
    expect(asked(-30, 0.5)).toBeCloseTo(level - 15, 9);
    expect(asked(-30, 0)).toBe(level);
    expect(asked(30, 1)).toBe(level);
    expect(asked(30, 1, -1)).toBeCloseTo(-(level - 30), 9);
  });

  it('hurries the lean asked only then, and only on the way out', () => {
    const wall = new WallAhead(); wall.soon = -0.5; wall.share = 1;
    expect(wall.quicker(1.4, 1, -0.2)).toBe(WALL_AHEAD.pace);
    expect(wall.quicker(1.4, 1, 0.2)).toBe(1.4);
    expect(wall.quicker(1.4, -1, 0.2)).toBe(1.4);
    expect(wall.quicker(1.4, 0, -0.2)).toBe(1.4);
    wall.share = 0;
    expect(wall.quicker(1.4, 1, -0.2)).toBe(1.4);
  });

  it('is on with the one word', () => {
    expect(turnWallSwitch('?turnWall=ahead')).toEqual({ turnWall: 'ahead' });
    expect(turnWallSwitch('?turnWall=on')).toEqual({});
    expect(turnWallSwitch('')).toEqual({});
  });
});
