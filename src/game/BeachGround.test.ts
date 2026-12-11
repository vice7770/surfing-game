import { describe, expect, it } from 'vitest';
import { beachGround } from './BeachGround';

describe('the Canyon walking ground', () => {
  it('starts on exposed sand and moves the starting point shoreward with the tide', () => {
    const host = {
      init: { grid: { xMin: -20, zMin: -20, spacing: 1, nx: 41, nz: 51 }, focus: { x: 4, z: -16 }, bed: new Float32Array(), windowXMin: -20, dx: 1 },
      bedAt: (_x: number, z: number) => z * 0.06,
      heightAt: (_x: number, z: number) => z * 0.06 - 0.05,
    };
    expect(beachGround(host, 0).spawn).toEqual({ x: 4, z: 5.5 });
    expect(beachGround(host, 0.6).spawn).toEqual({ x: 4, z: 15.5 });
  });

  it('allows a thin wash but keeps the walker off flooded sand and within the render grid', () => {
    let wash = 0.06;
    const host = {
      init: { grid: { xMin: -20, zMin: -20, spacing: 1, nx: 41, nz: 51 }, focus: { x: 0, z: -16 }, bed: new Float32Array(), windowXMin: -20, dx: 1 },
      bedAt: (_x: number, z: number) => z * 0.06,
      heightAt: (_x: number, z: number) => z * 0.06 + (z < 1 ? wash : -0.05),
    };
    const { canWalk } = beachGround(host, 0);
    expect(canWalk(0, 0.5)).toBe(true);
    wash = 0.18;
    expect(canWalk(0, 0.5)).toBe(false);
    expect(canWalk(0, 0.6, { x: 0, z: 0.5 })).toBe(true);
    expect(canWalk(0, 0.4, { x: 0, z: 0.5 })).toBe(false);
    expect(canWalk(0, -0.5)).toBe(false);
    expect(canWalk(19, 3)).toBe(false);
    expect(canWalk(0, 29)).toBe(false);
  });
});
