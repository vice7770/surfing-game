/**
 * The Wave Pool's Peeling tube at the door of the live foam (`breakLine.ts`): the same rows the Canyon fills from its breaking
 * cells, filled here from the written wave (`tubePower.ts`). Behind the door nothing knows that this is a tube.
 *
 * What a tube has that the Canyon's crest has not:
 *
 * - **The white starts where the lip lands**, two or three metres ahead of the crest, and the tube between them is clean. So a
 *   row stands at the landing, not at the crest. Once the lip has stopped pouring the void behind it fills, and in that
 *   half second the row goes back to the crest: from then on it is a broken wave like any other. The new tube's pile stands
 *   metres ahead of its crest, and its row stays on that front (`pileRow`).
 * - **The lip lets drops go** at the crest from a fifth of a second after it is thrown until it has poured out: the veil over the
 *   tube. That is a row of its own at the crest, with nothing but thrown water in it.
 * - **All of it is known at any moment**, so the line is read at every step of the foam and is the same at any frame rate.
 *
 * `lanes` is the water's own height along the same columns, for the foam that lies on it: the page's map of the water is a metre
 * wide and misses the crest of this wave by up to 20 cm.
 */
import type { BreakingLine } from './breakLine';
import { BREAK_LINE_FIELD as F, BREAK_LINE_STRIDE } from './breakLine';
import { TubePower, type TubeWave } from './tubePower';
import type { PileThere } from './tubePile';

export const TUBE_LINE = {
  /** The veil: from so many s after the lip is thrown (TUBE.md, "The veil"). */
  veilFrom: 0.2,
  /** How fast what the landing throws goes on over the ground, in paces: none slower than the wave, or it falls back into the tube (TUBE.md: the splash leans 5 to 15 degrees ahead). */
  landed: [1, 1.33] as const,
  /**
   * How fast it goes up, over the speed the lip comes down with. The fastest makes the height TUBE.md gives (5.75 m/s: 1.28 m after
   * 0.3 s, 1.65 after 0.5), and the rest must follow it, for the foam holds together: thrown from nothing up it stood half as high (P).
   */
  rises: [0.6, 1] as const,
} as const;

/** Floats a lane, two texels: crest z, height over the trough, front's length, drawdown; ridge's height, ridge's middle ahead of the crest, pace, 0. The new tube's have a third for the drawn pile's lumps (`TubeProfile`). */
export const TUBE_LANE_STRIDE = 8;
export const TUBE_RUN_STRIDE = 12;
/** Numbers of the sections: the columns' own, the veil's behind them, and then the next pulse's. */
const OF_PULSE = 1024, VEIL = 512, PULSES = 1024;

export class TubeLine implements BreakingLine {
  readonly rows: Float32Array;
  readonly capacity: number;
  count = 0;
  time = Number.NEGATIVE_INFINITY;
  readonly power: TubePower;
  readonly lanes: Float32Array;
  private readonly shape?: Float32Array;

  constructor(wave: TubeWave, private readonly depth: (x: number, z: number) => number) {
    this.shape = wave.tube?.shape;
    this.power = new TubePower(wave, depth);
    this.capacity = 2 * this.power.grid.nx;
    this.rows = new Float32Array(this.capacity * BREAK_LINE_STRIDE);
    this.lanes = new Float32Array(this.power.grid.nx * (this.shape ? TUBE_RUN_STRIDE : TUBE_LANE_STRIDE));
  }

  /** The columns' places: the first one's x, m, their spacing, m, and how many. */
  get columns(): { from: number; dx: number; count: number; shape?: Float32Array } {
    const { nx, dx, xCenters } = this.power.grid;
    return { from: xCenters[0], dx, count: nx, ...(this.shape && { shape: this.shape }) };
  }

  reset(): void {
    this.power.reset();
    this.count = 0;
    this.time = Number.NEGATIVE_INFINITY;
  }

