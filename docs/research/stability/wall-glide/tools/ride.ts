/**
 * Rides for the climb of the wall (after `top-turn/tools/ride.ts`, with the ledger of the board's pitch in `rows.ts`) on a recorded sea (`turn-force/tools/record.ts` keeps the seas): the surfer paddles in once per arm (= a list of switches), and at the pop-up every hand goes on from a copy.
 * Each ride is read by the time map's own rules (`timing-moments.ts`, `bottomTops`), as the clips are.
 * Env: KNOBS (`name=value,...`, the probes' knobs of `wobbleKnobs.ts`), SEA (the recorder's folder), OUT (`.jsonl`: a line a ride; `.f32`: its rows, `COLUMNS`), PLANS (json: a list of `hand.ts`'s plans), ARMS (json: name to switches, default today alone), ADDRESS (default the sea's own), WAVES (`4,5`),
 * READS (json: arm to a list of the surfer's own options that no address carries, each set to `'board'`: `rollRead`, `ankleRead`, `bodyRead`, `swingAxis`; every ride's line says in `reads` what its surfer had: roll, ankle, body, swing).
 * NUDGE (json: arm to metres; its paddler starts that much further along the wave, and nothing else is different; every ride's line then says `nudge`): the control for a switch, how many rides change sides by themselves.
 * A plan with `keys` presses keys: the ride hears the page's own ramps and `keyTurn`.
 * MOVE=1: every ride's line has `move`, what the Snap knows (`SnapMove`), each time it changes: s after the stand, the side thrown to, the stick's side that holds the low turn, the side of the first turn, the side that goes up the wave, the lean asked at most (deg, null: the stick's own), whether it was pressed straight to the beach (`snapLine`; `always`: whether a throw from the straight line is on).
 */
import { appendFileSync, closeSync, openSync, readFileSync, writeFileSync, writeSync } from 'node:fs';
import { forkOf } from '../../../../../scripts/rider-copy';
import { withExtra } from '../../../../../scripts/stability-address';
import { DEG, bottomTops, noseNext, noseRound, wrap, trackOf, wayMeasures, type Row } from '../../../../../scripts/timing-moments';
import { rowsOf } from '../../../../../scripts/timing-stored';
import { createWaterSample } from '../../../../../src/physics/SurfWater';
import { speedThroughWater } from '../../../../../src/physics/takeOffCue';
import { recordedWaves } from '../../recorded-sea/seaRecord';
import { Player, type Eyes, type Plan } from '../../top-turn/tools/hand';
import { STEP, Player as Tape, optionsOf, seaOf, type Any } from '../../top-turn/tools/sea';
import { COLUMNS, rowOf } from './rows';
import { settle } from './settings';
import { Swimmer } from '../../top-turn/tools/swim';
import { RideSession } from '../../../../../src/physics/RideSession';
import { WOBBLE } from '../../../../../src/physics/wobbleKnobs';
import { WaveFrameGauge } from '../../../../../src/physics/waveFrame';
import { AxisRamp, keyTurn } from '../../../../../src/game/InputAxes';

