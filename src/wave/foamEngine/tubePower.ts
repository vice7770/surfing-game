import type { TubeRun } from '../pool/TubeRun';
/**
 * How much power each metre of a peeling tube gives its foam (the numbers, and the water-physics advice they come from:
 * docs/research/foam-engine/TUBE.md on the tube's own branch). Read from the Wave Pool's written wave in place of breaking
 * cells. The wave and its falling sheet are settled (`src/wave/pool`): read here, never written.
 *
 * Two sources, each joule counted once:
 *
 *   lip    the falling sheet as it lands: half its density × flux × the square of its speed against the still water ahead,
 *          at the place and in the step it lands. A fifth of that is not lost, it rolls on with the front (`kept`);
 *   pulse  the broken wave behind it: what the section's own energy loses by breaking, less what its lip has brought.
 *
 * The written pulse keeps its height until its last water has landed and only then shrinks, so the lip is an advance on the
 * loss it is part of. The wave is written ahead of time, so both sums are known at the touchdown (`land`): the pulse pays the
 * advance back evenly, the same share of every joule it loses, and over the section's life the two are what it lost.
 *
 * The machine also lets the big wave's crest down on its gentler shoulder, before the touchdown in some lanes and after it in
 * others, up to 104 kJ a metre. That is not breaking and makes no white (`brokenLoss`).
 *
 * The new tube (`tubeRun=on`) is another wave: its pile falls slowly from the landing on and pays as a standing bore does,
 * eased in while its lip still pours (`tubePile.ts`). `loses` is then only what the written wave loses, to compare with.
 */
import { GRAVITY } from '../dispersion';
import { POOL } from '../pool';
import { curlClosure, curlFeed, curlFlight, curlFlux, curlImpactY, curlLaunch, curlSpeed, curlStop } from '../pool/PoolCurtain';
import type { PoolWave } from '../pool/PoolWave';
import { SEA_WATER_DENSITY } from './breakingPower';
import { TUBE_PILE, borePower, pileRow } from './tubePile';

export const TUBE_POWER = {
  /** A column's width, m, and the lanes the machine's lip is thrown in, m along the pool from the wave's focus. The lip lands 9 cm of crest further each hundredth of a second: on the solver's metre the open tube's edge would jump. */
  dx: 0.5,
  lanes: [-123, 29] as const,
  /**
   * The share of a lip's energy its landing destroys: it and the water the crest runs over share their momentum, so
   * c·d ÷ (c·d + q) of it, for the drained trough's 0.45 m and the still water's 0.9 m of depth d (0.73 to 0.84). The rest
   * rolls on with the front, and comes out of the pulse's own loss later.
   */
  kept: 0.8,
  /** A section breaks until its wave is lower than this share of the still water's depth (a bore's Froude number of 1.3; ±0.1), and no longer than `most` s. */
  breaks: 0.4,
  most: 5,
  /** A lip thinner than this is not thrown, m of wave (`PoolWave.update`). */
  least: 0.01,
  /** Steps its whole landing is read in at the touchdown, and how finely the end of its breaking is looked for, s. */
  parts: 40,
  every: 0.05,
  /**
   * How much of the void has filled when its white has come back to the crest, 0 … 1 (P): the sheet is torn open there by then, and
   * what fills the void under it is foam. Later, and one looks through the last of the sheet on a bare wall.
   */
  filled: 0.5,
} as const;

/** What is read of one section of the pool's wave. */
export interface TubeSection {
  readonly id: number;
  /** Seconds since its lip let go. */
  readonly age: number;
  readonly crest: number;
  readonly height: number;
  readonly front: number;
  readonly lip: number;
  readonly feed: number;
  readonly speed: number;
  readonly depression: number;
  readonly bore: number;
  readonly boreCenter: number;
  readonly back?: number;
  readonly f?: number;
  readonly k?: number;
  readonly mix?: number;
  readonly since?: number;
  readonly lumps?: number;
  readonly bare?: number;
  readonly rolled?: number;
  readonly flight?: number;
  energyIntegral?(): number;
}
export interface TubeWave {
  readonly tube?: TubeRun;
  readonly height: number;
  readonly focus: { readonly x: number; readonly z: number };
  /** The last pulse to let its lip go at x, read only and good until the next call. */
  sectionAt(x: number, time: number): TubeSection;
}

/** The pool's machine as the foam reads it: at x, the pulse whose lip was the last to let go there. */
export function tubeWaveOf(wave: PoolWave): TubeWave {
  const { focus, height } = wave;
  const profile = wave['profile'], front = wave['front'];
  /** The first pulse's age in a lane at the clock's zero, s. */
  const firsts = new Map<number, number>();
  return {
    height, focus, tube: wave.tube,
    sectionAt(x, time) {
      const dx = x - focus.x;
      let first = firsts.get(x);
      if (first === undefined) {
        profile.set(dx, 0, 0, height, front, focus.z);
        firsts.set(x, first = profile.age);
      }
      // They follow each other by the machine's period.
      profile.set(dx, time, Math.floor((first + time) / POOL.period), height, front, focus.z);
      return profile;
    },
  };
}

