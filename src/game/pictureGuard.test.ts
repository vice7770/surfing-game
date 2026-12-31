import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { LockedFrameCap } from './frameLimit';
import { StepClock } from './stepClock';
import { PICTURE_GUARD, PictureClock, PictureGuard, fullTime, pictureGuardSwitch, scaleFor, type PictureGuardEvent } from './pictureGuard';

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
