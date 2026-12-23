/**
 * The steep face as a map (part 2, a trial; nothing in the game uses it). Beside the white the points of the sea's own face move across shore, each at its own height, toward a target shape.
 * One lane (a line across shore) carries eight numbers: the crest's place `zc`, the own face's length `L` and its half-way place `m`, the crest's and the foot's levels, the crest's step forward `d`, the share `g`
 * of the new shape and the wave's own pace `c`. Between lanes they are blended by a cubic B-spline, then the formula is worked out once. u is a point's own distance ahead of the crest, m; q its share of the height.
 */
export const LANE = 2;
/**
 * The target is two arcs that meet in one tangent: an even hollow bend from the flat water up to STEEPEST, and a small round shoulder over the crest that takes TOP of the height. The even bend is the kindest foot
 * with this height and this steepness (its radius is 1.11 heights, 2.7 m on a wave of 2.4 m), and its thirds, 32, 56 and 74 degrees, still lie inside what can be read from the clip.
 */
export const STEEPEST = (80 * Math.PI) / 180, TOP = 0.08;
const VERS = 1 - Math.cos(STEEPEST), ROUND = TOP / VERS, HOLLOW = (1 - TOP) / VERS, WIDE = (HOLLOW + ROUND) * Math.sin(STEEPEST);
export const STAND = [0.65, 0.9] as const;
export const BACK = 10, AHEAD = 12, GROW = Number((globalThis as any).process?.env?.GROW ?? 2.5);
export interface Lane { zc: number; L: number; m: number; top: number; low: number; d: number; g: number; c: number }
export const KEYS = ['zc', 'L', 'm', 'top', 'low', 'd', 'g', 'c'] as const;
const clamp = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v);
export const smooth = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
/** The target's distance ahead of the crest, m, at a share p under the crest of a wave H high. */
export function target(p: number, H: number): number {
  if (p <= TOP) { const c = ROUND - p; return Math.max(1e-6, H * Math.sqrt(Math.max(0, ROUND * ROUND - c * c))); }
  const c = HOLLOW - (1 - p); return H * (WIDE - Math.sqrt(Math.max(0, HOLLOW * HOLLOW - c * c)));
}
/** The own face as two numbers know it: the share of the height left at u m ahead of the crest. */
export function own(u: number, L: number, m: number): number { if (u <= 0) return 1; if (u >= L) return 0; return 1 - smooth((u / L) ** (Math.log(0.5) / Math.log(m / L))); }
export interface Point { z: number; q: number; w: number }
/** Where a point of the sea's own surface goes: its new place z, its share of the height, and how far its height is taken from the lane (w) and not from the sea. */
export function place(l: Lane, u: number, out: Point): Point {
  const H = l.top - l.low;
  if (!(l.g > 0) || !(H > 0.05)) { out.z = l.zc + u; out.q = own(u, l.L, l.m); out.w = 0; return out; }
  if (u <= 0) { out.z = l.zc + u + l.d * smooth(1 + u / BACK); out.q = 1; out.w = 0; return out; }
  const foot = target(1, H) ** l.g * l.L ** (1 - l.g);
  if (u >= l.L) { out.z = l.zc + u + (l.d + foot - l.L) * (1 - smooth((u - l.L) / AHEAD)); out.q = 0; out.w = 0; return out; }
  const q = own(u, l.L, l.m), t = target(1 - q, H);
  out.z = l.zc + l.d + t ** l.g * u ** (1 - l.g); out.q = q; out.w = smooth(l.g / 0.25) * smooth(u / (0.16 * l.L)) * smooth((l.L - u) / (0.12 * l.L)); return out;
}
/** The four lanes round x blended (uniform cubic B-spline): never outside what they hold, and smooth to its second slope. */
export function blend(lanes: (Lane | undefined)[], x0: number, x: number, out: Lane): boolean {
  const s = (x - x0) / LANE, i = Math.floor(s), t = s - i, t2 = t * t, t3 = t2 * t, w = [(1 - 3 * t + 3 * t2 - t3) / 6, (4 - 6 * t2 + 3 * t3) / 6, (1 + 3 * t + 3 * t2 - 3 * t3) / 6, t3 / 6];
  for (const k of KEYS) out[k] = 0;
  for (let n = 0; n < 4; n += 1) { const l = lanes[i - 1 + n]; if (!l) return false; for (const k of KEYS) out[k] += w[n] * l[k]; }
  return true;
}
/** The sea a trial reads: height, along and across flow at a place. */
export interface Sea { eta(x: number, z: number): number; w(x: number, z: number): number; white(x: number, z: number): number; depth(x: number, z: number): number }
/** How much of the new shape by metres ahead of the white (behind it: negative). */
export function reach(a: number, full = 1, far = 14): number { return a >= 0 ? 1 - smoothish((a - full) / (far - full)) : smooth((a + 12) / 7); }
const smoothish = (t: number) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t) * 0.55 + t * 0.45; };

