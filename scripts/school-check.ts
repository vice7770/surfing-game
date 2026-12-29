/** CPU lesson attempts. Bundle and run from the project root (docs/school). */
import { idleRide, placed, player, search, seaAt, selected, settings, switches, type Sea, type Start } from './school-starts';
import { writeFileSync } from 'node:fs';
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { Vector3 } from 'three';
import type { Action } from '../src/game/Bindings';
import { Controls, stanceHandoverSwitch } from '../src/game/Controls';
import { schoolPocketReflex } from '../src/game/pocketReflex';
import { LessonFlow, type FlowFrame } from '../src/game/school/lessonFlow';
import { LESSONS, lessonById, type LessonId } from '../src/game/school/lessons';
import { seededRandom } from '../src/wave/random';
import { SURF_ZONE_STEP as dt, type SurfZoneStatus, type SurfZoneRunner } from '../src/wave/SurfZoneRunner';

type Ride = NonNullable<SurfZoneStatus['ride']>;
type Pupil = 'nothing' | 'plain' | number;
const seed = 20261228;
const detail = process.argv.includes('--detail');
const reflex = schoolPocketReflex(settings.gameplay.pocketReflex, false);
const round = (n: number) => Number(n.toFixed(3));
const ticks = (s: number) => Math.round(s / dt);

/** Prompt-sized key sequences. Decisions only see the last frame. A pair of
 * pupils tries opposite first leans. Draws are independent of job order. */
function pupil(id: LessonId, who: Pupil) {
  const target = new EventTarget();
  const { bindings } = settings.controls;
  const controls = new Controls(() => bindings, { pause() {}, camera() {}, retry() {} },
    { target, pads: () => [], ...stanceHandoverSwitch() });
  const random = typeof who === 'number' ? seededRandom(seed, who + 1) : undefined;
  const begin = ticks(random ? 0.2 + random() : who === 'plain' ? 0.4 : 0);
  const hold = (s: number) => ticks(random ? 0.2 + 1.3 * random() : s);
  const pause = () => ticks(random ? 0.08 + 0.42 * random() : 0.2);
  // On the pool's right arm, to climb toward +x the front view wants
  // screen right, while the behind view wants screen left.
  const left = typeof who === 'number' ? who % 2 === 0 : lessonById(id).view === 'behind';
  const turn = left ? 'steerLeft' : 'steerRight';
  const other = left ? 'steerRight' : 'steerLeft';
  let count = 0, next = begin, until = 0, popped = false, diving = false;
  let down: Action[] = [];
  const log: { step: number; codes: string[] }[] = [];
  function keys(step: number, ride: Ride): Action[] {
    if (step < begin) return [];
    const w = ride.wave;
    if (id === 'catch' || id === 'popUp') {
      if (!popped && ride.cue) {
        popped = true;
        until = step + hold(0.2);
        return ['popUp'];
      }
      if (popped) return step < until ? ['popUp'] : [];
      if (id === 'popUp') return [];
      if (!random) return ['paddle'];
    } else if (id === 'duckDive') {
      // The leading white water reaches the board before the crest does.
      // React with about two body lengths to go, or immediately if late.
      const white = ride.white;
      if (!diving && white && (white.time === 0 || (white.from === 1 && white.time <= 0.75))) {
        diving = true;
        until = step + hold(1.5);
      }
      if (diving) {
        if (random ? step >= until : w.aheadOfCrest < 0) return [];
        return step < begin + ticks(0.2) ? ['paddle', 'duckDive'] : ['duckDive'];
      }
      if (!random) return ['paddle'];
    } else if (who === 'nothing') return [];

    if (step < until) return down;
    if (step < next) return [];
    function press(seconds: number, ...actions: Action[]) {
      until = step + hold(seconds);
      next = until + pause();
      count++;
      return actions;
    }
    switch (id) {
      case 'catch': case 'duckDive': return press(1, 'paddle');
      case 'lean': return press(1, count % 2 ? other : turn);
      case 'trim': return press(1.25, count % 2 ? 'trimBack' : 'trimForward');
      case 'crouch': return press(0.4, 'crouch');
      case 'bottomTurn':
        if (count % 2 === 0) return press(0.5, 'crouch');
        return w.valid && w.faceFraction < 0.4 ? press(0.65, 'compress', turn) : [];
      case 'topTurn':
        if (w.valid && w.faceFraction >= 0.6) return press(0.8, other, 'trimBack');
        return press(0.45, turn);
      case 'hand': return press(1.4, 'hand');
      case 'pocket':
        if (w.curlDistance > 4) return press(0.45, 'trimBack', turn);
        if (w.faceFraction < 0.5) return press(0.45, turn);
        if (w.faceFraction > 0.75) return press(0.35, 'trimForward', other);
        return [];
    }
  }
  return { controls, log, update(step: number, ride: Ride) {
    const wanted = keys(step, ride);
    const code = (action: Action) => bindings.keyboard[action][0];
    const send = (type: string, action: Action) => target.dispatchEvent(Object.assign(new Event(type), { code: code(action), repeat: false }));
    if (wanted.some(a => !down.includes(a)) || down.some(a => !wanted.includes(a))) {
      for (const a of down) if (!wanted.includes(a)) send('keyup', a);
      for (const a of wanted) if (!down.includes(a)) send('keydown', a);
      down = wanted;
      log.push({ step, codes: down.map(code) });
    }
    return controls.rideRequest(dt, ride.phase === 'standing');
  } };
}

