/**
 * `../../top-turn/tools/ride.ts` with two more things: a plan's `follow` (the hand of `second.ts` that keeps the nose at a heading from above between the turns), and STARTS (json: name to [m further along the wave, m further in]): where the surfer waits, one after another
 * on the same recorded water; [24, 30] is where `?canyonStart=near` puts them from Medium up. A start that catches nothing is told (`lost`). Env otherwise as there; each ride says when the wave's own recorded surfer stood (`wave0`), which is the clock of `faces.ts`.
 */
import { appendFileSync, closeSync, openSync, readFileSync, writeFileSync, writeSync } from 'node:fs';
import { Quaternion, Vector3 } from 'three';
import { forkOf } from '../../../../../scripts/rider-copy';
import { withExtra } from '../../../../../scripts/stability-address';
import { DEG, bottomTops, noseNext, noseRound, wrap, trackOf, wayMeasures, type Row } from '../../../../../scripts/timing-moments';
import { rowsOf } from '../../../../../scripts/timing-stored';
import { createWaterSample } from '../../../../../src/physics/SurfWater';
import { speedThroughWater } from '../../../../../src/physics/takeOffCue';
import { recordedWaves } from '../../recorded-sea/seaRecord';
import { Player, type Eyes, type Held, type Plan } from '../../top-turn/tools/hand';
import { STEP, Player as Tape, optionsOf, seaOf, type Any } from '../../top-turn/tools/sea';
import { COLUMNS, rowOf } from '../../top-turn/tools/rows';
import { settle } from '../../top-turn/tools/settings';
import { Swimmer } from '../../top-turn/tools/swim';
import { RideSession } from '../../../../../src/physics/RideSession';
import { WaveFrameGauge } from '../../../../../src/physics/waveFrame';

