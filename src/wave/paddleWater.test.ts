import { readFileSync } from 'node:fs';
import { Quaternion } from 'three';
import { describe, expect, it } from 'vitest';
import { buildBoardShape } from '../physics/boardShape';
import { PaddleField } from './paddleField';
import rides from './paddleWater.fixture.json';
import { PADDLE_LOOK } from '../scene/water/paddleWaterGlsl';
import { PADDLE, PADDLE_CLAMP, PADDLE_HAND, PADDLE_STIR, PaddleWater, paddleWaterConfig, type PaddleMoment } from './paddleWater';

const shape = buildBoardShape();
const calm: Omit<PaddleMoment, 'board'> = { sprint: 0, pushes: true, depth: 3, flowX: 0, flowZ: 0, heightAt: () => 0 };
type Ride = 'cruise' | 'sprint' | 'turn' | 'duck' | 'pop';

/** A recorded ride of the game on level water (mm, 1/10,000 of a quaternion), 30 pictures a second; straight between them. */
function pictureOf(name: Ride, time: number): { board: number[]; hands: number[] } {
  const rows = rides[name], at = Math.min(rows.length - 1.000001, time / rides.every), i = Math.floor(at), u = at - i;
  const row = rows[i].map((n, k) => n + (rows[i + 1][k] - n) * u);
  return { board: row.slice(0, 7).map((n, k) => n / (k < 3 ? 1000 : 10_000)), hands: row.slice(7).map((n) => n / 1000) };
}
const lengthOf = (name: Ride) => (rides[name].length - 1) * rides.every;

function ride(name: Ride, rate = 60, { law = PADDLE, seen = () => {}, ...moment }: Partial<PaddleMoment> & { law?: Record<keyof typeof PADDLE, number>; seen?: (water: PaddleWater, time: number) => void } = {}): PaddleWater {
  const water = new PaddleWater(shape, law);
  for (let n = 0; n <= lengthOf(name) * rate; n += 1) {
    water.picture(1 / rate, { ...calm, sprint: name === 'sprint' ? 1 : 0, ...pictureOf(name, n / rate), ...moment });
    seen(water, n / rate);
  }
  return water;
}

/** The board's mean attitude over some seconds of a ride. */
function steady(name: Ride, from: number, to: number): (z: number) => number[] {
  const mean = new Array(7).fill(0), count = Math.round((to - from) * 30);
  for (let n = 0; n < count; n += 1) pictureOf(name, from + n / 30).board.forEach((v, i) => { mean[i] += v / count; });
  const turn = new Quaternion(...mean.slice(3)).normalize();
  return (z) => [0, mean[1], z, ...turn.toArray()];
}
const HULLS = { 1: steady('cruise', 2.2, 2.4), 1.6: steady('cruise', 5, 6.2), 2.1: steady('sprint', 4.3, 5.5) };

/** That board at one speed, from rest within 1.5 s; the drag of its waves over the last part of the way, N. */
function run(speed: keyof typeof HULLS, law: Partial<Record<keyof typeof PADDLE, number>> = {}, seconds = 12): { water: PaddleWater; z: number; drag: number } {
  const water = new PaddleWater(shape, { ...PADDLE, ...law });
  let z = 0, work = 0, way = 0;
  for (let n = 0; n <= seconds * 30; n += 1) {
    const goes = (speed * Math.min(1, n / 45)) / 30;
    z += goes;
    water.picture(1 / 30, { ...calm, board: HULLS[speed](z) });
    if (n > seconds * 18) {
      work += water.work;
      way += goes;
    }
  }
  return { water, z, drag: work / way };
}

