import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { FOAM_FRONT_FIELD, FOAM_FRONT_STRIDE } from '../../wave/foamEngine/foamBirths';
import { STEEP_AHEAD, STEEP_BACK, STEEP_FLOATS, STEEP_HEAD, STEEP_LANES, STEEP_LANE_STRIDE, emptyLane, steepPlace, type SteepPoint } from '../../wave/steepMap';
import { foamWaterPars } from './foamFill';
import { FoamUnder } from './foamUnder';
import { HALVINGS } from '../water/steepGlsl';
import { SteepWall, withSteepFoam } from './foamSteep';

describe('the live foam on the steep face (`?canyonFace=steep`)', () => {
  it('asks for the drawn water in every program that asks for the water, once, and leaves the others alone', () => {
    expect(withSteepFoam('void main() {}')).toBe('void main() {}');
    const program = withSteepFoam(`${foamWaterPars}\nvoid main() {}`);
    expect(program.split('vec4 foamWaterAt( vec2 xz, out vec2 slope ) {').length).toBe(2);
    expect(program.split('vec4 foamSeaAt( vec2 xz, out vec2 slope ) {').length).toBe(2);
    // The sea's own look comes first, the drawn one asks it.
    expect(program.indexOf('vec4 foamSeaAt(')).toBeLessThan(program.indexOf('vec4 foamWaterAt('));
    expect(program.split('uniform float steepShown;').length).toBe(2);
    expect(() => withSteepFoam(`${foamWaterPars}${foamWaterPars}`)).toThrow('once');
  });

  it('finds the water that stands at a place to a centimetre of height, on a low wall and a high one', () => {
    const point: SteepPoint = { z: 0, q: 0, w: 0 };
    for (const [top, L, m] of [[0.7, 4, 1.8], [1.6, 5.5, 2.4]]) {
      const lane = { ...emptyLane(), zc: 0, L, m, top, low: -0.8, d: 0.4, g: 1, c: 8 };
      const place = (u: number) => { steepPlace(lane, u, point); return { z: point.z, high: point.q * point.w * (lane.top - lane.low) }; };
      for (let u = -STEEP_BACK + 0.5; u < L + STEEP_AHEAD - 0.5; u += 0.037) {
        const asked = place(u);
        let near = -STEEP_BACK, far = L + STEEP_AHEAD, nearAt = near, farAt = far;
        for (let i = 0; i < HALVINGS; i += 1) { const half = 0.5 * (near + far), at = place(half).z; if (at < asked.z) { near = half; nearAt = at; } else { far = half; farAt = at; } }
        const found = place(near + (far - near) * Math.min(1, Math.max(0, (asked.z - nearAt) / Math.max(1e-4, farAt - nearAt))));
        expect(Math.abs(found.high - asked.high), `${top} m, u ${u.toFixed(2)}`).toBeLessThan(0.01);
      }
    }
  });

  /** One wave of whole lanes along x -20 to 24, its crest at z -80 and its step 0.4 m; on a sea at 0.4 of its height. */
  const oneWall = (): Float32Array => {
    const lanes = new Float32Array(STEEP_FLOATS);
    lanes.set([-20, STEEP_LANES, -95, -60]);
    for (let n = 0; n < STEEP_LANES; n += 1) lanes.set([-80, 5, 2.2, 1.6, -0.8, 0.4, 1, 8], STEEP_HEAD + n * STEEP_LANE_STRIDE);
    return lanes;
  };

  it('finds the water that stands at a place on the page as on the card, and its drawn height', () => {
    const wall = new SteepWall().read(oneWall()), lane = { ...emptyLane(), zc: -80, L: 5, m: 2.2, top: 1.6, low: -0.8, d: 0.4, g: 1, c: 8 }, point: SteepPoint = { z: 0, q: 0, w: 0 };
    for (let u = -8; u < 15; u += 0.31) {
      const at = steepPlace(lane, u, point), high = 0.1 + at.w * (-0.8 + 2.4 * at.q - 0.1);
      expect(wall.height(1, at.z, () => 0.1), `u ${u.toFixed(2)}`).toBeCloseTo(high, 1);
      expect(wall.own(1, at.z), `u ${u.toFixed(2)}`).toBeCloseTo(-80 + u, 1);
      expect(wall.ahead).toBeCloseTo(u, 1);
    }
    expect(wall.own(60, -80)).toBeNaN();
    expect(wall.height(60, -80, () => 0.1)).toBe(0.1);
  });

  it('whitens the water that stands under a front of the wall, in the sea\'s own nodes', () => {
    const grid = { nx: 9, nz: 41, spacing: 1, xMin: -4, zMin: -100 }, R = FOAM_FRONT_FIELD;
    const front = new Float32Array(FOAM_FRONT_STRIDE * 9);
    // A young front of 1 m on the drawn crest, half a second after its landing.
    for (let row = 0; row < 9; row += 1) for (const [field, value] of [[R.x, row - 4], [R.z, -79.6], [R.normalZ, 1], [R.width, 1], [R.pace, 8], [R.height, 2.4], [R.depth, 2], [R.foam, 0.2], [R.length, 2.5], [R.thick, 0.3], [R.since, 0.5]]) front[row * FOAM_FRONT_STRIDE + field] = value;
    const white = (wall?: SteepWall) => { const surface = new Float32Array(2 * 9 * 41); new FoamUnder().write(surface, new Float32Array(2 * 9 * 41), grid, front, 9, new Float32Array(9).fill(9), 0, wall); return Array.from({ length: 41 }, (_, j) => surface[2 * (j * 9 + 4) + 1]); };
    const sea = white(), wall = white(new SteepWall().read(oneWall()));
    const last = (list: number[]) => -100 + list.reduce((far, v, j) => (v > 0.3 ? j : far), 0) + 80;
    // Level it reaches 2.5 m ahead of the crest; on the wall the same metres go down the face and use up less of the sea's.
    expect(last(sea)).toBeGreaterThanOrEqual(2);
    expect(last(wall)).toBeLessThan(last(sea));
    expect(Math.max(...wall)).toBeGreaterThan(0.8);
  });

  it('lets no old bubbles shine through the wall ahead of its lip\'s landing, and no sudden ones', () => {
    const grid = { nx: 25, nz: 41, spacing: 1, xMin: -12, zMin: -100 }, R = FOAM_FRONT_FIELD, under = new FoamUnder(), wall = new SteepWall().read(oneWall());
    // The sea says its bubbles stand everywhere. The white runs toward -x at 10 m/s, thin, a metre of front at every half; a lip lands after half a second.
    const glow = (end: number, on?: SteepWall) => {
      const front = new Float32Array(FOAM_FRONT_STRIDE * 40), air = new Float32Array(2 * 25 * 41);
      for (let n = 0; n < air.length; n += 2) air.set([0.2, 0.54], n);
      let rows = 0;
      for (let x = Math.ceil(end) + 0.5; x < 14; x += 1, rows += 1) for (const [field, value] of [[R.x, x], [R.z, -79.6], [R.normalZ, 1], [R.width, 1], [R.pace, 8], [R.height, 2.4], [R.depth, 2], [R.foam, 0.01], [R.length, 1], [R.thick, 0.02], [R.since, (x - end) / 10 - 0.5]]) front[rows * FOAM_FRONT_STRIDE + field] = value;
      under.write(new Float32Array(air.length), air, grid, front, rows, new Float32Array(rows).fill(9), 0, on);
      return (x: number, z: number) => air[2 * ((z + 100) * 25 + x + 12)] * air[2 * ((z + 100) * 25 + x + 12) + 1];
    };
    const now = glow(-6, wall), sea = glow(-6);
    for (const u of [-1, 0, 2, 4]) {
      for (const x of [-11, -7, -4, -2]) expect(now(x, -80 + u), `x ${x}, u ${u}`).toBeLessThan(0.05 * sea(x, -80 + u));
      for (const x of [4, 9]) expect(now(x, -80 + u)).toBeCloseTo(sea(x, -80 + u), 4);
    }
    // Far out and far in, and without a wall, the sea's own.
    for (const z of [-95, -62]) expect(now(-7, z)).toBeCloseTo(0.108, 4);
    expect(sea(-7, -80)).toBeCloseTo(0.108, 4);
    let before = glow(6, wall);
    for (let end = 5.67; end > -8; end -= 1 / 3) { const next = glow(end, wall); for (let x = -12; x <= 10; x += 1) expect(Math.abs(next(x, -78) - before(x, -78)), `end ${end.toFixed(2)}, x ${x}`).toBeLessThan(0.02); before = next; }
  });

  it('keeps the pieces on the wall in the program that moves them, and in no other', () => {
    const lines = readFileSync(fileURLToPath(new URL('./foamMotion.ts', import.meta.url)), 'utf8');
    const program = withSteepFoam(`${foamWaterPars}\n${lines.slice(lines.indexOf('void main() {\n  ivec2 slot'), lines.indexOf('const MOTION_VERTEX'))}`);
    expect(program.split('onWall').length).toBeGreaterThan(6);
    expect(withSteepFoam(`${foamWaterPars}\nvoid main() {}`)).not.toContain('onWall');
  });
});
