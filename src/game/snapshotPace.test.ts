import { describe, expect, it } from 'vitest';
import { drawnOnceSwitch, foamPaceSwitch, ordersAhead, seaOrdersSwitch, snapshotPaceSwitch, stepsPerPicture } from './snapshotPace';

describe('snapshotPace', () => {
  it('is on only when the address says picture', () => {
    expect(snapshotPaceSwitch('?snapshotPace=picture')).toBe(true);
    expect(snapshotPaceSwitch('?snapshotPace=step')).toBe(false);
    expect(snapshotPaceSwitch('')).toBe(false);
  });

  it('draws once for two steps, with one snapshot, only when the address says once', () => {
    expect(['?snapshotPace=once', '?snapshotPace=picture', ''].map((search) => [snapshotPaceSwitch(search), drawnOnceSwitch(search)])).toEqual([[true, true], [true, false], [false, false]]);
  });

  it('takes the foam together only when the address says so', () => {
    expect(['?foamPace=picture', '?foamPace=step', ''].map((search) => foamPaceSwitch(search))).toEqual([true, false, false]);
  });

  it('sends an order ahead only when the address says two', () => {
    expect(['?seaOrders=two', '?seaOrders=one', ''].map((search) => seaOrdersSwitch(search))).toEqual([true, false, false]);
  });

  it('sends an order ahead at the 30 limit only, whatever the address says', () => {
    expect([1000 / 30, 1000 / 60, 0, 1000 / 20, 1000 / 120].map(ordersAhead)).toEqual([true, false, false, false, false]);
  });

  it('puts two steps together at the 30 limit only', () => {
    expect([1000 / 30, 1000 / 60, 0, 1000 / 20].map(stepsPerPicture)).toEqual([2, 1, 1, 1]);
  });
});
