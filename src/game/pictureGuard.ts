import { devParam } from '../devTools';
import type { FenceContext } from './pictureHold';

/**
 * `?pictureGuard=on` (docs/research/picture-guard-2026-12-31): the pictures come evenly, whatever a wave's foam costs the card.
 *
 * `seaGuard.ts` keeps the SEA at real time, and watches nothing else: a wave that closes in with its foam can take the pictures from 60 to 45 a
 * second for seconds while the sea keeps its pace, and that guard sees nothing or acts long after. This one counts the pictures themselves.
 *
 * - **Late pictures.** A picture that comes a whole interval late is one lost. So many in half a second, or in two and a half, are trouble.
 * - **A breath first.** The later the pictures, the more steps of the sea each has to wait for, and that alone can hold them late once a hitch has begun
 *   it. So for ten pictures the sea takes no more steps than a picture's own: it loses a tenth of a second or so, and often that is all it needed.
 * - **Then the size, at once** and as far as the card's own time for those pictures asks (`PictureClock`), not a step every two seconds.
 *   Pictures that come late though the card is done with them early are held by something else (a browser that saves power, a slow processor):
 *   then no size helps, and the size stays. Nor does one where the picture is as small as it gets. Then the guard rests, longer each time: a breath
 *   that helps nothing only takes time from the sea.
 * - **Before that, where it can be seen coming.** A wave grows for seconds, and the sea's steps go to the same card: each of them tells how long it waited
 *   there. While the card has room that is always the same short time; where it lies behind a picture that isn't done yet it is two to five times that. A few
 *   such steps in half a second come one or two seconds before the first picture is lost, and the size gives way by a little. Warnings alone don't make the
 *   picture small, though: only lost pictures do. Where the processor steps the sea, or a picture takes two steps, there are no such times; then a few
 *   pictures in a row are timed every other second.
 * - **It stays there.** Waves come one after another: a size given back after each of them is a drop at each next one. After a while without a warning the
 *   picture grows again, a little at a time, and waits twice as long where that was too much.
 * - **At the player's 30 it stands aside**, where pictures may be left out (`pictureHold.ts`) and the screen shows a whole number of its own in the interval. There
 *   the two guards together made the picture smaller than either alone. So after ten seconds at a place, in which it finds the size that the card needs, it hands
 *   that over (`handOver`), and from then on `seaGuard.ts` decides by itself. This one only tells it how much later than they should the pictures come (`lost`).
 *   (README, "The player's 30".)
 *
 * Pure but for the clock, as `seaGuard.ts`: times in, a render scale and `breath` out. Drawing only, never online. Of the two guards' scales the smaller counts.
 */
