/**
 * Dev only: a mass of single pieces of foam in numbers, the same for the still cloud (`foamStillCloud`) and for the engine's
 * moving pieces, so that one can be held against the other: how large they are, how uneven the top and the toe are along the
 * crest and at what lengths, how much of the mass is hollows.
 *
 * All over one stretch of one crest. "Along" is metres of crest, "ahead" metres in front of it.
 */
import { FOAM_PACKED } from '../scene/foamLive/foamFill';

/** Lengths along the crest from one lump to the next, m, that are looked at each by itself. */
export const FOAM_BANDS = [[0.2, 0.5], [0.5, 1], [1, 2.5], [2.5, 8.1]] as const;
/** The crest at a place along the beach: where it is, and its water. */
export interface MeasuredCrest { from: number; to: number; z(x: number): number; water(x: number, z: number): number }
export interface FoamMeasure {
  pieces: number;
  /** Across, m: the middle one, the largest tenth's smallest, the largest; the share of all foam in pieces over 15 cm. */
  across: [number, number, number];
  large: number;
  /** Loose foam, m³ a metre of crest, and how deep it is in the mean where it is, m. */
  foam: number;
  deep: number;
  /** How high the top stands over the water inside the mass, cm: in the mean, and what a twentieth of it passes. */
  stands: [number, number];
  /** How far the top goes up and down along the crest, cm (standard deviation), at each of `FOAM_BANDS`; and the toe back and forth. */
  top: number[];
  toe: number[];
  /** Of the places inside the mass, the share where the foam is less than half as deep as round them. */
  hollows: number;
}

const CELL = 0.1;
/** Ahead of the crest, m: from, to. */
const REACH = [-1.5, 6] as const;

/** The spread of `line` (a value every `CELL` m) at the wavelengths of each band. */
export function bandSpread(line: ArrayLike<number>): number[] {
  const n = line.length;
  let mean = 0; let lean = 0; let square = 0;
  for (let i = 0; i < n; i += 1) mean += line[i] / n;
  for (let i = 0; i < n; i += 1) { const u = i - (n - 1) / 2; lean += u * line[i]; square += u * u; }
  lean /= square;
  const power = FOAM_BANDS.map(() => 0);
  for (let k = 1; k <= n / 2; k += 1) {
    const long = (n * CELL) / k;
    const band = FOAM_BANDS.findIndex(([from, to]) => long >= from && long < to);
    if (band < 0) continue;
    let re = 0; let im = 0;
    for (let i = 0; i < n; i += 1) {
      const v = line[i] - mean - lean * (i - (n - 1) / 2);
      re += v * Math.cos((2 * Math.PI * k * i) / n);
      im += v * Math.sin((2 * Math.PI * k * i) / n);
    }
    power[band] += ((k === n / 2 ? 1 : 2) * (re * re + im * im)) / n ** 2;
  }
  return power.map(Math.sqrt);
}

