import { devParam } from '../devTools';

/**
 * Whether a frame is due under the frame limit (plan P8): always with no limit
 * (interval 0), otherwise once `interval` ms have passed on the render clock, less a millisecond so a
 * 60 Hz display's frames still land on a 30 fps limit.
 */
export function frameDue(now: number, lastFrame: number, interval: number): boolean {
  return interval <= 0 || now - lastFrame >= interval - 1;
}

/** Keep the cap on its period instead of accumulating each callback's lateness. Called only for a due frame. */
export function advanceFrameClock(now: number, lastFrame: number, interval: number): number {
  if (interval <= 0 || lastFrame === 0) return now;
  // The same slack as frameDue permits a slightly early display tick without shifting the next deadline.
  const periods = Math.max(1, Math.floor((now - lastFrame + 1) / interval));
  return lastFrame + periods * interval;
}

/** `?frameCap=lock` (frame-gap round, 2026-12-12): the cap locks onto the display's frames; anything else: today's. */
export function frameCapSwitch(search?: string): boolean {
  return devParam('frameCap', search)?.trim().toLowerCase() === 'lock';
}

/** How many recent callback intervals the locked cap reads the display's frame period from. */
const DISPLAY_WINDOW = 61;
/** How close the cap's interval must be to a whole number of display frames for the cap to lock, in frames. */
const LOCK_TOLERANCE = 0.08;

/**
 * The frame cap of `?frameCap=lock`, one per frame loop; `due` is called on every rAF callback.
 *
 * Today's cap keeps a rigid clock, one interval per drawn frame, and lets a frame through 1 ms early. On a 120 Hz Mac
 * the callbacks' timestamps jitter by more than that (frame-gap round: about one in six come 0.3-1.7 ms early), and the
 * rigid clock's place between the display's frames is set by the first frame and drifts. Whenever it sits within the
 * jitter of a display frame, an early timestamp misses its frame and the next one catches up: gaps of 3 and 1 display
 * frames (25 and 8.3 ms) instead of 2 (16.7 ms), at the same 60 fps.
 *
 * When the cap's interval is a whole number of display frames (n), this cap counts display frames instead: a frame is
 * due once n - 1/2 display frames have passed since the last drawn one, so jitter under half a display frame never
 * moves a frame, and its clock is each drawn frame's own timestamp, so it cannot drift. Otherwise (no cap, an interval
 * between display frames, or a display period not yet read) it is today's cap.
 */
export class LockedFrameCap {
  private clock = 0;
  private lastCallback = 0;
  private readonly intervals: number[] = [];

  /**
   * The display's frame period, ms (0 until there are enough callbacks): the mean of the recent callback intervals
   * near their median, so a skipped display frame does not count and Chrome's 0.1 ms timestamps average out.
   */
  get displayFrame(): number {
    if (this.intervals.length < 8) return 0;
    const median = [...this.intervals].sort((a, b) => a - b)[this.intervals.length >> 1];
    let sum = 0;
    let count = 0;
    for (const d of this.intervals) if (Math.abs(d - median) < 0.35 * median) { sum += d; count += 1; }
    return sum / count;
  }

  /**
   * The picture of the frame just let through was left out (`pictureHold.ts`): the display's next frame is due, not the
   * one a whole interval on. The count goes on from the frame drawn there.
   */
  held(): void {
    this.clock = 0;
  }

  /** Whether this callback draws under `interval` (ms; 0 is no cap). */
  due(now: number, interval: number): boolean {
    const since = now - this.lastCallback;
    // A stall or a hidden page is not a display frame.
    if (this.lastCallback > 0 && since > 0 && since < 50) {
      this.intervals.push(since);
      if (this.intervals.length > DISPLAY_WINDOW) this.intervals.shift();
    }
    this.lastCallback = now;
    const frame = this.displayFrame;
    const frames = frame > 0 ? interval / frame : 0;
    const whole = Math.round(frames);
    if (interval > 0 && whole >= 1 && Math.abs(frames - whole) <= LOCK_TOLERANCE) {
      if (this.clock !== 0 && now - this.clock < (whole - 0.5) * frame) return false;
      this.clock = now;
      return true;
    }
    if (!frameDue(now, this.clock, interval)) return false;
    this.clock = advanceFrameClock(now, this.clock, interval);
    return true;
  }
}
