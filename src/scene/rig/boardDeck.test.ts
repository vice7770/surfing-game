import { type Material, DoubleSide, Mesh, Raycaster, Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { buildBoardShape } from '../../physics/boardShape';
import { createBoardMesh } from '../BoardMesh';
import { BOARD_CENTRE, deckAt, drawnDeckAt, railHalfWidth } from './boardDeck';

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
});
