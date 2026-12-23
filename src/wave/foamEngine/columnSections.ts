/**
 * The life of each metre of white on a wave whose crest and touchdown are known column by column (`FoamColumns`), from the
 * touchdown to the last lace: `FoamSections`' two stores and stages (foam engine, part 4; why each constant differs:
 * docs/research/foam-engine/TUBE.md), written in the same rows (`FOAM_SECTION_FIELD`), so the same heads are laid on them.
 *
 * It is a class of its own because nearly all of `FoamSections` is for finding a crest again among breaking cells. That
 * following also smooths: on a tube that runs along the crest at 5.5 m/s it would hold the white 0.2 s, a metre, behind its
 * lip. So here each column stands on its own exact touchdown.
 *
 * **Two rules are its own.** The landing stands as high as the lip's fall throws it (`FoamColumns.splash`), and not by the
 * energy in it, which would put a tube's head at its limit from the first tenth of a second. And a head can't hold more
 * than fills it at its wave's height now (`fullOf`): the rest is stirred into the water below and counts as spent (`over`).
 * So in = fast + slow + spent at every step, and `over` is a part of spent.
 */
import { GRAVITY } from '../dispersion';
import { SEA_WATER_DENSITY } from './breakingPower';
import type { FoamColumns } from './foamColumns';
import { FOAM_HELD, FOAM_SECTION_FIELD as F, FOAM_SECTION_STRIDE, FOAM_SECTIONS, FOAM_STAGE, variantOf, type SectionGrid } from './foamSections';
import { FOAM_HEAD } from './headPieces';

export const COLUMN_FOAM = {
  /** The throw's time, s, as the Canyon's. */
  fast: FOAM_SECTIONS.fast,
  /**
   * The rolling body's time: a third of the period of a deep-water breaker this high, some 12 heights long (1.24 s for the 1.8 m
   * wave, 1.13 s for the 1.5 m one). A breaking wave loses 95 % of the air it took in within a period (Lamarre 1993).
   */
  slow: 3,
  long: 12,
  /** The feed has stopped after so many s of less than `feeds` of the body's loss: the lip stops a while before its wave starts to shrink. */
  letGo: 0.6,
  feeds: FOAM_SECTIONS.feeds,
  /** Lace once the body is down to this share of its largest, and gone at `gone`: the largest sinks with what fills a head on its wave. */
  laceShare: 0.05,
  gone: FOAM_SECTIONS.gone,
  /** Until so long after the touchdown no head stands higher than the lip can throw, s: the energy in it would have it stand at once. */
  law: 0.6,
  /** The throw that counts as 1, W/m: with the head's own fading over 0.8 s the big wave's hardest landing counts as 2, the most there is. */
  hard: 6000,
  /** The white's back slides from the landing line to the crest as the void fills, but never seaward, m/s: a head turns with the way it has run. */
  slides: 1,
} as const;

const RHO_G = SEA_WATER_DENSITY * GRAVITY;
/** A head's section of foam, J/m for each m² of its height on each m of its wave's (`headHeight`). */
const FILL = FOAM_HEAD.light * RHO_G * FOAM_HEAD.fill * FOAM_HEAD.length;

/** The most a head on a wave `height` m high can hold, J/m: it stands as tall as its wave. */
export function fullOf(height: number): number {
  return FILL * height ** 3;
}

/** The rolling body's time on a wave that broke `height` m high, s. */
export function bodyTime(height: number): number {
  return Math.sqrt((2 * Math.PI * COLUMN_FOAM.long * height) / GRAVITY) / COLUMN_FOAM.slow;
}

/** The body, J/m, that makes `headHeight` say `tall` m on a wave `wave` m high `since` s after its landing, its swelling undone. */
function bodyFor(tall: number, wave: number, since: number): number {
  const swell = Math.min(1, Math.sqrt((Math.max(0, since) + 1 / 60) / FOAM_HEAD.swell));
  return FILL * wave * (tall / swell) ** 2;
}

const H = FOAM_HELD.length;

