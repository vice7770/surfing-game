import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { LockedFrameCap } from './frameLimit';
import { PictureClock, PictureGuard, lateAfter } from './pictureGuard';
import { PictureHold } from './pictureHold';
import { SeaGuard, guardedFrameInterval, guardedPixelRatio } from './seaGuard';
import { stepsPerPicture } from './snapshotPace';
import { StepClock } from './stepClock';

/**
 * The page's own loop round the picture guard: the frame limit, the step clock and the sea guard as they are, `stepsFor` and `guardFrame` as in `src/main.ts`,
 * on screens and cards that are made up. After the model the other computer wrote for its review of the guard (docs/research/m1-30fps-2026-12-25, 31 December).
 */
const STEP = 1 / 60;

class Page {
  readonly cap = new LockedFrameCap();
  readonly sea = new SeaGuard();
  readonly guard = new PictureGuard();
  readonly steps = new StepClock();
  letOff = 0; taken = 0; before = 0; slow = 1; now = 0; cardFree = 0;
  private readonly clock: PictureClock;
  private asked: { done: number; ms: number }[] = [];
  private single = 0;
  /** With `holds`: the steps of the sea on their way, a picture's all in one, and those that are back. */
  private away: { done: number; steps: number }[] = [];
  private back = 0;
  readonly hold?: PictureHold;
  /** Which sea it is and what it is like; and whether the surfer walks the beach, where no picture is left out. */
  seas = 1; place = 'here'; beach = false;

  /**
   * `tells`: the sea's steps go to the card too and tell how long they waited there; without it the processor makes them. `holds`: a picture is left out while
   * no step has come back since the last one (`pictureHold.ts`), as in the Canyon; without it every one is drawn. `held`: what the picture guard is told of that.
   */
  constructor(public limit: number, readonly tells = true, holds = false, private readonly held = holds) {
    if (holds) this.hold = new PictureHold('step', {} as never);
    this.sea.setPlayer(limit <= 0, 0, limit === 30);
    const gl = { SYNC_GPU_COMMANDS_COMPLETE: 0, SYNC_STATUS: 1, SIGNALED: 2, flush: () => undefined, deleteSync: () => undefined,
      fenceSync: () => ({ at: this.cardFree }), getSyncParameter: (sync: { at: number }) => (this.now >= sync.at ? 2 : 0) };
    this.clock = new PictureClock(gl as never, () => this.now);
  }

  get width(): number { return Math.min(guardedPixelRatio(1, this.sea), this.guard.scale); }
  private get interval(): number { return guardedFrameInterval(this.limit ? 1000 / this.limit : 0, this.sea); }

  /** One call of the page at `at`, ms; `full`: what a whole picture and its step of the sea take the card then. Whether it drew. */
  call(at: number, full: number): boolean {
    const { fences } = this.clock as unknown as { fences: { sync: { at: number } }[] };
    while (fences.length && fences[0].sync.at <= at) { this.now = fences[0].sync.at; this.clock.look(); }
    this.now = at;
    if (!this.cap.due(at, this.interval)) return false;
    const elapsed = Math.min(this.before ? (at - this.before) / 1000 : 0, 0.1) * this.slow;
    this.before = at;
    for (; this.away.length && this.away[0].done <= at; this.away.shift()) this.back += this.away[0].steps;
    const seaTime = (this.hold ? this.back : this.taken) * STEP;
    const sample = this.slow === 1 ? { wallMs: at, seaTime, sea: this.seas, leftOut: this.guard.lost - this.letOff } : undefined, size = this.width, card = this.clock.take();
    const back = this.asked.filter(({ done }) => done <= at).at(-1)?.ms, wait = this.tells && this.single >= 3 ? back : undefined;
    this.asked = this.asked.filter(({ done }) => done > at);
    this.sea.frame(sample);
    this.guard.frame(sample && { wallMs: at, sea: this.seas, leftOut: this.hold?.leftOut ?? 0, held: this.held && !this.beach, interval: Math.max(this.interval, 1000 / 60), place: this.place, card, screen: this.cap.displayFrame, size, wait });
    const given = this.guard.handOver();
    if (given !== undefined) this.sea.goOnFrom(given, at);
    const n = this.stepsFor(elapsed), first = Math.max(at, this.cardFree) + 3;
    this.taken += n;
    this.single = n > 1 ? 0 : this.single + 1;
    // A picture whose size has just changed has to be drawn, for its canvas is blank.
    const hold = this.beach ? undefined : this.hold;
    if (hold?.hold(seaTime, this.taken - this.back, this.width !== size)) {
      this.cap.held();
      this.cardFree = Math.max(at, this.cardFree) + 3 * n;
      this.away.push({ done: this.cardFree, steps: n });
      return false;
    }
    this.cardFree = Math.max(at, this.cardFree) + full * (0.4 + 0.6 * this.width ** 2);
    this.away.push({ done: this.cardFree, steps: n });
    hold?.drawn(seaTime);
    // A second step is handed over when the first is back, behind the picture.
    if (n > 0) this.asked.push({ done: first, ms: first - at });
    if (n > 1) this.asked.push({ done: this.cardFree, ms: this.cardFree - first });
    this.clock.drawn(this.guard.timing);
    return true;
  }

