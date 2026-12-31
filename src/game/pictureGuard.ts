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
 *   then no size helps, and the size stays.
 * - **Before that, where it can be seen coming.** A wave grows for seconds, and the card is full before the first picture is late. So a picture is timed
 *   once a second; where that one leaves nothing of the interval the next few are timed too, and if their middle doesn't either, the size gives way by a
 *   little. Warnings alone don't make the picture small, though: only lost pictures do.
 * - **It stays there.** Waves come one after another: a size given back after each of them is a drop at each next one. The card's time for a picture is
 *   looked at once a second, and the picture grows again, slowly, only as far as the dearest wave of the last minute would have let it.
 *
 * Pure but for the clock, as `seaGuard.ts`: times in, a render scale and `breath` out. Drawing only, never online. Of the two guards' scales the smaller counts.
 */
export const PICTURE_GUARD = {
  /** A picture is late from so many of its intervals on: jitter under it doesn't count. */
  lateFrom: 1.25,
  /** The most one gap counts for, pictures: a single stall (a program compiled, a tab come back) is no load. */
  gapMost: 2,
  /** Trouble: at least so many pictures lost over this long, ms, in at least so many gaps. */
  soon: { ms: 500, lost: 4, gaps: 3 },
  /** Or, for a card only a little too slow: so many over this long. */
  steady: { ms: 2500, lost: 8, gaps: 6 },
  /** A breath is so many pictures long; the first ones still carry what was queued and aren't read. */
  breath: { pictures: 10, unread: 3 },
  /** The breath was enough where its pictures took no more than so many intervals, in the mean. */
  freed: 1.1,
  /** Trouble so soon after a breath that was enough, ms, is no jam: the size changes whatever the next breath says. */
  breathAgainMs: 5000,
  /** The card may take this share of the interval for a picture and its step of the sea; what is left is for a wave that still grows. */
  aim: 0.9,
  /**
   * A picture that took at least this share of the time from one picture to the next fills the card. One says little (two that follow one another differ by a
   * third and more): so many more are timed at once, and their middle counts. A warning alone takes the width down to no less than this share of what it is,
   * and never under `warned` (README).
   */
  brim: 1,
  closer: 5,
  gently: 0.85,
  warned: 0.7,
  /** The share of a full-size picture's time, its step of the sea with it, that goes with its area (measured, README). */
  areaShare: 0.6,
  /** Late pictures the card needed less than this share of the interval for: something else is late, and no size helps. */
  idle: 0.95,
  /** Then the guard rests, ms: shortly at first, for the first seconds of a sea are late like that and a wave may follow; twice as long each time it is `again` so soon after, to the most. */
  rest: { first: 1000, again: 5000, most: 60000 },
  /** A change down is at least this factor on the scale. */
  least: 0.95,
  /** The smallest scale, share of the player's own; `seaGuard.ts` has the same. */
  floor: 0.5,
  /** After a change nothing is read for so long, ms: the canvas is new, and the queue runs dry. */
  settleMs: 150,
  /** Growing again: so long after the last trouble or the last sea's beginning, then every so often, s of play, by at most this factor, and not for less than this one. */
  grow: { after: 45, every: 10, most: 1.08, least: 1.02 },
  /** Trouble within so long of growing, s of play, doubles the wait, to the most. */
  failed: { within: 30, most: 360 },
  /** The dearest picture of so long, s of play, says how far it may grow. */
  lookBack: 60,
  /** A gap over this, ms, is a pause or a hidden tab: the counting starts again. */
  gapMs: 250,
  /** The size stays for so long after a sea begins, s, whatever the pictures do: its first ones are still being made ready. A breath may come. */
  newSeaS: 1,
  /** The card is asked for the time of a picture so often, s, with the one before it. */
  askEvery: 1,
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
}

export type PictureGuardEvent = { wallMs: number; what: 'breath' | 'freed' | 'down' | 'up' | 'idle' | 'sea' | 'reset'; scale: number; picture?: number; card?: number };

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

/** No picture takes the card so long, ms: it is asked no more. */
const GIVE_UP_MS = 1000;

const middle = (values: readonly number[]): number => [...values].sort((a, b) => a - b)[values.length >> 1];

