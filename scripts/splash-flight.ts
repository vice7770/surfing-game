/**
 * **What the board throws, flown and measured** (`report:timing`, docs/research/timing/README.md, "The water"): each step of a ride the hull's own sheets (`boardSpray.ts`) become the
 * pieces the game draws (`boardSplash.ts`), they fly as `foamBoard.ts` flies them and end in the water, and the wall they make is read as a reader reads a clip's: how high over its
 * foot, how long, how much of it is closed, seen from the beach. It only reads the hull: neither the ride nor the sea changes.
 */
import type { HullSprayState } from '../src/physics/boardSpray';
import type { BoardSpraySheet } from '../src/wave/SprayCloud';
import { BoardSplash, SPLASH_BIRTH_STRIDE, SPLASH_BORN, SPLASH_FOOT, SPLASH_KIND, SPLASH_STEPS, SPLASH_STRIDE, splashBirths, splashDrag } from '../src/wave/boardSplash';

const G = 9.81;
/** One step's throw. `rise`: how high its water would go, m; `seen`: its speed as a camera on the beach sees it (along the wave and up), m/s; `from`: the share of the board from the tail; `push`: the water's own push on the hull, N; `kick`: what of it the thrown water carries, N. */
export interface Thrown { t: number; kg: number; rise: number; seen: number; up: number; speed: number; from: number; push: number; kick: number }
interface Piece { born: number; end: number; x: number; y: number; z: number; vx: number; vy: number; vz: number; tau: number; r: number }
/** The wall at a moment: the height that 5 of 100 of all the pieces thrown so far are over, and 1 of 200, each over the place it left; its length and the closed share of its height, from the beach; the 95 of 100 over the sea's own zero. */
export interface Wall { t: number; pieces: number; height: number; top: number; length: number; closed: number; shutHalf: number; level: number }

/** No more than this share of what stands behind comes through where the wall is closed, seen in fields of so many m. A reader calls white closed long before nothing comes through: the share is mine, and with it a hard low turn of today's game reads 0.4 closed (0.13 at 0.15, 0.53 at 0.5). */
export const SHUT = { through: 0.35, field: 0.1 } as const;
const share = (list: number[], q: number): number => { if (!list.length) return 0; const s = list.sort((a, b) => a - b); return s[Math.min(s.length - 1, Math.floor(q * s.length))]; };

export class SplashFlight {
  readonly steps: Thrown[] = [];
  private readonly pieces: Piece[] = [];
  /** The slow water at the foot (`SPLASH.foot`), by itself: the wall is what is thrown. */
  private readonly feet: Piece[] = [];
  private live: Piece[] = [];
  private readonly splash = new BoardSplash();
  private readonly rows = new Float32Array(SPLASH_STEPS * SPLASH_STRIDE);
  private readonly births = new Float32Array(SPLASH_BORN * SPLASH_BIRTH_STRIDE);

  constructor(private readonly surfaceAt: (x: number, z: number) => number) {}

