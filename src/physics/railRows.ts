/**
 * **The balance's rail table with the measured rows above 11.0 or 10.5 m/s** (step 3.9v phase 2, the `?fastRail` dev
 * switch; `docs/research/stability/fast-rail/BRIEF.md`; the evidence is `docs/research/stability/carve-falls/README.md`
 * §10). Moved here from the 3.9v probe's `rail-rows.ts` (its `copy`, `mixRows` and the G12 and G12b build): every number
 * and every step is the same.
 *
 * The probe pushed its rows into the module's own `RAIL_SPEEDS` and `RAIL_PLANT`, once a process. Here each table is a
 * new object, chosen per rider through `DesignWeights.railRows` (`predictiveBalance.railTableFor`). Nothing here writes
 * the shipped table.
 *
 * - **`G12b`** (`?fastRail=on`): the 9 m/s rows copied as 11, so up to 11.0 m/s the table is today's. At 11.5 and 12 m/s
 *   the measured 11 and 13 m/s rows (`railRowsData.ts`) are mixed linearly in speed, 0.25 and 0.5 of the way, as the
 *   table itself mixes between speeds: the values 3.9q phase 5's F13 arm had there. At 40 deg the 13 m/s side is its
 *   30 deg row, the table's own missing-row rule. The table holds its 12 m/s rows above 12, the schedule's top speed.
 *   Speeds 5, 7, 9, 11, 11.5, 12.
 * - **`G12`** (`?fastRail=early`): the same from 10.5 m/s. Speeds 5, 7, 9, 10.5, 11.5, 12.
 */
import type { RailPlant, RailTable } from './predictiveBalance';
import { MEASURED_RAIL_ROWS } from './railRowsData';

/** The two tables of the measured rows (3.9v's arms G12 and G12b). */
export type RailRows = 'G12' | 'G12b';
/** The speed up to which each table is today's, m/s: the 9 m/s rows are copied there. */
export const RAIL_ROWS_FROM: Readonly<Record<RailRows, number>> = { G12: 10.5, G12b: 11 };

/** A row copied field by field (the probe's `copy`). */
export const copyRailRow = (row: RailPlant): RailPlant => ({
  roll: [...row.roll], slip: [...row.slip], yaw: [...row.yaw], rate: [...row.rate],
  trimYaw: row.trimYaw, trimSlipDeg: row.trimSlipDeg, pull: row.pull,
});

/** Two rows mixed linearly, `f` of the way from `a` to `b`, field by field; a null pull (the 0 deg rows') stays null. */
export const mixRailRows = (a: RailPlant, b: RailPlant, f: number): RailPlant => {
  const mix = (x: number[], y: number[]) => x.map((v, q) => v + f * (y[q] - v));
  return {
    roll: mix(a.roll, b.roll), slip: mix(a.slip, b.slip), yaw: mix(a.yaw, b.yaw), rate: mix(a.rate, b.rate),
    trimYaw: a.trimYaw + f * (b.trimYaw - a.trimYaw), trimSlipDeg: a.trimSlipDeg + f * (b.trimSlipDeg - a.trimSlipDeg),
    pull: a.pull === null || b.pull === null ? null : a.pull + f * (b.pull - a.pull),
  };
};

/**
 * The table `rows`, built on `today` (the shipped table, `predictiveBalance.TODAY_RAIL`) at its `angles`. The result is a
 * new object: today's rows (shared, never written) and the 18 rows added (`added`, in the probe's order). `today` is
 * not touched. Like the probe's push, it refuses a `today` that is not the shipped 5, 7 and 9 m/s table.
 */
export function buildRailTable(rows: RailRows, today: RailTable, angles: readonly number[]): RailTable & { added: readonly string[] } {
  const from = RAIL_ROWS_FROM[rows];
  if (from === undefined) throw new Error(`buildRailTable: no rail rows ${String(rows)} (G12 or G12b)`);
  if (today.speeds.join(',') !== '5,7,9') throw new Error(`buildRailTable(${rows}): the table's speeds are ${today.speeds.join(',')}, not the shipped 5,7,9`);
  if (Object.keys(today.plant).some((k) => !/^(5|7|9)\|/.test(k))) throw new Error(`buildRailTable(${rows}): the table already has rows above 9 m/s`);
  const plant: Record<string, RailPlant> = { ...today.plant };
  const added: string[] = [];
  for (const a of angles) {
    const m11 = MEASURED_RAIL_ROWS[`11|${a}`];
    const m13 = MEASURED_RAIL_ROWS[`13|${a}`] ?? MEASURED_RAIL_ROWS[`13|${a - 10}`];
    const nine = today.plant[`9|${a}`];
    if (!m11 || !m13 || !nine) throw new Error(`buildRailTable(${rows}): no rows at ${a} deg`);
    plant[`${from}|${a}`] = copyRailRow(nine);
    plant[`11.5|${a}`] = mixRailRows(m11, m13, 0.25);
    plant[`12|${a}`] = mixRailRows(m11, m13, 0.5);
    added.push(`${from}|${a}`, `11.5|${a}`, `12|${a}`);
  }
  return { speeds: [...today.speeds, from, 11.5, 12], plant, added };
}
