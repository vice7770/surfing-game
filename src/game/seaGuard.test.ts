import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { SEA_GUARD, SeaGuard, THIRTY_GUARD, guardTrySwitch, guardedFrameInterval, guardedPixelRatio, seaGuardLadder, seaGuardSwitch, thirtyLadder, type SeaGuardLevel } from './seaGuard';

/**
 * A stand-in for the game's frame loop: frames at the screen's rate (60 under the guard's cap), and a sea whose clock
 * advances in whole 1/60 s steps at a speed that may depend on the level drawn, as the worker publishes it.
 */
class Rig {
  wall = 1000;
  sim = 50;
  sea = 1;
  /** The sea's clock as the main thread saw it last. */
  shown?: number;
  readonly changes: { t: number; to: number; level: SeaGuardLevel }[] = [];

  /** The worker's own work for a step, ms (`?autoThirty=on`); none told by default. */
  work?: number | ((level: SeaGuardLevel) => number);

  constructor(readonly guard: SeaGuard, readonly screenHz = 120) {}

  get seaTime(): number {
    return Math.floor(this.sim * 60 + 1e-6) / 60;
  }

  /** Run `seconds` of frames, the sea at `speed(level, t)` of real time. */
  run(seconds: number, speed: (level: SeaGuardLevel, t: number) => number, lateSnapshots = false): void {
    const end = this.wall + seconds * 1000;
    let frame = 0;
    while (this.wall < end) {
      const hz = this.guard.level.cap30 ? 30 : this.guard.level.cap60 ? Math.min(60, this.screenHz) : this.screenHz;
      const dt = 1000 / hz;
      this.wall += dt;
      this.sim += (speed(this.guard.level, this.wall / 1000) * dt) / 1000;
      frame += 1;
      // A late snapshot, now and then: the frame still shows the sea of the frame before.
      const late = lateSnapshots && frame % 7 === 0 && this.shown !== undefined;
      const seaTime = late ? this.shown! : this.seaTime;
      this.shown = seaTime;
      if (this.guard.frame({ wallMs: this.wall, seaTime, sea: this.sea, ...(this.work === undefined ? {} : { work: { ms: typeof this.work === 'number' ? this.work : this.work(this.guard.level), stepS: 1 / 60 } }) })) {
        this.changes.push({ t: this.wall / 1000, to: this.guard.step, level: { ...this.guard.level } });
      }
    }
  }

  /** Frames that do not step the sea (a pause, a loading card): no samples, the sea's clock held. */
  idle(seconds: number): void {
    const end = this.wall + seconds * 1000;
    while (this.wall < end) {
      this.wall += 1000 / this.screenHz;
      this.guard.frame(undefined);
    }
  }
}

/** The sea of G6's 120 Hz case: 0.36 of real time at the screen's cap and full pixels, real time once capped or scaled. */
const g6Case = (level: SeaGuardLevel) => (level.cap60 || level.scale < 1 ? 1 : 0.36);

describe('the switch', () => {
  it('is on only for ?seaGuard=on', () => {
    expect(seaGuardSwitch('?seaGuard=on')).toBe(true);
    expect(seaGuardSwitch('?canyonWaves=true&seaGuard=ON')).toBe(true);
    for (const search of ['', '?seaGuard', '?seaGuard=1', '?seaGuard=off', '?seaguard=on', '?seaGuard=true']) expect(seaGuardSwitch(search), search).toBe(false);
  });

  it('off, the frame cap and the pixel ratio are the player\'s, unchanged', () => {
    for (const interval of [0, 1000 / 60, 1000 / 30]) expect(guardedFrameInterval(interval, undefined)).toBe(interval);
    for (const ratio of [0.75, 1, 1.75, 2.1875, 1.75 * 1.25]) expect(guardedPixelRatio(ratio, undefined)).toBe(ratio);
    // At the player's own level, on, the same numbers too.
    const guard = new SeaGuard(true);
    expect(guardedFrameInterval(0, guard)).toBe(0);
    expect(guardedPixelRatio(2.1875, guard)).toBe(2.1875);
  });

  it('is drawing only: nothing in the simulation, the rider or a room\'s config reads it', () => {
    // The guard's module imports only the dev switch reader, and the sea's config has no field for it.
    const source = readFileSync('src/game/seaGuard.ts', 'utf8');
    expect([...source.matchAll(/^import .* from '(.*)';$/gm)].map((match) => match[1])).toEqual(['../devTools']);
    for (const file of ['src/wave/SurfZoneSimulation.ts', 'src/wave/SurfZoneRunner.ts', 'src/game/PhysicalMode.ts', 'src/game/SurfZoneWorkerCore.ts', 'src/game/surfZoneWorker.ts', 'src/physics/RideSession.ts']) {
      expect(readFileSync(file, 'utf8'), file).not.toMatch(/seaGuard/i);
    }
  });
});