export interface Options { way: 1 | -1; x0: number; lanes: number; share: (x: number) => number; keep?: number }
/** One wave's face, followed from step to step. */
export class SteepWave {
  readonly lanes: Lane[] = []; readonly mid: number[] = []; readonly aux: number[][] = []; front: number; frontV = 0; pace = 6.5; zf = NaN; readonly born: number; alive = true; seen: number; grown = 0;
  constructor(readonly o: Options, front: number, z: number, t: number) { this.front = front; this.born = t; this.seen = t; this.zf = z; for (let n = 0; n < o.lanes; n += 1) { this.lanes.push({ zc: NaN, L: 9, m: 4, top: 0, low: 0, d: 0, g: 0, c: 5.5 }); this.mid.push(NaN); } }
  x(n: number): number { return this.o.x0 + n * LANE; }
  /** `lead`: the white's leading end on this wave now, or NaN. */
  step(sea: Sea, lead: number, t: number, dt: number): void {
    const { way } = this.o;
    if (lead === lead) { this.seen = t; const miss = (lead - this.front) * way; if (this.born === t || this.frontV === 0) this.frontV = 6; this.frontV = clamp(this.frontV + (miss * 2.2 - (this.frontV - this.pace) * 2.6) * dt, 0, 12); this.pace += (this.frontV - this.pace) * dt / 1.5; this.front += way * this.frontV * dt; } else this.front += way * this.frontV * dt * (t - this.seen < 0.5 ? 1 : 0);
    const life = smooth((t - this.born) / 1.2) * (1 - smooth((t - this.seen - 0.4) / 1.2)); if (t - this.seen > 1.8) this.alive = false;
    const n0 = clamp(Math.round((this.front - this.o.x0) / LANE), 0, this.o.lanes - 1); this.zf += 5.5 * dt;
    // The whole wave's own growth: slow, so that the face changes under a surfer over GROW seconds, whatever the floor does.
    this.grown += clamp(this.o.share(this.front + way * 2) - this.grown, -dt / 1.5, dt / GROW);
    const one = (n: number, guess: number): number => {
      const l = this.lanes[n], x = this.x(n); const from = l.zc === l.zc ? l.zc + l.c * dt : guess; if (from !== from) return NaN;
      // The crest: the highest point within 2.5 m of where it is due, placed between cells by a parabola.
      let k = 0, best = -1e9; for (let j = -5; j <= 5; j += 1) { const v = sea.eta(x, from + j * 0.5); if (v > best) { best = v; k = j; } }
      const z1 = from + k * 0.5, a = sea.eta(x, z1 - 1), b = sea.eta(x, z1), e = sea.eta(x, z1 + 1), den = a - 2 * b + e, z = z1 + (den < -1e-6 ? clamp(0.5 * (a - e) / den, -0.7, 0.7) : 0), top = b + (den < -0.01 ? Math.min(0.15, (a - e) ** 2 / (-8 * den)) : 0);
      let low = top, zl = z; for (let s = 1; s <= 15; s += 0.5) { const v = sea.eta(x, z + s); if (v < low - 0.004) { low = v; zl = z + s; } else if (v > low + 0.12) break; }
      const H = top - low, near = low + 0.04 * H; let L = 1.5, m = 0.7; for (let s = 0.25; s <= zl - z; s += 0.25) { const v = sea.eta(x, z + s); if (v > low + 0.5 * H) m = s; if (v > near) L = s; }
      L = clamp(L * 1.12, 2.5, 16);
      // The face's half-way place: where the sea itself passes half the height, between two samples; the steep part of the face gives it far more exactly than the flat top gives the crest.
      const half = (l.top === 0 && l.low === 0 ? low : l.low) * 0.5 + (l.top === 0 && l.low === 0 ? top : l.top) * 0.5; let zm = NaN; for (let s = 0; s < zl - z + 1; s += 0.25) { const v0 = sea.eta(x, z + s), v1 = sea.eta(x, z + s + 0.25); if (v0 >= half && v1 < half) { zm = z + s + (0.25 * (v0 - half)) / (v0 - v1); break; } } if (zm !== zm) zm = z + m;
      m = clamp(zm - z, 0.22 * L, 0.72 * L);
      const fresh = l.zc !== l.zc; const f = (tau: number) => (fresh ? 1 : Math.min(1, dt / tau));
      const A = (this.aux[n] ??= [0, L, m]); A[1] += (L - A[1]) * f(0.4); A[2] += (m - A[2]) * f(0.4);
      if (fresh) { l.zc = zm - m; this.mid[n] = zm; } else { const due = this.mid[n] + l.c * dt; A[0] += (zm - due - A[0]) * Math.min(1, dt / 0.2); this.mid[n] = due + A[0] * 3 * dt; l.c = clamp(l.c + A[0] * 1.8 * dt, 3, 9); }
      l.top += (top - l.top) * f(0.15); if (fresh) { l.low = low; A[3] = 0; } else { A[3] += (clamp((low - l.low) / 0.3, -0.6, 0.6) - A[3]) * f(0.2); l.low += A[3] * dt; } l.L += (A[1] - l.L) * f(0.4); l.m += (A[2] - l.m) * f(0.4); l.zc = this.mid[n] - l.m;
      // A wave stands up only where it is high for the water under it (its own height over the still depth under the crest): none under STAND[0], all from STAND[1].
      const stand = smooth(((l.top - l.low) / Math.max(0.3, sea.depth(x, z)) - STAND[0]) / (STAND[1] - STAND[0])); A[4] = fresh || A[4] === undefined ? stand : A[4] + (stand - A[4]) * f(0.4);
      const ahead = (x - this.front) * way; const want = A[4] * life * reach(ahead) * Math.min(this.o.share(x), smooth(this.grown)) * smooth((H - 0.6) / 0.4) * smooth((-z - 14) / 14) * smooth((n - 1) / 3) * smooth((this.o.lanes - 2 - n) / 3);
      l.g += clamp(want - l.g, -0.8 * dt, 0.8 * dt); if (l.g < 1e-4) l.g = want > 0 ? 1e-4 : 0;
      // The crest's step forward: `keep` of what the change of shape takes from the face.
      let gap = 0; const hh = l.top - l.low; if (l.g > 0 && hh > 0.05) { for (let j = 0; j < 8; j += 1) { const u = l.L * ((j + 0.5) / 8), dq = own(l.L * (j / 8), l.L, l.m) - own(l.L * ((j + 1) / 8), l.L, l.m); gap += dq * (u - target(1 - own(u, l.L, l.m), hh) ** l.g * u ** (1 - l.g)); } }
      l.d = (this.o.keep ?? 0.5) * gap; return z;
    };
    let z = one(n0, this.zf); if (z === z) this.zf = z; let zz = z; for (let n = n0 + 1; n < this.o.lanes; n += 1) zz = one(n, zz); zz = z; for (let n = n0 - 1; n >= 0; n -= 1) zz = one(n, zz);
  }
}

