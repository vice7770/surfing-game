/**
 * Round W1b, part 3: a read-only tap on the stability report's own ride process. `hold-ride.ts` imports this file and then
 * `scripts/stability-ride.ts`, unchanged, so the drives, the address and the rows the report reads are the report's own.
 * This file adds one side file (`<OUT>.tap.jsonl`) with where each standing rider is on the wave.
 *
 * READ ONLY. It wraps `SurfZoneSimulation.prototype.step` (to hold the sea) and `RideSession.prototype.step` (to read the
 * board after each of the rider's steps). It reads the solver's arrays (h, bed, the breaking strength), the board's and the
 * rider's state and forces, and the water sample at the board (with its own sample object, as the report's rows sample it);
 * it writes nothing into the game. `hold-ride`'s `OUT` file is checked against the report's ride file of the same job
 * (every row but the wall-clock fields), which shows the tap changes no ride.
 *
 * The speed budget (`budget.ts`, 3.8h's level budget): every step of a standing rider from tS > 0, summed per 0.25 s bin,
 * in each row's `b` (m/s per term over the bin) with the bin's per-step (u, hull drag over load) pairs in `dw`; a fall or
 * the hold's end closes the last bin in an `end` row.
 *
 * Definitions (η = h + bed, the solver's surface, as W1's `face-probe.ts` reads it):
 * - **the fall line** at (x, z): the steepest descent of η by central differences over ±0.5 m (W1's `fallAt`).
 * - **the local wave height H**: the highest η up to 8 m up the fall line over the lowest η up to 8 m down it (W1's
 *   `fallAt`). **The share**: (η here − that trough) / H. 0 at the trough, 1 at the crest.
 * - **the crest's tangent** t̂: the horizontal unit perpendicular to the fall line.
 * - **the breaking front's distance along the crest**: from the board, along +t̂ and along −t̂ in 0.5 m steps to 80 m, the
 *   first station where any cell within ±8 m across the wave (along the fall line, 0.5 m steps) breaks (the solver's
 *   breaking strength > 0, still depth > 0.5 m: W1's onset test). Each side's distance, or none. `inWhite`: a cell within
 *   1 m of the board breaks.
 * - **the stand**: the board's position on the first standing frame, its still depth and its distance up the beach to the
 *   shoreline of its column (the first cell shoreward with still depth 0), and `canyonBarAt` there.
 *
 * Rows: `{ kind: 'map', ids }` once; then per standing rider every 15th step from the stand (0, 0.25 … 5 s after it) and on
 * the stand itself: `{ id, wave, script, t (sea), tS, x, z, vx, vz, eta, H, share, fall (deg, world heading of the fall
 * line), tx, tz, plus, minus, inWhite }`.
 */
import '../../../../scripts/stability-location';
import { appendFileSync, writeFileSync } from 'node:fs';
import { RideSession } from '../../../../src/physics/RideSession';
import { canyonBarAt, canyonShape } from '../../../../src/wave/Bathymetry';
import type { BoussinesqSolver } from '../../../../src/wave/BoussinesqSolver';
import { SurfZoneSimulation } from '../../../../src/wave/SurfZoneSimulation';
import type { SurfWater } from '../../../../src/physics/SurfWater';
import { Budget, BudgetBin } from './budget';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = any;
const OUT = process.env.OUT;
const TAP = OUT ? `${OUT.replace(/\.jsonl$/, '')}.tap.jsonl` : undefined;
if (TAP) writeFileSync(TAP, '');
const emit = (row: unknown) => { if (TAP) appendFileSync(TAP, `${JSON.stringify(row)}\n`); };
const SCRIPTS = (process.env.SCRIPTS ?? 'hisway').split(',').filter(Boolean);
const STEP = 1 / 60;
const SWASH = 0.5;
const r = (x: number, n = 3) => (Number.isFinite(x) ? Number(x.toFixed(n)) : null);

let sim: SurfZoneSimulation | undefined;
{
  const P = SurfZoneSimulation.prototype as Any;
  const step = P.step;
  P.step = function (this: SurfZoneSimulation, ...a: unknown[]) { sim = this; return step.apply(this, a); };
}

interface Tap { id: number; wave: number; script: string; standAt?: number; steps: number; bin: BudgetBin; closed: boolean; lastSteer: number; revLeft?: number }
/**
 * `REVERSE=1` (round W1b's reversal drives; the owner's ask of 2026-12-09, "test all movement"): this is the one place the
 * tap acts. For a steer script (`<stance>:left|right`), on the first step after the script's own steer ends (the stick
 * full from tS 1.0 s for 1.0 s), the stick goes full the other way for 1.0 s (60 steps), then centres. The script's
 * stance, trim and everything else are the stock drive's. Without `REVERSE` the tap only reads.
 */
const REVERSE = process.env.REVERSE === '1';
const budget = new Budget();
const taps = new WeakMap<RideSession, Tap>();
let nextId = 0;
{
  const P = RideSession.prototype as Any;
  const step = P.step;
  P.step = function (this: RideSession, ...a: unknown[]) {
    if (REVERSE) {
      const tap = taps.get(this);
      const input = a[2] as { steer: number };
      if (tap && tap.standAt !== undefined && !tap.closed && input) {
        if (input.steer !== 0 && tap.revLeft === undefined) tap.lastSteer = input.steer;
        else if (tap.lastSteer !== 0 && tap.revLeft === undefined) tap.revLeft = 60;
        if (tap.revLeft !== undefined && tap.revLeft > 0) { input.steer = -tap.lastSteer; tap.revLeft -= 1; }
      }
    }
    const out = step.apply(this, a);
    if (sim && process.env.MODE === 'organic') read(this, a[1] as SurfWater);
    return out;
  };
}

