/**
 * A picture's two steps of the sea, two ways side by side (docs/research/drawn-once-2026-12-26): `today` (a snapshot for each step), `picture`
 * (`?snapshotPace=picture`: one for both) and `once` (`?snapshotPace=once`: what is only drawn once as well). Each way has its own sea from
 * the same file (`m1-cpu-bench.ts`, `--state`) and the same surfer, put on the wave, and they take turns picture by picture. The next water goes
 * ahead as in the worker with the card; here the processor works it out, and it is not counted.
 *
 * It compares, after every picture, all that is felt, in full precision (the water, the air, the front, the roller, the steep face, the board, the
 * surfer), and how far the drawn white is apart. Then the time of a picture's work, part by part. The first `--settle` pictures are compared but
 * not timed: node compiles the surfer's sums only after some thousand steps, and until then they look several times too dear.
 *
 * `--drive wall` puts him on the Canyon's steep face, half way up and just ahead of the white, along the wave; how often he stood on it is told.
 *
 *   rolldown scripts/drawn-once-pair.ts -o /tmp/pair.mjs --format esm --platform node
 *   node /tmp/pair.mjs --state /tmp/s178.sea --size medium --seed 7232 --address address.txt --drive place --arms today,once --settle 1000 --pictures 300
 */
import { readFileSync } from 'node:fs';
import { performance } from 'node:perf_hooks';
import { configAt, driver } from './m1-cpu-drive';
import type { SwellSize } from '../src/game/SurfConditions';
import { FOAM_SECTION_FIELD, FOAM_SECTION_STRIDE } from '../src/wave/foamEngine/foamSections';
import { sampleSurfaceHeight } from '../src/scene/WaterSurface';
import { SteepWall } from '../src/scene/foamLive/foamSteep';
import { STEEP_SLOTS, STEEP_SLOT_FLOATS, SteepMap, emptyLane } from '../src/wave/steepMap';
import { SurfZoneRunner } from '../src/wave/SurfZoneRunner';
import { decodeSurfZoneState } from '../src/wave/surfZoneState';

const option = (name: string) => { const at = process.argv.indexOf(`--${name}`); return at < 0 ? undefined : process.argv[at + 1]; };
type Any = any;
const size = (option('size') ?? 'medium') as SwellSize;
const config = configAt(option('address'), 'canyon', size, 2, Number(option('seed') ?? 7232));
const settle = Number(option('settle') ?? 1000), pictures = Number(option('pictures') ?? 300);

/** The parts of a picture's work, each timed without the parts inside it. */
class Parts {
  now = new Map<string, number>();
  /** Between the second water's sending and its taking: the card works then, and what is done costs the pair nothing. */
  beside = false;
  readonly all: Map<string, number>[] = [];
  private readonly running: { inner: number }[] = [];
  timed(object: Any, method: string, name: string): void {
    if (!object || typeof object[method] !== 'function') return;
    const work = object[method].bind(object);
    object[method] = (...args: unknown[]) => {
      const mine = { inner: 0 };
      this.running.push(mine);
      const start = performance.now();
      try { return work(...args); } finally {
        const all = performance.now() - start;
        this.running.pop();
        if (this.running.length > 0) this.running[this.running.length - 1].inner += all;
        for (const each of this.beside && name !== 'water' ? [name, BESIDE] : [name]) this.now.set(each, (this.now.get(each) ?? 0) + all - mine.inner);
      }
    };
  }
  close(keep: boolean): void { if (keep) this.all.push(this.now); this.now = new Map(); }
}