/** `scale`: how much foam a piece stands for over its own ball's (the still cloud counts fewer pieces for the same foam). */
export function measureFoam(place: Float32Array, move: Float32Array, crest: MeasuredCrest, scale = 1): FoamMeasure {
  const nu = Math.round((crest.to - crest.from) / CELL);
  const na = Math.round((REACH[1] - REACH[0]) / CELL);
  const top = new Float64Array(nu * na);
  const WIDE = 0.25;
  const mu = Math.round((crest.to - crest.from) / WIDE);
  const ma = Math.round((REACH[1] - REACH[0]) / WIDE);
  const depth = new Float64Array(mu * ma);
  const across: number[] = [];
  let all = 0;
  let large = 0;
  for (let n = 0; n < place.length / 4; n += 1) {
    if (place[4 * n + 3] < 0) continue;
    const [x, y, z] = place.subarray(4 * n, 4 * n + 3);
    const u = x - crest.from;
    const a = z - crest.z(x) - REACH[0];
    if (u < 0 || x >= crest.to || a < 0 || a >= REACH[1] - REACH[0]) continue;
    const d = move[4 * n + 3] % 1;
    const over = y - crest.water(x, z);
    const own = ((Math.PI / 6) * d ** 3 * scale) / FOAM_PACKED;
    across.push(d);
    all += own;
    if (d > 0.15) large += own;
    // Its top, over all the cells it covers.
    const r = d / 2;
    for (let i = Math.floor((u - r) / CELL + 0.5); i <= Math.floor((u + r) / CELL - 0.5) || i === Math.floor(u / CELL); i += 1) for (let j = Math.floor((a - r) / CELL + 0.5); j <= Math.floor((a + r) / CELL - 0.5) || j === Math.floor(a / CELL); j += 1) {
      if (i < 0 || j < 0 || i >= nu || j >= na) continue;
      top[j * nu + i] = Math.max(top[j * nu + i], over + r);
    }
    const gu = u / WIDE - 0.5;
    const ga = a / WIDE - 0.5;
    const [i, j] = [Math.floor(gu), Math.floor(ga)];
    for (const [di, dj] of [[0, 0], [1, 0], [0, 1], [1, 1]]) if (i + di >= 0 && j + dj >= 0 && i + di < mu && j + dj < ma) depth[(j + dj) * mu + i + di] += (own / WIDE ** 2) * Math.abs(1 - di - gu + i) * Math.abs(1 - dj - ga + j);
  }
  across.sort((p, q) => p - q);
  const at = (q: number) => across[Math.floor(q * (across.length - 1))] ?? 0;
  // The mass: where the foam round a place is a quarter as deep as in its deepest row.
  const rowDeep = Array.from({ length: ma }, (_, j) => depth.subarray(j * mu, (j + 1) * mu).reduce((p, q) => p + q, 0) / mu);
  const most = Math.max(...rowDeep);
  const rows = rowDeep.map((d, j) => ({ d, j })).filter(({ d }) => d > 0.4 * most);
  const [front, back] = [rows[0]?.j ?? 0, rows[rows.length - 1]?.j ?? 0];
  // The top along the crest, each row of the mass by itself, their squares' mean.
  const tops = FOAM_BANDS.map(() => 0);
  const from = Math.round((front * WIDE) / CELL);
  const to = Math.round(((back + 1) * WIDE) / CELL);
  for (let j = from; j < to; j += 1) bandSpread(top.subarray(j * nu, (j + 1) * nu)).forEach((v, k) => { tops[k] += v * v / (to - from); });
  const heights = [...top.subarray(from * nu, to * nu)].sort((p, q) => p - q);
  // The toe: from ahead back, the first of three cells in a row with foam that stands 3 cm out.
  const toe = Float64Array.from({ length: nu }, (_, i) => {
    for (let j = na - 1; j > 2; j -= 1) if ([0, 1, 2].every((k) => top[(j - k) * nu + i] > 0.03)) return j * CELL;
    return 0;
  });
  let inside = 0;
  let hollow = 0;
  for (let j = front; j <= back; j += 1) for (let i = 2; i < mu - 2; i += 1) {
    let sum = 0;
    let count = 0;
    for (let dj = -2; dj <= 2; dj += 1) for (let di = -2; di <= 2; di += 1) if ((di || dj) && di * di + dj * dj <= 5 && j + dj >= 0 && j + dj < ma) { sum += depth[(j + dj) * mu + i + di]; count += 1; }
    if (sum / count < 0.25 * most) continue;
    inside += 1;
    if (depth[j * mu + i] < (0.5 * sum) / count) hollow += 1;
  }
  return {
    pieces: across.length, across: [at(0.5), at(0.9), at(1)], large: large / all, foam: all / (crest.to - crest.from), deep: rows.reduce((p, { d }) => p + d, 0) / rows.length,
    stands: [(100 * heights.reduce((p, q) => p + q, 0)) / heights.length, 100 * heights[Math.floor(0.95 * (heights.length - 1))]],
    top: tops.map((v) => 100 * Math.sqrt(v)), toe: bandSpread(toe).map((v) => 100 * v), hollows: hollow / Math.max(1, inside),
  };
}

