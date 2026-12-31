/**
 * What the breaking's friction does inside a step of the sea (dev only): the count behind `docs/research/m1-30fps-2026-12-25/ONE-WATER.md`, for the card's page (`water-parts-card.ts`) and the
 * processor's run (`water-inside-run.ts`).
 *
 * A step's parts are chosen before it, from the eddy viscosity of the part before; the step then works out a new one from its own rise (`BoussinesqSolver.breakingTerms`). `insideOf` holds that new
 * one against the water the step began with: in each white cell the Courant numbers along x and z + 2 x the friction number, the ripple's sum, which grows a ripple past 1.
 */
import { cflSubsteps } from '../src/wave/ShallowWaterSolver';

/* eslint-disable @typescript-eslint/no-explicit-any */
type Inner = any;

/** The water, its viscosity and rise as a part of a step finds them. */
export interface Begun { h: Float64Array; qx: Float64Array; qz: Float64Array; nu: Float64Array; rise: Float64Array; strength: Float64Array; age: Float64Array }
export const begin = (s: Inner, kept?: Begun): Begun => {
  const from: Begun = { h: s.h, qx: s.qx, qz: s.qz, nu: s.viscosity, rise: s.surfaceRiseRate, strength: s.breakingStrength, age: s.breakingAge };
  if (!kept) return Object.fromEntries(Object.entries(from).map(([name, values]) => [name, (values as Float64Array).slice()])) as unknown as Begun;
  for (const name of Object.keys(from) as (keyof Begun)[]) kept[name].set(from[name]);
  return kept;
};

/** The levels the sum is counted over: the rule's own (`RIPPLE_SUM`) and the ripple's limit. */
export const LEVELS = [0.85, 1] as const;

export interface Inside {
  /** Cells whose sum passed each of `LEVELS` inside the part, and those of them without the dispersive terms (or beside a cell without), which bear least. */
  over: [number, number]; bare: [number, number];
  /** The largest sum, the cell it stands in, and the largest friction number. */
  most: number; cell: number; friction: number;
  /** Every cell past the second level. */
  past: number[];
}

/** The sum of cell `i` in a part of `dt` s that began as `b`, with the viscosity `nu`. */
export function sumOf(s: Inner, b: Begun, i: number, dt: number, nu: number): number {
  const depth = Math.max(b.h[i], s.dryDepth), c = Math.sqrt(s.gravity * depth), iz = Math.floor(i / s.nx);
  return dt * ((Math.abs(b.qx[i]) / depth + c) / s.dx + (Math.abs(b.qz[i]) / depth + c) / s.dz[iz] + (2 * nu) / (s.finest * s.finest));
}

/** A part of `dt` s that began as `b` and has just been taken: `s.viscosity` is the one it worked out for itself. */
export function insideOf(s: Inner, b: Begun, dt: number): Inside {
  const { viscosity: nu, nx, nz } = s, out: Inside = { over: [0, 0], bare: [0, 0], most: 0, cell: -1, friction: 0, past: [] };
  const inverse = dt / (s.finest * s.finest);
  let mask: Float64Array | undefined;
  for (let i = 0; i < nu.length; i += 1) {
    const friction = nu[i] * inverse;
    if (!(friction > 0.03)) continue;
    if (friction > out.friction) out.friction = friction;
    const sum = sumOf(s, b, i, dt, nu[i]);
    if (sum > out.most) { out.most = sum; out.cell = i; }
    if (!(sum > LEVELS[0])) continue;
    if (!mask) mask = termsOf(s, b);
    const level = sum > LEVELS[1] ? 1 : 0, ix = i % nx, iz = (i - ix) / nx;
    let bare = false;
    for (let j = Math.max(0, iz - 1); j <= Math.min(nz - 1, iz + 1) && !bare; j += 1) for (let k = Math.max(0, ix - 1); k <= Math.min(nx - 1, ix + 1); k += 1) if (!(mask[j * nx + k] > 0)) bare = true;
    for (let l = 0; l <= level; l += 1) { out.over[l] += 1; if (bare) out.bare[l] += 1; }
    if (level) out.past.push(i);
  }
  return out;
}

/** Which cells had the dispersive terms in a part that began as `b` (`updateMask`, asked again on that water). */
export function termsOf(s: Inner, b: Begun): Float64Array {
  const now = { h: s.h.slice(), qx: s.qx.slice(), qz: s.qz.slice(), mask: s.mask.slice() };
  s.h.set(b.h); s.qx.set(b.qx); s.qz.set(b.qz);
  s.updateMask();
  const mask = s.mask.slice();
  s.h.set(now.h); s.qx.set(now.qx); s.qz.set(now.qz); s.mask.set(now.mask);
  return mask;
}

/** The shortest ripple at cell `i`, m/s: what of the water's speeds along x and z changes sign from cell to cell, along x or z (a filter over five cells that leaves out what is smooth). */
export function rippleAt(s: Inner, i: number, water: { h: Float64Array; qx: Float64Array; qz: Float64Array } = s): number {
  const { nx, nz } = s, { h } = water, ix = i % nx, iz = (i - ix) / nx;
  let most = 0;
  for (const [stride, inside] of [[1, ix >= 2 && ix < nx - 2], [nx, iz >= 2 && iz < nz - 2]] as [number, boolean][]) {
    if (!inside) continue;
    for (const q of [water.qx, water.qz]) {
      let sum = 0, wet = true;
      for (let k = -2; k <= 2; k += 1) { const j = i + k * stride; if (!(h[j] > 0.5)) { wet = false; break; } sum += [6, -4, 1][Math.abs(k)] * (q[j] / h[j]); }
      if (wet) most = Math.max(most, Math.abs(sum) / 16);
    }
  }
  return most;
}

/** The largest ripple of the sea's white water over 1 m deep, m/s, and where. */
export function largestRipple(s: Inner): { ripple: number; cell: number } {
  let ripple = 0, cell = -1;
  for (let i = 0; i < s.h.length; i += 1) {
    if (!(s.viscosity[i] > 0) || !(s.h[i] > 1)) continue;
    const here = rippleAt(s, i);
    if (here > ripple) { ripple = here; cell = i; }
  }
  return { ripple, cell };
}

/** The parts by the first rule of `?waterSteps=one` (c67a515b1, until 2026-12-31): each cell's sum with the friction it had in the part before. */
export function partsBefore(s: Inner, dt: number): number {
  const parts = cflSubsteps(dt, s.maxStableStep());
  if (parts === 1) return 1;
  const { viscosity: nu, h, qx, qz, nx, dx, dz, dryDepth, gravity } = s, unit = s.finest * s.finest;
  let step = dt, fastest = 0;
  for (let i = 0; i < nu.length; i += 1) {
    const depth = Math.max(h[i], dryDepth), c = Math.sqrt(gravity * depth), x = (Math.abs(qx[i]) / depth + c) / dx, z = (Math.abs(qz[i]) / depth + c) / dz[(i - (i % nx)) / nx];
    if (h[i] > dryDepth) fastest = Math.max(fastest, x, z);
    if (nu[i] * dt > 0.2 * unit) step = Math.min(step, Math.max((0.2 * unit) / nu[i], 0.85 / (x + z + (2 * nu[i]) / unit)));
  }
  return cflSubsteps(dt, Math.min(s.courant / fastest, step));
}