const BESIDE = 'beside the second water';
const BREAKING = 'step  breaking, front, starts of breaks', ROLLER = 'step  roller, pocket, steep face, lip', AIR = 'step  air and its sources';
const SHEETS = 'step  board sheets, splash';
const LIP = 'drawn lip columns, shoulder, wander', CLOUDS = 'drawn bubbles, spray, groove';
async function arm(name: string) {
  const runner = SurfZoneRunner.forWorker(config, { rider: true }, 'warm') as Any;
  runner.simulation.importState(decodeSurfZoneState(new Uint8Array(readFileSync(option('state')!))));
  await runner.spinUp();
  const { simulation } = runner;
  const { solver } = simulation;
  const parts = new Parts();
  simulation.device = {
    step: async (dt: number) => { solver.step(dt); },
    prepareStep: async (dt: number) => ({ commit: () => { solver.step(dt); return true; }, discard: () => undefined }),
    dispose: () => undefined,
  };
  simulation.enableSoloWaterPrefetch();
  if (!simulation.leavesPicture) throw new Error('this sea leaves nothing for after the water is sent');
  runner.drawnOnce = name === 'once';
  for (const [object, method, label] of [
    [solver, 'step', 'water'], [simulation.breaking, 'update', BREAKING], [simulation, 'markBreakingOnsets', BREAKING], [simulation.spilling, 'update', BREAKING],
    [simulation.roller, 'update', ROLLER], [simulation.pocket, 'update', ROLLER], [simulation.steep, 'update', ROLLER], [simulation.lip, 'step', ROLLER],
    [simulation.foam, 'measureBores', AIR], [simulation, 'aerateBores', AIR], [simulation.aeration, 'update', AIR],
    [runner, 'stepBodies', 'step  board and surfer'], [runner, 'measureRide', 'step  ride measures, sounds'], [runner, 'collectSounds', 'step  ride measures, sounds'], [runner, 'collectSheets', SHEETS], [runner, 'throwSplash', SHEETS],
    [simulation.curl, 'update', LIP], [simulation, 'updateFoam', LIP], [simulation.foam, 'update', 'drawn foam'], [simulation, 'followSections', 'drawn foam sections'],
    [runner.bubbles, 'update', CLOUDS], [runner.spray, 'update', CLOUDS], [runner, 'cutGroove', CLOUDS],
    [simulation, 'writeUniformSnapshot', 'snap  fields'], [runner, 'fill', 'snap  the rest'], [runner, 'status', 'snap  status'],
  ] as [Any, string, string][]) parts.timed(object, method, label);
  const [send, take] = [simulation.prefetchWater.bind(simulation), simulation.stepAsync.bind(simulation)];
  let steps = 0;
  simulation.prefetchWater = (dt: number) => { send(dt); parts.beside = steps % 2 === 1; };
  simulation.stepAsync = async (dt: number, leave: boolean) => { parts.beside = false; steps += 1; await take(dt, leave); };
  return { name, runner, buffers: runner.createBuffers() as Any, status: undefined as Any, parts, knock: 0 };
}
type Arm = Awaited<ReturnType<typeof arm>>;

/** Every number an object holds, in full precision, by its path. Left out: the sea and the water, by whatever name (compared by themselves), and the hull's spray. */
const LEAVE = new Set(['simulation', 'water', 'solver', 'grid', 'fields', 'sprayState', 'options', 'config']);
/**
 * The scratch vectors of the surfer's drawing (`AttachedRider.renderPoint` and what it calls), written before each reading. A way with more
 * snapshots has drawn a falling surfer once more, so they may differ until he is drawn again: counted by themselves. Were one of them read by
 * the ride, a number outside this list would differ in the pictures after it.
 */
const DRAWING = /\.(armUp|armAcross|armPlace|handReach|scratch2|localScratch|target|swingPivot|swingTurn|swingAxis|footWorld|handRail)\b/;
const skipped = new Set<string>();
function numbersOf(root: Any, runner: Any): Map<string, number> {
  const { simulation, water } = runner;
  const found = new Map<string, number>(), seen = new Set<Any>([simulation, water, simulation.solver, simulation.aeration, simulation.foam]);
  const skip = (path: string, why: string) => { if (!skipped.has(path)) { skipped.add(path); console.log(`not compared, ${why}: ${path}`); } };
  (function walk(value: Any, path: string, depth: number): void {
    if (typeof value === 'number') { found.set(path, value); return; }
    if (typeof value === 'boolean') { found.set(path, value ? 1 : 0); return; }
    if (!value || typeof value !== 'object' || seen.has(value)) return;
    if (depth > 12) { skip(path, 'too deep'); return; }
    if ((value as Any).length > 20000) { skip(path, `${(value as Any).length} long`); return; }
    seen.add(value);
    if (ArrayBuffer.isView(value) || Array.isArray(value)) { for (let i = 0; i < (value as Any).length; i += 1) walk((value as Any)[i], `${path}[${i}]`, depth + 1); return; }
    if (value instanceof Map) { for (const [k, v] of value) walk(v, `${path}<${String(k)}>`, depth + 1); return; }
    for (const key of Object.keys(value)) if (!LEAVE.has(key)) walk(value[key], `${path}.${key}`, depth + 1);
  })(root, '', 0);
  return found;
}
function differ(a: ArrayLike<number>, b: ArrayLike<number>): number {
  if (!a && !b) throw new Error('nothing to compare');
  let count = Math.abs(a.length - b.length);
  for (let i = 0; i < a.length; i += 1) if (!Object.is(a[i], b[i])) count += 1;
  return count;
}

