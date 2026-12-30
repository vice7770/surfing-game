/**
 * What holds the board flat in a turn: the rides of `turn-force/tools/ride.ts`, unchanged, with a second file of rows beside theirs (`<OUT>.parts.f32`, a row for each of the .f32's): the board's own roll ledger (`BoardBody.rollLedger`, N m about its long
 * axis through its middle of mass, turned so that + rights the board) and, from the same patches at the end of the same step, the hull's push split into what `patchForce` adds up: each part's push square to the bottom and its moment about the
 * middle line of the deck; and the whole hull once more without the board's turning, and without its turning and its slip.
 *   as `ride.ts`: env SEA, OUT, PLANS, ADDRESS, EXTRA, WAVES
 */
import { openSync, writeSync } from 'node:fs';
import '../../../../../scripts/stability-location';
import { BoardBody } from '../../../../../src/physics/BoardBody';
import { RideSession } from '../../../../../src/physics/RideSession';
import { createPatchForce, patchForce } from '../../../../../src/physics/hullForces';
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = any;
export const LEDGER = ['buoyancy', 'pressure', 'addedMass', 'radiation', 'friction', 'fins', 'rails', 'froth', 'gyro', 'rider', 'total'] as const;
/** + rights the board: the side it leans to is `sg`. `n*` pushes, N, `m*` moments, N m, about the deck's middle line; `finSide`: the fins' push along the board's own beam toward the inside, N; `feet`: the feet's place toward the inside, m. */
export const PARTS = [...LEDGER, 'finSide', 'finY', 'feet', 'feetN', 'sg', 'nRoot', 'mRoot', 'nCross', 'mCross', 'nSlab', 'mSlab', 'nColumn', 'mColumn', 'nStill', 'mStill', 'nFlat', 'mFlat', 'length'] as const;
(BoardBody as Any).rollLedger = true;
const file = openSync(`${process.env.OUT!}.parts.f32`, 'w'), out = createPatchForce(), DECK = 0.03;
function hull(b: Any, how: 'all' | 'still' | 'flat', sg: number, row: Record<string, number>): void {
  const R = b.rotation as Float64Array, x = { x: R[0], y: R[3], z: R[6] }, up = { x: R[1], y: R[4], z: R[7] }, v = b.velocity, w = b.angularVelocity, sum = { root: [0, 0], cross: [0, 0], slab: [0, 0], column: [0, 0] };
  let first = Infinity, last = -Infinity;
  for (let k = 0; k < b.count; k += 1) if (b.samples[k].wet && b.samples[k].surfaceY > b.point[k * 3 + 1]) { first = Math.min(first, b.alongBoard[k]); last = Math.max(last, b.alongBoard[k]); }
  const length = last >= first ? last - first + b.stationLength : b.stationLength;
  for (let k = 0; k < b.count; k += 1) {
    const s = b.samples[k], a = { x: b.arm[k * 3], y: b.arm[k * 3 + 1], z: b.arm[k * 3 + 2] }, n = { x: b.normal[k * 3], y: b.normal[k * 3 + 1], z: b.normal[k * 3 + 2] }, turning = how === 'all' ? 1 : 0;
    const rel = { x: v.x + turning * (w.y * a.z - w.z * a.y) - s.flowX, y: v.y + turning * (w.z * a.x - w.x * a.z) - s.flowY, z: v.z + turning * (w.x * a.y - w.y * a.x) - s.flowZ };
    if (how === 'flat') { const side = rel.x * x.x + rel.y * x.y + rel.z * x.z; rel.x -= side * x.x; rel.y -= side * x.y; rel.z -= side * x.z; }
    const patch = { position: { x: b.point[k * 3], y: b.point[k * 3 + 1], z: b.point[k * 3 + 2] }, normal: n, area: b.area[k], thickness: b.thickness[k] };
    const deckWet = b.hollowOpen ? b.hollowWetAt(b.alongBoard[k], s.surfaceY - (patch.position.y - n.y * patch.thickness), s) : 1, lift = b.lifting ? b.wetLift[k] : 0, square = b.steepNow ? Math.max(b.buoyHull, b.steepSquare) : b.buoyHull;
    const across = a.x * x.x + a.y * x.y + a.z * x.z, high = a.x * up.x + a.y * up.y + a.z * up.z - DECK;
    // + rights: a push up on the low side; the low side is −sg along the beam.
    const book = (to: number[], f: { x: number; y: number; z: number }): void => { const fn = f.x * up.x + f.y * up.y + f.z * up.z, fs = f.x * x.x + f.y * x.y + f.z * x.z; to[0] += fn; to[1] += -sg * (across * fn - high * fs); };
    patchForce(patch, s, rel, length, out, b.pressureScale[k], b.plateShareNow, deckWet, square, lift, -1, b.steepNow && b.steep ? { cross: b.steep.cross, column: 0 } : undefined);
    const p = out.pressure, r = b.steepNow && b.steep ? out.rootShare : 1; book(sum.root, { x: p.x * r, y: p.y * r, z: p.z * r }); book(sum.cross, { x: p.x * (1 - r), y: p.y * (1 - r), z: p.z * (1 - r) });
    const slab = { ...out.buoyancy }; book(sum.slab, slab);
    if (b.steepNow && b.steep?.column > 0) { patchForce(patch, s, rel, length, out, b.pressureScale[k], b.plateShareNow, deckWet, square, lift, -1, b.steep); book(sum.column, { x: out.buoyancy.x - slab.x, y: out.buoyancy.y - slab.y, z: out.buoyancy.z - slab.z }); }
  }
  const all = [0, 1].map((i) => sum.root[i] + sum.cross[i] + sum.slab[i] + sum.column[i]);
  if (how === 'all') { [row.nRoot, row.mRoot] = sum.root; [row.nCross, row.mCross] = sum.cross; [row.nSlab, row.mSlab] = sum.slab; [row.nColumn, row.mColumn] = sum.column; row.length = length; }
  else if (how === 'still') [row.nStill, row.mStill] = all; else [row.nFlat, row.mFlat] = all;
}
interface Kept { rows: number[]; stood: boolean; done: boolean }
const kept = new Map<object, Kept>(), step = RideSession.prototype.step;
RideSession.prototype.step = function (this: Any, ...args: Parameters<RideSession['step']>) {
  const result = step.apply(this, args), input = args[2] as Any;
  let k = kept.get(this); if (!k) { if (!input.popUp) return result; kept.set(this, k = { rows: [], stood: false, done: false }); }
  if (this.phase === 'standing') k.stood = true;
  if (!k.stood || k.done) return result;
  const b = this.board as Any, R = b.rotation as Float64Array, row: Record<string, number> = {}, up = { x: R[1], y: R[4], z: R[7] }, rd = this.rider as Any, f = rd.contact.force, cop = rd.contact.centreOfPressure;
  // The side the deck faces: + along the beam where +x is the low... the deck leans toward −x of the beam where the beam's +x end stands high.
  const sg = R[3] >= 0 ? 1 : -1;
  for (const c of LEDGER) row[c] = -sg * b.roll[c];
  const F = b.forces.fins; row.finSide = -sg * (F.x * R[0] + F.y * R[3] + F.z * R[6]); row.finY = F.x * up.x + F.y * up.y + F.z * up.z; row.feet = -sg * cop.x; row.feetN = f.x * up.x + f.y * up.y + f.z * up.z; row.sg = sg;
  hull(b, 'all', sg, row); hull(b, 'still', sg, row); hull(b, 'flat', sg, row);
  for (const c of PARTS) k.rows.push(row[c] ?? 0);
  return result;
};
/** Written as the rides end, wave by wave, in the plans' order, as `ride.ts` writes its own. */
const end = (): void => { for (const k of kept.values()) writeSync(file, new Uint8Array(new Float32Array(k.rows).buffer)); kept.clear(); };
process.on('exit', end);
