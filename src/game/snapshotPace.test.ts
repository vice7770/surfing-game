import { describe, expect, it } from 'vitest';
import { seaStepSwitch, snapshotPaceSwitch, stepsPerPicture } from './snapshotPace';

describe('snapshotPace', () => {
  it('is on only when the address says picture', () => {
    expect(snapshotPaceSwitch('?snapshotPace=picture')).toBe(true);
    expect(snapshotPaceSwitch('?snapshotPace=step')).toBe(false);
    expect(snapshotPaceSwitch('')).toBe(false);
  });

  it('takes the long step only when the address says so', () => {
    expect(['?seaStep=long', '?seaStep=short', ''].map((search) => seaStepSwitch(search))).toEqual([{ seaStep: 'long' }, {}, {}]);
  });

  it('puts two steps together at the 30 limit only', () => {
    expect([1000 / 30, 1000 / 60, 0, 1000 / 20].map(stepsPerPicture)).toEqual([2, 1, 1, 1]);
  });
});
