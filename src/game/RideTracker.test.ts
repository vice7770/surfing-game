import { describe, expect, it } from 'vitest';
import type { RideReport } from './rideAnalysis';
import { FALL_REASONS, MIN_RIDE_SECONDS, RideTracker, type RideFrame } from './RideTracker';

const STEP = 1 / 60;

/** Frames of `seconds` in `phase`, moving along x at `speed`, from where `from` left off. */
function frames(phase: RideFrame['phase'], seconds: number, speed: number, from: RideFrame, resets = from.resets): RideFrame[] {
  const out: RideFrame[] = [];
  let last = from;
  for (let i = 0; i < Math.round(seconds / STEP); i += 1) {
    last = { ...last, phase, speed, resets, seaTime: last.seaTime + STEP, x: last.x + speed * STEP };
    out.push(last);
  }
  return out;
}

const start: RideFrame = { phase: 'prone', speed: 1.5, resets: 0, seaTime: 100, x: 0, z: -40 };

function feed(tracker: RideTracker, sequence: RideFrame[]) {
  return sequence.map((frame) => tracker.update(frame)).filter((result) => result !== undefined);
}

describe('RideTracker', () => {
  it('keeps a completed run once when a new worker replaces the wave on retry', () => {
    const tracker = new RideTracker();
    const riding = frames('standing', 2, 4, start);
    feed(tracker, riding);
    expect(tracker.endForRetry()).toMatchObject({ outcome: 'ended', reason: 'ride.reason.retry', topSpeed: 4 });
    expect(tracker.endForRetry()).toBeUndefined();
    tracker.reset();
    expect(feed(tracker, [start, ...riding])).toHaveLength(0);
    expect(tracker.endForRetry()?.seconds).toBeCloseTo(2, 1);
  });

  it('measures a ride from standing until the lip knocks the rider off', () => {
    const tracker = new RideTracker();
    const paddling = frames('prone', 2, 1.5, start);
    const riding = frames('standing', 3, 4, paddling.at(-1)!);
    const fallen = { ...riding.at(-1)!, phase: 'fallen' as const, separation: 'impact' as const, seaTime: riding.at(-1)!.seaTime + STEP };
    const results = feed(tracker, [...paddling, ...riding, fallen]);
    expect(results).toHaveLength(1);
    const [ride] = results;
    expect(ride.outcome).toBe('wipeout');
    expect(ride.reason).toBe('ride.reason.impact');
    expect(ride.distance).toBeCloseTo(12, 0);
    expect(ride.topSpeed).toBe(4);
    expect(ride.seconds).toBeCloseTo(3, 1);
  });

  // P9: the worker reads each ride from its trace; its report ends the ride, once.
  describe('with the worker’s report', () => {
    const report = (id: number, end: RideReport['end']): RideReport & { id: number } => ({
      id, duration: 2.9, distance: 14, topSpeed: 5.2, meanSpeed: 4.8, pocketTime: 0.5, curlTime: 0, maneuvers: [], end, timeScale: 1,
    });

    it('ends a kicked-out ride with the report, and does not count the fall that follows as another', () => {
      const tracker = new RideTracker();
      const riding = frames('standing', 3, 5, start);
      const kicked = frames('standing', 1.5, 3, riding.at(-1)!).map((frame) => ({ ...frame, report: report(1, 'kicked out') }));
      const fallen = { ...kicked.at(-1)!, phase: 'fallen' as const, separation: 'balance' as const, seaTime: kicked.at(-1)!.seaTime + STEP };
      const results = feed(tracker, [...riding, ...kicked, fallen]);
      expect(results).toHaveLength(1);
      expect(results[0]).toMatchObject({ outcome: 'complete', reason: 'ride.reason.kickedOut', seconds: 2.9, distance: 14, topSpeed: 5.2 });
      expect(results[0].report?.end).toBe('kicked out');
    });

    it('names the worker’s other ends, and takes a fall both see as one ride', () => {
      for (const [end, reason] of [['wave died', 'ride.reason.waveDied'], ['lost the wave', 'ride.reason.lostWave']] as const) {
        const tracker = new RideTracker();
        const riding = frames('standing', 3, 5, start);
        const [result] = feed(tracker, [...riding, { ...riding.at(-1)!, seaTime: riding.at(-1)!.seaTime + STEP, report: report(1, end) }]);
        expect(result.reason).toBe(reason);
      }
      const tracker = new RideTracker();
      const riding = frames('standing', 3, 5, start);
      const fallen = { ...riding.at(-1)!, phase: 'fallen' as const, separation: 'impact' as const, seaTime: riding.at(-1)!.seaTime + STEP, report: report(1, 'fell') };
      const results = feed(tracker, [...riding, fallen, { ...fallen, seaTime: fallen.seaTime + STEP }]);
      expect(results).toHaveLength(1);
      expect(results[0]).toMatchObject({ outcome: 'wipeout', reason: 'ride.reason.impact' });
    });

    it('ignores a report from an earlier ride', () => {
      const tracker = new RideTracker();
      const stale = { ...start, report: report(4, 'wave died') };
      const riding = frames('standing', 3, 5, stale);
      const fallen = { ...riding.at(-1)!, phase: 'fallen' as const, separation: 'balance' as const, seaTime: riding.at(-1)!.seaTime + STEP };
      const [result] = feed(tracker, [stale, ...riding, fallen]);
      expect(result.reason).toBe('ride.reason.balance');
      expect(result.report).toBeUndefined();
    });

    it('records the slow motion a ride was played at', () => {
      const tracker = new RideTracker();
      const riding = frames('standing', 3, 5, { ...start, timeScale: 0.4 });
      const fallen = { ...riding.at(-1)!, phase: 'fallen' as const, separation: 'balance' as const, seaTime: riding.at(-1)!.seaTime + STEP };
      expect(feed(tracker, [...riding, fallen])[0].timeScale).toBe(0.4);
    });
  });

  it('calls a ride that leaves the surf zone complete, and one the player restarts ended', () => {
    const riding = frames('standing', 2, 5, start);
    const outOfWave = new RideTracker();
    const [complete] = feed(outOfWave, [...riding, { ...riding.at(-1)!, phase: 'prone', resets: 1 }]);
    expect(complete).toMatchObject({ outcome: 'complete', reason: 'ride.reason.outOfWave' });

    const restarted = new RideTracker();
    feed(restarted, riding);
    restarted.noteRetry();
    const [ended] = feed(restarted, [{ ...riding.at(-1)!, phase: 'prone', resets: 1 }]);
    expect(ended).toMatchObject({ outcome: 'ended', reason: 'ride.reason.retry' });
  });

  /**
   * The owner's ruling of 2026-11-19: a fall he **stood up for** is logged however short it was, because the
   * shortest stands are the ones he cannot explain; a pop-up that never stood is not, so the fifty-entry list does
   * not fill with aborted ones.
   */
  describe('a stand shorter than a ride', () => {
    const broke = { limit: 'posture' as const, across: false, speed: 4.1, steer: 0.6 };

    it('logs a fall of a fraction of a second, with what let go', () => {
      const tracker = new RideTracker();
      const riding = frames('standing', 0.4, 3, start);
      const [ride] = feed(tracker, [...riding, { ...riding.at(-1)!, phase: 'fallen' as const, separation: 'balance' as const, broke }]);
      expect(ride).toMatchObject({ outcome: 'wipeout', reason: 'ride.reason.balance' });
      expect(ride.seconds).toBeGreaterThan(0);
      expect(ride.seconds).toBeLessThan(MIN_RIDE_SECONDS);
      // The worker publishes no reading for a ride this short, and the fall does not depend on one.
      expect(ride.report).toBeUndefined();
      expect(ride.fall).toEqual(broke);
    });

    it('logs a stand of a single step that falls', () => {
      const tracker = new RideTracker();
      const stood = { ...start, phase: 'standing' as const, seaTime: start.seaTime + STEP };
      const fallen = { ...stood, phase: 'fallen' as const, separation: 'balance' as const, seaTime: stood.seaTime + STEP, broke };
      const [ride] = feed(tracker, [stood, fallen]);
      expect(ride.outcome).toBe('wipeout');
      // Measured to the separation, so a single-frame stand is a small number and not a bare zero.
      expect(ride.seconds).toBeCloseTo(STEP, 6);
    });

    it('does not log a short ride the rider was still standing at the end of', () => {
      const outOfWave = new RideTracker();
      const riding = frames('standing', 0.5, 3, start);
      expect(feed(outOfWave, [...riding, { ...riding.at(-1)!, phase: 'prone' as const, resets: 1 }])).toEqual([]);

      const restarted = new RideTracker();
      feed(restarted, riding);
      restarted.noteRetry();
      expect(feed(restarted, [{ ...riding.at(-1)!, phase: 'prone' as const, resets: 1 }])).toEqual([]);
    });

    /**
     * **A stand the page's frames stepped over.** The worker advances the sea in batches and the page reads one
     * snapshot per drawn frame, so a stand that began and fell inside one batch reaches the page only as the
     * worker's report — on a frame that already reads `fallen`. The report **is** the stand test: the analyzer
     * starts a ride only on a `standing` sample, so a failed pop-up produces no report at all.
     *
     * Reproduced on the merged code as `landing` then `fallen` carrying a new report of `end: 'fell'` and
     * `duration: 1/60`: both calls returned `undefined`, and the owner's shortest wipeout — the fall he most wants
     * explained — was never logged.
     */
    it('logs a fall the page’s frames stepped over, from the worker’s report', () => {
      const tracker = new RideTracker();
      const landing = { ...start, phase: 'landing' as const, seaTime: start.seaTime + STEP };
      const report = {
        id: 7, duration: STEP, distance: 0.07, topSpeed: 4.1, meanSpeed: 4.1, pocketTime: 0, curlTime: 0,
        maneuvers: [], end: 'fell' as const, timeScale: 1,
      };
      const fallen = { ...landing, phase: 'fallen' as const, separation: 'balance' as const, seaTime: landing.seaTime + STEP, broke, report };
      const results = feed(tracker, [landing, fallen]);
      expect(results).toHaveLength(1);
      expect(results[0]).toMatchObject({ outcome: 'wipeout', reason: 'ride.reason.balance', seconds: STEP, distance: 0.07, topSpeed: 4.1 });
      expect(results[0].fall).toEqual(broke);
      expect(results[0].report?.end).toBe('fell');
    });

    // The worker's report can land a few frames after the page saw the fall itself, so the fall the page already
    // logged must not be logged a second time when its report arrives.
    it('does not log the same fall twice when its report lands after it', () => {
      const tracker = new RideTracker();
      const riding = frames('standing', 0.4, 3, start);
      const fallen = { ...riding.at(-1)!, phase: 'fallen' as const, separation: 'balance' as const, seaTime: riding.at(-1)!.seaTime + STEP, broke };
      const report = {
        id: 7, duration: 0.4, distance: 1.2, topSpeed: 3, meanSpeed: 3, pocketTime: 0, curlTime: 0,
        maneuvers: [], end: 'fell' as const, timeScale: 1,
      };
      const late = { ...fallen, seaTime: fallen.seaTime + STEP, report };
      expect(feed(tracker, [...riding, fallen, late, { ...late, seaTime: late.seaTime + STEP }])).toHaveLength(1);
    });

    // A pop-up that never reads `standing` never begins a ride, so `wipeout` cannot be reached without a stand and
    // the outcome is the stand test. This is what makes the one-word gate above correct.
    it('never begins a ride without a stand, so a failed pop-up is not a short wipeout', () => {
      const tracker = new RideTracker();
      const push = frames('push', 0.4, 3, start);
      const landing = frames('landing', 0.3, 3, push.at(-1)!);
      expect(feed(tracker, [...push, ...landing, { ...landing.at(-1)!, phase: 'fallen' as const, separation: 'balance' as const, broke }])).toEqual([]);
    });
  });

  it('reports a finished ride once', () => {
    const tracker = new RideTracker();
    const riding = frames('standing', 2, 3, start);
    const fallen = { ...riding.at(-1)!, phase: 'fallen' as const, separation: 'balance' as const };
    expect(feed(tracker, [...riding, fallen, fallen, { ...fallen, seaTime: fallen.seaTime + 1 }])).toHaveLength(1);
  });
});

