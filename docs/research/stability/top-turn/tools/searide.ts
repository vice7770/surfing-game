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
import { bodies, settle, world } from './settings';
import { Swimmer } from './swim';
import { r3, reader } from './topread';

const E = process.env, WAY = -1, COLUMNS = [...BASE, 'foam'], W = COLUMNS.length, read = reader(COLUMNS, WAY), AHEAD = COLUMNS.indexOf('ahead'), LOAD = COLUMNS.indexOf('load'), eye = createWaterSample();
const arms = JSON.parse(E.ARMS!) as Record<string, string>, extra = Object.values(arms)[0], address = readFileSync(E.ADDRESS!, 'utf8').trim(), jobs = JSON.parse(E.JOBS!) as { sea: string; wave: number; entries: string[] }[];
interface Kept { name: string; number: number; frame: number; t: number; stand: number; session: Any; gauge: Any; held: Any; from: Any; seen: number | null; round: number; rows: number[][]; deep: number[]; shared: object[] }
type Told = Plan & { entry: string; press?: number; trunk?: string; look?: number };
interface Ride { plan: Plan & { press?: number; look?: number }; laws?: Told[]; trunk?: boolean; light?: number; saw?: number; entry: Kept; session: Any; gauge: Any; hand: Player; seen: number | null; round: number; rows: number[][]; deep: number[]; stand: number; fell?: number; cause?: string; test?: string; held?: Any; before?: Any; done: boolean; frame: number }

