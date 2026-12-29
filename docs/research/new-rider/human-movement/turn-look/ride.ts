/**
 * Rides on a recorded sea (`sea.ts`), kept as the page draws from them: every step's snapshot (`writeRiderSnapshot`), the board, what the page
 * adds (`PhysicalMode`: the look, the touch, what is held, the phase's start), and the water about the board. For `draw.ts`. Nothing of the game changes.
 *
 * Env: SEA (the recorder's folder), OUT (`.jsonl`, one line a ride, and `.f64`, `.f32`: the frames and the water, `frames.ts`), PLANS (a file with a list of `hands.ts`'s plans),
 * STANCES (`regular,goofy`), EXTRA (switches on top of the sea's address), WAVES (`1,3`), AFTER (s kept after a fall, 0.8).
 */
import { appendFileSync, closeSync, openSync, readFileSync, writeFileSync, writeSync } from 'node:fs';
import { Vector3 } from 'three';
import { forkOf } from '../../../../../scripts/rider-copy';
import { withExtra } from '../../../../../scripts/stability-address';
import { createWaterSample } from '../../../../../src/physics/SurfWater';
import { speedThroughWater } from '../../../../../src/physics/takeOffCue';
import { frontPumpSwingNow, writeRiderSnapshot } from '../../../../../src/wave/SurfZoneRunner';
import { recordedWaves } from '../../../stability/recorded-sea/seaRecord';
import { COLUMNS, GRID, SPACING, WIDE } from './frames';
import { Axis, type Plan } from './hands';
import { STEP, Player, seaOf, type Any } from './sea';
import { Swimmer } from './swim';

const E = process.env, DIR = E.SEA!, OUT = E.OUT!, info = JSON.parse(readFileSync(`${DIR}/sea.json`, 'utf8')) as Any, address = withExtra(info.address, E.EXTRA ?? '');
const sea = seaOf(address, info.swell, info.seed), { sim, water } = sea, plans = JSON.parse(readFileSync(E.PLANS!, 'utf8')) as Plan[], sample = createWaterSample(), began = Date.now();
const wanted = E.WAVES ? E.WAVES.split(',').map(Number) : recordedWaves(DIR), recorded = readFileSync(`${DIR}/log.jsonl`, 'utf8').trim().split('\n').map((l) => JSON.parse(l) as Any);
const STANCES = (E.STANCES ?? 'regular').split(',') as ('regular' | 'goofy')[], AFTER = Number(E.AFTER ?? 0.8), only = E.ONLY?.split(',');
writeFileSync(`${OUT}.jsonl`, `${JSON.stringify({ kind: 'sea', swell: info.swell, seed: info.seed, address })}\n`);
const steps = openSync(`${OUT}.f64`, 'w'), seas = openSync(`${OUT}.f32`, 'w'), W = COLUMNS.length;
let written = 0;
interface Ride { plan: Plan; stance: 'regular' | 'goofy'; session: Any; stick: Axis; l2: Axis; r2: Axis; stand?: number; fell?: number; cause?: string; trimmed: boolean; rows: number[]; seas: number[]; own: [number, Any][]; done: boolean; out: boolean }
const shared = [water, sea.physical, sim, sim.solver, sea.config] as object[], point = new Vector3(), snapshot = new Float64Array(35);