/**
 * **What let go, carried into the ride's summary** (the Logbook's fall readout). The runner latches it at the
 * separation (`SurfZoneStatus.ride.broke`) and holds it until the rider is back on the board; the tracker keeps the
 * latest one it saw during the ride and gives it only to a wipeout.
 */
describe('the fall on the ride it ended', () => {
  const broke = { limit: 'posture' as const, across: false, speed: 7.4, steer: -1 };

  it('carries what let go at the separation into the summary', () => {
    const tracker = new RideTracker();
    const riding = frames('standing', 2, 5, start);
    const fallen = { ...riding.at(-1)!, phase: 'fallen' as const, separation: 'balance' as const, broke };
    const [ride] = feed(tracker, [...riding, fallen]);
    expect(ride.fall).toEqual(broke);
    // A copy: the runner's latch keeps mutating, the logged ride must not.
    expect(ride.fall).not.toBe(broke);
  });

  it('gives no fall to a ride that ended with the rider still up', () => {
    const tracker = new RideTracker();
    // The latch is still showing the previous ride's fall while this one is ridden; a retry is not a fall.
    const riding = frames('standing', 2, 5, start).map((frame) => ({ ...frame, broke }));
    tracker.noteRetry();
    const [ended] = feed(tracker, [...riding, { ...riding.at(-1)!, phase: 'prone' as const, resets: 1 }]);
    expect(ended).toMatchObject({ outcome: 'ended', reason: 'ride.reason.retry' });
    expect(ended.fall).toBeUndefined();
  });

  it('never hands one ride the fall that ended the ride before', () => {
    const tracker = new RideTracker();
    const first = frames('standing', 2, 5, start);
    const firstFall = { ...first.at(-1)!, phase: 'fallen' as const, separation: 'balance' as const, broke };
    // Back on the board, the runner clears its latch, so the second ride's frames carry none.
    const back = frames('prone', 1, 2, firstFall).map((frame) => ({ ...frame, broke: undefined }));
    const second = frames('standing', 2, 5, back.at(-1)!);
    const secondFall = { ...second.at(-1)!, phase: 'fallen' as const, separation: 'balance' as const };
    const rides = feed(tracker, [...first, firstFall, ...back, ...second, secondFall]);
    expect(rides).toHaveLength(2);
    expect(rides[0].fall).toEqual(broke);
    expect(rides[1].fall).toBeUndefined();
  });
});

describe('hitting the reef (Teahupo\'o Reef, Part C)', () => {
  it('ends a ride that struck the reef "Hit the reef"', () => {
    expect(FALL_REASONS.reef).toBe('ride.reason.reef');
  });
});
