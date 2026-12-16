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
 * Two questions, both for one control tick: what is left out (`waterMiss`), and how that changes with each state
 * (`waterSlope`). Both write into the array given and keep nothing.
 */
import { CONTROL_STEP } from './predictiveBalance';
import { WATER_LAW } from './waterLawData';

/** The states the law adds to, in the order of both functions' rows: the board's roll rate, the body's lean rate, the board's turn, its slip. */
export const LAW_STATES = [1, 3, 4, 5] as const;
const STATES = 10;
const TERMS = WATER_LAW.length;
const WEIGHTS = Float64Array.from(WATER_LAW.flat());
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

/** What the picture leaves out over one tick: the additions to the four `LAW_STATES`, into `out`. */
export function waterMiss(x: ArrayLike<number>, speed: number, out: Float64Array): void {
  lawTerms(x, speed, f);
  let m0 = 0;
  let m1 = 0;
  let m2 = 0;
  let m3 = 0;
  for (let i = 0, w = 0; i < TERMS; i += 1, w += 4) {
    const v = f[i];
    m0 += WEIGHTS[w] * v;
    m1 += WEIGHTS[w + 1] * v;
    m2 += WEIGHTS[w + 2] * v;
    m3 += WEIGHTS[w + 3] * v;
  }
  out[0] = CONTROL_STEP * m0;
  out[1] = CONTROL_STEP * m1;
  out[2] = CONTROL_STEP * m2;
  out[3] = CONTROL_STEP * m3;
}

const at = new Float64Array(STATES);
const above = new Float64Array(4);
const below = new Float64Array(4);
/** How `waterMiss` changes with each of the ten states there, into `out`: four rows (`LAW_STATES`) of ten. */
export function waterSlope(x: ArrayLike<number>, speed: number, out: Float64Array): void {
  for (let j = 0; j < STATES; j += 1) at[j] = x[j];
  for (let j = 0; j < STATES; j += 1) {
    at[j] = x[j] + NUDGE[j];
    waterMiss(at, speed, above);
    at[j] = x[j] - NUDGE[j];
    waterMiss(at, speed, below);
    at[j] = x[j];
    for (let i = 0; i < 4; i += 1) out[i * STATES + j] = (above[i] - below[i]) / (2 * NUDGE[j]);
  }
}
