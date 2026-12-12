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

  it('allows a thin wash but keeps the walker off flooded sand and inside the walkable strip', () => {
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
    expect(canWalk(0, 29)).toBe(true);
    expect(canWalk(0, 49.5)).toBe(false);
  });

  it('continues the rendered grade past the final water cell without extrapolating the last wash', () => {
    const ground = beachGround({
      init: { grid: { xMin: -20, zMin: -20, spacing: 1, nx: 41, nz: 51 }, focus: { x: 0, z: -16 },
        bed: new Float32Array(), windowXMin: -20, dx: 1 },
      bedAt: (_, z) => Math.min(z, 29.5) * 0.06,
      heightAt: (_, z) => {
        if (z > 30) throw new Error('queried water beyond its grid');
        return 2.5;
      },
    }, 0.6);
    expect(ground.canWalk(0, 30)).toBe(false);
    expect(ground.canWalk(0, ground.spawn.z)).toBe(true);
    for (const z of [29, 30, 30.1, 41, 48]) expect(ground.heightAt(0, z)).toBeCloseTo(z * 0.06, 6);
    expect(ground.canWalk(0, 41)).toBe(true);
    expect(ground.canWalk(19, 41)).toBe(false);
  });
});