function go(ride: Ride, t: number, pop: boolean, player: Player): void {
  const { session, plan } = ride, on = session.phase === 'standing', since = ride.stand === undefined ? -1 : t - ride.stand;
  const stick = on ? ride.stick.at(since) : 0, l2 = on ? ride.l2.at(since) : 0, r2 = on ? ride.r2.at(since) : 0;
  let trim = 0;
  if (on && plan.trims && !ride.trimmed) { if (speedThroughWater(session.board, water, sample) >= 4.4) ride.trimmed = true; else trim = 1; }
  const input = { paddle: false, sprint: false, popUp: pop, steer: -stick, ...(l2 > 0 ? { crouch: l2 } : {}), ...(r2 > 0 ? { compress: r2 } : {}), ...(trim ? { trim } : {}) };
  session.step(STEP, water, input as Any);
  if (session.phase === 'standing') ride.stand ??= t;
  const { board, rider } = session, c = board.centerOfMass, p = board.position, q = board.orientation, now = sim.solver.time;
  if (!player.inside(c.x, c.z)) { ride.out = true; ride.done = true; return; }
  if (!rider.attached && ride.fell === undefined) { ride.fell = t; ride.cause = session.separation ?? '?'; }
  writeRiderSnapshot(session, false, snapshot, point);
  const at = rider.attached, probe = rider.leanProbe as Any, f = water.sampleAt(p.x, p.y, p.z, sample), through = Math.hypot(board.velocity.x - f.flowX, board.velocity.y - f.flowY, board.velocity.z - f.flowZ);
  const own = at ? rider.ownRiseAt?.(now) : undefined;
  if (own) ride.own.push([ride.rows.length / W, structuredClone(own)]);
  const row = [now, ...snapshot, p.x, p.y, p.z, q.x, q.y, q.z, q.w, at ? rider.flowLook : 0, rider.handTouch(0), rider.handTouch(1), input.steer, l2, r2, frontPumpSwingNow(rider), at ? now - rider.inPhase : NaN,
    at ? rider.balanceReserve : 0, Math.hypot(board.velocity.x, board.velocity.z), through, at ? rider.legLoad / (rider.mass * 9.81) : 0, at ? probe.want : NaN, board.angularVelocity.y, rider.position.x, rider.position.y, rider.position.z];
  if (row.length !== W) throw new Error(`a row of ${row.length}, ${W} names`);
  for (const v of row) ride.rows.push(v);
  for (let j = 0; j < GRID; j += 1) for (let i = 0; i < GRID; i += 1) ride.seas.push(water.surfaceAt(p.x + (i - WIDE) * SPACING, p.z + (j - WIDE) * SPACING));
  if ((ride.stand !== undefined && t - ride.stand >= plan.ends - 1e-9) || (ride.stand === undefined && t > 26) || (ride.fell !== undefined && t - ride.fell >= AFTER)) ride.done = true;
}
const put = (file: number, bytes: Uint8Array): void => { let left = bytes.length, at = 0; while (left > 0) { const k = writeSync(file, bytes, at, left); at += k; left -= k; } };
for (const n of wanted) {
  const player = new Player(sim, DIR, n), { head } = player, was = recorded.find((l) => l.wave === n);
  const swimmers = STANCES.map((stance) => ({ stance, swimmer: new Swimmer(sea, { ...sea.options, stance }, false), rides: undefined as Ride[] | undefined }));
  for (let i = 0; i < head.frames.length; i += 1) {
    player.apply(i);
    if (i === 0) for (const { swimmer } of swimmers) swimmer.place();
    const t = sim.solver.time - head.placed;
    let open = false;
    for (const each of swimmers) {
      const { swimmer, stance } = each;
      if (!each.rides) {
        const s = swimmer.step(t);
        if (s === 'lost') throw new Error(`wave ${n}: the paddler was lost here and not in the recording`);
        if (s === 'pop') {
          if (was?.pop !== undefined && Math.abs(was.pop - t) > 1e-9) appendFileSync(`${OUT}.jsonl`, `${JSON.stringify({ kind: 'other', wave: n, stance, pop: [was.pop, t] })}\n`);
          each.rides = plans.filter((plan) => !only || only.includes(plan.name)).map((plan) => ({ plan, stance, session: forkOf(swimmer.session, [...shared, swimmer.session.board.shape]) as Any, stick: new Axis(plan.stick), l2: new Axis(plan.l2), r2: new Axis(plan.r2), trimmed: false, rows: [], seas: [], own: [], done: false, out: false }));
          for (const r of each.rides) go(r, t, true, player);
        }
        open = true;
        continue;
      }
      for (const r of each.rides) if (!r.done) { go(r, t, false, player); open ||= !r.done; }
    }
    if (!open) break;
  }
  for (const { rides } of swimmers) for (const r of rides ?? []) {
    const count = r.rows.length / W;
    put(steps, new Uint8Array(new Float64Array(r.rows).buffer));
    put(seas, new Uint8Array(new Float32Array(r.seas).buffer));
    appendFileSync(`${OUT}.jsonl`, `${JSON.stringify({ kind: 'ride', swell: info.swell, seed: info.seed, wave: n, stance: r.stance, name: r.plan.name, plan: { ...r.plan, name: undefined }, stand: r.stand === undefined ? null : head.placed + r.stand, fell: r.fell === undefined || r.stand === undefined ? null : Math.round((r.fell - r.stand) * 1000) / 1000, cause: r.cause ?? null, ...(r.out ? { out: true } : {}), at: written, count, own: r.own })}\n`);
    written += count;
  }
  player.close();
}
closeSync(steps); closeSync(seas);
appendFileSync(`${OUT}.jsonl`, `${JSON.stringify({ kind: 'done', seconds: (Date.now() - began) / 1000 })}\n`);