// schoolFrame reads the input before screenSteer. The two snapshot fields
// used here are copied directly from the session by SurfZoneRunner.fill.
function frame(runner: SurfZoneRunner, ride: Ride, controls: Controls, elapsed: number): FlowFrame {
  const { heading, board } = runner.session!;
  const { phase, speed, wave, live, separation, report } = ride;
  const { steer, trim = 0, crouch = 0, compress = 0, hand = false, paddle } = controls.lastRequest;
  return { dt: elapsed, phase, speed, heading, wave, live, separation, report, x: board.position.x, z: board.position.z,
    seaward: { x: -wave.directionX, z: -wave.directionZ }, input: { steer, trim, crouch, compress, hand, paddle } };
}

function sample(runner: SurfZoneRunner, ride: Ride, step: number) {
  const q = runner.session!.board.orientation;
  const nose = new Vector3(0, 0, 1).applyQuaternion(q);
  const left = new Vector3(1, 0, 0).applyQuaternion(q);
  const up = new Vector3(0, 1, 0).applyQuaternion(q);
  const deg = 180 / Math.PI;
  return { t: round(step * dt), face: round(ride.wave.faceFraction), curl: round(ride.wave.curlDistance),
    speed: round(ride.speed), roll: round(deg * Math.atan2(-left.y, up.y)), pitch: round(deg * Math.asin(nose.y)),
    reserve: round(ride.balance), limit: ride.balanceLimit };
}

type Task = { id: LessonId; who: Pupil };
type Alternative = { sea: Sea; placement: Start['placement'] };
function attempt({ id, who }: Task, alternative?: Alternative) {
  const lesson = lessonById(id);
  const runner = placed(lesson.start, lesson.start === 'pocket' ? alternative : undefined);
  const { controls, update, log } = pupil(id, who);
  const flow = new LessonFlow(lesson);
  flow.start();
  let last = runner.simulation.seaTime, standing = 0, best = 0, high = 0, low = 1, fast = 0;
  const trace: ReturnType<typeof sample>[] = [];
  const moves = new Set<string>();
  const frames: number[][] = [];
  for (let step = 0; ; step++) {
    const { seaTime, ride } = runner.status();
    if (!ride || step > ticks(30)) throw new Error('Missing rider or lesson timeout');
    flow.frame(frame(runner, ride, controls, seaTime - last));
    last = seaTime;
    best = Math.max(best, flow.goal.progress);
    if (ride.live) moves.add(ride.live.unjudged ?? ride.live.kind);
    if (detail) {
      const { wave } = ride;
      const key = controls.lastRequest;
      frames.push([step, ride.speed, wave.faceFraction, wave.aheadOfCrest, wave.curlDistance, wave.crestBreaking,
        key.steer, key.trim ?? 0, key.crouch ?? 0, key.compress ?? 0, Number(key.hand), flow.goal.progress,
        Number(wave.valid), Number(ride.phase === 'standing'), runner.session!.heading].map(round));
    }
    if (ride.phase === 'standing' && ride.wave.valid) {
      high = Math.max(high, ride.wave.faceFraction);
      low = Math.min(low, ride.wave.faceFraction);
      fast = Math.max(fast, ride.speed);
    }
    if (who === 'nothing' && lesson.start === 'pocket' && (step % ticks(0.25) === 0 || flow.state !== 'attempt')) {
      trace.push(sample(runner, ride, step));
    }
    if (flow.state !== 'attempt') return {
      id, who, end: flow.cause ?? flow.state, seconds: round(step * dt), stood: round(standing * dt),
      best: round(best), high: round(high), low: round(low), fast: round(fast), moves: [...moves],
      broke: ride.broke, keys: log, trace, frames,
    };
    if (ride.phase === 'standing') standing++;
    const request = update(step, ride);
    // Fixed unswung lesson views. Behind, screen right is the board's right.
    const sign = lesson.view === 'behind' ? -1 : 1;
    runner.advance(1, { ...request, ...player, retry: false, pocketReflex: reflex, steer: sign * request.steer });
    if (request.popUp) controls.consumeGetUp();
  }
}

