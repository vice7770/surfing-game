/** A look at the clock every quarter of a second: the texts change no more often. */
const MARK_MS = 250;
/** Marks looked back over: two seconds, the same for the pictures and the sea. The sea's clock moves in steps, so one second reads unsteadily. */
const MARKS = 8;
/** A longer gap is a page nobody saw, not a slow picture; a sea's clock that jumps ahead by more is another sea's. */
const GAP_MS = 2000;

interface Mark { ms: number; pictures: number; sea: number }

/**
 * The telemetry's frame rate and its two parts: pictures really drawn, and sea seconds for each real second. Both are counted over time. The mean of
 * 1000 / gap reads too high when pictures come unevenly: 30 a second in pairs, 10 and 57 ms apart, make 59.
 */
export class FrameRate {
  /** Pictures drawn a second over the last two seconds; unknown until then. */
  pictures?: number;
  /** The sea's pace over the last two seconds, 1 in real time; unknown until then. */
  seaSpeed?: number;
  private marks: Mark[] = [];
  private ms = 0;

  /**
   * Frames a second of the whole game: the pictures a second times the sea's pace, at most 1. The owner, 2026-12-26: "when i mean fps I mean
   * everything". 30 pictures a second of waves in slow motion are not 30 fps. Unknown until both parts are measured, over the same two seconds.
   */
  get fps(): number | undefined {
    return this.pictures === undefined || this.seaSpeed === undefined ? undefined : this.pictures * Math.min(1, this.seaSpeed);
  }

  /** One frame of the page: ms since the last one, the pictures drawn so far and the sea's clock, s. True when the texts are due. */
  frame(intervalMs: number, pictures: number, seaTime = Number.NaN): boolean {
    // Another sea has another clock, behind this one or ahead of it.
    const sea = this.marks.at(-1)?.sea ?? Number.NaN;
    if (intervalMs > GAP_MS || seaTime < sea || seaTime > sea + GAP_MS / 1000) this.reset();
    this.ms += intervalMs;
    const last = this.marks.at(-1);
    if (last && this.ms - last.ms < MARK_MS) return false;
    this.marks.push({ ms: this.ms, pictures, sea: seaTime });
    if (this.marks.length > MARKS + 1) this.marks.shift();
    this.pictures = this.rate('pictures');
    this.seaSpeed = this.rate('sea');
    return true;
  }

  /** Forget everything: after a pause, a hidden page or a loading card the count starts again. */
  reset(): void {
    this.marks = [];
    this.pictures = this.seaSpeed = undefined;
  }

  private rate(of: 'pictures' | 'sea'): number | undefined {
    const now = this.marks.at(-1)!, then = this.marks.at(-1 - MARKS);
    const rate = then ? (now[of] - then[of]) / ((now.ms - then.ms) / 1000) : Number.NaN;
    return Number.isFinite(rate) ? rate : undefined; // no clock of the sea, no pace
  }
}