export class PictureGuard {
  /** The render scale on the player's own. */
  scale = 1;
  readonly history: PictureGuardEvent[] = [];
  /** Pictures left in the breath under way; when the ones it reads began, ms; and what they took the card. */
  private breathLeft = 0;
  private breathFrom?: number;
  private breathCard: number[] = [];
  private breathEnded = -Infinity;
  /** The last rest, ms, and when it ended or will. */
  private rest = 0;
  private restedAt = -Infinity;
  /** The last callback's time, whose picture may still turn out to be left out; and the last picture's that was drawn. */
  private asked?: number;
  private drawn?: number;
  private leftOut = 0;
  private late: { wall: number; lost: number }[] = [];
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
  /** The times of the last minute's pictures as they would be at full size, ms. */
  private full: { at: number; ms: number }[] = [];
  private askAt = 0;
  private askLeft = 0;
  /** What the pictures timed since the last look took, ms, and how many make the next one; and the time from picture to picture, ms, in the mean of the last twenty or so. */
  private last: number[] = [];
  private look = 1;
  private pace = 0;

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
    this.known.clear();
    this.full = [];
    this.wait = PICTURE_GUARD.grow.after;
    this.growAt = this.played;
    this.grewAt = -Infinity;
    this.restart(wallMs + PICTURE_GUARD.settleMs);
    this.set(1, 'reset', wallMs);
    return was !== 1;
  }

  /** A callback that is to draw a picture, before it is drawn; undefined where the sea does not run at its own pace. Returns whether the scale changed. */
  frame(sample: PictureGuardSample | undefined): boolean {
    if (!sample) {
      this.asked = undefined;
      this.drawn = undefined;
      return false;
    }
    const { wallMs, leftOut, sea, place, interval, card = [] } = sample;
    if (!Number.isFinite(wallMs) || !(interval > 0)) return false;
    const was = this.scale, since = this.asked === undefined ? 0 : wallMs - this.asked;
    if (sea !== this.sea) this.newSea(wallMs, sea, place);
    else if (since > PICTURE_GUARD.gapMs || since < 0) this.restart(wallMs + PICTURE_GUARD.settleMs);
    else this.played += since / 1000;
    // The picture of the callback before this one was drawn unless it has been counted as left out since.
    const picture = this.asked !== undefined && leftOut === this.leftOut ? this.asked : undefined;
    this.leftOut = leftOut;
    this.asked = wallMs;
    if (wallMs < this.ignoreUntil) return this.scale !== was;
    this.hear(card);
    if (picture !== undefined) this.read(picture, interval);
    if (!this.breath) this.foresee(wallMs, interval);
    if (!this.breath) this.grow(wallMs, interval);
    return this.scale !== was;
  }

  private newSea(wallMs: number, sea: number, place: string): void {
    this.sea = sea;
    this.restart(wallMs + PICTURE_GUARD.settleMs);
    this.sizesFrom = wallMs + PICTURE_GUARD.newSeaS * 1000;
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
    this.asked = undefined;
    this.drawn = undefined;
    this.late = [];
    this.breathLeft = 0;
    this.breathFrom = undefined;
    this.askLeft = 0;
    this.last = [];
    this.look = 1;
  }

  /** What the card took for the pictures timed. */
  private hear(card: readonly number[]): void {
    for (const ms of card) {
      if (this.breath) this.breathCard.push(ms);
      else this.last.push(ms);
      this.full.push({ at: this.played, ms: fullTime(ms, this.scale) });
    }
    while (this.full.length && this.full[0].at < this.played - PICTURE_GUARD.lookBack) this.full.shift();
    if (this.askLeft > 0) this.askLeft -= 1;
    if (this.askLeft > 0 || this.played < this.askAt) return;
    // Two in a row: a picture begins on the card when the one before it is done.
    this.askAt = this.played + PICTURE_GUARD.askEvery;
    this.askLeft = 2;
  }

  /** A picture that was drawn. */
  private read(wallMs: number, interval: number): void {
    const { soon, steady, lateFrom, gapMost, breath } = PICTURE_GUARD;
    const gap = this.drawn === undefined ? 0 : wallMs - this.drawn;
    this.drawn = wallMs;
    if (gap > 0) this.pace += (gap - this.pace) / 20;
    if (this.breath) {
      this.breathe(wallMs, interval);
      return;
    }
    if (gap > lateFrom * interval) this.late.push({ wall: wallMs, lost: Math.min(gapMost, gap / interval - 1) });
    while (this.late.length && this.late[0].wall < wallMs - steady.ms) this.late.shift();
    if (!this.over(wallMs, soon) && !this.over(wallMs, steady)) return;
    this.breathLeft = breath.pictures;
    this.breathCard = [];
    this.late = [];
    this.note('breath', wallMs);
  }

  private over(wallMs: number, { ms, lost, gaps }: { ms: number; lost: number; gaps: number }): boolean {
    const late = this.late.filter(({ wall }) => wall >= wallMs - ms);
    return late.length >= gaps && late.reduce((sum, one) => sum + one.lost, 0) >= lost;
  }

  private breathe(wallMs: number, interval: number): void {
    const { breath, freed, breathAgainMs, idle, rest } = PICTURE_GUARD;
    this.breathLeft -= 1;
    if (this.breathLeft === breath.pictures - breath.unread) {
      this.breathFrom = wallMs;
      this.breathCard = [];
    }
    if (this.breathLeft > 0 || this.breathFrom === undefined) return;
    const picture = (wallMs - this.breathFrom) / (breath.pictures - breath.unread);
    const card = this.breathCard.length > 1 ? middle(this.breathCard) : undefined;
    const again = wallMs - this.breathEnded < breathAgainMs;
    this.breathFrom = undefined;
    this.breathEnded = wallMs;
    if ((picture <= freed * interval && !again) || wallMs < this.sizesFrom) this.note('freed', wallMs, picture, card);
    else if (card !== undefined && card < idle * interval) {
      this.rest = wallMs - this.restedAt < rest.again ? Math.min(2 * this.rest, rest.most) : rest.first;
      this.restedAt = wallMs + this.rest;
      this.restart(this.restedAt);
      this.note('idle', wallMs, picture, card);
    } else this.smaller(wallMs, interval, Math.max(card ?? picture, interval), PICTURE_GUARD.floor, picture, card);
  }

  /** The card has nothing left, and no picture is late yet. */
  private foresee(wallMs: number, interval: number): void {
    const { brim, closer, gently, warned } = PICTURE_GUARD;
    if (this.last.length < this.look) return;
    const ms = middle(this.last), sure = this.look > 1;
    this.last = [];
    this.look = 1;
    // A screen of 50, or a browser that saves power: more time for each picture, and more of the sea in it.
    if (ms < brim * Math.max(interval, this.pace) || wallMs < this.sizesFrom || this.scale <= warned) return;
    if (sure) this.smaller(wallMs, interval, ms, Math.max(warned, gently * this.scale), undefined, ms);
    else {
      // The first of them has no picture before it that is timed.
      this.look = closer;
      this.askLeft = closer + 1;
    }
  }

  /** The size that lets a picture and its step of the sea, `ms` now, fit the interval; none under `floor`. */
  private smaller(wallMs: number, interval: number, ms: number, floor: number, picture?: number, card?: number): void {
    const { least, failed, grow } = PICTURE_GUARD;
    if (this.played - this.grewAt <= failed.within) this.wait = Math.min(2 * this.wait, failed.most);
    else if (this.played - this.growAt > this.wait) this.wait = grow.after;
    this.grewAt = -Infinity;
    this.growAt = this.played + this.wait;
    this.restart(wallMs + PICTURE_GUARD.settleMs);
    if (this.scale <= floor) return;
    this.set(Math.max(floor, Math.min(least * this.scale, scaleFor(fullTime(ms, this.scale), interval))), 'down', wallMs, picture, card);
  }

  /** The dearest pictures of the last minute at full size, ms: the middle of `closer` that were timed one after the other, for single ones say little. */
  private get dearest(): number | undefined {
    const { closer } = PICTURE_GUARD, { full } = this;
    let most: number | undefined;
    for (let i = closer; i <= full.length; i += 1) most = Math.max(most ?? 0, middle(full.slice(i - closer, i).map(({ ms }) => ms)));
    return most;
  }

  private grow(wallMs: number, interval: number): void {
    if (this.scale >= 1 || this.played < this.growAt || this.late.length) return;
    const { most, least, every } = PICTURE_GUARD.grow, { dearest } = this;
    if (dearest === undefined) return;
    this.growAt = this.played + every;
    const to = Math.min(1, this.scale * most, scaleFor(dearest, interval));
    if (to < Math.min(1, this.scale * least)) return;
    this.grewAt = this.played;
    this.restart(wallMs + PICTURE_GUARD.settleMs);
    this.set(to, 'up', wallMs);
  }

  private set(scale: number, what: PictureGuardEvent['what'], wallMs: number, picture?: number, card?: number): void {
    this.scale = scale > 0.995 ? 1 : scale;
    if (what !== 'reset' && this.place) this.known.set(this.place, this.scale);
    this.note(what, wallMs, picture, card);
  }

  private note(what: PictureGuardEvent['what'], wallMs: number, picture?: number, card?: number): void {
    const round = (ms: number) => Number(ms.toFixed(1));
    this.history.push({ wallMs, what, scale: this.scale, ...(picture === undefined ? {} : { picture: round(picture) }), ...(card === undefined ? {} : { card: round(card) }) });
    if (this.history.length > HISTORY) this.history.shift();
  }

  /** The telemetry's line. */
  describe(): string {
    const { dearest } = this;
    return `scale ${this.scale.toFixed(2)}${dearest === undefined ? '' : ` · ${dearest.toFixed(1)} ms at most`}${this.breath ? ' · breath' : ''}`;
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
    const { gl, fences } = this;
    while (fences.length && gl.getSyncParameter(fences[0].sync, gl.SYNC_STATUS) === gl.SIGNALED) {
      const { sync, from } = fences.shift()!, done = this.now();
      gl.deleteSync(sync);
      if (this.before !== undefined) this.times.push(done - Math.max(from, this.before));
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
