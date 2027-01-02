/**
 * Dev only: rides one sea's test surfers on the game's own surf zone without drawing them, for the surf film. Each ride starts
 * from the same kept moment of the sea, a little before the surfer is put in the water, so many hands cost one spin-up.
 * Env: ADDRESS (a file with the game's address), JOB (a file: {swell, seed, before, rides: [{name, placed, along, out, hand, seconds, tail}]}, rides by
 * `placed`), OUT (a folder): `<name>.ride.json` (the page's config, the hand, the rows, the water round the surfer) and
 * `sea<swell><seed>at<tick>.sea.json` (the kept moment, base64). A job with `walls` [from, to] (s) rides nobody: it says where the
 * steep walls stand, twice a second, in `walls<swell><seed>.json`.
 */
import '../stability-location';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { surfZoneConfigFor } from '../../src/game/PhysicalMode';
import { physicalSettingsFor } from '../../src/game/SurfConditions';
import { rideLineupAlong, rideLineupOffset } from '../../src/wave/SurfZoneSimulation';
import { SurfZoneRunner } from '../../src/wave/SurfZoneRunner';
import { decodeSurfZoneState, encodeSurfZoneState } from '../../src/wave/surfZoneState';
import { STEEP_HEAD, STEEP_LANE_STRIDE, STEEP_SLOTS, STEEP_SLOT_FLOATS } from '../../src/wave/steepMap';
import { SurfHand } from '../../src/dev/surfHand';