  private stepsFor(elapsed: number): number {
    const n = this.steps.steps(elapsed, STEP, 3);
    if (!this.guard.breath) return n;
    const own = Math.min(n, stepsPerPicture(this.interval)), owed = Math.min(this.steps.owed, STEP);
    this.letOff += (n - own) * STEP + this.steps.owed - owed;
    this.steps.owed = owed;
    return own;
  }

  /** The player's settings, applied again or with another limit. */
  settings(limit = this.limit): this {
    this.limit = limit;
    this.sea.setPlayer(limit <= 0, this.now, limit === 30);
    this.guard.reset();
    return this;
  }

  /** Another sea, after its loading. */
  newSea(place: string, beach = false): this {
    this.seas += 1;
    Object.assign(this, { place, beach });
    this.sea.frame(undefined);
    this.guard.frame(undefined);
    return this;
  }

  /** `seconds` on a screen of `hz`, whose nth call is so much `off` its time, ms; the page is called again on the first refresh by which the card is nearly done with the picture before. */
  play(hz: number, seconds: number, full: (t: number) => number, look?: (t: number) => void, off = (_n: number) => 0): { pictures: number; sea: number; slow: number } {
    const refresh = 1000 / hz, from = this.now || 1000, took = this.taken, each = Array.from({ length: Math.ceil(seconds) }, () => 0);
    let pictures = 0;
    for (let n = 1; n * refresh <= seconds * 1000; n += 1) {
      const at = from + n * refresh + off(n), t = n * refresh / 1000;
      look?.(t);
      if (this.cardFree > at + 0.5 * refresh) continue;
      if (!this.call(Math.round(at * 10) / 10, full(t))) continue;
      pictures += 1;
      each[Math.ceil(t) - 1] += 1;
    }
    return { pictures: pictures / seconds, sea: (this.taken - took) / 60 / seconds, slow: each.filter((count) => count < 25.5).length };
  }
}

// The clock looks only when it is told to: no messages of its own in here.
beforeAll(() => { vi.stubGlobal('MessageChannel', class { port1 = {}; port2 = { postMessage: () => undefined }; }); });
afterAll(() => { vi.unstubAllGlobals(); });

describe('a card too slow even for the smallest picture', () => {
  it('has the sea at its pace all the same: the guard rests, and does not let it off again and again', () => {
    for (const full of [40, 50, 60]) for (const tells of [true, false]) {
      const page = new Page(60, tells);
      // The menu first, whose pictures come as the screen has them.
      page.play(60, 2, () => 5);
      page.play(60, 30, () => full);
      expect(page.width, `${full} ms`).toBe(0.5);
      const { pictures, sea } = page.play(60, 270, () => full);
      expect(sea, `${full} ms`).toBeGreaterThan(0.99);
      expect(pictures, `${full} ms`).toBeGreaterThan(1000 / (0.55 * full) - 8);
    }
  });

  it('is given the size back when the wave has gone', () => {
    for (const tells of [true, false]) {
      const page = new Page(60, tells);
      page.play(60, 2, () => 5);
      page.play(60, 60, () => 45);
      expect(page.width).toBe(0.5);
      page.play(60, 300, () => 8);
      expect(page.width).toBe(1);
    }
  });
});

