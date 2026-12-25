/**
 * The life of each metre of breaking crest, for the Canyon foam engine (`?foamEngine=on`, plan Q12, Q16 and Q20:
 * docs/superpowers/handoffs/2026-12-21-canyon-foam-engine.md; how it was measured: docs/research/foam-engine).
 *
 * Each solver column follows the jumps `BreakingPower` reads there, step by step, as *tracks*: one track a crest, from
 * its first white to its last lace. A track is found again by where its crest should have run to, never by the wave's id
 * or its seat in a table, so a new id on an old crest changes nothing. Its stage:
 *
 *   formation  the lip is thrown and falling: its share of what the breaking takes out of the wave is held in it. The rest is
 *              counted (`aloft`), and feeds the live foam at once where the foam starts at the crest (`foamStart`);
 *   impact     the lip has touched down (the spilling curl's own clock) and gives up what it held, once;
 *   rolling    the head rolls on for as long as the wave feeds it;
 *   collapse   the feed has stopped: the head settles and drifts with the surface water;
 *   lace       what is left of it, until it is gone.
 *
 * **The energy is counted once.** What a jump takes out of the wave passes through two stores, each metre's in J/m: the
 * *fast* one (the throw), which empties into the *slow* one (the rolling body), which empties into the lace. So
 * in = held + fast + slow + spent at every step, whatever the owner, the merges and the number of times it is drawn.
 * The stores say how long a crest rolls and when it is lace. What the live foam is made of is counted beside them
 * (`rolled`, `fallen`), and the page is handed no more than its `BreakLine` reads.
 *
 * It steps with the sea, never with the page, and reads only: nothing here is written to the water, the felt roller, the
 * board or the rider.
 */
import { LANDING_SHARE, SPILLING_CURL, impactTime } from '../SpillingCurl';
import type { BreakingPower } from './breakingPower';
import { STEEP_CLOCK, type FoamStart, type SteepStrip } from './foamStart';

export const FOAM_STAGE = { none: 0, formation: 1, impact: 2, rolling: 3, collapse: 4, lace: 5 } as const;
export type FoamStage = (typeof FOAM_STAGE)[keyof typeof FOAM_STAGE];

export const FOAM_SECTIONS = {
  /** Tracks a column holds at once. */
  perColumn: 8,
  /** The throw's time, s: the void under the lip fills in this long (`SPILLING_CURL.fillSeconds`). Also the impact stage's. */
  fast: SPILLING_CURL.fillSeconds,
  /**
   * A landed lip gives its energy to the live foam (`fallen`) with this e-folding time, s: half the throw's, so on average
   * as late as if it were given evenly over the throw, but hardest at the touch.
   */
  fall: SPILLING_CURL.fillSeconds / 2,
  /** The rolling body's time, s (P: to be set by eye with the head itself, part 2). */
  slow: 3,
  /** A crest is looked for this far from where it should be, m, and this much further a second it has not been seen, to `most`. */
  reach: 4,
  reachGrowth: 2,
  reachMost: 8,
  /**
   * The wave feeds a head while it gives it at least `feeds` of what the body loses each second (P); the feed has stopped
   * after `letGo` s of less. A collapsed head rolls again at `again` of it. (A crest's last runs up to the sand still
   * break in the solver's sense, at next to no loss: they are no rolling head.)
   */
  letGo: 0.3,
  feeds: 0.25,
  again: 0.5,
  /** Lace once the body is down to this share of its largest; gone at `gone` of it. */
  laceShare: 0.14,
  gone: 0.01,
  /** A gap this wide in an already broken crest closes without a landing of its own, m. */
  hole: 3,
  /** How fast a track takes up its crest's measured place and pace, 1/s (the highest breaking cell steps a row at a time). */
  follow: 5,
  /** What is drawn follows the track once more, this fast, 1/s: the crest still jerks 5 to 17 cm a step as its measured row changes. */
  steady: 4,
  /** A crest already broken when the window slides onto it has no landing to show, for this long after it slid, s. */
  entering: 2,
  /** Jumps weaker than this start no track, W/m (they are counted in `missed`). */
  least: 50,
} as const;

/** How long ago a crest is taken to have landed whose landing was never seen, s. */
export const LANDED_LONG_AGO = 60;