/** What a contact point gets: the nearest surface point, its outward normal, how deep the point is square to it, the water's velocity there, and how much of all this is the steep face's (0: the sea's own). */
export interface Touch { y: number; z: number; nx: number; ny: number; nz: number; deep: number; vx: number; vy: number; vz: number; q: number; share: number; u: number; bend: number; rel: number }
const G = 9.81;
/** The board's side of the map: the nearest point of the drawn surface, square to it, and the water that runs up it. `was`: the same lanes `dt` ago, for the surface's own speed. */
export class SteepContact {
  private readonly l: Lane = { zc: 0, L: 0, m: 0, top: 0, low: 0, d: 0, g: 0, c: 0 }; private readonly b: Lane = { ...this.l }; private readonly s: Lane = { ...this.l }; private readonly p: Point = { z: 0, q: 0, w: 0 };
  constructor(readonly lanes: () => Lane[], readonly was: () => Lane[], readonly x0: number, readonly sea: Sea) {}
  private at(l: Lane, x: number, u: number, out: number[]): void { const p = place(l, u, this.p), e = p.w < 1 ? this.sea.eta(x, l.zc + u) : 0; out[0] = p.z; out[1] = e + p.w * (l.low + (l.top - l.low) * p.q - e); }
  touch(x: number, y: number, z: number, dt: number, flat: number, out: Touch): boolean {
    const { l, b, s } = this; if (!blend(this.lanes(), this.x0, x, l) || !(l.g > 1e-3)) return false;
    const H = l.top - l.low, foot = l.zc + l.d + target(1, H) ** l.g * l.L ** (1 - l.g); if (z < l.zc + l.d - BACK || z > foot + AHEAD) return false;
    // A first guess by the height on the steep part and by the place elsewhere, then Gauss-Newton on the way along the curve.
    const q0 = Math.min(0.98, Math.max(0.02, (y - l.low) / H)); let u: number; const e = Math.log(l.m / l.L) / Math.log(0.5);
    if (z < l.zc + l.d) u = Math.max(-BACK, (z - l.zc - l.d)); else if (z > foot) u = l.L + (z - foot) * 0.6; else { let lo = 0, hi = 1; for (let i = 0; i < 7; i += 1) { const v = 0.5 * (lo + hi); if (smooth(v) < 1 - q0) lo = v; else hi = v; } u = l.L * (0.5 * (lo + hi)) ** e; }
    const P = this.P, Q = this.Q, D = 0.02; let tz = 1, ty = 0, len = 1;
    for (let i = 0; i < 6; i += 1) { this.at(l, x, u - D, P); this.at(l, x, u + D, Q); tz = (Q[0] - P[0]) / (2 * D); ty = (Q[1] - P[1]) / (2 * D); len = tz * tz + ty * ty; const mz = 0.5 * (P[0] + Q[0]) - z, my = 0.5 * (P[1] + Q[1]) - y; let du = -(mz * tz + my * ty) / Math.max(1e-6, len); du = clamp(du, -1.5, 1.5); u = clamp(u + du, -BACK - 4, l.L + AHEAD + 4); if (Math.abs(du) < 1e-3) break; }
    this.at(l, x, u, P); const sz = P[0], sy = P[1], n = Math.sqrt(len); let nz = -ty / n, ny = tz / n; if (ny < 0 && nz < 0) { nz = -nz; ny = -ny; }
    // Along the shore: the same u a quarter of a metre to each side.
    let nx = 0; if (blend(this.lanes(), this.x0, x + 0.25, s)) { this.at(s, x + 0.25, u, Q); const ax = (Q[0] - sz) * 4, ay = (Q[1] - sy) * 4; nx = -(ax * nz + ay * ny); const k = 1 / Math.hypot(1, nx); nx *= k; ny *= k; nz *= k; }
    // The surface's own speed square to itself: where the same u was a step ago.
    let fast = l.c * nz; if (dt > 0 && blend(this.was(), this.x0, x, b)) { this.at(b, x, u, Q); fast = ((sz - Q[0]) * nz + (sy - Q[1]) * ny) / dt; if (this.p.w < 1) fast = fast; }
    // Along it the water runs up as the wave sees it: q² = (c − u₀)² − 2 g (height over the foot), never under a tenth of the pace.
    const c = l.c, base = c - flat, rel = Math.sqrt(Math.max((0.1 * c) ** 2, base * base - 2 * G * Math.max(0, sy - l.low)));
    const up = 1 / Math.hypot(ny, nz), ez = ny * up, ey = -nz * up; // the tangent in the section, toward the beach and down the face
    const along = c * ez - rel; // the wave's own pace along the tangent, less what the water does against it
    const share = this.p.w * smooth(1 + Math.min(0, u) / 2) * (u > l.L ? 1 - smooth((u - l.L) / 3) : 1);
    out.y = sy; out.z = sz; out.nx = nx; out.ny = ny; out.nz = nz; out.deep = (sz - z) * nz + (sy - y) * ny; out.vx = fast * nx; out.vy = fast * ny + along * ey; out.vz = fast * nz + along * ez; out.q = (sy - l.low) / H; out.u = u; out.rel = rel;
    out.share = u < 0 ? smooth(l.g / 0.25) * smooth(1 + u / 2) : u > l.L ? smooth(l.g / 0.25) * (1 - smooth((u - l.L) / 3)) : share;
    // The bend, for the upthrust: how fast the tangent turns along the curve.
    this.at(l, x, u - 0.12, P); this.at(l, x, u + 0.12, Q); const a1 = Math.atan2(sy - P[1], sz - P[0]), a2 = Math.atan2(Q[1] - sy, Q[0] - sz); out.bend = (a2 - a1) / Math.max(1e-3, 0.5 * (Math.hypot(sz - P[0], sy - P[1]) + Math.hypot(Q[0] - sz, Q[1] - sy)));
    return true;
  }
  private readonly P = [0, 0]; private readonly Q = [0, 0];
}