export const PICTURE_GUARD = {
  /** A picture is late from so many of its intervals on: jitter under it doesn't count. That is where the screen's own time isn't known; else `lateAfter` says it. */
  lateFrom: 1.25,
  /** The most one gap counts for, pictures: a single stall (a program compiled, a tab come back) is no load. */
  gapMost: 2,
  /** Trouble: at least so many pictures lost over this long, ms, in at least so many gaps. */
  soon: { ms: 500, lost: 4, gaps: 3 },
  /** Or, for a card only a little too slow: so many over this long, of 60 a second; where fewer pictures are due, so many fewer are as much. */
  steady: { ms: 2500, lost: 8, gaps: 6 },
  /** Or fewer than this share of the pictures that were due over that long. */
  enough: 0.95,
  /** A breath is so many pictures long; the first ones still carry what was queued and aren't read. */
  breath: { pictures: 10, unread: 3 },
  /** The breath was enough where its pictures took no more than so many intervals, in the mean. */
  freed: 1.1,
  /** Trouble so soon after a breath that was enough, ms, is no jam: the size changes whatever the next breath says. */
  breathAgainMs: 5000,
  /** The card may take this share of the interval for a picture and its step of the sea; what is left is for a wave that still grows. */
  aim: 0.9,
  /**
   * The warning. Of the last `steps` steps of the sea, `long` waited longer for the card than the calm ones by so much of an interval and by such a `share`
   * of what those wait. The calm ones: a fifth of the last `of` waited no longer; from so many (`from`) on it is known. (README, "How a wave announces itself".)
   * A gap of more than `stall` intervals between two pictures, or a pause, is no wave: what waits behind it, for so many ms (`after`), doesn't count.
   * Nor for a moment after a warning, while what lay on the card is worked off (`again`).
   * `share` stands so high for the slower cards: on an M1 at Low the calm steps wait 6.5 ms, one in ten more than 10 and a heavy wave's 12 to 13, with every
   * picture in time. At 0.5 its Low was drawn at seven tenths of its width from the third second on, at 1 for the half of a ride, and nothing was gained.
   */
  waits: { steps: 30, long: 3, over: 0.2, share: 1.25, calm: 0.2, of: 1200, from: 60, stall: 2.5, after: 400, again: 300 },
  /**
   * Without those times: pictures that take at least this share of the time from one to the next are more than the card can do. Every so often, s of play, so
   * many (`run`) are timed one after the other, and their mean counts. (A single one says little: it is seen done only between the page's own tasks, README.)
   */
  brim: 1.1,
  askEvery: 1.5,
  run: 5,
  /** A warning takes the width down to this share of what it is, and never under `warned`. */
  gently: 0.9,
  warned: 0.7,
  /** The share of a full-size picture's time, its step of the sea with it, that goes with its area (measured, README). */
  areaShare: 0.6,
  /** Late pictures the card needed less than this share of the interval for: something else is late, and no size helps. (Nor at the smallest.) */
  idle: 0.95,
  /** Then the guard rests, ms: shortly at first, for the first seconds of a sea are late like that and a wave may follow; twice as long each time it is `again` so soon after, to the most. */
  rest: { first: 1000, again: 5000, most: 60000 },
  /** A change down is at least this factor on the scale. */
  least: 0.95,
  /** The smallest scale, share of the player's own; `seaGuard.ts` has the same. */
  floor: 0.5,
  /** After a change nothing is read for so long, ms: the canvas is new, and the queue runs dry. */
  settleMs: 150,
  /**
   * Growing again: so long after the last trouble or the last sea's beginning, then every so often, s of play, by at most this factor, and not for less than
   * this one; with no more than so many (`long`) long waits among the last steps.
   */
  grow: { after: 45, every: 10, most: 1.08, least: 1.02, long: 1 },
  /** Trouble within so long of growing, s of play, doubles the wait, to the most. */
  failed: { within: 30, most: 360 },
  /** The dearest pictures timed in the last so long, s of play, say how far it may grow. */
  lookBack: 60,
  /** A gap over this, ms, is a pause or a hidden tab: the counting starts again. */
  gapMs: 250,
  /** The size stays for so long after a sea begins, s, whatever the pictures do: its first ones are still being made ready. A breath may come. */
  newSeaS: 1,
  /** The screen's own time is the shortest read in this span and in the one before it, ms: another screen, or a browser that begins to save power, is known after that. */
  screenMs: 30000,
  /**
   * It stands aside only where the interval is over this, ms (one and a half steps of the sea), and after so long at a place, s of play. What a gap between two
   * pictures has too much there is time lost, but for what the gaps before it had too little, so many intervals at most (`spare`).
   */
  aside: { over: 1500 / 60, after: 10, spare: 0.5 },
} as const;

/** `?pictureGuard=on`; anything else: off. */
export function pictureGuardSwitch(search?: string): boolean {
  return devParam('pictureGuard', search)?.trim().toLowerCase() === 'on';
}

/** One callback that is to draw a picture. */
export interface PictureGuardSample {
  /** When, ms. */
  wallMs: number;
  /** The pictures left out so far (`pictureHold.ts`). */
  leftOut: number;
  /** The time a picture should take, ms. */
  interval: number;
  /** A new number for every sea, and what it is like (place and size), to know what it needed before. */
  sea: number;
  place: string;
  /** What the pictures timed since the last callback took the card, ms each (`PictureClock.take`). */
  card?: readonly number[];
  /** The time from one of the screen's own pictures to the next as last read, ms (`LockedFrameCap.displayFrame`); 0 or nothing: not known. */
  screen?: number;
  /** The size the pictures are drawn at, on the player's own: `seaGuard.ts` may hold it under this guard's. */
  size?: number;
  /** The page's own work for the picture before, ms: its callback, from its beginning to its end. */
  work?: number;
  /**
   * What a step of the sea that has come in since the last callback waited for the card, ms (`pipelineMs.deviceMap`); nothing where the processor steps it. Only
   * a step that was its picture's only one: a second one goes to the card behind the picture and waits for all of it.
   */
  wait?: number;
  /** Whether pictures may be left out now, with `seaGuard.ts` there to hear of it. */
  held?: boolean;
}