/**
 * The written pulse's energy for each metre along the pool, J/m, from its crest's height over the trough and how far the
 * section is drawn down, m: ρg∫η² dz, its height's energy twice (in a long wave the motion holds as much). The integrals
 * are those of `Profile.level`'s smoothsteps: a pulse 17 m long on a trough 15 m to each side that ends over 4 m more. The
 * ridge raised at the landing is left out: it is lent and given back within the section's life.
 */
export function pulseEnergy(height: number, depression: number, section?: TubeSection): number {
  if (section?.energyIntegral) return SEA_WATER_DENSITY * GRAVITY * section.energyIntegral();
  return SEA_WATER_DENSITY * GRAVITY * (SQUARE * PULSE * height * height - PULSE * height * depression + TROUGH * depression * depression);
}
/**
 * What a pulse loses by breaking between two moments, J/m: a broken pulse goes down to 1 − `SHRINKS` of its height as its lip
 * is spent (`Profile.set`), so `whole` is how much of its height that has left it, 0.38 … 1.
 */
function brokenLoss(wasEnergy: number, wasWhole: number, energy: number, whole: number): number {
  return Math.max(0, (wasEnergy + energy) * Math.log(wasWhole / whole));
}
const SHRINKS = 0.62;
const SQUARE = 13 / 35;
const PULSE = 17;
const TROUGH = 2 * (15 + SQUARE * 4);

/** One lane at one moment: the sheet's landing there and the pulse behind it. */
interface Lane {
  id: number;
  age: number;
  /** Its crest, z, m; how far that stands over the trough, m, and the trough under still water; its front's length, m; its pace, m/s. */
  crest: number;
  height: number;
  depression: number;
  front: number;
  speed: number;
  back: number;
  f: number;
  k: number;
  mix: number;
  /** The new tube's drawn pile (`TubeProfile`): since, lumps, bare, rolled. */
  drawn: [number, number, number, number];
  /** The wave's height its lip is thrown with, m, and how much of its own height that is, 0 … 1: less at the pool's two ends, and less as its lip is spent. */
  thrown: number;
  open: number;
  /** The ridge raised at the landing: its height, m, and its middle, m ahead of the crest. */
  bore: number;
  boreCenter: number;
  /** Seconds since its first water landed (negative: still falling), and how long it pours, s; how much of the void has filled, 0 … 1. */
  since: number;
  stop: number;
  closure: number;
  /** Where its lip lands, m ahead of the crest. */
  reach: number;
  /** How fast it comes down, m/s, the water it brings, m³/s a metre, and what that landing gives up, W/m; the water that leaves the crest now, m³/s a metre. */
  down: number;
  flux: number;
  power: number;
  leaves: number;
  /** J/m in the pulse. */
  energy: number;
}
const lane = (): Lane => ({ id: 0, age: 0, crest: 0, height: 0, depression: 0, front: 0, speed: 0, back: 0, f: 0, k: 0, mix: 0, drawn: [0, 0, 0, 0], thrown: 0, open: 0, bore: 0, boreCenter: 0, since: -1, stop: 0, closure: 0, reach: 0, down: 0, flux: 0, power: 0, leaves: 0, energy: 0 });

/** The columns along the pool: how many, how wide, m, and their middles. */
export interface TubeColumns { readonly nx: number; readonly dx: number; readonly xCenters: Float64Array }

/** The columns' places along the pool, whole halves of a metre, whatever the focus. */
export function tubeColumns(focus: number, lanes: readonly number[] = TUBE_POWER.lanes): TubeColumns {
  const { dx } = TUBE_POWER;
  const first = Math.floor((focus + lanes[0]) / dx);
  const nx = Math.ceil((focus + lanes[1]) / dx) - first;
  return { nx, dx, xCenters: Float64Array.from({ length: nx }, (_, n) => (first + n + 0.5) * dx) };
}

const UNSEEN = -(2 ** 31);

