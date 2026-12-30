/**
 * What a surfer's questions to the Canyon's steep wall cost, and how far the cheap answers are from the exact ones
 * (`PhysicalSurfWater.steepSample`, `docs/research/m1-30fps-2026-12-25/TWO-WAVES.md`). Node, no picture, one sea of the game's own address.
 *
 *   rolldown scripts/steep-cost.ts -o /tmp/steep-cost.mjs --format esm --platform node
 *   node /tmp/steep-cost.mjs make --address address.txt --size big --seed 7232 --sea /tmp/big --to 285 --keep 255,262      a sea run on; tells where two waves lie over each other
 *   node /tmp/steep-cost.mjs cost --address address.txt --size big --seed 7232 --sea /tmp/big-262.sea --from 266 --to 271     the cost, the counts, the errors, the hashes
 *   node /tmp/steep-cost.mjs rides --address address.txt --size big --seed 7232 --sea /tmp/big-262.sea --from 266 --to 271    rides beside the same ride with every place worked out
 *
 * `cost`: surfers are put on the wall as the page's stand-in is (`stand.mjs`), four a second, at three heights and three distances from the white, and ride
 * and lie in the water after a fall with every place worked out (`steepCell` 0), so that the questions are the same whatever the cheap way does. After each step
 * its questions are asked again, with the game's cells and with every place worked out: the fastest of `--again` times, each as in a new step. Nobody pushes the
 * water. Each step is told by what the board met there: two waves (half of its places on the wall or more), the shoulder (a tenth or more of them at the wall's
 * round shoulder and less than 14 cm over the water, by the answers with every place worked out), or the open wall; `one wave` is the last two together.
 * `rides`: `--every` steps from one start to the next, `--shift` mm: instead both rides exact, one put that much further in, for how much a ride makes of a small thing; `--list 1`.
 * `--loose 1`, both: the surfers are put close to the crest and let go of their boards at once, as after a fall there. `cost --list 20`: the dearest steps too.
 * The hashes hold every number of every answer: two builds that print the same ones gave the same digits.
 */
import './stability-location';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { performance } from 'node:perf_hooks';
import { configAt } from './m1-cpu-drive';
import type { SwellSize } from '../src/game/SurfConditions';
import { PhysicalSurfWater, STEEP_CELL } from '../src/physics/PhysicalSurfWater';
import { RideSession } from '../src/physics/RideSession';
import { SteepPatch, emptyTouch, type SteepTouch } from '../src/physics/SteepPatch';
import { createWaterSample, type WaterSample } from '../src/physics/SurfWater';
import { SurfZoneSimulation } from '../src/wave/SurfZoneSimulation';
import { STEEP_AHEAD, STEEP_BACK, STEEP_SLOTS, STEEP_SLOT_FLOATS, SteepMap, emptyLane, steepFoot, steepPlace } from '../src/wave/steepMap';
import { decodeSurfZoneState, encodeSurfZoneState } from '../src/wave/surfZoneState';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = any;
const mode = process.argv[2];
const option = (name: string) => { const at = process.argv.indexOf(`--${name}`); return at < 0 ? undefined : process.argv[at + 1]; };
const size = (option('size') ?? 'big') as SwellSize, seed = Number(option('seed') ?? 7232), FROM = Number(option('from') ?? 0), TO = Number(option('to') ?? 285);
/** The page's sea of Low and Medium has the solver's own 24 waves; `--rich 1`: High's 64. */
const config = { ...configAt(option('address'), 'canyon', size, 2, seed), compute: 'cpu', ...(option('rich') ? {} : { componentCount: undefined }) } as Any;
const STEP = 1 / 60, DEG = 180 / Math.PI, f = (v: number, n = 2) => v.toFixed(n);
const quantile = (v: number[], q: number) => { const s = [...v].sort((a, b) => a - b); return s.length ? s[Math.min(s.length - 1, Math.floor(q * s.length))] : Number.NaN; };
const mean = (v: number[]) => v.reduce((a, b) => a + b, 0) / Math.max(1, v.length);

const sim = new SurfZoneSimulation(config, 'warm') as Any;
const seaTime = () => sim.seaTime as number;

