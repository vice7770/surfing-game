/**
 * Hunt for the first number that is none: many surfers and loose boards at the steep wall of a real sea, each on its own water as the game's (cells and all), nobody pushing the sea.
 * node loose-hunt.mjs --address <list> --size big --seed 7232 --sea <file> --from 266 --to 285 [--bodies 12] [--salt 1] [--kick 4]
 * One in two rides from the stand-in's start until it falls (or lets go after up to 0.7 s) and lies loose for up to `--long` s; the other is a board thrown at the crest.
 */
import './stability-location';
import { readFileSync, writeFileSync } from 'node:fs';
import { performance } from 'node:perf_hooks';
import { createHash } from 'node:crypto';
import { Quaternion, Vector3 } from 'three';
import { configAt } from './m1-cpu-drive';
import { BoardBody } from '../src/physics/BoardBody';
import { DetachedSurfer } from '../src/physics/DetachedSurfer';
import { PhysicalSurfWater, STEEP_CELL } from '../src/physics/PhysicalSurfWater';
import { RideSession } from '../src/physics/RideSession';
import { createWaterSample } from '../src/physics/SurfWater';
import { SurfZoneRunner } from '../src/wave/SurfZoneRunner';
import { STEEP_SLOTS, STEEP_SLOT_FLOATS, SteepMap, emptyLane, steepFoot, steepForward } from '../src/wave/steepMap';
import { decodeSurfZoneState, encodeSurfZoneState } from '../src/wave/surfZoneState';
import { seededRandom } from '../src/wave/random';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = any;
const option = (name: string) => { const at = process.argv.indexOf(`--${name}`); return at < 0 ? undefined : process.argv[at + 1]; };
const size = (option('size') ?? 'big') as Any, seed = Number(option('seed') ?? 7232), FROM = Number(option('from') ?? 0), TO = Number(option('to') ?? 285), BODIES = Number(option('bodies') ?? 12), LONG = Number(option('long') ?? 1.5), KICK = Number(option('kick') ?? 4);
const config = { ...configAt(option('address'), 'canyon', size, 2, seed), compute: 'cpu', componentCount: undefined } as Any;
const STEP = 1 / 60, f = (v: number, n = 2) => (Number.isFinite(v) ? v.toFixed(n) : String(v));
/** `--fixed 2.6`: every body starts anew each so many seconds, from its own chance, so that two versions of the code have the same starts whatever becomes of the bodies; `--rides <file>`: one line for each ride. */
const LEDGER = option('ledger') === 'on';
if (LEDGER) { BoardBody.rollLedger = true; BoardBody.pitchLedger = true; BoardBody.yawLedger = true; }
const FIXED = Number(option('fixed') ?? 0), RIDES = option('rides'), rideLines: string[] = [], SALT = Number(option('salt') ?? 1);
let random = seededRandom(SALT, 0x105e);
const between = (a: number, b: number) => a + (b - a) * random(), pick = <T>(...of: T[]): T => of[Math.floor(random() * of.length)];

const runner = new SurfZoneRunner(config, { rider: true }, 'warm') as Any, sim = runner.simulation, rideOptions = (globalThis as Any).__ride;
if (!rideOptions) throw new Error('no options of the surfer');
if (option('sea')) sim.importState(decodeSurfZoneState(new Uint8Array(readFileSync(option('sea')!))));
await sim.spinUp();

