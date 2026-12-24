import { describe, expect, it } from 'vitest';
import { Vector2, Vector4 } from 'three';
import {
  FOAM_PILE_CELL, FOAM_PILE_CELLS, FOAM_PILE_LEVELS, FOAM_ROW_MIDDLE, FOAM_ROW_TALL, foamPilePars, foamRow, foamRowsPars, foamWaterPars, pileCorners,
} from './foamFill';
import { FOAM_LAWS } from '../../wave/foamEngine/foamBirths';
import { FOAM_FORCES, FoamMotion } from './foamMotion';
import { FOAM_LIFE, FOAM_LIVE_PLACES, FOAM_THROWN_PLACES, FoamState, foamLife, ringAfter } from './foamState';
import { FOAM_WAVES, FoamWave, FoamWaveFront, foamAsked } from '../../dev/foamLiveWave';

const corners = (x: number, z: number) => pileCorners(x, z, Array.from({ length: FOAM_PILE_LEVELS }, () => new Vector4()));

describe('the pile\'s grid', () => {
  it('stands on whole cells of the next larger size wherever the eye is, so it never swims and four small cells fill a large one', () => {
    for (const [x, z] of [[0, 0], [-150.37, -88.91], [12.13, 3.999], [203.6, -140.01]]) {
      corners(x, z).forEach((corner, level) => {
        const cell = FOAM_PILE_CELL * 2 ** level;
        expect(corner.z).toBe(cell);
        expect(Math.abs((corner.x / (2 * cell)) % 1)).toBe(0);
        expect(Math.abs((corner.y / (2 * cell)) % 1)).toBe(0);
      });
    }
  });

  it('keeps the eye within one large cell of its middle, and every size inside the next', () => {
    const all = corners(-37.7, 91.3);
    all.forEach((corner, level) => {
      const half = (FOAM_PILE_CELLS / 2) * corner.z;
      expect(Math.abs(corner.x + half + 37.7)).toBeLessThanOrEqual(corner.z);
      expect(Math.abs(corner.y + half - 91.3)).toBeLessThanOrEqual(corner.z);
      if (level === 0) return;
      const inner = all[level - 1];
      expect(inner.x).toBeGreaterThan(corner.x + 2 * corner.z);
      expect(inner.x + 2 * inner.z * (FOAM_PILE_CELLS / 2)).toBeLessThan(corner.x + 2 * half - 2 * corner.z);
    });
  });

  it('counts height in rows that rise without a gap and meet the rows\' own middles', () => {
    let last = foamRow(0);
    expect(last).toBe(0);
    for (let u = 0.01; u < 9; u += 0.01) {
      const row = foamRow(u);
      expect(row).toBeGreaterThan(last);
      expect(row - last).toBeLessThan(0.021);
      last = row;
    }
    let foot = 0;
    FOAM_ROW_TALL.forEach((tall, k) => {
      expect(foot + tall / 2).toBeCloseTo(FOAM_ROW_MIDDLE[k], 9);
      expect(foamRow(foot)).toBeCloseTo(k, 9);
      expect(foamRow(FOAM_ROW_MIDDLE[k])).toBeCloseTo(k + 0.5, 9);
      foot += tall;
    });
  });

  it('gives the look the three functions the order names, and asks for no more than three textures', () => {
    expect(foamPilePars).toMatch(/vec4 foamPileAt\( vec2 \w+ \)/);
    expect(foamPilePars).toMatch(/float foamLayerAt\( vec2 \w+ \)/);
    expect(foamPilePars).toMatch(/vec3 foamSpeedAt\( vec2 \w+ \)/);
    expect(foamPilePars.match(/uniform sampler2D/g)).toHaveLength(3);
    expect((foamPilePars + foamRowsPars + foamWaterPars).match(/uniform sampler2D/g)!.length).toBeLessThanOrEqual(6);
  });
});

