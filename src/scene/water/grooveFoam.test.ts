import { describe, expect, it } from 'vitest';
import { buildBoardShape } from '../../physics/boardShape';
import { SHEET_AT } from '../../physics/boardSpray';
import { SPLASH_AT, SPLASH_STEPS, SPLASH_STRIDE } from '../../wave/boardSplash';
import { BoardGrooveView, groovePars, setGrooveFoam } from './boardGrooveGlsl';
import { GROOVE_FOAM, GROOVE_FOAM_AT, GrooveFoam, withAirOnTop, withDeepAir } from './grooveFoam';
import { RICH_FOAM_FRESH } from './richWaterGlsl';

const DT = 1 / 60, OWN = Object.keys(SPLASH_AT).length;
/** The last rows of a ride at 9 m/s up to step `to`, throwing 80 kg/s in a tilted turn from step `from`. */
function rows(to: number, from = 20): [Float32Array, number] {
  const out = new Float32Array(SPLASH_STEPS * SPLASH_STRIDE), count = Math.min(to, SPLASH_STEPS);
  for (let n = 0; n < count; n += 1) {
    const step = to - count + 1 + n, o = n * SPLASH_STRIDE, turn = step >= from;
    const set = (name: keyof typeof SPLASH_AT, value: number) => { out[o + SPLASH_AT[name]] = value; };
    set('time', step * DT); set('ridden', 2); set('wet', 1); set('vz', 9); set('leftX', 0.2); set('rightX', -0.2); set('sheets', 1);
    set('leftDepth', turn ? 0.2 : 0.03); set('rightDepth', turn ? -0.05 : 0.03);
    out[o + OWN + SHEET_AT.flux] = turn ? 80 : 3;
  }
  return [out, count];
}
const read = (foam: GrooveFoam, time: number) => { const out = new Float32Array(2); foam.at(time, out, 0); return [...out]; };

describe('the foam a turn leaves in its groove', () => {
  it('is the same whatever the picture rate, and none before the turn', () => {
    const at = [1, 3, 15].map((every) => { const foam = new GrooveFoam(); for (let n = every; n <= 60; n += every) foam.push(...rows(n)); return [0.2, 0.4, 0.7, 0.95].map((t) => read(foam, t)); });
    for (const [n, [fed, way]] of at[1].entries()) { expect(fed).toBeCloseTo(at[0][n][0], 6); expect(way).toBeCloseTo(at[0][n][1], 4); expect(way).toBeCloseTo(at[2][n][1], 4); }
    expect(at[0][0][0]).toBe(0);
    expect(at[0][2][0]).toBeGreaterThan(0.85);
    expect(at[0][3][1] - at[0][2][1]).toBeCloseTo(0.25 * 9, 3);
  });

  it('starts afresh when time runs back, also within one snapshot\'s rows', () => {
    const foam = new GrooveFoam();
    foam.push(...rows(100));
    foam.push(...rows(30));
    expect(read(foam, 30 * DT)[0]).toBeGreaterThan(0.85);
    expect(read(foam, 90 * DT)[1]).toBeLessThan(15);
    const [mixed] = rows(100), [later] = rows(10);
    mixed.set(later.subarray(0, 10 * SPLASH_STRIDE), 30 * SPLASH_STRIDE);
    foam.push(mixed, SPLASH_STEPS);
    expect(read(foam, 5 * DT)[0]).toBe(0);
  });

  it('forgets what is long gone', () => {
    const foam = new GrooveFoam();
    for (let n = 1; n <= 600; n += 1) foam.push(...rows(n));
    expect(foam['times'].length).toBeLessThanOrEqual(GROOVE_FOAM.keeps * 60 + 2);
  });

  it('fades with its marks once the board has left the water, so none goes with its foam still whole', () => {
    setGrooveFoam(true);
    const groove = new BoardGrooveView(buildBoardShape());
    for (let n = 1; n <= 600; n += 1) groove.fed.push(...rows(n));
    // The board is out; its last marks lie half a metre apart, the oldest about to go.
    const ages = [0.3, 0.45, 0.6, 0.8, 0.99], packed = ages.flatMap((age, i) => [0, -0.5 * i, 0, 1, 0.15, 0.15, 0.45, 1, 0.05, 0.05, 0, age]);
    groove.update(packed, ages.length, 600 * DT, 0, { x: 0, z: 0 }, [0, 0.4, 0, 0, 0, 0, 1, 1]);
    setGrooveFoam(false);
    const lies = ages.map((_, i) => groove.lies[2 * i]);
    expect(lies[0]).toBe(0);
    expect(lies[2]).toBeGreaterThan(0.85);
    expect(lies[3]).toBeGreaterThan(0.3);
    expect(lies[3]).toBeLessThan(0.6);
    expect(lies[4]).toBeLessThan(0.01);
  });

  it('finds its place in the groove\'s program, which has nothing of it by itself', () => {
    expect(groovePars.split(GROOVE_FOAM_AT).length).toBe(2);
    expect(groovePars).not.toContain('grooveFed');
  });

  it('keeps its air out of the water\'s depth, where it stood as a grey veil', () => {
    const drawn = withDeepAir(RICH_FOAM_FRESH);
    expect(drawn).toContain('-PLUME_DENSITY * grooveDeepAir * waterPlumeReach');
    expect(drawn).toContain('waterFoamYouth( vWaterAir, vWaterFoam )');
    expect(() => withDeepAir('void main() {}')).toThrow();
  });

  it('`?grooveAir=top`: the water\'s own air is read before the groove\'s is put in, with its foam or without', () => {
    const own = '\nvWaterAir = vWaterAirHere;\n', groove = 'if ( kept ) {\n  vWaterAir = max( vWaterAir, 0.3 * foam );\n  grooveDeepAir = vWaterAir;\n}\n';
    const [pars, seen] = withAirOnTop('float grooveDeepAir = 0.0;\n', own + groove), [bare] = withAirOnTop('uniform int grooveCount;\n', own);
    expect(seen).toBe(`${own}grooveDeepAir = vWaterAirHere;\nif ( kept ) {\n  vWaterAir = max( vWaterAir, 0.3 * foam );\n}\n`);
    for (const text of [pars, bare]) expect(text.split('float grooveDeepAir').length).toBe(2);
    expect(() => withAirOnTop('', groove)).toThrow();
  });
});