/** The same contact from a small table: the face under one body, STATIONS across it and ROWS along the section, at the two ends of a step. Built once a step; each contact point only looks it up. */
export const STATIONS = 5, ROWS = 96, APART = 0.5;
export class SteepPatch {
  readonly now = new Float64Array(STATIONS * ROWS * 2); readonly before = new Float64Array(STATIONS * ROWS * 2); x0 = 0; live = false; private c = 5; private low = 0; private H = 1; private g = 0; private flat = 0; private dt = 1 / 60; private readonly us = new Float64Array(ROWS); private readonly l: Lane = { zc: 0, L: 0, m: 0, top: 0, low: 0, d: 0, g: 0, c: 0 }; private readonly p: Point = { z: 0, q: 0, w: 0 }; private hint = 40; private L = 9;
  build(lanes: Lane[], was: Lane[], lanesFrom: number, sea: Sea, x: number, flat: number, dt: number): void {
    this.x0 = x - APART * 2; this.flat = flat; this.dt = dt; this.live = blend(lanes, lanesFrom, x, this.l) && this.l.g > 1e-3; if (!this.live) return; const m = this.l; this.c = m.c; this.low = m.low; this.H = m.top - m.low; this.g = m.g; this.L = m.L; const L = m.L;
    // Rows: 14 behind the crest, 62 on the face (closer at the shoulder), 20 over the flat water ahead. As shares of the lane's own length, so that a row stays the same water from station to station.
    for (let s = 0; s < STATIONS; s += 1) for (let k = 0; k < 2; k += 1) { if (!blend(k ? was : lanes, lanesFrom, this.x0 + s * APART, m)) { this.live = false; return; } const T = k ? this.before : this.now; for (let r = 0; r < ROWS; r += 1) { const v = r < 14 ? -5 * (((14 - r) / 14) ** 1.5) : r < 76 ? m.L * ((r - 14) / 62) ** 1.6 : m.L + ((r - 76) / 19) * 8; if (s === 2 && !k) this.us[r] = v; place(m, v, this.p); const e = this.p.w < 1 ? sea.eta(this.x0 + s * APART, m.zc + v) : 0; const o = (s * ROWS + r) * 2; T[o] = this.p.z; T[o + 1] = e + this.p.w * (m.low + (m.top - m.low) * this.p.q - e); } }
    void L;
  }
  /** `part`: how far into the step, 0 to 1. */
  touch(x: number, y: number, z: number, part: number, out: Touch): boolean {
    if (!this.live) return false; const { now, before } = this, f = Math.min(STATIONS - 1.001, Math.max(0, (x - this.x0) / APART)), s = Math.floor(f), tx = f - s, a = s * ROWS * 2, b = a + ROWS * 2, w00 = (1 - tx) * part, w01 = (1 - tx) * (1 - part), w10 = tx * part, w11 = tx * (1 - part);
    const Z = (r: number) => w00 * now[a + r * 2] + w01 * before[a + r * 2] + w10 * now[b + r * 2] + w11 * before[b + r * 2], Y = (r: number) => w00 * now[a + r * 2 + 1] + w01 * before[a + r * 2 + 1] + w10 * now[b + r * 2 + 1] + w11 * before[b + r * 2 + 1];
    let r = this.hint, best = (Z(r) - z) ** 2 + (Y(r) - y) ** 2; for (let step = 4; step > 0; step >>= 1) for (;;) { const n = r + step, q = r - step, dn = n < ROWS - 1 ? (Z(n) - z) ** 2 + (Y(n) - y) ** 2 : 1e9, dq = q > 0 ? (Z(q) - z) ** 2 + (Y(q) - y) ** 2 : 1e9; if (dn < best && dn <= dq) { best = dn; r = n; } else if (dq < best) { best = dq; r = q; } else break; }
    this.hint = r; const z0 = Z(r - 1), y0 = Y(r - 1), z1 = Z(r), y1 = Y(r), z2 = Z(r + 1), y2 = Y(r + 1); if (Math.min(r - 1, ROWS - 2 - r) < 1) return false;
    // A parabola through three rows: the foot of the square on it, by one Newton step from the middle one.
    const tz = 0.5 * (z2 - z0), ty = 0.5 * (y2 - y0), bz = z2 - 2 * z1 + z0, by = y2 - 2 * y1 + y0; let t = 0; for (let i = 0; i < 2; i += 1) { const pz = z1 + t * (tz + 0.5 * t * bz) - z, py = y1 + t * (ty + 0.5 * t * by) - y, vz = tz + t * bz, vy = ty + t * by; t -= (pz * vz + py * vy) / Math.max(1e-9, vz * vz + vy * vy + pz * bz + py * by); t = clamp(t, -0.75, 0.75); }
    const sz = z1 + t * (tz + 0.5 * t * bz), sy = y1 + t * (ty + 0.5 * t * by), vz = tz + t * bz, vy = ty + t * by, n = Math.hypot(vz, vy), ez = vz / n, ey = vy / n; let nz = -ey, ny = ez;
    const i = r + (t >= 0 ? 1 : -1), ta = Math.abs(t), mix = (A: Float64Array, o: number, c: number) => A[o + r * 2 + c] * (1 - ta) + A[o + i * 2 + c] * ta; const ax = (mix(now, b, 0) - mix(now, a, 0)) / APART, ay = (mix(now, b, 1) - mix(now, a, 1)) / APART; let nx = -(ax * nz + ay * ny); const k = 1 / Math.hypot(1, nx); nx *= k;
    const fz = ((1 - tx) * (mix(now, a, 0) - mix(before, a, 0)) + tx * (mix(now, b, 0) - mix(before, b, 0))) / this.dt, fy = ((1 - tx) * (mix(now, a, 1) - mix(before, a, 1)) + tx * (mix(now, b, 1) - mix(before, b, 1))) / this.dt, fast = (fz * nz + fy * ny) * k, base = this.c - this.flat, up = Math.max(0, sy - this.low), rel = Math.sqrt(Math.max((0.1 * this.c) ** 2, base * base - 19.62 * up)), along = this.c * ez - rel;
    out.y = sy; out.z = sz; out.nx = nx; out.ny = ny * k; out.nz = nz * k; out.deep = (sz - z) * nz + (sy - y) * ny; out.vx = fast * nx; out.vy = fast * ny * k + along * ey; out.vz = fast * nz * k + along * ez; out.q = up / this.H; out.rel = rel; out.bend = (vz * by - vy * bz) / (n * n * n); const u = this.us[r]; out.u = u; out.share = smooth(this.g / 0.25) * (r < 14 ? smooth(1 + u / 2) : r > 76 ? 1 - smooth((u - this.L) / 3) : 1); return true;
  }
}