/** The wall as a snapshot shows it: read from its lists alone, so that nobody's sea notices. */
const wall = new SteepWall();
const drawn = ({ runner, buffers }: Arm) => { wall.read(buffers.steep); return (x: number, z: number) => wall.height(x, z, (u, v) => sampleSurfaceHeight(buffers.surface, runner.grid, u, v)); };
/** How steep the wall is under the board, degrees; 0 where he isn't on it. */
function onWall(one: Arm): number {
  const high = drawn(one), [x, , z] = one.buffers.board, own = wall.own(x, z);
  if (!(own === own) || !(wall.ahead > 0 && wall.ahead < wall.lane.L)) return 0;
  return (Math.atan((high(x, z - 0.1) - high(x, z + 0.1)) / 0.2) * 180) / Math.PI;
}
/** `--drive wall`: on the open face where it is steepest within 12 m of the white's end, again a second after a fall and every 4 s. */
function wallDriver(one: Arm): (frame: number, status: Any) => Any {
  let placed = -Infinity;
  const lane = emptyLane();
  return (frame, status) => {
    const ride = { paddle: false, popUp: false, steer: 0, retry: false, compress: 1 }, waited = frame - placed;
    if (!status || waited < 60 || (status.ride?.phase === 'standing' && waited < 240)) return ride;
    const map = new SteepMap(one.buffers.steep), high = drawn(one);
    let best = { g: 0.3, x: 0, c: 0, way: 1, zc: 0, L: 0, top: 0, low: 0 };
    for (let slot = 0; slot < STEEP_SLOTS; slot += 1) {
      if (!(map.count(slot) > 0)) continue;
      const front = map.data[slot * STEEP_SLOT_FLOATS + 4], way = map.data[slot * STEEP_SLOT_FLOATS + 5];
      for (let d = 0; d <= 12; d += 1) if (map.laneAt(slot, front + way * d, lane) && lane.g > best.g) best = { ...lane, x: front + way * d, way };
    }
    if (!(best.L > 0)) return ride;
    for (let z = best.zc + best.L + 4; z > best.zc - 4; z -= 0.05) {
      if (high(best.x, z) < best.low + 0.5 * (best.top - best.low)) continue;
      placed = frame;
      return { ...ride, place: { x: best.x, z, heading: 0.9 * best.way, speed: best.c / Math.cos(0.9), phase: 'standing', followSurface: true } };
    }
    return ride;
  };
}

