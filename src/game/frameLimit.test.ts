import { describe, expect, it } from 'vitest';
import { LockedFrameCap, advanceFrameClock, frameCapSwitch, frameDue } from './frameLimit';
import recorded from './frameLimit.fixture.json';

describe('frameDue', () => {
  it('renders every frame without a limit, and waits out a 30 fps limit with a millisecond of slack', () => {
    expect(frameDue(1000, 990, 0)).toBe(true);
    expect(frameDue(1000, 990, 1000 / 30)).toBe(false);
    expect(frameDue(1033, 1000, 1000 / 30)).toBe(true);
  });

  it('holds the requested cadence on a jittered 120 Hz display without accumulating late callbacks', () => {
    const interval = 1000 / 60;
    let clock = 1000;
    const rendered: number[] = [];
    let oldClock = clock;
    let oldCount = 0;
    // Callback timestamps keep their 120 Hz period but alternate scheduling jitter.
    const jitter = [0, 1.4, -1.4, 0.7, 0, -0.7];
    for (let i = 1; i <= 1200; i += 1) {
      const now = 1000 + i * 1000 / 120 + jitter[i % jitter.length];
      if (frameDue(now, oldClock, interval)) { oldCount += 1; oldClock = now; }
      if (!frameDue(now, clock, interval)) continue;
      rendered.push(now);
      clock = advanceFrameClock(now, clock, interval);
    }
    expect(rendered.length).toBe(600);
    expect(oldCount).toBeLessThan(570);
    expect(clock).toBeCloseTo(11_000, 8);
  });

  it('skips missed periods after a stall and keeps uncapped/startup clocks on the actual timestamp', () => {
    const interval = 1000 / 60;
    const afterStall = advanceFrameClock(1505, 1000, interval);
    expect(afterStall).toBeCloseTo(1500, 9);
    expect(frameDue(1508, afterStall, interval)).toBe(false);
    expect(frameDue(1517, afterStall, interval)).toBe(true);
    expect(advanceFrameClock(1505, 1000, 0)).toBe(1505);
    expect(advanceFrameClock(1505, 0, interval)).toBe(1505);
  });

  it('retains the early-frame slack and switches between capped and uncapped schedules', () => {
    const early = advanceFrameClock(1016, 1000, 1000 / 60);
    expect(early).toBeCloseTo(1016.6666667, 6);
    expect(frameDue(1024, early, 1000 / 60)).toBe(false);
    const uncapped = advanceFrameClock(1024, early, 0);
    expect(uncapped).toBe(1024);
    expect(frameDue(1040, uncapped, 1000 / 60)).toBe(true);
    const at60 = advanceFrameClock(1040, uncapped, 1000 / 60);
    expect(frameDue(1057, at60, 1000 / 30)).toBe(false);
    expect(frameDue(1074, at60, 1000 / 30)).toBe(true);
    const at30 = advanceFrameClock(1074, at60, 1000 / 30);
    expect(frameDue(1090, at30, 1000 / 60)).toBe(true);
  });
});