export type PictureGuardEvent = { wallMs: number; what: 'breath' | 'freed' | 'down' | 'up' | 'idle' | 'floor' | 'sea' | 'reset' | 'given'; scale: number; picture?: number; card?: number; wait?: number };

const HISTORY = 200;

/** The scale at which a picture that takes the card `full` ms at full size takes `aim` of the interval. */
export function scaleFor(full: number, interval: number): number {
  const { aim, areaShare, floor } = PICTURE_GUARD;
  const area = 1 - (1 - (aim * interval) / full) / areaShare;
  return Math.min(1, Math.max(floor, Math.sqrt(Math.max(0, area))));
}

/** What a picture that took the card `ms` at `scale` would take at full size, ms. */
export function fullTime(ms: number, scale: number): number {
  const { areaShare } = PICTURE_GUARD;
  return ms / (1 - areaShare + areaShare * scale * scale);
}

/** How close the interval must be to a whole number of the screen's pictures to count as that many (`frameLimit.ts` has the same), in pictures. */
const WHOLE = 0.08;

/**
 * From so long a gap on a picture is late, ms: half of one of the screen's pictures more than the longest gap the limit itself leaves on it. At a limit of 60
 * the pictures come 13 and 27 ms apart on a screen of 75, and 14 and 21 on one of 144: none of these is late.
 */
export function lateAfter(interval: number, screen: number): number {
  return screen > 0 ? (Math.ceil(interval / screen - WHOLE) + 0.5) * screen : PICTURE_GUARD.lateFrom * interval;
}

/** No picture takes the card so long, ms: it is asked no more. */
const GIVE_UP_MS = 1000;

const middle = (values: readonly number[]): number => [...values].sort((a, b) => a - b)[values.length >> 1];
const mean = (values: readonly number[]): number => values.reduce((sum, one) => sum + one, 0) / values.length;

export class PictureGuard {
  /** The render scale on the player's own. */
  scale = 1;
  /** Whether it stood aside at the last callback it could use. A pause leaves that as it is until the next one. */
  private aside = false;
  /** The place of the last callback it could use, and since when, s of play, it is there without new settings. */
  private seen = '';
  private seenFrom = 0;
  /** Its own size as it began to stand aside, until the page takes it. */
  private given?: number;
  /** The shortest time between two of the screen's pictures read since the last new settings, ms. Not in the last minute, as `screens`: a card that is behind for longer is no other screen. */
  private shortest = Infinity;
  /**
   * While it stands aside: the last callback's time, ms, the pictures left out by then, and its sea; the last picture known to be drawn before that one, with
   * the page's own work for it, ms; and what short gaps have saved for the next long one, ms. Nothing where the row is broken: no gap counts from before that.
   */
  private row?: { asked: number; leftOut: number; sea: number; drawn?: number; work: number; spare: number };
  /** How much later than they should the pictures came while it stood aside, all of it so far, s: for `seaGuard.ts`, which reads how it grows. */
  lost = 0;
  /** The shortest times between two of the screen's pictures read in this span and in the one before, ms: a card that is behind only makes them look longer. 0: none yet. */
  private readonly screens = [0, 0];
  private screensFrom = -Infinity;
  /** The size drawn at. */
  private size = 1;
  readonly history: PictureGuardEvent[] = [];
  /** Pictures left in the breath under way; when the ones it reads began, ms; and what they took the card. */
  private breathLeft = 0;
  private breathFrom?: number;
  private breathCard: number[] = [];
  private breathWork: number[] = [];
  private breathEnded = -Infinity;
  /** The last rest, ms, and when it ended or will; and since when the pictures have come evenly in it. */
  private rest = 0;
  private restedAt = -Infinity;
  private evenFrom = -Infinity;
  /** The last callback's time, whose picture may still turn out to be left out; and the last picture's that was drawn. */
  private asked?: number;
  private drawn?: number;
  /** No sample since the last one: a pause, slow motion, a covered page. */
  private unfed = false;
  private leftOut = 0;
  private late: { wall: number; lost: number }[] = [];
  /** When the pictures of the last `steady.ms` came, and how long after the one before, ms: a stall for no more than `gapMost` lost ones. And since when they are counted. */
  private came: { wall: number; ms: number }[] = [];
  private cameFrom = 0;
  private ignoreUntil = -Infinity;
  /** No size changes before, ms. */
  private sizesFrom = -Infinity;
  private sea?: number;
  private place = '';
  /** What each place needed. */
  private readonly known = new Map<string, number>();
  /** Time played, s: the waits count by it, so a menu between two rides doesn't use them up. */
  private played = 0;
  private wait: number = PICTURE_GUARD.grow.after;
  private growAt = 0;
  private grewAt = -Infinity;
  /** What the pictures timed in the last minute would have taken at full size, ms: the mean of each run of them. */
  private full: { at: number; ms: number }[] = [];
  private askAt = 0;
  private askLeft = 0;
  /** What the pictures of the run under way took, ms; and the time from picture to picture, ms, in the mean of the last twenty or so. */
  private last: number[] = [];
  private pace = 0;
  /** What the last steps of the sea waited for the card, ms; how many of them since the last change of anything; and what the calm ones wait. */
  private waits: number[] = [];
  private fresh = 0;
  private waitsFrom = -Infinity;
  private calm?: number;
  private breathWaits: number[] = [];

