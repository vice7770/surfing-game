import { devParam } from '../devTools';

/**
 * Round G7's sea-first guard (docs/research/sea-guard/BRIEF.md), behind `?seaGuard=on`: the waves keep real time
 * whatever the drawing costs. The drawing and the WebGPU sea solver share the GPU (G6 README, "Why the sea slows at
 * 120 Hz"), so when the sea's clock falls behind the wall clock the guard lowers the drawing's work, one step at a
 * time: first a screen cap drops to 60, then the render scale steps down by 0.85× to a floor of half the player's
 * own. When the sea has kept real time for a while it steps back up, never above the player's settings.
 *
 * Pure: the frames' wall times and the sea's clock go in, the drawing level comes out. `src/main.ts` feeds it and
 * applies the level to its frame cap and pixel ratio only. It never touches the saved settings, the look switches,
 * the sea's detail, the solver or the physics, so the sea's and the rider's bytes are the same with it on or off.
 * Off by default; online rooms never run it.
 */
export const SEA_GUARD = {
  /** The sliding window the sea's speed is read over, s. */
  windowS: 2,
  /** The least data, s, the window needs after a restart before it reads a speed. */
  minWindowS: 1,
  /** A new sea (a ride, the menu's waves, a lesson) is ignored this long, s: it spins up. */
  newSeaIgnoreS: 3,
  /** A frame interval over this, ms, is a gap (a hidden tab, a stall): the window restarts. */
  gapMs: 250,
  /** After a gap or a pause, frames are ignored this long, s, while the sea's clock settles. */
  gapSettleS: 1,
  /** A sea-time jump over this between frames, s (or any step back), is a new sea. */
  maxSeaJumpS: 1,
  /** Falling behind: the window's speed under this… */
  behindBelow: 0.97,
  /** …for this long, s. */
  behindForS: 2,
  /** The least time between two steps, s. */
  stepGapS: 2,
  /** Each render scale step multiplies the scale by this. */
  scaleStep: 0.85,
  /** The render scale's floor, as a share of the player's own. */
  scaleFloor: 0.5,
  /** Recovered: the sea's speed over the last `goodForS` at least this… */
  goodAtLeast: 0.995,
  /** …over this long, s, with no step and no falling behind in it. */
  goodForS: 10,
  /** A fall behind within this long of a step up, s, means that step failed… */
  failedUpS: 5,
  /** …and the level it fell back to holds this long, s. */
  holdS: 60,
  /**
   * Within `failedUpS` of a step up, the step is a trial: the window reads after this much data, s, and a reading under
   * `behindBelow` for this long, s, steps straight back to the level that kept up, without waiting `stepGapS`. (The
   * builder's addition, G7 REGISTRATION.md: with the full 1 s + 2 s, a failed trial at 0.36 of real time costs about
   * 1.9 s of sea, which alone takes a 60 s sample under the brief's 0.98 pass line.)
   */
  trialWindowS: 0.5,
  trialBehindForS: 0.5,
  /** At or under this frame rate, a 60 fps cap changes nothing, so the cap's step is passed over going down. */
  capUselessFps: 65,
  /**
   * Round G16's slow lag (with `?guardLab=on` only): the sea's speed over this long, s, with no change in it… 20 s, not
   * 10: on High at his camera a 10 s reading of 0.989 on the lab's first visit cost a step it did not need (0.995 over 20 s).
   */
  lagWindowS: 20,
  /** …under this steps down too. G7's 2 s reading under 0.97 misses a level that keeps the sea at 0.97–0.99 for good. */
  lagBelow: 0.99,
  /**
   * A step down within this long of a step up, s, means that step failed: the level it fell back to holds `holdS`. Past
   * `lagWindowS`, so a lag step's first reading after a step up still counts against it.
   */
  lagFailedUpS: 25,
  /**
   * Round G16b (`lagWaitGate`): the lag step fires only when the sea step's wait for the GPU's result, p95 over the lag
   * window, is at least this, ms: the drawing is what delays the sea. With room on the GPU the wait is 4.5–6 ms (p95
   * 5–9.6 ms, High and Ultra, every camera at real time); his camera at 0.85 on Ultra, 0.985, had p95 11.9 ms.
   */
  lagWaitP95Ms: 10,
  /**
   * Round G16b (`farBehindHold`): a step down from a reading under this holds `holdS` before any retry, and a failed step
   * up from such a reading holds `holdMaxS` at once. Such a
   * level is plainly too costly for the view (his camera at full size on Ultra reads 0.3), and each retry of it costs
   * about 1 s of sea; G16's doubling (60, 120 s) still retried it twice in its first 2.5 minutes there.
   */
  farBehindBelow: 0.5,
  /**
   * Round G16's backoff (with `?guardLab=on` only): each failed step up in a row doubles the hold, to this at most, s.
   * A step up that lasts `lagFailedUpS`, a new sea or new settings start the count again. G7's one retry a minute costs
   * about 0.6 s of sea a minute at a level that cannot rise, which alone takes the sea to 0.99.
   */
  holdMaxS: 240,
  /**
   * Round G16 (`downSettle`, with `?guardLab=on` only): after a step down, the guard reads nothing for this long, s. The new render
   * scale's targets are made, and the GPU clears the frames and the sea step queued at the level that failed: in the
   * game both read as the sea behind and took a second step, and a third (G16 README, "the cascade").
   */
  downSettleS: 1.5,
} as const;

