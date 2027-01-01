import { readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import { LockedFrameCap } from './frameLimit';
import recorded from './frameLimit.fixture.json';
import { StepClock } from './stepClock';
import { PICTURE_GUARD, PictureClock, PictureGuard, fullTime, pictureGuardSwitch, scaleFor, type PictureGuardEvent, type PictureGuardSample } from './pictureGuard';

const SIXTY = 1000 / 60;
/** What a picture costs the card at the owner's size on High, ms: the part that doesn't depend on its size, the part that goes with its area, and a step of the sea. */
interface Card { fixed: number; area: number; step: number }
const HIGH: Card = { fixed: 3.5, area: 8, step: 3 };

/**
 * A stand-in for the page, its card and its screen. A callback comes with a frame of the screen, and not before the card has worked off all pictures but
 * `queue`; a picture takes the card its own time and that of the sea's steps since the last one, as `main.ts` counts them.
 */
class Rig {
  wall = 1000;
  readonly pictures: { at: number; gap: number; steps: number; scale: number }[] = [];
  private done: number[] = [];
  private readonly steps = new StepClock();
  private readonly cap = new LockedFrameCap();
  private last?: number;
  sea = 1;
  place = 'canyon big';
  /** Time that the card does something else, ms, once. */
  stall = 0;
  /** The pictures the guard wants timed: when the card is done with each, and what it took. */
  private timed: { done: number; ms: number }[] = [];
  /** The sea's steps: when each has come back, and how long it was with the card: behind the pictures that weren't done, and its own time. Without `told`: the processor steps the sea. */
  private asked: { done: number; ms: number }[] = [];
  told = true;
  /** Pictures since one took more than one step. */
  private single = 0;

  constructor(readonly guard: PictureGuard | undefined, readonly card: Card, readonly screen = SIXTY, readonly queue = 2, readonly interval = SIXTY) {}

  /** `foam`: what a wave adds to a picture of full size, ms, at a time, s; two thirds of it go with the area. `pace`: the least time between callbacks, ms, whatever the card does. */
  run(seconds: number, foam: (t: number) => number = () => 0, pace = 0): this {
    const end = this.wall + seconds * 1000;
    while (this.wall < end) {
      let next = this.wall + this.screen;
      const free = this.done.length >= this.queue ? this.done.at(-this.queue)! : 0;
      while (next < free || (this.last !== undefined && next - this.last < pace - this.screen / 2) || !this.cap.due(next, this.interval)) next += this.screen;
      this.wall = next;
      const card = this.timed.filter(({ done }) => done <= next).map(({ ms }) => ms);
      this.timed = this.timed.filter(({ done }) => done > next);
      const back = this.asked.filter(({ done }) => done <= next);
      this.asked = this.asked.filter(({ done }) => done > next);
      this.guard?.frame({ wallMs: next, leftOut: 0, interval: this.interval, sea: this.sea, place: this.place, card, wait: this.told && this.single >= 3 ? back.at(-1)?.ms : undefined, screen: this.cap.displayFrame });
      let steps = this.steps.steps(this.last === undefined ? 0 : Math.min(100, next - this.last) / 1000, 1 / 60, 3);
      if (this.guard?.breath) {
        steps = Math.min(steps, Math.round(this.interval / SIXTY));
        this.steps.owed = Math.min(this.steps.owed, 1 / 60);
      }
      const { fixed, area, step } = this.card, scale = this.guard?.scale ?? 1, wave = foam(next / 1000);
      const cost = fixed + wave / 3 + (area + (2 * wave) / 3) * scale ** 2 + steps * step + this.stall;
      this.stall = 0;
      const wait = Math.max(0, (this.done.at(-1) ?? 0) - next) + step;
      if (steps) this.asked.push({ done: next + wait, ms: wait });
      this.done.push(Math.max(next, this.done.at(-1) ?? 0) + cost);
      // A second one is handed over when the first is back, behind the picture.
      if (steps > 1) this.asked.push({ done: this.done.at(-1)!, ms: this.done.at(-1)! - next - wait });
      this.single = steps > 1 ? 0 : this.single + 1;
      if (this.guard?.timing) this.timed.push({ done: this.done.at(-1)!, ms: cost });
      if (this.done.length > 4) this.done.shift();
      this.pictures.push({ at: next / 1000, gap: this.last === undefined ? 0 : next - this.last, steps, scale });
      this.last = next;
    }
    return this;
  }

  /** Pictures lost between two times, s. */
  lost(from = 0, to = Infinity): number {
    return this.pictures.filter(({ at }) => at > from && at <= to).reduce((sum, { gap }) => sum + Math.max(0, Math.round(gap / this.interval) - 1), 0);
  }

  events(...what: PictureGuardEvent['what'][]): PictureGuardEvent[] {
    return this.guard!.history.filter((one) => what.includes(one.what));
  }
}

/** Waves every 14 s: the foam comes up in a second, stays for three, and goes. */
const waves = (most: number) => (t: number) => {
  const s = t % 14;
  return most * Math.max(0, Math.min(1, s - 5, 9 - s));
};

describe('the switch', () => {
  it('is on only for ?pictureGuard=on', () => {
    expect(pictureGuardSwitch('?pictureGuard=on')).toBe(true);
    for (const search of ['', '?pictureGuard', '?pictureGuard=1', '?pictureGuard=off', '?pictureguard=on']) expect(pictureGuardSwitch(search), search).toBe(false);
  });

  it('is drawing only: it reads nothing but the address, and nothing of the sea or the surfer reads it', () => {
    const source = readFileSync('src/game/pictureGuard.ts', 'utf8');
    expect([...source.matchAll(/^import .* from '(.*)';$/gm)].map((match) => match[1])).toEqual(['../devTools', './pictureHold']);
    for (const file of ['src/wave/SurfZoneSimulation.ts', 'src/wave/SurfZoneRunner.ts', 'src/game/PhysicalMode.ts', 'src/game/SurfZoneWorkerCore.ts', 'src/game/surfZoneWorker.ts', 'src/physics/RideSession.ts'])
      expect(readFileSync(file, 'utf8'), file).not.toMatch(/pictureGuard/i);
  });
});

describe('no trouble', () => {
  it('does nothing while the pictures come, on a screen of 60, 120, 144 or 50 a second, or at the player\'s 30', () => {
    for (const [screen, interval] of [[SIXTY, SIXTY], [SIXTY / 2, SIXTY], [1000 / 144, SIXTY], [20, SIXTY], [SIXTY, 2 * SIXTY], [SIXTY / 2, 2 * SIXTY]]) {
      const rig = new Rig(new PictureGuard(), HIGH, screen, 2, interval).run(180);
      expect(rig.events('breath', 'down', 'up'), `${screen} ${interval}`).toEqual([]);
      expect(rig.guard!.scale).toBe(1);
    }
  });

  it('lets a single stall pass, and two', () => {
    for (const told of [true, false]) {
      const rig = new Rig(new PictureGuard(), HIGH);
      rig.told = told;
      rig.run(10);
      rig.stall = 150;
      rig.run(0.3);
      rig.stall = 40;
      rig.run(20);
      expect(rig.lost()).toBeGreaterThan(5);
      expect(rig.events('down'), `${told}`).toEqual([]);
    }
  });
});

describe('a wave whose foam is too much', () => {
  it('without the guard costs pictures at every wave', () => {
    const rig = new Rig(undefined, HIGH).run(140, waves(8));
    expect(rig.lost()).toBeGreaterThan(300);
  });

  // (Where the browser calls the page only once the card is done, no step of the sea ever waits, and it takes the first late pictures to see a wave.)
  for (const [name, screen, queue, more] of [['60', SIXTY, 2, 3], ['120', SIXTY / 2, 2, 3], ['60, one picture at a time', SIXTY, 1, 30]] as const) {
    it(`gives way within half a second of the first late pictures and stays there (a screen of ${name})`, () => {
      const rig = new Rig(new PictureGuard(), HIGH, screen, queue).run(140, waves(8));
      const [first] = rig.events('down'), late = rig.pictures.find(({ at, gap }) => at > 3 && gap > 1.4 * SIXTY)?.at ?? Infinity;
      expect(first.wallMs / 1000 - late).toBeLessThan(0.6);
      expect(rig.events('down').length).toBeLessThanOrEqual(8);
      // From the second wave on none of it is seen any more.
      expect(rig.lost(first.wallMs / 1000 + 6), 'lost later').toBeLessThanOrEqual(more);
      expect(rig.guard!.scale).toBeGreaterThan(0.6);
      expect(rig.guard!.scale).toBeLessThan(0.9);
    });
  }

  it('sees a wave come that grows for some seconds, and loses no picture at all to it', () => {
    const slow = (t: number) => 8 * Math.max(0, Math.min(1, (t - 5) / 8));
    const rig = new Rig(new PictureGuard(), HIGH).run(40, slow);
    expect(new Rig(undefined, HIGH).run(40, slow).lost()).toBeGreaterThan(100);
    expect(rig.lost()).toBeLessThanOrEqual(1);
    expect(rig.events('down').length).toBeGreaterThan(0);
    expect(rig.guard!.scale).toBeGreaterThan(0.6);
  });

  it('is not woken by a card that is well filled and in time', () => {
    const rig = new Rig(new PictureGuard(), { ...HIGH, fixed: HIGH.fixed + 0.93 * SIXTY - (HIGH.fixed + HIGH.area + HIGH.step) }).run(60);
    expect(rig.events('down', 'breath')).toEqual([]);
  });

  it('one picture in five that fills the card alone is no wave, whether the sea\'s steps tell or the pictures are timed', () => {
    for (const told of [true, false]) {
      // 10 ms a picture, and 18 for every fifth: the pictures stay in time, and a look once a second meets such a one again and again.
      let n = 0;
      const rig = new Rig(new PictureGuard(), { fixed: 2, area: 5, step: 3 });
      rig.told = told;
      rig.run(60, () => ((n += 1) % 5 === 0 ? 8 : 0));
      expect(rig.lost()).toBe(0);
      expect(rig.events('down')).toEqual([]);
      expect(rig.guard!.scale).toBe(1);
    }
  });

  it('where the processor steps the sea it still gives way within half a second, and comes back', () => {
    const rig = new Rig(new PictureGuard(), HIGH);
    rig.told = false;
    rig.run(140, waves(8));
    const [first] = rig.events('down'), late = rig.pictures.find(({ at, gap }) => at > 3 && gap > 1.4 * SIXTY)!;
    expect(first.wallMs / 1000 - late.at).toBeLessThan(0.6);
    expect(rig.lost(first.wallMs / 1000 + 6), 'lost later').toBeLessThanOrEqual(3);
    rig.run(200);
    expect(rig.guard!.scale).toBe(1);
  });

  it('takes the times as the clock gives them: none for the first picture of a run', () => {
    const guard = new PictureGuard(), timed: boolean[] = [];
    for (let wall = 1000; wall < 11000; wall += 1000 / 30) {
      const card = timed.at(-1) && timed.at(-2) ? [39] : [];
      guard.frame({ wallMs: wall, leftOut: 0, interval: 1000 / 30, sea: 1, place: 'here', card });
      timed.push(guard.timing);
    }
    // Every picture in time so far, and more in each than the card can do in it.
    expect(guard.history.map(({ what }) => what)).toContain('down');
    expect(guard.history.map(({ what }) => what)).not.toContain('breath');
  });

  it('grows again though one step in thirty still waits long', () => {
    const guard = new PictureGuard();
    let wall = 1000, step = 0;
    const feed = (seconds: number, every: number) => {
      const end = wall + seconds * 1000;
      while (wall < end) { wall += SIXTY; step += 1; guard.frame({ wallMs: wall, leftOut: 0, interval: SIXTY, sea: 1, place: 'here', wait: step % every ? 3 : 8 }); }
    };
    feed(3, 1000);
    feed(4, 10);
    expect(guard.scale).toBeLessThan(0.8);
    feed(200, 30);
    expect(guard.scale).toBe(1);
  });

  it('does not take the spread of a slower card\'s calm steps for a wave', () => {
    // What the steps waited in a ride on an M1 at Low, ms, in twentieths of them: every picture came in time.
    const spread = [5, 5.7, 6, 6.3, 6.6, 6.8, 7.1, 7.3, 7.5, 7.7, 7.9, 8.2, 8.4, 8.6, 8.9, 9.1, 9.5, 9.9, 10.5, 11.9];
    const guard = new PictureGuard();
    let draw = 1;
    for (let wall = 1000; wall < 121000; wall += SIXTY) {
      draw = (draw * 48271) % 2147483647;
      guard.frame({ wallMs: wall, leftOut: 0, interval: SIXTY, sea: 1, place: 'here', wait: spread[Math.floor((draw / 2147483647) * spread.length)] });
    }
    expect(guard.scale).toBe(1);
  });

  it('on a warning gives way by a little, and by warnings alone keeps seven tenths of the width; lost pictures take it further', () => {
    const rig = new Rig(new PictureGuard(), HIGH).run(40, (t) => 12 * Math.max(0, Math.min(1, (t - 5) / 10))), downs = rig.events('down');
    const warnings = downs.filter(({ picture }) => picture === undefined), lost = downs.filter(({ picture }) => picture !== undefined);
    expect(warnings.length).toBeGreaterThan(0);
    for (const one of warnings) {
      const before = downs[downs.indexOf(one) - 1]?.scale ?? 1;
      expect(one.scale).toBeGreaterThanOrEqual(Math.max(PICTURE_GUARD.warned, PICTURE_GUARD.gently * before) - 1e-9);
    }
    expect(lost.length).toBeGreaterThan(0);
    expect(rig.guard!.scale).toBeLessThan(PICTURE_GUARD.warned);
    expect(rig.lost(20)).toBe(0);
  });

  it('over ten minutes of the same waves loses next to nothing more', () => {
    const rig = new Rig(new PictureGuard(), HIGH).run(600, waves(8));
    expect(rig.lost(20)).toBeLessThan(12);
  });

  it('waves of many sizes: no more than a few late pictures a minute, and as sharp as the largest of a minute lets it', () => {
    let seed = 7;
    const chance = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const sizes = Array.from({ length: 60 }, () => 9 * chance());
    const foam = (t: number) => waves(sizes[Math.floor(t / 14) % 60])(t);
    const rig = new Rig(new PictureGuard(), HIGH).run(600, foam), without = new Rig(undefined, HIGH).run(600, foam);
    expect(without.lost()).toBeGreaterThan(600);
    expect(rig.lost()).toBeLessThan(60);
    expect(rig.pictures.reduce((sum, { scale }) => sum + scale, 0) / rig.pictures.length).toBeGreaterThan(0.68);
  });

  it('comes back to full size, a small step at a time, when the waves have become small', () => {
    const rig = new Rig(new PictureGuard(), HIGH).run(60, waves(8)).run(200);
    expect(rig.guard!.scale).toBe(1);
    const ups = rig.events('up');
    for (let i = 1; i < ups.length; i += 1) expect(ups[i].scale / ups[i - 1].scale).toBeLessThanOrEqual(PICTURE_GUARD.grow.most + 1e-9);
    expect(ups[0].wallMs / 1000).toBeGreaterThan(rig.events('down')[0].wallMs / 1000 + PICTURE_GUARD.grow.after - 1);
    expect(rig.lost(62)).toBe(0);
  });
});

describe('the jam', () => {
  // One picture at a time, and two steps of the sea in a picture take longer than an interval: once late, always late.
  const JAM: Card = { fixed: 3.2, area: 7, step: 4.3 };

  it('without the guard a hitch leaves the game at 30 pictures a second for good', () => {
    const rig = new Rig(undefined, JAM, SIXTY, 1).run(10);
    expect(rig.lost()).toBe(0);
    rig.stall = 60;
    rig.run(20);
    expect(rig.pictures.filter(({ at }) => at > 15 && at < 20).length).toBeLessThan(155);
  });

  it('a breath of the sea ends it, at full size, and loses less than a fifth of a second of the sea', () => {
    const rig = new Rig(new PictureGuard(), JAM, SIXTY, 1).run(10);
    rig.stall = 60;
    rig.run(20);
    expect(rig.events('breath')).toHaveLength(1);
    expect(rig.events('freed')).toHaveLength(1);
    expect(rig.guard!.scale).toBe(1);
    expect(rig.lost(11.5)).toBe(0);
    const from = rig.pictures.findIndex(({ at }) => at > 10.9), some = rig.pictures.slice(from, from + 120);
    const steps = some.reduce((sum, one) => sum + one.steps, 0), time = (some.at(-1)!.at - some[0].at) * 60;
    expect(time - steps).toBeLessThan(12);
  });
});

describe('a pace that is not the card\'s', () => {
  it('leaves the size alone, and still sees a wave that is too much when the pace is gone', () => {
    const rig = new Rig(new PictureGuard(), HIGH).run(5).run(120, () => 0, 2 * SIXTY);
    expect(rig.events('idle').length).toBeGreaterThan(0);
    expect(rig.events('breath').length).toBeLessThan(14);
    expect(rig.events('down')).toEqual([]);
    expect(rig.guard!.scale).toBe(1);
    // The sea keeps its pace but for a few breaths.
    expect(rig.pictures.reduce((sum, { steps }) => sum + steps, 0) / (60 * rig.pictures.at(-1)!.at)).toBeGreaterThan(0.98);
    rig.run(70, waves(8));
    expect(rig.events('down').length).toBeGreaterThan(0);
    expect(rig.guard!.scale).toBeLessThan(1);
  });

  it('in the first seconds of a sea does not put it to sleep: the first wave finds it awake', () => {
    const rig = new Rig(new PictureGuard(), HIGH).run(0.5).run(1.6, () => 0, 2 * SIXTY).run(30, waves(8));
    expect(rig.events('idle').length).toBeGreaterThan(0);
    const [first] = rig.events('down'), late = rig.pictures.find(({ at, gap }) => at > 3.3 && gap > 1.4 * SIXTY)?.at ?? Infinity;
    expect(first.wallMs / 1000 - late).toBeLessThan(0.6);
  });
});

describe('another sea', () => {
  it('starts from what was right there before, and a smaller one is soon at full size', () => {
    const rig = new Rig(new PictureGuard(), HIGH).run(60, waves(8));
    const big = rig.guard!.scale;
    rig.sea += 1;
    rig.place = 'pool practice';
    rig.run(120);
    expect(rig.guard!.scale).toBe(1);
    rig.sea += 1;
    rig.place = 'canyon big';
    rig.run(0.1);
    expect(rig.guard!.scale).toBeCloseTo(big, 6);
    const at = rig.wall / 1000;
    rig.run(110, waves(8));
    expect(rig.lost(at + 1)).toBeLessThanOrEqual(3);
  });

  it('in its first second only the breath comes, however late its pictures are', () => {
    const rig = new Rig(new PictureGuard(), HIGH).run(20);
    rig.sea += 1;
    const from = rig.wall;
    rig.run(1.5, () => 12);
    const first = (...what: Parameters<Rig['events']>) => rig.events(...what).find(({ wallMs }) => wallMs > from)!.wallMs - from;
    expect(first('breath')).toBeLessThan(700);
    expect(first('down')).toBeGreaterThanOrEqual(1000 * PICTURE_GUARD.newSeaS);
  });

  it('new settings begin at the player\'s own size', () => {
    const rig = new Rig(new PictureGuard(), HIGH).run(60, waves(8));
    expect(rig.guard!.scale).toBeLessThan(1);
    expect(rig.guard!.reset()).toBe(true);
    expect(rig.guard!.scale).toBe(1);
    expect(rig.guard!.reset()).toBe(false);
  });

  it('a pause doesn\'t count, neither as late pictures nor as time played', () => {
    // Forty seconds: the size may grow again from the fiftieth or so on.
    const rig = new Rig(new PictureGuard(), HIGH).run(40, waves(8));
    expect(rig.guard!.scale).toBeLessThan(0.95);
    const { scale } = rig.guard!, ups = rig.events('up').length;
    for (let i = 0; i < 600; i += 1) {
      rig.wall += 1000;
      rig.guard!.frame(undefined);
    }
    rig.run(3);
    expect(rig.guard!.scale).toBe(scale);
    expect(rig.events('up').length).toBe(ups);
  });
});

const THIRTY = 1000 / 30;

/** A guard told of callbacks one by one, at the player's 30 on a screen of 60 where pictures may be left out, unless told otherwise. */
class Told {
  wall = 1000;
  leftOut = 0;

  constructor(readonly guard = new PictureGuard(), public often: Partial<PictureGuardSample> = {}) {}

  /** A callback `gap` ms after the one before; `once`: what is different at this one. */
  call(gap: number, once: Partial<PictureGuardSample> = {}): boolean {
    this.wall += gap;
    return this.guard.frame({ wallMs: this.wall, leftOut: this.leftOut, interval: THIRTY, sea: 1, place: 'here', screen: SIXTY, held: true, ...this.often, ...once });
  }

  /** The same, and the picture of the callback before was left out. */
  out(gap: number, once: Partial<PictureGuardSample> = {}): boolean {
    this.leftOut += 1;
    return this.call(gap, once);
  }

  calls(seconds: number, gap: number, once: Partial<PictureGuardSample> = {}): this {
    for (const end = this.wall + 1000 * seconds; this.wall < end;) this.call(gap, once);
    return this;
  }

  /** Real trouble while it doesn't stand aside: a size of its own. */
  small(): this {
    this.calls(3, THIRTY, { held: false }).calls(4, 2 * THIRTY, { held: false, card: [45] });
    expect(this.guard.scale).toBeLessThan(0.8);
    return this;
  }

  /** Ten seconds of even pictures first, after which it stands aside where it may. The clock is at a whole second then, and a pause before the next callback ends the row. */
  ready(): this {
    this.calls(10.5, this.often.interval ?? THIRTY);
    this.wall = 1000 * Math.ceil(this.wall / 1000);
    this.guard.frame(undefined);
    return this;
  }

  /** Pictures so far apart, each of them drawn; and one more, by which the last is known to be. What is lost over them, ms. */
  gaps(...gaps: number[]): number {
    const { lost } = this.guard;
    for (const gap of gaps) this.call(gap);
    this.call(THIRTY);
    return 1000 * (this.guard.lost - lost);
  }

  get aside(): boolean {
    return this.guard.describe() === 'stands aside: the sea guard decides';
  }
}

/** All that a guard holds, but for what it needs to stand aside. */
const held = (guard: PictureGuard) => Object.fromEntries(Object.entries(guard).filter(([name]) => !['aside', 'shortest', 'row', 'lost', 'given', 'seen', 'seenFrom'].includes(name)));

describe('the player\'s 30, where pictures may be left out: it stands aside', () => {
  it('late pictures, left out or late by themselves, make no breath, no smaller size and no timing', () => {
    const told = new Told().ready(), other = new Told(undefined, { held: false }).ready();
    for (const one of [told, other]) {
      const had = one.guard.history.length;
      let timed = 0;
      for (let i = 0; i < 1800; i += 1) {
        if (i % 3) one.call(50, { card: [45] }); else one.out(50, { card: [45] });
        timed += Number(one.guard.timing || one.guard.breath);
      }
      if (one === told) {
        expect(timed).toBe(0);
        expect(one.guard.history.length).toBe(had);
        expect(one.guard.scale).toBe(1);
      } else {
        // The same without leave to stand aside: all three.
        expect(timed).toBeGreaterThan(0);
        expect(one.guard.history.map(({ what }) => what)).toContain('breath');
        expect(one.guard.scale).toBeLessThan(0.8);
      }
    }
    expect(told.guard.lost).toBeGreaterThan(20);
    expect(other.guard.lost).toBe(0);
  });

  it('counts for the sea\'s guard how much later than they should the pictures come, by hand', () => {
    const told = new Told().ready(), { guard } = told, at: number[] = [];
    const call = (gap: number, out = false) => { if (out) told.out(gap); else told.call(gap); at.push(told.wall); };
    const lost = (...gaps: number[]) => gaps.reduce((sum, gap) => sum + (gap - THIRTY) / 1000, 0);
    call(0);
    call(THIRTY);
    call(THIRTY);
    expect(guard.lost).toBeCloseTo(0, 9);
    call(50); // itself late: known only when its picture is known to have been drawn
    expect(guard.lost).toBeCloseTo(0, 9);
    call(THIRTY);
    expect(guard.lost).toBeCloseTo(lost(at[3] - at[2]), 9);
    call(SIXTY, true); // the one before this was left out: the next after the late one is this one
    expect(guard.lost).toBeCloseTo(lost(at[3] - at[2]), 9);
    call(THIRTY);
    expect(guard.lost).toBeCloseTo(lost(at[3] - at[2], at[5] - at[3]), 9);
    // Two in the time of three, and one in the time of four, whether left out or called late.
    expect(told.gaps(66.7, 133.3)).toBeCloseTo(1000 * lost(66.7, 133.3), 9);
  });

  it('every gap counts for what it has over the pace, however little: 35 ms on a screen of 60 1.67 each time', () => {
    for (const gap of [THIRTY, 33.4, 35, 36.6, 36.8, 50]) {
      const told = new Told().ready();
      told.call(0);
      expect(told.gaps(gap), `${gap}`).toBeCloseTo(gap - THIRTY, 9);
    }
    const told = new Told().ready();
    told.call(0);
    for (let i = 1; i <= 100; i += 1) { told.call(35); if (i > 1) expect(1000 * told.guard.lost).toBeCloseTo((i - 1) * 5 / 3, 6); }
  });

  it('the pace is the one the screen keeps, where its own pictures make the interval a little longer, and never a shorter one', () => {
    for (const [hz, pictures] of [[29, 1], [58, 2], [59, 2], [59.94, 2], [118, 4]]) {
      const pace = 1000 * pictures / hz, screen = () => { const told = new Told(undefined, { screen: 1000 / hz }).ready(); told.call(0); return told; };
      expect(screen().aside, `${hz}`).toBe(true);
      expect(screen().gaps(...Array.from({ length: 1000 }, () => pace)), `${hz}`).toBeCloseTo(0, 6);
      expect(screen().gaps(50), `${hz}`).toBeCloseTo(50 - pace, 9);
    }
    // Two of a screen of 61 are 32.8 ms: a page that is called every 33.3 is not late.
    const told = new Told(undefined, { screen: 1000 / 61 }).ready();
    told.call(0);
    expect(told.aside).toBe(true);
    expect(told.gaps(...Array.from({ length: 1000 }, () => THIRTY))).toBeCloseTo(0, 6);
  });

  it('by the screen\'s time as it reads now, where two or more of its pictures make the interval; else by the shortest', () => {
    /** What a gap of 50 ms costs on a screen that read `before` once and reads `now`, ms. */
    const costs = (before: number, now: number | undefined) => {
      const told = new Told(undefined, { screen: before }).ready();
      told.often = { screen: now };
      told.call(0);
      expect(told.aside).toBe(true);
      return told.gaps(50);
    };
    const own = 1000 / 59;
    // Readings scatter: one that was a little too short once is not the pace for good.
    expect(costs(0.99 * own, own)).toBeCloseTo(50 - 2 * own, 9);
    expect(costs(0.99 * own, 1.01 * own)).toBeCloseTo(50 - 2 * 1.01 * own, 9);
    // No reading now.
    for (const none of [0, undefined]) expect(costs(0.99 * own, none), `${none}`).toBeCloseTo(50 - 2 * 0.99 * own, 9);
    // Another screen than the one it was: four pictures in the interval before, two now.
    expect(costs(SIXTY / 2, own)).toBeCloseTo(50 - 2 * own, 9);
    // 1.93 and 1.91 of its pictures in the interval: to 0.08 from a whole number it is one.
    expect(costs(SIXTY, THIRTY / 1.93)).toBeCloseTo(50 - 2 * THIRTY / 1.93, 9);
    expect(costs(SIXTY, THIRTY / 1.91)).toBeCloseTo(50 - THIRTY, 9);
    // Calls 45 times a second, by a card that is behind, are no slower screen; nor are they where each of them draws a picture.
    expect(costs(SIXTY, 1000 / 45)).toBeCloseTo(50 - THIRTY, 9);
    for (const before of [SIXTY, SIXTY / 2]) expect(costs(before, 34.5), `${before}`).toBeCloseTo(50 - THIRTY, 9);
  });

  it('nothing is lost where the page\'s own work for the earlier of the two took the interval: no size helps that', () => {
    // `work` is told at the callback after the one it was done in.
    for (const [share, counts] of [[0.94, true], [0.95, false], [1.4, false]] as const) {
      const told = new Told().ready();
      told.call(0); told.call(50, { work: share * THIRTY }); told.call(THIRTY, { work: 5 });
      expect(told.guard.lost, `${share} of the interval for the earlier`).toBeCloseTo(counts ? (50 - THIRTY) / 1000 : 0, 12);
      const later = new Told().ready();
      later.call(0); later.call(50, { work: 5 }); later.call(THIRTY, { work: share * THIRTY });
      expect(later.guard.lost, `${share} for the later`).toBeCloseTo((50 - THIRTY) / 1000, 12);
      // One left out between the two: still the work for the picture before it.
      const between = new Told().ready();
      between.call(0); between.call(THIRTY, { work: share * THIRTY }); between.out(SIXTY, { work: 5 }); between.call(THIRTY, { work: 5 });
      expect(between.guard.lost, `${share}, one left out between`).toBeCloseTo(counts ? SIXTY / 1000 : 0, 12);
    }
  });

  it('counts only from picture to picture of one unbroken row: what breaks it, and what doesn\'t', () => {
    /** What is lost by the first two pictures after this; the ones before it were in time, and so are these, but for what `cut` does. */
    const over = (cut: (told: Told) => void) => {
      const told = new Told().ready();
      told.call(0); told.call(THIRTY); told.call(THIRTY);
      cut(told);
      told.call(THIRTY);
      const { lost } = told.guard;
      // From there on it counts again.
      expect(told.gaps(50)).toBeCloseTo(50 - THIRTY, 9);
      return lost;
    };
    expect(over((told) => { told.call(50); }), 'nothing').toBeCloseTo((50 - THIRTY) / 1000, 12);
    expect(over((told) => { told.call(50, { size: 0.7 }); }), 'another size').toBeCloseTo((50 - THIRTY) / 1000, 12);
    expect(over((told) => { told.call(249); }), 'a stall').toBeCloseTo((249 - THIRTY) / 1000, 12);
    for (const [what, cut] of Object.entries<(told: Told) => void>({
      'a pause': (told) => { told.guard.frame(undefined); told.call(50); },
      'no time': (told) => { told.call(0, { wallMs: NaN }); told.call(50); },
      'no interval': (told) => { told.call(0, { interval: 0 }); told.call(50); },
      'another sea': (told) => { told.often = { sea: 2 }; told.call(50); },
      'a gap': (told) => { told.call(251); },
      // (Their own pictures were left out, so that the one before them would be the one before the next.)
      'the same time again': (told) => { told.call(0); told.out(50); },
      'a time before': (told) => { told.call(-20); told.out(70); },
      'a callback at which it does not stand aside': (told) => { told.call(20, { held: false }); told.call(30); },
    })) expect(over(cut), what).toBeCloseTo(0, 9);
  });

  it('a hold that begins anew at nought has left out nothing', () => {
    const told = new Told().ready();
    told.leftOut = 9;
    told.call(0); told.call(THIRTY);
    told.leftOut = 0;
    told.call(50); told.call(THIRTY);
    expect(told.guard.lost).toBeCloseTo((50 - THIRTY) / 1000, 12);
  });

  it('on screens that show a whole number of their pictures in the interval, and nowhere else', () => {
    const aside = (often: Partial<PictureGuardSample>) => {
      const told = new Told(undefined, often).ready();
      told.call(0); told.call(4 * THIRTY); told.call(THIRTY);
      expect(told.aside).toBe(told.guard.lost > 0);
      return told.aside;
    };
    for (const hz of [30, 59.94, 60, 90, 120, 240]) expect(aside({ screen: 1000 / hz }), `${hz}`).toBe(true);
    for (const hz of [25, 50, 75, 100, 144, 165]) expect(aside({ screen: 1000 / hz }), `${hz}`).toBe(false);
    for (const screen of [0, undefined]) expect(aside({ screen }), `${screen}`).toBe(false);
    for (const may of [false, undefined]) expect(aside({ held: may }), `${may}`).toBe(false);
    // One callback without a reading takes nothing away.
    const told = new Told().ready();
    told.call(0); told.call(50, { screen: 0 }); told.call(THIRTY, { screen: undefined });
    expect(told.guard.lost).toBeGreaterThan(0);
    for (const [interval, over] of [[SIXTY, false], [25, false], [25.1, true], [50, true]] as const) expect(aside({ interval, screen: interval / 2 }), `${interval} ms`).toBe(over);
  });

  it('goes by the shortest time of the screen: calls 41.7 ms apart for minutes, by a card that is behind, are no other screen', () => {
    const told = new Told(), cap = new LockedFrameCap(), step = SIXTY / 2;
    const play = (seconds: number, every: number) => {
      for (const end = told.wall + 1000 * seconds; told.wall < end;) {
        told.wall += every * step;
        if (cap.due(told.wall, THIRTY)) told.call(0, { screen: cap.displayFrame });
      }
    };
    play(11, 1);
    play(150, 5);
    expect(cap.displayFrame).toBeCloseTo(5 * step, 6);
    expect(told.aside).toBe(true);
    expect(told.guard.history.filter(({ what }) => what !== 'sea')).toEqual([]);
    // All the way to the end: every picture came a quarter of the interval late.
    expect(told.guard.lost).toBeGreaterThan(0.99 * 0.15 * 200);
    // New settings forget it, and then it is taken for the screen's own.
    const { lost } = told.guard;
    told.guard.reset();
    play(20, 5);
    expect(told.aside).toBe(false);
    expect(told.guard.lost).toBe(lost);
  });

  it('on the callbacks recorded on a real screen of 120, whose times come up to 1.7 ms early, it does so all the way', () => {
    const told = new Told().ready(), cap = new LockedFrameCap();
    told.wall = recorded.first;
    let aside = 0, calls = 0;
    for (const tenths of recorded.deltas.split(',').map(Number)) {
      told.wall = Math.round(told.wall * 10 + tenths) / 10;
      if (!cap.due(told.wall, THIRTY) || !cap.displayFrame) continue;
      calls += 1;
      told.call(0, { screen: cap.displayFrame });
      aside += Number(told.aside);
    }
    expect(calls).toBeGreaterThan(290);
    expect(aside).toBe(calls);
  });

  it('a reading of another screen is taken at every callback, also where it would not stand aside anyway', () => {
    const told = new Told().ready();
    told.calls(1, SIXTY, { held: false, interval: SIXTY, screen: 1000 / 144 });
    told.call(50); told.call(50); told.call(50);
    expect(told.aside).toBe(false);
    expect(told.guard.lost).toBeCloseTo(0, 9);
  });
});

describe('short gaps pay for the long ones beside them', () => {
  /** What is lost over a minute of such gaps, ms, and how often they came. */
  const minute = (...some: number[]) => {
    const told = new Told().ready(), rounds = Math.round(60000 / some.reduce((sum, gap) => sum + gap, 0));
    told.call(0);
    return { rounds, lost: told.gaps(...Array.from({ length: rounds }, () => some).flat()) };
  };
  const over = (...some: number[]) => minute(...some).lost;

  it('a screen of 75, 100 or 50 that is taken for one of 60 or 120 loses nothing by its uneven gaps, but for a first long one', () => {
    const late = 40 - THIRTY;
    expect(over(80 / 3, 40), '75').toBeCloseTo(0, 6);
    expect(over(40, 80 / 3), '75, the long one first').toBeCloseTo(late, 6);
    expect(over(30, 30, 40), '100').toBeCloseTo(0, 6);
    expect(over(40, 30, 30), '100, the long one first').toBeCloseTo(late, 6);
    expect(over(20, 40, 40), '50').toBeCloseTo(0, 6);
    expect(over(40, 40, 20), '50, the long ones first').toBeCloseTo(2 * late, 6);
  });

  it('nor does a browser that calls 30 times a second and wavers by 2 ms', () => {
    expect(over(THIRTY - 2, THIRTY + 2)).toBeCloseTo(0, 6);
    expect(over(THIRTY - 4, THIRTY + 4)).toBeCloseTo(0, 6);
  });

  it('gaps a little too short pay for one a little too long, as long as half an interval holds what they save', () => {
    // 0.95 and 1.1 of the interval are 31.7 and 36.7 ms.
    expect(over(31.8, 31.8, 31.8, 37.9)).toBeCloseTo(0, 6);
    expect(over(37.9, 31.8, 31.8, 31.8), 'the long one first').toBeCloseTo(37.9 - THIRTY, 6);
    // Half a second of short ones save 50 ms, of which 16.7 are held, and as much of long ones cost 50: thirty a second, and 2 s a minute are lost.
    expect(over(...Array.from({ length: 30 }, (_, i) => THIRTY + (i < 15 ? -10 : 10) / 3))).toBeCloseTo(60 * (50 - THIRTY / 2), 6);
  });

  it('and where they don\'t pay for all of it, what is missing is what counts: 8.7 ms in every 142', () => {
    const { lost, rounds } = minute(30, 36, 36, 40);
    expect(lost / (rounds * (142 - 4 * THIRTY))).toBeCloseTo(1, 2);
  });

  it('what is really late counts as before: one picture left out among even ones, and 41.7 ms all the time', () => {
    const told = new Told().ready();
    for (let i = 0; i < 300; i += 1) { told.call(THIRTY); if (i % 30 === 29) told.out(SIXTY); }
    told.call(THIRTY);
    expect(1000 * told.guard.lost).toBeCloseTo(10 * (50 - THIRTY), 6);
    expect(over(125 / 3)).toBeCloseTo(1440 * (125 / 3 - THIRTY), 6);
  });

  it('they pay for half an interval at most, and only once', () => {
    const told = new Told().ready();
    told.call(0);
    // 13.3 ms each, but 16.7 is the most; the long ones have 33.3 and 16.7 too much.
    expect(told.gaps(20, 20, 20, 20, 2 * THIRTY)).toBeCloseTo(THIRTY / 2, 9);
    expect(told.gaps(50)).toBeCloseTo(50 - THIRTY, 9);
    // And what one leaves, the next takes: 16.7 less 10 for the first, and 6.7 of the 16.7 of the second.
    expect(told.gaps(20, 20, THIRTY + 10)).toBeCloseTo(0, 9);
    expect(told.gaps(50)).toBeCloseTo(10, 9);
  });

  it('a gap pays for what it has too little, however little', () => {
    for (const gap of [30, 31.6, 31.7, 33]) {
      const told = new Told().ready();
      told.call(0);
      expect(told.gaps(gap, 50), `${gap}`).toBeCloseTo(50 - THIRTY - (THIRTY - gap), 9);
    }
  });

  it('they pay for nothing after a row that broke', () => {
    const told = new Told().ready();
    told.call(0);
    expect(told.gaps(20, 20)).toBe(0);
    told.guard.frame(undefined);
    told.call(THIRTY);
    expect(told.gaps(50)).toBeCloseTo(50 - THIRTY, 9);
  });

  it('they pay also where the page itself took its time: only a long gap is its own doing', () => {
    const told = new Told().ready();
    told.call(0); told.call(20, { work: THIRTY }); told.call(50, { work: 5 }); told.call(THIRTY, { work: 5 });
    expect(1000 * told.guard.lost).toBeCloseTo(50 - THIRTY - (THIRTY - 20), 9);
  });

  it('nor for a long gap that is the page\'s own doing, which costs nothing: what they have stays for the next', () => {
    const told = new Told().ready();
    told.call(0); told.call(20); told.call(50, { work: THIRTY }); told.call(50, { work: 5 });
    expect(told.guard.lost).toBeCloseTo(0, 9);
    told.call(THIRTY, { work: 5 });
    expect(1000 * told.guard.lost).toBeCloseTo(50 - THIRTY - (THIRTY - 20), 9);
  });
});

describe('it stands aside after ten seconds of play', () => {
  /** So many seconds of even pictures later it stands aside. */
  const after = (told: Told, once: Partial<PictureGuardSample> = {}) => {
    const from = told.wall;
    while (!told.aside && told.wall - from < 60000) told.call(THIRTY, once);
    return (told.wall - from) / 1000;
  };
  const ten = (seconds: number, what: string) => { expect(seconds, what).toBeGreaterThan(9.9); expect(seconds, what).toBeLessThan(10.11); };

  it('since it was made, whether pictures could be left out in them or not; and a pause is no play', () => {
    ten(after(new Told()), 'made');
    const other = new Told().calls(10.1, THIRTY, { held: false });
    other.call(THIRTY);
    expect(other.aside).toBe(true);
    const paused = new Told().calls(5, THIRTY);
    paused.guard.frame(undefined);
    paused.wall += 60000;
    ten(5 + after(paused), 'a pause');
  });

  it('a new place begins them anew, also in the same sea and while it stands aside; a new sea at the same place doesn\'t', () => {
    const told = new Told().calls(5, THIRTY, { place: 'there' });
    ten(after(told), 'a new place');
    told.call(THIRTY, { sea: 2 });
    expect(told.aside).toBe(true);
    told.call(THIRTY, { sea: 2, place: 'there' });
    expect(told.aside).toBe(false);
    ten(after(told, { sea: 2, place: 'there' }), 'in the same sea');
    ten(after(told.calls(0.1, THIRTY, { sea: 2 }), { sea: 2 }), 'and back');
    const seas = new Told().calls(5, THIRTY);
    ten(5 + after(seas, { sea: 2 }), 'a new sea at the same place');
    // A callback that can't be used says nothing of the place.
    seas.call(0, { wallMs: NaN, place: 'there' });
    seas.call(THIRTY);
    expect(seas.aside).toBe(true);
  });

  it('new settings begin them anew, and end it at once', () => {
    const told = new Told().calls(5, THIRTY);
    told.guard.reset();
    ten(after(told), 'before it stood aside');
    told.guard.reset();
    expect(told.aside).toBe(false);
    expect(told.guard.describe()).toBe('scale 1.00');
    ten(after(told), 'while it did');
  });
});

describe('the hand-over', () => {
  /** With a size of its own for so long that it will stand aside as soon as it may. */
  const small = () => new Told().small().calls(10, THIRTY, { held: false });

  it('gives its own size once as it begins to stand aside, and is at full size from then on', () => {
    const told = small(), { guard } = told, own = guard.scale;
    expect(guard.handOver()).toBeUndefined();
    expect(told.call(THIRTY)).toBe(true);
    expect(guard.scale).toBe(1);
    expect(guard.history.at(-1)).toEqual({ wallMs: told.wall, what: 'given', scale: 1 });
    expect(guard.handOver()).toBe(own);
    expect(guard.handOver()).toBeUndefined();
    const events = guard.history.length;
    for (let i = 0; i < 100; i += 1) {
      expect(told.call(i % 3 ? THIRTY : 50)).toBe(false);
      expect(guard.handOver()).toBeUndefined();
    }
    // And where it goes on by itself: nothing comes back, and nothing is given again.
    expect([told.call(THIRTY, { held: false }), told.call(THIRTY)]).toEqual([false, false]);
    expect([guard.scale, guard.handOver(), guard.history.length]).toEqual([1, undefined, events]);
  });

  it('at full size there is nothing to give', () => {
    const told = new Told().calls(10.1, THIRTY, { held: false }), events = told.guard.history.length;
    expect(told.call(THIRTY)).toBe(false);
    expect([told.aside, told.guard.handOver(), told.guard.history.length]).toEqual([true, undefined, events]);
  });

  it('what it knows of that place is the full size too; another place keeps its own', () => {
    // The pool first, where it does not stand aside, and then the Canyon, which begins at the pool's size.
    const told = new Told(undefined, { place: 'pool' }).small(), { guard } = told, own = guard.scale;
    const canyon = (sea: number) => { told.often = { place: 'canyon', sea }; }, pool = (sea: number) => { told.often = { place: 'pool', sea, held: false }; };
    canyon(2);
    told.calls(9.5, THIRTY);
    expect([told.aside, guard.scale, guard.handOver()]).toEqual([false, own, undefined]);
    told.calls(1, THIRTY);
    expect([told.aside, guard.scale, guard.handOver()]).toEqual([true, 1, own]);
    pool(3);
    expect(told.call(THIRTY)).toBe(true);
    expect([told.aside, guard.scale, guard.handOver()]).toEqual([false, own, undefined]);
    canyon(4);
    expect(told.call(THIRTY)).toBe(true);
    expect([told.aside, guard.scale]).toEqual([false, 1]);
    told.calls(10.5, THIRTY);
    expect([told.aside, guard.scale, guard.handOver()]).toEqual([true, 1, undefined]);
  });

  it('a pause and a sample that can\'t be used change nothing of it, either way: that is decided at the next callback', () => {
    const told = small(), { guard } = told, own = guard.scale;
    const pass = () => [guard.frame(undefined), told.call(0, { wallMs: NaN }), told.call(0, { interval: 0, held: false }), guard.frame(undefined)];
    expect(pass()).toEqual([false, false, false, false]);
    expect([told.aside, guard.scale, guard.handOver()]).toEqual([false, own, undefined]);
    told.call(THIRTY);
    expect(pass()).toEqual([false, false, false, false]);
    expect([told.aside, guard.scale, guard.handOver()]).toEqual([true, 1, own]);
    expect(told.call(THIRTY)).toBe(false);
    expect(told.aside).toBe(true);
    expect(told.call(THIRTY, { held: false })).toBe(false);
    expect(told.aside).toBe(false);
  });

  it('is as on a pause once, where it begins, and not at every callback', () => {
    const told = small(), forget = vi.spyOn(told.guard as unknown as { forget(): void }, 'forget');
    for (let i = 0; i < 100; i += 1) told.call(THIRTY);
    expect(told.aside).toBe(true);
    expect(forget).toHaveBeenCalledTimes(1);
  });

  it('new settings say whether the size has changed', () => {
    const aside = small();
    aside.call(THIRTY);
    expect(aside.guard.reset()).toBe(false);
    const not = small();
    expect(not.guard.reset()).toBe(true);
    for (const { guard } of [aside, not]) expect(guard.scale).toBe(1);
  });

  it('the wait for the next pictures that are timed goes on meanwhile: at 60 they come when they would have, had it never stood aside', () => {
    /** So many seconds after the change to a limit of 60 the first pictures are timed. */
    const first = (stay: number, often: Partial<PictureGuardSample>) => {
      const told = new Told(undefined, often).calls(10.5 + stay, 33.4);
      expect(told.aside).toBe(often.held !== false);
      const from = told.wall;
      told.guard.reset();
      for (let i = 0; !told.guard.timing && i < 600; i += 1) told.call(SIXTY, { interval: SIXTY });
      return (told.wall - from) / 1000;
    };
    const waits = Array.from({ length: 12 }, (_, i) => 3 + 0.37 * i).map((stay) => {
      const wait = first(stay, {});
      expect(Math.abs(wait - first(stay, { held: false })), `${stay} s`).toBeLessThan(0.05);
      return wait;
    });
    // At any moment of the second and a half, and not always at the same.
    expect(Math.max(...waits) - Math.min(...waits)).toBeGreaterThan(1);
  });

  it('that wait goes by the callbacks, whether their pictures are drawn or left out; a pause, a hole in them and another sea are no play', () => {
    const told = new Told().ready(), left = () => { const { askAt, played } = held(told.guard) as { askAt: number; played: number }; return 1000 * (askAt - played); };
    /** What is off it after this, ms. */
    const off = (then: () => void) => { const before = left(); then(); return before - left(); };
    told.call(0);
    // One that has just begun anew.
    for (let i = 0; i < 100 && left() < 1400; i += 1) told.call(THIRTY);
    expect(left()).toBeGreaterThan(1400);
    expect(off(() => told.call(THIRTY))).toBeCloseTo(THIRTY, 9);
    expect(off(() => told.out(50))).toBeCloseTo(50, 9);
    expect(off(() => told.call(700))).toBeCloseTo(0, 9);
    expect(off(() => { told.guard.frame(undefined); told.call(100); })).toBeCloseTo(0, 9);
    expect(off(() => { told.often = { sea: 2 }; told.call(100); })).toBeCloseTo(0, 9);
    expect(off(() => told.call(THIRTY))).toBeCloseTo(THIRTY, 9);
  });

  it('is a pause in everything else: what it holds after is what it would hold after one', () => {
    for (const [own, breathing] of [[false, false], [false, true], [true, false], [true, true]]) {
      const pair = own ? [small(), small()] : [new Told(), new Told()];
      for (const told of pair) {
        // Half a minute without trouble, for its waits; and into a breath, or not.
        told.calls(30, THIRTY, { held: false, card: [20] });
        for (let i = 0; breathing && !told.guard.breath && i < 1000; i += 1) told.call(2 * THIRTY, { held: false, card: [20] });
        expect(told.guard.breath).toBe(breathing);
      }
      const [aside, paused] = pair;
      expect(aside.guard.scale < 1).toBe(own);
      // The size it has given, and what it says of that, are the only difference; and the wait for the next pictures it times, which goes on.
      const same = () => {
        const [a, b] = [held(aside.guard), held(paused.guard)], wait = (a.askAt as number) - (a.played as number);
        expect(wait).toBeGreaterThan(-0.05);
        expect(wait).toBeLessThanOrEqual(PICTURE_GUARD.askEvery);
        b.askAt = a.askAt;
        if (own) for (const one of [a, b]) for (const name of ['scale', 'known', 'history']) delete one[name];
        expect(a).toStrictEqual(b);
      };
      for (let i = 0; i < 20000; i += 1) {
        const more = { card: [45], wait: 30, work: 5, size: 0.8, ...(i > 9000 ? { sea: 2 } : {}) };
        if (i % 5) aside.call(50, more); else aside.out(50, more);
        paused.wall = aside.wall;
        paused.leftOut = aside.leftOut;
        paused.guard.frame(undefined);
        if (i === 0 || i === 19999) same();
      }
      expect(aside.aside).toBe(true);
      expect(aside.guard.breath || aside.guard.timing).toBe(false);
      if (own) continue;
      Object.assign(paused.guard, { askAt: held(aside.guard).askAt });
      for (let i = 0; i < 3000; i += 1) {
        // The first sea again, then a place it was never at.
        const more = { held: false, card: [45], work: 5, ...(i > 1500 ? { sea: 3, place: 'elsewhere' } : {}) };
        for (const told of pair) told.call(i % 400 > 390 ? 2 * THIRTY : THIRTY, more);
        if (i % 50 === 0) same();
      }
      expect(aside.guard.history.length).toBeGreaterThan(3);
    }
  });
});

describe('everywhere else it is the guard it was', () => {
  /**
   * Two guards hear the same made-up page, of which each is told by `may` whether pictures may be left out: heavy stretches, pictures left out, pauses, gaps, the
   * same time twice, times that are none, new seas and places, another place in the same sea, other sizes of the sea's guard, and new settings (made in a pause, where the page is called with every
   * picture of the screen). At how many callbacks they differed in what they show, what they counted, and what they went through.
   */
  const two = (limit: number, hz: number, may: [boolean | undefined, boolean | undefined], seconds: number, seed: number) => {
    let draw = seed;
    const chance = (): number => (draw = (draw * 48271) % 2147483647) / 2147483647, one = <T>(list: readonly T[]): T => list[Math.floor(list.length * chance())];
    /** Whether something that comes every so many seconds, in the mean, comes now. */
    const every = (span: number) => chance() < 1 / (span * limit);
    const guards = may.map(() => new PictureGuard()), [a, b] = guards, cap = new LockedFrameCap(), interval = 1000 / limit, events = new Set<string>();
    let leftOut = 0, sea = 1, place = 'here', heavy = 0, slow = 1, pause = 0, reset = false, differ = 0, calls = 0, seaScale = 1;
    for (let refresh = 0; refresh < seconds * hz; refresh += pause || !heavy ? 1 : 1 + Math.floor(slow * chance())) {
      const wall = Math.round((1000 + ((refresh + (chance() < 0.2 ? -0.1 : 0.03) * chance()) * 1000) / hz) * 10) / 10;
      if (!cap.due(wall, interval)) continue;
      calls += 1;
      if (pause > 0) {
        for (const guard of guards) guard.frame(undefined);
        pause -= 1;
        if (reset && !pause) { reset = false; events.add('reset'); differ += Number(a.reset() !== b.reset()); }
        continue;
      }
      if (heavy > 0) heavy -= 1;
      else if (every(50)) { heavy = Math.ceil(limit * 12 * chance()); slow = one([2, 4, 8]); }
      if (every(70)) { pause = Math.ceil(limit * chance()); events.add('pause'); }
      else if (every(300)) { pause = Math.ceil((80 / hz) * limit); reset = true; }
      else if (every(90)) { refresh += Math.ceil(0.3 * hz); events.add('gap'); }
      else if (every(120)) { sea += 1; place = one(['here', 'there', 'elsewhere', place]); events.add('sea'); }
      else if (every(200)) { place = one(['here', 'there', 'elsewhere']); events.add('place'); }
      if (every(20)) seaScale = one([1, 1, 0.85, 0.7225]);
      const card = a.timing ? [(heavy ? 1.3 : 0.5) * interval * (0.7 + 0.6 * chance())] : [], work = chance() < 0.02 ? 1.2 * interval : 5 + 3 * chance();
      const wait = limit === 60 && chance() < 0.9 ? (heavy ? 9 : 3) * (0.8 + 0.4 * chance()) : undefined;
      for (const wallMs of every(10) ? [wall, wall] : every(20) ? [NaN, wall] : [wall]) {
        const said = guards.map((guard, i) => guard.frame({ wallMs, leftOut, interval, sea, place, card, wait, work, screen: cap.displayFrame, size: Math.min(seaScale, guard.scale), held: may[i] }));
        differ += Number(said[0] !== said[1] || a.breath !== b.breath || a.timing !== b.timing || a.history.length !== b.history.length || !Object.is(a.scale, b.scale));
      }
      if (heavy && chance() < 0.3) { leftOut += 1; cap.held(); }
      // And all that they hold, now and then.
      if (calls % 499 === 0 && !differ) expect(held(b)).toStrictEqual(held(a));
    }
    for (const { what } of a.history) events.add(what);
    return { differ, lost: a.lost + b.lost, events };
  };

  it('a limit of 60 on any screen, 30 where nothing may be left out, and 30 on screens of 50, 75, 100 and 144: the same to the last bit', () => {
    for (const { limit, may, screens } of [
      { limit: 60, may: true, screens: [50, 60, 75, 100, 120, 144] },
      { limit: 30, may: false, screens: [60, 120] },
      { limit: 30, may: true, screens: [50, 75, 100, 144] },
    ]) {
      const seen = new Set<string>();
      for (const hz of screens) {
        const { differ, lost, events } = two(limit, hz, [undefined, may], 900, 7 * hz);
        expect({ differ, lost }, `limit ${limit}, ${hz} Hz, ${may}`).toEqual({ differ: 0, lost: 0 });
        for (const what of events) seen.add(what);
      }
      for (const what of ['pause', 'reset', 'gap', 'sea', 'place', 'breath', 'freed', 'idle', 'down', 'up']) expect([...seen], `limit ${limit}, ${may}`).toContain(what);
    }
  });

  it('(and the same check sees the difference on a screen of 60 or 120)', () => {
    for (const hz of [60, 120]) {
      const { differ, lost } = two(30, hz, [undefined, true], 300, 11);
      expect(differ, `${hz} Hz`).toBeGreaterThan(100);
      expect(lost, `${hz} Hz`).toBeGreaterThan(1);
    }
  });
});

describe('the page', () => {
  const main = readFileSync('src/main.ts', 'utf8');

  it('asks in one place whether a ride\'s pictures may be left out, for the hold and for this guard, and never on the beach', () => {
    expect(main.split('pictureHoldRule(').length - 1).toBe(1);
    const rule = main.slice(main.indexOf('private get holdRule()')).split('\n  }\n')[0];
    expect(rule).toContain('this.beachTerrain ? undefined : pictureHoldRule(pictureHoldRequested, ');
    expect(main).toContain('const rule = this.holdRule;');
    expect(main).toContain('held: this.seaGuard !== undefined && this.holdRule !== undefined');
  });

  it('tells the sea\'s guard what this one has counted, less what its breaths let off, and draws at the smaller size of the two', () => {
    expect(main).toContain('{ leftOut: this.pictureGuard.lost - this.letOff }');
    const ratio = main.slice(main.indexOf('private pixelRatio()')).split('\n  }\n')[0];
    expect(ratio).toContain('Math.min(guardedPixelRatio(this.ownPixelRatio, this.seaGuard), this.ownPixelRatio * (this.pictureGuard?.scale ?? 1))');
  });

  it('passes the size that is handed over on to the sea\'s guard, after both were asked and before the canvas is made anew', () => {
    const frame = main.slice(main.indexOf('private guardFrame(')).split('\n  }\n')[0];
    const places = ['this.seaGuard?.frame(sample)', 'this.pictureGuard?.frame(sample', 'const given = this.pictureGuard?.handOver();', 'if (given !== undefined) this.seaGuard?.goOnFrom(given, timestamp);', 'this.resize()'].map((part) => frame.indexOf(part));
    expect(places).not.toContain(-1);
    expect(places).toEqual([...places].sort((a, b) => a - b));
  });
});

describe('the sizes', () => {
  it('a picture that fits keeps its size, one that takes twice the time gets about half the width', () => {
    expect(scaleFor(0.8 * SIXTY, SIXTY)).toBe(1);
    expect(scaleFor(PICTURE_GUARD.aim * SIXTY, SIXTY)).toBeCloseTo(1, 9);
    expect(scaleFor(3 * SIXTY, SIXTY)).toBe(PICTURE_GUARD.floor);
    // The size found makes the picture fit, by the same reckoning.
    for (const full of [16, 18, 21, 24]) {
      const scale = scaleFor(full, SIXTY), at = full * (1 - PICTURE_GUARD.areaShare + PICTURE_GUARD.areaShare * scale ** 2);
      expect(at).toBeLessThanOrEqual(PICTURE_GUARD.aim * SIXTY + 1e-9);
      expect(fullTime(at, scale)).toBeCloseTo(full, 9);
    }
  });
});

describe('the clock', () => {
  it('counts from the end of the picture before, where the card was still at that, and only pictures whose neighbour was timed', () => {
    let time = 0;
    const done = new Set<number>();
    let made = 0;
    const gl = { fenceSync: () => (made += 1) as unknown as WebGLSync, getSyncParameter: (sync: WebGLSync) => (done.has(sync as unknown as number) ? 2 : 0), deleteSync: () => undefined, flush: () => undefined,
      SYNC_GPU_COMMANDS_COMPLETE: 1, SYNC_STATUS: 1, SIGNALED: 2 } as unknown as ConstructorParameters<typeof PictureClock>[0];
    const clock = new PictureClock(gl, () => time);
    clock.drawn(true); // at 0, done at 20: nothing is known of the one before
    time = 16;
    clock.drawn(true); // at 16, done at 38: 18 ms
    time = 20; done.add(1); clock.look();
    expect(clock.take()).toEqual([]);
    time = 38; done.add(2); clock.look();
    expect(clock.take()).toEqual([18]);
    time = 50;
    clock.drawn(true); // at 50, done at 61: 11 ms
    time = 61; done.add(3); clock.look();
    expect(clock.take()).toEqual([11]);
    clock.drawn(false);
    time = 70;
    clock.drawn(true); // its neighbour wasn't timed
    time = 90; done.add(4); clock.look();
    expect(clock.take()).toEqual([]);
  });

  it('asks no more of a graphics context that was lost, and times the pictures of the next one', async () => {
    let time = 0, asked = 0, deleted = 0, lost = true;
    const gl = { fenceSync: () => ({}) as WebGLSync, getSyncParameter: () => { asked += 1; return lost ? null : 2; }, deleteSync: () => { deleted += 1; }, flush: () => undefined,
      SYNC_GPU_COMMANDS_COMPLETE: 1, SYNC_STATUS: 1, SIGNALED: 2 } as unknown as ConstructorParameters<typeof PictureClock>[0];
    const clock = new PictureClock(gl, () => time);
    clock.drawn(true);
    time = 16;
    clock.drawn(true);
    time = 900; clock.look();
    expect(deleted).toBe(0);
    time = 1001; clock.look();
    expect(deleted).toBe(2);
    expect(clock.take()).toEqual([]);
    const before = asked;
    await new Promise((done) => setTimeout(done, 20));
    expect(asked).toBe(before);
    lost = false;
    clock.drawn(true); time = 1010; clock.look();
    clock.drawn(true); time = 1022; clock.look();
    expect(clock.take()).toEqual([12]);
  });
});