type Result = ReturnType<typeof attempt>;
const short = (end: string) => end.split('.').at(-1)!;
function summary(id: LessonId, results: Result[]) {
  const mine = results.filter(r => r.id === id);
  const group = mine.filter(r => typeof r.who === 'number');
  const times = group.map(r => r.stood).sort((a, b) => a - b);
  const n = times.length;
  const ends: Record<string, number> = {};
  for (const r of group) ends[short(r.end)] = (ends[short(r.end)] ?? 0) + 1;
  const outcome = (r: Result) => short(r.end) + ' ' + r.stood.toFixed(2);
  return { lesson: id, pass: ends.passed ?? 0, tries: n, nothing: outcome(mine[0]), plain: outcome(mine[1]),
    median: round((times[Math.floor((n - 1) / 2)] + times[Math.floor(n / 2)]) / 2),
    nineInTen: times[Math.floor(n / 10)], p90: times[Math.ceil(n * 0.9) - 1], ends,
    best: Math.max(...group.map(r => r.best)) };
}

const option = (name: string) => process.argv.slice(2).find(a => a.startsWith('--' + name + '='))?.split('=').slice(1).join('=');
const jobs = Number(option('jobs') ?? 2);
const tries = Number(option('tries') ?? 6);
if (![1, 2].includes(jobs) || !Number.isSafeInteger(tries) || tries < 1) throw new Error('Use --jobs=1 or 2 and a positive --tries');

// Share a counter, never a simulation. In particular a long waiting attempt
// shouldn't leave every other lesson waiting for the same worker.
type Attempts = { tasks: Task[]; alternative?: Alternative };
type Grid = { starts: Start[]; sea: Sea };
type Work = Attempts | Grid;
type Row = Result | ReturnType<typeof idleRide>;
function consume(work: Work, cursor: Int32Array) {
  const rows: { index: number; row: Row }[] = [];
  const count = 'tasks' in work ? work.tasks.length : work.starts.length;
  for (let index = Atomics.add(cursor, 0, 1); index < count; index = Atomics.add(cursor, 0, 1)) {
    const row = 'tasks' in work ? attempt(work.tasks[index], work.alternative) : idleRide(work.starts[index], work.sea);
    rows.push({ index, row });
  }
  return rows;
}

async function run(work: Attempts): Promise<Result[]>;
async function run(work: Grid): Promise<ReturnType<typeof idleRide>[]>;
async function run(work: Work): Promise<Row[]> {
  const cursor = new Int32Array(new SharedArrayBuffer(4));
  const second = jobs === 1 ? [] : new Promise<ReturnType<typeof consume>>((resolve, reject) => {
    const worker = new Worker(new URL(import.meta.url), { workerData: { work, cursor }, argv: process.argv.slice(2) });
    worker.once('message', resolve).once('error', reject);
  });
  const rows = [...consume(work, cursor), ...await second];
  return rows.sort((a, b) => a.index - b.index).map(r => r.row);
}

async function check(file?: string) {
  const source = option('start');
  const start = source ? selected(source, Number(option('rank') ?? 1)) : undefined;
  const requested = option('lesson')?.split(',');
  const ids = LESSONS.filter(l => requested ? requested.includes(l.id) : !start || l.start === 'pocket').map(l => l.id);
  if (!ids.length || requested?.some(id => !ids.some(key => id === key))) throw new Error('Unknown lesson');
  const pupils: Pupil[] = ['nothing', 'plain', ...Array.from({ length: tries }, (_, i) => i)];
  const tasks = pupils.flatMap(who => ids.map(id => ({ id, who })));
  const alternative = start && { placement: start.placement, sea: seaAt(start) };
  const results = await run({ tasks, alternative });
  const table = ids.map(id => summary(id, results));
  console.log('| Lesson | Pass | Nothing | Plain | Median s | 9/10 s | Ends | Best |');
  console.log('|---|---|---|---|---|---|---|---|');
  for (const r of table) {
    const ends = Object.entries(r.ends).map(([k, v]) => k + ' ' + v).join(', ');
    console.log(`| ${r.lesson} | ${r.pass}/${tries} | ${r.nothing} | ${r.plain} | ${r.median.toFixed(2)} | ${r.nineInTen.toFixed(2)} | ${ends} | ${+(100 * r.best).toFixed(1)}% |`);
  }
  const idle = results.find(r => r.trace.length);
  if (idle) {
    console.table(idle.trace.map(({ limit, ...s }) => ({ ...s, limit: limit?.limit })));
    if (idle.broke) {
      const { limit, across } = idle.broke;
      const direction = limit === 'margin' ? (across ? ' across the board' : ' along the board') : '';
      console.log(`Idle pocket ended at ${idle.seconds} s. The game recorded ${short(idle.end)} (${limit}${direction}).`);
    }
  }
  const columns = detail ?
    'step speed face ahead curl breaking steer trim crouch compress hand progress valid standing heading'.split(' ') : undefined;
  if (file) writeFileSync(file, JSON.stringify({ seed, switches, player, start, tries, table, columns, results }, null, 2) + '\n');
}

if (!isMainThread) parentPort!.postMessage(consume(workerData.work, workerData.cursor));
else if (process.argv.includes('--search')) await search((starts, sea) => run({ starts, sea }), option('json'));
else await check(option('json'));