describe('the ladder', () => {
  it('drops a screen cap to 60 first, then the render scale by 0.85x, to a floor of half the player\'s', () => {
    const ladder = seaGuardLadder(true);
    expect(ladder[0]).toEqual({ cap60: false, scale: 1 });
    expect(ladder[1]).toEqual({ cap60: true, scale: 1 });
    expect(ladder.slice(2).map((level) => level.cap60)).toEqual(ladder.slice(2).map(() => true));
    const scales = ladder.slice(2).map((level) => level.scale);
    expect(scales[0]).toBeCloseTo(0.85, 12);
    expect(scales[1]).toBeCloseTo(0.7225, 12);
    expect(scales[2]).toBeCloseTo(0.614125, 12);
    expect(scales[3]).toBeCloseTo(0.52200625, 12);
    expect(scales.at(-1)).toBe(0.5);
    expect(scales).toHaveLength(5);
    for (const scale of scales) expect(scale).toBeGreaterThanOrEqual(SEA_GUARD.scaleFloor);
  });

  it('has no cap step for a player who caps at 60 or 30 already', () => {
    const ladder = seaGuardLadder(false);
    expect(ladder[0]).toEqual({ cap60: false, scale: 1 });
    expect(ladder[1].scale).toBeCloseTo(0.85, 12);
    expect(ladder.every((level) => !level.cap60)).toBe(true);
    expect(ladder).toHaveLength(6);
  });
});

describe('falling behind', () => {
  it('takes no step while the sea keeps real time, at 120 or 60 fps, with late snapshots now and then', () => {
    for (const hz of [120, 60]) {
      const rig = new Rig(new SeaGuard(hz === 120), hz);
      rig.run(120, () => 1, true);
      expect(rig.changes, `${hz} Hz`).toEqual([]);
      expect(rig.guard.speed).toBeGreaterThan(0.98);
    }
  });

  it('takes no step for a sea at 0.975 of real time, nor a 1.5 s dip to 0.95', () => {
    const rig = new Rig(new SeaGuard(true));
    rig.run(30, () => 0.975);
    rig.run(1.5, () => 0.95);
    rig.run(30, () => 1);
    expect(rig.changes).toEqual([]);
  });

  it('takes no step for one full stall of the sea\'s clock: the window starts after it as soon as its start leaves', () => {
    for (const stall of [0.25, 0.5, 1.5]) {
      const rig = new Rig(new SeaGuard(true));
      rig.run(10, () => 1);
      rig.run(stall, () => 0);
      rig.run(5, () => 1);
      expect(rig.changes, `${stall} s`).toEqual([]);
    }
  });

  it('does step for half a second at half speed: the 2 s window holds it under 0.97 for over 2 s (a known edge)', () => {
    const rig = new Rig(new SeaGuard(true));
    rig.run(10, () => 1);
    rig.run(0.5, () => 0.5);
    rig.run(5, () => 1);
    expect(rig.changes.map((change) => change.to)).toEqual([1]);
  });

  it('in G6\'s 120 Hz case drops the cap to 60 once, about 6 s into a ride, and stays while the sea keeps up', () => {
    const rig = new Rig(new SeaGuard(true));
    rig.run(16, g6Case);
    expect(rig.changes).toHaveLength(1);
    expect(rig.changes[0].level).toEqual({ cap60: true, scale: 1 });
    // 3 s of a new sea ignored, 1 s to fill the window, 2 s behind.
    const after = rig.changes[0].t - 1 - 1 / 120;
    expect(after).toBeGreaterThan(5.9);
    expect(after).toBeLessThan(6.2);
  });

  it('steps down in order, one step at a time and at least 2 s apart, and stops at the floor', () => {
    const rig = new Rig(new SeaGuard(true));
    rig.run(60, () => 0.5);
    expect(rig.changes.map((change) => change.to)).toEqual([1, 2, 3, 4, 5, 6]);
    expect(rig.changes[0].level).toEqual({ cap60: true, scale: 1 });
    expect(rig.changes.at(-1)!.level).toEqual({ cap60: true, scale: 0.5 });
    for (let i = 1; i < rig.changes.length; i += 1) expect(rig.changes[i].t - rig.changes[i - 1].t).toBeGreaterThanOrEqual(SEA_GUARD.stepGapS);
    expect(rig.guard.level.scale).toBe(0.5);
  });

  it('passes over the cap on frames already at 60 fps (a 60 Hz screen with the screen\'s cap)', () => {
    const rig = new Rig(new SeaGuard(true), 60);
    rig.run(16, (level) => (level.scale < 1 ? 1 : 0.6));
    expect(rig.changes).toHaveLength(1);
    expect(rig.changes[0].level.scale).toBeCloseTo(0.85, 12);
  });
});

