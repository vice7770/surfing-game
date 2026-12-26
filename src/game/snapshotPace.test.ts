import { describe, expect, it } from 'vitest';
import { snapshotPaceSwitch, stepsPerPicture } from './snapshotPace';

describe('snapshotPace', () => {
  it('is on only when the address says picture', () => {
    expect(snapshotPaceSwitch('?snapshotPace=picture')).toBe(true);
    expect(snapshotPaceSwitch('?snapshotPace=step')).toBe(false);
    expect(snapshotPaceSwitch('')).toBe(false);
  });

  it('puts two steps together at the 30 limit only', () => {
    expect([1000 / 30, 1000 / 60, 0, 1000 / 20].map(stepsPerPicture)).toEqual([2, 1, 1, 1]);
  });
});