export class ColumnSections {
  readonly grid: SectionGrid;
  /** Energy let in, and what sections now replaced had been let, J over the wave: `taken` = `stored()` + `settled`, always. */
  taken = 0;
  settled = 0;
  /** Whether a thin lip's splash is drawn thinner (`FoamColumns.cover`); off to see what it does. */
  covers = true;

  readonly stage: Uint8Array;
  private readonly id: Int32Array;
  private readonly variant: Int32Array;
  readonly landedAt: Float64Array;
  private readonly fedAt: Float64Array;
  /** Where its white stands: its back, z, m, how fast that runs, m/s, and its foot ahead of it, m. */
  readonly z: Float64Array;
  private readonly speed: Float64Array;
  readonly foot: Float64Array;
  /** J/m: the throw, the rolling body, what has left them, and the part of that a full head could not take. */
  readonly fast: Float64Array;
  readonly slow: Float64Array;
  readonly spent: Float64Array;
  readonly over: Float64Array;
  /** Its body's time, s, and its largest body. */
  private readonly tau: Float64Array;
  private readonly peak: Float64Array;
  private readonly holds: Float64Array;
  private readonly arrays: (Float64Array | Int32Array | Uint8Array)[];
  private lives = 0;
  private tick = 0;
  private nextId = 1;

  constructor(readonly power: FoamColumns) {
    this.grid = power.grid;
    const { nx } = this.grid;
    const f = () => new Float64Array(nx);
    this.stage = new Uint8Array(nx);
    this.id = new Int32Array(nx);
    this.variant = new Int32Array(nx);
    this.landedAt = f(); this.fedAt = f(); this.z = f(); this.speed = f(); this.foot = f();
    this.fast = f(); this.slow = f(); this.spent = f(); this.over = f(); this.tau = f(); this.peak = f();
    this.holds = new Float64Array(2 * H * nx);
    this.arrays = [this.stage, this.id, this.variant, this.landedAt, this.fedAt, this.z, this.speed, this.foot, this.fast, this.slow, this.spent, this.over, this.tau, this.peak, this.holds];
  }

  /** Forget everything: another wave. */
  reset(): void {
    for (const a of this.arrays) a.fill(0);
    this.power.reset();
    this.taken = this.settled = 0;
    this.tick = 0;
    this.nextId = 1;
  }

  /** One step of the wave, `dt` s to solver time `time`. `drift(x, z)`: the surface water's shoreward speed, m/s, NaN on dry ground. */
  update(time: number, dt: number, drift?: (x: number, z: number) => number): void {
    if (!(dt > 0)) return;
    this.tick += 1;
    this.lives = (time / FOAM_SECTIONS.life) % 64;
    this.power.step(time, dt);
    for (let c = 0; c < this.grid.nx; c += 1) this.advance(c, time, dt, drift);
  }