/** The peeling tube's columns for the foam engine, read from its written wave step by step. */
export class TubePower {
  /** The last step's two sources, W/m: how much the landing gave and how much the pulse. */
  readonly lip: Float64Array;
  readonly pulse: Float64Array;
  /** Whether the column's section breaks (1), and the pulse it belongs to. */
  readonly breaks: Uint8Array;
  readonly id: Int32Array;
  /** When its lip touched down and when it stops breaking, solver time. */
  readonly landedAt: Float64Array;
  readonly endsAt: Float64Array;
  /** Each column's section as the last step left it. */
  readonly now: readonly Lane[];
  /** Where its white begins, m ahead of the crest: where the lip lands, and the crest once the void behind has filled. */
  readonly back: Float64Array;
  /** Where its row of foam stands, m ahead of the crest: with its white, but on the new tube's pile, where it stays on the front. */
  readonly stands: Float64Array;
  /** When its white reached the crest, solver time: from then on it leaves white behind it. */
  readonly homeAt: Float64Array;
  /** How far ahead of the crest its lip has landed at most, m. */
  readonly furthest: Float64Array;
  /** The section's account, J/m: what its wave loses while it breaks, and what its lip and its pulse have given so far. */
  readonly loses: Float64Array;
  readonly landed: Float64Array;
  readonly given: Float64Array;
  /** How much of each joule its pulse loses goes to the foam. */
  private readonly share: Float64Array;
  /** How much of its height it threw at the touchdown, and its pulse as the last step left it. */
  private readonly open: Float64Array;
  private readonly energy: Float64Array;
  private readonly whole: Float64Array;
  private readonly then = lane();

  /** `depth(x, z)`: the still water's depth there, m. */
  /** How long a column's lip pours, s, and how fast it is thrown over its wave, m/s: they hang on the place alone. */
  private readonly stops: Float64Array;
  private readonly speeds: Float64Array;

  constructor(private readonly tube: TubeWave, private readonly depth: (x: number, z: number) => number, readonly grid: TubeColumns = tubeColumns(tube.focus.x, tube.tube?.spec.banks)) {
    const { nx } = grid;
    const f = () => new Float64Array(nx);
    this.lip = f(); this.pulse = f(); this.landedAt = f(); this.endsAt = f(); this.back = f(); this.stands = tube.tube ? f() : this.back; this.furthest = f(); this.homeAt = f();
    this.loses = f(); this.landed = f(); this.given = f(); this.share = f(); this.open = f(); this.energy = f(); this.whole = f();
    this.now = Array.from({ length: nx }, lane);
    this.breaks = new Uint8Array(nx);
    this.id = new Int32Array(nx).fill(UNSEEN);
    this.stops = grid.xCenters.map((x) => tube.tube?.stop ?? curlStop(tube.height, x - tube.focus.x));
    this.speeds = grid.xCenters.map((x) => tube.tube?.jet(x - tube.focus.x) ?? curlSpeed(x - tube.focus.x));
  }

  /** Forget every section: another pool, or its clock set anew. */
  reset(): void {
    this.id.fill(UNSEEN);
    this.breaks.fill(0);
  }

  /** The step of `dt` s that ended at `time`. */
  step(time: number, dt: number): void {
    for (let c = 0; c < this.grid.nx; c += 1) {
      const now = this.now[c];
      this.lip[c] = this.pulse[c] = 0;
      const x = this.grid.xCenters[c];
      this.measure(c, x, time, now);
      if (this.id[c] !== now.id) {
        this.breaks[c] = 0;
        if (now.since < 0 || now.since > this.most) continue;
        this.land(c, x, time);
      }
      this.breaks[c] = time < this.endsAt[c] ? 1 : 0;
      const since = time - this.landedAt[c];
      // Of its first step only the part after the touchdown brings water, and of its last only that before the end counts.
      this.lip[c] = now.power * Math.min(1, since / dt);
      const whole = this.wholeOf(c, now);
      const counts = Math.min(1, (this.endsAt[c] - time) / dt + 1);
      if (this.tube.tube) this.pulse[c] = Math.max(0, counts) * this.boreOf(x, since, now);
      else if (counts > 0) this.pulse[c] = (this.share[c] * counts * brokenLoss(this.energy[c], this.whole[c], now.energy, whole)) / dt;
      this.energy[c] = now.energy;
      this.whole[c] = whole;
      this.landed[c] += this.lip[c] * dt;
      this.given[c] += this.pulse[c] * dt;
      if (now.power > 0) this.furthest[c] = Math.max(this.furthest[c], now.reach);
      const open = Math.max(0, 1 - now.closure / TUBE_POWER.filled);
      if (open === 0 && this.back[c] > 0) this.homeAt[c] = time;
      this.back[c] = this.furthest[c] * open;
      if (this.tube.tube) this.stands[c] = pileRow(this.tube.tube, since, this.furthest[c], now.height);
    }
  }

  /** What the new tube's pile pays as a bore, W/m. Under the pouring lip there is none yet, and its whole power from the first would count the lip's again. */
  private boreOf(x: number, since: number, now: Lane): number {
    const eased = Math.min(1, since / now.stop);
    // Of a lip thrown in part only that part of the wave breaks.
    return eased * eased * (3 - 2 * eased) * borePower(now.speed, now.open * now.height, this.depth(x, now.crest + now.front) - now.depression);
  }

