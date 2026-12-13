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
// 3.9v (REGISTRATION.md, amendment 2; the coordinator's order of 2026-12-13, 20:14 UTC):
//   G12:  F13 above 10.5 m/s only. The 9 m/s rows copied as 10.5 (so the table reads as today's up to 10.5 m/s), and at
//         11.5 and 12 m/s the values F13 has there: the measured 11 and 13 m/s rows mixed linearly in speed (0.25 and 0.5
//         of the way, as the table itself mixes between speeds; at 40 deg the 13 m/s side is its 30 deg row, the table's
//         own missing-row rule). Held above 12, the schedule's top speed. RAIL_SPEEDS 5, 7, 9, 10.5, 11.5, 12.
//   G12b: the same from 11.0 m/s: the 9 m/s rows copied as 11 (today's up to 11.0 m/s), then the same 11.5 and 12 m/s
//         rows. RAIL_SPEEDS 5, 7, 9, 11, 11.5, 12.
// 3.9v phase 2 (`docs/research/stability/fast-rail/BRIEF.md`): the rows, `copy`, `mixRows` and the G12 and G12b build moved
//   into the game unchanged (`src/physics/railRowsData.ts`, `src/physics/railRows.ts`), where the `?fastRail` switch
//   builds each table as a new object, per rider. This file keeps the probe's push into the module's own table, now
//   from the game's build: the same rows, written in the same order. The push as phase 1 ran it is this file at ed47fb5b.
import { RAIL_ANGLES, RAIL_PLANT, RAIL_SPEEDS } from '../../../../src/physics/predictiveBalance';
import { buildRailTable, copyRailRow } from '../../../../src/physics/railRows';
import { MEASURED_RAIL_ROWS } from './rail-rows-data';

export type RailArm = 'F9' | 'F11' | 'F13' | 'G12' | 'G12b';
export const RAIL_ARMS: readonly RailArm[] = ['F9', 'F11', 'F13', 'G12', 'G12b'];

/** Push one arm's rows. Throws unless the table is the shipped one (so a second push, or a push after another, fails). */
export function pushRailRows(arm: RailArm): { speeds: number[]; keys: string[] } {
  if (RAIL_SPEEDS.join(',') !== '5,7,9') throw new Error(`pushRailRows(${arm}): RAIL_SPEEDS is ${RAIL_SPEEDS.join(',')}, not the shipped 5,7,9`);
  if (Object.keys(RAIL_PLANT).some((k) => !/^(5|7|9)\|/.test(k))) throw new Error(`pushRailRows(${arm}): RAIL_PLANT already has rows above 9 m/s`);
  if (arm === 'G12' || arm === 'G12b') {
    // 3.9v phase 2: the game's own build (the speed up to which the table stays today's, the 9 m/s rows copied there,
    // and the 11.5 and 12 m/s mixes), its added rows and speeds pushed into the module's table in its order.
    const table = buildRailTable(arm, { speeds: RAIL_SPEEDS, plant: RAIL_PLANT }, RAIL_ANGLES);
    for (const key of table.added) RAIL_PLANT[key] = table.plant[key];
    RAIL_SPEEDS.push(...table.speeds.slice(RAIL_SPEEDS.length));
    return { speeds: [...RAIL_SPEEDS], keys: [...table.added] };
  }
  const speeds = arm === 'F11' ? [11] : [11, 13];
  const keys: string[] = [];
  for (const sp of speeds) {
    for (const a of RAIL_ANGLES) {
      const key = `${sp}|${a}`;
      if (arm === 'F9') {
        RAIL_PLANT[key] = copyRailRow(RAIL_PLANT[`9|${a}`]);
      } else {
        const row = MEASURED_RAIL_ROWS[key];
        if (!row) {
          if (key !== '13|40') throw new Error(`pushRailRows(${arm}): no measured row ${key}`);
          continue;
        }
        RAIL_PLANT[key] = copyRailRow(row);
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
