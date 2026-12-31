import { describe, expect, it } from 'vitest';
import { StepClock } from './stepClock';

const STEP = 1 / 60;

/** The steps of each picture at these times, ms, as the browser tells them: to a tenth of a millisecond. */
function counted(times: readonly number[]): { steps: number[]; clock: StepClock } {
  const clock = new StepClock(), told = times.map((t) => Math.round(10 * t) / 10);
  return { clock, steps: told.slice(1).map((t, i) => clock.steps((t - told[i]) / 1000, STEP, 3)) };
}
const screen = (hz: number, seconds: number, jitter: (i: number) => number = () => 0) => Array.from({ length: Math.round(hz * seconds) + 1 }, (_, i) => (1000 / hz) * i + jitter(i));
const sum = (values: readonly number[]) => values.reduce((a, b) => a + b, 0);
/** As many whole steps as fit: the count this one replaces. */
function plain(times: readonly number[]): number[] {
  const told = times.map((t) => Math.round(10 * t) / 10);
  let owed = 0;
  return told.slice(1).map((t, i) => {
    owed += (t - told[i]) / 1000;
    let steps = 0;
    while (owed >= STEP && steps < 3) {
      owed -= STEP;
      steps += 1;
    }
    return steps;
  });
}

describe('the steps a picture takes', () => {
  it('one each on a screen of exactly 60 a second, where the plain count takes none for every third picture', () => {
    const times = screen(60, 60);
    expect(plain(times).filter((n) => n === 0).length).toBeGreaterThan(1000);
    expect(counted(times).steps.every((n) => n === 1)).toBe(true);
  });

  it('one each through the jitter of a real screen: one time in six up to 1.7 ms early', () => {
    const early = (i: number) => (i % 6 === 2 ? -0.3 - 1.4 * ((i * 0.618) % 1) : 0);
    const { steps, clock } = counted(screen(60, 60, early));
    expect(steps.every((n) => n === 1)).toBe(true);
    expect(Math.abs(clock.owed)).toBeLessThan(0.75 * STEP);
  });

  it('keeps to the clock on a screen a little slower or faster: now and then a step more or less, never two in a row', () => {
    for (const hz of [59.94, 60.06, 59.5]) {
      const { steps } = counted(screen(hz, 120));
      expect(Math.abs(sum(steps) - 120 * 60), String(hz)).toBeLessThanOrEqual(1);
      const odd = steps.flatMap((n, i) => (n === 1 ? [] : [i]));
      expect(odd.length, String(hz)).toBeLessThanOrEqual(Math.ceil(120 * Math.abs(60 - hz)) + 1);
      expect(Math.min(...odd.slice(1).map((i, k) => i - odd[k])), String(hz)).toBeGreaterThan(60);
    }
  });

  it('two each at 30 pictures, and the right mean at 50 and 45', () => {
    expect(counted(screen(30, 30)).steps.every((n) => n === 2)).toBe(true);
    for (const hz of [50, 45]) expect(Math.abs(sum(counted(screen(hz, 60)).steps) - 3600), String(hz)).toBeLessThanOrEqual(1);
  });

  it('takes the step of a picture that came late with the next one, and goes on as before', () => {
    const late = screen(60, 2).filter((_, i) => i !== 40);
    const { steps, clock } = counted(late);
    expect(steps.filter((n) => n !== 1)).toEqual([2]);
    expect(sum(steps)).toBe(120);
    expect(Math.abs(clock.owed)).toBeLessThan(0.1 * STEP);
  });

  it('on a screen of 120 keeps one each where a picture comes half a step late or early', () => {
    const { steps } = counted([0, 16.7, 33.3, 58.3, 75, 91.7, 108.3, 116.7, 133.3, 150]);
    expect(steps.every((n) => n === 1)).toBe(true);
  });

  it('lets a stall go: at most three steps at once and four in all', () => {
    const clock = new StepClock();
    expect([1, STEP, STEP, STEP].map((elapsed) => clock.steps(elapsed, STEP, 3))).toEqual([3, 2, 1, 1]);
  });

  it('gives slow motion its share, spread evenly', () => {
    for (const share of [2, 4]) {
      const clock = new StepClock(), steps = Array.from({ length: 100 * share }, () => clock.steps(STEP / share, STEP, 3)), at = steps.flatMap((n, i) => (n ? [i] : []));
      expect(sum(steps)).toBe(100);
      expect(new Set(at.slice(1).map((i, k) => i - at[k]))).toEqual(new Set([share]));
    }
  });

  it('owes nothing to a new sea', () => {
    const clock = new StepClock();
    clock.steps(2.6 * STEP, STEP, 3);
    clock.reset();
    expect(clock.owed).toBe(0);
    expect(clock.steps(STEP, STEP, 3)).toBe(1);
  });
});