/** A place on a wave's wall where a surfer can be put, and what lies there. */
const lane = emptyLane(), other = emptyLane(), point = { z: 0, q: 0, w: 0 };
interface Spot { slot: number; x: number; z: number; ahead: number; high: number; way: number; share: number; second: number }
/**
 * On the wave in `slot`, `ahead` m from the white and `high` of the foot's way down: none where the wall has less than half its shape there. A wave in front of it, whose strip
 * lies on top, takes that water with it; `second`: the largest share of another wave that moves it, before or after.
 */
function spotAt(map: SteepMap, slot: number, ahead: number, high: number): Spot | undefined {
  const o = slot * STEEP_SLOT_FLOATS;
  if (!(map.count(slot) > 0)) return undefined;
  const way = map.data[o + 5], x = map.data[o + 4] + way * ahead;
  if (!map.laneAt(slot, x, lane) || lane.g < 0.5) return undefined;
  const { zc, g, L } = lane, rank = map.rank(slot);
  let z = lane.zc + lane.d + high * steepFoot(lane), second = 0;
  // The sea's own place of the water there: that is what a wave behind moves.
  let u = 0;
  for (let from = 0, to = L, n = 0; n < 30; n += 1) { u = 0.5 * (from + to); if (steepPlace(lane, u, point).z < z) from = u; else to = u; }
  const others = [0, 1, 2].filter((s) => s !== slot && map.laneAt(s, x, other) && other.g > 0).sort((a, b) => map.rank(a) - map.rank(b));
  for (const s of others) {
    map.laneAt(s, x, other);
    const over = map.rank(s) > rank, at = (over ? z : zc + u) - other.zc;
    if (!(at > -STEEP_BACK) || !(at < other.L + STEEP_AHEAD)) continue;
    second = Math.max(second, other.g);
    if (!over) continue;
    // On the front one's own face there stands that one's wall, not this one's.
    if (at > -1 && other.g > 0.1) return undefined;
    z = steepPlace(other, at, point).z;
  }
  return { slot, x, z, ahead, high, way, share: g, second };
}

async function start(): Promise<void> {
  if (option('sea') && mode !== 'make') sim.importState(decodeSurfZoneState(new Uint8Array(readFileSync(option('sea')!))));
  if (mode === 'make' && option('from-sea')) sim.importState(decodeSurfZoneState(new Uint8Array(readFileSync(option('from-sea')!))));
  await sim.spinUp();
}

/** Runs the sea on, keeps it at the seconds of `--keep`, and tells second by second where a surfer's wall has a second wave under it. */
async function make(): Promise<void> {
  const began = performance.now();
  await start();
  console.log(`spun up in ${f((performance.now() - began) / 1000, 0)} s: sea second ${f(seaTime(), 1)}, set at ${f(sim.plan.setPeakSeaTime, 1)}`);
  const keep = (option('keep') ?? '').split(',').filter(Boolean).map(Number);
  let second = Math.floor(seaTime()), walls = 0, two = 0, looks = 0, whole = 0;
  const at = new Set<number>();
  while (seaTime() < TO) {
    sim.step(STEP);
    if (sim.steep?.live) {
      const map = new SteepMap(sim.steep.lanes);
      looks += 1;
      for (let slot = 0; slot < STEEP_SLOTS; slot += 1) for (const ahead of [3, 5, 7, 9, 12]) {
        const spot = spotAt(map, slot, ahead, 0.4);
        if (!spot) continue;
        walls += 1;
        if (spot.second > 0) { two += 1; at.add(Math.round(spot.x)); if (spot.second > 0.25) whole += 1; }
      }
    }
    if (Math.floor(seaTime()) > second) {
      if (walls > 0) console.log(`${second}: ${f(walls / Math.max(1, looks), 1)} places a step on a wall, ${f((100 * two) / walls, 0)} % over a second wave (${f((100 * whole) / walls, 0)} % over one with a quarter of its shape or more)${at.size ? `, x ${Math.min(...at)} to ${Math.max(...at)}` : ''}`);
      second = Math.floor(seaTime()); walls = two = looks = whole = 0; at.clear();
    }
    if (keep.length > 0 && seaTime() >= keep[0]) { const name = `${option('sea')}-${keep.shift()}.sea`; writeFileSync(name, encodeSurfZoneState(sim.exportState())); console.log(`kept ${name} at ${f(seaTime(), 3)}`); }
  }
  console.log(`${f((performance.now() - began) / 1000, 0)} s in all`);
}