/**
 * How a guard judges: G7's, or with round G16's additions (`?guardLab=on`): the slow lag step (the lab's guard only:
 * in a ride the worker's own step, about 16.5 ms of the 16.7, holds the sea near 0.99 whatever the drawing), the retry
 * backoff and the settle after a step down (both guards).
 */
export interface SeaGuardOptions {
  lagStep?: boolean;
  backoff?: boolean;
  downSettle?: boolean;
  /** Round G16b: the lag step only when the GPU wait shows the drawing delays the sea (`SEA_GUARD.lagWaitP95Ms`). */
  lagWaitGate?: boolean;
  /** Round G16b: a failed step up far behind (`SEA_GUARD.farBehindBelow`) holds the longest backoff at once. */
  farBehindHold?: boolean;
  /**
   * Round G16d, in place of `farBehindHold`'s holds for a far-behind reading: the level that read under
   * `SEA_GUARD.farBehindBelow` is barred for `SEA_GUARD.holdMaxS`, and only it (and the levels above it). The levels below
   * still step back up by the usual rules, to the one under the bar. A new sea, new settings or a reset lift the bar.
   */
  farBehindBar?: boolean;
  /**
   * Round G16e (with `farBehindBar`): a level left on the 2 s rule (a reading under `SEA_GUARD.behindBelow`, not the lag
   * step) is barred too, for the backoff's hold: `holdS`, doubled for each failed retry in a row, to `holdMaxS`. It
   * replaces G7's retry after `goodForS` and its hold after a failed trial; the levels below still climb.
   */
  behindBar?: boolean;
}

/** `?seaGuard=on`; anything else: off. */
export function seaGuardSwitch(search?: string): boolean {
  return devParam('seaGuard', search)?.trim().toLowerCase() === 'on';
}

/**
 * `?guardLab=on` (round G16, docs/research/ultra-sea): with the guard on, it also reads the Wave Lab while the lab's
 * clock runs at full speed (not paused, no slow motion), with a level of the lab's own (`src/main.ts`), and the G16
 * judging of `SeaGuardOptions`. Without it the guard sees no frame in the lab, so the lab's
 * pulled-back camera, the game's costliest view, kept whatever level the last ride left. Anything else: off.
 */
export function seaGuardLabSwitch(search?: string): boolean {
  return devParam('guardLab', search)?.trim().toLowerCase() === 'on';
}