/** `FoamSections.write`'s floats a track: what `BreakLine` reads, and nothing else, for every state of the sea copies all of them to the page. */
export const FOAM_SECTION_STRIDE = 14;
export const FOAM_SECTION_FIELD = {
  /** Where its crest is and its stage, its pace, m/s, and the way it runs, a flat unit vector. */
  x: 0, z: 1, stage: 2, speed: 3, normalX: 4, normalZ: 5,
  /** Its number, and seconds since it formed. */
  id: 6, age: 7,
  /** What feeds its front (`foamStart`: from the landing, or from the first moment) and what its fallen lip gave since it formed, J/m, never less than before. */
  rolled: 8, fallen: 9,
  /** Where its lip lands ahead of its crest and the depth of the water it runs into, m; seconds from its landing (negative: to come). */
  landing: 10, ahead: 11, landed: 12,
  /** How far its crest stands over the water it runs into, m. */
  tall: 13,
} as const;

export type FoamEventKind = 'formation' | 'impact' | 'rolling' | 'collapse' | 'lace' | 'gone' | 'found' | 'joined' | 'split' | 'merged' | 'fed';

/** One change in a track's life. `tick` counts the engine's steps, `x` and `z` are world metres. */
export interface FoamEvent {
  tick: number; time: number; kind: FoamEventKind; id: number; x: number; z: number;
  /** J/m let into it so far, and seconds since it formed. */
  energy: number; age: number;
}

/** What the tracks need of the grid. */
export interface SectionGrid {
  readonly nx: number;
  readonly dx: number;
  readonly xCenters: ArrayLike<number>;
}

/** The spilling curl's columns (`SpillingCurl`), whose touchdown is the landing's clock. */
export interface LandingClock {
  readonly age: ArrayLike<number>;
  readonly wave: ArrayLike<number>;
  readonly impact: ArrayLike<number>;
  readonly crest: ArrayLike<number>;
  /** Where each column's lip lands, m ahead of its crest. */
  readonly landing?: ArrayLike<number>;
}

/** The front of the game's waves (`SpillingFront`): from when on the lip of a crest at z in a column falls, solver time; Infinity while it has no wave of its own yet, −Infinity where it says nothing. */
export interface LipFront {
  lipFrom(column: number, z: number, time: number): number;
}

const S = FOAM_SECTIONS.perColumn;
/** Events kept (the newest); `events.length` stays under it. */
const KEPT_EVENTS = 8192;

export class FoamSections {
  /** Steps taken since the last `reset`. */
  tick = 0;
  /** Write down every change in a track's life, for the tools and the tests; the game reads none of it. */
  logs = false;
  /** With `logs`: the latest events, oldest first, and how many there were in all. */
  readonly events: FoamEvent[] = [];
  eventCount = 0;
  /** Energy let into the tracks, and that of the jumps too weak for one, J over the window. */
  taken = 0;
  missed = 0;
  /** What the wave lost under a lip still in the air beyond the lip's own reading (`BreakingPower.lip`), and the part of it that fed the front at once; the rest makes no foam. */
  aloft = 0;
  early = 0;
  /** What tracks now gone had been let, J over the window: `taken` = `stored()` + `settled`, always. */
  settled = 0;
  /** What broken fronts and landed lips have given the live foam, J over the window. */
  foamed = 0;

  // One entry a track: column × perColumn + slot. `stage` none: a free seat.
  readonly stage: Uint8Array;
  readonly id: Int32Array;
  /** Where its crest is, or would be had it kept on, z, m, and its pace, m/s; where its foam lies. */
  readonly crest: Float64Array;
  readonly speed: Float64Array;
  readonly z: Float64Array;
  readonly formedAt: Float64Array;
  /** When its lip landed, solver time, NaN before. */
  readonly landedAt: Float64Array;
  readonly seenAt: Float64Array;
  private readonly fedAt: Float64Array;
  readonly held: Float64Array;
  readonly fast: Float64Array;
  readonly slow: Float64Array;
  readonly spent: Float64Array;
  private readonly peak: Float64Array;
  /** Its breaking cells' reach across shore when last seen, z, m. */
  private readonly from: Float64Array;
  private readonly to: Float64Array;
  /** Its place and pace as they are drawn. */
  private readonly drawnZ: Float64Array;
  private readonly drawnSpeed: Float64Array;
  /** How far its breaking face stands over still water, m: how long the lip falls on the very steep strip. */
  private readonly height: Float64Array;
  /** The live foam's account beside the stores: what a landed lip still has to give, what it and the rolling front gave, J/m. */
  readonly fall: Float64Array;
  readonly fallen: Float64Array;
  readonly rolled: Float64Array;
  /** Where its lip lands ahead of its crest, the depth it runs into, m, and when it lands or landed, solver time. */
  readonly landing: Float64Array;
  readonly ahead: Float64Array;
  readonly landsAt: Float64Array;
  /** 1 once the curl's clock has been read for it: from then on that reading holds, also in a step without one. */
  private readonly heard: Float64Array;
  /** How far its crest stands over that water, m. */
  readonly tall: Float64Array;
  private readonly arrays: (Float64Array | Int32Array | Uint8Array)[];