describe('a card that is always a little too slow', () => {
  it('doesn\'t go on losing pictures at the player\'s 30 either: half as many are as much there', () => {
    for (const full of [38, 42, 45, 55]) {
      const page = new Page(30);
      page.play(60, 2, () => 5);
      page.play(60, 60, () => full);
      const { pictures, sea } = page.play(60, 540, () => full);
      expect(pictures, `${full} ms`).toBeGreaterThan(29.4);
      expect(sea, `${full} ms`).toBeGreaterThan(0.99);
    }
  });
});

describe('the player\'s 30 where pictures may be left out: the sea\'s guard alone', () => {
  const heavyThenLight = (page: Page, hz: number) => {
    page.play(60, 2, () => 5);
    page.play(hz, 60, () => 55);
    expect(page.width, `${hz} Hz`).toBeLessThan(0.8);
    page.play(hz, 120, () => 20);
    return page.width;
  };

  it('a steady card of any speed holds its pictures after a minute, whether they are left out or the browser itself calls late', () => {
    for (const hz of [60, 120]) for (const holds of [true, false]) for (let full = 34; full <= 56; full += 2) {
      const page = new Page(30, true, holds, true), name = `${hz} Hz, ${full} ms${holds ? '' : ', none left out'}`;
      page.play(60, 2, () => 5);
      page.play(hz, 60, () => full);
      const events = page.guard.history.length, { pictures, sea } = page.play(hz, 120, () => full);
      // (Where none is left out fewer than three in a hundred may stay late: that guard takes them for the sea's own unevenness.)
      expect(pictures, name).toBeGreaterThan(holds ? 29.5 : 28.9);
      expect(sea, name).toBeGreaterThan(0.99);
      // Found by this guard in the first ten seconds, handed over, and from then on left to the other.
      expect(page.guard.history.length, name).toBe(events);
      expect(page.guard.describe(), name).toBe('stands aside: the sea guard decides');
    }
  });

  it('a size that worked is not thrown away: at most two slow seconds of the next thirty, wherever it begins to stand aside', () => {
    /** What comes before, with a card that takes `full` ms from the last of it on. */
    const before: Record<string, (page: Page, hz: number, full: number) => unknown> = {
      'the page has loaded': () => undefined,
      'new settings': (page, hz, full) => { page.play(hz, 60, () => full); page.settings(); },
      'to a limit of 60 and back': (page, hz, full) => { page.play(hz, 60, () => full); page.settings(60).play(hz, 60, () => full); page.settings(30); },
      'from the beach into the Canyon': (page, hz, full) => { page.newSea('beach', true).play(hz, 60, () => full); page.newSea('here'); },
      'a larger window': (page, hz) => { page.play(hz, 60, () => 20); page.guard.reset(); },
      'from small waves to big ones': (page, hz) => { page.play(hz, 60, () => 20); page.newSea('big'); },
    };
    for (const [what, first] of Object.entries(before)) for (const hz of [60, 120]) for (const full of [50, 60]) {
      const page = new Page(30, true, true);
      page.play(hz, 2, () => 5);
      first(page, hz, full);
      const { slow } = page.play(hz, 30, () => full), name = `${what}, ${hz} Hz, ${full} ms`;
      expect(slow, name).toBeLessThanOrEqual(2);
      // And it is the sea's guard alone by then.
      expect(page.guard.describe(), name).toBe('stands aside: the sea guard decides');
      expect(page.sea.level.scale, name).toBeLessThan(0.65);
    }
  });

  it('a page that is moved to a screen of 75, 100 or 50 keeps its picture whole, though it takes that for the one of 120 it came from', () => {
    for (const to of [75, 100, 50]) for (const holds of [true, false]) {
      const page = new Page(30, true, holds, true);
      page.play(120, 20, () => 10);
      const { pictures } = page.play(to, 60, () => 10);
      expect(page.guard.describe()).toBe('stands aside: the sea guard decides');
      expect(page.width, `${to} Hz`).toBe(1);
      expect(pictures, `${to} Hz`).toBeGreaterThan(29.8);
    }
  });

  it('nor does it go by the old one where the new one has a pace of its own: 58, 59 and 118 after 120 and 240', () => {
    for (const from of [120, 240]) for (const to of [58, 59, 118]) for (const resized of [false, true]) {
      const page = new Page(30, true, true, true), name = `${from} to ${to} Hz${resized ? ', resized' : ''}`;
      page.play(from, 20, () => 10);
      // A window of another size at the very moment of the move: the frame limit still reads the screen it was on.
      if (resized) page.guard.reset();
      page.play(to, 60, () => 10);
      expect(page.guard.describe(), name).toBe('stands aside: the sea guard decides');
      expect(page.width, name).toBe(1);
      // And after a heavy spell it grows back.
      page.play(to, 20, () => 55);
      expect(page.width, name).toBeLessThan(0.8);
      page.play(to, 120, () => 10);
      expect(page.width, name).toBe(1);
    }
  });

  it('thirty pictures a second, one a little late and three a little early, leave the picture whole', () => {
    for (const holds of [true, false]) {
      const page = new Page(30, true, holds, true);
      // Two callbacks for each picture, which are 37.9, 31.8, 31.8 and 31.8 ms apart.
      const off = [0, -0.8, 1.5, 3.8, 3, 2.3, 1.5, 0.7], { pictures } = page.play(60, 120, () => 10, undefined, (n) => off[n % 8]);
      expect(page.guard.describe()).toBe('stands aside: the sea guard decides');
      expect(page.width).toBe(1);
      expect(pictures).toBeGreaterThan(29.9);
      expect(page.guard.lost).toBeLessThan(0.01);
    }
  });

  it('a screen of 58, 59, 59.94 or 118 has a pace of its own just under 30 a second: nothing is late there', () => {
    for (const hz of [58, 59, 59.94, 118]) for (const holds of [true, false]) {
      const page = new Page(30, true, holds, true);
      page.play(hz, 120, () => 10);
      expect(page.guard.describe()).toBe('stands aside: the sea guard decides');
      expect(page.width, `${hz} Hz`).toBe(1);
      expect(page.guard.lost, `${hz} Hz`).toBeLessThan(0.2);
    }
  });

  it('and where its calls come unevenly, off by up to 2 ms, the picture is whole again after a heavy spell there too', () => {
    for (const [hz, most] of [[59, 2], [118, 1]]) for (const holds of [true, false]) for (const seed of [1, 2, 3, 4, 5]) {
      let draw = seed * 7919;
      const off = () => most * (2 * ((draw = (draw * 48271) % 2147483647) / 2147483647) - 1), page = new Page(30, true, holds, true);
      page.play(hz, 15, () => 10, undefined, off);
      page.play(hz, 20, () => 55, undefined, off);
      expect(page.width).toBeLessThan(0.8);
      page.play(hz, 120, () => 10, undefined, off);
      expect(page.width, `${hz} Hz, ${seed}`).toBe(1);
    }
  });

  it('pictures that are all a little late are seen: a page moved from a screen of 240 to one of 165 with a card of 45 ms does not stay at 27 a second', () => {
    const page = new Page(30, true, true, true);
    page.play(240, 20, () => 10);
    page.play(165, 60, () => 45);
    const { pictures } = page.play(165, 60, () => 45);
    expect(page.guard.describe()).toBe('stands aside: the sea guard decides');
    expect(pictures).toBeGreaterThan(29);
    expect(page.width).toBeGreaterThan(0.5);
  });

  it('a card too slow for the smallest picture has the sea at its pace all the same', () => {
    for (const holds of [true, false]) {
      const page = new Page(30, true, holds, true);
      page.play(60, 2, () => 5);
      page.play(60, 60, () => 80);
      expect(page.width).toBe(0.5);
      expect(page.play(60, 300, () => 80).sea).toBeGreaterThan(0.99);
      expect(page.guard.lost).toBeGreaterThan(50);
    }
  });

  it('a heavy minute and then a light one: the picture is whole again within two minutes', () => {
    for (const hz of [60, 120]) for (const holds of [true, false]) expect(heavyThenLight(new Page(30, true, holds, true), hz), `${hz} Hz`).toBe(1);
  });

  it('(with both guards it isn\'t)', () => {
    for (const hz of [60, 120]) expect(heavyThenLight(new Page(30, true, true, false), hz), `${hz} Hz`).toBeLessThan(0.9);
  });

  it('at 60 the sea\'s guard hears of none of them', () => {
    const page = new Page(60, false, true);
    page.play(60, 4, () => 5);
    // Room enough, but for about three pictures a second that aren't done in their time, so that the next one is left out.
    page.play(60, 30, (t) => (t % 0.33 < 1 / 60 ? 1.08 : 0.75) * (1000 / 60));
    expect(page.hold!.leftOut).toBeGreaterThan(30);
    expect(page.guard.lost).toBe(0);
    expect(page.sea.level.scale).toBe(1);
  });
});