  /** Whether the sea takes no more than a picture's own steps now. */
  get breath(): boolean {
    return this.breathLeft > 0;
  }

  /** Whether the card is to be asked for the time of the picture that is drawn next. */
  get timing(): boolean {
    return this.breathLeft > 0 || this.askLeft > 0;
  }

  /** The player's settings, or a window of another size: from their own size again. Returns whether the scale changed. */
  reset(wallMs = this.asked ?? 0): boolean {
    const was = this.scale;
    this.aside = false;
    this.seenFrom = this.played;
    this.shortest = Infinity;
    this.known.clear();
    this.full = [];
    this.wait = PICTURE_GUARD.grow.after;
    this.growAt = this.played;
    this.grewAt = -Infinity;
    this.screens.fill(0);
    this.waits = [];
    this.calm = undefined;
    this.awake();
    this.restart(wallMs + PICTURE_GUARD.settleMs);
    this.set(1, 'reset', wallMs);
    return was !== 1;
  }

  /** No rest any more, and none remembered. */
  private awake(): void {
    this.ignoreUntil = -Infinity;
    this.rest = 0;
    this.restedAt = -Infinity;
    this.breathEnded = -Infinity;
    this.waitsFrom = -Infinity;
  }

  /** A callback that is to draw a picture, before it is drawn; undefined where the sea does not run at its own pace. Returns whether the scale changed. */
  frame(sample: PictureGuardSample | undefined): boolean {
    const was = this.scale, { row } = this;
    // Broken, unless it stands aside at this one and goes on with it.
    this.row = undefined;
    if (!sample) {
      // A breath under way, and what is being timed, end here: nobody reads them.
      this.forget();
      this.unfed = true;
      return false;
    }
    const { wallMs, leftOut, sea, place, card = [], size = this.scale, wait, work } = sample;
    if (!Number.isFinite(wallMs) || !(sample.interval > 0)) return false;
    if (place !== this.seen) {
      this.seen = place;
      this.seenFrom = this.played;
    }
    const before = this.aside;
    this.aside = this.standsAside(sample);
    if (this.aside) {
      if (!before) this.stepAside(wallMs);
      this.row = this.count(sample, row);
      return this.scale !== was;
    }
    // No picture can come sooner than the screen's own.
    const screen = this.learn(wallMs, sample.screen ?? 0), interval = Math.max(sample.interval, screen), late = lateAfter(sample.interval, screen);
    const since = this.asked === undefined ? 0 : wallMs - this.asked, sized = Math.abs(size - this.size) > 1e-3;
    this.size = size;
    if (sea !== this.sea) this.newSea(wallMs, sea, place);
    else if (this.unfed || since > PICTURE_GUARD.gapMs || since < 0) {
      this.restart(wallMs + PICTURE_GUARD.settleMs);
      this.waitsFrom = wallMs + PICTURE_GUARD.waits.after;
    } else if (sized) this.restart(wallMs + PICTURE_GUARD.settleMs);
    else this.played += since / 1000;
    this.unfed = false;
    // The picture of the callback before this one was drawn unless it has been counted as left out since.
    const picture = this.asked !== undefined && leftOut === this.leftOut ? this.asked : undefined;
    this.leftOut = leftOut;
    this.asked = wallMs;
    if (wallMs < this.restedAt && this.even(picture, late)) this.awake();
    if (wallMs < this.ignoreUntil) return this.scale !== was;
    if (this.breath && work !== undefined) this.breathWork.push(work);
    this.hear(card);
    if (wait !== undefined && wallMs >= this.waitsFrom) this.hearWait(wait);
    if (picture !== undefined) this.read(picture, interval, late);
    if (!this.breath) this.foresee(wallMs, interval);
    if (!this.breath) this.grow(wallMs, interval);
    return this.scale !== was;
  }