/** `move` with each piece's size taken from the like-placed piece, by size, of another mass: the largest gets the largest. */
export function withSizesOf(place: Float32Array, move: Float32Array, other: { place: Float32Array; move: Float32Array }): Float32Array {
  const live = (p: Float32Array) => Array.from({ length: p.length / 4 }, (_, n) => n).filter((n) => p[4 * n + 3] >= 0);
  const sizes = live(other.place).map((n) => other.move[4 * n + 3] % 1).sort((p, q) => p - q);
  const mine = live(place).sort((p, q) => (move[4 * p + 3] % 1) - (move[4 * q + 3] % 1));
  const out = move.slice();
  mine.forEach((n, rank) => { out[4 * n + 3] = Math.floor(move[4 * n + 3]) + Math.max(0.001, Math.min(0.999, sizes[Math.floor((rank / mine.length) * sizes.length)])); });
  return out;
}

export interface FoamStir {
  pieces: number;
  /** How far a piece goes past the pieces within `BESIDE` of it in the step, cm: the middle one, nine tenths, 99 of a hundred. */
  apart: [number, number, number];
  /** How much its speed changes in the step, m/s: the same three. */
  jolt: [number, number, number];
  /** How far it lands from where its speed was taking it, cm: the same three. */
  off: [number, number, number];
}

const BESIDE = 0.15;

/** The pieces within `near` m of the eye from one step (`place`, `move`) to the next, a `dt` later. */
export function measureStir(place0: Float32Array, move0: Float32Array, place1: Float32Array, move1: Float32Array, eye: { x: number; y: number; z: number }, near: number, dt = 1 / 60): FoamStir {
  const cells = new Map<string, number[]>();
  const at: number[] = [];
  const key = (n: number, i = 0, j = 0, k = 0) => `${Math.floor(place0[n] / BESIDE) + i},${Math.floor(place0[n + 1] / BESIDE) + j},${Math.floor(place0[n + 2] / BESIDE) + k}`;
  for (let n = 0; n < place0.length; n += 4) {
    // The same piece still: alive before and older now.
    if (place0[n + 3] < 0 || !(place1[n + 3] > place0[n + 3])) continue;
    if (Math.hypot(place0[n] - eye.x, place0[n + 1] - eye.y, place0[n + 2] - eye.z) > near) continue;
    at.push(n);
    const cell = key(n);
    if (cells.has(cell)) cells.get(cell)!.push(n); else cells.set(cell, [n]);
  }
  const apart: number[] = [];
  const jolt: number[] = [];
  const off: number[] = [];
  for (const n of at) {
    const goes = [0, 1, 2].map((c) => place1[n + c] - place0[n + c]);
    jolt.push(Math.hypot(...[0, 1, 2].map((c) => move1[n + c] - move0[n + c])));
    off.push(100 * Math.hypot(...[0, 1, 2].map((c) => goes[c] - dt * move0[n + c])));
    const mean = [0, 0, 0];
    let count = 0;
    for (let i = -1; i <= 1; i += 1) for (let j = -1; j <= 1; j += 1) for (let k = -1; k <= 1; k += 1) for (const m of cells.get(key(n, i, j, k)) ?? []) {
      if (m === n || Math.hypot(place0[m] - place0[n], place0[m + 1] - place0[n + 1], place0[m + 2] - place0[n + 2]) > BESIDE) continue;
      for (let c = 0; c < 3; c += 1) mean[c] += place1[m + c] - place0[m + c];
      count += 1;
    }
    if (count > 2) apart.push(100 * Math.hypot(...goes.map((v, c) => v - mean[c] / count)));
  }
  const spread = (line: number[]): [number, number, number] => { line.sort((a, b) => a - b); return [0.5, 0.9, 0.99].map((q) => line[Math.floor(q * (line.length - 1))] ?? 0) as [number, number, number]; };
  return { pieces: at.length, apart: spread(apart), jolt: spread(jolt), off: spread(off) };
}