describe('a screen whose own pace is no multiple of the limit\'s', () => {
  it('sees a steady loss there too, though each gap by itself could be one that the limit makes', () => {
    for (const [hz, limit, full] of [[75, 60, 16], [75, 60, 18], [75, 60, 24], [100, 60, 18], [144, 60, 18], [165, 60, 18], [75, 30, 38]]) {
      const page = new Page(limit);
      page.play(hz, 3, () => 5);
      page.play(hz, 20, () => full);
      const { pictures, sea } = page.play(hz, 120, () => full);
      expect(pictures, `${hz} Hz, limit ${limit}, ${full} ms`).toBeGreaterThan(0.98 * limit);
      expect(sea, `${hz} Hz, limit ${limit}, ${full} ms`).toBeGreaterThan(0.99);
    }
  });
});

describe('any screen', () => {
  it('the gaps its own pictures leave under a limit are not late ones', () => {
    for (const hz of [50, 59.94, 60, 75, 90, 100, 120, 144, 165, 240]) for (const limit of [30, 60, 0]) for (const tells of [true, false]) {
      const page = new Page(limit, tells), { sea } = page.play(hz, 60, () => 5);
      expect(page.guard.history.filter(({ what }) => what !== 'sea'), `${hz} Hz, limit ${limit}`).toEqual([]);
      expect(sea, `${hz} Hz, limit ${limit}`).toBeGreaterThan(0.995);
    }
  });

  it('one heavy wave, then light water: the picture is whole again three minutes later', () => {
    for (const hz of [60, 75, 100, 120, 144]) for (const limit of [60, 0]) for (const tells of [true, false]) {
      const page = new Page(limit, tells);
      let least = 1;
      page.play(hz, 13, (t) => (t > 5 ? 30 : 8), () => { least = Math.min(least, page.width); });
      expect(least, `${hz} Hz, limit ${limit}`).toBeLessThan(0.8);
      page.play(hz, 180, () => 8);
      expect(page.width, `${hz} Hz, limit ${limit}`).toBe(1);
    }
  });

  it('half of one of its pictures more than the longest gap is late', () => {
    expect(lateAfter(1000 / 60, 0)).toBeCloseTo(20.8, 1);
    expect(lateAfter(1000 / 60, 1000 / 120)).toBeCloseTo(20.8, 1);
    expect(lateAfter(1000 / 60, 1000 / 60)).toBeCloseTo(25, 1);
    expect(lateAfter(1000 / 60, 1000 / 59.94)).toBeCloseTo(25, 1);
    expect(lateAfter(1000 / 60, 1000 / 75)).toBeCloseTo(33.3, 1);
    expect(lateAfter(1000 / 60, 1000 / 144)).toBeCloseTo(24.3, 1);
    expect(lateAfter(1000 / 30, 1000 / 60)).toBeCloseTo(41.7, 1);
  });
});