/** A water for one surfer: with nobody's push, and told nothing of the last step when the next one asks (`forget`). */
function newWater(): Any {
  const water = PhysicalSurfWater.forSimulation(sim, undefined, 1) as Any;
  water.addReaction = () => {};
  return water;
}
/** The game's cells for that surfer (`SurfZoneRunner`). */
const cellOf = (session: RideSession) => (session.phase === 'fallen' ? STEEP_CELL.fallen : STEEP_CELL.riding);
const forget = (water: Any) => { water.steepStep = -1; if (water.steepTop) water.steepTop.step = -1; for (const cell of water.steepCells) if (cell) cell.step = -1; };
const standing = { paddle: false, sprint: false, popUp: false, steer: 0 } as Any;
/** `--loose 1`: each surfer is put close to the crest and lets go at once. The board lies loose there and the body beside it, as after a fall. */
const loose = option('loose') !== undefined;
/** Puts a surfer there as the page's stand-in is put (`stand.mjs`). */
const place = (session: RideSession, water: Any, { x, z, way }: Spot, shift = 0) => session.place({ x, z: z + shift, heading: (way * 60 * Math.PI) / 180, speed: 6.9, phase: 'standing', followSurface: true, posture: 'plumb' }, water);
const letGo = (session: RideSession) => { if (loose) session.separate(); };
const ride = (session: RideSession, water: Any, cell: number) => {
  forget(water);
  water.steepCell = cell;
  water.steepGoesWith(session.board.velocity);
  water.withSurfaceNodeCache(() => session.step(STEP, water, standing));
};
/** Every start of a window: by turns over the waves, three heights and three distances. */
function* starts(): Generator<Spot | undefined, void, SteepMap> {
  let map = yield undefined;
  for (let n = 0; ; n += 1) {
    const high = (loose ? [0.03, 0.08, 0.14] : [0.4, 0.2, 0.55])[n % 3], ahead = [6, 9, 4][Math.floor(n / 3) % 3];
    let best: Spot | undefined;
    // Where two waves can be had, those: they are the ones asked about.
    for (let slot = 0; slot < STEEP_SLOTS; slot += 1) for (const more of [0, 1.5, -1.5, 3]) { const spot = spotAt(map, slot, ahead + more, high); if (spot && (!best || (spot.second > 0 ? 1 : 0) > (best.second > 0 ? 1 : 0))) best = spot; }
    map = yield best;
  }
}

const NUMBERS = ['surfaceY', 'stillDepth', 'waterDepth', 'bedY', 'slopeX', 'slopeZ', 'normalX', 'normalY', 'normalZ', 'flowX', 'flowY', 'flowZ', 'flowAccelX', 'flowAccelY', 'flowAccelZ', 'buoyancyNormal', 'breaking', 'voidFraction', 'turbulence',
  'lensShare', 'lensRise', 'lensFlowX', 'lensFlowZ', 'lensThickness', 'bedNormalX', 'bedNormalY', 'bedNormalZ'] as const;
const KINDS = ['two waves', 'the shoulder', 'the open wall'] as const;
type Kind = (typeof KINDS)[number];

/** How deep under the surface a place lies, m, square to it: under the wave that holds the body there. */
const under = (touch: SteepTouch): number => (touch.stacked ? touch.share * touch.deep + (1 - touch.share) * under(touch.rear!) : touch.deep);

interface Question { x: number; y: number; z: number; time: number; felt: boolean; reach: number }
interface Row { kind: Kind; fallen: boolean; at: number; age: number; asked: number; wall: number; cells: number; carried: number; top: number; two: number; round: number; more: number; ms: number; sea: number; exact: number; deep: number; turned: number; faster: number }