describe('recovery', () => {
  it('steps back up after 10 s at real time, and a failed step up holds its level for 60 s', () => {
    const rig = new Rig(new SeaGuard(true));
    rig.run(100, g6Case);
    const [down, up, back, again] = rig.changes;
    expect(down.to).toBe(1);
    // 10 s of real time after the step down, then one step back to the player's own.
    expect(up.to).toBe(0);
    expect(up.t - down.t).toBeGreaterThanOrEqual(SEA_GUARD.goodForS);
    expect(up.t - down.t).toBeLessThan(SEA_GUARD.goodForS + 0.2);
    // The player's own falls behind again within 5 s: back down, and held.
    expect(back.to).toBe(1);
    expect(back.t - up.t).toBeLessThanOrEqual(SEA_GUARD.failedUpS);
    // A trial: half a second of data, half a second behind, and straight back.
    expect(back.t - up.t).toBeLessThan(SEA_GUARD.trialWindowS + SEA_GUARD.trialBehindForS + 0.1);
    expect(rig.guard.history.some((event) => event.kind === 'hold')).toBe(true);
    // Nothing more for the 60 s hold.
    expect(again === undefined || again.t - back.t >= SEA_GUARD.holdS).toBe(true);
    expect(rig.changes.filter((change) => change.t > back.t && change.t < back.t + SEA_GUARD.holdS)).toEqual([]);
    expect(rig.guard.held(rig.wall)).toBe(true);
  });

  it('after the hold, tries again (at most one step up and back down in any 60 s once settled)', () => {
    const rig = new Rig(new SeaGuard(true));
    rig.run(300, g6Case);
    const settled = rig.changes[0].t;
    for (let from = settled; from < rig.wall / 1000 - 60; from += 1) {
      const ups = rig.changes.filter((change) => change.t >= from && change.t < from + 60 && change.to < 1);
      expect(ups.length, `from ${from}`).toBeLessThanOrEqual(1);
    }
    expect(rig.changes.filter((change) => change.to === 0).length).toBeGreaterThanOrEqual(2);
  });

  it('keeps G6\'s 120 Hz case at 0.98 of real time or more over 60 s once settled, its one failed trial included', () => {
    const rig = new Rig(new SeaGuard(true));
    while (rig.changes.length === 0) rig.run(0.1, g6Case);
    const settled = { wall: rig.wall, sim: rig.sim };
    rig.run(60, g6Case);
    expect(rig.changes.filter((change) => change.to === 0)).toHaveLength(1);
    const speed = (rig.sim - settled.sim) / ((rig.wall - settled.wall) / 1000);
    expect(speed).toBeGreaterThanOrEqual(0.98);
    expect(speed).toBeLessThan(0.995);
  });

  it('climbs back to the player\'s own one step at a time once the sea keeps up at every level', () => {
    const rig = new Rig(new SeaGuard(true));
    let slow = true;
    rig.run(30, () => (slow ? 0.5 : 1));
    const lowest = rig.guard.step;
    expect(lowest).toBeGreaterThanOrEqual(3);
    slow = false;
    rig.run(12 * lowest, () => 1);
    const ups = rig.changes.filter((change) => change.t > 30 + 1);
    expect(ups.map((change) => change.to)).toEqual(Array.from({ length: lowest }, (_, i) => lowest - 1 - i));
    for (let i = 1; i < ups.length; i += 1) expect(ups[i].t - ups[i - 1].t).toBeGreaterThanOrEqual(SEA_GUARD.goodForS);
    expect(rig.guard.level).toEqual({ cap60: false, scale: 1 });
  });

  it('never steps above the player\'s settings', () => {
    const rig = new Rig(new SeaGuard(false), 60);
    rig.run(200, () => 1);
    expect(rig.guard.step).toBe(0);
    expect(rig.changes).toEqual([]);
  });
});