  /** Whether `seaGuard.ts` alone decides the size at this callback. */
  private standsAside({ held, interval, screen = 0 }: PictureGuardSample): boolean {
    if (screen > 0) this.shortest = Math.min(this.shortest, screen);
    const pictures = interval / this.shortest, whole = Math.round(pictures);
    return held === true && interval > PICTURE_GUARD.aside.over && whole >= 1 && Math.abs(pictures - whole) <= WHOLE && this.played - this.seenFrom >= PICTURE_GUARD.aside.after;
  }

  /** It begins to stand aside: as on a pause, but that it gives its own size away. */
  private stepAside(wallMs: number): void {
    this.frame(undefined);
    if (this.scale >= 1) return;
    this.given = this.scale;
    this.set(1, 'given', wallMs);
  }

  /** Its own size as it began to stand aside, once, for `seaGuard.ts` to go on from; undefined: nothing to give. */
  handOver(): number | undefined {
    const { given } = this;
    this.given = undefined;
    return given;
  }

  /**
   * Goes on with the row, or begins a new one. What counts is the gap before the picture of the callback before this one, if that was drawn and there is one before
   * it: every gap, by its sign.
   */
  private count({ wallMs, leftOut, interval, sea, work = 0, screen = 0 }: PictureGuardSample, row: PictureGuard['row']): PictureGuard['row'] {
    const last = { asked: wallMs, leftOut, sea };
    if (!row || sea !== row.sea || !(wallMs > row.asked) || wallMs - row.asked > PICTURE_GUARD.gapMs) return { ...last, work: 0, spare: 0 };
    // The wait for the next pictures that are timed goes on, and begins anew when it is over, as if they were: so they come when they would have, afterwards.
    const wait = this.askAt - this.played - (wallMs - row.asked) / 1000;
    this.askAt = this.played + (wait > 0 ? wait : PICTURE_GUARD.askEvery);
    if (leftOut > row.leftOut) return { ...row, ...last };
    // The pace that the screen keeps: the whole number of its pictures may be a little longer than the interval. (On one of 58 every gap is 34.5 ms, and none is late.)
    // By its time as it reads now, where that gives two or more. One is no pace: a card that is behind stretches the calls until each of them draws a picture.
    const whole = Math.round(interval / screen), now = whole >= 2 && Math.abs(interval / screen - whole) <= WHOLE;
    const pace = Math.max(interval, now ? whole * screen : Math.round(interval / this.shortest) * this.shortest);
    const over = row.drawn === undefined ? 0 : row.asked - row.drawn - pace;
    let { spare } = row;
    // Where the page itself took all of the time for the one before, no size helps.
    if (over <= 0 || row.work < PICTURE_GUARD.idle * interval) {
      this.lost += Math.max(0, over - spare) / 1000;
      spare = Math.min(PICTURE_GUARD.aside.spare * interval, Math.max(0, spare - over));
    }
    return { ...last, drawn: row.asked, work, spare };
  }

  /** The screen's own time, ms, with what was read of it last; 0: not known. */
  private learn(wallMs: number, read: number): number {
    const { screens } = this;
    if (read > 0) {
      if (Math.abs(wallMs - this.screensFrom) > PICTURE_GUARD.screenMs) {
        this.screensFrom = wallMs;
        screens[1] = screens[0];
        screens[0] = read;
      } else screens[0] = Math.min(screens[0] || read, read);
    }
    const known = screens.filter((ms) => ms > 0);
    return known.length ? Math.min(...known) : 0;
  }

  /** In a rest: whether the pictures have come evenly for so long that what held them is gone. */
  private even(picture: number | undefined, late: number): boolean {
    if (picture === undefined) return false;
    if (this.drawn === undefined || picture - this.drawn > late) this.evenFrom = picture;
    this.drawn = picture;
    return picture - this.evenFrom >= PICTURE_GUARD.steady.ms;
  }