/** What decides whether the sea steps at real time on a frame, as the game's loop knows it. */
export interface SeaGuardScene {
  frozen: boolean;
  online: boolean;
  hidden: boolean;
  /** The game's own time scale (slow motion below 1). */
  timeScale: number;
  /** The Wave Lab is the scene, with its clock: paused, and its slow-motion scale. */
  lab?: { paused: boolean; scale: number };
  /** `?guardLab=on`. */
  readsLab: boolean;
}

/**
 * Whether the guard sees this frame. Never frozen, online, hidden or in slow motion. The Wave Lab only with
 * `?guardLab=on`, and only while its clock runs at full speed: then the sea's clock keeps the wall clock as on a ride.
 */
export function seaGuardSees(scene: SeaGuardScene): boolean {
  if (scene.frozen || scene.online || scene.hidden || scene.timeScale !== 1) return false;
  if (!scene.lab) return true;
  return scene.readsLab && !scene.lab.paused && scene.lab.scale === 1;
}

/** How the frame is drawn: whether a screen cap is held to 60 fps, and the render scale on the player's own. */
export interface SeaGuardLevel {
  cap60: boolean;
  scale: number;
}

/** One frame as the guard sees it: its wall time, ms, the sea's clock, s, and which sea it is (a new number per sea). */
export interface SeaGuardSample {
  wallMs: number;
  seaTime: number;
  sea: number;
  /**
   * Round G16b: the latest sea step's wait for the GPU's result, ms (the worker's `pipelineMs.deviceMap`), when it is
   * known. Only the lab's gated lag step reads it.
   */
  gpuWaitMs?: number;
}

export type SeaGuardEvent =
  | { kind: 'down' | 'up'; wallMs: number; from: number; to: number; level: SeaGuardLevel; speed?: number }
  | { kind: 'hold'; wallMs: number; until: number }
  /** G16d: no step up into the level `to` (or above it) before `until`. */
  | { kind: 'bar'; wallMs: number; until: number; to: number }
  | { kind: 'sea' | 'gap' | 'reset'; wallMs: number };

/** The ladder of levels for a player's settings: theirs first, then the cap, then each render scale step. */
export function seaGuardLadder(screenCap: boolean): SeaGuardLevel[] {
  const ladder: SeaGuardLevel[] = [{ cap60: false, scale: 1 }];
  if (screenCap) ladder.push({ cap60: true, scale: 1 });
  for (let scale = SEA_GUARD.scaleStep; ; scale *= SEA_GUARD.scaleStep) {
    const floored = Math.max(scale, SEA_GUARD.scaleFloor);
    ladder.push({ cap60: screenCap, scale: floored });
    if (floored <= SEA_GUARD.scaleFloor) break;
  }
  return ladder;
}

/** The longest history kept, events. */
const HISTORY = 200;

export class SeaGuard {
  private ladder: SeaGuardLevel[];
  private index = 0;
  /** The sea's clock as it advanced: each new value with the wall time it was first seen, ms. */
  private points: { wall: number; sea: number }[] = [];
  /** Frame times in the window, ms, for its frame rate. */
  private frames: number[] = [];
  private sea?: number;
  private lastWall?: number;
  private lastSeaTime?: number;
  private ignoreUntil = -Infinity;
  /** Frames since the last restart of the window start here, ms. */
  private windowFrom = -Infinity;
  private behindSince?: number;
  /** The last frame whose window read under `behindBelow`, ms. */
  private lastBehind = -Infinity;
  private lastChange = -Infinity;
  private lastUp?: number;
  /** The last step up, ms, kept past its trial for the lag step's failed-up rule (G16). */
  private lastUpAt?: number;
  private readonly lagStep: boolean;
  private readonly backoff: boolean;
  private readonly downSettle: boolean;
  private readonly lagWaitGate: boolean;
  private readonly farBehindHold: boolean;
  private readonly farBehindBar: boolean;
  private readonly behindBar: boolean;
  /** G16d/e: each barred level's end, ms; a step up into a level is barred while it or any level under it is. */
  private bars = new Map<number, number>();
  /** G16b: the sea steps' GPU waits over the lag window (wall ms, wait ms). */
  private waits: { wall: number; ms: number }[] = [];
  /** Failed steps up in a row (G16's backoff). */
  private failures = 0;
  private holdUntil = -Infinity;
  private paused = false;
  /** The sea's speed over the window, as last read. */
  speed?: number;
  /** What the guard did, oldest first (the last `HISTORY` events): for the telemetry and the benches. */
  readonly history: SeaGuardEvent[] = [];

