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
  /**
   * `?guardTry=late`: a trial's first frames are not counted this long, s. The change of size itself can lose the sea two or
   * three steps, and two in the trial's first second read as 0.967: a level that keeps up is given back, and held for `holdS`.
   */
  lateTrialS: 0.5,
  /** At or under this frame rate, a 60 fps cap changes nothing, so the cap's step is passed over going down. */
  capUselessFps: 65,
} as const;

/**
 * `?autoThirty=on`: the guard goes to 30 pictures a second at full size before it makes the picture much smaller, waits longer
 * after each step up that failed, and leaves the size alone when the processor is what holds the sea back.
 */
export const THIRTY_GUARD = {
  /** The size steps taken at the player's own limit before the limit of 30. */
  sizeStepsFirst: 2,
  /** Under this speed of the sea the guard goes straight to 30. */
  straightBelow: 0.7,
  /** The first wait after a failed step up is `holdS`; each more doubles it, to at most this, s. */
  longestHoldS: 600,
  /** A step up that is taken back within this long, s, has failed, for the wait. */
  shortUpS: 60,
  /** The worker's own work (without its wait for the card) for one picture, over the picture's time: above this it does not fit… */
  workOver: 0.9,
  /** …until it is under this again. Between the two the last reading stands. */
  workUnder: 0.8,
  /** The least steps read before the work is judged: a window's, of a sea at an eighth of real time. */
  leastWork: 15,
} as const;

/** `?guardFind=quick`: down by the card's own word, as far as it needs, and the width that was enough is remembered. */
export const QUICK_GUARD = {
  /** The card is full when most of the answers of this long, s, say so… */
  cardWindowS: 0.7,
  /** …and there are at least this many. */
  leastAnswers: 12,
  /** At 60 the pictures must also come at less than this share of their limit. */
  fullRate: 0.95,
  /** The steps the card's word alone may take while the sea still keeps up. (A ride held 1.00 with four of five answers late.) */
  cardOnlySteps: 1,
  /** The sea falls behind just now: under this speed over the last second. One picture lost in it reads 0.967. */
  behindNow: 0.95,
  /** The share of a picture's price that does not go with its size (RIDING-VIEW.md, "The picture's size"). */
  fixedPrice: 2 / 3,
  /** A level at which the sea kept up this long after a step down, s, has held: the next wave's step down goes there at once. */
  keptS: 3,
} as const;

/** `?guardFind=quick`: the levels found, by place (`SeaGuardSample.place`). */
export interface GuardMemory {
  load(place: string): SeaGuardLevel | undefined;
  save(place: string, level: SeaGuardLevel | undefined): void;
}

/** `?seaGuard=on`; anything else: off. */
export function seaGuardSwitch(search?: string): boolean {
  return devParam('seaGuard', search)?.trim().toLowerCase() === 'on';
}

/** `?guardTry=late` (docs/research/sea-step-2026-12-24, section 7): a step up is judged only `lateTrialS` after it; anything else: from the step itself. */
export function guardTrySwitch(search?: string): boolean {
  return devParam('guardTry', search)?.trim().toLowerCase() === 'late';
}

/** How the frame is drawn: whether a screen cap is held to 60 fps, and the render scale on the player's own. */
export interface SeaGuardLevel {
  cap60: boolean;
  scale: number;
  /** `?autoThirty=on`: at most 30 pictures a second. */
  cap30?: true;
}

/** One frame as the guard sees it: its wall time, ms, the sea's clock, s, and which sea it is (a new number per sea). */
export interface SeaGuardSample {
  wallMs: number;
  seaTime: number;
  sea: number;
  /**
   * The time of the pictures left out so far, s (`?pictureHold`). It counts as time the sea has lost, so a card that
   * only keeps the sea's pace by leaving pictures out reads as falling behind, and the sharpness gives way instead.
   */
  leftOut?: number;
  /** `?autoThirty=on`: all of the worker's own work for its last step, ms, without standing still for the card; and the sea seconds of a step. */
  work?: { ms: number; stepS: number };
  /** `?guardFind=quick`: whether the last picture was still unfinished on the card when this one began (undefined: not asked)… */
  late?: boolean;
  /** …and what a found level belongs to: the spot, the window and the settings. */
  place?: string;
}

export type SeaGuardEvent =
  | { kind: 'down' | 'up'; wallMs: number; from: number; to: number; level: SeaGuardLevel; speed?: number }
  | { kind: 'hold'; wallMs: number; until: number }
  | { kind: 'found' | 'recalled'; wallMs: number; level: SeaGuardLevel }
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