describe('what it ignores', () => {
  it('the first 3 s of a new sea, even far behind', () => {
    const rig = new Rig(new SeaGuard(true));
    rig.run(5.9, () => 0.2);
    expect(rig.changes).toEqual([]);
    rig.run(0.4, () => 0.2);
    expect(rig.changes).toHaveLength(1);
    // A new sea starts the count again.
    rig.sea = 2;
    rig.sim += 200;
    rig.run(5.9, () => 0.2);
    expect(rig.changes).toHaveLength(1);
  });

  it('a gap soon after a new sea keeps the new sea\'s 3 s: the first step about 6.0 s after the sea, not 4.4 s', () => {
    const rig = new Rig(new SeaGuard(true));
    const seaAt = rig.wall + 1000 / 120;
    rig.run(0.4, () => 0.37);
    // A frame gap over 250 ms, 0.4 s into the sea (the loading card or the first frames, as in every bench ride).
    rig.wall += 300;
    rig.run(10, () => 0.37);
    expect(rig.changes.length).toBeGreaterThan(0);
    const after = rig.changes[0].t - seaAt / 1000;
    expect(after).toBeGreaterThan(5.9);
    expect(after).toBeLessThan(6.2);
    expect(rig.guard.history.map((event) => event.kind).slice(0, 3)).toEqual(['sea', 'gap', 'down']);
  });

  it('a pause and a loading card, where the sea\'s clock holds', () => {
    const rig = new Rig(new SeaGuard(true));
    rig.run(10, () => 1);
    for (let i = 0; i < 5; i += 1) {
      rig.idle(4);
      rig.run(1.5, () => 1);
    }
    expect(rig.changes).toEqual([]);
  });

  it('a frame gap over 250 ms (a hidden tab, a stall) while the sea\'s clock catches up', () => {
    const rig = new Rig(new SeaGuard(true));
    rig.run(10, () => 1);
    for (let i = 0; i < 5; i += 1) {
      // 0.3–2 s with no frame, and the sea's clock held through it; then frames again, the clock catching up.
      rig.wall += 300 + i * 400;
      rig.run(0.2, () => 1.5);
      rig.run(3, () => 1);
    }
    expect(rig.changes).toEqual([]);
  });

  it('a sea-time jump or a step back, as a new sea', () => {
    const rig = new Rig(new SeaGuard(true));
    rig.run(10, () => 1);
    rig.sim += 30;
    rig.run(2.9, () => 0.3);
    rig.sim -= 5;
    rig.run(2.9, () => 0.3);
    expect(rig.changes).toEqual([]);
  });
});

describe('settings and online', () => {
  it('new player settings start again from their own level', () => {
    const rig = new Rig(new SeaGuard(true));
    rig.run(20, () => 0.5);
    expect(rig.guard.step).toBeGreaterThan(0);
    expect(rig.guard.setPlayer(false, rig.wall)).toBe(true);
    expect(rig.guard.level).toEqual({ cap60: false, scale: 1 });
    expect(rig.guard.setPlayer(false, rig.wall)).toBe(false);
  });

  it('reset (online) returns to the player\'s own level, and the next sea is watched afresh', () => {
    const rig = new Rig(new SeaGuard(true));
    rig.run(10, () => 0.5);
    expect(rig.guard.step).toBeGreaterThan(0);
    expect(rig.guard.reset(rig.wall)).toBe(true);
    expect(rig.guard.level).toEqual({ cap60: false, scale: 1 });
    // Online frames feed no samples; nothing changes however slow.
    rig.idle(30);
    expect(rig.guard.step).toBe(0);
  });

  it('shows one telemetry line: the cap, the scale, the sea\'s speed', () => {
    const rig = new Rig(new SeaGuard(true));
    expect(rig.guard.describe('screen')).toBe('screen fps · scale 1.00');
    rig.run(15, g6Case);
    expect(rig.guard.describe('screen')).toMatch(/^60 fps · scale 1\.00 · sea (0\.99|1\.00|1\.01)×$/);
    const plain = new Rig(new SeaGuard(false), 60);
    plain.run(9, () => 0.5);
    expect(plain.guard.describe(60)).toMatch(/^60 fps · scale 0\.85 · sea /);
  });
});

