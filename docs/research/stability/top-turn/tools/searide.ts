/**
 * The same hands from arrivals on the Canyon's own water, for a search: the surfers paddle in and ride their entries once, are kept at the entry's last step, and every round of hands goes on from copies of them.
 * Env: JOBS (json: [{ sea: the recorder's folder, wave, entries: [names] }]), ENTRIES (the folder with `<name>.json`, each a list whose first plan is the entry), ARMS (json: name to switches; the first counts), ADDRESS, KEYS as `ride.ts`; ROWS (`all`, `none`).
 * Reads one line a round from stdin: `{ spec, out }`; spec (json): `{ plans: [{ ...plan, entry }] }`, an entry's name and the steps after it, their clock the s since the stand; writes `stripride.ts`'s files (`wave`: the entry's number in the list) and says `ok`.
 */
import { closeSync, openSync, readFileSync, writeFileSync, writeSync } from 'node:fs';
import { createInterface } from 'node:readline';
import { forkOf } from '../../../../../scripts/rider-copy';
import { withExtra } from '../../../../../scripts/stability-address';
import { noseNext, noseRound, wrap, type Row } from '../../../../../scripts/timing-moments';
import { createWaterSample } from '../../../../../src/physics/SurfWater';
import { Player, type Eyes, type Plan } from './hand';
import { STEP, Player as Tape, optionsOf, seaOf, type Any } from './sea';
import { COLUMNS as BASE, rowOf } from './rows';
import { settle, world } from './settings';
import { Swimmer } from './swim';
import { r3, reader } from './topread';

const E = process.env, WAY = -1, COLUMNS = [...BASE, 'foam'], W = COLUMNS.length, read = reader(COLUMNS, WAY), AHEAD = COLUMNS.indexOf('ahead'), eye = createWaterSample();
const arms = JSON.parse(E.ARMS!) as Record<string, string>, extra = Object.values(arms)[0], address = readFileSync(E.ADDRESS!, 'utf8').trim(), jobs = JSON.parse(E.JOBS!) as { sea: string; wave: number; entries: string[] }[];
interface Kept { name: string; number: number; frame: number; t: number; stand: number; session: Any; gauge: Any; held: Any; from: Any; seen: number | null; round: number; rows: number[][]; deep: number[]; shared: object[] }
interface Ride { plan: Plan; entry: Kept; session: Any; gauge: Any; hand: Player; seen: number | null; round: number; rows: number[][]; deep: number[]; stand: number; fell?: number; cause?: string; test?: string; held?: Any; before?: Any; done: boolean; frame: number }

const seas = jobs.map((job) => {
  const info = JSON.parse(readFileSync(`${job.sea}/sea.json`, 'utf8')) as Any, sea = seaOf(address, info.swell, info.seed), options = optionsOf(withExtra(address, extra), info.swell, info.seed, E.KEYS), tape = new Tape(sea.sim, job.sea, job.wave);
  return { ...job, info, sea, options, tape, dx: Math.sin(sea.direction), dz: Math.cos(sea.direction) };
});
type Sea = (typeof seas)[number];
/** One step of `r` at frame time `t` (s after the wave was placed), the tape at that frame. */
function go(s: Sea, r: Ride, t: number): void {
  const { session } = r, { board } = session, { water } = s.sea, since = t - r.stand, f = r.gauge.update(water, board.centerOfMass, board.velocity, STEP, 55);
  let held = { stick: 0, l2: 0, r2: 0, snap: 0, trim: 0, back: 0 } as Any;
  if (session.phase === 'standing') {
    const q = board.orientation, lie = [q.x, q.y, q.z, q.w] as const, above = noseRound([{ lie }] as unknown as Row[], WAY)[0], k = session.rider.contact.force; r.seen = noseNext(r.seen, lie, WAY); r.round = Number.isFinite(r.round) ? r.round + wrap(above - r.round) : above;
    const eyes: Eyes = { seen: r.seen ?? 0, round: r.round, face: f.valid ? f.faceFraction : null, ahead: f.valid ? Math.abs(f.aheadOfCrest) : null, load: Math.hypot(k.x, k.y, k.z) / (session.rider.mass * 9.81) }; held = r.hand.hold(Math.max(0, since), eyes);
    // The wave as it stands now, carried on by its crest's own pace.
    const pace = f.valid ? f.crestSpeed : 0; world.look = (x, z, later) => { const a = x - s.dx * pace * later, b = z - s.dz * pace * later, u = water.sampleAt(a, water.surfaceAt(a, b), b, eye) as Any; return { x: u.normalX, y: u.normalY, z: u.normalZ }; };
    r.before?.(session, since, held);
  }
  session.step(STEP, water, { paddle: false, sprint: false, popUp: false, steer: WAY * held.stick, ...(held.l2 > 0 ? { crouch: held.l2 } : {}), ...(held.r2 > 0 ? { compress: held.r2 } : {}), ...(held.trim ? { trim: held.trim } : {}), ...(held.snap > 0 ? { snap: held.snap } : {}), ...(held.back > 0 ? { backFoot: true } : {}) } as Any);
  const c = board.centerOfMass, p = session.rider.position; if (!s.tape.inside(c.x, c.z)) { r.done = true; return; }
  r.held = held; const u = water.sampleAt(c.x, water.surfaceAt(c.x, c.z), c.z, eye) as Any; r.rows.push([...rowOf(session, water, since + STEP, f, held), (u.lensThickness ?? 0) > 0.05 ? -0.5 : 5]); r.deep.push(water.surfaceAt(p.x, p.z) - p.y);
  if (!session.rider.attached) { r.fell = since + STEP; r.cause = session.separation ?? '?'; r.test = session.rider.fallTest ?? '?'; r.done = true; }
  if (since >= r.plan.ends - 1e-9 || r.rows[r.rows.length - 1][AHEAD] < -4) r.done = true;
}
const kept: Kept[][] = seas.map(() => []); let number = 0;
seas.forEach((s, w) => {
  const plans = s.entries.map((n) => (JSON.parse(readFileSync(`${E.ENTRIES}/${n}.json`, 'utf8')) as Plan[])[0]), swimmer = new Swimmer(s.sea, s.options, false), rides: (Ride & { number: number })[] = [], { sim, water, physical, config } = s.sea; let gone = false;
  const at = JSON.parse(E.STEPS!) as Record<string, number>, first = number; number += s.entries.length;
  for (let i = 0; i < s.tape.head.frames.length; i += 1) {
    s.tape.apply(i); if (i === 0) swimmer.place(); const t = sim.solver.time - s.tape.head.placed;
    for (const r of rides) if (!r.done && r.hand.step >= at[r.plan.name]) {
      const shared = [water, physical, sim, sim.solver, config, r.session.board.shape] as object[]; r.done = true;
      kept[w].push({ name: r.plan.name, number: r.number, frame: i, t, stand: r.stand, session: r.session, gauge: r.gauge, held: r.held, from: r.plan.steps[r.hand.step], seen: r.seen, round: r.round, rows: r.rows.slice(-60), deep: r.deep.slice(-60), shared });
    }
    for (const r of rides) if (!r.done) go(s, r, t);
    if (!gone) {
      const came = swimmer.step(t); if (came === 'lost') throw new Error('the paddler was lost'); if (came !== 'pop') continue; gone = true;
      const shared = [water, physical, sim, sim.solver, config, swimmer.session.board.shape] as object[];
      plans.forEach((plan, k) => { const session = forkOf(swimmer.session, shared) as Any, r = { plan, entry: undefined as Any, session, gauge: forkOf(swimmer.gauge, shared), hand: new Player(plan), seen: null, round: Number.NaN, rows: [], deep: [], stand: t, done: false, frame: i, number: first + k + 1, up: false } as Any; rides.push(r); pop(s, r, t); });
    }
    if (gone && rides.every((r) => r.done)) break;
  }
  for (const r of rides) if (!kept[w].some((k) => k.name === r.plan.name)) console.error(`${r.plan.name}: fell ${r.fell ?? '-'} before its last step`);
});
/** The step in which the paddler gets up. */
function pop(s: Sea, r: Ride, t: number): void { r.gauge.update(s.sea.water, r.session.board.centerOfMass, r.session.board.velocity, STEP, 55); r.session.step(STEP, s.sea.water, { paddle: false, sprint: false, popUp: true, steer: 0 } as Any); r.stand = t; }
for (const k of kept.flat()) { const b = k.rows[k.rows.length - 1]; console.error(`${k.number} ${k.name}: kept ${(k.t - k.stand).toFixed(2)} s after the stand, ${b[AHEAD].toFixed(1)} m in front of the crest`); }

