import { Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { createWaterSample, type WaterSample } from './SurfWater';
import { WHITE_WATER, whiteWaterAhead } from './whiteWaterAhead';

/** Still water 1.6 m deep with a band of white water from z = `front` seaward (toward −z), running to the beach (+z). */
function sea(front: number, options: { width?: number; breaking?: number; air?: number; depth?: number; toBeach?: number } = {}) {
  const { width = 3, breaking = 0.8, air = 0, depth = 1.6, toBeach = 1 } = options;
  let samples = 0;
  return {
    get samples() { return samples; },
    surfaceAt: () => 0,
    sampleAt(_x: number, y: number, z: number, out: WaterSample): WaterSample {
      samples += 1;
      const white = z <= front && z >= front - width;
      Object.assign(out, { surfaceY: 0, waterDepth: depth, wet: true, breaking: white ? breaking : 0, voidFraction: white ? air : 0, flowX: 0, flowY: 0, flowZ: white ? 2 * toBeach : 0 });
      expect(y).toBe(-WHITE_WATER.under);
      return out;
    },
  };
}
const OUT = new Vector3(0, 0, -1);
const IN = new Vector3(0, 0, 1);
const read = (water: ReturnType<typeof sea>, nose = OUT, speed = 0) => whiteWaterAhead(water, new Vector3(), nose.clone().multiplyScalar(speed), nose, createWaterSample(), { time: 0, from: 0 });
const pace = Math.sqrt(9.81 * 1.6);

describe('white water on its way to the board', () => {
  it('none in sight, or out of sight', () => {
    expect(read(sea(-20))).toEqual({ time: Infinity, from: 0 });
    expect(read(sea(-WHITE_WATER.to - 0.3))).toEqual({ time: Infinity, from: 0 });
  });
  it('from ahead for a surfer paddling out, sooner the faster they paddle toward it', () => {
    const still = read(sea(-3));
    expect(still.from).toBe(1);
    expect(still.time).toBeCloseTo(3 / pace, 6);
    expect(read(sea(-3), OUT, 1.5).time).toBeCloseTo(3 / (pace + 1.5), 6);
  });
  it('from behind for one facing the beach, later the faster they paddle away', () => {
    const still = read(sea(-3), IN);
    expect(still.from).toBe(-1);
    expect(still.time).toBeCloseTo(3 / pace, 6);
    expect(read(sea(-3), IN, 2).time).toBeCloseTo(3 / (pace - 2), 6);
    expect(read(sea(-3), IN, 6)).toEqual({ time: Infinity, from: 0 });
  });
  it('counts down to the board, then is on it, from the side it came', () => {
    let last = Infinity;
    for (let front = -3.9; front < -1; front += 0.5) {
      const { time } = read(sea(front));
      expect(time).toBeLessThanOrEqual(last);
      last = time;
    }
    expect(read(sea(0.5))).toEqual({ time: 0, from: 1 });
    expect(read(sea(0.5), IN)).toEqual({ time: 0, from: -1 });
  });
  it('air in the water is white water too; a little of either isn\'t', () => {
    expect(read(sea(-2, { breaking: 0, air: 0.12 })).from).toBe(1);
    expect(read(sea(-2, { breaking: 0.1, air: 0.01 })).from).toBe(0);
  });
  it('white water running away, or side on, isn\'t coming', () => {
    expect(read(sea(3.5 + 3, { width: 4 })).from).toBe(0);
    expect(read(sea(-2), new Vector3(1, 0, 0)).from).toBe(0);
  });
  it('reads the water a few times and changes nothing of the board', () => {
    const water = sea(-20);
    const position = new Vector3(1, 0, 2);
    const velocity = new Vector3(0, 0, -1);
    whiteWaterAhead(water, position, velocity, OUT, createWaterSample(), { time: 0, from: 0 });
    expect(water.samples).toBeLessThanOrEqual(15);
    expect(position.toArray()).toEqual([1, 0, 2]);
    expect(velocity.toArray()).toEqual([0, 0, -1]);
  });
});