  /** When each column came into the window, solver time. */
  private readonly enteredAt: Float64Array;
  private windowX: number;
  private nextId = 1;
  private started = false;
  private readonly jumpOf = new Int32Array(S);
  private readonly trackOf: Int32Array;
  private readonly firstJump: Int32Array;
  private readonly nextJump: Int32Array;

  /** `starts`: when the foam starts, `steep`: where the reef's very steep strip is; without them, at the landing everywhere. */
  constructor(private readonly grid: SectionGrid, private readonly starts: FoamStart = 'landing', private readonly steep?: SteepStrip) {
    const size = grid.nx * S;
    const f = () => new Float64Array(size);
    this.stage = new Uint8Array(size);
    this.id = new Int32Array(size);
    this.crest = f(); this.speed = f(); this.z = f(); this.formedAt = f(); this.landedAt = f(); this.seenAt = f(); this.fedAt = f();
    this.held = f(); this.fast = f(); this.slow = f(); this.spent = f(); this.peak = f();
    this.from = f(); this.to = f(); this.height = f(); this.drawnZ = f(); this.drawnSpeed = f();
    this.fall = f(); this.fallen = f(); this.rolled = f(); this.landing = f(); this.ahead = f(); this.landsAt = f(); this.tall = f(); this.heard = f();
    this.arrays = [this.stage, this.id, this.crest, this.speed, this.z, this.formedAt, this.landedAt, this.seenAt, this.fedAt,
      this.held, this.fast, this.slow, this.spent, this.peak, this.from, this.to, this.height, this.drawnZ, this.drawnSpeed,
      this.fall, this.fallen, this.rolled, this.landing, this.ahead, this.landsAt, this.tall, this.heard];
    this.enteredAt = new Float64Array(grid.nx).fill(Number.NEGATIVE_INFINITY);
    this.trackOf = new Int32Array(grid.nx * S);
    this.firstJump = new Int32Array(grid.nx);
    this.nextJump = new Int32Array(grid.nx * S);
    this.windowX = grid.xCenters[0];
  }

  /** Forget everything: another sea. The crests already broken in it are taken up as rolling, without a landing. */
  reset(): void {
    for (const a of this.arrays) a.fill(0);
    this.enteredAt.fill(Number.NEGATIVE_INFINITY);
    this.windowX = this.grid.xCenters[0];
    this.events.length = 0;
    this.eventCount = 0;
    this.taken = this.missed = this.aloft = this.early = this.settled = this.foamed = 0;
    this.tick = 0;
    this.nextId = 1;
    this.started = false;
  }

  /**
   * One step of the sea, `dt` s to solver time `time`, after `power.read`. `celerity` is a new crest's pace, m/s;
   * `clock` the spilling curl's columns; `drift` the surface water's shoreward speed at (column, z), NaN on dry sand;
   * `front` the game's waves, whose lips the foam waits for.
   */
  update(time: number, dt: number, power: BreakingPower, celerity: number, clock?: LandingClock, drift?: (column: number, z: number) => number, front?: LipFront): void {
    if (!(dt > 0)) return;
    this.tick += 1;
    this.slide(time);
    const { nx, dx } = this.grid;
    const { firstJump, nextJump } = this;
    firstJump.fill(-1);
    for (let j = power.count - 1; j >= 0; j -= 1) {
      nextJump[j] = firstJump[power.column[j]];
      firstJump[power.column[j]] = j;
    }
    for (let column = 0; column < nx; column += 1) {
      const base = column * S;
      this.match(base, column, time, dt, power);
      for (let j = firstJump[column]; j >= 0; j = nextJump[j]) {
        if (this.trackOf[j] < 0) this.trackOf[j] = this.start(base, column, j, time, dt, power, celerity, clock);
        if (this.trackOf[j] < 0) this.missed += power.power[j] * dx * dt;
      }
      for (let k = base; k < base + S; k += 1) {
        if (this.stage[k] !== FOAM_STAGE.none) this.advance(k, column, this.jumpOf[k - base], time, dt, power, clock, drift, front);
      }
    }
    this.started = true;
  }

