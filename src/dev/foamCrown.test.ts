import { describe, expect, it } from 'vitest';
import { FOAM_FRONT_STRIDE } from '../wave/foamEngine/foamBirths';
import { crownColumns, crownCut, crownNumbers, crownUnder } from './foamCrown';

/** A front along x at z = 2 that runs toward +z, on water 1 m high at the crest, with foam as high over it as `top` says. */
function wall(top: (x: number) => number, metres = 12) {
  const front = new Float32Array(metres * FOAM_FRONT_STRIDE);
  for (let n = 0; n < metres; n += 1) front.set([n + 0.5, 2, 0, 1, 1, 6, 1.2, 1.5, 0.5, 2, 0.25, 1, 0, 3, 0.4, 0.4], n * FOAM_FRONT_STRIDE);
  const place: number[] = [];
  const move: number[] = [];
  for (let x = 0.02; x < metres; x += 0.04) for (let y = 0; y < 1 + top(x) - 0.02; y += 0.02) { place.push(x, y, 2.1, 1); move.push(0, 0, 0, 0.04); }
  return { front, place: new Float32Array(place), move: new Float32Array(move), height: (_x: number, z: number) => Math.max(0, 1 - Math.abs(z - 2)) };
}

describe('the ruler for the foam\'s crown', () => {
  it('finds a level wall level and closed', () => {
    const { place, move, front, height } = wall(() => 0.2);
    const columns = crownColumns(place, move, front, 12, height, 0, 12, 2);
    expect(columns).toHaveLength(48);
    for (const c of columns) expect(c.over).toBeCloseTo(0.2, 1);
    const said = crownNumbers(columns);
    expect(said['gaps, %']).toBe(0);
    expect(said['stands over its neighbours: 90 %, most']).toMatch(/^-?[0-2] \/ -?[0-2]$/);
  });

  it('sees a tower and the gap beside it, and takes a drop for no foam', () => {
    const { place, move, front, height } = wall((x) => (Math.floor(x) === 5 ? 0.9 : Math.floor(x) === 6 ? -0.3 : 0.2));
    const drops = new Float32Array([...place, 2, 3, 2.1, 1]);
    const columns = crownColumns(drops, new Float32Array([...move, 0, 0, 0, 3.04]), front, 12, height, 0, 12, 2);
    const said = crownNumbers(columns);
    expect(String(said['over the crest: 10 %, middle, 90 %, most']).split(' / ').at(-1)).toMatch(/^(8[6-9]|9[0-2])$/);
    expect(said['gaps, %']).toBe(8);
  });

  it('cuts across the front: how deep the foam lies and how tall it stands there', () => {
    const { place, move, front, height } = wall(() => 0.2);
    const columns = crownColumns(place, move, front, 12, height, 0, 12, 2);
    const rows = (crownCut(place, move, columns, height)['ahead m, sea, deep, top 50 %, top 90 % (cm)'] as string).split(' | ').map((r) => r.split(' ').map(Number));
    const here = rows.find(([ahead]) => ahead === 0.125)!;
    expect(here[2]).toBeGreaterThan(0);
    // The water there is 12 cm lower than at the crest.
    expect(here[3]).toBeGreaterThan(28);
    expect(here[3]).toBeLessThan(36);
    expect(rows.filter(([ahead]) => ahead !== 0.125).every(([, , deep]) => deep === 0)).toBe(true);
  });

  it('counts what lies under the water', () => {
    const place = new Float32Array([0, -0.5, 0, 1, 0, -0.04, 0, 1, 0, 0.5, 0, 1, 0, -0.5, 0, -1, 90, -0.5, 0, 1]);
    const move = new Float32Array([0, 0, 0, 0.06, 0, 0, 0, 0.06, 0, 0, 0, 0.06, 0, 0, 0, 0.06, 0, 0, 0, 0.06]);
    expect(crownUnder(place, move, () => 0, { x: 0, z: 0 }, 40)).toEqual({ pieces: 3, 'wholly under, %': 66.7, 'and as drawn, %': 33.3, 'cut by the surface as drawn, %': 33.3 });
  });
});
