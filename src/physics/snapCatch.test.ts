import { describe, expect, it } from 'vitest';
import { SnapCatch } from './snapCatch';

const STEP = 1 / 60;

describe('steep Snap catch', () => {
  it('only follows a shoulder lead on the first centre with a deep bank and rising load', () => {
    const exit = new SnapCatch();
    exit.step(STEP, 1, 1, 1.1, true);
    exit.step(STEP, 0, 1, 1.3, true);
    expect(exit.forward).toBe(false);
    for (const [bank, load] of [[0.8, 1.3], [1, 0.9], [-1, 1.3], [1, 1.4], [1, 1.1], [1, 1.05]]) {
      exit.arm(1);
      exit.step(STEP, 1, 1, 1.1, true);
      exit.step(STEP, 0, bank, load, true);
      expect(exit.forward).toBe(false);
      exit.step(STEP, 0, 1, 1.3, true);
      expect(exit.forward).toBe(false);
    }
    exit.arm(1);
    for (let i = 0; i < 50; i++) exit.step(STEP, 1, 1, 1.1, true);
    exit.step(STEP, 0, 1, 1.3, true);
    expect(exit.forward).toBe(false);
  });

  it('mirrors twist and follows the same fore–aft pressure on either edge', () => {
    for (const side of [-1, 1]) {
      const exit = new SnapCatch();
      exit.arm(side);
      for (let i = 0; i < 20; i++) {
        exit.step(STEP, side, side, 1.1, true);
        expect(exit.forward).toBe(false);
        expect(exit.twist).toBe(0);
      }
      for (let i = 0; i < 50; i++) {
        exit.step(STEP, 0, side, 1.3, true);
        expect(exit.forward).toBe(i < 30);
        expect(exit.twist).toBe(i >= 8 && i < 18 ? side * 30 : 0);
      }
    }
  });

  it('extends only the pressure when the feet are still light at centre', () => {
    const exit = new SnapCatch();
    exit.arm(1);
    exit.step(STEP, 1, 1, 1, true);
    for (let i = 0; i < 40; i++) {
      exit.step(STEP, 0, 1, i ? 1.5 : 1.15, true);
      expect(exit.forward).toBe(i < 36);
      expect(exit.twist).toBe(i >= 8 && i < 18 ? 30 : 0);
    }
  });

  it('returns control during and after the twist and does not resume a cancelled exit', () => {
    for (const cancel of [
      (c: SnapCatch) => c.reset(),
      (c: SnapCatch) => c.arm(-1),
      (c: SnapCatch) => c.step(STEP, 1, 1, 1.3, true),
      (c: SnapCatch) => c.step(STEP, -1, 1, 1.3, true),
      (c: SnapCatch) => c.step(STEP, 0, 1, 1.3, false),
    ]) {
      for (const length of [10, 25]) {
        const exit = new SnapCatch();
        exit.arm(1);
        exit.step(STEP, 1, 1, 1.1, true);
        for (let i = 0; i < length; i++) exit.step(STEP, 0, 1, 1.3, true);
        expect(exit.forward).toBe(true);
        cancel(exit);
        expect(exit.forward).toBe(false);
        expect(exit.twist).toBe(0);
        exit.step(STEP, 0, 1, 1.3, true);
        expect(exit.forward).toBe(false);
      }
    }
  });
});