  /** Give each jump of the column the live track whose crest should be nearest, and join tracks that share one jump. */
  private match(base: number, column: number, time: number, dt: number, power: BreakingPower): void {
    const { stage, crest, speed, seenAt, landedAt, jumpOf, trackOf, firstJump, nextJump } = this;
    jumpOf.fill(-1);
    for (let j = firstJump[column]; j >= 0; j = nextJump[j]) trackOf[j] = -1;
    for (let k = base; k < base + S; k += 1) if (stage[k] !== FOAM_STAGE.none) crest[k] += speed[k] * dt;
    const reach = (k: number) => Math.min(FOAM_SECTIONS.reachMost, FOAM_SECTIONS.reach + FOAM_SECTIONS.reachGrowth * Math.max(0, time - dt - seenAt[k]));
    const follows = (k: number) => stage[k] !== FOAM_STAGE.none && stage[k] !== FOAM_STAGE.lace;
    for (;;) {
      let best = Number.POSITIVE_INFINITY;
      let track = -1;
      let jump = -1;
      for (let j = firstJump[column]; j >= 0; j = nextJump[j]) {
        if (trackOf[j] >= 0) continue;
        for (let k = base; k < base + S; k += 1) {
          if (!follows(k) || jumpOf[k - base] >= 0) continue;
          const off = Math.abs(power.z[j] - crest[k]);
          if (off <= reach(k) && off < best) { best = off; track = k; jump = j; }
        }
      }
      if (track < 0) break;
      trackOf[jump] = track;
      jumpOf[track - base] = jump;
    }
    // Two crests that have become one: the one that landed first (else formed first) goes on and takes the other's foam.
    for (let k = base; k < base + S; k += 1) {
      if (!follows(k) || jumpOf[k - base] >= 0) continue;
      for (let other = base; other < base + S; other += 1) {
        const jump = jumpOf[other - base];
        if (jump < 0 || Math.abs(power.z[jump] - crest[k]) > FOAM_SECTIONS.reach) continue;
        const landed = (t: number) => (landedAt[t] === landedAt[t] ? landedAt[t] : Number.POSITIVE_INFINITY);
        const older = landed(k) < landed(other) || (landed(k) === landed(other) && this.formedAt[k] < this.formedAt[other]);
        const keep = older ? k : other;
        const drop = older ? other : k;
        jumpOf[drop - base] = -1;
        jumpOf[keep - base] = jump;
        trackOf[jump] = keep;
        this.merge(keep, drop, column, time);
        break;
      }
    }
  }

  private merge(keep: number, drop: number, column: number, time: number): void {
    const { held, fast, slow, spent, peak, landedAt } = this;
    // What a lip still held when it ran into broken water goes into the body: that landing is not shown.
    if (landedAt[keep] === landedAt[keep]) slow[keep] += held[drop];
    else held[keep] += held[drop];
    // The live foam of both is made where the one that goes on is.
    this.fall[keep] += this.fall[drop] + (landedAt[keep] === landedAt[keep] ? held[drop] : 0);
    fast[keep] += fast[drop];
    slow[keep] += slow[drop];
    spent[keep] += spent[drop];
    peak[keep] = Math.max(peak[keep], peak[drop], slow[keep]);
    this.note('merged', drop, column, time);
    // Its energy has gone over: none of it settles here.
    held[drop] = fast[drop] = slow[drop] = spent[drop] = 0;
    this.clear(drop);
  }