interface One { last?: string; pull?: number; jump?: { by: number; pull: number; high: number; loose: number }; turned?: Record<string, number>; number?: number; hash?: Any; steps?: number; fell?: number; after?: string[]; spin?: { most: number; first: number; loose: number }; session: RideSession; water: Any; at: number; let: number; kind: string; live: boolean; asked: number[]; mark: number }
/** How fast each loose board turned at most, rad/s, how high its spin's energy came over the one it was let go with, and for how long it was loose. */
const spins: Record<string, { most: number; first: number; loose: number }[]> = { 'a ride': [], 'a thrown board': [] };
let now: One | undefined;
const kicks: { dv: number; dw: number; told: string }[] = [], counts: Record<string, number> = { starts: 0, bad: 0, falls: 0, thrown: 0, steps: 0, substeps: 0, stops: 0 }, lane = emptyLane();
const all = (...v: number[]) => v.every(Number.isFinite);
const newWater = (one: One): Any => {
  const water = PhysicalSurfWater.forSimulation(sim, runner.contactQueries, 1) as Any;
  // A push moves nothing here, but it is counted as the game's: the water drops what it kept of the flow.
  water.addReaction = (x: number, z: number, jx: number, jy: number, jz: number) => { if (!all(x, z, jx, jy, jz)) { throw new Error(`a push that is no number: ${[x, z, jx, jy, jz]}`); } water.pushes += 1; };
  for (const name of ['sampleAt', 'feltAt'] as const) {
    const asks = water[name].bind(water);
    water[name] = (x: number, y: number, z: number, out: Any) => { one.asked.push(x, y, z, water.sampleTime, name === 'feltAt' ? 1 : 0); return asks(x, y, z, out); };
    water[`${name}Plain`] = asks;
  }
  return water;
};
const where = (x: number, z: number): string => {
  const map = new SteepMap(sim.steep.lanes), said: string[] = [];
  for (let slot = 0; slot < STEEP_SLOTS; slot += 1) if (map.count(slot) > 0 && map.laneAt(slot, x, lane)) said.push(`wave ${slot} (rank ${map.rank(slot)}, share ${f(lane.g, 3)}, ${f(lane.top - lane.low)} m high, face ${f(lane.L)} m, ${f(lane.c)} m/s): ${f(z - lane.zc, 4)} m in front of its crest line, thrown ${f(lane.d, 3)}`);
  return said.join('; ') || 'no wall';
};
/** The questions of the last substep once more, with what is odd among the answers. */
const odd = (one: One, most = 8): string[] => {
  const out = createWaterSample() as Any, said: { by: number; text: string }[] = [], { water, asked, mark } = one, time = water.sampleTime;
  for (let n = mark; n < asked.length; n += 5) {
    const [x, y, z, t, felt] = asked.slice(n, n + 5);
    water.setSampleTime(t);
    try { water[felt ? 'feltAtPlain' : 'sampleAtPlain'](x, y, z, out); } catch (error) { said.push({ by: Infinity, text: `    asked at ${[x, y, z, t].map((v) => f(v, 4))}: ${(error as Error).message}` }); continue; }
    const v = [out.surfaceY - y, out.slopeX, out.slopeZ, out.flowX, out.flowY, out.flowZ, out.flowAccelX ?? 0, out.flowAccelY ?? 0, out.flowAccelZ ?? 0, out.buoyancyNormal ?? 0];
    const by = all(...v) ? Math.max(Math.abs(v[0]) / 3, Math.hypot(v[3], v[4], v[5]) / 15, Math.hypot(v[6], v[7], v[8]) / 100) : Infinity;
    said.push({ by, text: `    ${f(by, 2)}: at ${[x, y, z].map((w) => f(w, 4)).join(' ')}, ${f(t * 1000, 2)} ms${felt ? ', felt' : ''}: water over it ${f(v[0], 4)}, slopes ${f(v[1], 3)} ${f(v[2], 3)}, flow ${v.slice(3, 6).map((w) => f(w, 2)).join(' ')}, its acceleration ${v.slice(6, 9).map((w) => f(w, 1)).join(' ')}, buoyancy ${f(v[9], 3)}, wet ${out.wet}, outside ${out.outsideDomain}, ${where(x, z)}` });
  }
  water.setSampleTime(time);
  return said.sort((a, b) => b.by - a.by).slice(0, most).map(({ text }) => text);
};
const state = (b: Any) => [...b.position.toArray(), ...b.orientation.toArray(), ...b.velocity.toArray(), ...b.angularVelocity.toArray()] as number[];
const tell = (one: One, what: string, before: number[], after: number[]): string => [
  `${what}: ${one.kind}, ${f(sim.seaTime, 4)} s of the sea, ${f(sim.seaTime - one.at, 3)} s after the start, ${one.session.phase}${(one.session as Any).leash.snapped ? ', leash snapped' : ''}, cells of ${one.water.steepCell}`,
  `  before: place ${before.slice(0, 3).map((v) => f(v, 4)).join(' ')}; lie ${before.slice(3, 7).map((v) => f(v, 4)).join(' ')}; speed ${before.slice(7, 10).map((v) => f(v, 3)).join(' ')}; turning ${before.slice(10, 13).map((v) => f(v, 3)).join(' ')}`,
  `  after:  place ${after.slice(0, 3).map((v) => f(v, 4)).join(' ')}; speed ${after.slice(7, 10).map((v) => f(v, 3)).join(' ')}; turning ${after.slice(10, 13).map((v) => f(v, 3)).join(' ')}`,
  `  there: ${where(before[0], before[2])}`, ...odd(one)].join('\n');
