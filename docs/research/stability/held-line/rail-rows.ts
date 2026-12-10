// 3.9q phase 5 (REGISTRATION.md amendment N): the measured rail rows pushed into the game's own rail table, probe-only.
// `RAIL_SPEEDS` and `RAIL_PLANT` (`src/physics/predictiveBalance.ts`) are module state that `railCorrection` (and so
// `plantAt` and every design) and `railPull` read at each call, so a push before the first design changes what the
// balance designs on, in this process only. Nothing in `src` changes. One arm per process: the push cannot be undone.
//   F11: the 11 m/s rows, held above 11 (RAIL_SPEEDS 5, 7, 9, 11).
//   F13: the 11 and 13 m/s rows (RAIL_SPEEDS 5, 7, 9, 11, 13); 13 m/s at 40 deg is absent, so the table's own
//        missing-row rule reads its 30 deg row there (`correctionIn`'s pick, `railPull`'s one).
//   F9:  the neutrality control: the 9 m/s rows (all six, 40 deg included) copied as 11 and 13 (RAIL_SPEEDS 5, 7, 9,
//        11, 13). The correction and the pull are the 9 m/s rows' wherever they are read; it must ride as A0 does.
// `FROZEN_PLANT` and `HEAVE_PLANT` read the same `RAIL_SPEEDS` (`frozenCorrection`, `heavePlantAt`) and have no 11 or 13
// rows; they are read only with `heaveSense` on (`plantAt`'s `sink`), which his address leaves off. `assertNoSink` is the
// probe's guard on that.
import { RAIL_ANGLES, RAIL_PLANT, RAIL_SPEEDS, type RailPlant } from '../../../../src/physics/predictiveBalance';
import { MEASURED_RAIL_ROWS } from './rail-rows-data';

export type RailArm = 'F9' | 'F11' | 'F13';
export const RAIL_ARMS: readonly RailArm[] = ['F9', 'F11', 'F13'];

const copy = (row: RailPlant): RailPlant => ({
  roll: [...row.roll], slip: [...row.slip], yaw: [...row.yaw], rate: [...row.rate],
  trimYaw: row.trimYaw, trimSlipDeg: row.trimSlipDeg, pull: row.pull,
});

/** Push one arm's rows. Throws unless the table is the shipped one (so a second push, or a push after another, fails). */
export function pushRailRows(arm: RailArm): { speeds: number[]; keys: string[] } {
  if (RAIL_SPEEDS.join(',') !== '5,7,9') throw new Error(`pushRailRows(${arm}): RAIL_SPEEDS is ${RAIL_SPEEDS.join(',')}, not the shipped 5,7,9`);
  if (Object.keys(RAIL_PLANT).some((k) => !/^(5|7|9)\|/.test(k))) throw new Error(`pushRailRows(${arm}): RAIL_PLANT already has rows above 9 m/s`);
  const speeds = arm === 'F11' ? [11] : [11, 13];
  const keys: string[] = [];
  for (const sp of speeds) {
    for (const a of RAIL_ANGLES) {
      const key = `${sp}|${a}`;
      if (arm === 'F9') {
        RAIL_PLANT[key] = copy(RAIL_PLANT[`9|${a}`]);
      } else {
        const row = MEASURED_RAIL_ROWS[key];
        if (!row) {
          if (key !== '13|40') throw new Error(`pushRailRows(${arm}): no measured row ${key}`);
          continue;
        }
        RAIL_PLANT[key] = copy(row);
      }
      keys.push(key);
    }
  }
  RAIL_SPEEDS.push(...speeds);
  return { speeds: [...RAIL_SPEEDS], keys };
}

/** The probe's guard: the frozen and heave tables (no 11 or 13 rows) must not be read on a pushed arm. */
export function assertNoSink(weights: { heaveSense?: boolean } | undefined, arm: RailArm): void {
  if (weights?.heaveSense) throw new Error(`${arm}: heaveSense is on, so FROZEN_PLANT and HEAVE_PLANT would be read with RAIL_SPEEDS pushed`);
}