  private advance(c: number, time: number, dt: number, drift?: (x: number, z: number) => number): void {
    const { power, stage, fast, slow, spent, over, peak, z } = this;
    const lands = power.breaks[c] === 1 && this.landedAt[c] !== power.landedAt[c];
    if (lands) this.start(c);
    if (stage[c] === FOAM_STAGE.none) return;
    const lip = power.lip[c];
    const pulse = power.pulse[c];
    // The two stores, exactly, for powers constant over the step: the lip feeds the throw, the wave's own loss the body.
    const a = 1 / COLUMN_FOAM.fast;
    const b = 1 / this.tau[c];
    const ea = Math.exp(-a * dt);
    const eb = Math.exp(-b * dt);
    const f0 = fast[c];
    const s0 = slow[c];
    const more = f0 - lip / a;
    const input = (lip + pulse) * dt;
    fast[c] = lip / a + more * ea;
    slow[c] = s0 * eb + ((lip + pulse) / b) * (1 - eb) + (a * more * (ea - eb)) / (b - a);
    this.taken += input * this.grid.dx;
    // It holds no more than fills a head as tall as its wave now.
    const full = fullOf(power.height[c]);
    const spill = Math.max(0, slow[c] - full);
    slow[c] -= spill;
    over[c] += spill;
    peak[c] = Math.min(Math.max(peak[c], slow[c]), full);
    spent[c] += f0 + s0 + input - fast[c] - slow[c];

    if (lip + pulse > 0 && lip + pulse >= (COLUMN_FOAM.feeds * slow[c]) / this.tau[c]) this.fedAt[c] = time;
    if (stage[c] === FOAM_STAGE.impact && time - this.landedAt[c] >= COLUMN_FOAM.fast) stage[c] = FOAM_STAGE.rolling;
    if (stage[c] === FOAM_STAGE.rolling && time - this.fedAt[c] > COLUMN_FOAM.letGo) stage[c] = FOAM_STAGE.collapse;
    if (stage[c] === FOAM_STAGE.collapse && slow[c] < COLUMN_FOAM.laceShare * peak[c]) stage[c] = FOAM_STAGE.lace;

    const from = z[c];
    if (stage[c] < FOAM_STAGE.collapse) {
      const front = power.crest[c] + power.foot[c];
      const back = power.crest[c] + power.back[c];
      z[c] = lands ? back : Math.max(back, from + COLUMN_FOAM.slides * dt);
      this.foot[c] = front - z[c];
      this.speed[c] = lands ? power.speed[c] : (z[c] - from) / dt;
    } else {
      const water = drift ? drift(this.grid.xCenters[c], from) : 0;
      this.speed[c] = water === water ? Math.max(0, water) : 0;
      z[c] += this.speed[c] * dt;
      if (water !== water) stage[c] = FOAM_STAGE.lace;
    }
    for (let n = 0; n < 2; n += 1) if (lands || (this.lives + 0.5 * n) % 1 < dt / FOAM_SECTIONS.life) this.hold(c, n, time);
    if (stage[c] === FOAM_STAGE.lace && slow[c] < COLUMN_FOAM.gone * peak[c]) this.clear(c);
  }

  /** The column's lip has touched down: a new section, in the landing's own step. */
  private start(c: number): void {
    this.clear(c);
    this.stage[c] = FOAM_STAGE.impact;
    this.id[c] = this.nextId++;
    this.variant[c] = variantOf(Math.round(this.grid.xCenters[c] / this.grid.dx), this.tick);
    this.landedAt[c] = this.fedAt[c] = this.power.landedAt[c];
    this.tau[c] = bodyTime(this.power.broke[c]);
  }

  private clear(c: number): void {
    this.settled += this.whole(c) * this.grid.dx;
    // Its landing is kept, or the section would land again in the next step.
    const landed = this.landedAt[c];
    for (const a of this.arrays) if (a !== this.holds) a[c] = 0;
    this.landedAt[c] = landed;
  }

  /** Fix copy `n` of the grain to the head as it will stand half way through the copy's life (`FoamSections`). */
  private hold(c: number, n: number, time: number): void {
    const o = H * (2 * c + n);
    const on = (0.5 - ((this.lives + 0.5 * n) % 1)) * FOAM_SECTIONS.life;
    this.holds[o] = this.z[c] + this.speed[c] * on;
    this.holds[o + 1] = this.foot[c];
    this.holds[o + 2] = this.power.height[c];
    this.holds[o + 3] = this.slow[c];
    this.holds[o + 4] = this.fast[c];
    this.holds[o + 5] = Math.max(0, time - this.landedAt[c] + on);
  }

  private whole(c: number): number {
    return this.fast[c] + this.slow[c] + this.spent[c];
  }

  /** What the present sections were let, J over the wave. */
  stored(): number {
    let sum = 0;
    for (let c = 0; c < this.grid.nx; c += 1) sum += this.whole(c);
    return sum * this.grid.dx;
  }

  /** How much faster the column's throw empties than its body, W/m. */
  burst(c: number): number {
    return this.tau[c] > 0 ? Math.max(0, this.fast[c] / COLUMN_FOAM.fast - this.slow[c] / this.tau[c]) : 0;
  }

