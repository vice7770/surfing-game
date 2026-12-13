import { expect, it } from 'vitest';
import { ShoreMist } from './ShoreMist';

function shore(foam: number, flow = 0) {
  const grid = { xMin: -20, zMin: -20, spacing: 1, nx: 41, nz: 31 };
  const surfaceData = new Float32Array(2 * grid.nx * grid.nz);
  const flowData = surfaceData.slice();
  for (let i = 0; i < grid.nx; i++) {
    const k = (12 * grid.nx + i) * 2 + 1;
    surfaceData[k] = foam;
    flowData[k] = flow;
  }
  return { grid, surfaceData, flowData, beachDepthAt: () => 0.35, contactHeightAt: () => 0 };
}

const walker = { x: 0, z: 0 };

it('needs foaming water and shoreward transport, never just proximity or wind', () => {
  for (const [water, wind] of [[shore(0), 6], [shore(0.7), 0], [shore(0.5), -5]] as const) {
    const shoreMist = new ShoreMist();
    shoreMist.update(water, walker, 0, wind, 'high');
    shoreMist.update(water, walker, 0.5, wind, 'high');
    expect(shoreMist.spray.mesh.visible).toBe(false);
  }
});

it('blows a breaking wave’s mist over a standing walker then clears it after the wave has passed', () => {
  const mist = new ShoreMist();
  const wave = shore(0.6);
  const calm = shore(0);
  let head = 0, suit = 0;
  for (let i = 0; i < 160; i++) {
    mist.update(wave, walker, i / 20, 6, 'high');
    mist.spray.forEachAirborne((x, y, z, width) => {
      if (Math.hypot(x, y - 1.7, z) < width / 2) head++;
      if (Math.hypot(x, y - 0.9, z) < width / 2) suit++;
    });
  }
  expect(head).toBeGreaterThan(0);
  expect(suit).toBeGreaterThan(0);
  const positions = mist.spray.mesh.geometry.getAttribute('position');
  const first = positions.getZ(0);
  mist.update(wave, walker, 7.95, 6, 'high');
  expect(positions.getZ(0)).toBe(first);
  for (let i = 160; i <= 225; i++) mist.update(calm, walker, i / 20, 6, 'high');
  expect(mist.spray.mesh.visible).toBe(false);
});

it('lifts mist from a breaker behind weak residual foam and leaves the sea data alone', () => {
  const mist = new ShoreMist();
  const water = shore(0.55);
  for (let x = 0; x < water.grid.nx; x++) water.surfaceData[(20 * water.grid.nx + x) * 2 + 1] = 0.1;
  const before = water.surfaceData.slice();
  mist.update(water, walker, 0, 6, 'high');
  mist.update(water, walker, 0.05, 6, 'high');
  expect(mist.spray.mesh.visible).toBe(true);
  mist.spray.forEachAirborne((_x, _y, z) => expect(z).toBeLessThan(-7));
  expect(water.surfaceData).toEqual(before);
  mist.clear();
  expect(mist.spray.mesh.visible).toBe(false);
});
