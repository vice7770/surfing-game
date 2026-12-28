import { BOARD_SHEET_STRIDE, SHEET_AT, SPLASH_SHEETS } from '../physics/boardSpray';
import { SPLASH, SPLASH_AT, SPLASH_STRIDE } from './boardSplash';

/**
 * The water a turning board throws, as one joined sheet (`?snapSplash=on`). The owner, 28 December: "The spray a mass of water comes from the wave that is being
 * displaced by the sharp and fast movement of the board in the water", and of the same water drawn as single pieces: "seeing the images this is not correct".
 *
 * Every step of the ride gives a row: the line on the wave where the pressed edge throws then (`throwPressed` in `boardSpray.ts`), from the tail to the front, and the
 * law's own way and speed along it. Each row flies on by itself, as the pieces do, and neighbours in a row and from row to row stay joined. So the newest row
 * stands in the wave at the edge, the oldest is the rim, and the sheet has its width from the edge's path and from the way swinging round as the board turns.
 * It only reads what the ride has written for the splash.
 */
export const SNAP_SHEET = {
  /** Points along a row, less one. */
  columns: 24,
  /** So long is a row kept, s: by then all of it is back in the water. */
  keeps: 1.3,
  /** Under this many kg/s the push fades, and the speed with it to nothing, so that the foot stays on the water when no more comes. */
  fades: 15,
  /** From all of its speed to none it takes at least so long, s, also where the throw ends at once. */
  runsOut: 0.07,
  /** A throw that stops for no longer than this, s, is one sheet: a row without speed lies on the edge's path meanwhile. */
  bridges: 0.35,
  /** The air stops it in so many s, as the middle one of a turning board's pieces. */
  drag: (SPLASH.fan.heavy * (SPLASH.drag[0] + SPLASH.drag[1])) / 2,
} as const;

const GRAVITY = 9.81, SHEETS_FROM = SPLASH_STRIDE - SPLASH_SHEETS * BOARD_SHEET_STRIDE, POINTS = SNAP_SHEET.columns + 1;

/** One step's water: where it left and how fast (x, y, z a point; over the ground), its kilos, and which sheet it belongs to. */
export interface SnapRow { born: number; strip: number; kilos: number; pace: number; at: Float64Array; speed: Float64Array }

const smooth = (x: number) => { const t = Math.min(1, Math.max(0, x)); return t * t * (3 - 2 * t); };

export class SnapSheet {
  /** Oldest first. */
  readonly rows: SnapRow[] = [];
  /** The longest stop that was bridged, s. */
  bridged = 0;
  private last = -Infinity;
  private strip = 0;
  /** The latest throw: when, its way over the water at each point, the water's own speed, its line over the tail's place on the water, and that place. */
  private threw = -Infinity;
  private readonly over = new Float64Array(POINTS * 3);
  private readonly water = [0, 0, 0];
  private readonly line = new Float64Array(6);
  private readonly tail = [0, 0, 0];
  private pace = 0;

  /** The ride's steps that are new (`BoardSplash.pack`: `count` of them, oldest first). */
  push(rows: ArrayLike<number>, count: number): void {
    for (let n = 0; n < count; n += 1) {
      const o = n * SPLASH_STRIDE, time = rows[o + SPLASH_AT.time];
      // A sea started anew.
      if (time < this.last - 1) this.clear();
      if (time > this.last + 1e-4) this.step(rows, o, time);
    }
  }

  clear(): void {
    this.rows.length = 0;
    this.last = this.threw = -Infinity;
    this.pace = 0;
  }

