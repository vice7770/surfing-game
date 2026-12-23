import { Quaternion, Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { levelHeading } from './boardFrame';

const DEG = Math.PI / 180;
/** A board pitched nose up, rolled, and turned about its own normal, degrees. */
const board = (pitch: number, yaw = 0, roll = 0) => new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), -pitch * DEG)
  .multiply(new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), yaw * DEG)).multiply(new Quaternion().setFromAxisAngle(new Vector3(0, 0, 1), roll * DEG));
const yawOf = (q: Quaternion, standing: boolean) => { const v = levelHeading(q, standing, new Vector3()); return Math.atan2(v.x, v.z) / DEG; };

describe('where a board faces on the level', () => {
  it('is its nose flattened on a deck up to 50 degrees off level, and always without the switch', () => {
    for (const [pitch, roll] of [[0, 0], [-34, 0], [40, 0], [15, 30], [0, 45], [0, -45]]) expect(yawOf(board(pitch, 30, roll), true)).toBeCloseTo(yawOf(board(pitch, 30, roll), false), 9);
    expect(yawOf(board(78, 12), false)).toBeGreaterThan(40);
  });
  it('turns as far as the board turns on a standing face', () => {
    for (const pitch of [70, 78, 90]) for (const yaw of [-40, -12, 12, 40]) expect(yawOf(board(pitch, yaw), true)).toBeCloseTo(yaw, 6);
  });
  it('is one long turn from standing to lying down again, no step more than the board\'s own', () => {
    let last = yawOf(board(78), true);
    for (let i = 1; i <= 60; i += 1) {
      const now = yawOf(board(78 * (1 - i / 60), 150 * (i / 60)), true);
      const step = Math.abs(Math.atan2(Math.sin((now - last) * DEG), Math.cos((now - last) * DEG))) / DEG;
      expect(step, `${i}`).toBeLessThan(6);
      last = now;
    }
    expect(last).toBeCloseTo(150, 6);
  });
  it('is a level unit direction over every way a board can lie', () => {
    for (let p = -90; p <= 90; p += 15) for (let r = -180; r <= 180; r += 30) {
      const v = levelHeading(board(p, 20, r), true, new Vector3());
      expect(v.length()).toBeCloseTo(1, 6);
      expect(Math.abs(v.y)).toBeLessThan(1e-9);
    }
  });
});
