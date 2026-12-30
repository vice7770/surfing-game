/**
 * **What the balance's picture leaves out of the water's answer to a rolled board** (the `?waterPicture` dev switch;
 * `docs/research/stability/water-picture/`).
 *
 * The balance works with a straight-line picture of the board (`predictiveBalance.ts`), read at 12° of rail at most. On a
 * board rolled further the water answers its slip, its turn and its roll's rate differently. This law says how differently,
 * for the state and the speed given: a sum of 26 fixed terms of the balance's own ten states (the model's order and signs)
 * and the speed through the water, with weights fitted to rides (`waterLawData.ts`). Every term turns over with the side, so
 * the law does.
 *
 * There is one law for each stance, and each knows a board that has slowed from one that has not: `waterLawAt` gives the weights at
 * a speed and a depth of the body. With them, two questions, both for one control tick: what is left out (`waterMiss`), and how
 * that changes with each state (`waterSlope`). Each writes into the array given and keeps nothing.
 */
import { CONTROL_STEP } from './predictiveBalance';
import { WATER_LAWS, type StanceLaw } from './waterLawData';
import { WATER_LAWS_PLATES } from './waterLawPlates';

/** The states the law adds to, in the order of both functions' rows: the board's roll rate, the body's lean rate, the board's turn, its slip. */
export const LAW_STATES = [1, 3, 4, 5] as const;
const STATES = 10;
const TERMS = 26;
/** How many weights `waterLawAt` writes: a row of four for each term. */
export const LAW_WEIGHTS = TERMS * 4;
/** A fit's weights as `waterLawAt` reads them. */
export type WaterLaws = readonly { readonly at: number; readonly law: Float64Array; readonly slow: Float64Array }[];
const flat = (laws: readonly StanceLaw[]): WaterLaws => laws.map(({ at, law, slow }) => ({ at, law: Float64Array.from(law.flat()), slow: Float64Array.from(slow.flat()) }));
const LAWS = flat(WATER_LAWS);
/** The weights for a board whose bottom carries at steep angles what towed plates carry (`?wallGlide=on`). For a bench alone: no address reads them (`docs/research/stability/plate-picture/README.md`). */
export const PLATE_LAWS = flat(WATER_LAWS_PLATES);
/** The speeds, m/s, between which a law's second set comes in: none of it from the first up, all of it from the second down. */
const SLOW_FROM = 9;
const SLOW_FULL = 6;
/** The step each state is moved, either way, to read the slope. */
const NUDGE = [0.01, 0.1, 0.01, 0.1, 0.05, 0.005, 0.01, 0.1, 0.01, 1];

const hold = (v: number, most: number): number => Math.max(-most, Math.min(most, v));
const f = new Float64Array(TERMS);

/** The law's terms at a state and a speed, m/s, into `out`: the roll, the lean, their rates, the turn and the slip held inside what the rides reached. */
export function lawTerms(x: ArrayLike<number>, speed: number, out: Float64Array): void {
  const p = hold(x[0], 1.05);
  const pd = hold(x[1], 3.5);
  const t = hold(x[2], 1.1);
  const td = hold(x[3], 2.5);
  const r = hold(x[4], 2.5);
  const b = hold(x[5], 0.35);
  const a = Math.abs(p);
  const q = Math.abs(t);
  const w = hold(speed - 10, 4) / 5;
  out[0] = p; out[1] = p * a; out[2] = p * p * p;
  out[3] = pd; out[4] = pd * a; out[5] = pd * p * p;
  out[6] = b; out[7] = b * a; out[8] = b * p * p;
  out[9] = r; out[10] = r * a; out[11] = r * p * p;
  out[12] = t; out[13] = t * q * q;
  out[14] = td; out[15] = td * q;
  out[16] = p * w; out[17] = p * a * w; out[18] = b * w; out[19] = r * w; out[20] = pd * w; out[21] = b * a * w;
  out[22] = x[6]; out[23] = x[7]; out[24] = x[8]; out[25] = x[9] / 100;
}

/**
 * The law's weights at a speed through the water, m/s, and a depth of the body below the riding stance, m, into `out`: straight
 * between the stances on either side, held outside them, each with its slow part let in. `laws`: the fit read, the game's own unless told.
 */
export function waterLawAt(speed: number, depth: number, out: Float64Array, laws: WaterLaws = LAWS): void {
  const s = Math.max(0, Math.min(1, (SLOW_FROM - speed) / (SLOW_FROM - SLOW_FULL)));
  let k = 0;
  while (k < laws.length - 1 && depth > laws[k + 1].at) k += 1;
  const a = laws[k];
  const b = laws[Math.min(k + 1, laws.length - 1)];
  const g = b === a ? 0 : Math.max(0, Math.min(1, (depth - a.at) / (b.at - a.at)));
  for (let i = 0; i < LAW_WEIGHTS; i += 1) {
    const x = a.law[i] + s * a.slow[i];
    if (g === 0) { out[i] = x; continue; }
    const y = b.law[i] + s * b.slow[i];
    out[i] = g === 1 ? y : x + g * (y - x);
  }
}

