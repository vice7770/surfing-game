/**
 * **Step 3.6t (`DesignWeights.picture: 'deep'`, the `?deepPicture=on` dev switch): the validated picture in the deep
 * stances** (`docs/research/stability/deep-picture/README.md`).
 *
 * 3.6n's physical refit R1 (`docs/research/stability/physical-refit/README.md`, frozen fits in `results/fit/`) predicts
 * the board's answer to small nudges on straight rides best (0.45 of today's picture's error on fresh waves); today's
 * picture predicts the turn nudges best (3.6m). 3.6r's arm `picture` (`docs/research/stability/robust-balance/README.md`
 * §0.2) builds the balance on R1 at rail 0, fading to today's picture by the schedule's 12° cap. This file carries R1's
 * multipliers for Compress (0.30 m) and the tuck (0.45 m) only, copied from the JSON (`refitPicture.test.ts` checks every
 * entry), and the fade; standing tall keeps today's picture, so no multiplier for it is carried.
 *
 * R1 fits the water's twelve scales and the twist's stiffness and damping (`kt`, `ct`); the board's and the body's
 * inertias and the yaw split are held at 1 (the JSON's `held`). The rules (3.6r §0.2, 3.6m's README §0.1):
 * - the speed takes the stance's own bin (`measuredBin`);
 * - between 0.30 and 0.45 m the multipliers interpolate linearly for the water's scales and in ln for `kt`, `ct`; held
 *   beyond 0.45 m; shallower than 0.30 m there is no deep picture (the caller keeps today's);
 * - the rail fades them to 1: f = min(|rail| / 12°, 1); the water's scales m + f (1 − m), `kt` and `ct`
 *   exp((1 − f) ln m). f = 0 gives R1 exactly and f = 1 every multiplier exactly 1 (today's plant, bit for bit).
 */
import { MEASURED_LOG, MEASURED_WATER, measuredBin, type MeasuredMultipliers } from './measuredPicture';

/** R1's fitted keys: the water's twelve scales and the twist's stiffness and damping. */
export const REFIT_KEYS = [...MEASURED_WATER, 'kt', 'ct'] as const;
export type RefitMultipliers = Record<(typeof REFIT_KEYS)[number], number>;
export interface RefitStance { edges: readonly [number, number]; bins: readonly RefitMultipliers[] }
/** The deep stances' depths, m: Compress and the tuck. */
export const REFIT_DEPTHS = [0.3, 0.45] as const;
/** The rail by which the picture has faded to today's, rad (the schedule's cap, `AttachedRider`'s 12°). */
export const REFIT_FADE_RAIL = (12 * Math.PI) / 180;

/** R1 (3.6n's set R1, `fit-Compress.json` and `fit-tuck.json`, `bins[i].R1.mult`). */
export const REFIT_R1: { compress: RefitStance; tuck: RefitStance } = {
  compress: {
    edges: [8.7, 10.1],
    bins: [
      { rollN: 0.25, rollY: 1.4639566777937478, rollK: 0.25, slipN: 4, slipY: 2.34594015250789, slipK: 2.367538668317866, yawN: 3.719381189604291, yawY: 3.568780448324114, yawK: 0.25, rateN: 0.25, rateY: 2.140513663648472, rateK: 2.319214206174445, kt: 0.8298162560386787, ct: 1.902360569491065 },
      { rollN: 1.7258603671798576, rollY: 0.5354880206749149, rollK: 0.9948648024219073, slipN: 3.060254266783159, slipY: 2.0786386407700066, slipK: 3.0460271575348647, yawN: 1.4134749922364211, yawY: 2.0864711895885484, yawK: 0.25, rateN: 0.25, rateY: 0.86617787874854, rateK: 4, kt: 0.9589211259496722, ct: 1.1809328362384723 },
      { rollN: 0.25, rollY: 2.0797017375671456, rollK: 0.25, slipN: 4, slipY: 3.0102062724304433, slipK: 2.9860665353641602, yawN: 1.9139369289880186, yawY: 2.369135082811301, yawK: 0.25, rateN: 2.1858290683277497, rateY: 2.7717921163965915, rateK: 0.25, kt: 1.0668022302680267, ct: 0.9263497757860377 },
    ],
  },
  tuck: {
    edges: [8.5, 10],
    bins: [
      { rollN: 0.25, rollY: 1.6506289586092064, rollK: 0.25, slipN: 4, slipY: 3.9643931993782493, slipK: 3.5844874120359846, yawN: 2.1881512182718073, yawY: 3.596085577346585, yawK: 0.25, rateN: 0.25, rateY: 3.721354913414437, rateK: 0.25, kt: 0.8998413588442478, ct: 2 },
      { rollN: 1.3907957281926797, rollY: 0.25, rollK: 0.9671382263448697, slipN: 1.2801975907992205, slipY: 0.923044935029517, slipK: 1.0041375353751678, yawN: 1.2212394600926249, yawY: 2.139349983772341, yawK: 0.25, rateN: 0.25, rateY: 2.4349821558036386, rateK: 0.25, kt: 0.9299080256907414, ct: 1.4565452020355862 },
      { rollN: 0.7176080709019925, rollY: 2.2031366693832695, rollK: 0.2659197799834422, slipN: 3.752747132263256, slipY: 4, slipK: 2.4492199458794053, yawN: 2.242475677733303, yawY: 3.1494279263841607, yawK: 0.25, rateN: 1.4718882785664682, rateY: 3.3299569056692295, rateK: 0.25, kt: 0.9963463989769438, ct: 1.0163118464773504 },
    ],
  },
};

const LINEAR = new Set<string>(MEASURED_WATER);
/** The fade at a rail: 0 at rail 0, 1 from the 12° cap on. */
export const refitFade = (rail: number): number => Math.max(0, Math.min(1, Math.abs(rail) / REFIT_FADE_RAIL));

/**
 * The deep picture's multipliers at a speed, depth and rail, in `measuredPlantAt`'s full form (the held inertias and the
 * yaw split at 1), or `undefined` shallower than 0.30 m (no deep picture there).
 */
export function deepPictureMultipliers(speed: number, depth: number, rail: number, table: typeof REFIT_R1 = REFIT_R1): Required<MeasuredMultipliers> | undefined {
  if (!(depth >= REFIT_DEPTHS[0])) return undefined;
  const a = table.compress.bins[measuredBin(speed, table.compress.edges)];
  const b = table.tuck.bins[measuredBin(speed, table.tuck.edges)];
  const d = Math.min(REFIT_DEPTHS[1], depth);
  const g = (d - REFIT_DEPTHS[0]) / (REFIT_DEPTHS[1] - REFIT_DEPTHS[0]);
  const f = refitFade(rail);
  const out = {} as Record<string, number>;
  for (const k of MEASURED_LOG) out[k] = 1;
  for (const k of REFIT_KEYS) {
    const x = a[k], y = b[k];
    // 3.6m's depth rule, exactly as 3.6n's `multAt`: a knot takes its stance's value outright.
    const m = g === 0 ? x : g === 1 ? y : LINEAR.has(k) ? x + g * (y - x) : Math.exp((1 - g) * Math.log(x) + g * Math.log(y));
    // 3.6r's fade, exactly as its `fadeMult`: R1 at 0, every multiplier 1 from the cap.
    out[k] = f <= 0 ? m : f >= 1 ? 1 : LINEAR.has(k) ? m + f * (1 - m) : Math.exp((1 - f) * Math.log(m));
  }
  return out as Required<MeasuredMultipliers>;
}
