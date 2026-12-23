/**
 * How much power each metre of a peeling tube gives its foam, and how high its landing throws it (foam engine, part 4:
 * docs/superpowers/handoffs/2026-12-23-foam-engine-part-4-tube.md; the numbers, and the water-physics advice they come from:
 * docs/research/foam-engine/TUBE.md). Read from the Wave Pool's written wave in place of breaking cells. The wave and its
 * falling sheet are Codex's (`src/wave/pool`): read here, never written.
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
 */
import { GRAVITY } from '../dispersion';
import { curlClosure, curlFeed, curlFlight, curlFlux, curlImpactY, curlLaunch, curlSpeed, curlStop } from '../pool/PoolCurtain';
import { SEA_WATER_DENSITY } from './breakingPower';
import type { FoamColumns } from './foamColumns';
import type { SectionGrid } from './foamSections';

export const TUBE_POWER = {
  /**
   * A column's width, m, and the lanes the machine's lip is thrown in, m along the pool from the wave's focus. On the solver's
   * metre a head, drawn from three columns, would reach two metres into the open tube.
   */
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
  /** The splash's foot runs this much faster than the wave, a share of its speed (it was measured at 1.20 to 1.33 times it: Erinin et al. 2023, part 1). */
  ahead: 0.265,
  /**
   * The lip's water that makes a closed wall of its splash, m³/s a metre: less covers in proportion (`cover`). Inferred, not
   * measured: how high a thin lip throws says nothing of how much of it there is.
   */
  wall: 0.4,
} as const;

/** What is read of the pool's wave: one section of it (`PoolWave.sectionAt`), and its surface. */
export interface TubeSection {
  readonly id: number;
  readonly age: number;
  readonly crest: number;
  readonly height: number;
  readonly front: number;
  readonly lip: number;
  readonly feed: number;
  readonly speed: number;
  readonly depression: number;
}
export interface TubeWave {
  readonly height: number;
  readonly focus: { readonly x: number };
  sectionAt(x: number, time: number): TubeSection;
  surfaceAt(x: number, z: number, time: number): number;
}

/**
 * The written pulse's energy for each metre along the pool, J/m, from its crest's height over the trough and how far the
 * section is drawn down, m: ρg∫η² dz, its height's energy twice (in a long wave the motion holds as much). The integrals
 * are those of `Profile.level`'s smoothsteps: a pulse 17 m long on a trough 15 m to each side that ends over 4 m more. The
 * ridge raised at the landing is left out: it is lent and given back within the section's life.
 */
export function pulseEnergy(height: number, depression: number): number {
  return SEA_WATER_DENSITY * GRAVITY * (SQUARE * PULSE * height * height - PULSE * height * depression + TROUGH * depression * depression);
}
/**
 * What a pulse loses by breaking between two moments, J/m: a broken pulse goes down to 1 − `SHRINKS` of its height as its lip
 * is spent (`Profile.set`), so `whole` is how much of its height that has left it, 0.38 … 1.
 */
function brokenLoss(was: { energy: number; whole: number }, is: { energy: number; whole: number }): number {
  return Math.max(0, (was.energy + is.energy) * Math.log(was.whole / is.whole));
}
const SHRINKS = 0.62;
const SQUARE = 13 / 35;
const PULSE = 17;
const TROUGH = 2 * (15 + SQUARE * 4);

/**
 * How high a splash stands `since` s after the touchdown, m over the water the lip lands in: the highest of all it has thrown
 * so far. `up` holds how fast it throws, m/s, from `from` on, `count` numbers `part` s apart. It throws as fast as the lip comes
 * down: the owner's picture gives the same curve within 7 %.
 */
export function splashTop(since: number, up: ArrayLike<number>, from: number, count: number, part: number): number {
  let top = 0;
  for (let n = 0; n < count; n += 1) {
    const t = since - n * part;
    if (t <= 0) break;
    top = Math.max(top, up[from + n] * t - 0.5 * GRAVITY * t * t);
  }
  return top;
}

/** One lane at one moment: the sheet's landing there and the pulse behind it. */
interface Lane {
  id: number;
  /** Its crest, z, m; how far that stands over the trough, m, and the trough under still water; its pace, m/s. */
  crest: number;
  height: number;
  depression: number;
  speed: number;
  /** How much of its height the section throws, 0 … 1: less at the pool's two ends, and less as its lip is spent. */
  open: number;
  /** Seconds since its first water landed (negative: still falling), and how long it pours, s; how much of the void has filled, 0 … 1. */
  since: number;
  stop: number;
  closure: number;
  /** Where its lip lands, m ahead of the crest. */
  reach: number;
  /** How fast it comes down, m/s, the water it brings, m³/s a metre, and what that landing gives up, W/m. */
  down: number;
  flux: number;
  power: number;
  /** J/m in the pulse. */
  energy: number;
}
const lane = (): Lane => ({ id: 0, crest: 0, height: 0, depression: 0, speed: 0, open: 0, since: -1, stop: 0, closure: 0, reach: 0, down: 0, flux: 0, power: 0, energy: 0 });

