/**
 * Rides on a recorded sea (`record.ts`): on every wave the surfer paddles in once, and at the pop-up each hand of PLANS goes on from a copy.
 * Env: SEA (the recorder's folder), OUT (`.jsonl`, one line a ride, and `.f32`, the rows, `rows.ts`), PLANS (a file with a list of `hands.ts`'s plans), ADDRESS (default the sea's own, with quickHands=off as there), EXTRA (switches on top),
 * WAVES (`1,3`), CHECK=1 (the recorder's own five riders beside, which must come out as they were).
 */
import { appendFileSync, closeSync, openSync, readFileSync, writeFileSync, writeSync } from 'node:fs';
import { forkOf } from '../../../../../scripts/rider-copy';
import { withExtra } from '../../../../../scripts/stability-address';
import { createWaterSample } from '../../../../../src/physics/SurfWater';
import { speedThroughWater } from '../../../../../src/physics/takeOffCue';
import { recordedWaves } from '../../recorded-sea/seaRecord';
import { Axis, Turns, type Plan } from '../tools/hands';
import { COLUMNS as base, rowOf } from '../tools/rows';
import { STEP, Player, seaOf, type Any } from './water';
import { Swimmer } from '../tools/swim';
import { settle, type Told } from '../tools/settings';

const COLUMNS=[...base,'limit','ema','railBody','smoothedTilt','speedRead','wasTilt']
const E = process.env, DIR = E.SEA!, OUT = E.OUT!, info = JSON.parse(readFileSync(`${DIR}/sea.json`, 'utf8')) as Any, address = withExtra(E.ADDRESS ? readFileSync(E.ADDRESS, 'utf8').trim() : info.address, E.EXTRA ?? '');
const sea = seaOf(address, info.swell, info.seed), { sim, water } = sea, plans = JSON.parse(readFileSync(E.PLANS!, 'utf8')) as Plan[], sample = createWaterSample(), began = Date.now();
const wanted = E.WAVES ? E.WAVES.split(',').map(Number) : recordedWaves(DIR), recorded = readFileSync(`${DIR}/log.jsonl`, 'utf8').trim().split('\n').map((l) => JSON.parse(l) as Any);
writeFileSync(`${OUT}.jsonl`, `${JSON.stringify({ kind: 'sea', swell: info.swell, seed: info.seed, address, columns: COLUMNS })}\n`);
const file = openSync(`${OUT}.f32`, 'w'), W = COLUMNS.length; let written = 0;
interface Ride { plan: Plan; session: Any; gauge: Any; stick: Axis; turns?: Turns; l2: Axis; r2: Axis; stand?: number; fell?: number; cause?: string; test?: string; trimmed: boolean; rows: Float32Array; count: number; done: boolean; out: boolean; sum: number; steps: number; eased: number; bars: number[]; red?: number; told: Told }
const shared = [water, sea.physical, sim, sim.solver, sea.config] as object[];