describe('a browser that calls the page 30 times a second', () => {
  it('keeps the sea at its pace and the picture whole, for ten minutes', () => {
    for (const full of [5, 16, 24]) {
      const page = new Page(60), { sea } = page.play(30, 600, () => full);
      expect(sea, `${full} ms`).toBeGreaterThan(0.995);
      expect(page.width, `${full} ms`).toBe(1);
    }
  });

  it('that begins to in the middle of a ride costs the sea no more than a few breaths', () => {
    const page = new Page(60);
    page.play(60, 20, () => 8);
    const { sea } = page.play(30, 300, () => 8);
    expect(sea).toBeGreaterThan(0.98);
    expect(page.width).toBe(1);
  });
});

describe('a guard that is not fed', () => {
  /** On to the middle of a breath. */
  const breathing = () => {
    const page = new Page(60);
    page.play(60, 6, () => 5);
    for (let t = page.now; !page.guard.breath; t += 100 / 3) page.call(t, 30);
    return page;
  };

  it('slow motion that begins inside a breath gets all of its steps', () => {
    const page = breathing(), was = page.taken, from = page.now;
    page.slow = 0.5;
    for (let t = from + 100; t <= from + 30000; t += 100) page.call(t, 5);
    expect(page.guard.breath).toBe(false);
    expect(page.guard.timing).toBe(false);
    expect(page.taken - was).toBeGreaterThan(890);
  });

  it('a pause inside a breath is no picture of a minute', () => {
    const page = breathing(), events = page.guard.history.length;
    page.guard.frame(undefined);
    page.now += 60000;
    page.before = page.now;
    page.cardFree = 0;
    page.play(60, 20, () => 5);
    expect(page.guard.history.slice(events)).toEqual([]);
    expect(page.width).toBe(1);
  });
});