describe('the ring', () => {
  it('writes thrown foam over the oldest thrown foam and never over the rolling mass', () => {
    let head = FOAM_THROWN_PLACES - 3;
    head = ringAfter(head, 512);
    expect(head).toBe(509);
    expect(FOAM_THROWN_PLACES).toBeLessThan(FOAM_LIVE_PLACES / 4);
  });

  it('keeps two throwers in their own parts, each going round in its own', () => {
    const lip = { from: 0, places: 8192, head: 8000 }, board = { from: 8192, places: 8192, head: 8100 };
    for (const by of [lip, board]) by.head = ringAfter(by.head, 300, by.places);
    expect([lip.head, board.head]).toEqual([108, 208]);
    expect(lip.from + lip.places).toBeLessThanOrEqual(board.from);
    expect(new FoamState().lip).toEqual({ from: 0, places: FOAM_THROWN_PLACES, head: 0 });
  });

  it('leaves a kind free that lives as a drop does, for a splash', () => {
    for (const radius of [0.01, 0.02]) expect(foamLife(5 + radius / 0.5) / foamLife(3 + radius / 0.5)).toBeCloseTo(1, 1);
  });

  it('gives a piece a life between 0.6 and 1.4 of its kind\'s, longer when it is larger', () => {
    for (let kind = 0; kind < 5; kind += 1) {
      for (let radius = 0.02; radius < 0.3; radius += 0.0137) {
        const share = foamLife(kind + radius / 0.5) / (FOAM_LIFE[kind] * Math.sqrt(radius / 0.05));
        expect(share).toBeGreaterThanOrEqual(0.599);
        expect(share).toBeLessThanOrEqual(1.401);
      }
    }
  });
});

describe('the made-up wave', () => {
  it('loses the powers its names promise', () => {
    const power = (name: string) => new FoamWave(FOAM_WAVES[name], 1).power / 1000;
    expect(power('weak')).toBeCloseTo(0.7, 1);
    expect(power('middle')).toBeCloseTo(2.65, 6);
    expect(power('strong')).toBeCloseTo(10.1, 1);
    expect(power('heavy')).toBeCloseTo(20.1, 0);
  });

  it('asks for the foam the advisor\'s laws give, and twice as much on half the slope', () => {
    const asked = foamAsked(2650, 6, 1.2);
    expect(asked.mass).toBeCloseTo(0.33, 2);
    expect(asked.length).toBeCloseTo(1.9, 1);
    expect(asked.depth).toBeCloseTo(0.17, 2);
    expect(asked.made).toBeCloseTo(0.16, 2);
    expect(foamAsked(2650, 6, 1.2, 0.15).mass / asked.mass).toBeCloseTo(2, 6);
    // Never more water than 0.35 of the height squared.
    expect(foamAsked(50000, 6, 1.2, 0.1).mass * 0.45).toBeCloseTo(0.35 * 1.44, 6);
  });

  it('writes four texels a metre of crest that stand on the crest', () => {
    const wave = new FoamWave(FOAM_WAVES.middle, 5);
    const front = new FoamWaveFront(wave, 6);
    wave.at(2);
    front.update(2);
    const data = front.uniforms.foamFront.value.image as { data: Float32Array; width: number; height: number };
    // Room for a second front on each row, which only the sheet's `twice` uses.
    expect([data.width, data.height]).toEqual([4, 12]);
    expect(data.data[1]).toBeCloseTo(2 * wave.pace, 4);
    expect(data.data[8]).toBeCloseTo(front.asked.mass, 6);
  });
});

describe('the slope', () => {
  it('is one number: whoever sets the motion\'s sets the law\'s, and the other way round', () => {
    const sea = { waterSurface: { value: null }, waterFlow: { value: null }, waterGrid: { value: new Vector4() }, waterGridSize: { value: new Vector2(2, 2) } };
    const motion = new FoamMotion(sea, { foamFront: { value: null }, foamFrontRows: { value: 0 } }), law = FOAM_LAWS as { slope: number }, was = law.slope;
    try {
      motion.forces.slope = 0.15;
      expect(law.slope).toBe(0.15);
      law.slope = 0.2;
      expect(motion.forces.slope).toBe(0.2);
      expect(FOAM_FORCES.slope).toBe(0.2);
    } finally {
      law.slope = was;
    }
  });
});