/** The columns' places along the pool, whole halves of a metre, whatever the focus: a head's pieces are counted off them. */
export function tubeColumns(focus: number): SectionGrid {
  const { dx, lanes } = TUBE_POWER;
  const first = Math.floor((focus + lanes[0]) / dx);
  const nx = Math.ceil((focus + lanes[1]) / dx) - first;
  return { nx, dx, xCenters: Float64Array.from({ length: nx }, (_, n) => (first + n + 0.5) * dx) };
}

const UNSEEN = -(2 ** 31);
const UPS = TUBE_POWER.parts + 1;

/** The peeling tube's columns for the foam engine, read from its written wave step by step. */
export class TubePower implements FoamColumns {
  /** The last step's two sources, W/m: how much the landing gave and how much the pulse. */
  readonly lip: Float64Array;
  readonly pulse: Float64Array;
  /** Whether the column's section breaks (1), and the pulse it belongs to. */
  readonly breaks: Uint8Array;
  readonly id: Int32Array;
  /** When its lip touched down and when it stops breaking, solver time. */
  readonly landedAt: Float64Array;
  readonly endsAt: Float64Array;
  /** Its crest now, z, m, over the trough, m, and its pace, m/s. */
  readonly crest: Float64Array;
  readonly height: Float64Array;
  readonly speed: Float64Array;
  /** The wave's height as it breaks, m. */
  readonly broke: Float64Array;
  /** Where its white stands: from here, m ahead of the crest, to its foot. */
  readonly back: Float64Array;
  readonly foot: Float64Array;
  /** How closed a wall its splash is, 0 … 1 (`TUBE_POWER.wall`). */
  readonly cover: Float64Array;
  /** The section's account, J/m: what its wave loses while it breaks, and what its lip and its pulse have given so far. */
  readonly loses: Float64Array;
  readonly landed: Float64Array;
  readonly given: Float64Array;
  /** How much of each joule its pulse loses goes to the foam. */
  readonly share: Float64Array;
  /** How much of its height it threw at the touchdown, and its pulse as the last step left it. */
  private readonly open: Float64Array;
  private readonly energy: Float64Array;
  private readonly whole: Float64Array;
  private readonly run: Float64Array;
  private readonly runs: Float64Array;
  private readonly furthest: Float64Array;
  /** How fast it throws, `UPS` numbers `part` s apart from the touchdown. */
  private readonly ups: Float64Array;
  private readonly part: Float64Array;
  private readonly now = lane();
  private readonly then = lane();

  /** `depth(x, z)`: the still water's depth there, m. */
  constructor(private readonly tube: TubeWave, private readonly depth: (x: number, z: number) => number, readonly grid: SectionGrid = tubeColumns(tube.focus.x)) {
    const { nx } = grid;
    const f = () => new Float64Array(nx);
    this.lip = f(); this.pulse = f(); this.landedAt = f(); this.endsAt = f(); this.crest = f(); this.height = f(); this.speed = f();
    this.back = f(); this.foot = f(); this.cover = f(); this.loses = f(); this.landed = f(); this.given = f(); this.share = f();
    this.open = f(); this.energy = f(); this.whole = f(); this.run = f(); this.runs = f(); this.furthest = f(); this.part = f();
    this.broke = new Float64Array(nx).fill(tube.height);
    this.breaks = new Uint8Array(nx);
    this.id = new Int32Array(nx).fill(UNSEEN);
    this.ups = new Float64Array(nx * UPS);
  }

  /** Forget every section: another pool, or its clock set anew. */
  reset(): void {
    this.id.fill(UNSEEN);
    this.breaks.fill(0);
  }

  /** The step of `dt` s that ended at `time`. */
  step(time: number, dt: number): void {
    const { now } = this;
    for (let c = 0; c < this.grid.nx; c += 1) {
      this.lip[c] = this.pulse[c] = 0;
      const x = this.grid.xCenters[c];
      this.measure(x, time, now);
      this.crest[c] = now.crest;
      this.height[c] = now.height;
      this.speed[c] = now.speed;
      if (this.id[c] !== now.id) {
        this.breaks[c] = 0;
        if (now.since < 0 || now.since > TUBE_POWER.most) continue;
        this.land(c, x, time);
      }
      this.breaks[c] = time < this.endsAt[c] ? 1 : 0;
      const since = time - this.landedAt[c];
      // Of its first step only the part after the touchdown brings water, and of its last only that before the end counts.
      this.lip[c] = now.power * Math.min(1, since / dt);
      const is = { energy: now.energy, whole: this.wholeOf(c, now) };
      const counts = Math.min(1, (this.endsAt[c] - time) / dt + 1);
      if (counts > 0) this.pulse[c] = (this.share[c] * counts * brokenLoss({ energy: this.energy[c], whole: this.whole[c] }, is)) / dt;
      this.energy[c] = is.energy;
      this.whole[c] = is.whole;
      this.landed[c] += this.lip[c] * dt;
      this.given[c] += this.pulse[c] * dt;
      if (now.power > 0) this.furthest[c] = Math.max(this.furthest[c], now.reach);
      this.cover[c] = Math.max(this.cover[c], Math.min(1, now.flux / TUBE_POWER.wall));
      // The white stands from where the lip lands, and from the crest once the void behind has filled; its foot is the splash's.
      this.back[c] = this.furthest[c] * (1 - now.closure);
      this.foot[c] = this.furthest[c] + Math.min(this.runs[c], this.run[c] * since);
    }
  }