  private newSea(wallMs: number, sea: number, place: string): void {
    this.sea = sea;
    this.awake();
    this.restart(wallMs + PICTURE_GUARD.settleMs);
    this.sizesFrom = wallMs + PICTURE_GUARD.newSeaS * 1000;
    this.waits = [];
    this.calm = undefined;
    if (place === this.place) return;
    this.place = place;
    this.full = [];
    this.wait = PICTURE_GUARD.grow.after;
    this.growAt = this.played + this.wait;
    this.set(this.known.get(place) ?? this.scale, 'sea', wallMs);
  }

  /** Nothing before now counts, and nothing until `from`, ms. */
  private restart(from: number): void {
    this.ignoreUntil = Math.max(this.ignoreUntil, from);
    this.forget();
  }

  private forget(): void {
    this.asked = undefined;
    this.drawn = undefined;
    this.late = [];
    this.came = [];
    this.breathLeft = 0;
    this.breathFrom = undefined;
    this.askLeft = 0;
    this.last = [];
    this.fresh = 0;
  }

  /** What the card took for the pictures timed. */
  private hear(card: readonly number[]): void {
    (this.breath ? this.breathCard : this.last).push(...card);
    while (this.full.length && this.full[0].at < this.played - PICTURE_GUARD.lookBack) this.full.shift();
    if (this.askLeft > 0) this.askLeft -= 1;
    if (this.askLeft > 0 || this.played < this.askAt || this.calm !== undefined) return;
    // One more: the first has none before it that is timed.
    this.askAt = this.played + PICTURE_GUARD.askEvery;
    this.askLeft = PICTURE_GUARD.run + 1;
    this.last = [];
  }

  /** A run of pictures one after the other, ms each. Each time runs from where the one before it ended: seeing one of them late makes the next one shorter, and the mean stays. */
  private run(times: readonly number[]): number {
    const ms = mean(times);
    this.full.push({ at: this.played, ms: fullTime(ms, this.size) });
    return ms;
  }

  /** What a step of the sea waited for the card. */
  private hearWait(ms: number): void {
    const { steps, calm, of, from } = PICTURE_GUARD.waits, { waits } = this;
    waits.push(ms);
    if (waits.length > of) waits.shift();
    this.fresh += 1;
    if (this.breath) this.breathWaits.push(ms);
    if (waits.length < from || (this.calm !== undefined && this.fresh % steps !== 0)) return;
    this.calm = [...waits].sort((a, b) => a - b)[Math.floor(calm * waits.length)];
  }

  /** From here on a step's wait is a long one, ms; undefined: not known. */
  private long(interval: number): number | undefined {
    const { over, share } = PICTURE_GUARD.waits;
    return this.calm === undefined ? undefined : this.calm + Math.max(over * interval, share * this.calm);
  }

  /** The long waits among the last steps, since the last change. */
  private longWaits(long: number): number[] {
    const count = Math.min(PICTURE_GUARD.waits.steps, this.fresh, this.waits.length);
    return count ? this.waits.slice(-count).filter((ms) => ms > long) : [];
  }

  /** A picture that was drawn. */
  private read(wallMs: number, interval: number, late: number): void {
    const { soon, steady, gapMost, breath } = PICTURE_GUARD;
    const gap = this.drawn === undefined ? 0 : wallMs - this.drawn;
    this.drawn = wallMs;
    if (gap > 0) this.pace += (gap - this.pace) / 20;
    if (gap > PICTURE_GUARD.waits.stall * interval) {
      this.fresh = 0;
      this.waitsFrom = wallMs + PICTURE_GUARD.waits.after;
    }
    if (this.breath) {
      this.breathe(wallMs, interval);
      return;
    }
    if (gap > late) this.late.push({ wall: wallMs, lost: Math.min(gapMost, gap / interval - 1) });
    while (this.late.length && this.late[0].wall < wallMs - steady.ms) this.late.shift();
    const due = Math.min(1, 1000 / 60 / interval);
    // On a screen whose own pace is no multiple of the limit's, every single gap may be one that the limit makes; all of them together can't be.
    if (!this.came.length) this.cameFrom = wallMs;
    this.came.push({ wall: wallMs, ms: Math.min(gap, (1 + gapMost) * interval) });
    while (this.came[0].wall < wallMs - steady.ms) this.came.shift();
    const few = wallMs - this.cameFrom >= steady.ms && this.came.length < (PICTURE_GUARD.enough * this.came.reduce((sum, { ms }) => sum + ms, 0)) / interval;
    if (!few && !this.over(wallMs, soon) && !this.over(wallMs, { ms: steady.ms, lost: due * steady.lost, gaps: due * steady.gaps })) return;
    this.came = [];
    this.breathLeft = breath.pictures;
    this.breathCard = [];
    this.breathWaits = [];
    this.late = [];
    this.note('breath', wallMs);
  }