const seas = jobs.map((job) => {
  const info = JSON.parse(readFileSync(`${job.sea}/sea.json`, 'utf8')) as Any, sea = seaOf(address, info.swell, info.seed), options = optionsOf(withExtra(address, extra), info.swell, info.seed, E.KEYS), tape = new Tape(sea.sim, job.sea, job.wave);
  return { ...job, info, sea, options, tape, dx: Math.sin(sea.direction), dz: Math.cos(sea.direction) };
});
type Sea = (typeof seas)[number];
/** One step of `r` at frame time `t` (s after the wave was placed), the tape at that frame. */
function go(s: Sea, r: Ride, t: number): void {
  const { session } = r, { board } = session, { water } = s.sea, since = Number.isNaN(r.stand) ? -1 : t - r.stand, f = r.gauge.update(water, board.centerOfMass, board.velocity, STEP, 55);
  let held = { stick: 0, l2: 0, r2: 0, snap: 0, trim: 0, back: 0 } as Any;
  if (session.phase === 'standing') {
    const q = board.orientation, lie = [q.x, q.y, q.z, q.w] as const, above = noseRound([{ lie }] as unknown as Row[], WAY)[0], k = session.rider.contact.force; r.seen = noseNext(r.seen, lie, WAY); r.round = Number.isFinite(r.round) ? r.round + wrap(above - r.round) : above;
    const eyes: Eyes = { seen: r.seen ?? 0, round: r.round, face: f.valid ? f.faceFraction : null, ahead: f.valid ? Math.abs(f.aheadOfCrest) : null, load: Math.hypot(k.x, k.y, k.z) / (session.rider.mass * 9.81) }; held = r.hand.hold(Math.max(0, since), eyes);
    // The wave as it stands now, carried on by its crest's own pace.
    const pace = f.valid ? f.crestSpeed : 0; world.look = (x, z, later) => { const a = x - s.dx * pace * later, b = z - s.dz * pace * later, u = water.sampleAt(a, water.surfaceAt(a, b), b, eye) as Any; return { x: u.normalX, y: u.normalY, z: u.normalZ }; };
    r.before?.(session, since, held);
  }
  session.step(STEP, water, { paddle: false, sprint: false, popUp: false, steer: WAY * held.stick, ...(held.l2 > 0 ? { crouch: held.l2 } : {}), ...(held.r2 > 0 ? { compress: held.r2 } : {}), ...(held.trim ? { trim: held.trim } : {}), ...(held.snap > 0 ? { snap: held.snap } : {}), ...(held.back > 0 ? { backFoot: true } : {}) } as Any);
  if (session.phase === 'standing' && Number.isNaN(r.stand)) r.stand = t;
  const c = board.centerOfMass, p = session.rider.position; if (!s.tape.inside(c.x, c.z)) { r.done = true; return; }
  r.held = held; const u = water.sampleAt(c.x, water.surfaceAt(c.x, c.z), c.z, eye) as Any; r.rows.push([...rowOf(session, water, since + STEP, f, held), (u.lensThickness ?? 0) > 0.05 ? -0.5 : 5]); r.deep.push(water.surfaceAt(p.x, p.z) - p.y);
  if (held.snap > 0.05 && r.saw === undefined) r.saw = Math.round((session.rider.wallTurn?.steepest ?? 0) * 573) / 10;
  if (!session.rider.attached) { r.fell = since + STEP; r.cause = session.separation ?? '?'; r.test = session.rider.fallTest ?? '?'; r.done = true; }
  r.light = r.rows[r.rows.length - 1][LOAD] < 0.05 ? (r.light ?? 0) + 1 : 0;
  if (r.light > 24 || since >= r.plan.ends - 1e-9 || r.rows[r.rows.length - 1][AHEAD] < -4) r.done = true;
}
const kept: Kept[][] = seas.map(() => []); let number = 0;
seas.forEach((s, w) => {
  const plans = s.entries.map((n) => (JSON.parse(readFileSync(`${E.ENTRIES}/${n}.json`, 'utf8')) as Plan[])[0]), swimmer = new Swimmer(s.start ? { ...s.sea, startX: s.sea.startX + WAY * s.start[0], startZ: s.sea.startZ + s.start[1] } : s.sea, s.options, false), rides: (Ride & { number: number })[] = [], { sim, water, physical, config } = s.sea; let gone = false;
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
      plans.forEach((plan, k) => { const session = forkOf(swimmer.session, shared) as Any, r = { plan, entry: undefined as Any, session, gauge: forkOf(swimmer.gauge, shared), hand: new Player(plan), seen: null, round: Number.NaN, rows: [], deep: [], stand: t, done: false, frame: i, number: first + k + 1 } as Any; rides.push(r); pop(s, r, t); });
    }
    if (gone && rides.every((r) => r.done)) break;
  }
  for (const r of rides) if (!kept[w].some((k) => k.name === r.plan.name)) console.error(`${r.plan.name}: fell ${r.fell ?? '-'} before its last step`);
});
/** The step in which the paddler gets up. */
function pop(s: Sea, r: Ride, t: number): void { r.gauge.update(s.sea.water, r.session.board.centerOfMass, r.session.board.velocity, STEP, 55); r.session.step(STEP, s.sea.water, { paddle: false, sprint: false, popUp: true, steer: 0 } as Any); r.stand = session0(r) ? t : Number.NaN; }
function session0(r: Ride): boolean { return r.session.phase === 'standing'; }
/** `CHECK` (json: name to { t, x, z }): the entry ridden on with nothing pressed, m from where the list says it arrives. */
if (E.CHECK) { const C = JSON.parse(readFileSync(E.CHECK, 'utf8')) as Record<string, Any>; seas.forEach((s, w) => { const live = kept[w].map((k) => ({ k, r: { plan: { name: k.name, steps: [], ends: C[k.name].t }, entry: k, session: forkOf(k.session, k.shared), gauge: forkOf(k.gauge, k.shared), hand: new Player({ name: '', steps: [], ends: 99 }, k.held, k.from, k.t - k.stand - STEP), seen: k.seen, round: k.round, rows: [], deep: [], stand: k.stand, done: false, frame: k.frame } as Any })); for (let i = Math.min(...kept[w].map((k) => k.frame)); i < s.tape.head.frames.length && live.some((x) => !x.r.done); i += 1) { s.tape.apply(i); const t = s.sea.sim.solver.time - s.tape.head.placed; for (const { k, r } of live) if (!r.done && i >= k.frame) { go(s, r, t); if (t - r.stand >= C[k.name].t - 1e-6) { r.done = true; const c = r.session.board.centerOfMass; console.error(`${k.name}: ${(Math.hypot(c.x - C[k.name].x, c.z - C[k.name].z) * 100).toFixed(1)} cm`); } } } }); }
for (const k of kept.flat()) { const b = k.rows[k.rows.length - 1]; console.error(`${k.number} ${k.name}: kept ${(k.t - k.stand).toFixed(2)} s after the stand, ${b[AHEAD].toFixed(1)} m in front of the crest`); }