const E = process.env, DIR = E.SEA!, OUT = E.OUT!, WAY = -1, info = JSON.parse(readFileSync(`${DIR}/sea.json`, 'utf8')) as Any, address = E.ADDRESS ? readFileSync(E.ADDRESS, 'utf8').trim() : info.address as string;
const arms = JSON.parse(E.ARMS ?? '{"today":""}') as Record<string, string>, plans = JSON.parse(readFileSync(E.PLANS!, 'utf8')) as Plan[], sample = createWaterSample(), began = Date.now();
const seas = Object.fromEntries(Object.entries(arms).map(([k, extra]) => [k, optionsOf(withExtra(address, extra), info.swell, info.seed, E.KEYS)])), sea = seaOf(address, info.swell, info.seed), { sim, water } = sea;
/** The ride along the wave between the two turns: from `from` s on the hand keeps the nose at `to` degrees from above with a stick no further than `most`, on what it saw 0.15 s ago, in the stance `stance`. */
interface Follow { from: number; to: number; most: number; stance?: string; /** Instead of one heading: the height on the face to stay at; the nose goes 80 degrees further up for each whole face the surfer is under it, from `to`. */ high?: number; /** The nose goes 8 degrees lower for each m/s the board runs slower than this through the water. */ pace?: number; /** The pull on the stick, a share of the usual (1). */ pull?: number; /** The pilot lets go at so many s after the stand; the stick then goes over to the plan's own within a tenth of a second. */ until?: number }
class Along extends Player {
  private readonly saw: number[] = [];
  private stick = 0;
  private over = false;
  constructor(plan: Plan, private readonly way?: Follow, held?: Held, told?: Any, t = 0) { super(plan, held, told, t); this.stick = held?.stick ?? 0; }
  override hold(t: number, eyes: Eyes): Held {
    const held = super.hold(t, eyes), w = this.way;
    this.saw.push(eyes.round);
    if (!w || t < w.from) { this.stick = held.stick; return held; }
    if (t >= (w.until ?? Infinity)) { if (this.over) return held; this.stick += Math.max(-1 / 6, Math.min(1 / 6, held.stick - this.stick)); this.over = Math.abs(held.stick - this.stick) < 1e-6; return { ...held, stick: this.stick }; }
    const old = this.saw[Math.max(0, this.saw.length - 10)], now = this.saw[Math.max(0, this.saw.length - 4)], turning = (now - old) / 0.1, goal = Math.max(-70, Math.min(5, w.to + (w.high === undefined ? 0 : 80 * (w.high - (eyes.face ?? w.high))) - (w.pace === undefined ? 0 : 8 * Math.max(0, w.pace - ((eyes as Any).pace ?? 9))))), want = Math.max(-w.most, Math.min(w.most, (goal - old - 0.25 * turning) * (w.pull ?? 1) / 35));
    this.stick += Math.max(-0.1, Math.min(0.1, want - this.stick));
    return { ...held, stick: this.stick, l2: w.stance === 'l2' ? Math.min(1, held.l2 + 1) : 0, r2: w.stance === 'r2' ? Math.min(1, held.r2 + 1) : 0 };
  }
}
const W = COLUMNS.length, THROUGH = COLUMNS.indexOf('through');
/** PLACES (a file: wave to place to [m further along, m further in, s after the tape's begin at which the surfer is put there], `reef.ts` writes it) instead of STARTS. */
const places = E.PLACES ? JSON.parse(readFileSync(E.PLACES, 'utf8')) as Record<string, Record<string, [number, number, number]>> : undefined;
const starts = places ? Object.assign({}, ...Object.values(places)) as Record<string, [number, number]> : E.STARTS ? JSON.parse(E.STARTS) as Record<string, [number, number]> : undefined;
if (starts) { const all = Object.values(arms)[0], its = Object.values(seas)[0]; for (const k of Object.keys(arms)) { delete arms[k]; delete seas[k]; } for (const k of Object.keys(starts)) { arms[k] = all; seas[k] = its; } }
const startOf = (arm: string): typeof sea => (starts ? { ...sea, startX: sea.startX + WAY * starts[arm][0], startZ: sea.startZ + starts[arm][1] } : sea);
const handOf = (p: Plan): Player => ((p as Any).follow ? new Along(p, (p as Any).follow) : new Player(p));
/** The sign of a roll about the board's length into the low turn. */
const LOW = 1;
writeFileSync(`${OUT}.jsonl`, `${JSON.stringify({ kind: 'sea', swell: info.swell, seed: info.seed, address, arms, columns: COLUMNS, way: WAY })}\n`);
const file = openSync(`${OUT}.f32`, 'w'); let written = 0;
interface Ride { plan: Plan; arm: string; session: Any; gauge: Any; hand: Player; seen: number | null; round: number; trimmed: boolean; rows: number[][]; stand?: number; fell?: number; cause?: string; test?: string; after: number; done: boolean; out: boolean; held?: Any; before?: (session: Any, since: number, held: Any) => void }