function read(session: RideSession, water: SurfWater): void {
  let tap = taps.get(session);
  if (!tap) {
    // The organic drive places one session per script for each wave, and steps a new wave's sessions first and in
    // script order on its first step, so the n-th session met is wave ⌊n / scripts⌋ + 1, script n mod scripts.
    const id = nextId++;
    tap = { id, wave: Math.floor(id / SCRIPTS.length) + 1, script: SCRIPTS[id % SCRIPTS.length], steps: 0, bin: new BudgetBin(), closed: false, lastSteer: 0 };
    taps.set(session, tap);
  }
  const s = sim!;
  const solver = s.solver as unknown as BoussinesqSolver;
  const time = solver.time;
  if (tap.script === 'twin' || tap.closed) return;
  const standing = session.phase === 'standing' && session.rider.attached;
  // The budget's step (3.8h's): read every step so the stand's first step has its previous one; booked from tS > 0.
  const b = budget.read(session, water, standing && tap.standAt !== undefined);
  if (tap.standAt === undefined) {
    // The stand as the ride process finds it: the first step after which the phase is 'standing'.
    if (session.phase !== 'standing') return;
    tap.standAt = time;
    tap.steps = 0;
  } else {
    tap.steps += 1;
    if (!standing || tap.steps * STEP > 5 + 1e-9) {
      // The ride ends (a fall, or past the hold): the last partial bin.
      tap.closed = true;
      if (tap.bin.steps > 0) emit({ id: tap.id, wave: tap.wave, script: tap.script, t: r(time, 4), tS: r(tap.steps * STEP, 4), end: true, ...tap.bin.take() });
      return;
    }
    if (b) tap.bin.add(b);
  }
  const first = tap.steps === 0;
  if (!first && tap.steps % 15 !== 0) return;
  const p = session.board.position, v = session.board.velocity;
  const row: Record<string, unknown> = { ...(REVERSE ? { rev: true } : {}), id: tap.id, wave: tap.wave, script: tap.script, t: r(time, 4), tS: r(tap.steps * STEP, 4), x: r(p.x), z: r(p.z), vx: r(v.x), vz: r(v.z), ...face(solver, s, p.x, p.z) };
  if (first) Object.assign(row, { stand: true, ...spot(solver, p.x, p.z) });
  else Object.assign(row, tap.bin.take());
  emit(row);
}

const eta = (solver: BoussinesqSolver, x: number, z: number) => solver.sampleCentered(solver.h, x, z) + solver.sampleCentered(solver.bed, x, z);
function breaksAt(solver: BoussinesqSolver, s: SurfZoneSimulation, x: number, z: number): boolean {
  const i = solver.cellIndex(x, z);
  return i >= 0 && s.breaking.strength[i] > 0 && solver.restLevel - solver.bed[i] > SWASH && solver.h[i] > 0.05;
}
function face(solver: BoussinesqSolver, s: SurfZoneSimulation, x: number, z: number): Record<string, unknown> {
  const h = 0.5;
  const gx = (eta(solver, x + h, z) - eta(solver, x - h, z)) / (2 * h);
  const gz = (eta(solver, x, z + h) - eta(solver, x, z - h)) / (2 * h);
  const g = Math.hypot(gx, gz);
  if (!(g > 1e-3)) return { H: null, share: null };
  const ux = gx / g, uz = gz / g;
  let crest = -Infinity, trough = Infinity;
  for (let d = 0; d <= 8; d += 0.25) crest = Math.max(crest, eta(solver, x + d * ux, z + d * uz));
  for (let d = 0; d <= 8; d += 0.25) trough = Math.min(trough, eta(solver, x - d * ux, z - d * uz));
  const here = eta(solver, x, z);
  const H = crest - trough;
  const tx = -uz, tz = ux;
  const along = (sign: number): number | null => {
    for (let d = 0; d <= 80; d += 0.5) {
      const cx = x + sign * d * tx, cz = z + sign * d * tz;
      for (let a = -8; a <= 8; a += 0.5) if (breaksAt(solver, s, cx + a * ux, cz + a * uz)) return d;
    }
    return null;
  };
  let inWhite = false;
  for (let ox = -1; ox <= 1 && !inWhite; ox += 0.5) for (let oz = -1; oz <= 1 && !inWhite; oz += 0.5) inWhite = breaksAt(solver, s, x + ox, z + oz);
  return {
    eta: r(here - solver.restLevel), H: r(H), share: H > 0.05 ? r((here - trough) / H) : null, slope: r((Math.atan(g) * 180) / Math.PI, 2),
    fall: r((Math.atan2(-ux, -uz) * 180) / Math.PI, 2), tx: r(tx, 4), tz: r(tz, 4), plus: along(1), minus: along(-1), inWhite,
  };
}
function spot(solver: BoussinesqSolver, x: number, z: number): Record<string, unknown> {
  const still = solver.restLevel - solver.sampleCentered(solver.bed, x, z);
  let shore: number | null = null;
  for (let d = 0; d <= 400; d += 0.5) {
    if (solver.restLevel - solver.sampleCentered(solver.bed, x, z + d) <= 0) { shore = d; break; }
  }
  return { still: r(still), toShore: shore, bar: canyonBarAt(x, z, canyonShape('b')) };
}

emit({ kind: 'map', scripts: SCRIPTS });