const hand = (p: Told): string => p.trunk ?? p.name.replace(/ c\d+$/, '');
function round(specFile: string, out: string): void {
  const spec = JSON.parse(readFileSync(specFile, 'utf8')) as { plans: Told[]; bodies?: Record<string, Any> }, lines: string[] = [], file = openSync(`${out}.f32`, 'w'); let written = 0, count = 0; Object.assign(bodies, spec.bodies ?? {});
  lines.push(JSON.stringify({ kind: 'sea', spot: 'canyon', address, arms, columns: COLUMNS, way: WAY, starts: kept.flat().sort((a, b) => a.number - b.number).map((k) => ({ entry: k.name })) }));
  seas.forEach((s, w) => {
    const mine = kept[w]; if (!mine.length) return; const rides: Ride[] = []; let i = Math.min(...mine.map((k) => k.frame)); const last = Math.max(...mine.map((k) => k.frame));
    for (; i < s.tape.head.frames.length; i += 1) {
      s.tape.apply(i); const t = s.sea.sim.solver.time - s.tape.head.placed;
      // One ride a hand until just before its button (`press`, s after the stand: a law acts only from there on), then a copy for every law.
      for (const r of [...rides]) if (!r.done && r.laws && t - r.stand >= r.plan.press! - 1.5 * STEP) { r.done = true; r.trunk = true; for (const plan of r.laws) { const session = forkOf(r.session, r.entry.shared) as Any; rides.push({ ...r, plan, session, gauge: forkOf(r.gauge, r.entry.shared), hand: Object.assign(forkOf(r.hand, []) as Player, { plan }), rows: r.rows.slice(), deep: r.deep.slice(), done: false, trunk: false, laws: undefined, before: settle(session, plan.set) }); } }
      for (const k of mine) if (k.frame === i) for (const plan of spec.plans) if (plan.entry === k.name) {
        const mates = plan.press === undefined ? undefined : spec.plans.filter((p) => p.entry === plan.entry && hand(p) === hand(plan)); if (mates && mates[0] !== plan) continue;
        const session = forkOf(k.session, k.shared) as Any; rides.push({ plan, entry: k, session, gauge: forkOf(k.gauge, k.shared), hand: new Player(plan, k.held, k.from, k.t - k.stand - STEP), seen: k.seen, round: k.round, rows: k.rows.slice(), deep: k.deep.slice(), stand: k.stand, done: false, frame: i, laws: mates, before: mates ? undefined : settle(session, plan.set) });
      }
      for (const r of rides) if (!r.done) go(s, r, t);
      if (i >= last && rides.every((r) => r.done)) break;
    }
    for (const r of rides) if (!r.trunk) {
      const m = read({ rows: r.rows, deep: r.deep, ...(r.fell === undefined ? {} : { fell: r.fell }), ...(r.plan.look === undefined ? {} : { look: r.plan.look }) }), keep = E.ROWS === 'all'; let at = 0;
      if (keep) { const flat = new Float32Array(r.rows.length * W); r.rows.forEach((x, j) => flat.set(x, j * W)); const bytes = new Uint8Array(flat.buffer); for (let left = bytes.length, p = 0; left > 0;) { const n = writeSync(file, bytes, p, left); p += n; left -= n; } at = written; written += r.rows.length; }
      count += 1; lines.push(JSON.stringify({ kind: 'ride', wave: r.entry.number, entry: r.entry.name, arm: 'test', name: r.plan.name, fell: r.fell === undefined ? null : r3(r.fell), cause: r.cause ?? null, test: r.test ?? null, saw: r.saw ?? null, ...(r.session.rider.wallTurn?.log ? { sight: r.session.rider.wallTurn.log } : {}), at, count: keep ? r.rows.length : 0, m }));
    }
  });
  closeSync(file); lines.push(JSON.stringify({ kind: 'done', rides: count })); writeFileSync(`${out}.jsonl`, `${lines.join('\n')}\n`);
}
console.log('ready');
for await (const line of createInterface({ input: process.stdin })) { if (!line.trim()) break; const { spec, out } = JSON.parse(line) as { spec: string; out: string }; round(spec, out); console.log('ok'); }