describe('going on from a size another guard has found', () => {
  const scales = seaGuardLadder(false).map(({ scale }) => scale);
  /** A guard at the player's 30 that has gone down to this level. */
  const at = (index: number, hz = 30) => {
    const rig = new Rig(new SeaGuard(false), hz);
    rig.run(5, () => 1);
    for (let i = 0; rig.guard.step < index && i < 600; i += 1) rig.run(0.1, () => 0.5);
    rig.run(3, () => 1);
    expect(rig.guard.step).toBe(index);
    return rig;
  };
  /** Runs at this speed until the guard is at another level, two minutes at most. The seconds it took. */
  const change = (rig: Rig, speed: number) => {
    const { wall, guard: { step } } = rig;
    while (rig.guard.step === step && rig.wall - wall < 120000) rig.run(0.05, () => speed);
    return (rig.wall - wall) / 1000;
  };

  it('goes to the level next to it in ratio, from every level, and never up', () => {
    // And close on both sides of where it goes over to the next: 92.20, 78.37, 66.61 and 56.62 %. The plain middle would be 92.50, 78.63, 66.83 and 56.81.
    const between = [92.1, 92.3, 78.3, 78.5, 66.5, 66.7, 56.5, 56.7];
    for (let from = 0; from < scales.length; from += 1) for (const scale of [...Array.from({ length: 51 }, (_, i) => 50 + i), ...between]) {
      const { guard, wall } = at(from), events = guard.history.length;
      const off = (index: number) => Math.abs(Math.log(scales[index] / (scale / 100)));
      const nearest = scales.map((_, index) => index).filter((index) => index >= from).reduce((best, index) => (off(index) < off(best) ? index : best));
      expect(guard.goOnFrom(scale / 100, wall), `${scale} % from ${from}`).toBe(nearest !== from);
      expect(guard.step, `${scale} % from ${from}`).toBe(nearest);
      expect(guard.history.slice(events)).toEqual(nearest === from ? [] : [{ kind: 'down', wallMs: wall, from, to: nearest, level: { cap60: false, scale: scales[nearest] } }]);
    }
  });

  it('steps up again after ten good seconds, one level', () => {
    // Called 120 times a second, to see it to the hundredth.
    const rig = at(0, 120);
    rig.guard.goOnFrom(0.58, rig.wall);
    expect(rig.guard.step).toBe(3);
    const from = rig.wall / 1000;
    rig.run(10.5, () => 1);
    expect(rig.changes.map(({ to }) => to)).toEqual([2]);
    expect(rig.changes[0].t - from).toBeGreaterThan(9.99);
  });

  it('reads the speed afresh: what was behind before it counts no more', () => {
    const rig = at(0);
    // Behind for nearly two seconds: a moment more, and it would step down by itself.
    for (let i = 0; (rig.guard.speed ?? 1) >= SEA_GUARD.behindBelow && i < 200; i += 1) rig.run(0.05, () => 0.8);
    rig.run(1.8, () => 0.8);
    expect(rig.guard.step).toBe(0);
    rig.guard.goOnFrom(0.72, rig.wall);
    expect([rig.guard.step, rig.guard.speed]).toEqual([2, undefined]);
    const from = rig.wall / 1000;
    rig.run(0.9, () => 0.8);
    expect(rig.guard.speed).toBeUndefined();
    rig.run(0.3, () => 0.8);
    expect(rig.guard.speed).toBeCloseTo(0.8, 1);
    rig.run(3, () => 0.8);
    // A second to read it and two behind, as after any step.
    expect(rig.changes.map(({ to }) => to)).toEqual([3]);
    expect(rig.changes[0].t - from).toBeGreaterThan(2.9);
  });

  it('where it is at that level already nothing begins anew', () => {
    const rig = at(2), { speed } = rig.guard;
    expect(speed).toBeGreaterThan(0.98);
    for (const scale of [0.7, 0.9, 1]) expect(rig.guard.goOnFrom(scale, rig.wall)).toBe(false);
    expect([rig.guard.step, rig.guard.speed]).toEqual([2, speed]);
  });

  it('a hold that runs stays, and the last step up is no trial any more', () => {
    const held = at(1);
    // Up after ten good seconds, and back at once: that level is held for a minute.
    change(held, 1);
    change(held, 0.5);
    expect(held.changes.slice(-2).map(({ to }) => to)).toEqual([0, 1]);
    expect(held.guard.held(held.wall)).toBe(true);
    const until = held.wall + 1000 * SEA_GUARD.holdS;
    held.guard.goOnFrom(0.6, held.wall);
    expect(held.guard.step).toBe(3);
    expect([held.guard.held(until - 100), held.guard.held(until + 100)]).toEqual([true, false]);
    // A step up, a hand-over two seconds later, and the sea behind: no trial, so no half second, and no hold.
    const tried = at(1);
    change(tried, 1);
    tried.run(2, () => 1);
    expect(tried.guard.step).toBe(0);
    tried.guard.goOnFrom(0.72, tried.wall);
    expect(change(tried, 0.5)).toBeGreaterThan(2.9);
    expect(tried.guard.step).toBe(3);
    expect(tried.guard.held(tried.wall)).toBe(false);
  });

  it('with the limit of 30 of its own neither: a step up that came before it has not failed', () => {
    const rig = new Rig(new SeaGuard(false, false, true), 60);
    rig.guard.setPlayer(false, 0, true);
    rig.run(4, () => 1);
    change(rig, 0.9);
    change(rig, 1);
    expect(rig.changes.map(({ to }) => to)).toEqual([1, 0]);
    // Within a minute of it, which would be a failure there.
    rig.run(2, () => 1);
    rig.guard.goOnFrom(0.72, rig.wall);
    change(rig, 0.9);
    expect(rig.guard.step).toBe(3);
    expect(rig.guard.held(rig.wall)).toBe(false);
  });

  it('a new sea\'s first three seconds stay out of it', () => {
    const rig = at(0);
    rig.sea += 1;
    rig.run(0.5, () => 0.5);
    rig.guard.goOnFrom(0.85, rig.wall);
    // Two and a half more of them, one to read and two behind.
    expect(change(rig, 0.5)).toBeGreaterThan(5.4);
    expect(rig.guard.step).toBe(2);
  });
});

