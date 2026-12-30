import type { HeightGrid } from './sandLight';

/**
 * Wind ripples on dry sand, as a piece that repeats without a seam. The wind on this coast goes along ±z, so the crests run along x.
 *
 * - Spacing: "mostly between a few centimetres and ten centimetres", nearly straight low ridges that join in tuning forks (Southard, Introduction to Fluid
 *   Motions and Sediment Transport, 12.7, after Bagnold 1941 and Sharp 1963).
 * - The side toward the wind rises at 8 to 10 degrees (Sharp 1963); the other falls at about 30 to 34 degrees near the crest and runs out hollow (Bagnold
 *   1941, Sharp 1963, Pye and Tsoar 1990), all as told by Hoyle and Mehta 1999 (arXiv cond-mat/9910252). These here: 8 and 31 degrees.
 */
export const RIPPLES = {
  /** The piece's size, m, and its points: finer across the crests than along them. */
  width: 10.24, length: 5.12, nx: 512, nz: 1024,
  /** Crest to crest, m. */
  spacing: 0.094,
  /** Trough to crest, m. */
  height: 0.0075,
  /** The share of the spacing that is the side toward the wind. */
  windward: 0.68,
  /** How far the crests lie off square to the wind, as a slope (some 7 degrees), and how much spacing and direction wander. */
  oblique: 0.12, wander: 0.085,
};