function heights(water: PaddleWater, of: ArrayLike<number> = water.field.height): (x: number, z: number) => number {
  const { size, cell } = water.field, height = of, at = (i: number, j: number) => height[(j & (size - 1)) * size + (i & (size - 1))];
  return (x, z) => {
    const a = x / cell, b = z / cell, i = Math.floor(a), j = Math.floor(b), u = a - i, v = b - j;
    return (at(i, j) * (1 - u) + at(i + 1, j) * u) * (1 - v) + (at(i, j + 1) * (1 - u) + at(i + 1, j + 1) * u) * v;
  };
}
const most = (values: ArrayLike<number>) => { let top = 0; for (let i = 0; i < values.length; i += 1) top = Math.max(top, Math.abs(values[i])); return top; };

/** ½ρ∫(gη² + φ·φ_z): the rise of the surface over a moment too short for anything else is φ_z. */
function energy(field: PaddleField, depth: number): number {
  const probe = new PaddleField(field.size, field.cell), moment = 1e-5;
  probe.potential.set(field.potential);
  probe.step(moment, depth, 0);
  let sum = 0;
  for (let i = 0; i < field.height.length; i += 1) sum += 9.81 * field.height[i] ** 2 + (field.potential[i] * probe.height[i]) / moment;
  return 0.5 * 1025 * sum * field.cell ** 2;
}

describe('the small waves', () => {
  it('turn a single wave by its own frequency, whatever the time step', () => {
    for (const [cells, seconds] of [[8, 0.2], [32, 0.7]]) {
      const field = new PaddleField(64, 0.125), k = (2 * Math.PI) / (cells * 0.125), w = Math.sqrt(9.81 * k * Math.tanh(k * 1.2));
      const wave = (phase: number) => (_: number, i: number) => 0.03 * Math.cos(k * 0.125 * (i % 64) - phase);
      field.height.set(Array.from({ length: 4096 }, wave(0)));
      field.potential.set(Array.from({ length: 4096 }, (_, i) => (9.81 / w) * 0.03 * Math.sin(k * 0.125 * (i % 64))));
      for (let n = 0; n < 5; n += 1) field.step(seconds / 5, 1.2, 0);
      const right = Array.from({ length: 4096 }, wave(w * seconds));
      expect(most(field.height.map((h, i) => h - right[i]))).toBeLessThan(1e-12);
    }
  });
});