describe('pictures left out (`?pictureHold`)', () => {
  /** A sea in real time drawn at 60 a second, with one picture in `every` left out while drawn at full sharpness. */
  const run = (guard: SeaGuard, seconds: number, every: number, counted: boolean) => {
    const steps: number[] = [];
    let leftOut = 0;
    for (let i = 1; i <= seconds * 60; i += 1) {
      if (guard.level.scale === 1 && i % every === 0) leftOut += 1 / 60;
      const sample = { wallMs: 1000 + i * (1000 / 60), seaTime: 50 + i / 60, sea: 1, ...(counted ? { leftOut } : {}) };
      if (guard.frame(sample)) steps.push(guard.step);
    }
    return steps;
  };

  it('count as time the sea lost: one in twenty lowers the sharpness, though the sea keeps real time', () => {
    expect(run(new SeaGuard(), 9, 20, true)).toEqual([1]);
    expect(run(new SeaGuard(), 9, 20, false)).toEqual([]);
  });

  it('are let pass at one in a hundred', () => {
    expect(run(new SeaGuard(), 30, 100, true)).toEqual([]);
  });

  it('do not read as a new sea', () => {
    const guard = new SeaGuard();
    run(guard, 9, 20, true);
    expect(guard.history.filter((event) => event.kind === 'sea')).toHaveLength(1);
  });
});

