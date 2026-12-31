import { describe, expect, it } from 'vitest';
import { foamOrderSwitches } from '../water/foamEngine';
import { SOLID_ORDER } from '../SteepStripMesh';
import { FoamLive } from './FoamLive';
import { PIECES_FIRST, PIECES_ORDER } from './FoamPieces';

describe('the order the foam is drawn in, `?foamFirst=on` and `?foamNear=on`', () => {
  it('is today\'s without the words, and each word stands by itself', () => {
    for (const search of ['', '?foamFirst', '?foamFirst=off&foamNear=off', '?foamFirst=1', '?foamfirst=on']) expect(foamOrderSwitches(search), search).toEqual({ first: false, near: false });
    expect(foamOrderSwitches('?foamFirst=on')).toEqual({ first: true, near: false });
    expect(foamOrderSwitches('?foamNear=on')).toEqual({ first: false, near: true });
  });

  it('comes before all the solid water but after the sky, and under the glow, which reads the picture\'s alpha, where it was', () => {
    // The sky's own: `Environment.ts`. The solid water: the steep face's, and the deep water's -1.
    expect(PIECES_FIRST).toBeGreaterThan(-10);
    expect(PIECES_FIRST).toBeLessThan(Math.min(SOLID_ORDER, -1));
    const mesh = { renderOrder: PIECES_ORDER }, live = (first: boolean) => ({ order: { first, near: false }, pieces: { mesh } }) as unknown as FoamLive;
    FoamLive.prototype.drawFirst.call(live(false), true);
    expect(mesh.renderOrder).toBe(-0.35);
    FoamLive.prototype.drawFirst.call(live(true), true);
    expect(mesh.renderOrder).toBe(PIECES_FIRST);
    FoamLive.prototype.drawFirst.call(live(true), false);
    expect(mesh.renderOrder).toBe(-0.35);
  });
});