function go(r: Ride, t: number, pop: boolean, tape: Tape): void {
  const { session } = r, on = session.phase === 'standing', since = r.stand === undefined ? -1 : t - r.stand, { board } = session, f = r.gauge.update(water, board.centerOfMass, board.velocity, STEP, 55);
  let held = { stick: 0, l2: 0, r2: 0, snap: 0, trim: 0, back: 0 };
  if (on) {
    const q = board.orientation, lie = [q.x, q.y, q.z, q.w] as const, above = noseRound([{ lie }] as unknown as Row[], WAY)[0];
    r.seen = noseNext(r.seen, lie, WAY); r.round = Number.isFinite(r.round) ? r.round + wrap(above - r.round) : above;
    const eyes: Eyes = { seen: r.seen ?? 0, round: r.round, face: f.valid ? f.faceFraction : null, ahead: f.valid ? Math.abs(f.aheadOfCrest) : null, load: Math.hypot(session.rider.contact.force.x, session.rider.contact.force.y, session.rider.contact.force.z) / (session.rider.mass * 9.81), pace: r.rows.length ? r.rows[r.rows.length - 1][THROUGH] : 9 } as Eyes;
    held = r.hand.hold(Math.max(0, since), eyes);
    if (r.plan.trims && !r.trimmed) { if (speedThroughWater(board, water, sample) >= 4.4) r.trimmed = true; else held = { ...held, trim: 1 }; }
    r.before?.(session, since, held);
  }
  session.step(STEP, water, { paddle: false, sprint: false, popUp: pop, steer: WAY * held.stick, ...(held.l2 > 0 ? { crouch: held.l2 } : {}), ...(held.r2 > 0 ? { compress: held.r2 } : {}), ...(held.trim ? { trim: held.trim } : {}), ...(held.snap > 0 ? { snap: held.snap } : {}), ...(held.back > 0 ? { backFoot: true } : {}) } as Any);
  if (session.phase === 'standing') r.stand ??= t;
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
/** Where that crest was, s after the wave's stand and m, looked at from 0.6 s before on (`Plan.place.foot`). */
const crests = new Map<Plan, [number, number][]>();
/** The same crest to a hundredth of a metre. */
function crestFine(x: number, near: number): number { const z0 = crestAt(x, near); let z = z0, best = -Infinity; for (let k = -30; k <= 30; k += 1) { const y = water.surfaceAt(x, z0 + k * 0.01); if (y > best) { best = y; z = z0 + k * 0.01; } } return z; }
/** A surfer who comes to the wall as real ones do: with the wave toward the beach, a few m/s slower than its crest (`Plan.place.foot`). */
function arrive(plan: Plan, arm: string, session: Any): void {
  const p = plan.place!, x = sea.startX + WAY * p.along, z0 = crestFine(x, p.crest), seen = crests.get(plan)!, [t1, z1] = seen[0], [t2, z2] = seen[seen.length - 1], pace = (z2 - z1) / (t2 - t1);
  let z = z0; for (let k = 1; k <= 200; k += 1) { const y0 = water.surfaceAt(x, z0 + k * 0.1 - 0.1), y1 = water.surfaceAt(x, z0 + k * 0.1 + 0.1); z = z0 + k * 0.1; if (k > 5 && Math.atan((y0 - y1) / 0.2) * DEG <= p.foot!) break; }
  const top = water.sampleAt(x, water.surfaceAt(x, z), z, sample), vx = WAY * p.vx!, vz = pace - p.behind!, rx = vx - top.flowX, rz = vz - top.flowZ, turned = Math.atan2(rx, rz) - WAY * -(p.round / DEG);
  session.place({ x, z, heading: turned, speed: Math.hypot(rx, rz), phase: 'standing', followSurface: true }, water);
  const { board, rider } = session, s = water.sampleAt(x, water.surfaceAt(x, z), z, sample), v = new Vector3(vx, s.flowY + rx * s.slopeX + rz * s.slopeZ, vz), lean = (p.lean ?? 0) / DEG;
  // Into the low turn the surfer leans to the side a stick toward the wave leans to; the board rolls with the body, about its own length.
  board.place(board.position.clone(), board.orientation.clone().multiply(new Quaternion().setFromAxisAngle(new Vector3(0, 0, 1), LOW * lean)), v);
  rider.phase = 'standing'; board.attach(rider);
  if (lean) { rider.bank.angle = -LOW * lean; rider.leanAsked = -LOW * lean; rider.frame(board, false); rider.position.copy(rider.target); }
  if (E.SAY !== '0') console.log(`${plan.name}: crest ${z0.toFixed(1)} at ${pace.toFixed(2)} m/s, foot ${(z - z0).toFixed(1)} m in front, flow ${top.flowX.toFixed(1)}/${top.flowZ.toFixed(1)}, through the water ${Math.hypot(rx, rz).toFixed(1)} m/s, nose from the wave ${(-Math.atan2(rz, WAY * rx) * DEG).toFixed(0)}, bank ${(rider.bank.angle * DEG).toFixed(0)}`);
}
/** A surfer put on the wave standing (`Plan.place`). */
function put(plan: Plan, arm: string): Ride {
  const p = plan.place!, x = sea.startX + WAY * p.along, z = crestAt(x, p.crest) + p.ahead, session = new RideSession(seas[arm]) as Any, a = p.round / DEG;
  // From above 0 is along the wave (-x), + toward the wave (-z): the heading is told from +z toward +x.
  session.place({ x, z, heading: Math.atan2(WAY * Math.cos(a), -Math.sin(a)), speed: p.speed, phase: 'standing', followSurface: true }, water);
  if (p.foot !== undefined) arrive(plan, arm, session);
  if (p.tilt || p.legs) {
    const { board, rider } = session, at = board.position.clone(), v = board.velocity.clone();
    board.place(at, board.orientation.clone().multiply(new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), -(p.tilt ?? 0) / DEG)), v);
    rider.phase = 'standing'; board.attach(rider);
    if (p.legs) { rider.position.addScaledVector(rider.up, -p.legs); rider.leg.extension = -p.legs; rider.leg.rest = -p.legs; }
  }
  return { plan, arm, session, gauge: new WaveFrameGauge({ directionX: Math.sin(sea.direction), directionZ: Math.cos(sea.direction) }), hand: handOf(plan), seen: null, round: Number.NaN, trimmed: true, rows: [], after: 0, done: false, out: false, before: settle(session, plan.set) };
}
const r3 = (x: unknown): unknown => (typeof x === 'number' ? Math.round(x * 1000) / 1000 : x && typeof x === 'object' ? Object.fromEntries(Object.entries(x).map(([k, v]) => [k, r3(v)])) : x);
const wanted = E.WAVES ? E.WAVES.split(',').map(Number) : recordedWaves(DIR);
for (const n of wanted) {
  const tape = new Tape(sim, DIR, n), { head } = tape, swimmers = Object.entries(seas).filter(([arm]) => !places || (places[n]?.[arm] && plans.some((p) => !p.place && !p.from && (!p.arms || p.arms.includes(arm))))).map(([arm, options]) => ({ arm, swimmer: new Swimmer(startOf(arm), options, false), gone: false, from: places?.[n][arm][2] ?? 0, zero: Number.NaN })), rides: Ride[] = [], paddled = plans.filter((p) => !p.place && !p.from), putDown = plans.filter((p) => p.place).flatMap((plan) => Object.keys(seas).filter((arm) => !plan.arms || plan.arms.includes(arm)).map((arm) => ({ plan, arm, on: false })));
  if (!paddled.length) for (const s of swimmers) s.gone = true;
  for (let i = 0; i < head.frames.length; i += 1) {
    tape.apply(i);
    // Nobody moves the water within a step here, so the heights of its nodes are found once for all surfers (the same to the last digit, many times quicker over the steep wall).
    const over = sea.physical.withSurfaceNodeCache(() => {
    const t = sim.solver.time - head.placed;
    for (const s of swimmers) if (!s.gone && Number.isNaN(s.zero) && t >= s.from - 1e-6) { s.swimmer.place(); s.zero = t; }
    for (const r of [...rides]) if (!r.done) {
      const kids = r.hand.gaveUp || !(r.session.rider as Any).attached ? [] : plans.filter((p) => p.from?.of === r.plan.name && (!p.arms || p.arms.includes(r.arm)));
      if (kids.length && r.hand.step >= kids[0].from!.step) {
        // The trunk's ride ends here; every branch goes on from a copy of it.
        const shared = [water, sea.physical, sim, sim.solver, sea.config, r.session.board.shape] as object[];
        for (const plan of kids) { const session = forkOf(r.session, shared) as Any; rides.push({ ...r, plan, session, gauge: forkOf(r.gauge, shared), hand: new Along(plan, (plan as Any).follow, r.held, r.plan.steps[r.hand.step], t - r.stand! - STEP), rows: r.rows.slice(), before: settle(session, plan.set) }); }
        r.done = true;
      }
    }
    for (const r of rides) if (!r.done) go(r, t, false, tape);
    for (const p of putDown) if (!p.on && p.plan.place!.foot !== undefined && t >= head.stand! + p.plan.place!.t - 0.6 && i % 3 === 0) { const q = p.plan.place!, at = crests.get(p.plan) ?? []; if (!at.length || at[at.length - 1][0] < t) { at.push([t, crestFine(sea.startX + WAY * q.along, at.length ? at[at.length - 1][1] : q.crest)]); crests.set(p.plan, at); } }
    for (const p of putDown) if (!p.on && t >= head.stand! + p.plan.place!.t - 1e-6) {
      p.on = true;
      const r = put(p.plan, p.arm); r.stand = t; rides.push(r); go(r, t, false, tape);
    }
    for (const s of swimmers) if (!s.gone && !Number.isNaN(s.zero)) {
      const came = s.swimmer.step(t - s.zero);
      if (came === 'lost') { s.gone = true; const b = s.swimmer.session.board.position; appendFileSync(`${OUT}.jsonl`, `${JSON.stringify({ kind: 'lost', wave: n, arm: s.arm, t: Math.round(t * 100) / 100, kept: tape.inside(b.x, b.z), attached: s.swimmer.session.rider.attached })}\n`); continue; }
      if (came !== 'pop') continue;
      s.gone = true;
      const shared = [water, sea.physical, sim, sim.solver, sea.config, s.swimmer.session.board.shape] as object[];
      for (const plan of paddled) if (!plan.arms || plan.arms.includes(s.arm)) {
        const session = forkOf(s.swimmer.session, shared) as Any, r: Ride = { plan, arm: s.arm, session, gauge: forkOf(s.swimmer.gauge, shared), hand: handOf(plan), seen: null, round: Number.NaN, trimmed: false, rows: [], after: 0, done: false, out: false, before: settle(session, plan.set) };
        rides.push(r); go(r, t, true, tape);
      }
    }
    return swimmers.every((s) => s.gone) && putDown.every((p) => p.on) && rides.every((r) => r.done);
    });
    if (over) break;
  }
  for (const r of rides) {
    const flat = new Float32Array(r.rows.length * W); r.rows.forEach((row, k) => { flat.set(row, k * W); flat[k * W] = row[0] - head.placed - (r.stand ?? 0); });
    const bytes = new Uint8Array(flat.buffer); let left = bytes.length, at = 0; while (left > 0) { const k = writeSync(file, bytes, at, left); at += k; left -= k; }
    const zero = head.placed + (r.stand ?? 0), rows = rowsOf({ way: WAY, columns: COLUMNS, rows: r.rows.map((x) => [x[0] - zero, ...x.slice(1)]) });
    const tops = rows.length > 5 ? bottomTops(rows, WAY).map((m) => r3({ moments: m.moments, why: m.why, measures: { ...wayMeasures(trackOf(rows), m.moments), ...m.measures } })) : [];
    appendFileSync(`${OUT}.jsonl`, `${JSON.stringify({ kind: 'ride', wave: n, arm: r.arm, name: r.plan.name, plan: { ...r.plan, name: undefined }, placed: head.placed, wave0: head.stand ?? null, stand: r.stand ?? null, begins: r.hand.begins, ...(r.hand.gaveUp ? { gaveUp: true } : {}), fell: r.fell === undefined || r.stand === undefined ? null : r3(r.fell - r.stand), cause: r.cause ?? null, test: r.test ?? null, ...(r.out ? { out: true } : {}), at: written, count: r.rows.length, tops })}\n`);
    written += r.rows.length;
  }
  tape.close();
}
closeSync(file);
appendFileSync(`${OUT}.jsonl`, `${JSON.stringify({ kind: 'done', seconds: (Date.now() - began) / 1000 })}\n`);