describe('?guardTry=late', () => {
  /** Down once at 60 Hz, then up: `lost` steps go missing `from` to `to` s after the step up, and the sea keeps time otherwise. */
  const tried = (late: boolean, from: number, to: number, lost: number) => {
    const rig = new Rig(new SeaGuard(false, late), 60);
    let up = Infinity;
    const speed = (level: SeaGuardLevel, t: number) => {
      if (rig.changes.length === 0) return 0.5;
      if (level.scale < 1) return 1;
      if (up === Infinity) up = t;
      return t - up >= from && t - up < to ? 1 - lost / 60 / (to - from) : 1;
    };
    rig.run(40, speed);
    const [, first, second] = rig.changes;
    return { up: first?.to, ended: second && second.t - first.t };
  };

  it('is on only for that word', () => {
    expect(guardTrySwitch('?seaGuard=on&guardTry=Late')).toBe(true);
    for (const search of ['', '?guardTry', '?guardTry=on', '?guardtry=late', '?seaGuard=on']) expect(guardTrySwitch(search), search).toBe(false);
  });

  it('keeps a level that lost three steps in the change and none after it, which today is given back at 1.0 s', () => {
    expect(tried(false, 0, 0.1, 3).ended).toBeCloseTo(1.0, 1);
    expect(tried(true, 0, 0.1, 3)).toEqual({ up: 0, ended: undefined });
  });

  it('gives back a level that keeps losing steps at most 0.6 s later than today', () => {
    for (const pace of [0.36, 0.5, 0.8, 0.9]) {
      const [today, late] = [false, true].map((on) => tried(on, 0, 100, (1 - pace) * 6000).ended!);
      expect(late, `${pace}`).toBeGreaterThan(today);
      expect(late - today, `${pace}`).toBeLessThanOrEqual(0.6);
    }
  });

  it('changes nothing until a step up', () => {
    const guards = [new Rig(new SeaGuard(true), 120), new Rig(new SeaGuard(true, true), 120)];
    for (const rig of guards) rig.run(30, () => 0.5);
    expect(guards[0].changes.length).toBeGreaterThan(3);
    expect(guards[1].guard.history).toEqual(guards[0].guard.history);
  });
});