/** `?autoThirty=on`: the player's own, 60 for a screen cap, two size steps, then 30 at full size and every size step there. A player's 30 keeps today's. */
export function thirtyLadder(screenCap: boolean, playerThirty: boolean): SeaGuardLevel[] {
  if (playerThirty) return seaGuardLadder(false);
  const sizes = seaGuardLadder(screenCap);
  const first = sizes.slice(0, (screenCap ? 2 : 1) + THIRTY_GUARD.sizeStepsFirst);
  return [...first, ...seaGuardLadder(false).map(({ scale }) => ({ cap60: false, scale, cap30: true as const }))];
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
  private holdUntil = -Infinity;
  private paused = false;
  /** With `thirty`: steps up that failed since the last new sea or settings; when the last one was made; the worker's work for a picture over the last window. */
  private failures = 0;
  private lastUpAt = -Infinity;
  private works: { wall: number; ms: number }[] = [];
  private stepS = 1 / 60;
  private playerThirty = false;
  /** With `thirty`: whether the worker's own work is too much for a picture's time, so that no size of the picture helps. */
  processorSlow = false;
  /** With `memory`: the card's last answers; the steps taken on its word alone; the level that held last time, by its index; and whether a step down waits for its proof. */
  private answers: { wall: number; late: boolean }[] = [];
  private cardOnly = 0;
  private place?: string;
  private found?: number;
  private finding = false;
  /** The sea's speed over the window, as last read. */
  speed?: number;
  /** What the guard did, oldest first (the last `HISTORY` events): for the telemetry and the benches. */
  readonly history: SeaGuardEvent[] = [];

  /** `lateTry`: `?guardTry=late`; `thirty`: `?autoThirty=on`; `memory`: `?guardFind=quick`. */
  constructor(screenCap = false, private readonly lateTry = false, private readonly thirty = false, private readonly memory?: GuardMemory) {
    this.ladder = this.ladderFor(screenCap);
  }

  private ladderFor(screenCap: boolean): SeaGuardLevel[] {
    return this.thirty ? thirtyLadder(screenCap, this.playerThirty) : seaGuardLadder(screenCap);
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

  /**
   * The player's settings, whenever they are applied: whether they cap at the screen's rate. A change of settings
   * starts again from the player's own level. `playerThirty`: they cap at 30 already. Returns whether the level changed.
   */
  setPlayer(screenCap: boolean, wallMs = this.lastWall ?? 0, playerThirty = false): boolean {
    const changed = this.index !== 0;
    this.playerThirty = playerThirty;
    this.ladder = this.ladderFor(screenCap);
    this.freshWaits();
    this.forgetPlace();
    this.index = 0;
    this.holdUntil = -Infinity;
    this.lastUp = undefined;
    this.restart(wallMs, SEA_GUARD.gapSettleS);
    this.log({ kind: 'reset', wallMs });
    return changed;
  }

  private freshWaits(): void {
    this.failures = 0;
    this.lastUpAt = -Infinity;
    this.works = [];
    this.processorSlow = false;
  }

  /** The place is asked for again with the next frame. */
  private forgetPlace(): void {
    this.place = undefined;
    this.found = undefined;
    this.finding = false;
    this.cardOnly = 0;
  }

  /** Another place, and the level that held there. It only says how far the next step down goes: nothing is made smaller for it. */
  private recall(place: string, wallMs: number): void {
    this.forgetPlace();
    this.place = place;
    const level = this.memory!.load(place);
    const at = level ? this.ladder.findIndex((step) => step.cap60 === level.cap60 && step.cap30 === level.cap30 && Math.abs(step.scale - level.scale) < 1e-6) : -1;
    if (at < 1) return;
    this.found = at;
    this.log({ kind: 'recalled', wallMs, level: this.ladder[at] });
  }

  /** Back to the player's own level (online play, where the guard never runs). Returns whether the level changed. */
  reset(wallMs = this.lastWall ?? 0): boolean {
    const changed = this.index !== 0;
    this.forgetPlace();
    this.index = 0;
    this.holdUntil = -Infinity;
    this.lastUp = undefined;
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
    let changed = false;
    const jump = this.lastSeaTime === undefined ? 0 : seaTime - this.lastSeaTime;
    if (sea !== this.sea || jump < 0 || jump > SEA_GUARD.maxSeaJumpS) {
      this.sea = sea;
      this.paused = false;
      if (this.thirty) {
        this.freshWaits();
        this.holdUntil = -Infinity;
      }
      if (this.memory && this.index > 0) {
        // A new ride starts in calm water, and the width that held is one jump away: it starts at the player's own.
        this.index = 0;
        this.lastUp = undefined;
        this.holdUntil = -Infinity;
        this.finding = false;
        changed = true;
      }
      this.restart(wallMs, SEA_GUARD.newSeaIgnoreS);
      this.log({ kind: 'sea', wallMs });
    } else if (this.paused || (this.lastWall !== undefined && wallMs - this.lastWall > SEA_GUARD.gapMs)) {
      this.paused = false;
      this.restart(wallMs, SEA_GUARD.gapSettleS);
      this.log({ kind: 'gap', wallMs });
    }
    this.lastWall = wallMs;
    this.lastSeaTime = seaTime;
    if (this.memory && sample.place !== undefined && sample.place !== this.place) this.recall(sample.place, wallMs);
    const kept = seaTime - (sample.leftOut ?? 0);
    if (wallMs < this.ignoreUntil) return changed;
    if (this.thirty && jump > 0 && sample.work) this.readWork(wallMs, sample.work);
    if (this.windowFrom < this.ignoreUntil) this.windowFrom = wallMs;
    const last = this.points.at(-1);
    if (!last || kept !== last.sea) this.points.push({ wall: wallMs, sea: kept });
    this.frames.push(wallMs);
    const keepFrom = wallMs - SEA_GUARD.goodForS * 1000;
    while (this.points.length > 2 && this.points[1].wall <= keepFrom) this.points.shift();
    while (this.frames.length && this.frames[0] <= wallMs - SEA_GUARD.windowS * 1000) this.frames.shift();
    if (this.memory) {
      if (sample.late !== undefined) this.answers.push({ wall: wallMs, late: sample.late });
      while (this.answers.length && this.answers[0].wall <= wallMs - QUICK_GUARD.cardWindowS * 1000) this.answers.shift();
    }
    return this.judge(wallMs, kept);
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

  /** The time of a picture under a level's limit, ms (a screen's rate counts as 60: no step of the sea is shorter). */
  private pictureMs(level: SeaGuardLevel): number {
    return level.cap30 || this.playerThirty ? 1000 / 30 : 1000 / 60;
  }

  /**
   * Whether the worker's own work for one picture, the middle of the last window, fits the picture's time. One picture needs as
   * many steps as its time holds, so at 30 two steps of 1/60 s, or one of 1/30 s.
   */
  private readWork(wallMs: number, { ms, stepS }: { ms: number; stepS: number }): void {
    if (!(ms > 0) || !(stepS > 0)) return;
    this.stepS = stepS;
    this.works.push({ wall: wallMs, ms });
    while (this.works[0].wall <= wallMs - SEA_GUARD.windowS * 1000) this.works.shift();
    if (this.works.length < THIRTY_GUARD.leastWork) return;
    const share = this.workShare!;
    if (share > THIRTY_GUARD.workOver) this.processorSlow = true;
    else if (share < THIRTY_GUARD.workUnder) this.processorSlow = false;
  }

  /**
   * All of the worker's own work for one picture over the picture's time, the middle of the last window. The next water runs on the card
   * beside a part of it, so the water is not in it: near 1 the worker is never idle, and no size of the picture helps.
   */
  get workShare(): number | undefined {
    if (!this.works.length) return undefined;
    const sorted = this.works.map((work) => work.ms).sort((a, b) => a - b);
    const picture = this.pictureMs(this.level);
    return (sorted[sorted.length >> 1] * Math.max(1, picture / 1000 / this.stepS)) / picture;
  }

  /** With `thirty`, where a sea that falls behind sends the drawing; undefined: nowhere. */
  private thirtyDown(speed: number): number | undefined {
    const at30 = this.ladder.findIndex((level) => level.cap30);
    // The level at the lowest limit with the picture at full size.
    const full = at30 < 0 ? 0 : at30;
    if (this.processorSlow) return this.index === full ? undefined : full;
    if (this.index < full && speed < THIRTY_GUARD.straightBelow) return full;
    return this.index < this.ladder.length - 1 ? this.index + 1 : undefined;
  }

  /** With `memory`: whether most of the pictures of the last `cardWindowS` were unfinished when the next one began; undefined with too few answers. */
  private get cardLate(): boolean | undefined {
    const { answers } = this;
    return answers.length < QUICK_GUARD.leastAnswers ? undefined : 2 * answers.filter((answer) => answer.late).length > answers.length;
  }

  /** With `memory`: the card is full when they were, and at 60 only when the pictures come too seldom as well: a card that is a picture behind and keeps up needs no help. */
  private get cardFull(): boolean {
    if (!this.cardLate) return false;
    const { answers } = this, picture = this.pictureMs(this.level);
    return picture > 20 || (answers.length - 1) * picture < QUICK_GUARD.fullRate * (answers.at(-1)!.wall - answers[0].wall);
  }

  /**
   * With `memory`, how far down: a sea at the speed v needs a picture for v of its price, and a third of the price goes with the
   * pixels, so it is the first level that brings the price there. A lower limit of pictures comes before any more size.
   */
  private quickDown(first: number, speed: number): number {
    const price = ({ scale }: SeaGuardLevel) => QUICK_GUARD.fixedPrice + (1 - QUICK_GUARD.fixedPrice) * scale * scale;
    const { level } = this;
    const enough = Math.min(1, speed) * price(level);
    let to = first;
    while (to < this.ladder.length - 1) {
      const next = this.ladder[to];
      if (next.cap30 !== level.cap30 || next.cap60 !== level.cap60 || price(next) <= enough) break;
      to += 1;
    }
    return to;
  }

  /** With `memory`: a level after a step down that holds is the one for the next wave. */
  private remember(wallMs: number, speed: number): void {
    const keeps = speed >= SEA_GUARD.behindBelow && !this.cardFull;
    if (this.finding && keeps && (wallMs - this.lastChange) / 1000 >= QUICK_GUARD.keptS) {
      this.finding = false;
      // The step helped, so the card's word was true and counts again. Where it stays full beside a sea that keeps up, it does not, and the guard climbs back.
      this.cardOnly = 0;
      if (this.found === this.index || this.index === 0) return;
      this.found = this.index;
      if (this.place !== undefined) this.memory!.save(this.place, this.level);
      this.log({ kind: 'found', wallMs, level: this.level });
    }
  }

  private judge(wallMs: number, seaTime: number): boolean {
    const trial = this.lastUp !== undefined && (wallMs - this.lastUp) / 1000 <= SEA_GUARD.failedUpS;
    const speed = this.speedOver(wallMs, seaTime, SEA_GUARD.windowS, trial ? SEA_GUARD.trialWindowS : SEA_GUARD.minWindowS);
    this.speed = speed;
    if (this.memory && this.cardFull && !this.processorSlow && this.index < this.ladder.length - 1) {
      // The last second only, and from half a second on (after a first step a whole one): how far the sea falls behind just now says how many steps.
      const now = this.speedOver(wallMs, seaTime, 1, this.cardOnly ? 0.95 : SEA_GUARD.trialWindowS);
      if (now === undefined) return false;
      if (now < QUICK_GUARD.behindNow) this.cardOnly = 0;
      if (this.cardOnly < QUICK_GUARD.cardOnlySteps) {
        this.cardOnly += 1;
        this.stepDown(this.index + 1, wallMs, now, trial);
        return true;
      }
    }
    if (speed === undefined) return false;
    if (this.memory) this.remember(wallMs, speed);
    if (speed < SEA_GUARD.behindBelow) {
      this.behindSince ??= wallMs;
      this.lastBehind = wallMs;
    } else this.behindSince = undefined;
    const sinceChange = (wallMs - this.lastChange) / 1000;
    if (this.behindSince !== undefined && (wallMs - this.behindSince) / 1000 >= (trial ? SEA_GUARD.trialBehindForS : SEA_GUARD.behindForS)) {
      if (!this.thirty && this.index >= this.ladder.length - 1) return false;
      if (!trial && sinceChange < SEA_GUARD.stepGapS) return false;
      let next = this.thirty ? this.thirtyDown(speed) : this.index + 1;
      if (next === undefined) return false;
      if (this.memory && this.cardLate === false && this.ladder[next].scale < this.level.scale) {
        // The card is not what holds the sea back: only a lower limit of pictures may still help, at no less sharpness.
        next = this.ladder.findIndex((step, at) => at > this.index && step.scale >= this.level.scale);
        if (next < 0) return false;
      }
      this.stepDown(next, wallMs, speed, trial);
      return true;
    }
    if (this.index === 0 || wallMs < this.holdUntil || sinceChange < SEA_GUARD.goodForS) return false;
    if ((wallMs - this.lastBehind) / 1000 < SEA_GUARD.goodForS) return false;
    const good = this.speedOver(wallMs, seaTime, SEA_GUARD.goodForS, SEA_GUARD.goodForS - 0.05);
    if (good === undefined || good < SEA_GUARD.goodAtLeast) return false;
    // A processor that is too slow at 30 is too slow at 60: the limit stays.
    if (this.processorSlow && this.level.cap30 && !this.ladder[this.index - 1].cap30) return false;
    this.lastUp = wallMs;
    this.lastUpAt = wallMs;
    this.change('up', this.index - 1, wallMs, good);
    return true;
  }

  /** Down to the level `next`, or past it, and the wait after a step up that this undoes. */
  private stepDown(next: number, wallMs: number, speed: number, trial: boolean): void {
    let to = next;
    // A 60 fps cap changes nothing on frames already at 60 or under (a 60 Hz screen): pass over it to the scale.
    if (!this.level.cap60 && this.ladder[to].cap60 && this.ladder[to].scale === 1 && to < this.ladder.length - 1
      && this.frameRate(wallMs) <= SEA_GUARD.capUselessFps && !(this.memory && this.cardLate === false)) to += 1;
    // A step up that fails goes back to the level it came from: that one held in the same water, so it is the new one to remember.
    if (this.memory && to > this.index && !trial) to = this.found !== undefined && this.found > this.index ? Math.max(to, this.found) : this.quickDown(to, speed);
    // With `memory` every wave brings the picture down again: only a change of the limit counts as failed for so long.
    const long = this.thirty && !(this.memory && this.ladder[to].cap30 === this.level.cap30);
    const failed = long ? (wallMs - this.lastUpAt) / 1000 <= THIRTY_GUARD.shortUpS : trial;
    if (failed) {
      this.holdUntil = wallMs + (long ? Math.min(SEA_GUARD.holdS * 2 ** this.failures, THIRTY_GUARD.longestHoldS) : SEA_GUARD.holdS) * 1000;
      if (long) this.failures += 1;
      this.lastUpAt = -Infinity;
      this.log({ kind: 'hold', wallMs, until: this.holdUntil });
    }
    this.lastUp = undefined;
    this.finding = true;
    this.change('down', to, wallMs, speed);
  }

  private frameRate(wallMs: number): number {
    const first = this.frames[0];
    return first === undefined || wallMs <= first ? Infinity : (this.frames.length - 1) / ((wallMs - first) / 1000);
  }

  private change(kind: 'down' | 'up', to: number, wallMs: number, speed: number): void {
    const from = this.index;
    this.index = to;
    this.lastChange = wallMs;
    // The next decision reads the new level's frames only.
    this.restart(wallMs, kind === 'up' && this.lateTry ? SEA_GUARD.lateTrialS : 0);
    this.log({ kind, wallMs, from, to, level: this.level, speed: Number(speed.toFixed(3)) });
  }

  /**
   * The window starts again: nothing before `wallMs`, and nothing for `ignoreS` after it. An ignore already running
   * keeps its later end, so a gap's 1 s settle never shortens a new sea's 3 s (G7 README, finding 1).
   */
  private restart(wallMs: number, ignoreS: number): void {
    this.points = [];
    this.frames = [];
    this.answers = [];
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
    const cap = this.level.cap30 ? '30 fps' : this.level.cap60 ? '60 fps' : playerFps === 'screen' ? 'screen fps' : `${playerFps} fps`;
    const parts = [cap, `scale ${this.level.scale.toFixed(2)}`];
    if (this.speed !== undefined) parts.push(`sea ${this.speed.toFixed(2)}×`);
    if (this.processorSlow) parts.push('processor');
    if (this.found !== undefined) parts.push(`found ${this.ladder[this.found].scale.toFixed(2)}`);
    if (this.held(wallMs)) parts.push('held');
    return parts.join(' · ');
  }
}

/** The frame cap in force, ms (0: the screen's): the player's, or 60 fps (`?autoThirty=on`: 30) while the guard holds it down. */
export function guardedFrameInterval(playerInterval: number, guard: SeaGuard | undefined): number {
  if (guard?.level.cap30) return Math.max(playerInterval, 1000 / 30);
  return guard?.level.cap60 && playerInterval <= 0 ? 1000 / 60 : playerInterval;
}

/** The pixel ratio in force: the player's, times the guard's render scale. Without a guard, the player's unchanged. */
export function guardedPixelRatio(playerRatio: number, guard: SeaGuard | undefined): number {
  return guard ? playerRatio * guard.level.scale : playerRatio;
}
