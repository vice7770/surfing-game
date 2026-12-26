/**
 * Dev only: the surf film's cameras (`surfMovie.ts`), planned over a whole ride that is known beforehand
 * (`scripts/surf-film/scout.ts`). Smoothing looks both ways in time, so nothing lags and nothing jerks, and the line of sight
 * is kept over the water as it will be, not as it was. Everything is in metres and seconds of the sea.
 *
 * `channel`: from a boat ahead of the surfer and toward the beach, looking back at the face. `drone`: high, behind the shoulder.
 */
import { ROW } from './surfHand';

export interface Ride { rows: number[][]; grids: { at: number[]; h: number[]; w: number[] }[]; size: [number, number]; stand?: number; fell?: number }
/** `distance` to the surfer, m; `angle`: the way from the surfer to the camera, degrees from straight ahead along the wave (0) to straight to the beach (90); `height` over the water where the camera stands, m; `fov` top to bottom, degrees, and `wide` until the surfer stands. */
export interface CameraWish { distance: number; angle: number; height: number; fov: number; wide?: number; lead?: number; up?: number; place?: number; aim?: number; least?: number; most?: number; top?: number }
export type Shot = [x: number, y: number, z: number, tx: number, ty: number, tz: number, fov: number];
export const CHANNEL: CameraWish = { distance: 16, angle: 10, height: 1.2, fov: 15, wide: 20, lead: 0.9, up: -0.12, place: 0.8, aim: 0.26, least: -20, most: 60, top: 3.2 };
export const DRONE: CameraWish = { distance: 12, angle: 200, height: 5.5, fov: 36, lead: 4, up: 0.8, place: 0.9, aim: 0.35 };

const STEP = 1 / 60, RAD = Math.PI / 180, I = Object.fromEntries(ROW.map((name, i) => [name, i])) as Record<(typeof ROW)[number], number>;
/** A Gaussian of `sigma` s fitted with a straight line at every step: no lag, and no pull toward the middle at the ends. */
export function smooth(list: number[], sigma: number, step = STEP): number[] {
  const reach = Math.ceil((3 * sigma) / step);
  return list.map((_, i) => {
    let s0 = 0, s1 = 0, s2 = 0, v0 = 0, v1 = 0;
    for (let j = Math.max(0, i - reach); j <= Math.min(list.length - 1, i + reach); j += 1) {
      const d = j - i, w = Math.exp(-0.5 * ((d * step) / sigma) ** 2);
      s0 += w; s1 += w * d; s2 += w * d * d; v0 += w * list[j]; v1 += w * d * list[j];
    }
    const det = s0 * s2 - s1 * s1;
    return det > 1e-9 ? (s2 * v0 - s1 * v1) / det : v0 / s0;
  });
}
const most = (list: number[], half: number) => list.map((_, i) => { let m = -Infinity; for (let j = Math.max(0, i - half); j <= Math.min(list.length - 1, i + half); j += 1) m = Math.max(m, list[j]); return m; });

/** The water round the surfer at a step of the ride: its height, m, and its white, 0 to 1. Outside what was kept: still water. */
export function waterOf(ride: Ride): (step: number, x: number, z: number) => [number, number] {
  const [nx, nz] = ride.size, first = ride.rows[0][0];
  const read = (n: number, x: number, z: number): [number, number] | undefined => {
    const g = ride.grids[n]; if (!g) return undefined;
    const u = x - g.at[1], v = z - g.at[2]; if (!(u >= 0 && v >= 0 && u < nx - 1 && v < nz - 1)) return undefined;
    const i = Math.floor(u), k = Math.floor(v), a = u - i, b = v - k, o = k * nx + i;
    const mix = (f: number[]) => ((f[o] * (1 - a) + f[o + 1] * a) * (1 - b) + (f[o + nx] * (1 - a) + f[o + nx + 1] * a) * b) / 100;
    return [mix(g.h), mix(g.w)];
  };
  return (step, x, z) => {
    const at = (ride.rows[Math.min(step, ride.rows.length - 1)][0] - first) / (6 * STEP), n = Math.floor(at + 1e-6), one = read(n, x, z), two = read(n + 1, x, z) ?? one;
    if (!one || !two) return [0, 0];
    const f = Math.min(1, Math.max(0, at - n)); return [one[0] + (two[0] - one[0]) * f, one[1] + (two[1] - one[1]) * f];
  };
}