  constructor(screenCap = false, options: SeaGuardOptions = {}) {
    this.ladder = seaGuardLadder(screenCap);
    this.lagStep = options.lagStep ?? false;
    this.backoff = options.backoff ?? false;
    this.downSettle = options.downSettle ?? false;
    this.lagWaitGate = options.lagWaitGate ?? false;
    this.farBehindHold = options.farBehindHold ?? false;
    this.farBehindBar = options.farBehindBar ?? false;
    this.behindBar = this.farBehindBar && (options.behindBar ?? false);
  }

  /** The level in force. */
  get level(): SeaGuardLevel {
    return this.ladder[this.index];
  }

  /** The level's place on the ladder: 0 is the player's own settings. */
  get step(): number {
    return this.index;
  }

  /** Whether a failed step up holds the level now. */
  held(wallMs: number): boolean {
    return wallMs < this.holdUntil;
  }

  /** G16d: the level barred from a step up now (the levels above it are barred too), or undefined. */
  barredStep(wallMs: number): number | undefined {
    let barred: number | undefined;
    for (const [level, until] of this.bars) if (wallMs < until && (barred === undefined || level > barred)) barred = level;
    return barred;
  }

  /**
   * The player's settings, whenever they are applied: whether they cap at the screen's rate. A change of settings
   * starts again from the player's own level. Returns whether the level changed.
   */
  setPlayer(screenCap: boolean, wallMs = this.lastWall ?? 0): boolean {
    const changed = this.index !== 0;
    this.ladder = seaGuardLadder(screenCap);
    this.index = 0;
    this.holdUntil = -Infinity;
    this.liftBar();
    this.lastUp = undefined;
    this.lastUpAt = undefined;
    this.failures = 0;
    this.restart(wallMs, SEA_GUARD.gapSettleS);
    this.log({ kind: 'reset', wallMs });
    return changed;
  }

  /** Back to the player's own level (online play, where the guard never runs). Returns whether the level changed. */
  reset(wallMs = this.lastWall ?? 0): boolean {
    const changed = this.index !== 0;
    this.index = 0;
    this.holdUntil = -Infinity;
    this.liftBar();
    this.lastUp = undefined;
    this.lastUpAt = undefined;
    this.failures = 0;
    this.paused = true;
    if (changed) this.log({ kind: 'reset', wallMs });
    return changed;
  }