  /** A track for jump `j`, which no track could take: returns its index, or −1 (too weak, or no seat). */
  private start(base: number, column: number, j: number, time: number, dt: number, power: BreakingPower, celerity: number, clock?: LandingClock): number {
    if (!(power.power[j] >= FOAM_SECTIONS.least)) return -1;
    let k = -1;
    for (let s = base; s < base + S && k < 0; s += 1) if (this.stage[s] === FOAM_STAGE.none) k = s;
    // No free seat: the faintest lace gives up its own.
    if (k < 0) {
      for (let s = base; s < base + S; s += 1) if (this.stage[s] === FOAM_STAGE.lace && (k < 0 || this.slow[s] < this.slow[k])) k = s;
      if (k < 0) return -1;
      this.note('gone', k, column, time);
      this.clear(k);
    }
    const at = power.z[j];
    this.id[k] = this.nextId++;
    this.crest[k] = this.z[k] = this.drawnZ[k] = at;
    this.speed[k] = this.drawnSpeed[k] = celerity;
    this.formedAt[k] = time - dt;
    this.seenAt[k] = this.fedAt[k] = time;
    this.landedAt[k] = Number.NaN;
    this.from[k] = power.from[j];
    this.to[k] = power.to[j];
    this.height[k] = power.rise[j];
    this.ahead[k] = power.ahead[j];
    this.tall[k] = power.tall[j];
    this.heard[k] = 0;
    this.landing[k] = LANDING_SHARE * this.fallsFrom(k, column);
    this.jumpOf[k - base] = j;
    // Already broken before this step? Then it rolls on, and no landing is shown for it.
    let landed = Number.NaN;
    let kind: FoamEventKind = 'formation';
    const parent = this.parent(base, k, at);
    const beside = parent < 0 ? this.besides(column, at) : Number.NaN;
    const before = parent < 0 ? this.spentOn(base, at) : -1;
    const since = this.clockSince(column, at, clock, this.clockShare(column, at));
    if (!this.started || time - this.enteredAt[column] < FOAM_SECTIONS.entering) {
      landed = time - LANDED_LONG_AGO;
      kind = 'found';
    } else if (parent >= 0) {
      landed = this.landedAt[parent];
      kind = 'split';
    } else if (beside === beside) {
      landed = beside;
      kind = 'joined';
    } else if (before >= 0) {
      landed = this.landedAt[before];
      kind = 'joined';
    } else if (since > 2 * dt) {
      landed = time - since;
      kind = 'joined';
    }
    this.landedAt[k] = landed;
    this.stage[k] = landed === landed ? FOAM_STAGE.rolling : FOAM_STAGE.formation;
    this.note(kind, k, column, time);
    return k;
  }

  /** The landed track in the column that a jump at z was part of a step ago (the crest has split across shore), or −1. */
  private parent(base: number, self: number, z: number): number {
    for (let k = base; k < base + S; k += 1) {
      if (k === self || this.jumpOf[k - base] < 0 || !(this.landedAt[k] === this.landedAt[k])) continue;
      if (z >= this.from[k] - 1 && z <= this.to[k] + 1) return k;
    }
    return -1;
  }

  /** The track whose lace the crest at z left behind it, still floating: this crest has landed already. Or −1. */
  private spentOn(base: number, z: number): number {
    for (let k = base; k < base + S; k += 1) {
      if (this.stage[k] === FOAM_STAGE.lace && this.landedAt[k] === this.landedAt[k] && Math.abs(this.crest[k] - z) <= FOAM_SECTIONS.reachMost) return k;
    }
    return -1;
  }

  /** When the crest landed that lies broken within `hole` m on both sides of this column at z; NaN when it does not. */
  private besides(column: number, z: number): number {
    const reach = Math.max(1, Math.round(FOAM_SECTIONS.hole / this.grid.dx));
    let left = Number.NaN;
    let right = Number.NaN;
    for (let d = 1; d <= reach; d += 1) {
      if (!(left === left)) left = this.landedNear(column - d, z);
      if (!(right === right)) right = this.landedNear(column + d, z);
    }
    return left === left && right === right ? Math.max(left, right) : Number.NaN;
  }

  private landedNear(column: number, z: number): number {
    if (column < 0 || column >= this.grid.nx) return Number.NaN;
    for (let k = column * S; k < (column + 1) * S; k += 1) {
      const stage = this.stage[k];
      if (stage !== FOAM_STAGE.impact && stage !== FOAM_STAGE.rolling) continue;
      if (Math.abs(this.crest[k] - z) <= FOAM_SECTIONS.reach) return this.landedAt[k];
    }
    return Number.NaN;
  }

