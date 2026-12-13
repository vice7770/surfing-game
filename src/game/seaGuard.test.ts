import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { SEA_GUARD, SeaGuard, guardedFrameInterval, guardedPixelRatio, sameGuardLevel, seaGuardLabSwitch, seaGuardLadder, seaGuardSees, seaGuardSwitch, type SeaGuardLevel } from './seaGuard';

/**
 * A stand-in for the game's frame loop: frames at the screen's rate (60 under the guard's cap), and a sea whose clock
 * advances in whole 1/60 s steps at a speed that may depend on the level drawn, as the worker publishes it.
 */
class Rig {
  wall = 1000;
  sim = 50;
  sea = 1;
  /** Round G16b: the sea step's GPU wait each frame reports, ms (undefined: none reported). */
  gpuWait?: (level: SeaGuardLevel) => number;
  /** The sea's clock as the main thread saw it last. */
  shown?: number;
  readonly changes: { t: number; to: number; level: SeaGuardLevel }[] = [];

  constructor(readonly guard: SeaGuard, readonly screenHz = 120) {}

  get seaTime(): number {
    return Math.floor(this.sim * 60 + 1e-6) / 60;
  }

  /** Run `seconds` of frames, the sea at `speed(level, t)` of real time. */
  run(seconds: number, speed: (level: SeaGuardLevel, t: number) => number, lateSnapshots = false): void {
    const end = this.wall + seconds * 1000;
    let frame = 0;
    while (this.wall < end) {
      const hz = this.guard.level.cap60 ? Math.min(60, this.screenHz) : this.screenHz;
      const dt = 1000 / hz;
      this.wall += dt;
      this.sim += (speed(this.guard.level, this.wall / 1000) * dt) / 1000;
      frame += 1;
      // A late snapshot, now and then: the frame still shows the sea of the frame before.
      const late = lateSnapshots && frame % 7 === 0 && this.shown !== undefined;
      const seaTime = late ? this.shown! : this.seaTime;
      this.shown = seaTime;
      if (this.guard.frame({ wallMs: this.wall, seaTime, sea: this.sea, gpuWaitMs: this.gpuWait?.(this.guard.level) })) {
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

describe('round G16: the guard in the Wave Lab (?guardLab=on)', () => {
  const ride = { frozen: false, online: false, hidden: false, timeScale: 1, readsLab: false };

  it('reads the switch: on only', () => {
    expect(seaGuardLabSwitch('?seaGuard=on&guardLab=on')).toBe(true);
    expect(seaGuardLabSwitch('?guardLab=ON')).toBe(true);
    for (const search of ['', '?guardLab', '?guardLab=1', '?guardLab=off', '?guardlab=on', '?seaGuard=on']) expect(seaGuardLabSwitch(search), search).toBe(false);
  });

  it('without the switch, sees exactly what G7 saw: never the lab, never frozen, online, hidden or slow', () => {
    for (const frozen of [false, true]) for (const online of [false, true]) for (const hidden of [false, true])
      for (const timeScale of [1, 0.25]) for (const lab of [undefined, { paused: false, scale: 1 }, { paused: true, scale: 1 }, { paused: false, scale: 0.5 }]) {
        const g7 = !frozen && !online && lab === undefined && timeScale === 1 && !hidden;
        expect(seaGuardSees({ frozen, online, hidden, timeScale, lab, readsLab: false })).toBe(g7);
      }
  });

  it('with the switch, sees the lab only while its clock runs at full speed', () => {
    const on = { ...ride, readsLab: true };
    expect(seaGuardSees({ ...on, lab: { paused: false, scale: 1 } })).toBe(true);
    expect(seaGuardSees({ ...on, lab: { paused: true, scale: 1 } })).toBe(false);
    for (const scale of [0.1, 0.25, 0.5]) expect(seaGuardSees({ ...on, lab: { paused: false, scale } })).toBe(false);
    expect(seaGuardSees({ ...on, lab: { paused: false, scale: 1 }, hidden: true })).toBe(false);
    expect(seaGuardSees({ ...on, lab: { paused: false, scale: 1 }, frozen: true })).toBe(false);
    // A ride is seen as before.
    expect(seaGuardSees(on)).toBe(true);
  });

  it('tells two guards apart by the level they draw, no guard drawing the player\'s own', () => {
    const ride = new Rig(new SeaGuard(false), 60);
    const lab = new SeaGuard(false);
    expect(sameGuardLevel(ride.guard, lab)).toBe(true);
    expect(sameGuardLevel(undefined, lab)).toBe(true);
    ride.run(9, () => 0.5);
    expect(ride.guard.level.scale).toBeCloseTo(0.85);
    expect(sameGuardLevel(ride.guard, lab)).toBe(false);
    expect(sameGuardLevel(ride.guard, undefined)).toBe(false);
  });
});

describe('round G16: the slow lag step (lagStep, with ?guardLab=on)', () => {
  /** His camera on Ultra at Big, as measured: the sea at 0.985 at scale 0.85 and real time from 0.72 down; slow at full size. */
  const hisCamera = (level: SeaGuardLevel) => (level.scale > 0.9 ? 0.27 : level.scale > 0.8 ? 0.985 : 1);
  const steady = (at: number) => () => at;

  it('without it, G7 takes no step for a sea held at 0.98 (unchanged)', () => {
    const rig = new Rig(new SeaGuard(false), 60);
    rig.run(90, steady(0.98));
    expect(rig.changes).toEqual([]);
  });

  it('with it, a sea held at 0.98 steps down once its 20 s reading is in, and a sea at real time never steps', () => {
    const lagging = new Rig(new SeaGuard(false, { lagStep: true }), 60);
    lagging.run(24.5, (level) => (level.scale < 1 ? 1 : 0.98));
    expect(lagging.changes).toHaveLength(1);
    expect(lagging.changes[0].level.scale).toBeCloseTo(0.85);
    // The new sea's 3 s, then the 20 s reading.
    expect(lagging.changes[0].t - 1).toBeGreaterThan(22.9);
    const real = new Rig(new SeaGuard(false, { lagStep: true }), 60);
    real.run(120, steady(1));
    expect(real.changes).toEqual([]);
  });

  it('at his camera settles at the level that keeps real time, and a lagging step up holds 60 s', () => {
    const rig = new Rig(new SeaGuard(false, { lagStep: true }), 60);
    rig.run(180, hisCamera);
    const guard = rig.guard;
    expect(guard.level.scale).toBeCloseTo(0.7225);
    const ups = guard.history.filter((e) => e.kind === 'up');
    const holds = guard.history.filter((e) => e.kind === 'hold');
    // Each try at 0.85 lags, steps back within 25 s and holds 60 s: at most one try a minute after the first.
    expect(holds.length).toBeGreaterThanOrEqual(1);
    expect(ups.length).toBeLessThanOrEqual(3);
    const first = rig.changes.find((c) => c.level.scale < 0.75)!;
    // Settled: over the rest the sea loses under 1 % (one failed try a minute).
    const start = { wall: rig.wall, sim: rig.sim };
    rig.run(120, hisCamera);
    expect((rig.sim - start.sim) / ((rig.wall - start.wall) / 1000)).toBeGreaterThanOrEqual(0.99);
    expect(first.t).toBeLessThan(1 + 30);
  });

  it('backs off: each failed step up in a row doubles the hold, to 240 s, and the sea keeps 0.99 over ten minutes', () => {
    // The face camera on Ultra at Big, as measured: real time at 0.85, 0.43 at full size.
    const face = (level: SeaGuardLevel) => (level.scale > 0.9 ? 0.43 : 1);
    const run = (backoff: boolean) => {
      const rig = new Rig(new SeaGuard(false, { lagStep: true, backoff }), 60);
      rig.run(30, face);
      const start = { wall: rig.wall, sim: rig.sim };
      rig.run(600, face);
      const holds = rig.guard.history.filter((e) => e.kind === 'hold').map((e) => e.kind === 'hold' ? (e.until - e.wallMs) / 1000 : 0);
      return { rig, holds, speed: (rig.sim - start.sim) / ((rig.wall - start.wall) / 1000) };
    };
    const g7 = run(false);
    const g16 = run(true);
    expect(g7.holds.every((h) => Math.abs(h - 60) < 0.1)).toBe(true);
    expect(g16.holds.slice(0, 4).map((h) => Math.round(h))).toEqual([60, 120, 240, 240]);
    expect(g16.speed).toBeGreaterThan(g7.speed);
    expect(g16.speed).toBeGreaterThanOrEqual(0.995);
    expect(g16.rig.guard.level.scale).toBeCloseTo(0.85);
  });

  it('a step up that lasts starts the backoff again', () => {
    let cheap = false;
    const rig = new Rig(new SeaGuard(false, { lagStep: true, backoff: true, downSettle: true }), 60);
    const view = (level: SeaGuardLevel) => (cheap || level.scale < 0.9 ? 1 : 0.43);
    rig.run(200, view);
    const before = rig.guard.history.filter((e) => e.kind === 'hold').length;
    expect(before).toBeGreaterThanOrEqual(2);
    // The view gets cheaper: the next step up lasts, and the guard returns to the player's own.
    cheap = true;
    rig.run(300, view);
    expect(rig.guard.level.scale).toBe(1);
    // Costly again: the first failure holds 60 s, not the doubled hold.
    cheap = false;
    rig.run(30, view);
    const last = rig.guard.history.filter((e) => e.kind === 'hold').at(-1);
    expect(last && last.kind === 'hold' ? Math.round((last.until - last.wallMs) / 1000) : 0).toBe(60);
  });

  it('a fall behind 5-25 s after a step up (past G7\'s trial) also counts as that step failing', () => {
    // A view whose cost shows only after a few seconds at the higher level: 1.0 for 7 s after each step up, then 0.5.
    const rig = new Rig(new SeaGuard(false, { lagStep: true, backoff: true, downSettle: true }), 60);
    let upAt = -Infinity;
    rig.run(200, (level, t) => {
      const last = rig.guard.history.filter((e) => e.kind === 'up').at(-1);
      if (last) upAt = last.wallMs / 1000;
      return level.scale > 0.9 && t - upAt > 7 ? 0.5 : 1;
    });
    const ups = rig.guard.history.filter((e) => e.kind === 'up');
    const holds = rig.guard.history.filter((e) => e.kind === 'hold');
    expect(ups.length).toBeGreaterThanOrEqual(1);
    // Every step up was followed by a hold, so the tries are spaced by the backoff, not every 10 s.
    expect(holds.length).toBe(ups.length);
    expect(ups.length).toBeLessThanOrEqual(3);
  });

  it('waits 1.5 s after a step down, so the failed level\'s queued work is not read as a new fall (the cascade)', () => {
    // As measured in the game: after a step down the sea runs at 0.3 for 1.2 s (the GPU clears the failed level's
    // frames and the new targets are made), then keeps real time at any scale under 1.
    const make = (lagStep: boolean) => {
      const guard = new SeaGuard(false, { lagStep, backoff: lagStep, downSettle: lagStep });
      const rig = new Rig(guard, 60);
      rig.run(40, (level, t) => {
        const down = guard.history.filter((e) => e.kind === 'down').at(-1);
        if (down && t - down.wallMs / 1000 < 1.2) return 0.3;
        return level.scale > 0.9 ? 0.4 : 1;
      });
      // The lowest scale it reached (a failed retry from 0.85 back to 0.85 is not a cascade).
      return Math.min(...guard.history.flatMap((e) => (e.kind === 'down' ? [e.level.scale] : [])));
    };
    // G7 (unchanged) steps on to 0.72 on the backlog; G16 stays at 0.85.
    expect(make(false)).toBeLessThan(0.8);
    expect(make(true)).toBeCloseTo(0.85);
  });

  it('G16b: the gated lag step takes no step for a sea at 0.98 while the GPU has room, and steps when the drawing delays it', () => {
    const gated = () => new SeaGuard(false, { lagStep: true, backoff: true, downSettle: true, lagWaitGate: true });
    // The sea's own scatter: 0.98 with the sea step's wait at 5 ms (p95 under 10): no step in 90 s.
    const room = new Rig(gated(), 60);
    room.gpuWait = () => 5;
    room.run(90, () => 0.98);
    expect(room.changes).toEqual([]);
    // The drawing delays it: one step in four waits 14 ms (p95 over 10) at full size, none at 0.85.
    const busy = new Rig(gated(), 60);
    let n = 0;
    busy.gpuWait = (level) => (level.scale > 0.9 && (n += 1) % 4 === 0 ? 14 : 5);
    busy.run(33, (level) => (level.scale > 0.9 ? 0.98 : 1));
    expect(busy.changes).toHaveLength(1);
    expect(busy.changes[0].level.scale).toBeCloseTo(0.85);
    // No waits reported (a CPU sea): the lag step as G16's.
    const cpu = new Rig(gated(), 60);
    cpu.run(33, (level) => (level.scale > 0.9 ? 0.98 : 1));
    expect(cpu.changes).toHaveLength(1);
  });

  it('G16b: a failed step up far behind holds the longest backoff at once (his camera: 0.85 keeps time, full size reads 0.3)', () => {
    const his = (level: SeaGuardLevel) => (level.scale > 0.9 ? 0.3 : 1);
    const run = (farBehindHold: boolean) => {
      const rig = new Rig(new SeaGuard(false, { lagStep: true, backoff: true, downSettle: true, lagWaitGate: true, farBehindHold }), 60);
      rig.run(300, his);
      return rig.guard.history.filter((e) => e.kind === 'up' && e.level.scale > 0.9).length;
    };
    // G16's doubling retries full size 10 s after the first fall, then about 60 and 120 s after; the long hold at 60 s and
    // then not for 240 s.
    expect(run(false)).toBeGreaterThan(run(true));
    expect(run(true)).toBeLessThanOrEqual(2);
  });
});

describe('G16d: the far-behind bar (the lab guard)', () => {
  const lab = () => new SeaGuard(false, { lagStep: true, backoff: true, downSettle: true, lagWaitGate: true, farBehindBar: true });
  const upsInto = (rig: Rig, big: (level: SeaGuardLevel) => boolean, from = -Infinity, to = Infinity) =>
    rig.guard.history.filter((e) => e.kind === 'up' && big(e.level) && e.wallMs / 1000 >= from && e.wallMs / 1000 < to).length;
  const full = (level: SeaGuardLevel) => level.scale > 0.9;

  it('bars the size that read far behind for holdMaxS: no step up into it, then one retry', () => {
    const rig = new Rig(lab(), 60);
    rig.run(260, (level) => (full(level) ? 0.3 : 1));
    const bar = rig.guard.history.find((e) => e.kind === 'bar');
    expect(bar && bar.kind === 'bar' ? [bar.to, Math.round((bar.until - bar.wallMs) / 1000)] : []).toEqual([0, SEA_GUARD.holdMaxS]);
    const barFrom = bar!.wallMs / 1000;
    expect(upsInto(rig, full, -Infinity, barFrom + SEA_GUARD.holdMaxS)).toBe(0);
    expect(upsInto(rig, full, barFrom + SEA_GUARD.holdMaxS)).toBe(1);
    expect(rig.guard.describe(60, barFrom * 1000 + 1000)).toMatch(/barred$/);
  });

  it('still lets the sizes below the bar climb back, up to the one under it', () => {
    const rig = new Rig(lab(), 60);
    // His camera: full size reads 0.3; 0.85 reads 0.6 while the GPU clears (the cascade), then keeps time.
    let firstDown: number | undefined;
    rig.run(200, (level, t) => {
      if (full(level)) return 0.3;
      firstDown ??= t;
      return level.scale > 0.8 && t < firstDown + 8 ? 0.6 : 1;
    });
    const downs = rig.guard.history.filter((e) => e.kind === 'down');
    expect(downs.map((e) => e.kind === 'down' ? e.to : -1).slice(0, 2)).toEqual([1, 2]);
    // 0.72 back to 0.85 by G7's rules (10 s of good reading), long before the bar ends; never into full size.
    const up = rig.guard.history.find((e) => e.kind === 'up');
    expect(up && up.kind === 'up' ? up.to : -1).toBe(1);
    expect(up!.wallMs / 1000 - downs[1].wallMs / 1000).toBeLessThan(15);
    expect(upsInto(rig, full)).toBe(0);
    expect(rig.guard.step).toBe(1);
  });

  it('a new sea lifts the bar', () => {
    const rig = new Rig(lab(), 60);
    rig.run(30, (level) => (full(level) ? 0.3 : 1));
    expect(rig.guard.barredStep(rig.wall)).toBe(0);
    rig.sea = 2;
    const newSea = rig.wall / 1000;
    rig.run(30, () => 1);
    expect(rig.guard.barredStep(rig.wall)).toBeUndefined();
    expect(upsInto(rig, full, newSea)).toBe(1);
    expect(rig.guard.step).toBe(0);
  });

  it('new settings and a reset lift the bar', () => {
    for (const lift of [(g: SeaGuard, t: number) => g.setPlayer(false, t), (g: SeaGuard, t: number) => g.reset(t)]) {
      const rig = new Rig(lab(), 60);
      rig.run(30, (level) => (full(level) ? 0.3 : 1));
      expect(rig.guard.barredStep(rig.wall)).toBe(0);
      lift(rig.guard, rig.wall);
      expect(rig.guard.barredStep(rig.wall)).toBeUndefined();
      expect(rig.guard.step).toBe(0);
    }
  });

  it('without the switch nothing is barred (G7 and the ride guard unchanged)', () => {
    for (const guard of [new SeaGuard(false), new SeaGuard(false, { lagStep: true, backoff: true, downSettle: true, lagWaitGate: true, farBehindHold: true })]) {
      const rig = new Rig(guard, 60);
      rig.run(60, (level) => (full(level) ? 0.3 : 1));
      expect(guard.history.some((e) => e.kind === 'bar')).toBe(false);
    }
  });
});

describe('G16e: the 2 s rule bars the level it leaves (the lab guard)', () => {
  const lab = () => new SeaGuard(false, { lagStep: true, backoff: true, downSettle: true, lagWaitGate: true, farBehindBar: true, behindBar: true });
  const ups = (rig: Rig, to: number) => rig.guard.history.filter((e) => e.kind === 'up' && e.to === to);
  const bars = (rig: Rig) => rig.guard.history.flatMap((e) => (e.kind === 'bar' ? [{ to: e.to, at: e.wallMs / 1000, s: Math.round((e.until - e.wallMs) / 1000) }] : []));

  it('no retry inside 60 s after a fall on the 2 s rule (G7 retries after 10 s)', () => {
    // Full size keeps time; at t 20-25 s it reads 0.8 (behind, not far behind), then keeps time again.
    const speed = (level: SeaGuardLevel, t: number) => (level.scale > 0.9 && t > 20 && t < 25 ? 0.8 : 1);
    const rig = new Rig(lab(), 60);
    rig.run(120, speed);
    const [bar] = bars(rig);
    expect(bar).toMatchObject({ to: 0, s: SEA_GUARD.holdS });
    const [up] = ups(rig, 0);
    expect(up.wallMs / 1000 - bar.at).toBeGreaterThanOrEqual(SEA_GUARD.holdS);
    expect(up.wallMs / 1000 - bar.at).toBeLessThan(SEA_GUARD.holdS + 1);
    // G7 alone climbs back after about 10 s.
    const g7 = new Rig(new SeaGuard(false), 60);
    g7.run(120, speed);
    const [g7up] = ups(g7, 0);
    expect(g7up.wallMs / 1000 - bar.at).toBeLessThan(15);
  });

  it('each failed retry doubles the bar: 60, 120, 240 s', () => {
    // 0.85 keeps time; full size reads 0.8 for good (behind, not far behind).
    const rig = new Rig(lab(), 60);
    rig.run(400, (level) => (level.scale > 0.9 ? 0.8 : 1));
    expect(bars(rig).map((b) => [b.to, b.s])).toEqual([[0, 60], [0, 120], [0, 240]]);
    expect(ups(rig, 0)).toHaveLength(2);
  });

  it('a level below the bar still climbs back, up to the one under it', () => {
    // His camera: full size reads 0.3 (barred 240 s); 0.85 reads 0.8 for 6 s after it, then keeps time (barred 60 s);
    // 0.72 climbs to 0.85 once its bar ends, never into full size.
    const rig = new Rig(lab(), 60);
    let firstDown: number | undefined;
    rig.run(200, (level, t) => {
      if (level.scale > 0.9) return 0.3;
      firstDown ??= t;
      return level.scale > 0.8 && t < firstDown + 8 ? 0.8 : 1;
    });
    expect(bars(rig).map((b) => [b.to, b.s])).toEqual([[0, 240], [1, 60]]);
    const [up] = ups(rig, 1);
    expect(up.wallMs / 1000 - bars(rig)[1].at).toBeGreaterThanOrEqual(60);
    expect(ups(rig, 0)).toHaveLength(0);
    expect(rig.guard.step).toBe(1);
  });

  it('a new sea lifts the bar', () => {
    const rig = new Rig(lab(), 60);
    rig.run(30, (level, t) => (level.scale > 0.9 && t > 20 && t < 25 ? 0.8 : 1));
    expect(rig.guard.barredStep(rig.wall)).toBe(0);
    rig.sea = 2;
    const newSea = rig.wall / 1000;
    rig.run(20, () => 1);
    expect(rig.guard.barredStep(rig.wall)).toBeUndefined();
    expect(ups(rig, 0).filter((e) => e.wallMs / 1000 >= newSea)).toHaveLength(1);
  });

  it('the lag step bars nothing', () => {
    // Full size reads 0.98 with the GPU wait high: the lag step, no bar, and G7's retry.
    const rig = new Rig(lab(), 60);
    rig.gpuWait = (level) => (level.scale > 0.9 ? 14 : 5);
    rig.run(60, (level) => (level.scale > 0.9 ? 0.98 : 1));
    expect(rig.guard.history.some((e) => e.kind === 'down')).toBe(true);
    expect(bars(rig)).toHaveLength(0);
  });
});
