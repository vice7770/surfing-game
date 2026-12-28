import { BOARD_SHEET_STRIDE, SHEET_AT, SPLASH_SHEETS } from '../physics/boardSpray';
import { SPLASH, SPLASH_AT, SPLASH_STRIDE } from './boardSplash';

/**
 * The water a turning board throws, as one standing wall (`?snapSplash=on`). The owner, 28 December: "The spray a mass of water comes from the wave that is being
 * displaced by the sharp and fast movement of the board in the water", and of the same water drawn as single pieces: "seeing the images this is not correct".
 *
 * Every step of the ride gives one column. Its foot is where the outside fin passed, on the wave and carried along with it. From the foot to its top the water has
 * every speed from none to a quarter over the law's (`throwPressed` in `boardSpray.ts`, which gives the middle of it), all in the law's own direction, and each point flies by
 * itself. So the slow water stays low and joins the top to the wave, the oldest column is the first to be back in the water, and neighbouring columns make a wall
 * along the board's path; where the board turns on the spot they make a fan. The wall has a body: five such sheets with the step's water shared out, their feet along
 * the last half metre of the edge, the outer ones flatter and the inner ones steeper, so that it is open at the top. It only reads what the ride has written for the splash.
 */
export const SNAP_SHEET = {
  /** Points up a column, less one. */
  points: 12,
  /** So long is a column kept at most, s: by then all of it is back in the water. */
  keeps: 1.5,
  /** The outside fin's place from the tail's end, m: the middle sheet's foot. */
  fin: 0.28,
  /** The top's speed over the law's, which is the middle of the thrown water: as much water is faster than that as slower. */
  top: 1.25,
  /** The sheets of the wall; their feet lie so far apart along the edge and across it, m, and their ways so many degrees, the outer one the flatter. */
  sheets: 5,
  along: 0.09,
  across: 0.05,
  apart: 3,
  /** The outer sheets' tops fly slower, by the first for the next to the middle one and by the second for the outermost, so that the rim is a rounded ridge. */
  slower: [0.94, 0.84] as const,
  /** Under this many kg/s the push fades, and the speed with it to nothing, so that the wall comes down to the wave at its two ends. */
  fades: 15,
  /** From nothing to all of its speed it takes at least so long, s: a wall begins low, however suddenly the push is there. */
  grows: 0.15,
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

/** The wall is as wide as it is this long after it left, s, for its own water's places. */
const SPREADS = 0.3;
const GRAVITY = 9.81, SHEETS_FROM = SPLASH_STRIDE - SPLASH_SHEETS * BOARD_SHEET_STRIDE;

/** One step's water: its kilos, which wall it belongs to, how far along that wall it stands, m, how fast its film thins (kg/m2 times seconds: over its age, its thickness), the water's own speed where it left, and of each sheet where it left and its top's speed over the water (x, y, z; m/s). */
export interface SnapColumn { born: number; strip: number; kilos: number; pace: number; run: number; film: number; water: number[]; sheets: { at: number[]; over: number[] }[] }

const smooth = (x: number) => { const t = Math.min(1, Math.max(0, x)); return t * t * (3 - 2 * t); };

export class SnapSheet {
  /** Oldest first. */
  readonly columns: SnapColumn[] = [];
  /** So much of the water is drawn (the player's row "Splash"): of its kilos, and of its height. */
  share = 1;
  /** The longest stop that was bridged, s. */
  bridged = 0;
  private last = -Infinity;
  private strip = 0;
  /** The latest throw: when, the middle of its speed over the water, the water's own, the middle foot over the tail's place on the water, that place, and the edge's way there with how far it goes on to both sides. */
  private threw = -Infinity;
  private readonly over = [0, 0, 0];
  private readonly water = [0, 0, 0];
  private readonly foot = [0, 0, 0];
  private readonly tail = [0, 0, 0];
  private readonly edge = [0, 0, 0, 0, 0];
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
    const dt = Math.min(0.1, time - this.last), { water, foot, tail } = this;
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
    this.pace = Math.min(this.pace + dt / SNAP_SHEET.grows, Math.max(smooth(flux / SNAP_SHEET.fades), this.pace - dt / SNAP_SHEET.runsOut));
    const column: SnapColumn = { born: time, strip: this.strip, kilos: flux * dt * this.share, pace: this.pace, run: 0, film: 0, water: [...water], sheets: Array.from({ length: SNAP_SHEET.sheets }, (_, n) => this.sheet(n - (SNAP_SHEET.sheets - 1) / 2, now)) };
    const before = this.columns[this.columns.length - 1], middle = (SNAP_SHEET.sheets - 1) / 2;
    // The wall's own length lies between its foot's, which on the spot is none, and its top's.
    if (before?.strip === column.strip) {
      const at = column.sheets[middle], was = before.sheets[middle], wide = Math.hypot(...at.at.map((v, k) => v - was.at[k] - before.water[k] * dt));
      const top = Math.hypot(...at.over.map((v, k) => (v - was.over[k]) * SPREADS + at.at[k] - was.at[k] - before.water[k] * dt));
      column.run = before.run + Math.min(0.5, (wide + top) / 2);
      // Twice the thrown kilos, evenly over its speeds, on a sheet that many metres wide which grows by the top's speed.
      column.film = (4 * column.kilos) / Math.max(1e-3, (wide + top) * Math.hypot(...at.over));
    }
    this.columns.push(column);
  }

  /** The sheet `n` places outward of the middle one. */
  private sheet(n: number, now: readonly number[]): { at: number[]; over: number[] } {
    const { foot, over, edge } = this, level = Math.hypot(over[0], over[2]), all = Math.hypot(level, over[1]);
    if (!(level > 1e-6)) return { at: foot.map((v, k) => v + now[k]), over: [0, 0, 0] };
    const along = Math.min(edge[4], Math.max(-edge[3], n * SNAP_SHEET.along)), across = n * SNAP_SHEET.across, x = over[0] / level, z = over[2] / level;
    const up = Math.atan2(over[1], level) - (n * SNAP_SHEET.apart * Math.PI) / 180, out = Math.abs(n), slower = out < 0.5 ? 1 : SNAP_SHEET.slower[Math.min(1, Math.round(out) - 1)], fast = all * SNAP_SHEET.top * slower * this.pace * Math.sqrt(this.share);
    return {
      at: [now[0] + foot[0] + edge[0] * along + x * across, now[1] + foot[1] + edge[1] * along, now[2] + foot[2] + edge[2] * along + z * across],
      over: [x * Math.cos(up) * fast, Math.sin(up) * fast, z * Math.cos(up) * fast],
    };
  }

  /** All of a step's water as one: its mean speed over the water into `over`, the water's own into `water`; and the outside fin's place on the wetted edge, from the tail's end on, into `foot`. */
  private read(rows: ArrayLike<number>, own: readonly number[], flux: number): void {
    const { over, water, foot } = this, of = (s: number, name: keyof typeof SHEET_AT) => rows[s + SHEET_AT[name]], first = own[0], along = Math.min(SNAP_SHEET.fin, of(first, 'length')), whole = own.reduce((sum, s) => sum + of(s, 'length'), 0);
    // The front foot may stand on the next sheet's part of the edge: it is one line.
    this.edge[0] = of(first, 'alongX'); this.edge[1] = of(first, 'rise'); this.edge[2] = of(first, 'alongZ'); this.edge[3] = along; this.edge[4] = Math.max(0, whole - along);
    foot[0] = of(first, 'x') + of(first, 'alongX') * along; foot[1] = of(first, 'y') + of(first, 'rise') * along; foot[2] = of(first, 'z') + of(first, 'alongZ') * along;
    over.fill(0); water.fill(0);
    for (const s of own) for (const [k, [out, still]] of ([['vx', 'waterX'], ['vy', 'waterY'], ['vz', 'waterZ']] as const).entries()) {
      water[k] += (of(s, still) * of(s, 'flux')) / flux;
      over[k] += ((of(s, out) - of(s, still)) * of(s, 'flux')) / flux;
    }
  }

  /** Where the water of the sheet `sheet` of `column` with the share `speed` of its top's speed is at `now`, into `out` at `to`: thrown, slowed by the air (`wind`, m/s) and pulled down. */
  static place(column: SnapColumn, sheet: number, speed: number, now: number, out: Float32Array | Float64Array | number[], to: number, windX = 0, windZ = 0): void {
    const t = Math.max(0, now - column.born), tau = SNAP_SHEET.drag, far = tau * (1 - Math.exp(-t / tau)), { water } = column, { at, over } = column.sheets[sheet];
    out[to] = at[0] + windX * t + (water[0] + over[0] * speed - windX) * far;
    out[to + 1] = at[1] - GRAVITY * tau * t + (water[1] + over[1] * speed + GRAVITY * tau) * far;
    out[to + 2] = at[2] + windZ * t + (water[2] + over[2] * speed - windZ) * far;
  }

  /** The share of the top's speed that is just `sinks` under the water at `now` (0: even the slowest is not); below 0: all of the sheet's column is back in the water. `sea`: the surface, m. */
  static lowest(column: SnapColumn, sheet: number, now: number, sea: (x: number, z: number) => number, windX = 0, windZ = 0): number {
    const over = (speed: number) => { SnapSheet.place(column, sheet, speed, now, point, 0, windX, windZ); return point[1] - sea(point[0], point[2]); };
    const top = over(1);
    if (top <= 0 && now - column.born > SNAP_SHEET.young) return -1;
    if (top <= -SNAP_SHEET.sinks || over(0) >= -SNAP_SHEET.sinks) return 0;
    let low = 0, high = 1;
    for (let n = 0; n < 6; n += 1) { const half = (low + high) / 2; if (over(half) < -SNAP_SHEET.sinks) low = half; else high = half; }
    return low;
  }
}
const point = [0, 0, 0];