  /** Seconds since the spilling curl on a crest at z touched down in the column (negative: still to come), its fall `share` as long as the curl's; NaN: no curl on it. */
  private clockSince(column: number, z: number, clock: LandingClock | undefined, share: number): number {
    if (!clock || !(clock.wave[column] >= 0) || !(Math.abs(clock.crest[column] - z) <= FOAM_SECTIONS.reachMost)) return Number.NaN;
    return clock.age[column] - clock.impact[column] * share;
  }

  /** How much of a crest at z in the column stands on the very steep strip, 0 to 1; nothing where the foam waits for the landing. */
  private steepAt(column: number, z: number): number {
    return this.starts === 'landing' || !this.steep ? 0 : Math.min(1, Math.max(0, this.steep(this.grid.xCenters[column], z)));
  }

  /** How long a lip falls there, as a share of the spilling curl's time. */
  private clockShare(column: number, z: number): number {
    return 1 - (1 - STEEP_CLOCK) * this.steepAt(column, z);
  }

  /**
   * How high the lip on a crest falls from, m, where the curl has no clock for it yet: the whole crest over the water it runs into. Not
   * over still water: a wave breaks first at its foot, down in the trough, and there a lip would land in the step it forms. The very
   * steep strip keeps that height: its foam starts at the crest and doesn't wait for a lip.
   */
  private fallsFrom(k: number, column: number): number {
    const steep = this.steepAt(column, this.crest[k]);
    return this.tall[k] * (1 - steep) + this.height[k] * steep;
  }