  /**
   * One drawn frame: a sample while the sea steps at real time, or undefined on a frame where it does not (paused, a
   * loading card, the Wave Lab, slow motion, a held still frame, online). Returns whether the level changed.
   */
  frame(sample: SeaGuardSample | undefined): boolean {
    if (!sample) {
      this.paused = true;
      return false;
    }
    const { wallMs, seaTime, sea } = sample;
    if (!Number.isFinite(wallMs) || !Number.isFinite(seaTime)) return false;
    const jump = this.lastSeaTime === undefined ? 0 : seaTime - this.lastSeaTime;
    if (sea !== this.sea || jump < 0 || jump > SEA_GUARD.maxSeaJumpS) {
      this.sea = sea;
      this.failures = 0;
      this.liftBar();
      this.paused = false;
      this.restart(wallMs, SEA_GUARD.newSeaIgnoreS);
      this.log({ kind: 'sea', wallMs });
    } else if (this.paused || (this.lastWall !== undefined && wallMs - this.lastWall > SEA_GUARD.gapMs)) {
      this.paused = false;
      this.restart(wallMs, SEA_GUARD.gapSettleS);
      this.log({ kind: 'gap', wallMs });
    }
    this.lastWall = wallMs;
    this.lastSeaTime = seaTime;
    if (wallMs < this.ignoreUntil) return false;
    if (this.windowFrom < this.ignoreUntil) this.windowFrom = wallMs;
    const last = this.points.at(-1);
    if (!last || seaTime !== last.sea) {
      this.points.push({ wall: wallMs, sea: seaTime });
      if (this.lagWaitGate && sample.gpuWaitMs !== undefined && Number.isFinite(sample.gpuWaitMs)) this.waits.push({ wall: wallMs, ms: sample.gpuWaitMs });
    }
    this.frames.push(wallMs);
    const keepFrom = wallMs - (this.lagStep ? Math.max(SEA_GUARD.goodForS, SEA_GUARD.lagWindowS) : SEA_GUARD.goodForS) * 1000;
    while (this.points.length > 2 && this.points[1].wall <= keepFrom) this.points.shift();
    while (this.waits.length && this.waits[0].wall <= wallMs - SEA_GUARD.lagWindowS * 1000) this.waits.shift();
    while (this.frames.length && this.frames[0] <= wallMs - SEA_GUARD.windowS * 1000) this.frames.shift();
    return this.judge(wallMs, seaTime);
  }

  /** The sea's speed from `seconds` ago to now, with the clock's value now; undefined with less than `least` s of data. */
  private speedOver(wallMs: number, seaTime: number, seconds: number, least: number): number | undefined {
    if (wallMs - this.windowFrom < least * 1000) return undefined;
    const from = wallMs - seconds * 1000;
    // The first value first seen at or after the window's start.
    const start = this.points.find((point) => point.wall >= from);
    if (!start || wallMs - start.wall < least * 1000) return undefined;
    return (seaTime - start.sea) / ((wallMs - start.wall) / 1000);
  }

  private judge(wallMs: number, seaTime: number): boolean {
    // G16: a step up that has lasted is a success; the backoff's count starts again.
    if (this.lastUpAt !== undefined && (wallMs - this.lastUpAt) / 1000 > SEA_GUARD.lagFailedUpS) {
      this.lastUpAt = undefined;
      this.failures = 0;
    }
    const trial = this.lastUp !== undefined && (wallMs - this.lastUp) / 1000 <= SEA_GUARD.failedUpS;
    const speed = this.speedOver(wallMs, seaTime, SEA_GUARD.windowS, trial ? SEA_GUARD.trialWindowS : SEA_GUARD.minWindowS);
    this.speed = speed;
    if (speed === undefined) return false;
    if (speed < SEA_GUARD.behindBelow) {
      this.behindSince ??= wallMs;
      this.lastBehind = wallMs;
    } else this.behindSince = undefined;
    const sinceChange = (wallMs - this.lastChange) / 1000;
    if (this.behindSince !== undefined && (wallMs - this.behindSince) / 1000 >= (trial ? SEA_GUARD.trialBehindForS : SEA_GUARD.behindForS)) {
      if (this.index >= this.ladder.length - 1 || (!trial && sinceChange < SEA_GUARD.stepGapS)) return false;
      // G16 (lagStep): a fall behind within `lagFailedUpS` of a step up also means that step failed, not only in its trial.
      this.stepDown(wallMs, speed, trial || (this.lagStep && this.upFailedBy(wallMs)), true);
      return true;
    }
    // G16: a level that keeps the sea a little behind for good (0.97–0.99) steps down on the slower reading.
    if (this.lagStep && this.index < this.ladder.length - 1 && sinceChange >= SEA_GUARD.lagWindowS) {
      const lag = this.speedOver(wallMs, seaTime, SEA_GUARD.lagWindowS, SEA_GUARD.lagWindowS - 0.05);
      if (lag !== undefined && lag < SEA_GUARD.lagBelow && this.drawingDelays()) {
        this.stepDown(wallMs, lag, this.upFailedBy(wallMs));
        return true;
      }
    }
    if (this.index === 0 || wallMs < this.holdUntil || sinceChange < SEA_GUARD.goodForS) return false;
    // G16d: never up into a barred level.
    const barred = this.barredStep(wallMs);
    if (barred !== undefined && this.index - 1 <= barred) return false;
    if ((wallMs - this.lastBehind) / 1000 < SEA_GUARD.goodForS) return false;
    const good = this.speedOver(wallMs, seaTime, SEA_GUARD.goodForS, SEA_GUARD.goodForS - 0.05);
    if (good === undefined || good < SEA_GUARD.goodAtLeast) return false;
    this.lastUp = wallMs;
    this.lastUpAt = wallMs;
    this.change('up', this.index - 1, wallMs, good);
    return true;
  }