class Stop extends Error {}
let stops = 0;
/** Everything a ride moves, as bits. */
const bits = (one: One): Buffer => {
  const { board: b, rider: r, surfer: s } = one.session as Any, v = [...state(b), ...r.position?.toArray?.() ?? [], ...r.velocity.toArray(), ...r.angularVelocity.toArray(), r.trunk?.angle ?? 0, r.contact?.normal ?? 0, r.contact?.pressure?.x ?? 0, r.contact?.pressure?.z ?? 0, ...s.nodes.flatMap((n: Any) => [...n.position.toArray(), ...n.velocity.toArray()])] as number[];
  return Buffer.from(new Float64Array(v).buffer);
};
const endRide = (one: One): void => {
  if (!RIDES || one.number === undefined) return;
  rideLines.push(JSON.stringify({ ride: one.number, kind: one.kind, at: one.at, steps: one.steps, fell: one.fell, until: one.hash.copy().digest('hex').slice(0, 20), last: one.last, spin: one.spin && [one.spin.first, one.spin.most], snapped: (one.session as Any).leash.snapped, jump: one.jump, after: one.after, ...(one.turned ? { turned: Object.fromEntries(Object.entries(one.turned).filter(([, v]) => v > 1).map(([k, v]) => [k, Math.round(v)])) } : {}) }));
  one.turned = undefined; one.pull = undefined; one.jump = undefined; one.last = undefined;
  one.number = undefined;
};
const stopped = (one: One, what: string, before: number[], after: number[]): never => {
  counts.stops += 1; stops += 1;
  console.log(`STOP ${tell(one, what, before, after)}`);
  if (stops <= 3 && option('keep')) { writeFileSync(`${option('keep')}-${stops}.sea`, encodeSurfZoneState(sim.exportState())); console.log(`  the sea is kept in ${option('keep')}-${stops}.sea`); }
  throw new Stop(what);
};
const board = BoardBody.prototype as Any, substep = board.substep;
board.substep = function (this: Any, h: number, water: unknown) {
  if (!now) return substep.call(this, h, water);
  now.mark = now.asked.length;
  const before = state(this);
  substep.call(this, h, water);
  counts.substeps += 1;
  const after = state(this);
  if (!all(...after)) stopped(now, `a board's number is none after a substep of ${f(h * 1000, 3)} ms`, before, after);
  const dv = Math.hypot(after[7] - before[7], after[8] - before[8], after[9] - before[9]), dw = Math.hypot(after[10] - before[10], after[11] - before[11], after[12] - before[12]);
  if ((dv > KICK || dw > 12 * KICK) && (kicks.length < 12 || dv + dw / 12 > kicks[kicks.length - 1].dv + kicks[kicks.length - 1].dw / 12)) {
    kicks.push({ dv, dw, told: tell(now, `kicked by ${f(dv)} m/s and ${f(dw, 1)} rad/s in ${f(h * 1000, 3)} ms`, before, after) });
    kicks.sort((a, b) => b.dv + b.dw / 12 - a.dv - a.dw / 12); kicks.length = Math.min(kicks.length, 12);
  }
};
const body = DetachedSurfer.prototype as Any, swims = body.step;
body.step = function (this: Any, dt: number, field: unknown, input: unknown) {
  if (!now) return swims.call(this, dt, field, input);
  now.mark = now.asked.length;
  const nodes = () => this.nodes.flatMap((n: Any) => [...n.position.toArray(), ...n.velocity.toArray()]) as number[], before = nodes();
  swims.call(this, dt, field, input);
  const after = nodes();
  if (all(...before) && !all(...after)) {
    const k = Math.floor(after.findIndex((v) => !Number.isFinite(v)) / 6), of = (v: number[]) => [v[6 * k], v[6 * k + 1], v[6 * k + 2], 0, 0, 0, 1, v[6 * k + 3], v[6 * k + 4], v[6 * k + 5], 0, 0, 0];
    stopped(now, `part ${k} of the surfer is no number after a step`, of(before), of(after));
  }
};