function go(ride: Ride, t: number, pop: boolean, player: Player): void {
  const { session, plan } = ride, on = session.phase === 'standing', since = ride.stand === undefined ? -1 : t - ride.stand;
  let most = 1;
  if (plan.eases && on) {
    const { below, to, late, over } = plan.eases, seen = ride.bars[ride.bars.length - 1 - Math.round(late / STEP)] ?? 1;
    if (seen < below) ride.eased = 1; else if (seen > over) ride.eased = 0;
    if (ride.eased) most = to;
  }
  let stick = on ? ride.stick.at(since, most) : 0, r2 = on ? ride.r2.at(since) : 0;
  let l2 = on ? ride.l2.at(since) : 0;
  if (on && ride.turns) { const q = session.board.orientation, h = ride.turns.at(since, Math.atan2(2 * (q.x * q.z + q.w * q.y), 1 - 2 * (q.x * q.x + q.y * q.y)) * (180 / Math.PI), most); stick = h.stick; r2 *= h.compress; l2 *= h.compress; }
  let trim = 0;
  if (on && plan.trims && !ride.trimmed) { if (speedThroughWater(session.board, water, sample) >= 4.4) ride.trimmed = true; else trim = 1; }
  if (on) ride.told.before?.(session, since);
  session.step(STEP, water, { paddle: false, sprint: false, popUp: pop, steer: -stick, ...(l2 > 0 ? { crouch: l2 } : {}), ...(r2 > 0 ? { compress: r2 } : {}), ...(trim ? { trim } : {}) } as Any);
  if (session.phase === 'standing') ride.stand ??= t;
  const c = session.board.centerOfMass, p = session.rider.position;
  if (!player.inside(c.x, c.z)) { ride.out = true; ride.done = true; return; }
  if (E.CHECK) for (const v of [c.x, c.y, c.z, p.x, p.y, p.z]) ride.sum = (Math.imul(ride.sum, 31) + Math.round(v * 1e6)) | 0;
  ride.steps += 1;
  if (ride.stand !== undefined) {
    ride.bars.push(session.rider.attached ? session.rider.balanceReserve : 0);
    const f = ride.gauge.update(water, session.board.centerOfMass, session.board.velocity, STEP, 55);
    if (plan.rows !== false) { if ((ride.count + 1) * W > ride.rows.length) { const more = new Float32Array(ride.rows.length * 2); more.set(ride.rows); ride.rows = more; } rowOf(sea, session, t - ride.stand, f, { stick, l2, r2 }, ride.rows, ride.count * W); const tf=session.rider.turnForce
    if(!tf)throw Error('missing TurnForce on tape')
    ride.rows.set([tf.most*180/Math.PI,tf.wasFast,tf.body,tf.tilt,tf.fast,tf.wasTilt],ride.count*W+base.length)
    ride.count += 1; }
  }
  if (!session.rider.attached) { ride.fell = t; ride.cause = session.separation ?? '?'; ride.test = session.rider.fallTest ?? '?'; ride.done = true; }
  if ((ride.stand !== undefined && t - ride.stand >= plan.ends - 1e-9) || (ride.stand === undefined && t > 26)) ride.done = true;
}
let bad = 0;
for (const n of wanted) {
  const player = new Player(sim, DIR, n), { head } = player, swimmer = new Swimmer(sea, sea.options, false), was = recorded.find((l) => l.wave === n);
  let rides: Ride[] | undefined;
  for (let i = 0; i < head.frames.length; i += 1) {
    player.apply(i);
    // The recorder lets the surfer in on the first step of the tape.
    if (i === 0) swimmer.place();
    const t = sim.solver.time - head.placed;
    if (!rides) {
      const s = swimmer.step(t);
      if (s === 'lost') throw new Error(`wave ${n}: the paddler was lost here and not in the recording`);
      if (s === 'pop') {
        if (was?.pop !== undefined && Math.abs(was.pop - t) > 1e-9) { bad += 1; appendFileSync(`${OUT}.jsonl`, `${JSON.stringify({ kind: 'other', wave: n, pop: [was.pop, t] })}\n`); }
        const list = [...plans, ...(E.CHECK ? (JSON.parse(E.CHECK) as Plan[]) : [])];
        rides = list.map((plan) => {
          const session = forkOf(swimmer.session, [...shared, swimmer.session.board.shape]) as Any;
          return { plan, session, gauge: forkOf(swimmer.gauge, shared), stick: new Axis(plan.stick), turns: plan.turns && new Turns(plan.turns), l2: new Axis(plan.l2), r2: new Axis(plan.r2), trimmed: false, rows: new Float32Array(W * Math.ceil((plan.ends + 0.1) * 60)), count: 0, done: false, out: false, sum: 7, steps: 0, eased: 0, bars: [], told: settle(session, plan.set) };
        });
        for (const r of rides) go(r, t, true, player);
        if (n === wanted[0]) appendFileSync(`${OUT}.jsonl`, `${JSON.stringify({ kind: 'weights', weights: swimmer.session.rider.waterBalance?.water.weights })}\n`);
      }
      continue;
    }
    let open = false;
    for (const r of rides) if (!r.done) { go(r, t, false, player); open ||= !r.done; }
    if (!open) break;
  }
  for (const r of rides ?? []) {
    const bytes = new Uint8Array(r.rows.buffer, 0, r.count * W * 4);
    let left = bytes.length, at = 0; while (left > 0) { const k = writeSync(file, bytes, at, left); at += k; left -= k; }
    appendFileSync(`${OUT}.jsonl`, `${JSON.stringify({ kind: 'ride', wave: n, name: r.plan.name, plan: { ...r.plan, name: undefined, rows: undefined }, stand: r.stand === undefined ? null : head.placed + r.stand, fell: r.fell === undefined || r.stand === undefined ? null : Math.round((r.fell - r.stand) * 1000) / 1000, cause: r.cause ?? null, test: r.test ?? null, ...(r.out ? { out: true } : {}), at: written, count: r.count, ...(E.CHECK ? { sum: r.sum, steps: r.steps } : {}) })}\n`);
    written += r.count;
  }
  player.close();
}
closeSync(file);
appendFileSync(`${OUT}.jsonl`, `${JSON.stringify({ kind: 'done', seconds: (Date.now() - began) / 1000, bad })}\n`);
