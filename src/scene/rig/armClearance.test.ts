import { beforeEach, describe, expect, it } from 'vitest';
import { Vector3 } from 'three';
import { ArmClearance, between, type Bar } from './armClearance';
import { solveTwoBone } from './twoBoneIk';

const UPPER = 0.25;
const LOWER = 0.22;
const shoulder = new Vector3(0, 0, 0);
const front = new Vector3(0, 0, 1);
const thigh = (x: number, z: number): Bar => ({ from: new Vector3(x - 0.3, -0.3, z), to: new Vector3(x + 0.3, -0.3, z), least: 0.11 });
let arm = new ArmClearance();
beforeEach(() => { arm = new ArmClearance(); });

function gap(target: Vector3, pole: Vector3, bar: Bar): number {
  const elbow = new Vector3();
  const wrist = new Vector3();
  solveTwoBone(shoulder, UPPER, LOWER, target, pole, elbow, wrist);
  return between(elbow, wrist, bar.from, bar.to, new Vector3()).gap;
}

describe('ArmClearance', () => {
  it('finds the nearest points of two bars', () => {
    const off = new Vector3();
    const { gap: far, at } = between(new Vector3(0, 0, 0), new Vector3(0, -1, 0), new Vector3(-1, -0.25, 0.3), new Vector3(1, -0.25, 0.3), off);
    expect(far).toBeCloseTo(0.3, 6);
    expect(at).toBeCloseTo(0.25, 6);
    expect(off.z).toBeCloseTo(-0.3, 6);
    expect(between(new Vector3(0, 0, 0), new Vector3(0, -1, 0), new Vector3(0.1, -2, 0), new Vector3(0.1, -3, 0), off).gap).toBeCloseTo(Math.hypot(1, 0.1), 6);
  });

  it('leaves an arm alone that is clear of everything', () => {
    const target = new Vector3(0, -0.42, 0.1);
    const pole = new Vector3(0, 0, -1);
    arm.clear(shoulder, UPPER, LOWER, target, pole, [thigh(0, -0.5)], front, 1, 0);
    expect(target.distanceTo(new Vector3(0, -0.42, 0.1))).toBeLessThan(1e-9);
    expect(pole.distanceTo(new Vector3(0, 0, -1))).toBeLessThan(1e-9);
  });

  it('swings the elbow out of a leg and leaves a hand at the water where it is', () => {
    const target = new Vector3(0, -0.36, 0.1);
    const pole = new Vector3(-1, 0, 0.1);
    const bar = thigh(0, 0.03);
    const was = gap(target, pole, bar);
    arm.clear(shoulder, UPPER, LOWER, target, pole, [bar], front, 0, 0);
    expect(target.distanceTo(new Vector3(0, -0.36, 0.1))).toBeLessThan(1e-9);
    expect(gap(target, pole, bar)).toBeGreaterThan(was + 0.02);
  });

  it('moves a free hand on where the elbow alone does not do', () => {
    const target = new Vector3(0, -0.46, 0.02);
    const pole = new Vector3(0, 0, -1);
    const bar = thigh(0, 0);
    arm.clear(shoulder, UPPER, LOWER, target, pole, [bar], front, 1, 0);
    expect(gap(target, pole, bar)).toBeGreaterThan(0.09);
  });

  it('never jumps as a leg comes through the arm', () => {
    let last: { elbow: Vector3; wrist: Vector3 } | undefined;
    // A leg at 1 m/s, 60 pictures a second.
    for (let i = 0; i <= 40; i += 1) {
      const target = new Vector3(0, -0.4, 0.08);
      const pole = new Vector3(0.1, 0, -1);
      arm.clear(shoulder, UPPER, LOWER, target, pole, [thigh(0, -0.3 + i / 60)], front, 1, i / 60);
      const elbow = new Vector3();
      const wrist = new Vector3();
      solveTwoBone(shoulder, UPPER, LOWER, target, pole, elbow, wrist);
      if (last) {
        expect(elbow.distanceTo(last.elbow)).toBeLessThan(0.07);
        expect(wrist.distanceTo(last.wrist)).toBeLessThan(0.07);
      }
      last = { elbow, wrist };
    }
  });
});