function round(specFile: string, out: string): void {
  const spec = JSON.parse(readFileSync(specFile, 'utf8')) as { plans: (Plan & { entry: string })[] }, lines: string[] = [], file = openSync(`${out}.f32`, 'w'); let written = 0, count = 0;
  lines.push(JSON.stringify({ kind: 'sea', spot: 'canyon', address, arms, columns: COLUMNS, way: WAY, starts: kept.flat().sort((a, b) => a.number - b.number).map((k) => ({ entry: k.name })) }));
  seas.forEach((s, w) => {
    const mine = kept[w]; if (!mine.length) return; const rides: Ride[] = []; let i = Math.min(...mine.map((k) => k.frame)); const last = Math.max(...mine.map((k) => k.frame));
    for (; i < s.tape.head.frames.length; i += 1) {
      s.tape.apply(i); const t = s.sea.sim.solver.time - s.tape.head.placed;
      for (const k of mine) if (k.frame === i) for (const plan of spec.plans) if (plan.entry === k.name) {
        const session = forkOf(k.session, k.shared) as Any; rides.push({ plan, entry: k, session, gauge: forkOf(k.gauge, k.shared), hand: new Player(plan, k.held, k.from, k.t - k.stand - STEP), seen: k.seen, round: k.round, rows: k.rows.slice(), deep: k.deep.slice(), stand: k.stand, done: false, frame: i, before: settle(session, plan.set) });
      }
      for (const r of rides) if (!r.done) go(s, r, t);
      if (i >= last && rides.every((r) => r.done)) break;
    }
    for (const r of rides) {
      const m = read({ rows: r.rows, deep: r.deep, ...(r.fell === undefined ? {} : { fell: r.fell }) }), keep = E.ROWS === 'all'; let at = 0;
      if (keep) { const flat = new Float32Array(r.rows.length * W); r.rows.forEach((x, j) => flat.set(x, j * W)); const bytes = new Uint8Array(flat.buffer); for (let left = bytes.length, p = 0; left > 0;) { const n = writeSync(file, bytes, p, left); p += n; left -= n; } at = written; written += r.rows.length; }
      count += 1; lines.push(JSON.stringify({ kind: 'ride', wave: r.entry.number, entry: r.entry.name, arm: 'test', name: r.plan.name, fell: r.fell === undefined ? null : r3(r.fell), cause: r.cause ?? null, test: r.test ?? null, at, count: keep ? r.rows.length : 0, m }));
    }
  });
  closeSync(file); lines.push(JSON.stringify({ kind: 'done', rides: count })); writeFileSync(`${out}.jsonl`, `${lines.join('\n')}\n`);
}
console.log('ready');
for await (const line of createInterface({ input: process.stdin })) { if (!line.trim()) break; const { spec, out } = JSON.parse(line) as { spec: string; out: string }; round(spec, out); console.log('ok'); }
