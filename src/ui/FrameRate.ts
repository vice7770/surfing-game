/** A look at the clock every quarter of a second: the texts change no more often. */
const MARK_MS = 250;
/** Marks looked back over: a second for the pictures, two for the sea. */
const PICTURE_MARKS = 4;
const SEA_MARKS = 8;
/** A longer gap is a page nobody saw, not a slow picture. */
const GAP_MS = 2000;

interface Mark { ms: number; pictures: number; sea: number }

/**
 * The telemetry's two rates: pictures really drawn, and sea seconds for each real second. Both are counted over time. The mean of
 * 1000 / gap reads too high when pictures come unevenly: 30 a second in pairs, 10 and 57 ms apart, make 59.
 */
export class FrameRate {
  /** Pictures a second over the last second; unknown until there is one to look back on. */
  fps?: number;
  /** The sea's pace over the last two seconds, 1 in real time; unknown until then. */
  seaSpeed?: number;
  private marks: Mark[] = [];
  private ms = 0;

  /** One frame of the page: ms since the last one, the pictures drawn so far and the sea's clock, s. True when the texts are due. */
  frame(intervalMs: number, pictures: number, seaTime = Number.NaN): boolean {
    // Another sea starts its clock again.
    if (intervalMs > GAP_MS || seaTime < (this.marks.at(-1)?.sea ?? Number.NaN)) this.reset();
    this.ms += intervalMs;
    const last = this.marks.at(-1);
    if (last && this.ms - last.ms < MARK_MS) return false;
    this.marks.push({ ms: this.ms, pictures, sea: seaTime });
    if (this.marks.length > SEA_MARKS + 1) this.marks.shift();
    this.fps = this.rate('pictures', PICTURE_MARKS);
    this.seaSpeed = this.rate('sea', SEA_MARKS);
    return true;
  }

  /** Forget everything: after a pause, a hidden page or a loading card the count starts again. */
  reset(): void {
    this.marks = [];
    this.fps = this.seaSpeed = undefined;
  }

  private rate(of: 'pictures' | 'sea', back: number): number | undefined {
    const now = this.marks.at(-1)!, then = this.marks.at(-1 - back);
    return then && (now[of] - then[of]) / ((now.ms - then.ms) / 1000);
  }
}