for (const pair of (process.env.KNOBS ?? '').split(',').filter(Boolean)) { const [k, v] = pair.split('='); if (!(k in WOBBLE)) throw new Error(`no knob ${k}`); (WOBBLE as unknown as Record<string, number>)[k] = Number(v); }
const E = process.env, DIR = E.SEA!, OUT = E.OUT!, WAY = -1, info = JSON.parse(readFileSync(`${DIR}/sea.json`, 'utf8')) as Any, address = E.ADDRESS ? readFileSync(E.ADDRESS, 'utf8').trim() : info.address as string;
const arms = JSON.parse(E.ARMS ?? '{"today":""}') as Record<string, string>, plans = JSON.parse(readFileSync(E.PLANS!, 'utf8')) as Plan[], sample = createWaterSample(), began = Date.now();
const reads = JSON.parse(E.READS ?? '{}') as Record<string, string[]>, READABLE = ['rollRead', 'ankleRead', 'bodyRead', 'swingAxis'];
for (const [arm, list] of Object.entries(reads)) if (!(arm in arms) || list.some((k) => !READABLE.includes(k))) throw new Error(`READS: no arm or no reading ${arm} ${list}`);
const nudges = JSON.parse(E.NUDGE ?? '{}') as Record<string, number>;
for (const [arm, by] of Object.entries(nudges)) if (!(arm in arms) || !Number.isFinite(by)) throw new Error(`NUDGE: no arm or no length ${arm} ${by}`);
const seas = Object.fromEntries(Object.entries(arms).map(([k, extra]) => [k, { ...optionsOf(withExtra(address, extra), info.swell, info.seed), ...Object.fromEntries((reads[k] ?? []).map((r) => [r, 'board'])) }])), sea = seaOf(address, info.swell, info.seed), { sim, water } = sea;
const W = COLUMNS.length;
writeFileSync(`${OUT}.jsonl`, `${JSON.stringify({ kind: 'sea', swell: info.swell, seed: info.seed, address, arms, ...(E.READS ? { reads } : {}), ...(E.NUDGE ? { nudges } : {}), columns: COLUMNS, way: WAY })}\n`);
const file = openSync(`${OUT}.f32`, 'w'); let written = 0;
interface Ride { plan: Plan; arm: string; session: Any; gauge: Any; hand: Player; seen: number | null; round: number; trimmed: boolean; rows: number[][]; stand?: number; fell?: number; cause?: string; test?: string; after: number; done: boolean; out: boolean; held?: Any; keyboard?: Keyboard; before?: (session: Any, since: number, held: Any) => void }

/** `Plan.keys`: the hand on a keyboard, as `Controls.rideRequest` sends it on every step. */
class Keyboard {
  private readonly ramps = { stick: new AxisRamp(), l2: new AxisRamp(), r2: new AxisRamp(), snap: new AxisRamp() }; private way = 0; private heldFor = 0;
  constructor(held: Any) { for (const k of ['l2', 'r2', 'snap'] as const) this.ramps[k].raise(held?.[k] ?? 0); }
  /** Snap pressed on a held stance starts at its ramp and hands back to it at once, as there. */
  send(held: Any, force: boolean): Any {
    const way = Math.abs(held.stick) >= 0.5 ? Math.sign(held.stick) : 0, down = (x: number): number => (x >= 0.5 ? 1 : 0);
    this.heldFor = way !== 0 && way === this.way ? this.heldFor + STEP : 0; this.way = way;
    const { l2, r2, snap } = this.ramps;
    if (down(held.snap)) snap.raise(Math.max(l2.value, r2.value)); else if (down(held.l2) || down(held.r2)) { if (down(held.r2)) r2.raise(snap.value); if (down(held.l2)) l2.raise(snap.value); snap.reset(); }
    return { ...held, stick: this.ramps.stick.update(force ? way * keyTurn(this.heldFor) : way, STEP), l2: this.ramps.l2.update(down(held.l2), STEP), r2: this.ramps.r2.update(down(held.r2), STEP), snap: this.ramps.snap.update(down(held.snap), STEP) };
  }
}

