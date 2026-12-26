import { type Material, DoubleSide, Mesh, Raycaster, Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { buildBoardShape } from '../../physics/boardShape';
import { createBoardMesh } from '../BoardMesh';
import { BOARD_CENTRE, BOARD_LENGTH, deckAt, drawnDeckAt, outOfBoard, railHalfWidth } from './boardDeck';

describe('the top of the board as it is drawn', () => {
  const board = createBoardMesh(buildBoardShape());
  board.updateMatrixWorld(true);
  board.traverse((part) => {
    if (part instanceof Mesh) for (const material of [part.material].flat() as Material[]) material.side = DoubleSide;
  });
  const top = (x: number, z: number) => {
    const from = new Vector3(x, 2, z).sub(BOARD_CENTRE);
    return new Raycaster(from, new Vector3(0, -1, 0)).intersectObject(board, true)[0].point.y + BOARD_CENTRE.y;
  };

  it('is where the mesh is, within the pad\'s grooves', () => {
    for (const z of [-0.85, -0.75, -0.6, -0.3, 0, 0.2, 0.35, 0.5]) for (const across of [-0.9, -0.6, -0.3, 0, 0.3, 0.6, 0.9]) {
      const x = across * railHalfWidth(z);
      expect(Math.abs(drawnDeckAt(x, z) - top(x, z)), `${x.toFixed(2)} across, ${z} along`).toBeLessThan(0.004);
    }
  });

  it('falls off toward the rails, from the line down the middle the physics stands on', () => {
    expect(drawnDeckAt(0, 0.2)).toBeCloseTo(deckAt(0.2), 6);
    expect(deckAt(0.2) - drawnDeckAt(0.7 * railHalfWidth(0.2), 0.2)).toBeGreaterThan(0.025);
  });

  it('tells how far a place is out of its skin: from the mesh\'s own top and bottom, and beside it from its edge', () => {
    const by = { out: 0, inward: 0, over: 0, thick: 0 }, bottom = (x: number, z: number) => {
      const from = new Vector3(x, -2, z).sub(BOARD_CENTRE);
      // The fins hang under it: the last skin before the deck.
      const hits = new Raycaster(from, new Vector3(0, 1, 0)).intersectObject(board, true).map((hit) => hit.point.y + BOARD_CENTRE.y).filter((y) => y < top(x, z) - 0.012);
      return Math.max(...hits);
    };
    for (const z of [-0.5, -0.2, 0, 0.3, 0.5]) for (const across of [-0.7, -0.3, 0.05, 0.5]) {
      const x = across * railHalfWidth(z), over = top(x, z), under = bottom(x, z), name = `${x.toFixed(2)} across, ${z} along`;
      expect(Math.abs(outOfBoard(x, over + 0.06, z, by).out - 0.06), `over the deck, ${name}`).toBeLessThan(0.012);
      expect(by.over).toBeGreaterThan(0);
      expect(Math.abs(outOfBoard(x, under - 0.06, z, by).out - 0.06), `under it, ${name}`).toBeLessThan(0.012);
      expect(by.over).toBeLessThan(0);
      expect(outOfBoard(x, (over + under) / 2, z, by).out, `in it, ${name}`).toBeLessThan(-0.008);
    }
    const half = railHalfWidth(0), middle = drawnDeckAt(half, 0) - 0.004;
    expect(outOfBoard(half + 0.05, middle, 0, by).out).toBeCloseTo(0.05, 2);
    expect(by.inward).toBeCloseTo(-0.05, 2);
    expect(outOfBoard(0, deckAt(BOARD_LENGTH / 2) - 0.01, BOARD_LENGTH / 2 + 0.1, by).out).toBeGreaterThan(0.09);
  });
});
