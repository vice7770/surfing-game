import { describe, expect, it } from 'vitest';
import { SnapCoil } from './snapCoil';

const steep = Math.cos(40 * Math.PI / 180);
const shallow = Math.cos(30 * Math.PI / 180);

function press(side = 1, ticks = 15) {
  const coil = new SnapCoil();
  for (let i = 0; i < ticks; i++) expect(coil.tick(1, side, steep, side * 0.3, true, side)).toBeUndefined();
  return coil;
}

describe('steep Snap shoulder lead', () => {
  it('mirrors the turn, starts at release and hands twist back after one short effort', () => {
    for (const side of [1, -1, 0.6, -0.6]) {
      const coil = press(side);
      for (let i = 0; i < 12; i++) {
        expect(coil.tick(0, side, steep, Math.sign(side) * 0.3, true, side)).toBeCloseTo(side * 90);
      }
      for (let i = 0; i < 30; i++) expect(coil.tick(0, side, steep, Math.sign(side) * 0.3, true, side)).toBeUndefined();
    }
  });

  it('requires a deliberate press, steep release, support and lean into the new turn', () => {
    for (const coil of [new SnapCoil(), press(1, 5), press(0.3), press(-1)]) {
      expect(coil.tick(0, 1, steep, 0.3, true, 1)).toBeUndefined();
    }
    for (const turn of [-1, 0]) {
      const coil = press();
      expect(coil.tick(0, 1, steep, 0.3, true, turn)).toBeUndefined();
      expect(coil.tick(0, 1, steep, 0.3, true, 1)).toBeUndefined();
    }
    for (const [normalY, bank, supported] of [[shallow, 0.3, true], [steep, 0.3, false], [steep, -0.3, true], [steep, 0.05, true]] as const) {
      const coil = press();
      expect(coil.tick(0, 1, normalY, bank, supported, 1)).toBeUndefined();
      expect(coil.tick(0, 1, steep, 0.3, true, 1)).toBeUndefined();
    }
  });

  it('cancels immediately on a reset, new press, lost support, centring or reversal and never resumes that release', () => {
    for (const stop of [
      (c: SnapCoil) => c.reset(),
      (c: SnapCoil) => c.tick(1, 1, steep, 0.3, true, 1),
      (c: SnapCoil) => c.tick(0, 1, steep, 0.3, false, 1),
      (c: SnapCoil) => c.tick(0, 0, steep, 0.3, true, 1),
      (c: SnapCoil) => c.tick(0, -1, steep, -0.3, true, 1),
      (c: SnapCoil) => c.tick(0, 1, steep, -0.1, true, 1),
    ]) {
      const coil = press();
      expect(coil.tick(0, 1, steep, 0.3, true, 1)).toBeDefined();
      expect(stop(coil)).toBeUndefined();
      expect(coil.tick(0, 1, steep, 0.3, true, 1)).toBeUndefined();
    }
  });
});