describe('the water round a surfer who lies on the board', () => {
  it('stays still round a still board', () => {
    const water = new PaddleWater(shape), { board, hands } = pictureOf('cruise', 5);
    for (let n = 0; n < 300; n += 1) water.picture(1 / 60, { ...calm, board, hands });
    // The hands' own water comes in with the first picture after the start.
    expect(most(water.field.height)).toBeLessThan(5e-3);
    expect(most(water.stirred)).toBe(0);
    const bare = new PaddleWater(shape);
    for (let n = 0; n < 300; n += 1) bare.picture(1 / 60, { ...calm, board });
    expect(most(bare.field.height)).toBeLessThan(1e-4);
  });

  it('leaves waves as long as they are on real water behind a steady board', () => {
    for (const [speed, long] of [[1, 0.64], [1.6, 1.64], [2.1, 2.82]] as const) {
      const { water, z } = run(speed, { viscosity: 0 }), at = heights(water), crossings: number[] = [];
      for (let d = 0.02; d < 3.2; d += 0.02) {
        const here = at(0, z - 0.833 - d), next = at(0, z - 0.853 - d);
        if (here * next < 0) crossings.push(d + (0.02 * here) / (here - next));
      }
      const tail = crossings.slice(speed === 1 ? 1 : 0), wave = (2 * (tail[tail.length - 1] - tail[0])) / (tail.length - 1);
      expect(Math.abs(wave / long - 1), `${speed} m/s: ${wave.toFixed(2)} m`).toBeLessThan(0.06);
    }
  });

  it('opens its wake as a ship does, 18.6 degrees to a side', () => {
    for (const speed of [1.6, 2.1] as const) {
      const { water, z } = run(speed, { size: 256, cell: 0.08, viscosity: 0 }, 12), at = heights(water), points: [number, number][] = [];
      for (let d = 3; d < 7; d += 0.1) {
        let top = 0, place = 0;
        for (let x = 0.4; x < 4; x += 0.04) if (Math.abs(at(x, z - d)) > top) {
          top = Math.abs(at(x, z - d));
          place = x;
        }
        points.push([d, place]);
      }
      const mean = (f: (p: [number, number]) => number) => points.reduce((sum, p) => sum + f(p), 0) / points.length;
      const d = mean(([a]) => a), x = mean(([, b]) => b), slope = mean(([a, b]) => (a - d) * (b - x)) / mean(([a]) => (a - d) ** 2);
      const degrees = (Math.atan(slope) * 180) / Math.PI;
      expect(degrees, `${speed} m/s`).toBeGreaterThan(15);
      expect(degrees, `${speed} m/s`).toBeLessThan(21);
    }
  }, 60_000);

  it('does not care where in a cell the board stands', () => {
    const at = (x: number, z: number) => {
      const water = new PaddleWater(shape);
      for (let n = 0; n <= 300; n += 1) {
        const { board } = pictureOf('cruise', n / 60);
        water.picture(1 / 60, { ...calm, board: [board[0] + x, board[1], board[2] + z, ...board.slice(3)] });
      }
      const h = heights(water), { board } = pictureOf('cruise', 5);
      return Array.from({ length: 900 }, (_, i) => h(board[0] + x - 1.5 + (i % 30) * 0.1, board[2] + z - 2.8 + Math.floor(i / 30) * 0.12));
    };
    const whole = at(0, 0);
    for (const [x, z] of [[0.5, 0], [0.5, 0.5], [0.25, 0.7]]) {
      const moved = at(x * PADDLE.cell, z * PADDLE.cell);
      expect(most(moved.map((h, i) => h - whole[i]))).toBeLessThan(0.003);
    }
  });

  it('looks the same at 30 pictures a second as at 60', () => {
    const fast = ride('cruise', 60).field.height, slow = ride('cruise', 30).field.height;
    expect(most(fast.map((h, i) => h - slow[i]))).toBeLessThan(0.007);
  });

  it('neither makes nor loses energy or water of its own', () => {
    const water = run(1.6, { viscosity: 0, rate: 0 }, 3).water, { field } = water, before = energy(field, 3);
    for (let n = 0; n < 60; n += 1) field.step(1 / 30, 3, 0);
    expect(energy(field, 3) / before).toBeCloseTo(1, 3);
    const net = (from: PaddleWater) => from.field.height.reduce((sum, h, i) => sum + h - from['held'][i], 0) * PADDLE.cell ** 2;
    const other = new PaddleWater(shape, { ...PADDLE, rate: 0 });
    other.picture(1 / 60, { ...calm, ...pictureOf('duck', 0), hands: undefined });
    const start = net(other);
    for (let n = 1; n < 200; n += 1) {
      other.picture(1 / 60, { ...calm, ...pictureOf('duck', n / 60), hands: undefined });
      if (n % 40 === 0) expect(net(other)).toBeCloseTo(start, 9);
    }
  });

  it('is the same to the left and to the right of a board that lies even', () => {
    const water = new PaddleWater(shape);
    for (let n = 0; n <= 240; n += 1) water.picture(1 / 60, { ...calm, board: [0, -0.12, n * 0.035, -0.08, 0, 0, Math.sqrt(1 - 0.08 ** 2)] });
    const { size, height } = water.field;
    let apart = 0;
    for (let z = 0; z < size; z += 1) for (let x = 1; x < size; x += 1) apart = Math.max(apart, Math.abs(height[z * size + x] - height[z * size + size - x]));
    expect(most(height)).toBeGreaterThan(0.02);
    expect(apart).toBeLessThan(1e-12);
  });

  it('makes no spike in any recorded ride', () => {
    const out = new Float32Array(4 * 4096);
    for (const name of ['cruise', 'sprint', 'turn', 'duck', 'pop'] as const) {
      let high = 0, low = 0, steep = 0;
      ride(name, 60, { seen: (water, time) => {
        for (const h of water.field.height) {
          high = Math.max(high, h);
          low = Math.min(low, h);
        }
        if (Math.round(time * 60) % 6) return;
        water.write(out);
        for (let i = 0; i < out.length; i += 4) steep = Math.max(steep, Math.hypot(out[i + 1], out[i + 2]));
      } });
      expect(high, name).toBeGreaterThan(0.02);
      expect(high, name).toBeLessThan(0.11);
      expect(low, name).toBeGreaterThan(-0.15);
      expect((Math.atan(steep) * 180) / Math.PI, name).toBeLessThan(26);
    }
  });

  it('asks of the paddler what a paddler can give', () => {
    expect(run(1.6).drag).toBeGreaterThan(10);
    expect(run(1.6).drag).toBeLessThan(25);
    expect(run(2.1).drag).toBeGreaterThan(30);
    expect(run(2.1).drag).toBeLessThan(47);
  });

  it('makes small rings of the hands alone, and no white of a cruising board without them', () => {
    for (const name of ['cruise', 'sprint'] as const) {
      // The first strokes, out of standstill, press harder than the ones that follow.
      let first = 0, high = 0;
      ride(name, 60, { law: { ...PADDLE, share: 0 }, seen: (water, time) => {
        if (time < 3.3) first = Math.max(first, most(water.field.height));
        else high = Math.max(high, most(water.field.height));
      } });
      expect(first, name).toBeLessThan(0.045);
      expect(high, name).toBeGreaterThan(0.01);
      expect(high, name).toBeLessThan(0.031);
      let stirred = 0;
      ride(name, 60, { hands: undefined, seen: (water) => { stirred = Math.max(stirred, most(water.stirred)); } });
      // The tail alone: smooth water at a cruise, and in a sprint white at its two edges.
      if (name === 'cruise') expect(stirred).toBeLessThan(0.45);
      else expect(stirred).toBeGreaterThan(0.55);
      ride(name, 60, { seen: (water) => { stirred = Math.max(stirred, most(water.stirred)); } });
      expect(stirred, name).toBeGreaterThan(name === 'cruise' ? 0.45 : 0.85);
      expect(stirred, name).toBeLessThanOrEqual(1);
    }
  });

  it('is white at the hands of an easy stroke, and behind the feet only in a sprint, broken from two metres on', () => {
    const { gain, from, edge } = PADDLE_LOOK.white;
    /** How much of the water is white, 0 to 1, going across the way at `ahead` m from a place, every 2 cm. */
    const across = (water: PaddleWater, [x, z]: readonly number[], ahead: number, wide: number) => {
      const at = heights(water, water.stirred), { dirX, dirZ } = water;
      return Array.from({ length: wide * 50 + 1 }, (_, i) => i / 50 - wide / 2)
        .map((a) => Math.max(0, gain * at(x + dirX * ahead + dirZ * a, z + dirZ * ahead - dirX * a) - from - edge / 2));
    };
    const lane = (name: Ride, sprint: number) => {
      const white = [0, 0, 0], hands: { at: number[]; time: number; wide: number; last: number }[] = [];
      let pictures = 0;
      ride(name, 30, { sprint, seen: (water, time) => {
        const { board, hands: at } = pictureOf(name, time);
        for (const side of [0, 1]) if (time > 2 && water.hit[side] > 0) hands.push({ at: [at[side * 3], at[side * 3 + 2]], time, wide: 0, last: time });
        for (const hand of hands) if (time - hand.time < 1.2) {
          const seen = across(water, hand.at, 0, 0.8).filter((w) => w > 0.1).length / 50;
          hand.wide = Math.max(hand.wide, seen);
          if (seen > 0) hand.last = time;
        }
        // The board's middle lies about a metre before the feet.
        if (time < 2.5) return;
        pictures += 1;
        white.forEach((_, i) => { white[i] += across(water, [board[0], board[2]], -2 - i, 4).reduce((sum, w) => sum + 2 * w, 0); });
      } });
      const whole = hands.filter((hand) => hand.time < lengthOf(name) - 1.2);
      return { white: white.map((sum) => sum / pictures), wide: whole.map((hand) => hand.wide), lasts: whole.map((hand) => hand.last - hand.time) };
    };
    const easy = lane('cruise', 0), hard = lane('sprint', 1), between = [0.25, 0.5, 0.75].map((sprint) => lane('sprint', sprint).white[0]);
    expect(easy.white[0]).toBeLessThan(5);
    expect(Math.max(easy.white[1], easy.white[2])).toBeLessThan(0.5);
    expect(easy.wide.length).toBeGreaterThan(4);
    expect(Math.min(...easy.wide)).toBeGreaterThan(0.2);
    expect(Math.max(...easy.wide)).toBeLessThan(0.4);
    expect(Math.max(...easy.lasts)).toBeLessThan(0.65);
    expect(hard.white[0]).toBeGreaterThan(30);
    expect(hard.white[0]).toBeLessThan(45);
    expect(hard.white[1]).toBeGreaterThan(8);
    expect(hard.white[1]).toBeLessThan(20);
    expect(hard.white[2]).toBeLessThan(8);
    // From the one into the other without a step.
    const all = [lane('sprint', 0).white[0], ...between, hard.white[0]];
    all.slice(1).forEach((w, i) => {
      expect(w).toBeGreaterThan(all[i]);
      expect(w - all[i]).toBeLessThan(12);
    });
    // The smooth path stays: that much is stirred two metres behind an easy stroke, and no more.
    expect(PADDLE_STIR.thick * gain).toBeGreaterThan(PADDLE_LOOK.smooth.from);
    expect(PADDLE_STIR.thick * gain - from - edge / 2).toBeLessThan(0.01);
  });

  it('is not stirred by a surfer who only lies there in a swell', () => {
    const water = new PaddleWater(shape), board = HULLS[1](0);
    for (let n = 0; n < 300; n += 1) {
      // The sea lifts her and lets her down; her hands hang at the surface, and she drifts along at 0.2 m/s.
      const up = 0.03 * Math.sin(n / 15), z = 0.2 * (n / 30);
      water.picture(1 / 30, { ...calm, board: [0, board[1] + up, z, ...board.slice(3)], hands: [0.5, up, z + 0.3, -0.5, up, z + 0.3] });
      expect(water.hit).toEqual([0, 0]);
    }
    expect(most(water.stirred)).toBe(0);
    expect(water.idle).toBe(Infinity);
  });

  it('starts anew after a jump of the board or a place that is no number, and stands still in no time', () => {
    const water = ride('cruise'), { board, hands } = pictureOf('cruise', 8), was = water.field.height.slice();
    water.picture(0, { ...calm, board, hands });
    expect(water.field.height).toEqual(was);
    water.picture(1 / 60, { ...calm, board: [board[0] + 5, ...board.slice(1)], hands });
    expect(most(water.field.height)).toBe(0);
    water.picture(1 / 60, { ...calm, board: board.map(() => Number.NaN), hands });
    water.picture(1 / 60, { ...calm, board, hands });
    water.picture(1 / 60, { ...calm, board, hands });
    expect(most(water.field.height)).toBeLessThan(0.02);
    expect(Number.isFinite(most(water.field.height))).toBe(true);
  });

  it('comes through a hand deep under a wave, and through a sea with no number in it', () => {
    const water = new PaddleWater(shape), board = HULLS[1](0);
    const go = (n: number, moment: Partial<PaddleMoment>) => water.picture(1 / 30, { ...calm, board: [0, board[1], n / 30, ...board.slice(3)], hands: [0.4, -0.2, n / 30, -0.4, 0.3, n / 30], ...moment });
    for (let n = 0; n < 10; n += 1) go(n, {});
    for (let n = 10; n < 14; n += 1) go(n, { hands: [0.4, -7, n / 30, -0.4, -7, n / 30] });
    expect(water.field.height.every(Number.isFinite)).toBe(true);
    go(14, { depth: NaN });
    go(15, { heightAt: () => NaN });
    for (let n = 16; n < 30; n += 1) go(n, {});
    expect([...water.field.height, ...water.field.potential, ...water.stirred, water.highest].every(Number.isFinite)).toBe(true);
    expect(water.highest).toBeGreaterThan(0);
  });

  it('goes along with a current, and drags no wake when only the water moves the board', () => {
    const water = new PaddleWater(shape), { board } = pictureOf('cruise', 5);
    for (let n = 0; n < 200; n += 1) water.picture(1 / 60, { ...calm, flowX: 0.9, board: [board[0] + (0.9 * n) / 60, ...board.slice(1)] });
    expect(most(water.field.height)).toBeLessThan(1e-4);
    expect(water.speed).toBeLessThan(1e-6);
    expect(water.originX).toBeCloseTo((0.9 * 199) / 60, 6);
  });

  it('goes by the time that went by, and by no hand faster than a hand', () => {
    const { board } = pictureOf('cruise', 5), entry = (from: number, to: number, seconds: number) => {
      const water = new PaddleWater(shape), at = (y: number) => ({ ...calm, board, hands: [1, 1, 0, 0.5, y, 0] });
      water.picture(1 / 30, at(from));
      water.picture(seconds, at(to));
      return water.hit[1];
    };
    // Half a metre down in a picture of half a second, and in one of a tenth.
    expect(entry(0.25, -0.25, 0.5)).toBeCloseTo(1, 9);
    expect(entry(0.25, -0.25, 0.1)).toBeCloseTo(5, 9);
    expect(entry(0.1, -0.15, 1 / 30)).toBe(PADDLE_HAND.fastest);
    expect(entry(0.1, -7, 1 / 30)).toBe(0);
    // One that only drifts with the current has not struck the water, however long the picture.
    for (const seconds of [1 / 30, 0.1, 0.2, 0.5]) {
      const water = new PaddleWater(shape), at = (y: number, z: number) => ({ ...calm, flowZ: 1.5, board: [board[0], board[1], board[2] + z, ...board.slice(3)], hands: [1, 1, z, 0.5, y, z] });
      water.picture(1 / 30, at(0.01, 0));
      water.picture(seconds, at(-0.01, 1.5 * seconds));
      expect(water.hit[1], `${seconds} s`).toBe(0);
    }
    let fastest = 0;
    for (const name of ['cruise', 'sprint', 'turn', 'duck', 'pop'] as const) ride(name, 60, { seen: ({ hit }) => { fastest = Math.max(fastest, ...hit); } });
    expect(fastest).toBeGreaterThan(5);
    expect(fastest).toBeLessThan(PADDLE_HAND.fastest);
  });

  it('has a hand go in once a stroke, by the arm and not by how high the hand comes', () => {
    /** 12 s of the right arm at `rate` pictures a second, a stroke in 1.2 s, the hand between two heights over level water, deepest in the middle of the pull; the hits. */
    const strokes = (high: number, low: number, rate: number, works = true) => {
      const water = new PaddleWater(shape), hits: number[] = [];
      for (let n = 0; n <= 12 * rate; n += 1) {
        const time = n / rate, arm = (time / 1.2 + 0.2) % 1, wave = Math.cos(2 * Math.PI * (arm - 0.25));
        // While the arm rests the hand only goes up and down, as in a swell.
        const y = (high + low) / 2 - ((high - low) / 2) * wave, z = works ? -0.35 * Math.sin(2 * Math.PI * (arm - 0.25)) : 0;
        water.picture(1 / rate, { ...calm, board: HULLS[1](0), arms: works ? [Number.NaN, arm] : undefined, hands: [1, 1, 0, -0.5, y, z] });
        hits.push(water.hit[1]);
      }
      expect(water.hit[0]).toBe(0);
      return hits.filter((speed) => speed > 0);
    };
    for (const rate of [12, 30, 60]) {
      // Never out of the water; from the air; and so high that it is still in the air when the arm is there.
      expect(strokes(-0.05, -0.4, rate), `under water, ${rate}`).toHaveLength(10);
      expect(strokes(0.12, -0.4, rate), `from the air, ${rate}`).toHaveLength(10);
      expect(strokes(0.6, -0.4, rate), `high, ${rate}`).toHaveLength(10);
      expect(strokes(-0.05, -0.11, rate, false), `at rest, ${rate}`).toHaveLength(0);
    }
    expect(Math.max(...strokes(-0.05, -0.4, 30))).toBeLessThan(3);
  });

  it('is not stirred by a hand that comes forward under the water of a sea, where a real one is in the air', () => {
    const stirred = (arm?: number) => {
      const water = new PaddleWater(shape);
      for (let n = 0; n < 10; n += 1) water.picture(1 / 30, { ...calm, sprint: 1, board: HULLS[1](0), arms: arm ? [Number.NaN, arm] : undefined, hands: [1, 1, 0, -0.5, -0.1, n * 0.12] });
      return most(water.stirred);
    };
    expect(stirred(0.7)).toBe(0);
    expect(stirred(0.2)).toBeGreaterThan(0.5);
    // A hand of no stroke, as in a turn on the spot, stirs whichever way it goes.
    expect(stirred()).toBeGreaterThan(0.5);
  });

  it('forgets a hand that was about to go in when it starts anew', () => {
    const water = new PaddleWater(shape), at = (arm: number, y: number, z = 0) => water.picture(1 / 30, { ...calm, board: HULLS[1](z), arms: [Number.NaN, arm], hands: [1, 1, z, -0.5, y, z] });
    // The arm is there and the hand still in the air; then the board is put 5 m on, and the hand comes down in the middle of its pull.
    for (const arm of [0.9, 0.93, 0.96, 0.99]) at(arm, 0.3);
    at(0.2, 0.3, 5);
    for (const y of [0.2, 0.05, -0.1, -0.25]) {
      at(0.25, y, 5);
      expect(water.hit[1]).toBe(0);
    }
  });

  it('says how high its waves are, and how long ago an arm stroked', () => {
    const { water: { highest, field, idle } } = run(1.6, {}, 4);
    expect(highest).toBe(most(field.height));
    expect(highest).toBeGreaterThan(0.03);
    expect(idle).toBe(Infinity);
    const water = new PaddleWater(shape), at = (strokes: boolean) => ({ ...calm, arms: strokes ? [0.2, Number.NaN] : undefined, board: HULLS[1](0) });
    for (let n = 0; n < 10; n += 1) water.picture(1 / 30, at(n < 7));
    expect(water.idle).toBeCloseTo(3 / 30, 9);
    water.picture(1 / 30, at(true));
    expect(water.idle).toBe(0);
  });

  it('writes no height or slope beyond its bounds', () => {
    const water = new PaddleWater(shape), out = new Float32Array(4 * 4096);
    water.field.height.set(Array.from({ length: 4096 }, (_, i) => 3 * Math.sin(i * i)));
    water.write(out);
    for (let i = 0; i < out.length; i += 4) {
      expect(Math.abs(out[i])).toBeLessThanOrEqual(PADDLE_CLAMP.height + 1e-6);
      expect(Math.hypot(out[i + 1], out[i + 2])).toBeLessThanOrEqual(PADDLE_CLAMP.slope + 1e-6);
    }
  });
});

describe('?paddleWater', () => {
  it('is on only when asked for, and a room has none', () => {
    expect(paddleWaterConfig('?paddleWater=on')).toEqual({ paddleWater: 'on' });
    expect(paddleWaterConfig('?paddleWater=off')).toEqual({});
    expect(paddleWaterConfig('')).toEqual({});
    const main = readFileSync(new URL('../main.ts', import.meta.url), 'utf8');
    expect(main.slice(main.indexOf('const overrides: Partial<SurfZoneConfig> = {')).split('};')[0]).toContain('paddleWater: undefined');
  });
});