  /**
   * G16b: whether the GPU wait says the drawing delays the sea (p95 over the lag window at least `lagWaitP95Ms`).
   * Always true without the gate, and with no waits reported (a CPU sea).
   */
  private drawingDelays(): boolean {
    if (!this.lagWaitGate || this.waits.length < 10) return true;
    const sorted = this.waits.map((w) => w.ms).sort((a, b) => a - b);
    return sorted[Math.min(sorted.length - 1, Math.floor(0.95 * sorted.length))] >= SEA_GUARD.lagWaitP95Ms;
  }

  /** Whether a step down now means the last step up failed (G16: within `lagFailedUpS` of it). */
  private upFailedBy(wallMs: number): boolean {
    return this.lastUpAt !== undefined && (wallMs - this.lastUpAt) / 1000 <= SEA_GUARD.lagFailedUpS;
  }

  /** One step down the ladder; after a failed step up, the level it falls back to holds `holdS`. */
  private stepDown(wallMs: number, speed: number, failedUp: boolean, behindRule = false): void {
    let to = this.index + 1;
    // A 60 fps cap changes nothing on frames already at 60 or under (a 60 Hz screen): pass over it to the scale.
    if (!this.level.cap60 && this.ladder[to].cap60 && this.ladder[to].scale === 1 && to < this.ladder.length - 1
      && this.frameRate(wallMs) <= SEA_GUARD.capUselessFps) to += 1;
    const far = speed < SEA_GUARD.farBehindBelow;
    if (this.farBehindBar && (far || (this.behindBar && behindRule && speed < SEA_GUARD.behindBelow))) {
      // G16d: the level that read far behind is barred for `holdMaxS`, not the ones below it. G16e: one left on the 2 s
      // rule is barred for the backoff's hold (60 s, doubled per failed retry in a row). No other hold.
      if (failedUp) this.failures += 1;
      const barS = far ? SEA_GUARD.holdMaxS : Math.min(SEA_GUARD.holdMaxS, SEA_GUARD.holdS * 2 ** this.failures);
      const until = Math.max(this.bars.get(this.index) ?? -Infinity, wallMs + barS * 1000);
      this.bars.set(this.index, until);
      this.log({ kind: 'bar', wallMs, until, to: this.index });
      this.lastUp = undefined;
      this.lastUpAt = undefined;
      this.change('down', to, wallMs, speed);
      return;
    }
    if (!failedUp && this.farBehindHold && speed < SEA_GUARD.farBehindBelow && this.holdUntil < wallMs + SEA_GUARD.holdS * 1000) {
      // G16b: a level that reads far behind is not retried for `holdS`, as after a failed retry.
      this.holdUntil = wallMs + SEA_GUARD.holdS * 1000;
      this.log({ kind: 'hold', wallMs, until: this.holdUntil });
    }
    if (failedUp) {
      this.failures += 1;
      const doubled = this.backoff ? Math.min(SEA_GUARD.holdMaxS, SEA_GUARD.holdS * 2 ** (this.failures - 1)) : SEA_GUARD.holdS;
      const holdS = this.farBehindHold && speed < SEA_GUARD.farBehindBelow ? SEA_GUARD.holdMaxS : doubled;
      this.holdUntil = wallMs + holdS * 1000;
      this.log({ kind: 'hold', wallMs, until: this.holdUntil });
    }
    this.lastUp = undefined;
    this.lastUpAt = undefined;
    this.change('down', to, wallMs, speed);
  }

