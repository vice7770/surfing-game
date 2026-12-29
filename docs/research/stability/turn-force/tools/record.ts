/**
 * One sea of the game stepped once and every wave a surfer catches kept in files (`sea.ts`, `Tape`): from the surfer's placement to HOLD s after the stand, in a window that follows five riders of today's game with room
 * for others. Env: ADDRESS, SWELL, SEED, PERIODS, WAVES (at most so many kept), HOLD (9), OUT (a folder).
 */
import { appendFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { forkOf } from '../../../../../scripts/rider-copy';
import { STEP, Tape, seaOf, type Any } from './sea';
import { Swimmer, Watch } from './swim';
import { Axis, type Plan } from './hands';

const E = process.env, OUT = E.OUT!, SWELL = (E.SWELL ?? 'medium') as 'medium' | 'big', SEED = Number(E.SEED ?? 1), PERIODS = Number(E.PERIODS ?? 6), MOST = Number(E.WAVES ?? 99), HOLD = Number(E.HOLD ?? 9);
mkdirSync(OUT, { recursive: true });
const address = readFileSync(E.ADDRESS!, 'utf8').trim(), sea = seaOf(address, SWELL, SEED), { sim, water, config } = sea, began = Date.now();
const log = (o: unknown): void => appendFileSync(`${OUT}/log.jsonl`, `${JSON.stringify(o)}\n`);
writeFileSync(`${OUT}/log.jsonl`, '');
writeFileSync(`${OUT}/sea.json`, JSON.stringify({ address, swell: SWELL, seed: SEED, hs: config.significantHeight, tp: config.peakPeriod }));
/** The riders the window follows, and by whom the replay is checked: today's game, no quick hands. */
export const CHECK: Plan[] = [
  { name: 'straight', ends: HOLD },
  { name: 'tall', stick: [[0.8, 1, 0.1], [2.3, 0, 0.1]], ends: HOLD },
  { name: 'crouch', l2: [[0, 1, 0.1]], stick: [[1.6, 1, 0.1], [3.1, 0, 0.1]], trims: true, ends: HOLD },
  { name: 'compress', r2: [[0.2, 1, 0.1]], stick: [[0.4, 1, 0.1], [1.9, 0, 0.1]], trims: true, ends: HOLD },
  { name: 'late', r2: [[0.2, 1, 0.1]], stick: [[2.4, 1, 0.1], [3.9, 0, 0.1]], trims: true, ends: HOLD },
];
interface Kept { wave: number; placed: number; tape: Tape; swimmer: Swimmer; riders?: { plan: Plan; session: Any; stick: Axis; l2: Axis; r2: Axis; sum: number; steps: number; fell?: number; done: boolean }[]; pop?: number; stand?: number; box?: number[]; frames: number }
let waves = 0, kept = 0;
const active: Kept[] = [], watch = new Watch(sea), end = sim.solver.time + PERIODS * config.peakPeriod, shared = [water, sea.physical, sim, sim.solver, config] as object[];
/** One step of a rider: the hand and the sum over its places, which the replay must have as well. */
export function checkStep(ride: Any, t: number, pop: boolean): void {
  const { session } = ride, since = ride.stand === undefined ? -1 : t - ride.stand, on = session.phase === 'standing';
  const stick = on ? ride.stick.at(since) : 0, l2 = on ? ride.l2.at(since) : 0, r2 = on ? ride.r2.at(since) : 0;
  session.step(STEP, water, { paddle: false, sprint: false, popUp: pop, steer: -stick, ...(l2 > 0 ? { crouch: l2 } : {}), ...(r2 > 0 ? { compress: r2 } : {}) } as Any);
  if (session.phase === 'standing') ride.stand ??= t;
  const c = session.board.centerOfMass, p = session.rider.position;
  for (const v of [c.x, c.y, c.z, p.x, p.y, p.z]) ride.sum = (Math.imul(ride.sum, 31) + Math.round(v * 1e6)) | 0;
  ride.steps += 1;
}
while (sim.solver.time < end || active.length > 0) {
  sim.step(STEP);
  const now = sim.solver.time;
  if (now < end && kept + active.filter((k) => k.riders).length < MOST && watch.crest(now)) {
    waves += 1;
    active.push({ wave: waves, placed: now, tape: new Tape(sim, OUT, { seed: SEED, wave: waves, placed: now, startX: sea.startX, startZ: sea.startZ }), swimmer: new Swimmer(sea), frames: 0 });
  }
  for (let k = active.length - 1; k >= 0; k -= 1) {
    const w = active[k], t = now - w.placed, p = w.swimmer.session.board.position;
    if (!w.riders) { w.tape.frame(p.x - 16, p.x + 16, p.z - 74, p.z + 74); } else {
      const b = [Infinity, -Infinity, Infinity, -Infinity], since = w.stand === undefined ? 0 : t - w.stand;
      for (const r of w.riders) if (!r.done) { const c = r.session.board.position; b[0] = Math.min(b[0], c.x); b[1] = Math.max(b[1], c.x); b[2] = Math.min(b[2], c.z); b[3] = Math.max(b[3], c.z); }
      if (Number.isFinite(b[0])) w.box = b;
      const [x0, x1, z0, z1] = w.box!;
      w.tape.frame(Math.min(x0 - 16, p.x - 11 * since - 16), Math.max(x1 + 16, p.x + 16), z0 - 36, z1 + 30);
    }
    w.frames += 1;
    if (!w.riders) {
      const s = w.swimmer.step(t);
      if (s === 'lost') { w.tape.close(undefined); log({ wave: w.wave, placed: w.placed, lost: true }); active.splice(k, 1); continue; }
      if (s === 'pop') {
        w.pop = t;
        w.riders = CHECK.map((plan) => ({ plan, session: forkOf(w.swimmer.session, [...shared, w.swimmer.session.board.shape]), stick: new Axis(plan.stick), l2: new Axis(plan.l2), r2: new Axis(plan.r2), sum: 7, steps: 0, done: false }));
        for (const r of w.riders) checkStep(r, t, true);
        w.box = [p.x, p.x, p.z, p.z];
      }
      continue;
    }
    for (const r of w.riders) if (!r.done) {
      checkStep(r, t, false);
      const s = (r as Any).stand;
      if (s !== undefined) w.stand ??= s;
      if (!r.session.rider.attached) { r.fell = t; r.done = true; }
      if (s !== undefined && t - s >= HOLD) r.done = true;
    }
    // The window goes on to the end even where all five are down: others may still ride.
    if (w.stand === undefined ? t > 25 : t - w.stand >= HOLD) {
      const ok = w.tape.close(w.stand); if (ok) kept += 1;
      log({ wave: w.wave, placed: w.placed, pop: w.pop, stand: w.stand, frames: w.frames, riders: w.riders.map((r) => ({ name: r.plan.name, stand: (r as Any).stand, fell: r.fell, steps: r.steps, sum: r.sum })) });
      active.splice(k, 1);
    }
  }
}
log({ done: true, waves, kept, seconds: (Date.now() - began) / 1000 });