  private over(wallMs: number, { ms, lost, gaps }: { ms: number; lost: number; gaps: number }): boolean {
    const late = this.late.filter(({ wall }) => wall >= wallMs - ms);
    return late.length >= gaps && late.reduce((sum, one) => sum + one.lost, 0) >= lost;
  }

  private breathe(wallMs: number, interval: number): void {
    const { breath, freed, breathAgainMs, idle, rest, floor } = PICTURE_GUARD;
    this.breathLeft -= 1;
    if (this.breathLeft === breath.pictures - breath.unread) {
      this.breathFrom = wallMs;
      this.breathCard = [];
      this.breathWaits = [];
      this.breathWork = [];
    }
    if (this.breathLeft > 0 || this.breathFrom === undefined) return;
    const picture = (wallMs - this.breathFrom) / (breath.pictures - breath.unread);
    const card = this.breathCard.length > 1 ? this.run(this.breathCard) : undefined;
    // Whether the card was free: the pictures timed say it, or where there are none the sea's steps. Or whether the page itself needs all of the time: then the
    // card's end is seen no sooner than its own, and only a card that is still behind it by a whole picture more is what the pictures wait for.
    const long = this.long(interval), wait = this.breathWaits.length > 1 ? middle(this.breathWaits) : undefined, page = this.breathWork.length ? mean(this.breathWork) : 0;
    const free = (page >= idle * interval && (card ?? picture) < page + interval)
      || (card !== undefined ? card < idle * interval : long !== undefined && wait !== undefined && wait < long);
    const again = wallMs - this.breathEnded < breathAgainMs;
    this.breathFrom = undefined;
    this.breathEnded = wallMs;
    if ((picture <= freed * interval && !again) || wallMs < this.sizesFrom) this.note('freed', wallMs, picture, card);
    else if (free || this.least <= floor) {
      this.rest = wallMs - this.restedAt < rest.again ? Math.min(2 * this.rest, rest.most) : rest.first;
      this.restedAt = wallMs + this.rest;
      this.restart(this.restedAt);
      this.note(this.least <= floor ? 'floor' : 'idle', wallMs, picture, card, wait);
    } else this.smaller(wallMs, Math.max(floor, Math.min(PICTURE_GUARD.least * this.least, scaleFor(fullTime(Math.max(card ?? picture, interval), this.size), interval))), picture, card, wait);
  }

  /** The size drawn at, or the one this guard has just asked for: the smaller of the two guards'. */
  private get least(): number {
    return Math.min(this.scale, this.size);
  }

  /** The card has nothing left, and no picture is late yet. */
  private foresee(wallMs: number, interval: number): void {
    const { waits, brim, run, gently, warned } = PICTURE_GUARD, long = this.long(interval);
    if (long !== undefined) {
      const some = this.longWaits(long);
      if (some.length < waits.long || wallMs < this.sizesFrom || this.least <= warned) return;
      this.smaller(wallMs, Math.max(warned, gently * this.least), undefined, undefined, middle(some));
      this.waitsFrom = wallMs + waits.again;
      return;
    }
    // (The clock itself gives no time for the first of them.)
    if (this.last.length < run) return;
    const ms = this.run(this.last.slice(0, run));
    this.last = [];
    // A screen of 50, or a browser that saves power: more time for each picture, and more of the sea in it.
    if (ms < brim * Math.max(interval, this.pace) || wallMs < this.sizesFrom || this.least <= warned) return;
    this.smaller(wallMs, Math.max(warned, gently * this.least), undefined, ms);
  }

  private smaller(wallMs: number, to: number, picture?: number, card?: number, wait?: number): void {
    const { failed, grow } = PICTURE_GUARD;
    if (this.played - this.grewAt <= failed.within) this.wait = Math.min(2 * this.wait, failed.most);
    else if (this.played - this.growAt > this.wait) this.wait = grow.after;
    this.grewAt = -Infinity;
    this.growAt = this.played + this.wait;
    this.restart(wallMs + PICTURE_GUARD.settleMs);
    this.set(to, 'down', wallMs, picture, card, wait);
  }

