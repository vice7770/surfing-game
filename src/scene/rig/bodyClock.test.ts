import { describe, expect, it } from 'vitest';
import { BodyClock } from './bodyClock';

/** The clock's value (and speed and acceleration) at every `1 / rate` s from `from` to `to`. */
function run(clock: BodyClock, from: number, to: number, rate = 240) {
  const out = [];
  for (let n = Math.round(from * rate); n <= Math.round(to * rate); n += 1) {
    const t = n / rate;
    out.push({ t, value: clock.at(t), speed: clock.speed, acceleration: clock.acceleration });
  }
  return out;
}
const at = (frames: ReturnType<typeof run>, t: number) => frames.reduce((best, f) => (Math.abs(f.t - t) < Math.abs(best.t - t) ? f : best));

describe('a part of the body on its own clock', () => {
  it('goes from rest to rest in its own time, half way at half time, fastest in the middle', () => {
    const clock = new BodyClock();
    clock.seed(10, 0);
    clock.move([{ at: 0.2, goal: 50, lasts: 0.5 }]);
    const frames = run(clock, 0, 1);
    expect(at(frames, 0.2).value).toBeCloseTo(10, 6);
    expect(at(frames, 0.45).value).toBeCloseTo(30, 6);
    expect(at(frames, 0.7).value).toBeCloseTo(50, 6);
    expect(at(frames, 1).value).toBe(50);
    expect(Math.max(...frames.map((f) => f.speed))).toBeCloseTo((1.875 * 40) / 0.5, 1);
    expect(Math.min(...frames.map((f) => f.speed))).toBeGreaterThan(-1e-6);
  });
  it('starts again from where it is, with the speed and the acceleration it has', () => {
    const clock = new BodyClock();
    clock.seed(0, 0);
    clock.move([{ at: 0, goal: 40, lasts: 0.4 }]);
    const before = run(clock, 0, 0.15).at(-1)!;
    clock.move([{ at: 0.15, goal: -20, lasts: 0.5 }]);
    const after = clock.at(0.15);
    expect(after).toBeCloseTo(before.value, 9);
    expect(clock.speed).toBeCloseTo(before.speed, 9);
    expect(clock.acceleration).toBeCloseTo(before.acceleration, 9);
    const frames = run(clock, 0.15, 0.8);
    for (let i = 1; i < frames.length; i += 1) expect(Math.abs(frames[i].speed - frames[i - 1].speed)).toBeLessThan(12);
    expect(at(frames, 0.65).value).toBeCloseTo(-20, 6);
  });
  it('is the same whatever the frames', () => {
    const values = [30, 60, 144].map((rate) => {
      const clock = new BodyClock();
      clock.seed(0, 0);
      clock.move([{ at: 0.05, goal: 30, lasts: 0.3 }, { at: 0.21, goal: 5, lasts: 0.4 }]);
      return run(clock, 0, 0.5, rate).at(-1)!.value;
    });
    expect(values[1]).toBeCloseTo(values[0], 9);
    expect(values[2]).toBeCloseTo(values[0], 9);
  });
  it('keeps the movement it is in until the next one starts, and drops the steps the new one replaces', () => {
    const clock = new BodyClock();
    clock.seed(0, 0);
    clock.move([{ at: 0, goal: 30, lasts: 0.4 }, { at: 0.6, goal: 90, lasts: 0.3 }]);
    clock.at(0.1);
    clock.move([{ at: 0.5, goal: 10, lasts: 0.3 }]);
    const frames = run(clock, 0.1, 1.5);
    expect(at(frames, 0.45).value).toBeCloseTo(30, 6);
    expect(at(frames, 1.5).value).toBe(10);
    expect(Math.max(...frames.map((f) => f.value))).toBeLessThan(30.001);
  });
  it('asked for the same goal again half way keeps its path; asked for a little more it still arrives in time', () => {
    const plain = new BodyClock();
    const asked = new BodyClock();
    const more = new BodyClock();
    for (const clock of [plain, asked, more]) {
      clock.seed(0, 0);
      clock.move([{ at: 0, goal: 30, lasts: 0.5 }]);
      clock.at(0.2);
    }
    asked.change([{ at: 0, goal: 30, lasts: 0.5 }]);
    more.change([{ at: 0, goal: 36, lasts: 0.5 }]);
    expect(asked.at(0.35)).toBeCloseTo(plain.at(0.35), 9);
    expect(more.at(0.5)).toBeCloseTo(36, 6);
  });
  it('never runs past a goal ahead of it, however fast it is going and however long the new movement', () => {
    for (const lasts of [0.3, 0.6, 1]) {
      const clock = new BodyClock();
      clock.seed(0, 0);
      clock.move([{ at: 0, goal: 80, lasts: 0.4 }]);
      clock.at(0.18);
      clock.move([{ at: 0.18, goal: 55, lasts }]);
      expect(Math.max(...run(clock, 0.18, 1.5).map((f) => f.value))).toBeLessThan(55.5);
    }
  });
  it('takes over a body that is moving, with its speed', () => {
    const clock = new BodyClock();
    clock.take(20, -60, 5, 0.4, 3);
    expect(clock.at(3)).toBe(20);
    expect((clock.at(3.001) - 20) / 0.001).toBeCloseTo(-60, 0);
    expect(clock.at(3.4)).toBeCloseTo(5, 6);
  });
  it('a clock standing still keeps the body still; one that jumped starts at rest at its goal', () => {
    const clock = new BodyClock();
    clock.seed(0, 0);
    clock.move([{ at: 0, goal: 40, lasts: 0.4 }]);
    const once = clock.at(0.2);
    expect(clock.at(0.2)).toBe(once);
    clock.seed(7, 100);
    expect(clock.at(100.5)).toBe(7);
    expect(clock.speed).toBe(0);
  });
});