let rides = 0;
const start = (one: One): boolean => {
  if (FIXED) random = seededRandom(SALT * 100000 + ones.indexOf(one) * 1000 + Math.round((sim.seaTime - FROM) / FIXED), 0x105e);
  const map = new SteepMap(sim.steep.lanes), slots = [0, 1, 2].filter((s) => map.count(s) > 0);
  for (let n = 0; n < 40 && slots.length; n += 1) {
    const slot = pick(...slots), o = slot * STEEP_SLOT_FLOATS, way = map.data[o + 5], x = map.data[o + 4] + way * between(0, 14);
    if (!map.laneAt(slot, x, lane) || lane.g < 0.15) continue;
    lane.d = steepForward(lane, 1);
    const session = new RideSession(rideOptions), thrown = random() < Number(option('thrown') ?? 0.5), high = thrown ? between(-0.15, 0.4) : pick(0.4, 0.2, 0.55, 0.1), z = lane.zc + lane.d + high * steepFoot(lane), { c } = lane;
    one.water.steepCell = 0;
    one.session = session; one.at = sim.seaTime; one.live = true; one.spin = undefined;
    session.place({ x, z, heading: (way * between(20, 90) * Math.PI) / 180, speed: between(5, 9), phase: 'standing', followSurface: true, posture: 'plumb' } as Any, one.water);
    if (!thrown && Math.abs(session.board.velocity.y) > 9) { counts.bad += 1; continue; }
    if (thrown) {
      session.separate('balance');
      const turn = new Quaternion().setFromAxisAngle(new Vector3(between(-1, 1), between(-1, 1), between(-1, 1)).normalize(), between(0, Math.PI));
      const y = one.water.surfaceAt(x, z) + between(-0.4, 0.5);
      session.board.place(new Vector3(x, y, z), turn, new Vector3(between(-9, 9), between(-3, 8), c + between(-7, 5)), new Vector3(between(-12, 12), between(-12, 12), between(-12, 12)));
      (session as Any).leash.snapped = random() < 0.7;
      counts.thrown += 1;
    }
    one.kind = thrown ? 'a thrown board' : 'a ride';
    one.let = one.at + between(0, 0.9);
    counts.starts += 1;
    one.number = rides; rides += 1; one.hash = createHash('sha256'); one.steps = 0; one.fell = undefined; one.after = [];
    return true;
  }
  return false;
};
const ones: One[] = Array.from({ length: BODIES }, () => { const one = { at: -Infinity, let: 0, kind: '', live: false, asked: [], mark: 0 } as unknown as One; one.water = newWater(one); return one; });
const idle = { paddle: false, popUp: false, steer: 0 } as Any, began = performance.now();
let next = Math.ceil(sim.seaTime);
while (sim.seaTime < TO) {
  sim.step(STEP);
  if (sim.seaTime < FROM || !sim.steep?.live) continue;
  for (const one of ones) {
    // On the timetable: body k begins at k/40 of the round, so that a round's rides are spread over it.
    if (FIXED) {
      const place = ((sim.seaTime - FROM) / FIXED - ones.indexOf(one) / BODIES) % 1, begins = place >= 0 && place < STEP / FIXED - 1e-9;
      if (begins) { endRide(one); one.live = false; if (!start(one)) continue; } else if (!one.live) continue;
    } else if (!one.live) { if (random() > 0.2 || !start(one)) continue; }
    const { session, water } = one;
    one.asked.length = 0; one.mark = 0;
    now = one;
    try {
      const was = session.phase;
      if (session.rider.attached && sim.seaTime > one.let && one.kind === 'a ride') session.separate('balance');
      const held = session.rider.attached;
      water.steepCell = session.phase === 'fallen' ? STEEP_CELL.fallen : STEEP_CELL.riding;
      water.steepGoesWith(session.board.velocity);
      water.withSurfaceNodeCache(() => session.step(STEP, water, idle));
      if (!runner.contactQueries) session.strike(sim.lip); else if (sim.crash?.thrown) session.strike(sim.crash.thrown);
      if (was !== 'fallen' && session.phase === 'fallen') { counts.falls += 1; one.let = sim.seaTime; }
      counts.steps += 1;
      if (RIDES) {
        one.steps! += 1;
        // The step of the fall too, when the rider fell in it by themselves: whether it is the same to the last bit.
        if (was !== 'fallen' && session.phase === 'fallen' && held) one.last = createHash('sha256').update(bits(one)).digest('hex').slice(0, 20);
        if (session.phase !== 'fallen') one.hash.update(bits(one)); else { one.fell ??= sim.seaTime - one.at; const loose = sim.seaTime - one.at - one.fell; if (Math.round(loose * 60) % 30 === 0) one.after!.push([...session.board.position.toArray(), session.board.angularVelocity.length(), ...session.surfer.nodes[0].position.toArray()].map((v) => f(v, 3)).join(' ')); }
      }
      if (LEDGER && session.phase === 'fallen') { one.turned ??= {}; for (const axis of ['roll', 'pitch', 'yaw'] as const) for (const [k, v] of Object.entries((session.board as Any)[axis] as Record<string, number>)) one.turned[`${axis}.${k}`] = Math.max(one.turned[`${axis}.${k}`] ?? 0, Math.abs(v)); }
      if (session.phase === 'fallen' && one.spin) {
        const { leash } = session as Any, turns = session.board.angularVelocity.length(), by = turns - (one.pull ?? turns);
        if (by > (one.jump?.by ?? 0)) one.jump = { by: Math.round(by * 10) / 10, pull: Math.round(leash.tension), high: Math.round((session.board.position.y - water.surfaceAt(session.board.position.x, session.board.position.z)) * 100) / 100, loose: Math.round(one.spin.loose * 1000) / 1000 };
        one.pull = turns;
      }
      if (session.phase === 'fallen') { const turns = session.board.angularVelocity.length(); if (!one.spin) spins[one.kind].push(one.spin = { most: turns, first: turns, loose: 0 }); one.spin.most = Math.max(one.spin.most, turns); one.spin.loose += STEP; }
      if ('sound' in session && !(session as Any).sound) { counts.unsound = (counts.unsound ?? 0) + 1; }
      const p = state(session.board);
      if (!all(...p)) stopped(one, "a board's number is none after the whole step (a contact, the leash, the lip)", p, p);
      if (session.board.outsideDomain || (session.phase === 'fallen' && sim.seaTime - Math.max(one.at, one.let) > LONG) || sim.seaTime - one.at > LONG + 1.5) one.live = false;
    } catch (error) {
      one.live = false;
      if (!(error instanceof Stop)) { counts.stops += 1; console.log(`ERROR ${(error as Error).message}\n${tell(one, 'an error', state(session.board), state(session.board))}\n${((error as Error).stack ?? '').split('\n').slice(1, 7).join('\n')}`); }
      const at = ones.indexOf(one); ones[at].water = newWater(one);
    }
    now = undefined;
  }
  if (sim.seaTime > next) { next += 5; console.log(`${f(sim.seaTime, 1)}: ${JSON.stringify(counts)}, hardest kick ${kicks[0] ? `${f(kicks[0].dv)} m/s, ${f(kicks[0].dw, 1)} rad/s` : 'none'}, ${f((performance.now() - began) / 1000, 0)} s`); }
}
if (RIDES) { ones.forEach(endRide); writeFileSync(RIDES, `${rideLines.join('\n')}\n`); }
const q = (v: number[], share: number) => [...v].sort((a, b) => a - b)[Math.min(v.length - 1, Math.floor(share * v.length))] ?? NaN;
for (const [kind, all] of Object.entries(spins)) console.log(`${kind}: ${all.length} loose boards, let go at ${f(q(all.map((s) => s.first), 0.5), 1)} rad/s in the middle; at most ${[0.5, 0.9, 0.99, 1].map((s) => f(q(all.map((v) => v.most), s), 1)).join(' / ')} rad/s (half, 9 of 10, 99 of 100, the most); over 20: ${all.filter((s) => s.most > 20).length}, over 30: ${all.filter((s) => s.most > 30).length}, over 40: ${all.filter((s) => s.most > 40).length}`);
console.log(`${size} ${seed}, sea seconds ${FROM} to ${TO}: ${JSON.stringify(counts)}, ${f((performance.now() - began) / 1000, 0)} s\nthe hardest kicks:\n${kicks.map(({ told }) => told).join('\n')}`);