async function cost(): Promise<void> {
  await start();
  const again = Number(option('again') ?? 5), every = Number(option('every') ?? 15), long = Number(option('long') ?? 1);
  const water = newWater(), rider = newWater(), questions: Question[] = [], rows: Row[] = [];
  const put = starts(); put.next();
  const riders: { session: RideSession; at: number }[] = [];
  let surfers = 0, listening = false, steps = 0;
  const sample = rider.steepSample.bind(rider);
  rider.steepSample = (x: number, y: number, z: number, out: WaterSample) => { if (listening) questions.push({ x, y, z, time: rider.sampleTime, felt: rider.felt, reach: rider.reach }); return sample(x, y, z, out); };
  /** The step's questions once more, as in a new step. */
  const ask = (cell: number, one: (q: Question, into: WaterSample) => void, into: (n: number) => WaterSample): number => {
    forget(water);
    water.steepCell = cell;
    const began = performance.now();
    water.withSurfaceNodeCache(() => {
      for (let n = 0; n < questions.length; n += 1) { const q = questions[n]; water.sampleTime = q.time; water.felt = q.felt; water.reach = q.reach; one(q, into(n)); }
    });
    const took = performance.now() - began;
    water.felt = false; water.reach = Infinity; water.sampleTime = 0;
    return took;
  };
  const wall = (q: Question, into: WaterSample) => { water.steepSample(q.x, q.y, q.z, into); }, plain = (q: Question, into: WaterSample) => { water.seaSample(q.x, q.y, q.z, into); };
  const scratch = createWaterSample(), carried: WaterSample[] = [], exact: WaterSample[] = [];
  const list = (into: WaterSample[]) => (n: number) => (into[n] ??= createWaterSample());
  const hashes = { cells: createHash('sha256'), exact: createHash('sha256'), one: createHash('sha256') }, numbers = new Float64Array(NUMBERS.length + 2);
  const note = (hash: { update(b: Uint8Array): unknown }, s: WaterSample) => { NUMBERS.forEach((name, i) => { numbers[i] = (s as Any)[name] ?? Number.NaN; }); numbers[NUMBERS.length] = s.wet ? 1 : 0; numbers[NUMBERS.length + 1] = s.outsideDomain ? 1 : 0; hash.update(new Uint8Array(numbers.buffer)); };
  /** The patch's answers counted: which place was worked out, by whom. */
  let worked = 0, topped = 0;
  const counted = SteepPatch.prototype as Any, touch = counted.touch;
  counted.touch = function (this: Any, x: number, y: number, z: number, offset: number, out: unknown, ...rest: unknown[]) { if (this === water.steepPatch) worked += 1; return touch.call(this, x, y, z, offset, out, ...rest); };
  // (A build before the kept strip of the top has none.)
  const touchTop = counted.touchTop;
  if (touchTop) counted.touchTop = function (this: Any, ...asked: unknown[]) { const told = touchTop.apply(this, asked); if (told) topped += 1; return told; };
  const own = emptyTouch();
  const look = (fallen: boolean, age: number): Row => {
    const size = fallen ? STEEP_CELL.fallen : STEEP_CELL.riding;
    const row: Row = { kind: 'the open wall', fallen, at: seaTime(), age, asked: questions.length, wall: 0, cells: 0, carried: 0, top: 0, two: 0, round: 0, more: 0, ms: 0, sea: 0, exact: 0, deep: 0, turned: 0, faster: 0 };
    const stacks: boolean[] = [], depths: number[] = [];
    // Counted once, not timed: what each place met and how it was answered.
    let close = 0;
    ask(size, (q, into) => {
      const before = worked, strip = topped, cells = water.steepCells.filter((c: Any) => c && c.step === water.steepStep).length;
      water.steepSample(q.x, q.y, q.z, into);
      const calls = worked - before, fresh = water.steepCells.filter((c: Any) => c && c.step === water.steepStep).length > cells || (cells === 0 && calls > 0);
      const met = water.steepPatch ? touch.call(water.steepPatch, q.x, q.y, q.z, q.time, own) : false, stacked = met && own.stacked;
      stacks.push(stacked);
      depths.push(met ? under(own) : Number.NaN);
      if (!met) return;
      row.wall += 1;
      if (stacked) row.more += 1;
      else if (own.shoulder && own.deep > -2 * size) close += 1;
      if (fresh) row.cells += 1;
      if (calls > (fresh ? 1 : 0)) { if (stacked) row.two += 1; else row.round += 1; } else if (topped > strip) row.top += 1; else if (!fresh) row.carried += 1;
    }, () => scratch);
    row.kind = row.wall > 0 && row.more >= 0.5 * row.wall ? 'two waves' : row.wall > 0 && close >= 0.1 * row.wall ? 'the shoulder' : 'the open wall';
    ask(size, wall, list(carried));
    ask(0, wall, list(exact));
    for (let n = 0; n < questions.length; n += 1) {
      const a = carried[n], b = exact[n];
      note(hashes.cells, a); note(hashes.exact, b);
      if (!stacks[n]) note(hashes.one, a);
      // As the page before measured it: from 10 cm over the water to 60 cm under it, square to the surface.
      if (!b.wet || !a.wet || !(depths[n] >= -0.1) || !(depths[n] <= 0.6)) continue;
      row.deep = Math.max(row.deep, Math.abs(a.surfaceY - b.surfaceY) * b.normalY * 1000);
      row.turned = Math.max(row.turned, Math.acos(Math.min(1, a.normalX * b.normalX + a.normalY * b.normalY + a.normalZ * b.normalZ)) * DEG);
      row.faster = Math.max(row.faster, Math.hypot(a.flowX - b.flowX, a.flowY - b.flowY, a.flowZ - b.flowZ));
    }
    row.ms = row.sea = row.exact = Infinity;
    for (let n = 0; n < again; n += 1) {
      row.ms = Math.min(row.ms, ask(size, wall, () => scratch));
      row.sea = Math.min(row.sea, ask(0, plain, () => scratch));
      if (n < 2) row.exact = Math.min(row.exact, ask(0, wall, () => scratch));
    }
    return row;
  };
  while (seaTime() < TO) {
    sim.step(STEP);
    if (seaTime() < FROM) continue;
    if (steps++ % every === 0 && sim.steep?.live) {
      const spot = put.next(new SteepMap(sim.steep.lanes)).value as Spot | undefined;
      if (spot) { const session = new RideSession(config); forget(rider); rider.steepCell = 0; place(session, rider, spot); letGo(session); riders.push({ session, at: seaTime() }); surfers += 1; }
    }
    for (const one of riders) {
      if (seaTime() - one.at > long || one.session.board.outsideDomain) continue;
      const fallen = one.session.phase === 'fallen';
      questions.length = 0;
      listening = true;
      water.steepGoesWith(one.session.board.velocity);
      ride(one.session, rider, 0);
      listening = false;
      const row = look(fallen, seaTime() - one.at);
      // Off the wall altogether there is nothing to see.
      if (row.wall >= 0.1 * row.asked) rows.push(row);
    }
  }
  counted.touch = touch;
  if (touchTop) counted.touchTop = touchTop;
  // The first steps warm the compiler up: they are in the hashes and the errors, not in the times.
  const cold = Math.min(60, Math.floor(rows.length / 5)), warm = new Set(rows.slice(cold));
  const groups = [...KINDS, 'one wave' as const].flatMap((kind) => [false, true].map((fallen) => ({
    name: `${kind}, ${fallen ? 'fallen' : 'standing'}`, rows: rows.filter((r) => (kind === 'one wave' ? r.kind !== 'two waves' : r.kind === kind) && r.fallen === fallen),
  }))).filter((g) => g.rows.length > 0);
  console.log(`${size} ${seed}, sea seconds ${FROM} to ${TO}: ${surfers} surfers, ${rows.length} steps with a tenth of the places or more on the wall (the first ${cold} not timed), the fastest of ${again}`);
  const col = (v: number[]) => `${f(mean(v), 0)}`.padStart(9);
  console.log(`${'a step of the sea, in the mean'.padEnd(34)}${['steps', 'asked', 'wall', 'on two', 'cells', 'carried', 'the strip', 'own: two', 'own: round'].map((n) => n.padStart(11)).join('')}`);
  for (const { name, rows: mine } of groups) {
    console.log(`${name.padEnd(34)}${String(mine.length).padStart(11)}${[mine.map((r) => r.asked), mine.map((r) => r.wall), mine.map((r) => r.more), mine.map((r) => r.cells), mine.map((r) => r.carried), mine.map((r) => r.top), mine.map((r) => r.two), mine.map((r) => r.round)].map((v) => col(v).padStart(11)).join('')}`);
  }
  console.log(`${'ms a step: mean (middle, 9 of 10)'.padEnd(34)}${['with cells', 'the wall alone', 'every place', 'the sea alone'].map((n) => n.padStart(22)).join('')}`);
  const ms = (v: number[]) => `${f(mean(v))} (${f(quantile(v, 0.5))}, ${f(quantile(v, 0.9))})`.padStart(22);
  for (const { name, rows: all } of groups) {
    const mine = all.filter((r) => warm.has(r));
    if (mine.length) console.log(`${name.padEnd(34)}${ms(mine.map((r) => r.ms))}${ms(mine.map((r) => r.ms - r.sea))}${ms(mine.map((r) => r.exact))}${ms(mine.map((r) => r.sea))}`);
  }
  console.log(`${'cells off, the worst place a step'.padEnd(34)}${['depth, mm', 'tilt, degrees', 'water, m/s'].map((n) => n.padStart(30)).join('')}   half / 9 of 10 / 99 of 100 / most`);
  const four = (v: number[]) => [0.5, 0.9, 0.99, 1].map((q) => f(quantile(v, q))).join(' / ').padStart(30);
  for (const { name, rows: mine } of groups) {
    console.log(`${name.padEnd(34)}${four(mine.map((r) => r.deep))}${four(mine.map((r) => r.turned))}${four(mine.map((r) => r.faster))}`);
  }
  // `--list 20`: the dearest steps.
  const dear = [...rows].sort((a, b) => b.ms - b.sea - a.ms + a.sea).slice(0, Number(option('list') ?? 0));
  for (const r of dear) console.log(`  ${f(r.at)} s, ${f(r.age)} s after the start, ${r.fallen ? 'fallen' : 'standing'}, ${r.kind}: ${f(r.ms - r.sea)} ms for ${r.asked} asked, ${r.wall} on the wall, ${r.cells} cells, ${r.carried} carried, ${r.top} on the strip, ${r.round + r.two} for themselves; off ${f(r.deep)} mm, ${f(r.turned)} degrees`);
  const short = (h: ReturnType<typeof createHash>) => h.digest('hex').slice(0, 16);
  console.log(`hashes: with cells ${short(hashes.cells)}, of them where one wave is ${short(hashes.one)}, every place worked out ${short(hashes.exact)}`);
}