export interface CameraPlan { shots: Shot[]; worst: { over: number; step: number }; note: Record<string, number> }
/** The camera at every step from `from` to `to` of the ride. */
export function planCamera(ride: Ride, wish: CameraWish, from: number, to: number): CameraPlan {
  const rows = ride.rows.slice(from, to + 1), water = waterOf(ride), n = rows.length;
  const up = (r: number[]) => r[I.phase] !== 5; // on the board
  // What the picture is of: the surfer's middle, between board and head; in the water, the hips.
  const mid = (k: 0 | 1 | 2) => rows.map((r) => (up(r) ? (r[I.x + k] + r[I.ex + k]) / 2 : r[I.hx + k] + (k === 1 ? 0.3 : 0)));
  const [mx, my, mz] = [mid(0), mid(1), mid(2)];
  const bx = smooth(mx, wish.place ?? 0.8), bz = smooth(mz, wish.place ?? 0.8), ax = smooth(mx, wish.aim ?? 0.26), ay = smooth(my, 1.6 * (wish.aim ?? 0.26)), az = smooth(mz, wish.aim ?? 0.26);
  const place = (i: number, deg: number) => [bx[i] - wish.distance * Math.cos(deg * RAD), bz[i] + wish.distance * Math.sin(deg * RAD)];
  /** How high the camera has to be at step `i` to see the surfer from knees to head over all water in between, and to stay clear of the water itself. From 0.7 s before a fall on only that: the camera stays low and lets the sea close over him. */
  const sight = ride.fell === undefined ? n : Math.round((ride.fell - 0.7) / STEP) - from;
  const need = (i: number, x: number, z: number): number => {
    const r = rows[i]; let high = -Infinity;
    for (const [px, py, pz, near] of i < sight ? [[r[I.x], r[I.y] + 0.45, r[I.z], 3], [r[I.ex], r[I.ey], r[I.ez], 1.2]] : []) {
      const far = Math.hypot(x - px, z - pz);
      for (let d = near; d < far; d += 0.5) { const [h, w] = water(from + i, px + ((x - px) * d) / far, pz + ((z - pz) * d) / far); high = Math.max(high, py + ((h + 0.12 + 0.5 * w - py) * far) / d); }
    }
    for (const dx of [-1.5, 0, 1.5]) for (const dz of [-2, -1, 0, 1, 2]) { const [h, w] = water(from + i, x + dx, z + dz); high = Math.max(high, h + 0.6 + 0.8 * w); }
    return high;
  };
  const base = (x: (i: number) => number[]) => smooth(rows.map((_, i) => water(from + i, x(i)[0], x(i)[1])[0]), 0.8).map((h) => h + wish.height);
  let rest = base((i) => place(i, wish.angle));
  // The best way round to see him, ten times a second, over the whole ride at once.
  let angle = rows.map(() => wish.angle);
  if (wish.least !== undefined) {
    const every = 6, places = Math.ceil(n / every), angles: number[] = []; for (let a = wish.least; a <= wish.most!; a += 5) angles.push(a);
    const cost: number[][] = [], came: number[][] = [];
    for (let p = 0; p < places; p += 1) {
      cost.push([]); came.push([]);
      for (let a = 0; a < angles.length; a += 1) {
        const [x, z] = place(p * every, angles[a]), over = Math.max(0, need(p * every, x, z) - rest[p * every]);
        const here = Math.min(9, over * over) + 0.15 * over + 0.6 * ((angles[a] - wish.angle) / 25) ** 2;
        let best = Infinity, by = a;
        if (p === 0) best = 0; else for (let b = Math.max(0, a - 2); b <= Math.min(angles.length - 1, a + 2); b += 1) { const c = cost[p - 1][b] + 1.2 * Math.abs(a - b) + 1.2 * (a - b) ** 2; if (c < best) { best = c; by = b; } }
        cost[p].push(best + here); came[p].push(by);
      }
    }
    const path: number[] = []; let a = cost[places - 1].indexOf(Math.min(...cost[places - 1]));
    for (let p = places - 1; p >= 0; p -= 1) { path[p] = angles[a]; a = came[p][a]; }
    angle = smooth(rows.map((_, i) => path[Math.floor(i / every)]), 0.9);
  }
  const where = rows.map((_, i) => place(i, angle[i])), needs = where.map(([x, z], i) => need(i, x, z));
  rest = base((i) => where[i]);
  const height = smooth(most(needs.map((h, i) => Math.min(wish.top ?? 12, Math.max(rest[i], h))), 36), 0.55);
  // The long lens closes in while he gets up.
  const up0 = ride.stand === undefined ? 0 : Math.round(ride.stand / STEP) - from, lens = smooth(rows.map((r, i) => (i < up0 + 40 ? wish.wide ?? wish.fov : up(r) ? wish.fov : wish.fov + 3)), 0.5);
  const shots = rows.map((_, i): Shot => [where[i][0], height[i], where[i][1], ax[i] - (wish.lead ?? 0), ay[i] + (wish.up ?? 0), az[i], lens[i]]);
  let worst = { over: Infinity, step: 0 }; needs.forEach((h, i) => { if (height[i] - h < worst.over) worst = { over: height[i] - h, step: from + i }; });
  return { shots, worst, note: { lowest: Math.min(...height), highest: Math.max(...height), least: Math.min(...angle), most: Math.max(...angle) } };
}

/** Where the film leaves the ride, a step of it: 0.3 s after the surfer, still on the board, goes over the back of the wave for good; else, after a fall, when the head has been under for 0.5 s, 2.6 s after it at the latest. No empty board. */
export function endOf(ride: Ride): number {
  const { rows } = ride, last = rows.length - 1, fell = ride.fell === undefined ? last : Math.min(last, Math.round(ride.fell / STEP)), water = waterOf(ride);
  let over = fell; while (over > 0 && (rows[over][I.ahead] ?? -1) < 0) over -= 1;
  if (over < fell - 6) return Math.min(last, over + 18);
  for (let i = fell, under = 0; i < Math.min(last, fell + 156); i += 1) { const r = rows[i]; under = r[I.ey] + 0.1 < water(i, r[I.ex], r[I.ez])[0] ? under + 1 : 0; if (under >= 30) return i; }
  return Math.min(last, fell + 156);
}
