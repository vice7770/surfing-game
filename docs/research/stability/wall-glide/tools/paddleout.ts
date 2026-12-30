/**
 * A player who moves 15 m along the wave before the next one, in the game's own running sea (`SurfZoneRunner`): from today's start, `PLACED` s of the sea, they paddle to a place `along` m further along and `out` m further out, meet the swell that comes meanwhile,
 * turn to the beach, take the next one at the game's cue and ride it with a hand of `way.ts` (`follow`). Told each second: where they are, which way the nose points, where the crest is.
 * Env: ADDRESS, SEAFILE (a kept moment of `scripts/surf-film/turnscout.ts` before PLACED), PLACED, SWELL, SEED, NEXT (s of the sea from which on a wave may be taken), TRIES (json: name to `{ along, out, sprint, wait, duck }`), PLAN (json file and name `file#name`, the hand after the stand), OUT (`.jsonl`).
 */
import '../../../../../scripts/stability-location';
import { appendFileSync, readFileSync, writeFileSync } from 'node:fs';
import { SurfHand } from '../../../../../src/dev/surfHand';
import { surfZoneConfigFor } from '../../../../../src/game/PhysicalMode';
import { physicalSettingsFor } from '../../../../../src/game/SurfConditions';
import { rideLineupAlong, rideLineupOffset } from '../../../../../src/wave/SurfZoneSimulation';
import { SurfZoneRunner } from '../../../../../src/wave/SurfZoneRunner';
import { decodeSurfZoneState } from '../../../../../src/wave/surfZoneState';
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = any;
const E = process.env, STEP = 1 / 60, WAY = -1, D = 180 / Math.PI, PLACED = Number(E.PLACED), NEXT = Number(E.NEXT), swell = E.SWELL ?? 'medium', seed = Number(E.SEED ?? 1);
(globalThis as Any).location = { search: readFileSync(E.ADDRESS!, 'utf8').trim() };
const settings = physicalSettingsFor('canyon', { swell, tide: 'mid', wind: 'calm', time: 'midday' } as Any, { stage: 2, compute: 'auto' } as Any), config: Any = { ...surfZoneConfigFor(settings as Any, seed, true), compute: 'cpu' };
const IDLE = { paddle: false, popUp: false, steer: 0, retry: false }, tries = JSON.parse(E.TRIES!) as Record<string, { along: number; out: number; sprint?: boolean; wait?: number; duck?: boolean }>, bytes = new Uint8Array(Buffer.from(JSON.parse(readFileSync(E.SEAFILE!, 'utf8')).sea, 'base64'));
const runner = new SurfZoneRunner(config, { rider: true, stance: 'regular' } as Any) as Any, start = { x: runner.focus.x + rideLineupAlong(config), z: runner.focus.z - rideLineupOffset(config) }, f1 = (x: number): number => Math.round(x * 10) / 10;
writeFileSync(`${E.OUT}.jsonl`, `${JSON.stringify({ kind: 'sea', swell, seed, start, placed: PLACED, next: NEXT })}\n`);
for (const [name, a] of Object.entries(tries)) {
  runner.simulation.importState(decodeSurfZoneState(bytes));
  while (Math.round(runner.simulation.solver.time / STEP) < Math.round(PLACED / STEP) - 1) runner.advance(1, IDLE);
  const hand = new SurfHand(runner, { placed: PLACED, start, hand: { hold: 'crouch', from: 0.2, drive: E.DRIVE } }) as Any, own = hand.decide.bind(hand), goal = { x: start.x + WAY * a.along, z: start.z - a.out }, told: Any[] = []; let there: number | undefined, place = false, ready = false, waits = Infinity, lay = '';
  hand.decide = (s: Any, water: Any): Any => {
    const input = own(s, water), t = runner.simulation.solver.time as number, p = s.board.centerOfMass, q = s.board.orientation, f = hand.frame;
    if (s.phase !== 'prone' || ready) return input;
    const nose = Math.atan2(2 * (q.x * q.z + q.w * q.y), 1 - 2 * (q.x * q.x + q.y * q.y)) * D, dx = goal.x - p.x, dz = goal.z - p.z, far = Math.hypot(dx, dz), closing = f.valid ? f.crestSpeed - f.speedShoreward : 0;
    waits = f.valid && f.aheadOfCrest > 0 && closing > 0.5 ? f.aheadOfCrest / closing : Infinity;
    if (there === undefined && far < 3) there = t - PLACED;
    // At the place until a swell has carried them more than 6 m off it; then they paddle back.
    if (far < 3) place = true; else if (far > 6) place = false;
    hand.seen = false; hand.sprinting = false; hand.popAt = undefined;
    // From NEXT on the wave that comes is theirs: the game's own paddling, as from today's start.
    if (t >= NEXT && Math.abs(nose) < 25) { ready = true; lay = `${f1(start.x - p.x)} m along, ${f1(start.z - p.z)} m out, nose ${Math.round(nose)} from the beach, crest ${f.valid ? f1(f.aheadOfCrest) : '-'} m behind`; return { ...input, popUp: false }; }
    if (t < PLACED + (a.wait ?? 0)) return IDLE;
    const home = place || t > NEXT - 6, to = home ? 0 : Math.atan2(dx, dz) * D, off = ((to - nose + 540) % 360) - 180;
    return { ...IDLE, paddle: !home || Math.abs(off) > 15, sprint: !!a.sprint && !home, steer: Math.max(-1, Math.min(1, off / 25)), ...(a.duck && !home && waits < 0.9 && Math.abs(nose) > 120 ? { duckDive: 1 } : {}) };
  };
  runner.advance(1, { ...IDLE, place: hand.placement });
  for (let i = 0; i < 60 * 45; i += 1) {
    runner.advance(1, IDLE);
    const s = runner.session, p = s.board.centerOfMass, q = s.board.orientation, t = runner.simulation.solver.time as number, f = hand.frame;
    if (i % 60 === 0 && hand.standAt === undefined) told.push([f1(t - PLACED), f1(start.x - p.x), f1(start.z - p.z), Math.round(Math.atan2(2 * (q.x * q.z + q.w * q.y), 1 - 2 * (q.x * q.x + q.y * q.y)) * D), f?.valid ? f1(f.aheadOfCrest) : null, s.phase, s.rider.attached]);
    if (hand.fellAt !== undefined || (hand.standAt !== undefined && hand.time - hand.standAt > 6) || t > NEXT + 16) break;
  }
  const line = { kind: 'try', name, ...a, there, lay, stand: hand.standAt ?? null, stoodAlong: hand.standAt === undefined ? null : undefined, fell: hand.fellAt ?? null, cause: hand.cause ?? null, rides: hand.standAt !== undefined, told };
  const at = hand.rows.find((r: number[]) => r[1] === hand.rows[hand.rows.length - 1][1] && r[0] - PLACED >= (hand.standAt ?? Infinity) - 1e-6); if (at) Object.assign(line, { stoodAlong: f1(start.x - at[2]) });
  appendFileSync(`${E.OUT}.jsonl`, `${JSON.stringify(line)}\n`); hand.release(); delete runner.session.step;
  console.log(name, JSON.stringify({ ...line, told: undefined }));
}
appendFileSync(`${E.OUT}.jsonl`, `${JSON.stringify({ kind: 'done' })}\n`);