  /** How long a section breaks at most, s. */
  private get most(): number { return this.tube.tube ? TUBE_PILE.most * this.tube.tube.tau : TUBE_POWER.most; }

  /** A section's lip has landed: what its wave will lose while it breaks, and how much of that its lip brings, both from the written wave. */
  private land(c: number, x: number, time: number): void {
    const { then } = this;
    const now = this.now[c];
    this.id[c] = now.id;
    const at = this.landedAt[c] = time - now.since;
    this.open[c] = now.open;
    this.energy[c] = now.energy;
    this.whole[c] = 1;
    this.landed[c] = this.given[c] = 0;
    this.furthest[c] = this.back[c] = now.reach;
    this.homeAt[c] = Number.POSITIVE_INFINITY;
    const { parts, every, breaks } = TUBE_POWER, { most } = this;
    const part = now.stop / parts;
    let lip = 0;
    for (let k = 0; k <= parts; k += 1) {
      this.measure(c, x, at + k * part + 1e-9, then);
      if (then.id === now.id && then.power > 0) lip += then.power * part * (k === 0 || k === parts ? 0.5 : 1);
    }
    let loses = 0;
    let on = 0;
    for (let energy = now.energy, whole = 1; on < most;) {
      on += every;
      this.measure(c, x, at + on, then);
      const left = this.wholeOf(c, then);
      loses += brokenLoss(energy, whole, then.energy, left);
      energy = then.energy;
      whole = left;
      if (on >= now.stop && then.height < breaks * this.depth(x, then.crest)) break;
    }
    this.endsAt[c] = at + on;
    // A section thrown only in part breaks only in part: the new tube's wave is written so.
    const budget = this.loses[c] = this.tube.tube ? now.energy - then.energy : now.open * loses;
    this.share[c] = budget > 0 ? now.open * Math.max(0, 1 - lip / budget) : 0;
  }

  /** How much of its height breaking has left the column's pulse. */
  private wholeOf(c: number, at: Lane): number {
    return 1 - SHRINKS * Math.max(0, 1 - at.open / this.open[c]);
  }

  /** The lane at x and `time`, by the arithmetic `PoolWave.update` lists its landings with. */
  private measure(c: number, x: number, time: number, out: Lane): void {
    const p = this.tube.sectionAt(x, time);
    const along = x - this.tube.focus.x;
    out.id = p.id;
    out.age = p.age;
    out.crest = p.crest;
    out.height = p.height;
    out.depression = p.depression;
    out.front = p.front;
    out.speed = p.speed;
    out.thrown = p.lip;
    out.open = p.height > 0 ? p.lip / p.height : 0;
    out.bore = p.bore;
    out.boreCenter = p.boreCenter;
    const run = this.tube.tube;
    out.energy = pulseEnergy(p.height, p.depression, p);
    if (run) {
      out.back = p.back!;
      out.f = p.f!;
      out.k = p.k!;
      out.mix = p.mix!;
      out.drawn[0] = p.since!; out.drawn[1] = p.lumps!; out.drawn[2] = p.bare!; out.drawn[3] = p.rolled!;
      // Depth at the leading foot of the broken front, independent of the launch toe.
      out.front = run.center + run.fall;
    }
    out.stop = this.stops[c];
    out.power = out.flux = out.leaves = 0;
    out.since = -1;
    out.closure = 1;
    if (!(p.age > 0) || p.lip < TUBE_POWER.least) return;
    if (p.age < out.stop) out.leaves = p.feed * curlFeed((out.stop - p.age) / (run?.tau ?? 1)) * (run?.flux(p.lip) ?? curlFlux(p.lip));
    const flight = p.flight ?? curlFlight(p.lip, along, p.height, p.front);
    const since = out.since = p.age - flight;
    const left = out.stop - since;
    out.closure = curlClosure(p.age, out.stop, flight);
    const forward = curlLaunch(this.speeds[c], flight, p.front, since, out.stop, run?.tau);
    out.reach = flight * forward;
    out.down = (run ? GRAVITY * flight - run.up : -curlImpactY(p.lip, along, p.height, p.front)) * (1 - out.closure);
    if (since < 0 || left <= 0) return;
    out.flux = p.feed * curlFeed(left / (run?.tau ?? 1)) * (run?.flux(p.lip) ?? curlFlux(p.lip));
    const on = p.speed + forward;
    out.power = TUBE_POWER.kept * 0.5 * SEA_WATER_DENSITY * out.flux * (out.down * out.down + on * on);
  }
}
