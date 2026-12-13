/**
 * **The rail rows measured at 11 and 13 m/s** (step 3.9v phase 2, the `?fastRail` dev switch). Moved here unchanged from
 * the 3.9v probe's `docs/research/stability/carve-falls/rail-rows-data.ts`: every number is identical.
 *
 * 3.9q phase 4 measured them (`claude/held-line`, `docs/research/stability/held-line/out/p4-cells.jsonl`; 3.2m's
 * `rail-dig/settled.probe.ts`, the free set, 10 s holds). Each is in `RAIL_PLANT`'s row shape: [N, Y, K] of each set,
 * the trim's yaw rate (rad/s), its slip (deg) and its pull. They were generated from the cells, not edited by hand.
 * 13 m/s at 40 deg is left out: its trim is not a trim (yaw rate spread 7.2 rad/s, pitch 24.8 deg). `unsettled` names
 * the sets flagged. `railRows.ts` builds the balance's tables from them, and the 3.9v probe's `rail-rows.ts` its arms.
 */
import type { RailPlant } from './predictiveBalance';

export const MEASURED_RAIL_ROWS: Record<string, RailPlant & { unsettled: string[] }> = {
  '11|0': { roll: [-149.7, -415.9, -349.7], slip: [-944.8, 3282.3, -1041.9], yaw: [-31.8, 91.8, -32.1], rate: [7.4, -28.8, -4.7], trimYaw: 0, trimSlipDeg: 0, pull: null, unsettled: ["roll"] },
  '11|10': { roll: [-143.2, -303.3, -233], slip: [-959.1, 2207.6, 288.2], yaw: [-37.4, 58.7, -2], rate: [9.1, -22.4, -7.8], trimYaw: -0.1298, trimSlipDeg: -0.655, pull: 0.825, unsettled: [] },
  '11|15': { roll: [-188.3, -404.6, -35.6], slip: [-1007.7, 1016.2, 771.1], yaw: [-37, 19.9, 17.2], rate: [11.7, -14, -12], trimYaw: -0.1873, trimSlipDeg: -1.229, pull: 0.784, unsettled: [] },
  '11|20': { roll: [-198.7, -580.6, 62.8], slip: [-1153.2, 292.6, 710.9], yaw: [-40.7, -0.2, 15.9], rate: [15.1, -7.2, -10.8], trimYaw: -0.2474, trimSlipDeg: -2.09, pull: 0.762, unsettled: [] },
  '11|30': { roll: [-363.5, -702.7, -31.7], slip: [-775.9, 10.5, 313.6], yaw: [-36.9, 2.2, -1.6], rate: [24.3, -10.3, 0.6], trimYaw: -0.3896, trimSlipDeg: -4.85, pull: 0.757, unsettled: [] },
  '11|40': { roll: [-397.8, -956.7, -77.3], slip: [-788.5, -144, 201.9], yaw: [-39.1, -3, -3.7], rate: [38.2, -9.6, 5.9], trimYaw: -0.5668, trimSlipDeg: -7.682, pull: 0.757, unsettled: ["slip"] },
  '13|0': { roll: [-188.3, -391.9, -529.5], slip: [-1352.9, 4430.3, -1264.1], yaw: [-39.8, 110.8, -33.9], rate: [9.1, -32.7, -6.3], trimYaw: 0, trimSlipDeg: 0, pull: null, unsettled: ["roll"] },
  '13|10': { roll: [-186.9, -189.7, -159.5], slip: [-1238.9, 2996, 387.8], yaw: [-33.9, 64.1, 9.7], rate: [2.7, -17.1, -22.7], trimYaw: -0.1048, trimSlipDeg: -0.618, pull: 0.787, unsettled: ["roll"] },
  '13|15': { roll: [-195.4, -286.1, -17.9], slip: [-1426.9, 1713.1, 679.9], yaw: [-45.2, 38.9, 13.5], rate: [10.9, -18.8, -11.4], trimYaw: -0.1533, trimSlipDeg: -1.254, pull: 0.758, unsettled: [] },
  '13|20': { roll: [-198.2, -434.4, 47], slip: [-1497.4, 909.4, 558.6], yaw: [-34.7, 19, 10.5], rate: [11.4, -12.3, -8.4], trimYaw: -0.207, trimSlipDeg: -2.113, pull: 0.754, unsettled: ["roll"] },
  '13|30': { roll: [-474.2, -667.4, -29.8], slip: [-1058.8, 160.5, 255.6], yaw: [-40.4, 6.6, -1.3], rate: [36.4, -12.3, 1.5], trimYaw: -0.3252, trimSlipDeg: -4.64, pull: 0.746, unsettled: ["slip"] },
};