// `?autoThirty=on` (docs/research/m1-30fps-2026-12-25/AUTO30.md).
describe('with the limit of 30', () => {
  const levels = (ladder: SeaGuardLevel[]) => ladder.map((level) => `${level.cap30 ? 30 : level.cap60 ? 60 : 'own'} ${level.scale.toFixed(2)}`);
  const rigAt60 = () => { const guard = new SeaGuard(false, false, true); return new Rig(guard, 60); };

  it('goes to 30 at full size after two size steps; a player at 30 keeps today\'s ladder', () => {
    expect(levels(thirtyLadder(false, false))).toEqual(['own 1.00', 'own 0.85', 'own 0.72', '30 1.00', '30 0.85', '30 0.72', '30 0.61', '30 0.52', '30 0.50']);
    expect(levels(thirtyLadder(true, false)).slice(0, 5)).toEqual(['own 1.00', '60 1.00', '60 0.85', '60 0.72', '30 1.00']);
    expect(thirtyLadder(false, true)).toEqual(seaGuardLadder(false));
  });

  it('draws at most 30 pictures a second there, never more than the player asked for', () => {
    const rig = rigAt60();
    rig.run(12, () => 0.5);
    expect(rig.guard.level.cap30).toBe(true);
    expect(guardedFrameInterval(1000 / 60, rig.guard)).toBeCloseTo(1000 / 30, 9);
    expect(guardedFrameInterval(0, rig.guard)).toBeCloseTo(1000 / 30, 9);
    expect(rig.guard.describe(60)).toMatch(/^30 fps/);
  });

  it('takes the size steps first for a sea a little slow, and goes straight to 30 for one under 0.7', () => {
    const little = rigAt60();
    little.run(16, (level) => (level.cap30 ? 1 : 0.9));
    expect(little.changes.map((change) => change.to)).toEqual([1, 2, 3]);
    const far = rigAt60();
    far.run(16, (level) => (level.cap30 ? 1 : 0.6));
    expect(far.changes.map((change) => change.to)).toEqual([3]);
    expect(far.guard.level).toEqual({ cap60: false, scale: 1, cap30: true });
  });

  it('waits 60 s after a step up that failed, then twice as long each time, to 10 minutes', () => {
    const rig = rigAt60();
    rig.run(3600, (level) => (level.cap30 ? 1 : 0.6));
    const ups = rig.changes.filter((change) => change.to === 2).map((change) => change.t);
    const waits = ups.slice(1).map((t, i) => Math.round((t - ups[i]) / 10) * 10);
    expect(waits.slice(0, 6)).toEqual([60, 120, 240, 480, 600, 600]);
  });

  it('counts a step up taken back within a minute as failed too', () => {
    const rig = rigAt60();
    let since = 0;
    // Each time the picture goes above 30 it keeps up for 20 s, then no more.
    rig.run(400, (level, t) => { if (level.cap30) since = t; return level.cap30 || t - since < 20 ? 1 : 0.6; });
    rig.run(1, () => 1);
    expect(rig.guard.history.filter((event) => event.kind === 'hold').length).toBeGreaterThanOrEqual(2);
  });

  it('starts the wait afresh with a new sea or new settings', () => {
    const slow = (level: SeaGuardLevel) => (level.cap30 ? 1 : 0.6);
    for (const change of [(rig: Rig) => { rig.sea += 1; }, (rig: Rig) => { rig.guard.setPlayer(false, rig.wall); }]) {
      const rig = rigAt60();
      rig.run(200, slow);
      expect(rig.guard.held(rig.wall)).toBe(true);
      change(rig);
      rig.run(0.1, slow);
      expect(rig.guard.held(rig.wall)).toBe(false);
      rig.run(40, slow);
      const hold = rig.guard.history.filter((event) => event.kind === 'hold').at(-1)!;
      expect(hold.kind === 'hold' && (hold.until - hold.wallMs) / 1000).toBeCloseTo(SEA_GUARD.holdS, 6);
    }
  });

  it('takes no size step when the worker\'s own work is too much, and gives back the ones it took', () => {
    const rig = rigAt60();
    rig.work = 17;
    rig.run(120, () => 0.75);
    expect(rig.guard.processorSlow).toBe(true);
    expect(rig.guard.level).toEqual({ cap60: false, scale: 1, cap30: true });
    expect(rig.changes.map((change) => change.to)).toEqual([3]);
    // At a player's 30: the card was slow first (three size steps), then the processor is.
    const thirty = new Rig(new SeaGuard(false, false, true), 30);
    thirty.guard.setPlayer(false, thirty.wall, true);
    thirty.work = 9;
    thirty.run(12, () => 0.75);
    expect(thirty.guard.level.scale).toBeLessThan(1);
    thirty.work = 17;
    thirty.run(8, () => 0.75);
    expect(thirty.guard.step).toBe(0);
    thirty.run(60, () => 0.75);
    expect(thirty.guard.step).toBe(0);
  });

  it('changes its mind about the processor only well under the mark, so it does not go to and fro', () => {
    const rig = rigAt60();
    rig.work = (THIRTY_GUARD.workOver + 0.02) * (1000 / 60);
    rig.run(10, () => 0.75);
    expect(rig.guard.processorSlow).toBe(true);
    rig.work = 0.85 * (1000 / 60);
    rig.run(10, () => 0.75);
    expect(rig.guard.processorSlow).toBe(true);
    rig.work = 0.7 * (1000 / 60);
    rig.run(10, () => 0.75);
    expect(rig.guard.processorSlow).toBe(false);
    expect(rig.guard.level.scale).toBeLessThan(1);
  });

  it('without the switch nothing of it: the worker\'s work told or not, the same steps at the same times', () => {
    const slow = (level: SeaGuardLevel, t: number) => (t % 40 < 25 ? 0.6 + 0.4 * (1 - level.scale) : 1);
    const plain = new Rig(new SeaGuard(false), 60);
    const told = new Rig(new SeaGuard(false), 60);
    told.work = 17;
    plain.run(400, slow);
    told.run(400, slow);
    expect(told.changes).toEqual(plain.changes);
    expect(plain.changes.length).toBeGreaterThan(5);
    expect(plain.changes.some((change) => change.level.cap30)).toBe(false);
    expect(plain.guard.history.filter((event) => event.kind === 'hold').every((event) => event.kind === 'hold' && Math.abs(event.until - event.wallMs - SEA_GUARD.holdS * 1000) < 1e-3)).toBe(true);
  });
});