  /** How tall the column's rolling head stands by the foam in it, m: at most its wave's height now. */
  roller(c: number, body = this.slow[c] + this.fast[c], height = this.power.height[c]): number {
    return height > 0 ? Math.min(height, Math.sqrt(body / (FILL * height))) : 0;
  }

  /** How high its white stands, m over the trough: the taller of the splash and the roller, which until `law` stands no higher than the lip can throw. */
  white(c: number, since: number, body?: number, height?: number): number {
    const roller = this.roller(c, body, height);
    const thrown = this.power.splash?.(c, since);
    if (thrown === undefined) return roller;
    return Math.max((this.covers ? this.power.cover[c] : 1) * thrown, since < COLUMN_FOAM.law ? Math.min(roller, thrown) : roller);
  }

  /**
   * The live sections for the page (`FOAM_SECTION_FIELD`), column by column; returns how many. A row's `body` and `height`
   * are such that `headHeight` gives this head's own height over the water it is drawn on: the ridge and the closed face
   * under it are part of the white's height. Reads only.
   */
  write(out: Float32Array, time: number): number {
    const { nx, dx, xCenters } = this.grid;
    const most = Math.floor(out.length / FOAM_SECTION_STRIDE);
    let n = 0;
    for (let c = 0; c < nx && n < most; c += 1) {
      if (this.stage[c] === FOAM_STAGE.none) continue;
      const o = n * FOAM_SECTION_STRIDE;
      const left = this.beside(c, -1);
      const right = this.beside(c, 1);
      const slope = (right - left) / (2 * dx);
      const long = Math.hypot(1, slope);
      const since = time - this.landedAt[c];
      const under = this.power.under(c, this.z[c] + 0.5 * Math.max(1, this.foot[c]), time);
      const fast = this.fast[c];
      out[o + F.x] = xCenters[c];
      out[o + F.z] = this.z[c];
      out[o + F.stage] = this.stage[c];
      out[o + F.power] = this.power.lip[c] + this.power.pulse[c];
      out[o + F.burst] = (this.burst(c) * FOAM_HEAD.hard) / COLUMN_FOAM.hard;
      out[o + F.since] = since;
      out[o + F.age] = since;
      out[o + F.normalX] = -slope / long;
      out[o + F.normalZ] = 1 / long;
      out[o + F.foot] = this.foot[c];
      out[o + F.variant] = this.variant[c];
      out[o + F.id] = this.id[c];
      out[o + F.held] = 0;
      out[o + F.speed] = this.speed[c];
      out[o + F.lives] = this.lives;
      this.stand(out, o + F.height, o + F.body, o + F.fast, c, since, this.slow[c] + fast, this.power.height[c], under);
      for (let copy = 0; copy < 2; copy += 1) {
        const h = 2 * H * c + H * copy;
        const at = o + (copy ? F.held1 : F.held0);
        out[at] = this.holds[h];
        out[at + 1] = this.holds[h + 1];
        out[at + 5] = this.holds[h + 5];
        this.stand(out, at + 2, at + 3, at + 4, c, this.holds[h + 5], this.holds[h + 3] + this.holds[h + 4], this.holds[h + 2], under);
      }
      n += 1;
    }
    return n;
  }

  /** Set a row's wave height, body and throw so that its head stands `white` less `under`, and none of the sand's rules bears on it. */
  private stand(out: Float32Array, height: number, body: number, fast: number, c: number, since: number, energy: number, wave: number, under: number): void {
    const tall = Math.max(0, this.white(c, since, energy, wave) - under);
    const stands = Math.max(FOAM_HEAD.shore[1], wave, tall);
    out[height] = stands;
    out[body] = bodyFor(tall, stands, since);
    out[fast] = 0;
  }

  /** The back of the white one column to the side, z, or this column's where it ends. */
  private beside(c: number, side: number): number {
    const n = c + side;
    return n >= 0 && n < this.grid.nx && this.stage[n] !== FOAM_STAGE.none ? this.z[n] : this.z[c];
  }
}