const E = process.env, STEP = 1 / 60;
(globalThis as any).location = { search: readFileSync(E.ADDRESS!, 'utf8').trim() };
const job = JSON.parse(readFileSync(E.JOB!, 'utf8')), BEFORE = job.before ?? 4;
// `spot` 'pool': the Wave Pool's Peeling tube; its `swell` is the machine's size.
const spot = job.spot ?? 'canyon', conditions = { swell: job.swell, tide: 'mid', wind: 'calm', time: 'midday', ...(spot === 'pool' ? { waves: 'peeling' } : {}) };
const settings = physicalSettingsFor(spot, conditions as any, { stage: 2, compute: 'auto' } as any);
const config: any = { ...surfZoneConfigFor(settings as any, job.seed, true), compute: 'cpu' };
const build = () => new SurfZoneRunner(config, { rider: true, stance: 'regular' } as any);
let runner = build();
const game = { x: runner.focus.x + rideLineupAlong(config), z: runner.focus.z - rideLineupOffset(config) };
const IDLE = { paddle: false, popUp: false, steer: 0, retry: false };
const tick = () => Math.round(runner.simulation.solver.time / STEP);
let kept: { at: number; bytes: Uint8Array; file: string } | undefined;
const began = Date.now(), say = (s: string) => console.log(`${((Date.now() - began) / 1000).toFixed(0)} s: ${s}`);
/** The steep walls as they stand now: which way each runs, its wave's number, and its lanes with any of the shape, [x, crest z as it stands, height, share]. */
const walls = () => {
  const now = runner.simulation.steep?.lanes, out: { way: number; id: number; lanes: number[][] }[] = []; if (!now) return out;
  for (let s = 0; s < STEEP_SLOTS; s += 1) {
    const at = s * STEEP_SLOT_FLOATS, lanes: number[][] = [], r = (v: number) => Math.round(v * 100) / 100;
    for (let n = 0; n < now[at + 1]; n += 1) { const o = at + STEEP_HEAD + n * STEEP_LANE_STRIDE; if (now[o + 6] > 0.02) lanes.push([r(now[at] + 2 * n), r(now[o] + now[o + 5]), r(now[o + 3] - now[o + 4]), r(now[o + 6])]); }
    if (lanes.length) out.push({ way: now[at + 5], id: now[at + 6], lanes });
  }
  return out;
};
say(`sea ready at ${runner.simulation.solver.time.toFixed(2)}, ${config.componentCount} components, start ${game.x} ${game.z}`);
if (job.walls) {
  const list: unknown[] = [];
  while (runner.simulation.solver.time < job.walls[1]) { runner.advance(1, IDLE as any); if (tick() % 30 === 0 && runner.simulation.solver.time >= job.walls[0]) list.push({ t: Math.round(runner.simulation.solver.time * 100) / 100, walls: walls() }); }
  writeFileSync(`${E.OUT}/walls${job.swell}${job.seed}.json`, JSON.stringify({ start: game, list })); say('walls written');
}
for (const ride of [...(job.rides ?? [])].sort((a: any, b: any) => a.placed - b.placed)) {
  // `kept`: a kept moment of the sea already in OUT (`snap-films/search.ts` with MODE=keep), instead of the one BEFORE s ahead of the surfer.
  const given = ride.kept ? JSON.parse(readFileSync(`${E.OUT}/${ride.kept}`, 'utf8')) : undefined, placeTick = Math.round(ride.placed / STEP), from = given?.tick ?? placeTick - Math.round(BEFORE / STEP);
  if (given) kept = { at: from, bytes: new Uint8Array(Buffer.from(given.sea, 'base64')), file: ride.kept };
  else if (!kept || kept.at !== from) {
    if (kept) { runner = build(); runner.simulation.importState(decodeSurfZoneState(kept.bytes)); }
    const file = `sea${spot === 'pool' ? 'pool' : ''}${job.swell}${job.seed}at${from}.sea.json`;
    // A kept moment already on the disk is taken over, so many processes can ride from it side by side.
    if (existsSync(`${E.OUT}/${file}`)) runner.simulation.importState(decodeSurfZoneState(new Uint8Array(Buffer.from(JSON.parse(readFileSync(`${E.OUT}/${file}`, 'utf8')).sea, 'base64'))));
    if (tick() > from) throw new Error(`the sea is past ${ride.placed} already`);
    while (tick() < from) runner.advance(1, IDLE as any);
    kept = { at: from, bytes: encodeSurfZoneState(runner.simulation.exportState()), file };
    if (!existsSync(`${E.OUT}/${kept.file}`)) writeFileSync(`${E.OUT}/${kept.file}`, JSON.stringify({ sea: Buffer.from(kept.bytes).toString('base64') }));
    say(`kept ${kept.file}, ${(kept.bytes.length / 1e6).toFixed(1)} MB`);
  }
  // `along`, `out`: that far from the game's own start, m (the bench's `@dx:dz`).
  const start = ride.start ?? { x: game.x + (ride.along ?? 0), z: game.z + (ride.out ?? 0) };
  // Every ride, the first one too, from a new surf zone that takes over the kept moment, as the page does.
  runner = build(); runner.simulation.importState(decodeSurfZoneState(kept.bytes));
  while (tick() < placeTick - 1) runner.advance(1, IDLE as any);
  const hand = new SurfHand(runner, { placed: ride.placed, start, hand: ride.hand }), water = (runner as any).water;
  const bank: number[] = [], load: number[] = [], snapping: number[] = [], r4 = (v: number) => Math.round(v * 1e4) / 1e4; let nose0: number | undefined, nose = 0, last: number | undefined, released = false;
  // The water round the surfer, ten times a second: `[t, x0, z0]`, then heights and white, row by row in z.
  const NX = 66, NZ = 60, grids: { at: number[]; h: number[]; w: number[] }[] = [], stood: ReturnType<typeof walls>[] = [];
  let first = true, gone = 0;
  for (;;) {
    runner.advance(1, { ...IDLE, ...(first ? { place: hand.placement } : {}) } as any); first = false;
    const row = hand.rows[hand.rows.length - 1], t = runner.simulation.solver.time - ride.placed;
    snapping.push(r4((runner as any).session.rider.snapping));
    bank.push(r4((runner as any).session.rider.bank.angle * 180 / Math.PI));
    // What the feet carry, in body weights; null once they have left the board.
    { const rider = (runner as any).session.rider, f = rider.contact.force; load.push(rider.attached ? r4(Math.hypot(f.x, f.y, f.z) / (rider.mass * 9.81)) : NaN); }
    const [qx, qy, qz, qw] = [row[5], row[6], row[7], row[8]], now = Math.atan2(2 * (qx * qz + qw * qy), 1 - 2 * (qx * qx + qy * qy)) * 180 / Math.PI;
    if (last !== undefined) nose += ((now - last + 540) % 360) - 180; last = now;
    const rel = ride.release, since = hand.standAt === undefined ? -1 : t - hand.standAt;
    if (rel && since >= 0) {
      if (nose0 === undefined && since >= rel.from - STEP - 1e-3) nose0 = nose;
      if (!released && nose0 !== undefined && since > rel.from && (Math.abs(nose - nose0) >= rel.deg || since >= rel.from + (rel.most ?? 2.5))) {
        released = true; const next = Math.round((since + STEP) / STEP);
        // The stick back over 0.1 s, as the bench's hand does it.
        [0.965, 0.79, 0.5, 0.21, 0.035, 0].forEach((share, n) => ride.hand.keys.push([(next + n) * STEP - 0.002, r4(share * rel.stick), 0, 1, 0, 0]));
      }
    }
    if ((hand.rows.length - 1) % 6 === 0) {
      const x0 = Math.round(row[2]) - 44, z0 = Math.round(row[4]) - 24, h: number[] = [], w: number[] = [], solver = runner.simulation.solver as any;
      water.withSurfaceNodeCache(() => { for (let k = 0; k < NZ; k += 1) for (let i = 0; i < NX; i += 1) {
        const x = x0 + i, z = z0 + k, c = Math.min(solver.nx - 1, Math.max(0, Math.round((x - solver.xCenters[0]) / solver.dx)));
        h.push(Math.round(water.surfaceAt(x, z) * 100)); w.push(Math.round(100 * Math.min(1, solver.breakingStrength[solver.rowBelow(z) * solver.nx + c])));
      } });
      grids.push({ at: [row[0], x0, z0], h, w }); stood.push(walls());
    }
    if (hand.fellAt !== undefined) gone += STEP;
    if (row[1] === 3 && row[21] < -4) gone += STEP; // the wave has gone by
    if (hand.fellAt !== undefined ? t > hand.fellAt + (ride.tail ?? 3) : gone > 2 || (hand.standAt === undefined ? t > 24 : t > hand.standAt + (ride.seconds ?? 25))) break;
  }
  hand.release();
  writeFileSync(`${E.OUT}/${ride.name}.ride.json`, JSON.stringify({ name: ride.name, spot, conditions, swell: job.swell, seed: job.seed, placed: ride.placed, start, hand: ride.hand, sea: kept.file, seaTick: kept.at, config, stand: hand.standAt, pop: hand.popAt, fell: hand.fellAt, cause: hand.cause, load, size: [NX, NZ], address: readFileSync(E.ADDRESS!, 'utf8').trim(), rows: hand.rows, bank, snapping, grids, walls: [], switches: E.SWITCHES ?? '' }));
  say(`${ride.name}: stand ${hand.standAt?.toFixed(2)}, up for ${hand.standAt === undefined ? '-' : ((hand.fellAt ?? hand.rows.length * STEP) - hand.standAt).toFixed(2)} s, ${hand.fellAt === undefined ? 'up at the end' : hand.cause}`);
}