  /** How high the column's landing stands thrown `since` s after its touchdown, m over the trough. */
  splash(c: number, since: number): number {
    return splashTop(since, this.ups, c * UPS, UPS, this.part[c]);
  }

  /** How far the water stands over the trough at z in the column, m: the ridge and the closed face a head is drawn on. */
  under(c: number, z: number, time: number): number {
    const x = this.grid.xCenters[c];
    const { depression } = this.tube.sectionAt(x, time);
    return Math.max(0, this.tube.surfaceAt(x, z, time) + depression);
  }

  /** A section's lip has landed: what its wave will lose while it breaks, and how much of that its lip brings, both from the written wave. */
  private land(c: number, x: number, time: number): void {
    const { now, then } = this;
    this.id[c] = now.id;
    const at = this.landedAt[c] = time - now.since;
    this.open[c] = now.open;
    this.energy[c] = now.energy;
    this.whole[c] = 1;
    this.landed[c] = this.given[c] = this.cover[c] = 0;
    this.furthest[c] = now.reach;
    this.run[c] = TUBE_POWER.ahead * now.speed;
    this.runs[c] = (this.run[c] * 2 * now.down) / GRAVITY;
    const part = this.part[c] = now.stop / TUBE_POWER.parts;
    let lip = 0;
    for (let k = 0; k < UPS; k += 1) {
      this.measure(x, at + k * part + 1e-9, then);
      const lands = then.id === now.id && then.power > 0;
      this.ups[c * UPS + k] = lands ? then.down : 0;
      if (lands) lip += then.power * part * (k === 0 || k === UPS - 1 ? 0.5 : 1);
    }
    let loses = 0;
    let on = 0;
    for (let was = { energy: now.energy, whole: 1 }; on < TUBE_POWER.most;) {
      on += TUBE_POWER.every;
      this.measure(x, at + on, then);
      const is = { energy: then.energy, whole: this.wholeOf(c, then) };
      loses += brokenLoss(was, is);
      was = is;
      if (on >= now.stop && then.height < TUBE_POWER.breaks * this.depth(x, then.crest)) break;
    }
    this.endsAt[c] = at + on;
    // A section thrown only in part breaks only in part.
    loses = this.loses[c] = now.open * loses;
    this.share[c] = loses > 0 ? now.open * Math.max(0, 1 - lip / loses) : 0;
  }

  /** How much of its height breaking has left the column's pulse. */
  private wholeOf(c: number, at: Lane): number {
    return 1 - SHRINKS * Math.max(0, 1 - at.open / this.open[c]);
  }

  /** The lane at x and `time`, by the arithmetic `PoolWave.update` lists its landings with. */
  private measure(x: number, time: number, out: Lane): void {
    const p = this.tube.sectionAt(x, time);
    const along = x - this.tube.focus.x;
    out.id = p.id;
    out.crest = p.crest;
    out.height = p.height;
    out.depression = p.depression;
    out.speed = p.speed;
    out.open = p.height > 0 ? p.lip / p.height : 0;
    out.energy = pulseEnergy(p.height, p.depression);
    out.stop = curlStop(this.tube.height, along);
    out.power = out.flux = 0;
    out.since = -1;
    out.closure = 1;
    if (!(p.age > 0) || p.lip < TUBE_POWER.least) return;
    const flight = curlFlight(p.lip, along, p.height, p.front);
    const since = out.since = p.age - flight;
    const left = out.stop - since;
    out.closure = curlClosure(p.age, out.stop, flight);
    const forward = curlLaunch(curlSpeed(along), flight, p.front, since, out.stop);
    out.reach = flight * forward;
    out.down = -curlImpactY(p.lip, along, p.height, p.front) * (1 - out.closure);
    if (since < 0 || left <= 0) return;
    out.flux = p.feed * curlFeed(left) * curlFlux(p.lip);
    const on = p.speed + forward;
    out.power = TUBE_POWER.kept * 0.5 * SEA_WATER_DENSITY * out.flux * (out.down * out.down + on * on);
  }
}