/** What the picture leaves out over one tick by the weights `w` (`waterLawAt`'s): the additions to the four `LAW_STATES`, into `out`. */
export function waterMiss(w: Float64Array, x: ArrayLike<number>, speed: number, out: Float64Array): void {
  lawTerms(x, speed, f);
  let m0 = 0;
  let m1 = 0;
  let m2 = 0;
  let m3 = 0;
  for (let i = 0, k = 0; i < TERMS; i += 1, k += 4) {
    const v = f[i];
    m0 += w[k] * v;
    m1 += w[k + 1] * v;
    m2 += w[k + 2] * v;
    m3 += w[k + 3] * v;
  }
  out[0] = CONTROL_STEP * m0;
  out[1] = CONTROL_STEP * m1;
  out[2] = CONTROL_STEP * m2;
  out[3] = CONTROL_STEP * m3;
}

/** The first of the law's terms that each state is in. The terms before it are summed once for both ways the state is moved. */
const FIRST = [0, 3, 12, 14, 9, 6, 22, 23, 24, 25];
const at = new Float64Array(STATES);
/** The sums of the terms before each one, at the state itself: four a term. */
const before = new Float64Array(LAW_WEIGHTS);
const above = new Float64Array(4);
const below = new Float64Array(4);
/** Brings the terms in `f` up to `at` after its `j`th state alone has moved. */
function termsOf(j: number, speed: number): void {
  if (j >= 6) f[16 + j] = j === 9 ? at[9] / 100 : at[j];
  else if (j === 2) {
    const t = hold(at[2], 1.1);
    const q = Math.abs(t);
    f[12] = t; f[13] = t * q * q; f[15] = hold(at[3], 2.5) * q;
  } else if (j === 3) {
    const td = hold(at[3], 2.5);
    f[14] = td; f[15] = td * Math.abs(hold(at[2], 1.1));
  } else if (j === 4) {
    const p = hold(at[0], 1.05);
    const r = hold(at[4], 2.5);
    f[9] = r; f[10] = r * Math.abs(p); f[11] = r * p * p; f[19] = r * (hold(speed - 10, 4) / 5);
  } else lawTerms(at, speed, f);
}
/** `waterMiss` at `at`, which differs from the state `before` was made at in its `j`th alone. */
function missFrom(w: Float64Array, j: number, speed: number, out: Float64Array): void {
  termsOf(j, speed);
  let k = FIRST[j] * 4;
  let m0 = before[k];
  let m1 = before[k + 1];
  let m2 = before[k + 2];
  let m3 = before[k + 3];
  for (let i = FIRST[j]; i < TERMS; i += 1, k += 4) {
    const v = f[i];
    m0 += w[k] * v;
    m1 += w[k + 1] * v;
    m2 += w[k + 2] * v;
    m3 += w[k + 3] * v;
  }
  out[0] = CONTROL_STEP * m0;
  out[1] = CONTROL_STEP * m1;
  out[2] = CONTROL_STEP * m2;
  out[3] = CONTROL_STEP * m3;
}
/**
 * `waterMiss` at a state into `out`, and how it changes with each of the ten states there into `slope`: four rows (`LAW_STATES`) of ten.
 * In a steady turn nothing reads the slope by the two rates that are nothing there (`steady`): those columns are left as they were.
 */
export function waterSlope(w: Float64Array, x: ArrayLike<number>, speed: number, slope: Float64Array, out: Float64Array, steady = false): void {
  lawTerms(x, speed, f);
  let m0 = 0;
  let m1 = 0;
  let m2 = 0;
  let m3 = 0;
  for (let i = 0, k = 0; i < TERMS; i += 1, k += 4) {
    before[k] = m0;
    before[k + 1] = m1;
    before[k + 2] = m2;
    before[k + 3] = m3;
    const v = f[i];
    m0 += w[k] * v;
    m1 += w[k + 1] * v;
    m2 += w[k + 2] * v;
    m3 += w[k + 3] * v;
  }
  out[0] = CONTROL_STEP * m0;
  out[1] = CONTROL_STEP * m1;
  out[2] = CONTROL_STEP * m2;
  out[3] = CONTROL_STEP * m3;
  for (let j = 0; j < STATES; j += 1) at[j] = x[j];
  for (let j = 0; j < STATES; j += 1) {
    if (steady && (j === 1 || j === 3)) continue;
    at[j] = x[j] + NUDGE[j];
    missFrom(w, j, speed, above);
    at[j] = x[j] - NUDGE[j];
    missFrom(w, j, speed, below);
    at[j] = x[j];
    termsOf(j, speed);
    for (let i = 0; i < 4; i += 1) slope[i * STATES + j] = (above[i] - below[i]) / (2 * NUDGE[j]);
  }
}