  /** One step of the ride, after the hull was read: `push` the water's pressure on it, N. */
  step(t: number, dt: number, hull: HullSprayState | undefined, sheets: readonly BoardSpraySheet[], count: number, up: boolean, push: { x: number; y: number; z: number }): void {
    const { births, rows } = this, of = sheets.slice(0, count), kg = of.reduce((s, q) => s + q.flux, 0), mean = (f: (q: BoardSpraySheet) => number): number => (kg > 0 ? of.reduce((s, q) => s + q.flux * f(q), 0) / kg : 0);
    const flow = hull ? [hull.water[0], hull.water[1], hull.water[2]] : [0, 0, 0], long = hull ? hull.stations * hull.stationLength : 1, tail = hull ? hull.along[0] - hull.stationLength / 2 : 0;
    // Where on the board a sheet leaves: its root's middle, against the tail along the board.
    const from = (q: BoardSpraySheet): number => {
      if (!hull) return 0;
      const mid = [q.x + q.alongX * q.length / 2, q.y, q.z + q.alongZ * q.length / 2], z = hull.axisZ, p = hull.point;
      return (((mid[0] - p[0]) * z[0] + (mid[1] - p[1]) * z[1] + (mid[2] - p[2]) * z[2]) + hull.along[0] - tail) / long;
    };
    this.steps.push({
      t, kg, rise: mean((q) => Math.max(0, q.vy) ** 2 / (2 * G)), seen: mean((q) => Math.hypot(q.vx, q.vy)), up: mean((q) => q.vy), speed: mean((q) => Math.hypot(q.vx, q.vy, q.vz)), from: Math.min(1, Math.max(0, mean(from))),
      push: Math.hypot(push.x, push.y, push.z), kick: Math.hypot(...[0, 1, 2].map((k) => of.reduce((s, q) => s + q.flux * ([q.vx, q.vy, q.vz][k] - flow[k]), 0))),
    });
    this.splash.step(t, hull, sheets, count, up ? 'up' : 'loose');
    const o = (this.splash.pack(rows) - 1) * SPLASH_STRIDE, born = splashBirths(rows, o, dt, this.surfaceAt, births);
    for (let n = 0; n < born; n += 1) {
      const b = births.subarray(n * SPLASH_BIRTH_STRIDE, (n + 1) * SPLASH_BIRTH_STRIDE);
      if (Math.floor(b[7] + 1e-3) >= SPLASH_KIND.lies) continue;
      const piece = { born: t, end: t + b[8], x: b[0], y: b[1], z: b[2], vx: b[4], vy: b[5], vz: b[6], tau: splashDrag(b[11]), r: b[3] };
      (b[11] >= SPLASH_FOOT ? this.feet : this.pieces).push(piece); this.live.push(piece);
    }
    this.live = this.live.filter((p) => {
      if (t >= p.end) return false;
      const s = t - p.born;
      if (s < 0.06) return true;
      const [x, y, z] = place(p, s), falls = (p.vy + G * p.tau) * Math.exp(-s / p.tau) < G * p.tau, sea = this.surfaceAt(x, z);
      if (falls && Number.isFinite(sea) && y < sea) { p.end = t; return false; }
      return true;
    });
  }

  /** The wall at `t`, of what left the board from `since` to `till`. */
  wall(t: number, since = -Infinity, till = Infinity): Wall {
    const born = this.pieces.filter((p) => p.born >= since - 1e-6 && p.born <= Math.min(t, till) + 1e-6), on = born.filter((p) => p.end > t), at = on.map((p) => place(p, t - p.born)), over = on.map((p, i) => at[i][1] - p.y);
    const high = [...over].sort((a, b) => b - a), over5 = (q: number): number => high[Math.floor(q * born.length)] ?? 0, height = Math.max(0, over5(0.05)), xs = at.map((q) => q[0]).sort((a, b) => a - b), f = SHUT.field, none = { t, pieces: on.length, height: 0, top: 0, length: 0, closed: 0, shutHalf: 0, level: Number.NaN };
    if (on.length < 5 || height <= 0) return none;
    const left = xs[Math.floor(0.03 * xs.length)], right = xs[Math.min(xs.length - 1, Math.floor(0.97 * xs.length))], wide = Math.max(1, Math.round((right - left) / f)), tall = Math.max(1, Math.round(height / f)), hides = new Float64Array(wide * tall);
    on.forEach((p, i) => { const a = Math.floor((at[i][0] - left) / f), b = Math.floor(over[i] / f); if (a >= 0 && a < wide && b >= 0 && b < tall) hides[a * tall + b] += (0.5 * Math.PI * p.r * p.r) / (f * f); });
    let shut = 0, half = 0;
    for (let a = 0; a < wide; a += 1) {
      let own = 0, low = 0; const lower = Math.max(1, Math.ceil(tall / 2));
      for (let b = 0; b < tall; b += 1) if (Math.exp(-hides[a * tall + b]) < SHUT.through) { own += 1; if (b < lower) low += 1; }
      shut += own / tall; if (low >= 0.8 * lower) half += f;
    }
    return { t, pieces: on.length, height, top: Math.max(0, over5(0.005)), length: right - left, closed: shut / wide, shutHalf: half, level: share(at.map((q) => q[1]), 0.95) };
  }

  /** When 95 of 100 of what left from `since` to `till` were down; `null` if the ride ends before. */
  down(since: number, till: number, last: number): number | null {
    const own = this.pieces.filter((p) => p.born >= since - 1e-6 && p.born <= till + 1e-6), t = share(own.map((p) => p.end), 0.95);
    return own.length && t < last - 1e-6 ? t : null;
  }
}
/** A piece `s` seconds after it left: slowed by the air, pulled down. */
function place(p: Piece, s: number): [number, number, number] {
  const e = p.tau * (1 - Math.exp(-s / p.tau));
  return [p.x + p.vx * e, p.y + (p.vy + G * p.tau) * e - G * p.tau * s, p.z + p.vz * e];
}