  private step(rows: ArrayLike<number>, o: number, time: number): void {
    const dt = Math.min(0.1, time - this.last), { over, water, line, tail } = this;
    this.last = time;
    while (this.rows.length && time - this.rows[0].born > SNAP_SHEET.keeps) this.rows.shift();
    const own: number[] = [];
    let flux = 0;
    if (rows[o + SPLASH_AT.ridden] > 1) for (let n = 0; n < rows[o + SPLASH_AT.sheets]; n += 1) {
      const s = o + SHEETS_FROM + n * BOARD_SHEET_STRIDE;
      if (rows[s + SHEET_AT.fan] >= 1 && rows[s + SHEET_AT.flux] > 0) { own.push(s); flux += rows[s + SHEET_AT.flux]; }
    }
    const place = (k: 'X' | 'Y' | 'Z') => (rows[o + SPLASH_AT[`left${k}`]] + rows[o + SPLASH_AT[`right${k}`]]) / 2;
    const now = [place('X'), place('Y') + (rows[o + SPLASH_AT.leftDepth] + rows[o + SPLASH_AT.rightDepth]) / 2, place('Z')];
    if (own.length) {
      if (time - this.threw > SNAP_SHEET.bridges) { this.strip += 1; this.pace = 0; }
      else if (time - this.threw > 1.5 * dt) this.bridged = Math.max(this.bridged, time - this.threw);
      this.threw = time;
      this.read(rows, own, flux);
      for (let k = 0; k < 6; k += 1) line[k] -= now[k % 3];
    } else if (!(time - this.threw < SNAP_SHEET.bridges)) return;
    else if (!(rows[o + SPLASH_AT.wet] > 0)) {
      // The tail is out of the water: what stood there goes on with the water.
      for (let k = 0; k < 6; k += 1) line[k] += tail[k % 3] - now[k % 3] + water[k % 3] * dt;
    }
    for (let k = 0; k < 3; k += 1) tail[k] = now[k];
    this.pace = Math.max(smooth(flux / SNAP_SHEET.fades), this.pace - dt / SNAP_SHEET.runsOut);
    const row: SnapRow = { born: time, strip: this.strip, kilos: flux * dt, pace: this.pace, at: new Float64Array(POINTS * 3), speed: new Float64Array(POINTS * 3) };
    for (let j = 0; j < POINTS; j += 1) for (let k = 0; k < 3; k += 1) {
      const u = j / SNAP_SHEET.columns;
      row.at[j * 3 + k] = now[k] + line[k] + (line[k + 3] - line[k]) * u;
      row.speed[j * 3 + k] = water[k] + over[j * 3 + k] * this.pace;
    }
    this.rows.push(row);
  }

  /** The tail's sheet and the rest's as one: its two ends into `line`, and its way over the water, running evenly from the one's middle to the other's, into `over`. */
  private read(rows: ArrayLike<number>, own: readonly number[], flux: number): void {
    const { over, water, line } = this, first = own[0], last = own[own.length - 1];
    const of = (s: number, name: keyof typeof SHEET_AT) => rows[s + SHEET_AT[name]];
    const whole = own.reduce((sum, s) => sum + of(s, 'length'), 0) || 1;
    line[0] = of(first, 'x'); line[1] = of(first, 'y'); line[2] = of(first, 'z');
    line[3] = of(last, 'x') + of(last, 'alongX') * of(last, 'length'); line[4] = of(last, 'y') + of(last, 'rise') * of(last, 'length'); line[5] = of(last, 'z') + of(last, 'alongZ') * of(last, 'length');
    water.fill(0);
    for (const s of own) for (const [k, name] of (['waterX', 'waterY', 'waterZ'] as const).entries()) water[k] += (of(s, name) * of(s, 'flux')) / flux;
    let from = 0;
    const knots = own.map((s) => { const at = (from + of(s, 'fluxMean') * of(s, 'length')) / whole; from += of(s, 'length'); return { at, v: [of(s, 'vx') - water[0], of(s, 'vy') - water[1], of(s, 'vz') - water[2]] }; });
    const a = knots[0], b = knots[knots.length - 1];
    for (let j = 0; j < POINTS; j += 1) {
      const t = b.at > a.at ? smooth((j / SNAP_SHEET.columns - a.at) / (b.at - a.at)) : 0;
      for (let k = 0; k < 3; k += 1) over[j * 3 + k] = a.v[k] + (b.v[k] - a.v[k]) * t;
    }
  }

  /** Where point `j` of `row` is at `now`, into `out` at `to`: thrown, slowed by the air (`wind`, m/s) and pulled down. */
  static place(row: SnapRow, j: number, now: number, out: Float32Array | Float64Array | number[], to: number, windX = 0, windZ = 0): void {
    const t = Math.max(0, now - row.born), tau = SNAP_SHEET.drag, far = tau * (1 - Math.exp(-t / tau)), { at, speed } = row, o = j * 3;
    out[to] = at[o] + windX * t + (speed[o] - windX) * far;
    out[to + 1] = at[o + 1] - GRAVITY * tau * t + (speed[o + 1] + GRAVITY * tau) * far;
    out[to + 2] = at[o + 2] + windZ * t + (speed[o + 2] - windZ) * far;
  }
}