  private advance(k: number, column: number, jump: number, time: number, dt: number, power: BreakingPower, clock: LandingClock | undefined, drift?: (column: number, z: number) => number, front?: LipFront): void {
    const { stage, held, fast, slow, spent, peak, crest, speed, landedAt, seenAt, z } = this;
    let p = 0;
    if (jump >= 0) {
      // A lip in the air takes up the lip's own reading. What the wave loses beyond it is counted, and feeds the front already where the foam starts at the crest.
      const falls = stage[k] === FOAM_STAGE.formation;
      p = falls ? power.lip[jump] : power.power[jump];
      if (falls) {
        const rest = (power.power[jump] - p) * dt;
        this.aloft += rest * this.grid.dx;
        const early = Math.max(0, rest) * (this.starts === 'crest' ? 1 : this.steepAt(column, power.z[jump]));
        this.rolled[k] += early;
        this.early += early * this.grid.dx;
        this.foamed += early * this.grid.dx;
      }
      // The crest's place and pace, followed smoothly: the measured one steps from row to row.
      const w = FOAM_SECTIONS.follow * dt;
      const off = power.z[jump] - crest[k];
      crest[k] += Math.min(1, 2 * w) * off;
      speed[k] = Math.max(0, speed[k] + Math.min(1, w * w) * (off / dt));
      seenAt[k] = time;
      this.from[k] = power.from[jump];
      this.to[k] = power.to[jump];
      const ease = Math.min(1, w);
      this.height[k] += ease * (power.rise[jump] - this.height[k]);
      this.ahead[k] += ease * (power.ahead[jump] - this.ahead[k]);
      this.tall[k] += ease * (power.tall[jump] - this.tall[k]);
      this.taken += p * dt * this.grid.dx;
    }
    const loss = slow[k] / FOAM_SECTIONS.slow;
    // Under a lip in the air the whole crest feeds it: the lip's own reading is nothing while only the foot breaks, down in the trough.
    const feed = jump >= 0 && stage[k] === FOAM_STAGE.formation ? power.power[jump] : p;
    if (feed > 0 && feed >= FOAM_SECTIONS.feeds * loss) this.fedAt[k] = time;
    const fed = time - this.fedAt[k] <= FOAM_SECTIONS.letGo;
    if (stage[k] === FOAM_STAGE.formation) {
      held[k] += p * dt;
      const share = this.clockShare(column, crest[k]);
      const since = this.clockSince(column, crest[k], clock, share);
      const falls = impactTime(this.fallsFrom(k, column)) * share;
      if (since === since) {
        this.heard[k] = this.steepAt(column, crest[k]) > 0 ? 0 : 1;
        this.landing[k] = clock!.landing ? clock!.landing[column] : LANDING_SHARE * this.fallsFrom(k, column);
        this.landsAt[k] = time - since;
      } else if (!this.heard[k]) {
        this.landing[k] = LANDING_SHARE * this.fallsFrom(k, column);
        // Not before its own wave's front has come: a crest that breaks weakly ahead of it waits for its lip, and settles as lace if none comes.
        // The very steep strip asks nobody: its foam starts at the crest.
        const waits = front !== undefined && this.steepAt(column, crest[k]) === 0;
        const from = waits ? Math.max(this.formedAt[k], front.lipFrom(column, crest[k], time)) : this.formedAt[k];
        this.landsAt[k] = from <= time ? from + falls : time + dt;
      }
      // A lip seen falling comes down, with what it holds, also where the wave has stopped breaking behind it.
      if (!fed && !this.heard[k]) {
        // It never landed: the little it held settles as lace. If the crest breaks there again, that is a new stretch, which waits for its own lip.
        slow[k] += held[k];
        this.fall[k] += held[k];
        held[k] = 0;
        this.enter(k, FOAM_STAGE.lace, 'lace', column, time);
      } else {
        const landed = since === since ? since >= 0 : time >= this.landsAt[k];
        if (landed && (jump >= 0 || this.heard[k])) {
          fast[k] += held[k];
          this.fall[k] += held[k];
          held[k] = 0;
          landedAt[k] = time;
          this.enter(k, FOAM_STAGE.impact, 'impact', column, time);
        }
      }
    } else {
      // The two stores, exactly, for a power constant over the step: whatever the step, no energy is made or lost.
      const a = 1 / FOAM_SECTIONS.fast;
      const b = 1 / FOAM_SECTIONS.slow;
      const ea = Math.exp(-a * dt);
      const eb = Math.exp(-b * dt);
      const f0 = fast[k];
      const s0 = slow[k];
      const over = f0 - p / a;
      fast[k] = p / a + over * ea;
      slow[k] = s0 * eb + (p / b) * (1 - eb) + (a * over * (ea - eb)) / (b - a);
      this.rolled[k] += p * dt;
      this.foamed += p * dt * this.grid.dx;
      spent[k] += f0 + s0 + p * dt - fast[k] - slow[k];
      if (stage[k] === FOAM_STAGE.impact && time - landedAt[k] >= FOAM_SECTIONS.fast) this.enter(k, FOAM_STAGE.rolling, 'rolling', column, time);
      if (stage[k] === FOAM_STAGE.rolling && !fed) this.enter(k, FOAM_STAGE.collapse, 'collapse', column, time);
      else if (stage[k] === FOAM_STAGE.collapse && p >= FOAM_SECTIONS.least && p >= FOAM_SECTIONS.again * loss) {
        // Fed again: it rolls on.
        this.enter(k, FOAM_STAGE.rolling, 'fed', column, time);
      }
    }
    const given = this.fall[k] * (1 - Math.exp(-dt / FOAM_SECTIONS.fall));
    this.fall[k] -= given;
    this.fallen[k] += given;
    this.foamed += given * this.grid.dx;
    const body = fast[k] + slow[k];
    if (body > peak[k]) peak[k] = body;
    if (stage[k] === FOAM_STAGE.collapse && body < FOAM_SECTIONS.laceShare * peak[k]) this.enter(k, FOAM_STAGE.lace, 'lace', column, time);
    const water = drift ? drift(column, z[k]) : 0;
    if (stage[k] < FOAM_STAGE.collapse) z[k] = crest[k];
    else z[k] += (water === water ? water : 0) * dt;
    const v = FOAM_SECTIONS.steady * dt;
    this.drawnZ[k] += this.drawnSpeed[k] * dt;
    const behind = z[k] - this.drawnZ[k];
    this.drawnZ[k] += Math.min(1, 2 * v) * behind;
    this.drawnSpeed[k] = Math.max(0, this.drawnSpeed[k] + Math.min(1, v * v) * (behind / dt));
    if ((stage[k] === FOAM_STAGE.lace && body <= FOAM_SECTIONS.gone * peak[k]) || (stage[k] >= FOAM_STAGE.collapse && !(water === water))) {
      this.note('gone', k, column, time);
      this.clear(k);
    }
  }

  private enter(k: number, stage: FoamStage, kind: FoamEventKind, column: number, time: number): void {
    this.stage[k] = stage;
    this.note(kind, k, column, time);
  }

  private clear(k: number): void {
    this.settled += this.whole(k) * this.grid.dx;
    for (const a of this.arrays) a[k] = 0;
  }