  private grow(wallMs: number, interval: number): void {
    if (this.scale >= 1 || this.played < this.growAt || this.late.length) return;
    const { most, least, every } = PICTURE_GUARD.grow, long = this.long(interval);
    if (long !== undefined && this.longWaits(long).length > PICTURE_GUARD.grow.long) return;
    this.growAt = this.played + every;
    // By trial: a warning or trouble soon after makes the wait twice as long. But no further than the dearest pictures of the last minute let it.
    const to = Math.min(1, this.scale * most, ...this.full.map(({ ms }) => scaleFor(ms, interval)));
    if (to < Math.min(1, this.scale * least)) return;
    this.grewAt = this.played;
    this.restart(wallMs + PICTURE_GUARD.settleMs);
    this.set(to, 'up', wallMs);
  }

  private set(scale: number, what: PictureGuardEvent['what'], wallMs: number, picture?: number, card?: number, wait?: number): void {
    this.scale = scale > 0.995 ? 1 : scale;
    if (what !== 'reset' && this.place) this.known.set(this.place, this.scale);
    this.note(what, wallMs, picture, card, wait);
  }

  private note(what: PictureGuardEvent['what'], wallMs: number, picture?: number, card?: number, wait?: number): void {
    const round = (ms: number) => Number(ms.toFixed(1));
    this.history.push({ wallMs, what, scale: this.scale, ...(picture === undefined ? {} : { picture: round(picture) }), ...(card === undefined ? {} : { card: round(card) }), ...(wait === undefined ? {} : { wait: round(wait) }) });
    if (this.history.length > HISTORY) this.history.shift();
  }

  /** The telemetry's line. */
  describe(): string {
    if (this.aside) return 'stands aside: the sea guard decides';
    const { calm, waits } = this;
    return `scale ${this.scale.toFixed(2)}${calm === undefined ? '' : ` · steps wait ${waits.at(-1)!.toFixed(1)} ms (calm ${calm.toFixed(1)})`}${this.breath ? ' · breath' : ''}`;
  }
}

/**
 * What a picture takes the card, ms, for the pictures the guard asks for: from the page's last command, or from the end of the picture before it where the card
 * was still at that, to the card's end with it. What the sea's step takes the card in between is in it. The card is asked again and again between everything
 * else the page does, so only a few pictures are timed.
 */
export class PictureClock {
  private readonly fences: { sync: WebGLSync; from: number }[] = [];
  private readonly channel = new MessageChannel();
  private readonly times: number[] = [];
  /** When the card was done with the last picture timed, ms; undefined where the picture before the next one isn't timed. */
  private before?: number;

  constructor(private readonly gl: FenceContext & Pick<WebGL2RenderingContext, 'flush'>, private readonly now = () => performance.now()) {
    this.channel.port1.onmessage = () => this.look();
  }

  /** A picture's commands are all given; `timed`: the guard asks for its time. */
  drawn(timed: boolean): void {
    if (!timed) {
      if (!this.fences.length) this.before = undefined;
      return;
    }
    const sync = this.gl.fenceSync(this.gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    if (!sync) return;
    this.gl.flush();
    this.fences.push({ sync, from: this.now() });
    if (this.fences.length === 1) this.channel.port2.postMessage(0);
  }

  /** The times since they were last taken. */
  take(): number[] {
    return this.times.splice(0);
  }

  look(): void {
    const { gl, fences } = this, ready: { sync: WebGLSync; from: number }[] = [];
    while (fences.length && gl.getSyncParameter(fences[0].sync, gl.SYNC_STATUS) === gl.SIGNALED) ready.push(fences.shift()!);
    if (ready.length) {
      const done = this.now();
      // Two done since the last look: the page has not looked for longer than a picture takes, and neither's time is known.
      if (this.before !== undefined && ready.length === 1) this.times.push(done - Math.max(ready[0].from, this.before));
      for (const { sync } of ready) gl.deleteSync(sync);
      this.before = done;
    }
    // A graphics context that was lost never answers.
    if (fences.length && this.now() - fences[0].from > GIVE_UP_MS) {
      for (const { sync } of fences.splice(0)) gl.deleteSync(sync);
      this.before = undefined;
    }
    if (fences.length) this.channel.port2.postMessage(0);
  }
}
