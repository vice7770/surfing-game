/**
 * How many waves are caught from each waiting place, and how the riders fare: one sea of the game stepped once, and for every swell a surfer who paddles from each place of STARTS (json: name to [m further along the wave, m further in]) as the stability report's does,
 * then the five riders of `turn-force/tools/record.ts` (straight, tall, Crouch, Low, and Low with a late turn) from the pop-up on. The surfers don't push the water, so all places share the same sea.
 * Env: ADDRESS, SW (switches added to the address), SWELL, SEED, PERIODS, HOLD (8), STARTS, OUT (`.jsonl`).
 */
import { appendFileSync, readFileSync, writeFileSync } from 'node:fs';
import { forkOf } from '../../../../../scripts/rider-copy';
import { STEP, seaOf, type Any } from '../../turn-force/tools/sea';
import { Swimmer, Watch } from '../../turn-force/tools/swim';
import { Axis, type Plan } from '../../turn-force/tools/hands';

const E = process.env, OUT = E.OUT!, SWELL = (E.SWELL ?? 'medium') as 'medium' | 'big', SEED = Number(E.SEED ?? 1), PERIODS = Number(E.PERIODS ?? 11), HOLD = Number(E.HOLD ?? 8), WAY = -1, starts = Object.entries(JSON.parse(E.STARTS!) as Record<string, [number, number]>);
const PLANS: Plan[] = [
  { name: 'straight', ends: HOLD },
  { name: 'tall', stick: [[0.8, 1, 0.1], [2.3, 0, 0.1]], ends: HOLD },
  { name: 'crouch', l2: [[0, 1, 0.1]], stick: [[1.6, 1, 0.1], [3.1, 0, 0.1]], trims: true, ends: HOLD },
  { name: 'low', r2: [[0.2, 1, 0.1]], stick: [[0.4, 1, 0.1], [1.9, 0, 0.1]], trims: true, ends: HOLD },
  { name: 'late', r2: [[0.2, 1, 0.1]], stick: [[2.4, 1, 0.1], [3.9, 0, 0.1]], trims: true, ends: HOLD },
];
interface Rider { plan: Plan; session: Any; stick: Axis; l2: Axis; r2: Axis; stand?: number; fell?: number; done: boolean }
interface Place { wave: number; arm: string; placed: number; swimmer: Swimmer; riders?: Rider[]; pop?: number }
const sea = seaOf(`${readFileSync(E.ADDRESS!, 'utf8').trim()}${E.SW ? `&${E.SW}` : ''}`, SWELL, SEED), { sim, water, config } = sea, shared = [water, sea.physical, sim, sim.solver, config] as object[], end = sim.solver.time + PERIODS * config.peakPeriod, watch = new Watch(sea), began = Date.now();
const log = (o: unknown): void => appendFileSync(`${OUT}.jsonl`, `${JSON.stringify(o)}\n`), active: Place[] = []; let waves = 0;
writeFileSync(`${OUT}.jsonl`, ''); log({ kind: 'sea', swell: SWELL, seed: SEED, start: [sea.startX, sea.startZ], starts });
const step = (r: Rider, t: number, pop: boolean): void => {
  const since = r.stand === undefined ? -1 : t - r.stand, on = r.session.phase === 'standing', stick = on ? r.stick.at(since) : 0, l2 = on ? r.l2.at(since) : 0, r2 = on ? r.r2.at(since) : 0;
  r.session.step(STEP, water, { paddle: false, sprint: false, popUp: pop, steer: -stick, ...(l2 > 0 ? { crouch: l2 } : {}), ...(r2 > 0 ? { compress: r2 } : {}) } as Any);
  if (r.session.phase === 'standing') r.stand ??= t;
  if (!r.session.rider.attached) { r.fell = t; r.done = true; }
  if (r.stand !== undefined && t - r.stand >= HOLD) r.done = true;
};
while (sim.solver.time < end || active.length > 0) {
  sim.step(STEP); const now = sim.solver.time;
  if (now < end && watch.crest(now)) { waves += 1; for (const [arm, [along, further]] of starts) active.push({ wave: waves, arm, placed: now, swimmer: new Swimmer({ ...sea, startX: sea.startX + WAY * along, startZ: sea.startZ + further }) }); }
  for (let k = active.length - 1; k >= 0; k -= 1) {
    const w = active[k], t = now - w.placed;
    if (!w.riders) {
      const s = w.swimmer.step(t);
      if (s === 'lost') { log({ kind: 'wave', wave: w.wave, arm: w.arm, placed: w.placed, lost: true }); active.splice(k, 1); continue; }
      if (s === 'pop') {
        w.pop = t; w.riders = PLANS.map((plan) => ({ plan, session: forkOf(w.swimmer.session, [...shared, w.swimmer.session.board.shape]), stick: new Axis(plan.stick), l2: new Axis(plan.l2), r2: new Axis(plan.r2), done: false }));
        for (const r of w.riders) step(r, t, true);
      }
      continue;
    }
    for (const r of w.riders) if (!r.done) step(r, t, false);
    if (w.riders.every((r) => r.done) || t > 25) { log({ kind: 'wave', wave: w.wave, arm: w.arm, placed: w.placed, pop: w.pop, riders: w.riders.map((r) => ({ name: r.plan.name, stand: r.stand ?? null, fell: r.fell ?? null })) }); active.splice(k, 1); }
  }
}
log({ kind: 'done', waves, seconds: (Date.now() - began) / 1000 });