describe('settings and seas', () => {
  it('at the player\'s 30 pictures are timed again, for no step tells of the card there', () => {
    const page = new Page(60);
    page.play(60, 10, () => 5);
    const at30 = Object.assign(page, { limit: 30 });
    at30.sea.setPlayer(false, 0, true);
    at30.guard.reset();
    let timed = 0;
    at30.play(60, 10, () => 5, () => { timed += Number(at30.guard.timing); });
    expect(timed).toBeGreaterThan(30);
  });

  it('a rest does not outlive the settings it began under, nor the sea', () => {
    for (const change of [(guard: PictureGuard) => { guard.reset(); }, undefined]) {
      const guard = new PictureGuard();
      let wall = 1000, sea = 1;
      const feed = (seconds: number, gap: number, card: number) => {
        const end = wall + seconds * 1000;
        while (wall < end) { wall += gap; guard.frame({ wallMs: wall, leftOut: 0, interval: 1000 / 60, sea, place: 'here', card: guard.timing ? [card] : [] }); }
      };
      feed(3, 1000 / 60, 6);
      // Late, though the card is done early: it rests, at last for a minute.
      feed(140, 2000 / 60, 6);
      expect(guard.history.at(-1)!.what).toBe('idle');
      if (change) change(guard); else sea += 1;
      const from = wall;
      // And now the card is too slow.
      feed(6, 2000 / 60, 26);
      const down = guard.history.find(({ what, wallMs }) => what === 'down' && wallMs > from);
      expect(down && down.wallMs - from).toBeLessThan(2500);
    }
  });
});

