/**
 * Step 3.9v phase 2: the fast-turn hold (`?fastRail=on|early`; `docs/research/stability/fast-rail/BRIEF.md`).
 *
 * - the measured rows moved into `src` unchanged (`railRowsData.ts`), and the tables are the probe's arms: G12b (`on`)
 *   today's up to 11.0 m/s and the measured rows above, G12 (`early`) the same from 10.5 m/s (`railRows.ts`);
 * - each table is a new object, kept per rows; today's table (`RAIL_SPEEDS`, `RAIL_PLANT`) is never written;
 * - `railCorrection` and `railPull` read the table given: bit for bit today's at and below the onset, the measured rows
 *   above it; omitted, today's;
 * - a balance built with the switch carries the rows in its weights and reads the G12b table in every design and in its
 *   pull: today's designs up to 11.0 m/s, other designs above; without the switch, nothing changes;
 * - with `heaveSense` (the held plant, which has no rows above 9 m/s) the rows are refused.
 */
import { Quaternion, Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { AttachedRider, type AttachedRiderOptions } from './AttachedRider';
import { BoardBody } from './BoardBody';
import { PlaneWater } from './PlaneWater';
import { RideSession } from './RideSession';
import {
  RAIL_ANGLES, RAIL_PLANT, RAIL_SPEEDS, SCHEDULE_RAILS, TODAY_RAIL, plantAt, railCorrection, railPull, railTableFor, scheduledDesign,
  type DesignWeights, type RailTable,
} from './predictiveBalance';
import { RAIL_ROWS_FROM, buildRailTable, copyRailRow, mixRailRows } from './railRows';
import { MEASURED_RAIL_ROWS } from './railRowsData';

const STEP = 1 / 60;
const HIS: AttachedRiderOptions = { rider: 'new', feltFrame: 'deck', riderBody: 'two', stanceReach: 'keep', deepen: 'on', plantFloor: '6' };
const deg = (a: number) => (a * Math.PI) / 180;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = any;

/** The twelve and the pull at a speed and rail, flat, for bit-for-bit comparison. */
function read(speed: number, rail: number, table?: RailTable): number[] {
  const c = table ? railCorrection(speed, rail, table) : railCorrection(speed, rail);
  return [...c.roll, ...c.slip, ...c.yaw, ...c.rate, table ? railPull(speed, rail, table) : railPull(speed, rail)];
}
const same = (a: number[], b: number[]) => a.length === b.length && a.every((x, q) => Object.is(x, b[q]));

function sessionOf(options: Partial<AttachedRiderOptions>): { weights: DesignWeights; table: RailTable } {
  const session = new RideSession({ ...HIS, ...options } as unknown as ConstructorParameters<typeof RideSession>[0]);
  const rider = session.rider as Any;
  return { weights: rider.predictor.weights as DesignWeights, table: rider.railTable as RailTable };
}

/** Flat water from `speed`, settled 0.3 s, Compress from 0.2 s and the full stick from 0.5 s for 1.0 s. */
function ride(options: Partial<AttachedRiderOptions>, speed: number, seconds = 2.5): { frames: number[][]; speeds: number[] } {
  const board = new BoardBody();
  board.place(new Vector3(0, board.shape.centerOfMass.y, 0), new Quaternion(), new Vector3(0, 0, speed));
  const rider = new AttachedRider(board.shape, { phase: 'standing', ...HIS, ...options });
  board.attach(rider);
  const water = new PlaneWater();
  for (let i = 0; i < 18; i += 1) board.step(STEP, water);
  const frames: number[][] = [];
  const speeds: number[] = [];
  for (let n = 0; n < Math.round(seconds / STEP) && rider.attached; n += 1) {
    const t = n * STEP;
    Object.assign(rider, { steer: t >= 0.5 && t < 1.5 ? 1 : 0, compress: t >= 0.2 ? 1 : 0 });
    speeds.push(board.velocity.length());
    board.step(STEP, water);
    frames.push([...board.position.toArray(), ...board.orientation.toArray(), ...board.velocity.toArray(), ...board.angularVelocity.toArray(),
      ...rider.position.toArray(), rider.bank.angle, rider.leg.rest, rider.twistBody.angle, rider.twistBody.rate, rider.attached ? 1 : 0]);
  }
  return { frames, speeds };
}

describe('the fast-turn hold (step 3.9v phase 2, ?fastRail)', () => {
  it('carries the measured rows unchanged: eleven rows at 11 and 13 m/s, no 13 m/s row at 40 deg', () => {
    expect(Object.keys(MEASURED_RAIL_ROWS)).toEqual(['11|0', '11|10', '11|15', '11|20', '11|30', '11|40', '13|0', '13|10', '13|15', '13|20', '13|30']);
    expect(MEASURED_RAIL_ROWS['11|10'].roll).toEqual([-143.2, -303.3, -233]);
    expect(MEASURED_RAIL_ROWS['11|10'].pull).toBe(0.825);
    expect(MEASURED_RAIL_ROWS['13|30'].slip).toEqual([-1058.8, 160.5, 255.6]);
    expect(MEASURED_RAIL_ROWS['13|30'].pull).toBe(0.746);
    expect(MEASURED_RAIL_ROWS['11|0'].pull).toBeNull();
  });

  it("builds G12b and G12 as the probe built them, as new tables, and leaves today's untouched", () => {
    const before = JSON.stringify({ RAIL_SPEEDS, RAIL_PLANT });
    expect(railTableFor()).toBe(TODAY_RAIL);
    expect(railTableFor({})).toBe(TODAY_RAIL);
    expect(TODAY_RAIL.speeds).toBe(RAIL_SPEEDS);
    expect(TODAY_RAIL.plant).toBe(RAIL_PLANT);
    expect(RAIL_ROWS_FROM).toEqual({ G12: 10.5, G12b: 11 });
    for (const [rows, from] of [['G12b', 11], ['G12', 10.5]] as const) {
      const table = railTableFor({ railRows: rows }) as RailTable & { added: string[] };
      expect(railTableFor({ railRows: rows })).toBe(table);
      expect(table.speeds).toEqual([5, 7, 9, from, 11.5, 12]);
      expect(table.added).toEqual(RAIL_ANGLES.flatMap((a) => [`${from}|${a}`, `11.5|${a}`, `12|${a}`]));
      expect(Object.keys(table.plant).length).toBe(Object.keys(RAIL_PLANT).length + 18);
      for (const a of RAIL_ANGLES) {
        expect(table.plant[`${from}|${a}`]).toEqual(copyRailRow(RAIL_PLANT[`9|${a}`]));
        expect(table.plant[`${from}|${a}`]).not.toBe(RAIL_PLANT[`9|${a}`]);
        const m13 = MEASURED_RAIL_ROWS[`13|${a}`] ?? MEASURED_RAIL_ROWS[`13|${a - 10}`];
        expect(table.plant[`11.5|${a}`]).toEqual(mixRailRows(MEASURED_RAIL_ROWS[`11|${a}`], m13, 0.25));
        expect(table.plant[`12|${a}`]).toEqual(mixRailRows(MEASURED_RAIL_ROWS[`11|${a}`], m13, 0.5));
      }
      // The table's own rows below the onset are today's own objects.
      for (const key of Object.keys(RAIL_PLANT)) expect(table.plant[key]).toBe(RAIL_PLANT[key]);
    }
    // At 40 deg the 13 m/s side is its 30 deg row; a 0 deg row's pull stays null.
    expect(railTableFor({ railRows: 'G12b' }).plant['12|40']).toEqual(mixRailRows(MEASURED_RAIL_ROWS['11|40'], MEASURED_RAIL_ROWS['13|30'], 0.5));
    expect(railTableFor({ railRows: 'G12b' }).plant['12|0'].pull).toBeNull();
    expect(JSON.stringify({ RAIL_SPEEDS, RAIL_PLANT })).toBe(before);
    // Built only on the shipped table, as the probe's push was.
    expect(() => buildRailTable('G12b', railTableFor({ railRows: 'G12' }), RAIL_ANGLES)).toThrow(/5,7,9/);
    expect(() => buildRailTable('X' as Any, TODAY_RAIL, RAIL_ANGLES)).toThrow(/no rail rows/);
  });

  it("reads today's table bit for bit at and below the onset, and the measured rows above it", () => {
    const rails = [0, ...SCHEDULE_RAILS, deg(5), deg(12), deg(25), deg(45), -deg(12)];
    for (const [rows, from] of [['G12b', 11], ['G12', 10.5]] as const) {
      const table = railTableFor({ railRows: rows });
      let below = 0;
      let above = 0;
      for (let v = 4; v <= 13.001; v += 0.25) {
        const speed = Math.round(v * 100) / 100;
        for (const r of rails) {
          const today = read(speed, r);
          expect(same(read(speed, r, TODAY_RAIL), today)).toBe(true);
          if (speed <= from) {
            expect(same(read(speed, r, table), today), `${rows} ${speed} ${r}`).toBe(true);
            below += 1;
          } else if (r !== 0) {
            expect(same(read(speed, r, table), today), `${rows} ${speed} ${r}`).toBe(false);
            above += 1;
          }
        }
      }
      // 29 or 27 speeds by 12 rails at and below the onset; 8 or 10 speeds by the 10 rails that are not 0 above it.
      expect(below).toBe(rows === 'G12b' ? 29 * 12 : 27 * 12);
      expect(above).toBe(rows === 'G12b' ? 8 * 10 : 10 * 10);
    }
    // 3.9v phase 1's own dose, recorded by the probe (`rows.json`): G12b at 12 deg.
    const g12b = railTableFor({ railRows: 'G12b' });
    expect(railPull(11, deg(12), g12b)).toBe(0.8506);
    expect(railPull(11.5, deg(12), g12b)).toBeCloseTo(0.8003, 4);
    expect(railPull(12, deg(12), g12b)).toBeCloseTo(0.792, 4);
    expect(railCorrection(11.5, deg(12), g12b).roll.map((x) => Math.round(x * 10) / 10)).toEqual([-9.2, 95, 253.4]);
  });

  it('builds a balance that reads the G12b table above 11.0 m/s and today\'s below, and only with the switch', () => {
    const off = sessionOf({});
    const on = sessionOf({ fastRail: 'on' });
    const early = sessionOf({ fastRail: 'early' });
    expect(off.weights.railRows).toBeUndefined();
    expect(off.table).toBe(TODAY_RAIL);
    expect(on.weights.railRows).toBe('G12b');
    expect(on.table).toBe(railTableFor({ railRows: 'G12b' }));
    expect(early.weights.railRows).toBe('G12');
    expect(early.table).toBe(railTableFor({ railRows: 'G12' }));
    // Nothing else in the weights moves.
    const { railRows: _rows, ...rest } = on.weights;
    expect(rest).toEqual(off.weights);
    // Anything but the two values is today's.
    expect(sessionOf({ fastRail: 'off' as Any }).weights.railRows).toBeUndefined();
    // The designs, at the schedule's knots: today's up to 11.0 m/s (every rail), and at no rail at any speed; another
    // design above 11.0 m/s on a rail.
    for (const speed of [8, 9, 9.5, 10, 10.5, 11, 11.5, 12]) {
      for (const depth of [0, 0.3]) {
        for (const rail of [SCHEDULE_RAILS[0], SCHEDULE_RAILS[1], SCHEDULE_RAILS[3], SCHEDULE_RAILS[5]]) {
          const d = scheduledDesign(speed, depth, rail, on.weights);
          const t = scheduledDesign(speed, depth, rail, off.weights);
          expect(d).not.toBe(t);
          if (speed <= 11 || rail === 0) expect(d, `${speed} ${depth} ${rail}`).toEqual(t);
          else expect(d.k, `${speed} ${depth} ${rail}`).not.toEqual(t.k);
        }
      }
    }
  });

  it("rides today's frames below 11 m/s with the switch on, and other frames on a rail above it", () => {
    const slow = { off: ride({}, 8.5), on: ride({ fastRail: 'on' }, 8.5) };
    expect(Math.max(...slow.on.speeds)).toBeLessThan(11);
    expect(slow.on.frames.length).toBe(slow.off.frames.length);
    expect(slow.on.frames.length).toBeGreaterThan(100);
    expect(slow.on.frames).toEqual(slow.off.frames);
    const fast = { off: ride({}, 13), on: ride({ fastRail: 'on' }, 13) };
    const first = fast.on.frames.findIndex((f, n) => !same(f, fast.off.frames[n] ?? []));
    expect(first).toBeGreaterThan(0);
    // The rides part only once the stick asks for a rail (0.5 s), above 11 m/s (when written: at 0.50 s, 11.6 m/s).
    expect(first * STEP).toBeGreaterThanOrEqual(0.5);
    expect(fast.on.speeds[first]).toBeGreaterThan(11);
  });

  it('refuses the rows with heaveSense (the held plant has no rows above 9 m/s)', () => {
    expect(() => railTableFor({ railRows: 'G12b', heaveSense: true })).toThrow(/heaveSense/);
    expect(railTableFor({ heaveSense: true })).toBe(TODAY_RAIL);
    const board = new BoardBody();
    expect(() => new AttachedRider(board.shape, { phase: 'standing', ...HIS, fastRail: 'on', balance: { weights: { heaveSense: true } } })).toThrow(/heaveSense/);
    expect(() => plantAt(9, 0.3, { rail: deg(15), sink: true, railTable: railTableFor({ railRows: 'G12b' }) })).toThrow(/sink/);
    expect(plantAt(9, 0.3, { rail: deg(15), sink: true, railTable: TODAY_RAIL })).toEqual(plantAt(9, 0.3, { rail: deg(15), sink: true }));
  });
});