  private note(kind: FoamEventKind, k: number, column: number, time: number): void {
    if (!this.logs) return;
    if (this.events.length >= KEPT_EVENTS) this.events.splice(0, KEPT_EVENTS >> 1);
    this.events.push({
      tick: this.tick, time, kind, id: this.id[k], x: this.grid.xCenters[column], z: this.stage[k] < FOAM_STAGE.collapse ? this.crest[k] : this.z[k],
      energy: this.whole(k), age: time - this.formedAt[k],
    });
    this.eventCount += 1;
  }

  /** The window has slid along the beach: every track stays on its own metre of it (as `FoamField`'s foam does). */
  private slide(time: number): void {
    const { nx, dx, xCenters } = this.grid;
    const by = Math.round((xCenters[0] - this.windowX) / dx);
    this.windowX = xCenters[0];
    if (by === 0) return;
    const move = (a: Float64Array | Int32Array | Uint8Array, width: number, empty: number) => {
      if (Math.abs(by) >= nx) { a.fill(empty); return; }
      if (by > 0) {
        a.copyWithin(0, by * width);
        a.fill(empty, (nx - by) * width);
      } else {
        a.copyWithin(-by * width, 0, (nx + by) * width);
        a.fill(empty, 0, -by * width);
      }
    };
    for (let column = 0; column < nx; column += 1) {
      if (column - by >= 0 && column - by < nx) continue;
      for (let k = column * S; k < (column + 1) * S; k += 1) this.settled += this.whole(k) * dx;
    }
    for (const a of this.arrays) move(a, S, 0);
    move(this.enteredAt, 1, time);
  }

  /** All a track was let, J/m: what its lip holds, its two stores and what has left them. */
  private whole(k: number): number {
    return this.held[k] + this.fast[k] + this.slow[k] + this.spent[k];
  }

  /** What the live tracks were let, J over the window. */
  stored(): number {
    let sum = 0;
    for (let k = 0; k < this.stage.length; k += 1) sum += this.whole(k);
    return sum * this.grid.dx;
  }

  /** The live tracks for the page (`FOAM_SECTION_FIELD`), column by column; returns how many. Reads only. */
  write(out: Float32Array, time: number): number {
    const { nx, dx, xCenters } = this.grid;
    const most = Math.floor(out.length / FOAM_SECTION_STRIDE);
    let n = 0;
    for (let column = 0; column < nx; column += 1) {
      for (let k = column * S; k < (column + 1) * S && n < most; k += 1) {
        if (this.stage[k] === FOAM_STAGE.none) continue;
        const o = n * FOAM_SECTION_STRIDE;
        const F = FOAM_SECTION_FIELD;
        const left = this.crestNear(column - 1, this.crest[k]);
        const right = this.crestNear(column + 1, this.crest[k]);
        const slope = left === left && right === right ? (right - left) / (2 * dx) : left === left ? (this.crest[k] - left) / dx : right === right ? (right - this.crest[k]) / dx : 0;
        const long = Math.hypot(1, slope);
        out[o + F.x] = xCenters[column];
        out[o + F.z] = this.drawnZ[k];
        out[o + F.stage] = this.stage[k];
        out[o + F.speed] = this.drawnSpeed[k];
        out[o + F.normalX] = -slope / long;
        out[o + F.normalZ] = 1 / long;
        out[o + F.id] = this.id[k];
        out[o + F.age] = time - this.formedAt[k];
        out[o + F.rolled] = this.rolled[k];
        out[o + F.fallen] = this.fallen[k];
        out[o + F.landing] = this.landing[k];
        out[o + F.ahead] = this.ahead[k];
        out[o + F.landed] = time - (this.landedAt[k] === this.landedAt[k] ? this.landedAt[k] : this.landsAt[k]);
        out[o + F.tall] = this.tall[k];
        n += 1;
      }
    }
    return n;
  }

  private crestNear(column: number, z: number): number {
    if (column < 0 || column >= this.grid.nx) return Number.NaN;
    let best: number = FOAM_SECTIONS.reach;
    let found = Number.NaN;
    for (let k = column * S; k < (column + 1) * S; k += 1) {
      const off = Math.abs(this.crest[k] - z);
      if (this.stage[k] !== FOAM_STAGE.none && off <= best) { best = off; found = this.crest[k]; }
    }
    return found;
  }
}