describe('what holds the pictures, if not the card', () => {
  /** A guard told of pictures that come so far apart, ms, with what the card and the page itself took for them. */
  const fed = () => {
    const guard = new PictureGuard();
    let wall = 1000;
    const feed = (seconds: number, gap: number, card: number, work = 5) => {
      const end = wall + seconds * 1000;
      while (wall < end) { wall += gap; guard.frame({ wallMs: wall, leftOut: 0, interval: 1000 / 60, sea: 1, place: 'here', card: guard.timing ? [card] : [], work }); }
      return wall;
    };
    feed(3, 1000 / 60, 6);
    return { guard, feed };
  };

  it('a rest ends once the pictures have come evenly for a while: the next wave is seen', () => {
    const { guard, feed } = fed();
    feed(140, 2000 / 60, 6);
    expect(guard.history.at(-1)!.what).toBe('idle');
    const from = feed(3, 1000 / 60, 6);
    feed(6, 2000 / 60, 26);
    const down = guard.history.find(({ what, wallMs }) => what === 'down' && wallMs > from);
    expect(down && down.wallMs - from).toBeLessThan(2500);
  });

  it('a page that needs all of the time itself keeps its picture: its end of the card\'s work is only seen between its own', () => {
    const { guard, feed } = fed();
    feed(30, 2000 / 60, 33, 25);
    expect(guard.scale).toBe(1);
    expect(guard.history.some(({ what }) => what === 'idle')).toBe(true);
  });

  it('but not where the card is far behind such a page', () => {
    const { guard, feed } = fed();
    feed(4, 4000 / 60, 62, 20);
    expect(guard.scale).toBeLessThan(0.7);
  });

  it('pictures seen done together have no times of their own', () => {
    const ends: number[] = [], sync = (at: number) => ({ at });
    let now = 0;
    const clock = new PictureClock({ SYNC_GPU_COMMANDS_COMPLETE: 0, SYNC_STATUS: 1, SIGNALED: 2, flush: () => undefined, deleteSync: () => undefined,
      fenceSync: () => sync(ends.shift()!), getSyncParameter: (one: { at: number }) => (now >= one.at ? 2 : 0) } as never, () => now);
    ends.push(5, 25, 40, 56);
    for (const [at, look] of [[0, 6], [16, undefined], [33, 46], [50, 57]] as const) {
      now = at;
      clock.drawn(true);
      if (look !== undefined) { now = look; clock.look(); }
    }
    // The first has none before it; the second and the third were both done by 46; the fourth took 7 ms from its own commands on.
    expect(clock.take()).toEqual([7]);
  });
});

describe('another screen', () => {
  it('is known after a minute: its longer gaps are no late pictures', () => {
    const page = new Page(60);
    page.play(144, 10, () => 5);
    page.play(75, 70, () => 5);
    const events = page.guard.history.length;
    page.play(75, 240, () => 5);
    expect(page.guard.history.slice(events).filter(({ what }) => what !== 'up')).toEqual([]);
    expect(page.width).toBe(1);
  });

  it('a browser that goes on calling only 30 times a second is taken as one: no breath more after a minute', () => {
    const page = new Page(60);
    page.play(60, 10, () => 8);
    page.play(30, 70, () => 8);
    const events = page.guard.history.length;
    page.play(30, 300, () => 8);
    expect(page.guard.history.slice(events)).toEqual([]);
  });
});

describe('the two guards together', () => {
  it('what a picture took is reckoned from the size it was drawn at, whichever guard asked for it', () => {
    const guard = new PictureGuard();
    let wall = 1000;
    const feed = (seconds: number, gap: number, card: number) => {
      const end = wall + seconds * 1000;
      while (wall < end) { wall += gap; guard.frame({ wallMs: wall, leftOut: 0, interval: 1000 / 60, sea: 1, place: 'here', card: guard.timing ? [card] : [], size: Math.min(0.7225, guard.scale) }); }
    };
    feed(3, 1000 / 60, 14);
    feed(1, 2000 / 60, 18);
    // 18 ms at 0.7225 of the width are 25 at full size: about 0.55 of it fits. From its own size alone, 1, it would have asked for 0.92, which is no change.
    expect(guard.history.find(({ what }) => what === 'down')!.scale).toBeLessThan(0.69);
  });
});
