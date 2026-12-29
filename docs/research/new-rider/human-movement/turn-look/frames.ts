/** What `ride.ts` keeps of every step (64 bits a number) and the water about the board (32 bits: a square of heights, x first), and how the drawing is given it: as `PhysicalMode` does. */
import { closeSync, openSync, readFileSync, readSync } from 'node:fs';
import { standRiseGentle, standRiseTime } from '../../../../../src/physics/AttachedRider';
import type { RiderMotion } from '../../../../../src/scene/rig/riderMotion';
import { NO_STROKE, NO_WHITE, readRiderSnapshot, type RiderVisualState } from '../../../../../src/scene/rig/riderVisualState';
import { RIDER_SNAPSHOT } from '../../../../../src/wave/SurfZoneRunner';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = any;
const RIDER = Array.from({ length: RIDER_SNAPSHOT.length }, (_, i) => `r${i}`);
export const COLUMNS = ['t', ...RIDER, 'x', 'y', 'z', 'qx', 'qy', 'qz', 'qw', 'look', 'touch0', 'touch1', 'steer', 'l2', 'r2', 'pump', 'began', 'reserve', 'speed', 'through', 'load', 'want', 'wy', 'bx', 'by', 'bz'] as const;
export const at = Object.fromEntries(COLUMNS.map((name, i) => [name, i])) as Record<(typeof COLUMNS)[number], number>;
/** The water's square: `GRID` places a side, `SPACING` m apart, the board in the middle (`WIDE`). */
export const GRID = 21, WIDE = 10, SPACING = 0.3;

export interface Stored { kind: 'ride'; swell: string; seed: number; wave: number; stance: 'regular' | 'goofy'; name: string; plan: Any; stand: number | null; fell: number | null; cause: string | null; at: number; count: number; own: [number, Any][]; file: string }
export interface Taped extends Stored { address: string; rows: Float64Array; sea: Float32Array }
/** The rides of files written by `ride.ts` (without `.jsonl`), one after the other. */
export function* rides(files: readonly string[], keep: (ride: Stored) => boolean = () => true): Generator<Taped> {
  for (const file of files) {
    const lines = readFileSync(`${file}.jsonl`, 'utf8').trim().split('\n').map((l) => JSON.parse(l) as Any), { address } = lines[0], a = openSync(`${file}.f64`, 'r'), b = openSync(`${file}.f32`, 'r');
    for (const line of lines) {
      if (line.kind !== 'ride' || line.stand === null || !keep({ ...line, file })) continue;
      const rows = new Float64Array(line.count * COLUMNS.length), sea = new Float32Array(line.count * GRID * GRID);
      readSync(a, rows, 0, rows.byteLength, line.at * COLUMNS.length * 8);
      readSync(b, sea, 0, sea.byteLength, line.at * GRID * GRID * 4);
      yield { ...line, file, address, rows, sea };
    }
    closeSync(a); closeSync(b);
  }
}
/** The water's height at a place, m, from the square of frame `i`; past its edge the edge's. */
export function level(ride: Taped, i: number, x: number, z: number): number {
  const row = i * COLUMNS.length, from = i * GRID * GRID, last = GRID - 1.000001;
  const u = Math.max(0, Math.min(last, (x - ride.rows[row + at.x]) / SPACING + WIDE)), v = Math.max(0, Math.min(last, (z - ride.rows[row + at.z]) / SPACING + WIDE)), a = Math.floor(u), b = Math.floor(v), s = u - a, r = v - b;
  const h = (m: number, n: number): number => ride.sea[from + m + GRID * n];
  return (1 - r) * ((1 - s) * h(a, b) + s * h(a + 1, b)) + r * ((1 - s) * h(a, b + 1) + s * h(a + 1, b + 1));
}
/** The rise of the ride's address, as the page sets it once. */
export function ready(state: RiderVisualState, address: string): void {
  const rise = new URLSearchParams(address).get('standRise') as Any;
  state.rise = standRiseTime(rise);
  state.riseGentle = standRiseGentle(rise);
}
/** Frame `i` put into the drawing's state as the page does it. `own`: the ride's `own` as a map. */
export function play(state: RiderVisualState, motion: RiderMotion, ride: Taped, i: number, own: Map<number, Any>): void {
  const f = ride.rows.subarray(i * COLUMNS.length, (i + 1) * COLUMNS.length);
  readRiderSnapshot(f.subarray(1, 1 + RIDER_SNAPSHOT.length), f.subarray(at.x, at.x + 7), state);
  state.stance = ride.stance;
  state.separation = state.phase === 'fallen' ? (ride.cause as Any) ?? undefined : undefined;
  state.look = state.steer = f[at.look];
  Object.assign(state.held, { stick: f[at.steer], crouch: f[at.l2], compress: f[at.r2] });
  state.touch[0] = f[at.touch0]; state.touch[1] = f[at.touch1];
  state.pumpSwing = f[at.pump];
  state.phaseBegan = f[at.began];
  const rise = own.get(i);
  state.ownRise = rise && { ...rise, left: rise.left ?? Number.NaN };
  Object.assign(state.stroke, NO_STROKE);
  Object.assign(state.white, NO_WHITE);
  motion.update(state, f[at.t]);
  state.stroking = 0;
  state.clock = f[at.t];
}