/** Pairs of rides in one sea, one with cells and one with every place worked out; apart after 0.3 s, and the furthest within `--long` s. */
async function rides(): Promise<void> {
  await start();
  const every = Number(option('every') ?? 4), long = Number(option('long') ?? 0.3), shift = Number(option('shift') ?? 0) / 1000;
  const put = starts(); put.next();
  interface Pair { spot: Spot; a: RideSession; b: RideSession; water: Any; at: number; age: number; two: number; round: number; steps: number; off?: number; turned?: number; by?: number[]; most: number; mostTurned: number; fell: string; told: boolean }
  const pairs: Pair[] = [], spare: Any[] = [], beside = newWater(), hash = createHash('sha256');
  let steps = 0;
  while (seaTime() < TO + long + 0.05) {
    sim.step(STEP);
    if (seaTime() < FROM) continue;
    if (seaTime() < TO && steps++ % every === 0 && sim.steep?.live) {
      const spot = put.next(new SteepMap(sim.steep.lanes)).value as Spot | undefined;
      if (spot) {
        const a = new RideSession(config), b = new RideSession(config), water = spare.pop() ?? newWater();
        for (const [session, by] of [[a, shift], [b, 0]] as const) { forget(beside); beside.steepCell = 0; place(session, beside, spot, by); letGo(session); }
        pairs.push({ spot, a, b, water, at: seaTime(), age: 0, two: 0, round: 0, steps: 0, most: 0, mostTurned: 0, fell: '', told: false });
      }
    }
    for (const pair of pairs) {
      if (pair.age < 0) continue;
      const { a, b, water } = pair;
      // With `--shift`: both exact, the one put that many mm further in.
      ride(a, water, shift ? 0 : cellOf(a));
      ride(b, beside, 0);
      pair.age += 1;
      // (At the exact ride's own end, whatever became of the other.)
      if (!pair.told && ((!loose && b.phase !== 'standing') || pair.age * STEP > long - 0.5 * STEP)) { pair.told = true; hash.update(JSON.stringify([b.board.position.toArray(), b.board.orientation.toArray(), b.board.velocity.toArray()])); }
      const p = a.board.position, q = b.board.position, away = Math.hypot(p.x - q.x, p.y - q.y, p.z - q.z) * 1000, turned = 2 * Math.acos(Math.min(1, Math.abs(a.board.orientation.dot(b.board.orientation)))) * DEG;
      pair.most = Math.max(pair.most, away); pair.mostTurned = Math.max(pair.mostTurned, turned);
      const cells = water.steepCells.filter((c: Any) => c && c.step === water.steepStep && c.found), two = cells.filter((c: Any) => c.touch.stacked).length;
      pair.steps += 1;
      if (!shift && cells.length > 0) { if (two >= 0.5 * cells.length) pair.two += 1; else if (water.steepTop?.step === water.steepStep || cells.filter((c: Any) => c.touch.shoulder && c.touch.deep > -2 * water.steepCell).length >= 0.1 * cells.length) pair.round += 1; }
      if (Math.abs(pair.age * STEP - 0.3) < 0.5 * STEP) { pair.off = away; pair.turned = turned; pair.by = [p.x - q.x, p.y - q.y, p.z - q.z].map((v) => v * 1000); }
      if (a.phase !== b.phase && !pair.fell) pair.fell = `${a.phase} beside ${b.phase} after ${f(pair.age * STEP)} s`;
      if (pair.age * STEP > long - 0.5 * STEP || (!loose && a.phase !== 'standing' && b.phase !== 'standing')) { pair.age = -1; spare.push(water); }
    }
  }
  console.log(`${size} ${seed}, starts from sea second ${FROM} to ${TO}, after 0.3 s${shift ? `, both with every place worked out, one put ${f(shift * 1000)} mm further in` : ''}: half / 9 of 10 / most`);
  const groups: [string, (p: Pair) => boolean][] = shift ? [['all', () => true]] : [['two waves', (p) => p.two >= 0.5 * p.steps], ['the shoulder', (p) => p.two < 0.5 * p.steps && p.round >= 0.3 * p.steps], ['the open wall', (p) => p.two < 0.5 * p.steps && p.round < 0.3 * p.steps]];
  for (const [name, belongs] of groups) {
    const mine = pairs.filter((p) => p.off !== undefined && belongs(p)), three = (v: number[]) => [0.5, 0.9, 1].map((q) => f(quantile(v, q))).join(' / ');
    const soon = pairs.filter((p) => p.off === undefined && belongs(p));
    if (soon.length) console.log(`${name.padEnd(16)}${String(soon.length).padStart(4)} starts  fell within 0.3 s, both`);
    if (!mine.length) continue;
    const by = [0, 1, 2].map((i) => { const v = mine.map((p) => p.by![i]), m = mean(v); return `${f(m)} (${f(Math.sqrt(mean(v.map((w) => (w - m) ** 2)) / v.length))})`; });
    console.log(`${name.padEnd(16)}${String(mine.length).padStart(4)} starts  board off ${three(mine.map((p) => p.off!)).padEnd(22)} mm  turned ${three(mine.map((p) => p.turned!)).padEnd(20)} degrees  mean along, up, in ${by.join(', ')} mm  furthest ever ${f(Math.max(...mine.map((p) => p.most)), 1)} mm, ${f(Math.max(...mine.map((p) => p.mostTurned)), 1)} degrees`);
    const fell = mine.filter((p) => p.fell);
    if (fell.length) console.log(`  one stands and the other doesn't: ${fell.map((p) => p.fell).join('; ')}`);
  }
  if (option('list')) for (const p of pairs) console.log(`  ${f(p.at)} s, slot ${p.spot.slot}, ${f(p.spot.ahead, 1)} m from the white, ${f(p.spot.high)} of the way down from the crest, share ${f(p.spot.share)}, other ${f(p.spot.second)}: ${p.two} of ${p.steps} steps on two waves, ${p.round} at the shoulder; ${p.off === undefined ? `fell after ${f(p.steps * STEP)} s, ${f(p.most)} mm and ${f(p.mostTurned)} degrees off` : `off ${f(p.off)} mm, ${f(p.turned!)} degrees`}`);
  console.log(`hash of the exact rides ${hash.digest('hex').slice(0, 16)}`);
}

(mode === 'make' ? make() : mode === 'rides' ? rides() : cost()).catch((error: unknown) => { console.error(error); process.exit(1); });