function go(r: Ride, t: number, pop: boolean, tape: Tape): void {
  const { session } = r, on = session.phase === 'standing', since = r.stand === undefined ? -1 : t - r.stand, { board } = session, f = r.gauge.update(water, board.centerOfMass, board.velocity, STEP, 55);
  let held = { stick: 0, l2: 0, r2: 0, snap: 0, trim: 0, back: 0 };
  if (on) {
    const q = board.orientation, lie = [q.x, q.y, q.z, q.w] as const, above = noseRound([{ lie }] as unknown as Row[], WAY)[0];
    r.seen = noseNext(r.seen, lie, WAY); r.round = Number.isFinite(r.round) ? r.round + wrap(above - r.round) : above;
    const eyes: Eyes = { seen: r.seen ?? 0, round: r.round, face: f.valid ? f.faceFraction : null, ahead: f.valid ? Math.abs(f.aheadOfCrest) : null, load: Math.hypot(session.rider.contact.force.x, session.rider.contact.force.y, session.rider.contact.force.z) / (session.rider.mass * 9.81), lean: session.rider.bank.angle * DEG };
    held = r.hand.hold(Math.max(0, since), eyes);
    if (r.plan.trims && !r.trimmed) { if (speedThroughWater(board, water, sample) >= 4.4) r.trimmed = true; else held = { ...held, trim: 1 }; }
    if (r.plan.keys) held = (r.keyboard ??= new Keyboard(r.held)).send(held, !!session.rider.turnForce && !session.rider.turnForce.back);
    r.before?.(session, since, held);
  }
  session.step(STEP, water, { paddle: false, sprint: false, popUp: pop, steer: WAY * held.stick, ...(held.l2 > 0 ? { crouch: held.l2 } : {}), ...(held.r2 > 0 ? { compress: held.r2 } : {}), ...(held.trim ? { trim: held.trim } : {}), ...(held.snap > 0 ? { snap: held.snap } : {}), ...(held.back > 0 ? { backFoot: true } : {}) } as Any);
  if (session.phase === 'standing') r.stand ??= t;
  if (E.MOVE && r.stand !== undefined && session.rider.snapMove) {
    const m = session.rider.snapMove as Any, now = [m.side, m.turned, m.low, session.rider.upSide, m.climb < Infinity ? Math.round(m.climb * DEG) : null, m.straight ? 1 : 0], list = (r as Any).move ??= [];
    if (!list.length || JSON.stringify(list.at(-1).slice(1)) !== JSON.stringify(now)) list.push([Math.round((t - r.stand) * 1000) / 1000, ...now]);
  }
  const c = board.centerOfMass;
  if (!tape.inside(c.x, c.z)) { r.out = true; r.done = true; return; }
  r.held = held;
  if (r.stand !== undefined) r.rows.push(rowOf(session, water, sim.solver.time, f, held));
  if (!session.rider.attached && r.fell === undefined) { r.fell = t; r.cause = session.separation ?? '?'; r.test = session.rider.fallTest ?? '?'; }
  if (r.fell !== undefined && (r.after += 1) > 3) r.done = true;
  if (r.plan.only && r.hand.gaveUp) r.done = true;
  if ((r.stand !== undefined && t - r.stand >= r.plan.ends - 1e-9) || (r.stand === undefined && t > 26)) r.done = true;
}
/** Where the crest is at a place along the wave: its z, within 5 m of `near`. */
function crestAt(x: number, near: number): number { let z = near, best = -Infinity; for (let k = -50; k <= 50; k += 1) { const y = water.surfaceAt(x, near + k * 0.1); if (y > best) { best = y; z = near + k * 0.1; } } return z; }
/** A surfer put on the wave standing (`Plan.place`). */
function put(plan: Plan, arm: string): Ride {
  const p = plan.place!, x = sea.startX + WAY * p.along, z = crestAt(x, p.crest) + p.ahead, session = new RideSession(seas[arm]) as Any, a = p.round / DEG;
  // From above 0 is along the wave (-x), + toward the wave (-z): the heading is told from +z toward +x.
  session.place({ x, z, heading: Math.atan2(WAY * Math.cos(a), -Math.sin(a)), speed: p.speed, phase: 'standing', followSurface: true }, water);
  return { plan, arm, session, gauge: new WaveFrameGauge({ directionX: Math.sin(sea.direction), directionZ: Math.cos(sea.direction) }), hand: new Player(plan), seen: null, round: Number.NaN, trimmed: true, rows: [], after: 0, done: false, out: false, before: settle(session, plan.set) };
}
const r3 = (x: unknown): unknown => (typeof x === 'number' ? Math.round(x * 1000) / 1000 : x && typeof x === 'object' ? Object.fromEntries(Object.entries(x).map(([k, v]) => [k, r3(v)])) : x);
const wanted = E.WAVES ? E.WAVES.split(',').map(Number) : recordedWaves(DIR);
for (const n of wanted) {
  const tape = new Tape(sim, DIR, n), { head } = tape, swimmers = Object.entries(seas).map(([arm, options]) => ({ arm, swimmer: new Swimmer(nudges[arm] ? { ...sea, startX: sea.startX + WAY * nudges[arm] } : sea, options, false), gone: false })), rides: Ride[] = [], paddled = plans.filter((p) => !p.place && !p.from), putDown = plans.filter((p) => p.place).flatMap((plan) => Object.keys(seas).filter((arm) => !plan.arms || plan.arms.includes(arm)).map((arm) => ({ plan, arm, on: false })));
  if (!paddled.length) for (const s of swimmers) s.gone = true;
  for (let i = 0; i < head.frames.length; i += 1) {
    tape.apply(i);
    if (i === 0) for (const s of swimmers) if (!s.gone) s.swimmer.place();
    const t = sim.solver.time - head.placed;
    for (const r of [...rides]) if (!r.done) {
      const kids = r.hand.gaveUp || !(r.session.rider as Any).attached ? [] : plans.filter((p) => p.from?.of === r.plan.name && (!p.arms || p.arms.includes(r.arm)));
      if (kids.length && r.hand.step >= kids[0].from!.step) {
        // The trunk's ride ends here; every branch goes on from a copy of it.
        const shared = [water, sea.physical, sim, sim.solver, sea.config, r.session.board.shape] as object[];
        for (const plan of kids) { const session = forkOf(r.session, shared) as Any; rides.push({ ...r, plan, session, gauge: forkOf(r.gauge, shared), hand: new Player(plan, r.held, r.plan.steps[r.hand.step], t - r.stand! - STEP), rows: r.rows.slice(), ...(E.MOVE ? { move: ((r as Any).move ?? []).slice() } : {}), before: settle(session, plan.set) }); }
        r.done = true;
      }
    }
    for (const r of rides) if (!r.done) go(r, t, false, tape);
    for (const p of putDown) if (!p.on && t >= head.stand! + p.plan.place!.t - 1e-6) {
      p.on = true;
      const r = put(p.plan, p.arm); r.stand = t; rides.push(r); go(r, t, false, tape);
    }
    for (const s of swimmers) if (!s.gone) {
      const came = s.swimmer.step(t);
      if (came === 'lost') throw new Error(`wave ${n}, ${s.arm}: the paddler was lost`);
      if (came !== 'pop') continue;
      s.gone = true;
      const shared = [water, sea.physical, sim, sim.solver, sea.config, s.swimmer.session.board.shape] as object[];
      for (const plan of paddled) if (!plan.arms || plan.arms.includes(s.arm)) {
        const session = forkOf(s.swimmer.session, shared) as Any, r: Ride = { plan, arm: s.arm, session, gauge: forkOf(s.swimmer.gauge, shared), hand: new Player(plan), seen: null, round: Number.NaN, trimmed: false, rows: [], after: 0, done: false, out: false, before: settle(session, plan.set) };
        rides.push(r); go(r, t, true, tape);
      }
    }
    if (swimmers.every((s) => s.gone) && putDown.every((p) => p.on) && rides.every((r) => r.done)) break;
  }
  for (const r of rides) {
    const flat = new Float32Array(r.rows.length * W); r.rows.forEach((row, k) => { flat.set(row, k * W); flat[k * W] = row[0] - head.placed - (r.stand ?? 0); });
    const bytes = new Uint8Array(flat.buffer); let left = bytes.length, at = 0; while (left > 0) { const k = writeSync(file, bytes, at, left); at += k; left -= k; }
    const zero = head.placed + (r.stand ?? 0), rows = rowsOf({ way: WAY, columns: COLUMNS, rows: r.rows.map((x) => [x[0] - zero, ...x.slice(1)]) });
    const tops = rows.length > 5 ? bottomTops(rows, WAY).map((m) => r3({ moments: m.moments, why: m.why, measures: { ...wayMeasures(trackOf(rows), m.moments), ...m.measures } })) : [];
    appendFileSync(`${OUT}.jsonl`, `${JSON.stringify({ kind: 'ride', wave: n, arm: r.arm, ...(E.NUDGE ? { nudge: nudges[r.arm] ?? 0 } : {}), name: r.plan.name, plan: { ...r.plan, name: undefined }, placed: head.placed, stand: r.stand ?? null, begins: r.hand.begins, ...(r.hand.gaveUp ? { gaveUp: true } : {}), fell: r.fell === undefined || r.stand === undefined ? null : r3(r.fell - r.stand), cause: r.cause ?? null, test: r.test ?? null, ...(r.out ? { out: true } : {}), ...(E.MOVE ? { move: (r as Any).move ?? [] } : {}), ...(E.READS ? { reads: ['readsRoll', 'readsAnkle', 'readsBody', 'swingsOnBoard'].map((k) => (r.session.rider[k] ? 1 : 0)) } : {}), at: written, count: r.rows.length, tops })}\n`);
    written += r.rows.length;
  }
  tape.close();
}
closeSync(file);
appendFileSync(`${OUT}.jsonl`, `${JSON.stringify({ kind: 'done', seconds: (Date.now() - began) / 1000 })}\n`);
