import { describe, expect, it } from 'vitest';
import { FrameRate } from './FrameRate';

/** Frames with these gaps, over and over, for so many seconds; `drawn` of them are really drawn, and the sea runs at `pace`. Counts the renewals. */
function play(rate: FrameRate, seconds: number, gaps: number[], { drawn = (_: number): boolean => true, pace = 1, from = { ms: 0, pictures: 0, sea: 100 } } = {}) {
  const now = { ...from };
  let renewals = 0;
  for (let i = 0; now.ms - from.ms < seconds * 1000; i += 1) {
    const gap = gaps[i % gaps.length];
    now.ms += gap;
    now.sea += (gap / 1000) * pace;
    if (rate.frame(gap, now.pictures, now.sea)) renewals += 1;
    if (drawn(i)) now.pictures += 1;
  }
  return { ...now, renewals };
}

describe('FrameRate', () => {
  it('counts even pictures over the last two seconds, and with the sea at its pace they are the frame rate', () => {
    const rate = new FrameRate(), at = play(rate, 1.9, [1000 / 30]);
    expect([rate.pictures, rate.fps]).toEqual([undefined, undefined]);
    play(rate, 3, [1000 / 30], { from: at });
    expect(rate.pictures).toBeCloseTo(30, 1);
    expect(rate.fps).toBeCloseTo(30, 1);
  });

  it.each([
    { drawn: 30, pace: 1, shown: 30 },
    { drawn: 30, pace: 0.79, shown: 24 }, // 23.7: to the nearest whole number
    { drawn: 29.5, pace: 0.79, shown: 23 }, // 23.3
    { drawn: 60, pace: 0.5, shown: 30 },
    { drawn: 30, pace: 1.5, shown: 30 }, // a sea that catches up makes no more pictures
  ])('counts the whole game: $drawn pictures a second with the sea at $pace are $shown', ({ drawn, pace, shown }) => {
    const rate = new FrameRate();
    play(rate, 3, [1000 / drawn], { pace });
    expect(Math.round(rate.fps!)).toBe(shown);
    expect(rate.pictures).toBeCloseTo(drawn, 5);
    expect(rate.seaSpeed).toBeCloseTo(pace, 5);
  });

  it('shows nothing until both parts are measured over the same time, and is right from its first number on', () => {
    const rate = new FrameRate(), now = { ms: 0, sea: 100 }, seen: number[] = [];
    for (let i = 0; i < 240; i += 1) {
      now.ms += 1000 / 60;
      now.sea += 0.5 / 60;
      rate.frame(1000 / 60, i, now.sea);
      expect([rate.pictures === undefined, rate.seaSpeed === undefined]).toEqual([rate.fps === undefined, rate.fps === undefined]);
      if (rate.fps === undefined) expect(now.ms).toBeLessThan(2100);
      else seen.push(rate.fps);
    }
    expect(Math.min(...seen)).toBeCloseTo(30, 5);
    expect(Math.max(...seen)).toBeCloseTo(30, 5);
  });

  it('shows nothing without a clock of the sea: pictures alone do not say how the game runs', () => {
    const rate = new FrameRate();
    for (let i = 0; i < 100; i += 1) rate.frame(1000 / 30, i);
    expect(rate.pictures).toBeCloseTo(30, 5);
    expect([rate.fps, rate.seaSpeed]).toEqual([undefined, undefined]);
  });

  it('counts uneven pictures as they are: 30 a second stay 30, where the mean of 1000 / gap says 59', () => {
    const gaps = [10, 2000 / 30 - 10], rate = new FrameRate();
    expect((1000 / gaps[0] + 1000 / gaps[1]) / 2).toBeGreaterThan(58);
    play(rate, 3, gaps);
    expect(rate.fps).toBeCloseTo(30, 0);
  });

  it('does not count a frame whose picture was left out', () => {
    const rate = new FrameRate();
    play(rate, 3, [1000 / 60], { drawn: (i) => i % 2 === 0 });
    expect(rate.fps).toBeCloseTo(30, 0);
  });

  it("gives the sea's seconds for each real one over the last two seconds", () => {
    const rate = new FrameRate(), at = play(rate, 1.9, [25], { pace: 0.6 });
    expect(rate.seaSpeed).toBeUndefined();
    const then = play(rate, 2, [25], { pace: 0.6, from: at });
    expect(rate.seaSpeed).toBeCloseTo(0.6, 5);
    play(rate, 1, [25], { pace: 1, from: then });
    expect(rate.seaSpeed).toBeCloseTo(0.8, 1);
  });

  it('asks for new texts four times a second at most', () => {
    expect(play(new FrameRate(), 10, [1000 / 120]).renewals).toBeLessThanOrEqual(41);
    expect(play(new FrameRate(), 10, [1000 / 30]).renewals).toBeLessThanOrEqual(41);
  });

  it('starts again after a pause: the time that stood still is not counted', () => {
    const rate = new FrameRate(), at = play(rate, 3, [1000 / 30]);
    rate.reset();
    expect([rate.fps, rate.seaSpeed]).toEqual([undefined, undefined]);
    rate.frame(1500, at.pictures, at.sea); // the first frame after it carries the whole pause
    play(rate, 2.5, [1000 / 30], { from: at });
    expect(rate.fps).toBeCloseTo(30, 0);
    expect(rate.seaSpeed).toBeCloseTo(1, 5);
  });

  it('starts again after a hidden page and on another sea', () => {
    const rate = new FrameRate();
    play(rate, 3, [20]);
    rate.frame(60_000, 150, 103);
    expect(rate.fps).toBeUndefined();
    play(rate, 3, [20]);
    rate.frame(20, 150, 5);
    expect([rate.fps, rate.seaSpeed]).toEqual([undefined, undefined]);
    play(rate, 3, [20]);
    rate.frame(20, 150, 500); // this one's clock is ahead
    expect([rate.fps, rate.seaSpeed]).toEqual([undefined, undefined]);
  });
});
