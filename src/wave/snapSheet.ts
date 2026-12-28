import { BOARD_SHEET_STRIDE, SHEET_AT, SPLASH_SHEETS } from '../physics/boardSpray';
import { SPLASH, SPLASH_AT, SPLASH_STRIDE } from './boardSplash';

/**
 * The water a turning board throws, as one standing wall (`?snapSplash=on`). The owner, 28 December: "The spray a mass of water comes from the wave that is being
 * displaced by the sharp and fast movement of the board in the water", and of the same water drawn as single pieces: "seeing the images this is not correct".
 *
 * Every step of the ride gives one column. Its foot is where the outside fin passed, on the wave and carried along with it. From the foot to its top the water has
 * every speed from none to the law's (`throwPressed` in `boardSpray.ts`), all in the law's own direction, and each point flies by itself. So the slow water stays low and
 * joins the top to the wave, the oldest column is the first to be back in the water, and neighbouring columns make a wall along the board's path; where the
 * board turns on the spot they make a fan. It only reads what the ride has written for the splash.
 */
export const SNAP_SHEET = {
  /** Points up a column, less one. */
  points: 12,
  /** So long is a column kept at most, s: by then all of it is back in the water. */
  keeps: 1.5,
  /** The outside fin's place from the tail's end, m. */
  fin: 0.28,
  /** Under this many kg/s the push fades, and the speed with it to nothing, so that the wall comes down to the wave at its two ends. */
  fades: 15,
  /** From all of its speed to none it takes at least so long, s, also where the throw ends at once. */
  runsOut: 0.07,
  /** A throw that stops for no longer than this, s, is one wall: its columns have no height meanwhile. */
  bridges: 0.35,
  /** The foot goes so far under the water, m: the wave is hollow where the board has cut it. */
  sinks: 0.1,
  /** Younger than this, s, a column stands at the fin whatever its height. */
  young: 0.1,
  /** The air stops it in so many s, as the middle one of a turning board's pieces. */
  drag: (SPLASH.fan.heavy * (SPLASH.drag[0] + SPLASH.drag[1])) / 2,
} as const;

const GRAVITY = 9.81, SHEETS_FROM = SPLASH_STRIDE - SPLASH_SHEETS * BOARD_SHEET_STRIDE;

/** One step's water: where it left, the water's own speed there and the top's speed over it (x, y, z; m/s), its kilos, and which wall it belongs to. */
export interface SnapColumn { born: number; strip: number; kilos: number; pace: number; at: number[]; water: number[]; over: number[] }

const smooth = (x: number) => { const t = Math.min(1, Math.max(0, x)); return t * t * (3 - 2 * t); };

export class SnapSheet {
  /** Oldest first. */
  readonly columns: SnapColumn[] = [];
  /** The longest stop that was bridged, s. */
  bridged = 0;
  private last = -Infinity;
  private strip = 0;
  /** The latest throw: when, its speed over the water, the water's own, the foot over the tail's place on the water, and that place. */
  private threw = -Infinity;
  private readonly over = [0, 0, 0];
  private readonly water = [0, 0, 0];
  private readonly foot = [0, 0, 0];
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
    this.columns.length = 0;
    this.last = this.threw = -Infinity;
    this.pace = 0;
  }

  private step(rows: ArrayLike<number>, o: number, time: number): void {
    const dt = Math.min(0.1, time - this.last), { over, water, foot, tail } = this;
    this.last = time;
    while (this.columns.length && time - this.columns[0].born > SNAP_SHEET.keeps) this.columns.shift();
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
      for (let k = 0; k < 3; k += 1) foot[k] -= now[k];
    } else if (!(time - this.threw < SNAP_SHEET.bridges)) return;
    else if (!(rows[o + SPLASH_AT.wet] > 0)) {
      // The tail is out of the water: what stood there goes on with the water.
      for (let k = 0; k < 3; k += 1) foot[k] += tail[k] - now[k] + water[k] * dt;
    }
    for (let k = 0; k < 3; k += 1) tail[k] = now[k];
    this.pace = Math.max(smooth(flux / SNAP_SHEET.fades), this.pace - dt / SNAP_SHEET.runsOut);
    this.columns.push({ born: time, strip: this.strip, kilos: flux * dt, pace: this.pace, at: foot.map((v, k) => v + now[k]), water: [...water], over: over.map((v) => v * this.pace) });
  }

  /** All of a step's water as one: its mean speed over the water into `over`, the water's own into `water`; and the outside fin's place on the wetted edge, from the tail's end on, into `foot`. */
  private read(rows: ArrayLike<number>, own: readonly number[], flux: number): void {
    const { over, water, foot } = this, of = (s: number, name: keyof typeof SHEET_AT) => rows[s + SHEET_AT[name]], first = own[0], along = Math.min(SNAP_SHEET.fin, of(first, 'length'));
    foot[0] = of(first, 'x') + of(first, 'alongX') * along; foot[1] = of(first, 'y') + of(first, 'rise') * along; foot[2] = of(first, 'z') + of(first, 'alongZ') * along;
    over.fill(0); water.fill(0);
    for (const s of own) for (const [k, [out, still]] of ([['vx', 'waterX'], ['vy', 'waterY'], ['vz', 'waterZ']] as const).entries()) {
      water[k] += (of(s, still) * of(s, 'flux')) / flux;
      over[k] += ((of(s, out) - of(s, still)) * of(s, 'flux')) / flux;
    }
  }

  /** Where the water of `column` with the share `speed` of the top's speed is at `now`, into `out` at `to`: thrown, slowed by the air (`wind`, m/s) and pulled down. */
  static place(column: SnapColumn, speed: number, now: number, out: Float32Array | Float64Array | number[], to: number, windX = 0, windZ = 0): void {
    const t = Math.max(0, now - column.born), tau = SNAP_SHEET.drag, far = tau * (1 - Math.exp(-t / tau)), { at, water, over } = column;
    out[to] = at[0] + windX * t + (water[0] + over[0] * speed - windX) * far;
    out[to + 1] = at[1] - GRAVITY * tau * t + (water[1] + over[1] * speed + GRAVITY * tau) * far;
    out[to + 2] = at[2] + windZ * t + (water[2] + over[2] * speed - windZ) * far;
  }

  /** The share of the top's speed that is just `sinks` under the water at `now` (0: even the slowest is not); below 0: all of the column is back in the water. `sea`: the surface, m. */
  static lowest(column: SnapColumn, now: number, sea: (x: number, z: number) => number, windX = 0, windZ = 0): number {
    const over = (speed: number) => { SnapSheet.place(column, speed, now, point, 0, windX, windZ); return point[1] - sea(point[0], point[2]); };
    const top = over(1);
    if (top <= 0 && now - column.born > SNAP_SHEET.young) return -1;
    if (top <= -SNAP_SHEET.sinks || over(0) >= -SNAP_SHEET.sinks) return 0;
    let low = 0, high = 1;
    for (let n = 0; n < 6; n += 1) { const half = (low + high) / 2; if (over(half) < -SNAP_SHEET.sinks) low = half; else high = half; }
    return low;
  }
}
const point = [0, 0, 0];
