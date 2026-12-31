/**
 * Dev only: rides a kept sea (`<name>.sea.json` of `scripts/surf-film/scout.ts`) with a plain hand in today's game, regular or goofy, and
 * writes the ride down twice: `<name>.ride.json`, as the film page rides it again (`src/dev/surfMovie.ts`), and `<name>.states.json`,
 * step by step all that the page hands to the drawn surfer (as `../../draw-top-2026-12-30/tools/record.ts`) and with it the water as the
 * page draws it round the board: 21 x 21 heights, 0.2 m apart, mm (`water: [x0, z0, ...]`), and where the physics' own hand is.
 * Env: ADDRESS (a file with the game's address), JOB (a file: {sea, placed, start, swell, seed, conditions, rides: [{name, stance, keys, seconds}]}), OUT;
 * or RIDE (a stored ride with its own config) in the place of JOB. SEAS: where the sea lies.
 */
import '../../../../scripts/stability-location';
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { SurfHand } from '../../../../src/dev/surfHand';
import { surfZoneConfigFor } from '../../../../src/game/PhysicalMode';
import { physicalSettingsFor } from '../../../../src/game/SurfConditions';
import { LocalSurfZone } from '../../../../src/game/SurfZoneHost';

const E = process.env as Record<string, string>, STEP = 1 / 60, IDLE = { paddle: false, popUp: false, steer: 0, retry: false };
export const NX = 21, GAP = 0.2;
const stored = E.RIDE ? JSON.parse(readFileSync(E.RIDE, 'utf8')) : undefined, address: string = stored?.address ?? readFileSync(E.ADDRESS, 'utf8').trim();
(globalThis as any).location = { search: address };
const job = stored ? { ...stored, rides: [{ name: stored.name, keys: undefined, hand: stored.hand, steps: stored.rows.length }] } : JSON.parse(readFileSync(E.JOB, 'utf8'));
const conditions = job.conditions ?? { swell: job.swell, tide: 'mid', wind: 'calm', time: 'midday' };
const config: any = stored?.config ?? { ...surfZoneConfigFor(physicalSettingsFor('canyon', conditions, { stage: 2, compute: 'auto' } as any) as any, job.seed, true), compute: 'cpu' };
const sea = new Uint8Array(Buffer.from(JSON.parse(readFileSync(`${E.SEAS ?? dirname(E.RIDE)}/${job.sea}`, 'utf8')).sea, 'base64'));
const n = (x: unknown) => (typeof x === 'number' && Number.isFinite(x) ? x : null), cm = (x: number) => Math.round(x * 1000);
for (const plan of job.rides) {
  const began = Date.now(), hand0 = plan.hand ?? { keys: plan.keys }, stance = plan.stance ?? 'regular';
  const host = new LocalSurfZone({ ...config }, { rider: true, stance, seesWhite: true } as any, sea), { runner } = host, tick = () => Math.round(runner.simulation.solver.time / STEP), place = Math.round(job.placed / STEP);
  while (tick() < place - 1) runner.advance(1, IDLE as any);
  const hand = new SurfHand(runner, { placed: job.placed, start: job.start, hand: hand0 }), frames: unknown[] = [], session = (runner as any).session;
  let gone = 0, apart = 0, wide = 0;
  for (let i = 0; plan.steps ? i < plan.steps : gone < 1; i += 1) {
    runner.advance(1, { ...IDLE, ...(i === 0 ? { place: hand.placement } : {}) } as any);
    host.refresh();
    const { rider: points, board, status } = host.snapshot as any, { rider } = session, held: any = hand.last, r = status.ride, row = hand.rows[i];
    if (stored) apart = Math.max(apart, Math.hypot(row[2] - stored.rows[i][2], row[3] - stored.rows[i][3], row[4] - stored.rows[i][4]));
    const up = rider.attached && r.phase === 'standing', x0 = Math.round(board[0] / GAP - (NX - 1) / 2) * GAP, z0 = Math.round(board[2] / GAP - (NX - 1) / 2) * GAP, water: number[] = [x0, z0];
    if (up) for (let k = 0; k < NX; k += 1) for (let j = 0; j < NX; j += 1) water.push(cm(host.heightAt(x0 + j * GAP, z0 + k * GAP)));
    if (up && i % 10 === 0) for (const [a, b] of [[0, 0], [0.8, 0.4], [-0.6, 0.8]]) wide = Math.max(wide, Math.abs(host.heightAt(board[0] + a, board[2] + b) - (runner as any).water.surfaceAt(board[0] + a, board[2] + b)));
    frames.push({
      t: status.seaTime, rider: [...points].map(n), board: [...board].map(n), held: [held.steer ?? 0, held.crouch ?? 0, held.compress ?? 0], asked: Boolean(held.paddle),
      look: n(r.look), touch: r.touch, pump: n(r.pumpSwing), phase: r.phase, began: n(r.phaseBegan), own: r.ownRise ?? null, stroke: r.stroke ?? null, white: r.white ? { time: n(r.white.time), from: r.white.from } : null, sep: r.separation ?? null,
      load: rider.attached ? rider.contact.load : 0, cop: rider.attached ? rider.contact.centreOfPressure.toArray() : null, reserve: row[23], apart: 0,
      ...(up ? { water, reach: rider.handSide === 0 ? null : [rider.handSide, ...rider.handPoint.toArray(), rider.handOver] } : {}),
    });
    if (hand.fellAt !== undefined || (hand.standAt === undefined ? i > 24 * 60 : i * STEP > hand.standAt + (plan.seconds ?? 9))) gone += STEP;
  }
  hand.release();
  writeFileSync(`${E.OUT}/states/${plan.name}.states.json`, JSON.stringify({ name: plan.name, stance, address, stand: hand.standAt, fell: hand.fellAt, cause: hand.cause, config: { standRise: config.standRise, trunk: config.trunk, rider: config.rider, flows: config.flows, lying: config.lying }, frames }));
  if (!stored) writeFileSync(`${E.OUT}/rides/${plan.name}.ride.json`, JSON.stringify({ name: plan.name, spot: 'canyon', stance, conditions, swell: job.swell, seed: job.seed, placed: job.placed, start: job.start, hand: hand0, sea: job.sea, config, address, stand: hand.standAt, pop: hand.popAt, fell: hand.fellAt, cause: hand.cause, rows: hand.rows }));
  console.log(`${plan.name}: stand ${hand.standAt?.toFixed(2)}, up for ${hand.standAt === undefined ? '-' : ((hand.fellAt ?? frames.length * STEP) - hand.standAt).toFixed(2)} s ${hand.cause ?? ''}, ${frames.length} steps, drawn water against the ride's own up to ${(wide * 100).toFixed(1)} cm${stored ? `, from the stored ride ${(apart * 1000).toFixed(1)} mm` : ''}, ${((Date.now() - began) / 1000).toFixed(0)} s`);
}