  /** The line at sea time `time`, `dt` s after the last one. */
  step(time: number, dt: number): number {
    const { power, rows, lanes } = this;
    const { nx, dx, xCenters } = power.grid;
    power.step(time, dt);
    const stride = lanes.length / nx;
    let n = 0;
    for (let c = 0; c < nx; c += 1) {
      const now = power.now[c];
      const l = c * stride;
      lanes[l] = now.crest;
      lanes[l + 1] = now.height;
      lanes[l + 2] = this.shape ? now.back : now.front;
      lanes[l + 3] = now.depression;
      lanes[l + 4] = now.bore;
      if (this.shape) {
        lanes[l + 5] = now.f;
        lanes[l + 6] = now.k;
        lanes[l + 7] = now.mix;
        for (let k = 0; k < 4; k += 1) lanes[l + 8 + k] = now.drawn[k];
      } else {
        lanes[l + 5] = now.boreCenter;
        lanes[l + 6] = now.speed;
      }
      const breaks = power.breaks[c] === 1;
      const veil = now.leaves > 0 && now.age >= TUBE_LINE.veilFrom;
      if (!breaks && !veil) continue;
      // The crest runs aslant along the pool, by the columns beside this one that belong to the same wave.
      const a = c > 0 && power.now[c - 1].id === now.id ? c - 1 : c, b = c < nx - 1 && power.now[c + 1].id === now.id ? c + 1 : c;
      const slope = a < b ? (power.now[b].crest - power.now[a].crest) / ((b - a) * dx) : 0;
      const normalZ = 1 / Math.hypot(1, slope), normalX = -slope * normalZ;
      const id = (((now.id % PULSES) + PULSES) % PULSES) * OF_PULSE + c;
      const pace = now.speed * normalZ;
      const row = (number: number, back: number, height: number) => {
        const o = n * BREAK_LINE_STRIDE;
        rows.fill(0, o, o + BREAK_LINE_STRIDE);
        rows[o + F.id] = number;
        rows[o + F.x] = xCenters[c];
        rows[o + F.z] = now.crest + back;
        rows[o + F.normalX] = normalX;
        rows[o + F.normalZ] = normalZ;
        rows[o + F.pace] = pace;
        rows[o + F.height] = height;
        rows[o + F.depth] = Math.max(0.3, this.depth(xCenters[c], now.crest + now.front) - (this.shape ? 0 : now.depression));
        rows[o + F.forward] = pace;
        rows[o + F.width] = dx / normalZ;
        n += 1;
        return o;
      };
      if (breaks) {
        const back = power.stands[c];
        const o = row(id, back, now.height);
        rows[o + F.rolling] = power.pulse[c];
        rows[o + F.landing] = power.lip[c];
        rows[o + F.ahead] = Math.max(0, now.reach - back) * normalZ;
        rows[o + F.down] = now.down;
        // Of the step the lip touches down in, only what came after the touch.
        rows[o + F.lip] = now.power > 0 ? now.flux * Math.min(1, (time - power.landedAt[c]) / dt) : 0;
        rows[o + F.since] = time - power.landedAt[c];
      }
      if (veil) {
        const o = row(id + VEIL, 0, now.thrown);
        rows[o + F.since] = Math.min(now.since, -1e-3);
        rows[o + F.thrown] = now.leaves;
      }
    }
    this.count = n;
    this.time = time;
    return n;
  }

  /** Where the lip lands or landed last at x: its wave's crest, m, how far ahead of it, m, how high the ridge ahead of that still stands, m, how long ago, s, and for how long the tube behind it has been closed; how far ahead of the crest its white begins now, and where that was at most, m; none before it lands. */
  landingAt(x: number, time: number): { crest: number; reach: number; ridge: number; since: number; closed: number; back: number; furthest: number } | undefined {
    const { power } = this;
    const { nx, dx, xCenters } = power.grid;
    const c = Math.round((x - xCenters[0]) / dx);
    if (c < 0 || c >= nx || !power.breaks[c] || power.id[c] !== power.now[c].id) return undefined;
    const now = power.now[c];
    return { crest: now.crest + now.speed * (time - this.time), reach: now.reach, ridge: now.bore, since: time - power.landedAt[c], closed: this.closedFor(x, time), back: power.back[c], furthest: power.furthest[c] };
  }

  /** The new tube's broken wave at x and its crest, z, m; none before its lip has landed there. The same object each time. */
  pileAt(x: number, time: number): PileThere & { crest: number } | undefined {
    const { power, pile } = this;
    const { nx, dx, xCenters } = power.grid;
    const c = Math.round((x - xCenters[0]) / dx);
    if (c < 0 || c >= nx || power.id[c] !== power.now[c].id) return undefined;
    const now = power.now[c];
    pile.crest = now.crest + now.speed * (time - this.time);
    pile.since = time - power.landedAt[c];
    pile.reach = power.furthest[c];
    pile.back = power.back[c];
    pile.closed = Math.max(0, time - power.homeAt[c]);
    pile.open = now.open;
    return pile;
  }
  private readonly pile = { crest: 0, since: 0, reach: 0, back: 0, closed: 0, open: 0 };

  /** For how long the white has reached back to the crest at x, s: 0 while the tube is open, and no white lies behind its landing. */
  closedFor(x: number, time: number): number {
    const { power } = this;
    const { nx, dx, xCenters } = power.grid;
    const c = Math.min(nx - 1, Math.max(0, Math.round((x - xCenters[0]) / dx)));
    const now = power.now[c];
    return power.id[c] === now.id ? Math.max(0, time - power.homeAt[c]) : 0;
  }
}
