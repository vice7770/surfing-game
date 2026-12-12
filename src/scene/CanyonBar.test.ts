import { expect, it } from 'vitest';
import { beachGround } from '../game/BeachGround';
import { barLayout } from './CanyonBar';
import { BEACH_DETAIL } from './BeachMaterials';
import { canopyPanel, marramTuft, rackBoard } from './MedaoDetails';

it('keeps the waterfront and an aisle to the counter open at each Canyon tide', () => {
  for (const tide of [-0.6, 0, 0.6]) {
    const ground = beachGround({
      init: { grid: { xMin: 0, zMin: -20, spacing: 1, nx: 151, nz: 51 }, focus: { x: 75, z: -16 },
        bed: new Float32Array(), windowXMin: 0, dx: 1 },
      bedAt: (_, z) => 0.06 * Math.min(z, 29.5),
      heightAt: (_, z) => Math.max(tide, 0.06 * z - 0.05),
    }, tide);
    const bar = barLayout(ground);
    expect(bar.blocked(75, ground.spawn.z)).toBe(false);
    expect(bar.blocked(bar.x, bar.z)).toBe(true);
    expect(bar.blocked(bar.x - 3.9, bar.z - 4.9)).toBe(true);
    expect(bar.blocked(bar.x, bar.z - 5)).toBe(true);
    // Walk inland first and then along the aisle. Both must stay connected.
    for (let z = ground.spawn.z; z <= bar.z; z += 0.5) expect(ground.canWalk(75, z)).toBe(true);
    for (let x = 75; x < bar.x - 2.9; x += 0.1) {
      expect(ground.canWalk(x, bar.z)).toBe(true);
      expect(bar.blocked(x, bar.z)).toBe(false);
    }
    // Even the seaward edge of the first parasol's collision envelope is dry.
    for (let x = 65; x <= 105; x += 0.25) {
      expect(bar.blocked(x, ground.waterEnd + 4)).toBe(false);
    }
    expect(bar.z - 4.9 - 1.7 - ground.waterEnd).toBeGreaterThan(4);
    expect(ground.canWalk(bar.x - 4.7, bar.z + 6.7)).toBe(true);
  }
});

it('keeps the parasol and surf rack geometry finite with a pointed board nose', () => {
  const panel = canopyPanel();
  const board = rackBoard();
  for (const geometry of [panel, board]) {
    expect(geometry.index!.count).toBeGreaterThan(0);
    expect(geometry.attributes.normal.array.every(Number.isFinite)).toBe(true);
    geometry.computeBoundingBox();
    expect(geometry.boundingBox!.min.y).toBeLessThan(-0.3);
  }
  expect(board.boundingBox!.max.x).toBeCloseTo(0.243, 2);
  expect(board.attributes.position.getX(board.attributes.position.count - 1)).toBeCloseTo(0);
  board.dispose();
  panel.dispose();
});

it('scales dune grass and terrace shade with the beach setting', () => {
  const shape = marramTuft();
  expect(shape.attributes.normal.array.every(Number.isFinite)).toBe(true);
  expect(shape.index!.count).toBe(BEACH_DETAIL.ultra.blades * 18);
  expect(BEACH_DETAIL.low.blades).toBeLessThan(BEACH_DETAIL.high.blades);
  expect(BEACH_DETAIL.low.shade).toBe(0);
  expect(BEACH_DETAIL.high.shade).toBeLessThan(BEACH_DETAIL.ultra.shade);
  shape.dispose();
});
