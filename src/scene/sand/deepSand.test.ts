import { ShaderLib, Vector3, type WebGLRenderer } from 'three';
import { describe, expect, it } from 'vitest';
import { beachSandDeep } from '../beachSandSwitch';
import { SpotSeabed } from '../SpotSeabed';
import { WaterSurface } from '../WaterSurface';
import { DeepSand } from './DeepSand';
import { CELL, PIECE, SAND, SandBed, type SoleInSand } from './SandBed';
import { lightForms, sandSun } from './sandLight';
import { RIPPLES, rippleGrid, rippleProfile } from './sandRipples';

const foot = (over: Partial<SoleInSand> = {}): SoleInSand => ({
  side: 'left', x: 0, z: 0, heading: 0.4, length: 0.24, heel: 0.03, toes: 0.045, damp: 0, soaked: 0, push: 0, ...over,
});
/** A step as the walk gives it: the foot goes down over six pictures, stands, and leaves. */
function step(bed: SandBed, sole: SoleInSand, stands = 20): void {
  for (let k = 1; k <= 6; k += 1) bed.press({ ...sole, heel: sole.heel * k / 6, toes: sole.toes * k / 6 });
  for (let k = 0; k < stands; k += 1) bed.press(sole);
  for (let k = 0; k < 8; k += 1) bed.press({ ...sole, heel: -0.05, toes: sole.toes * (1 - k / 8) });
}
/** What went down and what came up, in cubic metres, and the steepest slope between neighbours. */
function measure(bed: SandBed): { down: number; up: number; deepest: number; highest: number; steepest: number } {
  let down = 0, up = 0, deepest = 0, highest = 0, steepest = 0;
  for (const p of bed.pieces.values()) for (let j = 0; j < PIECE; j += 1) for (let i = 0; i < PIECE; i += 1) {
    const x = p.i * PIECE + i, z = p.j * PIECE + j, h = p.height[j * PIECE + i];
    if (h < 0) down -= h; else up += h;
    deepest = Math.min(deepest, h);
    highest = Math.max(highest, h);
    steepest = Math.max(steepest, Math.abs(h - bed.heightOf(x + 1, z)) / CELL, Math.abs(h - bed.heightOf(x, z + 1)) / CELL);
  }
  return { down: down * CELL * CELL, up: up * CELL * CELL, deepest, highest, steepest };
}

describe('?beachSand=deep', () => {
  it('is off by default and only this word turns it on', () => {
    expect(beachSandDeep('', true)).toBe(false);
    expect(beachSandDeep('?beachSand=deep', true)).toBe(true);
    expect(beachSandDeep('?beachSand=on', true)).toBe(false);
    expect(beachSandDeep('?beachSand=deep', false)).toBe(false);
  });
});

describe('the sand under a foot', () => {
  it('goes down as deep as the foot stands and never raises more than it lost', () => {
    for (const [damp, soaked] of [[0, 0], [1, 0], [1, 1]]) {
      const bed = new SandBed();
      const k = damp ? 0.25 : 1;
      step(bed, foot({ damp, soaked, heel: 0.03 * k, toes: 0.045 * k }));
      const m = measure(bed);
      expect(m.up).toBeGreaterThan(0);
      expect(m.up).toBeLessThan(m.down);
      expect(-m.deepest).toBeLessThanOrEqual(0.0451 * k);
      expect(-m.deepest).toBeGreaterThan(0.02 * k);
    }
  });

  it('dry sand comes to rest at its own angle; damp sand keeps a steeper wall', () => {
    const slope = (damp: number) => {
      const bed = new SandBed();
      step(bed, foot({ damp }));
      for (let k = 0; k < 60; k += 1) bed.press(foot({ damp, heel: -1, toes: -1 }));
      return measure(bed).steepest;
    };
    const dry = slope(0), damp = slope(1);
    expect(dry).toBeLessThan(SAND.rest.dry * 1.06);
    expect(damp).toBeGreaterThan(dry * 1.3);
  });

  it('a wave takes the print and the ripples within its 1.65 s, and leaves the dry one', () => {
    const bed = new SandBed();
    step(bed, foot());
    step(bed, foot({ x: 4, z: 0 }));
    const dry = bed.heightOf(Math.round(4.05 / CELL), Math.round(0.12 / CELL));
    for (let t = 0; t < 0.6; t += 1 / 60) bed.wash(1 / 60, (x) => x < 2 ? 0.05 : 0);
    expect(bed.heightOf(4, 10)).toBeLessThan(0);
    for (let t = 0; t < 1.2; t += 1 / 60) bed.wash(1 / 60, () => 0);
    for (const p of bed.pieces.values()) if ((p.i + 1) * PIECE * CELL < 2) { expect(Math.max(...p.height.map(Math.abs))).toBe(0); expect(Math.max(...p.ripples)).toBe(0); }
    expect(bed.heightOf(Math.round(4.05 / CELL), Math.round(0.12 / CELL))).toBe(dry);
  });

  it('two steps on one place, and any order of pieces, keep the sand where the world has it', () => {
    const a = new SandBed(), b = new SandBed();
    step(a, foot({ x: 0.79, z: 0.81 }));
    step(b, foot({ x: 0.79 + PIECE * CELL * 3, z: 0.81 - PIECE * CELL * 5 }));
    for (let z = 40; z < 110; z += 3) for (let x = 40; x < 110; x += 3) expect(b.heightOf(x + PIECE * 3, z - PIECE * 5)).toBeCloseTo(a.heightOf(x, z), 6);
  });
});