function random(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** One ripple's height, 0 to 1, over its spacing `u` (0 to 1, downwind): the long side up, the short one down, steep at the crest and hollow at its foot. */
export function rippleProfile(u: number, windward = RIPPLES.windward): number {
  if (u < windward) {
    const t = u / windward;
    // A little hollow at the foot, straight up to a crest that is only just rounded.
    return t * t * (1.6 - 0.6 * t) * 0.55 + 0.45 * t;
  }
  const t = Math.min(1, (u - windward) / (1 - windward));
  return (1 - t) ** 2.4;
}

/**
 * Heights of one piece, m, with the middle at 0. `wind` is the way the sand was blown: +1 toward the land (+z), −1 out to sea.
 * The crests come from one wave whose height and phase wander (a sum of waves close to it, all fitting the piece), so they fork where that sum is near
 * nothing, as real ones do (the idea of phase fields: Tricard and others 2019, "Procedural phasor noise").
 */
export function rippleGrid(wind = 1, seed = 41, size = RIPPLES): HeightGrid {
  const { width, length, nx, nz, spacing, height, oblique, wander } = size;
  const heights = new Float32Array(nx * nz);
  const next = random(seed);
  const normal = () => Math.sqrt(-2 * Math.log(1 - next())) * Math.cos(2 * Math.PI * next());
  const kz = Math.round(length / spacing);
  const kx = Math.round(oblique * width / spacing);
  // The wandering part alone is slow: worked out on a coarse grid, then read in between.
  const cx = 256, cz = 256, waves = 44;
  const real = new Float32Array(cx * cz), imag = new Float32Array(cx * cz);
  const alongC = new Float32Array(cx), alongS = new Float32Array(cx);
  /** Adds the wave cos and sin of `phase + 2π (a·x + b·z)` over the coarse grid, worked out one row and one column at a time. */
  const add = (a: number, b: number, phase: number, each: (at: number, cos: number, sin: number) => void) => {
    for (let i = 0; i < cx; i += 1) { alongC[i] = Math.cos(2 * Math.PI * a * i / cx); alongS[i] = Math.sin(2 * Math.PI * a * i / cx); }
    for (let j = 0; j < cz; j += 1) {
      const c = Math.cos(phase + 2 * Math.PI * b * j / cz), s = Math.sin(phase + 2 * Math.PI * b * j / cz);
      for (let i = 0; i < cx; i += 1) each(j * cx + i, c * alongC[i] - s * alongS[i], s * alongC[i] + c * alongS[i]);
    }
  };
  for (let w = 0; w < waves; w += 1) {
    const a = Math.round(normal() * wander * width / spacing), b = Math.round(normal() * wander * 0.7 * length / spacing), phase = 2 * Math.PI * next();
    add(a, b, phase, (at, cos, sin) => { real[at] += cos; imag[at] += sin; });
  }
  // Broad, low hummocks under them (half a metre to two metres, under a centimetre): a beach is never level. No source for their size: looked at.
  const swells: { a: number; b: number; p: number; h: number }[] = [];
  for (let w = 0; w < 22; w += 1) {
    const k = 0.55 + 1.25 * next(), turn = 2 * Math.PI * next();
    const a = Math.round(k * Math.cos(turn) * width), b = Math.round(k * Math.sin(turn) * length);
    if (a || b) swells.push({ a, b, p: 2 * Math.PI * next(), h: 0.0012 / Math.hypot(a / width, b / length) });
  }
  const broad = new Float32Array(cx * cz);
  for (const s of swells) add(s.a, s.b, s.p, (at, _cos, sin) => { broad[at] += s.h * sin; });
  const middle = Math.sqrt(waves);
  let sum = 0;
  for (let j = 0; j < nz; j += 1) {
    const z = j * cz / nz, j0 = Math.floor(z), fz = z - j0, r0 = (j0 % cz) * cx, r1 = ((j0 + 1) % cz) * cx;
    for (let i = 0; i < nx; i += 1) {
      const x = i * cx / nx, i0 = Math.floor(x), fx = x - i0, c0 = i0 % cx, c1 = (i0 + 1) % cx;
      const w00 = (1 - fx) * (1 - fz), w10 = fx * (1 - fz), w01 = (1 - fx) * fz, w11 = fx * fz;
      const re = real[r0 + c0] * w00 + real[r0 + c1] * w10 + real[r1 + c0] * w01 + real[r1 + c1] * w11;
      const im = imag[r0 + c0] * w00 + imag[r0 + c1] * w10 + imag[r1 + c0] * w01 + imag[r1 + c1] * w11;
      const size = Math.hypot(re, im) / middle;
      let u = (kx * i / nx + kz * j / nz) + Math.atan2(im, re) / (2 * Math.PI);
      u -= Math.floor(u);
      if (wind < 0) u = 1 - u;
      // Low where the sum is weak (a fork), never higher than a ripple gets.
      const tall = Math.min(1, size * 1.55);
      const h = height * (tall * (rippleProfile(u) - 0.42)) + broad[r0 + c0] * w00 + broad[r0 + c1] * w10 + broad[r1 + c0] * w01 + broad[r1 + c1] * w11;
      heights[j * nx + i] = h;
      sum += h;
    }
  }
  sum /= heights.length;
  for (let i = 0; i < heights.length; i += 1) heights[i] -= sum;
  return { heights, nx, nz, dx: width / nx, dz: length / nz };
}

/** How many old prints lie on a square metre of trodden sand, and how deep the wind has left them, m: choices, looked at. */
const TRODDEN = { each: 5.5, deep: 0.017 };

/** Trodden sand: the same piece's size, full of old prints the wind has rounded off. No ripples last where people walk. */
export function troddenGrid(seed = 97, size = RIPPLES): HeightGrid {
  const { width, length } = size, nx = size.nx, nz = size.nz / 2;
  const heights = new Float32Array(nx * nz), next = random(seed);
  const dx = width / nx, dz = length / nz;
  for (let n = Math.round(TRODDEN.each * width * length); n > 0; n -= 1) {
    const x = next() * nx, z = next() * nz, turn = 2 * Math.PI * next(), c = Math.cos(turn), s = Math.sin(turn);
    const long = 0.1 + 0.035 * next(), wide = 0.05 + 0.03 * next(), deep = TRODDEN.deep * (0.25 + 0.75 * next());
    const reach = 2.3 * long, ri = Math.ceil(reach / dx), rj = Math.ceil(reach / dz);
    for (let j = -rj; j <= rj; j += 1) for (let i = -ri; i <= ri; i += 1) {
      const a = (i * dx * s + j * dz * c) / long, b = (i * dx * c - j * dz * s) / wide, r = a * a + b * b;
      if (r > 5.3) continue;
      // A round hollow with its sand round it, which holds what the hollow lost.
      const at = ((Math.floor(z) + j + 2 * nz) % nz) * nx + (Math.floor(x) + i + 2 * nx) % nx;
      heights[at] -= deep * (1 - r) * Math.exp(-r);
    }
  }
  return { heights, nx, nz, dx, dz };
}