async function main(): Promise<void> {
  const names = (option('arms') ?? 'today,once').split(',');
  const a = await arm(names[0]), b = await arm(names[1]);
  const total = settle + pictures;
  const drive = option('drive') === 'wall' ? wallDriver(a) : driver(option('drive') ?? 'place', 2 * total);
  const steep = { pictures: 0, over45: 0, most: 0, cells: 0, places: 0, starts: 0 };
  const wrong = new Map<string, number>();
  const note = (name: string, count: number) => { wrong.set(name, (wrong.get(name) ?? 0) + count); };
  const others = new Map<string, number>();
  /** Pictures in which the board knocked the fallen surfer. */
  let knocks = 0;
  /** The snapshot's arrays: how many numbers of each differ, of how many, by how much in the mean and at most, and in how many pictures. */
  const shown = new Map<string, { differ: number; of: number; sum: number; most: number; pictures: number }>();
  let told = 0;
  let stood = 0, numbers = 0, scratch = 0, scratched = 0;
  const white = { a: 0, b: 0, either: 0, both: 0, apart: 0, amountA: 0, amountB: 0, far: 0, changes: 0, cells: 0 };
  const sections = { a: 0, b: 0, rolledA: 0, rolledB: 0, met: 0, away: 0, behind: 0 };
  let before: Float64Array | undefined;
  const take = async (one: Arm, input: Any) => {
    const later = { ...input, popUp: false, retry: false, place: undefined };
    const show = () => {
      // Emptied first: behind the end of a list stand leftovers of earlier pictures.
      for (const each of Object.values(one.buffers) as Any[]) if (ArrayBuffer.isView(each)) (each as Any).fill(0);
      one.runner.fill(one.buffers); one.status = one.runner.status();
      one.knock = Math.max(one.knock, one.status.ride?.knock ?? 0);
    };
    one.knock = 0;
    if (one.name === 'today') for (const each of [input, later]) { await one.runner.advanceAsync(1, each); show(); }
    else { await one.runner.advanceAsync(2, input); show(); }
  };
  for (let n = 0; n < total; n += 1) {
    // Lets node clear up: a chain of finished promises alone never gives it the turn.
    await new Promise((done) => setImmediate(done));
    if (option('memory') && n % 25 === 0) console.log(n, `${(process.memoryUsage().heapUsed / 1e6).toFixed(0)} MB`, numbers);
    const input = drive(2 * n, a.status, { grid: a.runner.grid, bed: a.runner.bed, surface: a.buffers.surface });
    for (const one of n % 2 === 0 ? [a, b] : [b, a]) { await take(one, input); one.parts.close(n >= settle); }
    if (input.place) steep.starts += 1;
    if (a.status.ride?.phase === 'standing') {
      stood += 1;
      const tilt = onWall(a), { water } = a.runner;
      if (tilt > 0) steep.pictures += 1;
      if (tilt > 45) steep.over45 += 1;
      steep.most = Math.max(steep.most, tilt);
      // The places the board and the surfer asked the wall for in the last step (`PhysicalSurfWater.steepCells`).
      const found = (water.steepCells as Any[]).filter((cell) => cell.step === water.steepStep && cell.found).length;
      if (found > 0) steep.places += 1;
      steep.cells += found;
    }
    const [p, q] = [a.runner.simulation, b.runner.simulation];
    for (const name of ['h', 'qx', 'qz', 'breakingStrength', 'breakingAge', 'surfaceRiseRate', 'viscosity', 'plungeHold']) note(`water ${name}`, differ(p.solver[name], q.solver[name]));
    for (const name of ['air', 'depth', 'turbulence']) note(`air ${name}`, differ(p.aeration[name], q.aeration[name]));
    for (const [name, x, y] of [['front', p.spilling.exportState(), q.spilling.exportState()], ['roller', p.roller.exportState(), q.roller.exportState()], ['steep face', p.steep?.map, q.steep?.map],
      ['board', a.runner.board, b.runner.board], ['surfer', a.runner.session, b.runner.session], ['wave under him', a.runner.waveFrame, b.runner.waveFrame], ['ride status', a.status.ride, b.status.ride]] as [string, Any, Any][]) {
      const [mine, his] = [numbersOf(x, a.runner), numbersOf(y, b.runner)];
      numbers += mine.size;
      let count = Math.abs(mine.size - his.size), drawing = 0;
      for (const [path, value] of mine) {
        if (Object.is(value, his.get(path))) continue;
        if (DRAWING.test(path)) { drawing += 1; continue; }
        // Told since the last snapshot, and a pair has two of them or one: compared below over the whole pair.
        if (name === 'ride status' && path === '.knock') { others.set('.ride.knock', (others.get('.ride.knock') ?? 0) + 1); continue; }
        count += 1;
        if ((wrong.get(name) ?? 0) + count < 4) console.log(`${name}${path} at picture ${n}: ${value} / ${his.get(path)}`);
      }
      if (drawing > 0) { scratch += drawing; scratched += 1; }
      note(name, count);
    }
    note('hardest knock of the pair', Object.is(a.knock, b.knock) ? 0 : 1);
    if (a.knock > 0) knocks += 1;
    const every = (list: Float32Array, from: number) => list.filter((_, i) => i % 2 === from);
    const pairs = (Object.entries(a.buffers) as [string, Any][]).flatMap(([key, one]) => {
      const other = b.buffers[key];
      if (key === 'surface') return [['surface: height', every(one, 0), every(other, 0)], ['surface: white', every(one, 1), every(other, 1)]];
      return typeof one === 'number' ? [[key, [one], [other]]] : ArrayBuffer.isView(one) ? [[key, one, other]] : [];
    }) as [string, Any, Any][];
    for (const [key, u, v] of pairs) {
      const tally = shown.get(key) ?? { differ: 0, of: 0, sum: 0, most: 0, pictures: 0 };
      let here = 0;
      for (let i = 0; i < u.length; i += 1) {
        if (Object.is(u[i], v[i])) continue;
        here += 1;
        const off = Math.abs(u[i] - v[i]);
        if (off === off) { tally.sum += off; tally.most = Math.max(tally.most, off); }
      }
      tally.differ += here; tally.of += u.length; if (here > 0) tally.pictures += 1;
      shown.set(key, tally);
    }
    // The rest of the status holds times and counts of what is drawn as well: which of its numbers differ is told by name.
    const [mine, his] = [a, b].map((one) => numbersOf({ ...one.status, ride: undefined }, one.runner));
    told = Math.max(told, mine.size);
    for (const [path, value] of mine) if (!Object.is(value, his.get(path))) { const name = path.replace(/\[\d+\]/g, '[]'); others.set(name, (others.get(name) ?? 0) + 1); }
    // The drawn white; beside it, how much the first way's own white changes from one picture to the next.
    const [da, ra, db, rb] = [p.foam.dense, p.foam.residual, q.foam.dense, q.foam.residual];
    const last = before;
    before = new Float64Array(da.length);
    white.cells += da.length;
    for (let i = 0; i < da.length; i += 1) {
      const u = Math.min(1, da[i] + ra[i]), v = Math.min(1, db[i] + rb[i]);
      before[i] = u;
      const [wu, wv] = [u > 0.1, v > 0.1];
      if (wu) white.a += 1;
      if (wv) white.b += 1;
      if (wu && wv) white.both += 1;
      if (!wu && !wv) continue;
      white.either += 1;
      white.apart += Math.abs(u - v);
      white.amountA += u;
      white.amountB += v;
      if (Math.abs(u - v) > 0.1) white.far += 1;
      if (last) white.changes += Math.abs(u - last[i]);
    }
    const F = FOAM_SECTION_FIELD, [x, y] = [a.buffers, b.buffers];
    sections.a += x.foamSectionCount ?? 0;
    sections.b += y.foamSectionCount ?? 0;
    for (let k = 0; k < (x.foamSectionCount ?? 0); k += 1) {
      const o = k * FOAM_SECTION_STRIDE;
      sections.rolledA += x.foamSections[o + F.rolled];
      let nearest = 3, behind = 0;
      for (let j = 0; j < y.foamSectionCount; j += 1) {
        const e = j * FOAM_SECTION_STRIDE;
        if (y.foamSections[e + F.x] === x.foamSections[o + F.x]) { const off = x.foamSections[o + F.z] - y.foamSections[e + F.z]; if (Math.abs(off) < nearest) { nearest = Math.abs(off); behind = off; } }
      }
      if (nearest < 3) { sections.met += 1; sections.away += nearest; sections.behind += behind; }
    }
    for (let k = 0; k < (y.foamSectionCount ?? 0); k += 1) sections.rolledB += y.foamSections[k * FOAM_SECTION_STRIDE + F.rolled];
  }
  const at = (list: number[], share: number) => { const sorted = [...list].sort((x, y) => x - y); return sorted[Math.min(sorted.length - 1, Math.floor(share * sorted.length))]; };
  if (scratch > 0) console.log(`(scratch vectors of the drawing apart: ${scratch} numbers in ${scratched} comparisons)`);
  const of = (x: number, y: number) => `${((100 * x) / y).toFixed(2)} %`;
  console.log(`${a.name} against ${b.name}, ${size}, ${option('state')!.split('/').pop()}: ${total} pictures of two steps, the surfer standing on ${stood}, sea to ${a.runner.simulation.solver.time.toFixed(1)} s`);
  console.log(`the board knocked the fallen surfer in ${knocks} pictures`);
  console.log(`${steep.starts} starts; on the steep wall in ${steep.pictures} pictures, over 45 degrees under the board in ${steep.over45}, at most ${steep.most.toFixed(0)}; the board or the surfer asked the wall in ${steep.places}, at ${(steep.cells / Math.max(1, steep.places)).toFixed(0)} places each`);
  const bad = [...wrong].filter(([, count]) => count > 0);
  console.log(`felt (${[...wrong.keys()].join(', ')}; without the fields ${(numbers / total).toFixed(0)} numbers a picture): ${bad.length === 0 ? '0 numbers differ' : bad.map(([name, count]) => `${name} ${count}`).join(', ')}`);
  console.log(`the rest of the status, ${told} numbers: in how many pictures each that differs does: ${[...others].map(([name, count]) => `${name} ${count}`).join(', ') || 'none'}`);
  const same = [...shown].filter(([, each]) => each.differ === 0).map(([name]) => name);
  console.log(`the snapshot, 0 numbers differ in: ${same.join(', ')}`);
  for (const [name, each] of shown) if (each.differ > 0) console.log(`  ${name.padEnd(18)} ${of(each.differ, each.of).padStart(8)} of its numbers differ, in ${each.pictures} pictures; there by ${(each.sum / each.differ).toPrecision(2)}, at most ${each.most.toPrecision(2)}`);
  console.log(`white cells (> 0.1): ${of(white.a, white.cells)} and ${of(white.b, white.cells)} of the sea; ${of(white.both, white.either)} of those white in either are white in both`);
  console.log(`there the white is ${(white.amountA / white.either).toFixed(4)} and ${(white.amountB / white.either).toFixed(4)}, apart by ${(white.apart / white.either).toFixed(4)} (more than 0.1 in ${of(white.far, white.either)}); from picture to picture it changes by ${(white.changes / white.either).toFixed(4)}`);
  console.log(`foam sections a picture: ${(sections.a / total).toFixed(1)} and ${(sections.b / total).toFixed(1)}; ${of(sections.met, sections.a)} have one within 3 m in the other, ${(sections.away / sections.met).toFixed(3)} m away (${(sections.behind / sections.met).toFixed(3)} m further out); energy rolled in ${(sections.rolledA / sections.a).toFixed(0)} and ${(sections.rolledB / sections.b).toFixed(0)} J/m each`);
  if (pictures === 0) return;
  console.log(`\nms a picture, middle (slowest tenth) of ${pictures}, in turns, without the water:`);
  console.log(''.padEnd(42) + `${a.name.padEnd(17)}${b.name.padEnd(17)}difference, picture by picture`);
  const row = (name: string, pick: (each: Map<string, number>) => number) => {
    const [x, y] = [a, b].map(({ parts }) => parts.all.map(pick));
    console.log(name.padEnd(42) + [x, y].map((list) => `${at(list, 0.5).toFixed(2)} (${at(list, 0.9).toFixed(2)})`.padEnd(17)).join('') + at(y.map((value, k) => value - x[k]), 0.5).toFixed(2));
  };
  const known = [...new Set([a, b].flatMap(({ parts }) => parts.all.flatMap((each) => [...each.keys()])))].filter((name) => name !== 'water' && name !== BESIDE);
  for (const kind of ['step ', 'drawn', 'snap ']) {
    const mine = known.filter((name) => name.startsWith(kind));
    for (const name of mine) row(name, (each) => each.get(name) ?? 0);
    row(`  all of these`, (each) => mine.reduce((sum, name) => sum + (each.get(name) ?? 0), 0));
  }
  const whole = (each: Map<string, number>) => known.reduce((sum, name) => sum + (each.get(name) ?? 0), 0);
  row('ALL', whole);
  row(`  ${BESIDE}`, (each) => each.get(BESIDE) ?? 0);
  row('  before it is sent and after it is taken', (each) => whole(each) - (each.get(BESIDE) ?? 0));
}
main().catch((error) => { console.error(error); process.exit(1); });