describe('?frameCap=lock (frame-gap round, 2026-12-12)', () => {
  const interval = 1000 / 60;
  /** The recorded callbacks: 10 s of a 120 Hz Mac, Ultra, in the uneven state. */
  const times = recorded.deltas.split(',').map(Number).reduce((t, d) => { t.push(Math.round(t.at(-1)! * 10 + d) / 10); return t; }, [recorded.first]);
  const drew = [...recorded.drew].map((c) => c === '1');
  const vsync = 1000 / 120;
  /** Drawn gaps in display frames: count of 1, 2, 3 and more. */
  const gapsInFrames = (drawn: number[]) => {
    const counts = [0, 0, 0, 0];
    for (let i = 1; i < drawn.length; i += 1) counts[Math.min(3, Math.max(1, Math.round((drawn[i] - drawn[i - 1]) / vsync)) - 1)] += 1;
    return { one: counts[0], two: counts[1], three: counts[2], more: counts[3] };
  };
  const today = (t: number[], cap: number, start = 0) => {
    let clock = start;
    return t.filter((now) => { if (!frameDue(now, clock, cap)) return false; clock = advanceFrameClock(now, clock, cap); return true; });
  };
  const locked = (t: number[], cap: number | ((now: number) => number)) => {
    const c = new LockedFrameCap();
    return t.filter((now) => c.due(now, typeof cap === 'number' ? cap : cap(now)));
  };
  /**
   * A display of `hz` with a little more than this Mac's jitter, as a share of its frame: a quarter of the timestamps
   * (measured: about one in six) up to a fifth of a frame early (1.7 ms at 120 Hz), the rest up to 6 % late (0.5 ms).
   */
  const display = (hz: number, seconds: number, seed = 7) => {
    let a = seed;
    const random = () => { a = (a * 16807) % 2147483647; return a / 2147483647; };
    const out: number[] = [];
    for (let i = 0; i < hz * seconds; i += 1) {
      const r = random();
      const jitter = (r < 0.25 ? -0.2 * random() : 0.06 * random()) * 1000 / hz;
      out.push(Math.round((5000 + i * 1000 / hz + jitter) * 10) / 10);
    }
    return out;
  };

  it('is on only for ?frameCap=lock', () => {
    expect(frameCapSwitch('?frameCap=lock')).toBe(true);
    expect(frameCapSwitch('?canyonWaves=true&frameCap=LOCK')).toBe(true);
    for (const search of ['', '?frameCap', '?frameCap=on', '?frameCap=1', '?framecap=lock', '?frameCap=locked']) expect(frameCapSwitch(search), search).toBe(false);
  });

  it("replays today's cap exactly on the recorded callbacks: the uneven state is today's cap, not the GPU", () => {
    // The cap's clock as it stood before the recording (found by replay.mjs), then frameDue and advanceFrameClock.
    const first = drew.indexOf(true, 1);
    let start = Number.NaN;
    for (let x = times[first - 1] + 0.001; x <= times[first]; x += 0.001) {
      let clock = x - (interval - 1);
      if (times.slice(first).every((now, i) => { const due = frameDue(now, clock, interval); if (due) clock = advanceFrameClock(now, clock, interval); return due === drew[first + i]; })) { start = x - (interval - 1); break; }
    }
    expect(Number.isNaN(start)).toBe(false);
    const drawn = today(times.slice(first), interval, start);
    expect(drawn).toEqual(times.filter((_, i) => i >= first && drew[i]));
    const gaps = gapsInFrames(drawn);
    expect(gaps.three).toBeGreaterThan(60);
    expect(gaps.one).toBe(gaps.three);
  });

  it('draws every second display frame on the recorded callbacks, from any start', () => {
    // The browser skipped one display frame in the recording (a callback 2 frames after the last): from some starts
    // that one shows as a 3-frame gap whatever the cap does.
    const missed = times.slice(1).filter((x, i) => x - times[i] > 1.5 * vsync).length;
    expect(missed).toBe(1);
    for (let skip = 0; skip < 8; skip += 1) {
      const drawn = locked(times.slice(skip), interval);
      const gaps = gapsInFrames(drawn.slice(10));
      expect(gaps.one + gaps.more, `start ${skip}`).toBe(0);
      expect(gaps.three, `start ${skip}`).toBeLessThanOrEqual(missed);
      expect(drawn.length).toBeGreaterThanOrEqual(595);
    }
  });

  it('locks on 60, 120 and 240 Hz displays at the 60 and 30 fps caps, with this jitter', () => {
    for (const [hz, cap, every] of [[60, 60, 1], [120, 60, 2], [240, 60, 4], [60, 30, 2], [120, 30, 4], [240, 30, 8]]) {
      const t = display(hz, 20);
      const drawn = locked(t, 1000 / cap);
      const steps = drawn.slice(10).map((x, i, all) => (i ? Math.round((x - all[i - 1]) * hz / 1000) : every)).slice(1);
      expect(steps.every((s) => s === every), `${hz} Hz at ${cap}`).toBe(true);
      expect(Math.abs(drawn.length - 20 * cap)).toBeLessThanOrEqual(2);
    }
  });

  it("is today's cap, callback for callback, when the cap is not a whole number of display frames, and without a cap", () => {
    for (const hz of [75, 90, 100, 144, 165]) {
      const t = display(hz, 20);
      expect(locked(t, interval), `${hz} Hz`).toEqual(today(t, interval));
    }
    const t = display(120, 5);
    expect(locked(t, 0)).toEqual(t);
  });

  it('follows a change of display and a stall', () => {
    const fast = display(120, 5);
    const slow = display(60, 5, 11).map((x) => x + 5000 + 1000 / 60);
    const drawn = locked([...fast, ...slow], interval);
    const after = drawn.filter((x) => x > slow[40]);
    expect(after.length).toBeGreaterThanOrEqual(slow.length - 41 - 1);
    const stalled = [...fast.slice(0, 300), ...fast.slice(300).map((x) => x + 200)];
    const out = locked(stalled, interval);
    const i = out.findIndex((x) => x >= stalled[300]);
    expect(out[i]).toBe(stalled[300]);
    expect(Math.round((out[i + 1] - out[i]) / vsync)).toBe(2);
  });
});