describe('the wind ripples', () => {
  it('have a long side to the wind and a lee at the angle sand slides at', () => {
    let up = 0, down = 0;
    for (let u = 0; u < 1; u += 0.001) {
      const s = (rippleProfile(u + 0.001) - rippleProfile(u)) / 0.001 * RIPPLES.height / RIPPLES.spacing;
      up = Math.max(up, s);
      down = Math.min(down, s);
    }
    expect(Math.atan(up) * 57.3).toBeLessThan(16);
    expect(-Math.atan(down) * 57.3).toBeGreaterThan(20);
    expect(-Math.atan(down) * 57.3).toBeLessThan(35);
  });
  it('repeat without a seam', () => {
    const g = rippleGrid(1);
    let across = 0, inside = 0;
    for (let j = 0; j < g.nz; j += 1) {
      across = Math.max(across, Math.abs(g.heights[j * g.nx] - g.heights[j * g.nx + g.nx - 1]));
      inside = Math.max(inside, Math.abs(g.heights[j * g.nx + 500] - g.heights[j * g.nx + 499]));
    }
    expect(across).toBeLessThan(inside * 1.3 + 1e-4);
  });
});

describe('the light on it', () => {
  it('flat sand is today\'s sand', () => {
    const grid = { heights: new Float32Array(64), nx: 8, nz: 8, dx: CELL, dz: CELL };
    const out = { sun: new Float32Array(64), sky: new Float32Array(64) };
    for (const y of [0.04, 0.1, 0.74]) {
      lightForms(grid, sandSun({ x: 0.6, y, z: -0.8 }), 'hold', out);
      for (let k = 0; k < 64; k += 1) { expect(out.sun[k]).toBeCloseTo(1, 5); expect(out.sky[k]).toBeCloseTo(1, 5); }
    }
  });
  it('the sun\'s share falls with its height', () => {
    const share = (deg: number) => sandSun({ x: Math.cos(deg / 57.3), y: Math.sin(deg / 57.3), z: 0 }).share;
    expect(share(47.9)).toBeGreaterThan(share(6.1));
    expect(share(6.1)).toBeGreaterThan(share(2.1) - 1e-9);
  });
});

describe('the map that goes with the walker', () => {
  // A card that takes everything.
  const renderer = { getContext: () => ({ texSubImage2D() {}, generateMipmap() {} }), initTexture() {}, properties: { get: () => ({}) }, state: { activeTexture() {}, bindTexture() {}, pixelStorei() {} } } as unknown as WebGLRenderer;
  const read = (sand: DeepSand) => (sand as unknown as { bytes: Uint8Array }).bytes;
  const at = (bytes: Uint8Array, x: number, z: number) => {
    const side = Math.sqrt(bytes.length / 4), wrap = (v: number) => ((v % side) + side) % side, k = (wrap(z) * side + wrap(x)) * 4;
    return [bytes[k], bytes[k + 1], bytes[k + 2], bytes[k + 3]];
  };

  it('keeps every point where it is in the world, there and back, and leaves nothing of what went out', () => {
    const sand = new DeepSand();
    sand.setSky(new Vector3(0.5, 0.6, -0.6), 0);
    sand.update(renderer, 0, 0);
    step(sand.bed, foot({ x: 0.3, z: 0.2 }));
    for (let k = 0; k < 12; k += 1) sand.update(renderer, 0, 0);
    const seen: number[][] = [];
    const look = () => { const out: number[] = []; for (let z = 10; z < 70; z += 3) for (let x = 20; x < 90; x += 3) out.push(...at(read(sand), x, z)); return out; };
    seen.push(look());
    expect(new Set(seen[0]).size).toBeGreaterThan(20);
    // What comes in is lit over the next pictures.
    const walk = (x: number, z: number) => { for (let k = 0; k < 12; k += 1) sand.update(renderer, x, z); };
    for (const x of [1.4, 3.1, 5.2]) { walk(x, 0.4); seen.push(look()); }
    for (const one of seen) expect(one).toEqual(seen[0]);
    // Far away the same bytes hold other, untouched sand.
    sand.update(renderer, 60, 0);
    expect(new Set(look()).size).toBeLessThanOrEqual(4);
    sand.update(renderer, 0.2, 0);
    expect(look()).toEqual(seen[0]);
  });
});

describe('a ride', () => {
  it('has the sand\'s program of today, also after a walk on the giving sand', () => {
    const water = new WaterSurface({ grid: { xMin: 0, zMin: 0, spacing: 1, nx: 4, nz: 4 }, time: 0, bedRevision: 0, write: () => {}, writeBed: () => {} });
    const seabed = new SpotSeabed();
    seabed.useSandTexture(true);
    seabed.useCaustics(water.causticUniforms, water.causticSource as never);
    const program = () => {
      const shader = { uniforms: {} as Record<string, unknown>, vertexShader: ShaderLib.basic.vertexShader, fragmentShader: ShaderLib.basic.fragmentShader };
      seabed.mesh.material.onBeforeCompile(shader as never, undefined as never);
      return { key: seabed.mesh.material.customProgramCacheKey(), text: shader.fragmentShader + shader.vertexShader };
    };
    const ride = program();
    expect(ride.text).not.toContain('sandTrack');
    const sand = new DeepSand();
    for (const detail of ['full', 'some', 'none'] as const) {
      sand.setDetail(detail);
      seabed.useDeepSand(sand);
      const walk = program();
      expect(walk.text).toContain('sandTrack');
      expect(walk.key).not.toBe(ride.key);
      expect(walk.text.includes('gl_FragDepth')).toBe(detail !== 'none');
    }
    seabed.useDeepSand(undefined);
    expect(program()).toEqual(ride);
    water.dispose();
  });
});