  private liftBar(): void {
    this.bars.clear();
  }

  private frameRate(wallMs: number): number {
    const first = this.frames[0];
    return first === undefined || wallMs <= first ? Infinity : (this.frames.length - 1) / ((wallMs - first) / 1000);
  }

  private change(kind: 'down' | 'up', to: number, wallMs: number, speed: number): void {
    const from = this.index;
    this.index = to;
    this.lastChange = wallMs;
    // The next decision reads the new level's frames only (G16: after a step down, once they have settled).
    this.restart(wallMs, kind === 'down' && this.downSettle ? SEA_GUARD.downSettleS : 0);
    this.log({ kind, wallMs, from, to, level: this.level, speed: Number(speed.toFixed(3)) });
  }

  /**
   * The window starts again: nothing before `wallMs`, and nothing for `ignoreS` after it. An ignore already running
   * keeps its later end, so a gap's 1 s settle never shortens a new sea's 3 s (G7 README, finding 1).
   */
  private restart(wallMs: number, ignoreS: number): void {
    this.points = [];
    this.frames = [];
    this.behindSince = undefined;
    this.lastBehind = -Infinity;
    this.speed = undefined;
    this.ignoreUntil = Math.max(this.ignoreUntil, wallMs + ignoreS * 1000);
    this.windowFrom = this.ignoreUntil > wallMs ? -Infinity : wallMs;
  }

  private log(event: SeaGuardEvent): void {
    this.history.push(event);
    if (this.history.length > HISTORY) this.history.shift();
  }

  /**
   * The telemetry's line, after "SEA GUARD": the frame cap and render scale drawn now, and the sea's speed. `screenCap`
   * and `playerFps` describe the player's own cap (the screen's rate, or 60 or 30).
   */
  describe(playerFps: number | 'screen', wallMs = this.lastWall ?? 0): string {
    const cap = this.level.cap60 ? '60 fps' : playerFps === 'screen' ? 'screen fps' : `${playerFps} fps`;
    const parts = [cap, `scale ${this.level.scale.toFixed(2)}`];
    if (this.speed !== undefined) parts.push(`sea ${this.speed.toFixed(2)}×`);
    if (this.held(wallMs)) parts.push('held');
    if (this.barredStep(wallMs) !== undefined) parts.push('barred');
    return parts.join(' · ');
  }
}

/** Whether two guards draw the same frame cap and render scale (no guard draws the player's own). */
export function sameGuardLevel(a: SeaGuard | undefined, b: SeaGuard | undefined): boolean {
  const left = a?.level ?? { cap60: false, scale: 1 };
  const right = b?.level ?? { cap60: false, scale: 1 };
  return left.cap60 === right.cap60 && left.scale === right.scale;
}

/** The frame cap in force, ms (0: the screen's): the player's, or 60 fps while the guard holds a screen cap down. */
export function guardedFrameInterval(playerInterval: number, guard: SeaGuard | undefined): number {
  return guard?.level.cap60 && playerInterval <= 0 ? 1000 / 60 : playerInterval;
}

/** The pixel ratio in force: the player's, times the guard's render scale. Without a guard, the player's unchanged. */
export function guardedPixelRatio(playerRatio: number, guard: SeaGuard | undefined): number {
  return guard ? playerRatio * guard.level.scale : playerRatio;
}
