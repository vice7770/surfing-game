/**
 * The same hands as `ride.ts`, but in the game's own running sea (`SurfZoneRunner`), where the surfer pushes the water: one paddle and one trunk, and every branch goes on from a copy of the sea and of the surfer.
 * A branch gives the same ride as one ridden through without a cut.
 * Env: ADDRESS, SEAFILE (a kept moment of `scripts/surf-film/turnscout.ts`, before the surfer is placed), PLACED (s), SWELL, SEED, PLANS (`hand.ts`; the first plan without `from` is the trunk, no `place`), OUT (`.jsonl`, `.f32`), WAVE (a number for the tables), ALONG (m further along the wave than the game's own start), PART (`1/3`: the first of three shares of the branches).
 */
import '../../../../../scripts/stability-location';
import { appendFileSync, closeSync, openSync, readFileSync, writeFileSync, writeSync } from 'node:fs';
import { forkOf } from '../../../../../scripts/rider-copy';
import { noseNext, noseRound, wrap, type Row } from '../../../../../scripts/timing-moments';
import { SurfHand } from '../../../../../src/dev/surfHand';
import { surfZoneConfigFor } from '../../../../../src/game/PhysicalMode';
import { physicalSettingsFor } from '../../../../../src/game/SurfConditions';
import { rideLineupAlong, rideLineupOffset } from '../../../../../src/wave/SurfZoneSimulation';
import { SurfZoneRunner } from '../../../../../src/wave/SurfZoneRunner';
import { decodeSurfZoneState, encodeSurfZoneState } from '../../../../../src/wave/surfZoneState';
import { Player, type Eyes, type Plan } from './hand';
import { COLUMNS, rowOf } from './rows';
import type { Any } from './sea';
import { settle } from './settings';

const E = process.env, STEP = 1 / 60, WAY = -1, PLACED = Number(E.PLACED), swell = E.SWELL ?? 'big', seed = Number(E.SEED ?? 2);
(globalThis as Any).location = { search: readFileSync(E.ADDRESS!, 'utf8').trim() };
const conditions = { swell, tide: 'mid', wind: 'calm', time: 'midday' }, settings = physicalSettingsFor('canyon', conditions as Any, { stage: 2, compute: 'auto' } as Any), config: Any = { ...surfZoneConfigFor(settings as Any, seed, true), compute: 'cpu' };
const IDLE = { paddle: false, popUp: false, steer: 0, retry: false }, build = (): Any => new SurfZoneRunner(config, { rider: true, stance: 'regular' } as Any);
const plans = JSON.parse(readFileSync(E.PLANS!, 'utf8')) as Plan[], began = Date.now(), say = (s: string): void => console.log(`${((Date.now() - began) / 1000).toFixed(0)} s: ${s}`);
/** One surfer in one sea: `SurfHand` paddles and stands up, then the plan's hand. */
/** The ride along the wave between the two turns, a steering hand as the way-in bench's (`wall-glide/tools/second.ts`): from `from` until `until` s it keeps the nose at `to` degrees from above, the stick no further than `most`, on what it saw 0.15 s ago, in the stance `stance`; with `pace` the nose goes 8 degrees lower for each m/s the board runs slower. */
interface Follow { from: number; until?: number; to: number; most: number; stance?: string; pace?: number }
class Along extends Player {
  saw: number[] = [];
  stick = 0;
  constructor(readonly way: Follow, ...rest: ConstructorParameters<typeof Player>) { super(...rest); }
  override hold(t: number, eyes: Eyes): ReturnType<Player['hold']> {
    const held = super.hold(t, eyes), w = this.way; this.saw.push(eyes.round);
    if (t < w.from || t >= (w.until ?? Infinity)) { this.stick = held.stick; return held; }
    const old = this.saw[Math.max(0, this.saw.length - 10)], now = this.saw[Math.max(0, this.saw.length - 4)], goal = Math.max(-70, Math.min(5, w.to - (w.pace === undefined ? 0 : 8 * Math.max(0, w.pace - ((eyes as Any).pace ?? 9))))), want = Math.max(-w.most, Math.min(w.most, (goal - old - (0.25 * (now - old)) / 0.1) / 35));
    this.stick += Math.max(-0.1, Math.min(0.1, want - this.stick));
    return { ...held, stick: this.stick, l2: w.stance === 'l2' ? 1 : 0, r2: w.stance === 'r2' ? 1 : 0 };
  }
}
const playerOf = (plan: Plan, ...rest: Any[]): Player => { const w = (plan as Any).follow as Follow | undefined; return w ? new Along(w, plan, ...rest) : new Player(plan, ...rest); };
interface Ride { runner: Any; hand: Any; plan: Plan; player: Player; seen: number | null; round: number; rows: number[][]; keys: number[][]; held: Any; before?: (session: Any, since: number, held: Any) => void; fell?: number; test?: string }
const NOTHING = { stick: 0, l2: 0, r2: 0, snap: 0, trim: 0, back: 0 };
function take(r: Ride): void {
  const { hand, runner } = r, own = hand.decide.bind(hand), { session } = runner;
  hand.decide = (s: Any, water: Any) => {
    const input = own(s, water); r.held = NOTHING;
    if (s.phase !== 'standing' || !s.rider.attached) return input;
    const f = hand.frame, q = s.board.orientation, lie = [q.x, q.y, q.z, q.w] as const, above = noseRound([{ lie }] as unknown as Row[], WAY)[0], since = hand.standAt === undefined ? 0 : hand.time - hand.standAt;
    r.seen = noseNext(r.seen, lie, WAY); r.round = Number.isFinite(r.round) ? r.round + wrap(above - r.round) : above;
    const eyes: Eyes = { seen: r.seen ?? 0, round: r.round, face: f.valid ? f.faceFraction : null, ahead: f.valid ? Math.abs(f.aheadOfCrest) : null, pace: r.rows.length ? r.rows[r.rows.length - 1][COLUMNS.indexOf('through')] : 9 } as Eyes, held = r.player.hold(Math.max(0, since), eyes);
    r.held = held; r.before?.(s, since, held);
    return { ...input, steer: WAY * held.stick, ...(held.l2 > 0 ? { crouch: held.l2 } : {}), ...(held.r2 > 0 ? { compress: held.r2 } : {}), ...(held.snap > 0 ? { snap: held.snap } : {}) };
  };
  const note = hand.note.bind(hand);
  hand.note = (s: Any, input: Any) => {
    note(s, input);
    if (hand.standAt === undefined) return;
    r.rows.push(rowOf(s, runner.water, hand.time - hand.standAt, hand.frame, { ...r.held, trim: Number(input.trim ?? 0) }));
    if (hand.fellAt !== undefined && r.fell === undefined) { r.fell = hand.fellAt - hand.standAt; r.test = session.rider.fallTest ?? '?'; }
  };
}
const file = openSync(`${E.OUT}.f32`, 'w'); let written = 0;
writeFileSync(`${E.OUT}.jsonl`, `${JSON.stringify({ kind: 'sea', swell, seed, address: readFileSync(E.ADDRESS!, 'utf8').trim(), arms: { live: '' }, columns: COLUMNS, way: WAY })}\n`);
function write(r: Ride): void {
  const flat = new Float32Array(r.rows.flat()); writeSync(file, new Uint8Array(flat.buffer));
  // The hand as the film tool takes it: [s after the stand, stick, L2, R2, snap, trim], each held to the next.
  const keys: number[][] = []; for (const x of r.rows) { const at = COLUMNS.indexOf('stick'), k = [x[at], x[at + 1], x[at + 2], x[COLUMNS.indexOf('snap')]].map((v) => Math.round(v * 1e4) / 1e4); if (!keys.length || k.some((v, i) => v !== keys[keys.length - 1][i + 1])) keys.push([Math.round(Math.max(0, x[0] - 0.002) * 1e4) / 1e4, ...k]); }
  appendFileSync(`${E.OUT}.jsonl`, `${JSON.stringify({ kind: 'ride', wave: Number(E.WAVE ?? 0), arm: 'live', name: r.plan.name, plan: { ...r.plan, name: undefined }, placed: PLACED, stand: r.hand.standAt ?? null, begins: r.player.begins, fell: r.fell ?? null, test: r.test ?? null, tops: [], keys, ...(r.runner.session.rider.wallTurn?.log ? { sight: r.runner.session.rider.wallTurn.log } : {}), at: written, count: r.rows.length })}\n`);
  written += r.rows.length;
}
const done = (r: Ride): boolean => (r.fell !== undefined && r.hand.time - r.hand.standAt > r.fell + 0.05) || (r.hand.standAt !== undefined && r.hand.time - r.hand.standAt >= r.plan.ends) || (r.hand.standAt === undefined && r.hand.time > 24);
/** With REUSE=1 one surf zone for each depth of branches, for a new one costs 50 s; not yet checked against a new one for every branch. */
const spare: Any[] = [];
/** A copy of a ride in the middle of it: the sea from its state, the surfer whole. */
function branch(r: Ride, bytes: Uint8Array, plan: Plan, deep: number): Ride {
  const t0 = Date.now(), runner = (E.REUSE && spare[deep]) || (spare[deep] = build()), t1 = Date.now(); runner.simulation.importState(decodeSurfZoneState(bytes)); const t2 = Date.now();
  const old = r.runner, shared = [old.water, old.simulation, old.simulation.solver, old.config, old.session.board.shape] as object[];
  runner.session = forkOf(old.session, shared); runner.wave = old.wave; runner.lastSteer = old.lastSteer;
  for (const k of ['steepCell'] as const) runner.water[k] = old.water[k];
  // The kept state leaves the steep face's lanes out (`SteepFaceTracker`): without them a copy begins with no wall and grows a new one. They go along whole; the lanes stay the arrays the map reads.
  const was = old.simulation.steep, now0 = runner.simulation.steep;
  if (was) {
    const own = forkOf(was, []) as Any;
    for (const k of Object.keys(was)) { if (k === 'map') continue; if (k !== 'earlier' && ArrayBuffer.isView(now0[k])) now0[k].set(own[k]); else now0[k] = own[k]; }
    if (was.earlier === was.before) now0.earlier = now0.before;
  }
  const hand = new SurfHand(runner, r.hand.plan) as Any;
  for (const k of ['seen', 'sprinting', 'trimmed', 'pressed', 'standAt', 'popAt', 'frame'] as const) hand[k] = r.hand[k];
  hand.gauge = forkOf(r.hand.gauge, shared);
  const now: Ride = { ...r, runner, hand, plan, player: playerOf(plan, r.held, r.plan.steps[r.player.step], r.hand.time - r.hand.standAt), rows: r.rows.slice(), keys: [], before: settle(runner.session, plan.set) };
  if (now.player instanceof Along && r.player instanceof Along) { now.player.saw = r.player.saw.slice(); now.player.stick = r.player.stick; }
  take(now); if (E.TIMES) say(`built ${t1 - t0} ms, the sea in ${t2 - t1}, the surfer ${Date.now() - t2}`); return now;
}
const step = (r: Ride, first = false): void => { r.runner.advance(1, { ...IDLE, ...(first ? { place: r.hand.placement } : {}) }); };
/** The same surfer for the copy: `session.step` is the hand's own function while a hand is on it. */
const free = (r: Ride): void => { r.hand.release(); delete r.runner.session.step; };

const trunk0 = plans.find((p) => !p.from && !p.place)!, runner = build(), tick = (x: Any): number => Math.round(x.simulation.solver.time / STEP);
runner.simulation.importState(decodeSurfZoneState(new Uint8Array(Buffer.from(JSON.parse(readFileSync(E.SEAFILE!, 'utf8')).sea, 'base64'))));
const start = { x: runner.focus.x + rideLineupAlong(config) + WAY * Number(E.ALONG ?? 0), z: runner.focus.z - rideLineupOffset(config) };
while (tick(runner) < Math.round(PLACED / STEP) - 1) runner.advance(1, IDLE);
const hand = new SurfHand(runner, { placed: PLACED, start, hand: { keys: [] } }) as Any, trunk: Ride = { runner, hand, plan: trunk0, player: new Player(trunk0), seen: null, round: Number.NaN, rows: [], keys: [], held: NOTHING, before: settle(runner.session, trunk0.set) };
take(trunk); step(trunk, true);
const [part, parts] = (E.PART ?? '1/1').split('/').map(Number), kids = (name: string): Plan[] => plans.filter((p) => p.from?.of === name);
/** Rides a trunk; where its branches begin, each goes on from a copy (a branch may be a trunk again). */
function ride(r: Ride, deep = 0): void {
  const own = kids(r.plan.name), leaf = (p: Plan): boolean => !kids(p.name).length;
  while (!done(r)) {
    step(r);
    if (own.length && r.player.step >= own[0].from!.step) {
      // `marks` ({ ahead: [least, most] m in front of the crest, home: s after the stand the stick went home }): the branches are ridden only from a surfer who stands there; every way in tells where it stood.
      const marks = (r.plan as Any).marks as { ahead: [number, number]; home: number } | undefined;
      if (marks) {
        const at = COLUMNS.indexOf('ahead'), since = r.hand.time - r.hand.standAt, back = Math.round((since - marks.home) / STEP), { saw } = r.player as Along, m = r.rows[r.rows.length - 1][at], on = !(r.player as Any).gaveUp && m >= marks.ahead[0] && m <= marks.ahead[1];
        say(`${r.plan.name}: stick home nose ${saw[Math.max(0, saw.length - 1 - back)]?.toFixed(0)}, ${r.rows[Math.max(0, r.rows.length - 1 - back)][at].toFixed(2)} m; let go at ${since.toFixed(3)}, nose ${r.round.toFixed(0)}, ${m.toFixed(2)} m, speed ${r.rows[r.rows.length - 1][COLUMNS.indexOf('through')].toFixed(1)}, lean ${r.rows[r.rows.length - 1][COLUMNS.indexOf('bank')].toFixed(0)}${on ? ' ON THE MARKS' : ''}`);
        if (!on) { free(r); return; }
      }
      const bytes = encodeSurfZoneState(r.runner.simulation.exportState()); free(r); say(`${r.plan.name}: branches at ${(r.hand.time - r.hand.standAt).toFixed(2)} s, ${own.length} of them`);
      // A sibling named `… idle` rides on with nothing pressed and is ridden by every part: it tells when the wall comes under the board (10 deg), and `wall` hands ({ press: s the button is down before the throw, throw: s from that moment }) are told by it.
      let wall = Number.NaN;
      own.forEach((p, i) => {
        const idle = p.name.endsWith(' idle'), told = (p as Any).wall as { press: number; throw: number } | undefined;
        if (leaf(p) && !idle && i % parts !== part - 1) return;
        if (told) {
          if (!Number.isFinite(wall)) { say(`${p.name}: no wall`); return; }
          const now = r.hand.time - r.hand.standAt, press = Math.max(now + 0.03, wall + told.throw - told.press), over = Math.max(press + 0.03, wall + told.throw);
          p = { ...p, steps: [{ until: { since: press } }, { l2: [0, 0, 0.05], r2: [0, 0, 0.05], snap: 1, until: { since: over } }, { stick: [-1, 0, 0.1], snap: 1, until: { t: 1.1 } }, { stick: 0, snap: 0 }], ends: over + 1.4 } as Plan;
        }
        const b = branch(r, bytes, p, deep); ride(b, deep + 1);
        if (idle) { const at = COLUMNS.indexOf('tilt'), from = r.hand.time - r.hand.standAt, k = b.rows.findIndex((x, n) => n > r.rows.length + 3 && Math.abs(x[at]) >= 10); wall = k < 0 ? Number.NaN : from + (k - r.rows.length) * STEP; say(`${p.name}: the wall at ${wall.toFixed(3)}, tilts ${b.rows.slice(r.rows.length).filter((_, n) => n % 6 === 0).map((x) => x[at].toFixed(0)).join(' ')}`); }
      });
      return;
    }
  }
  r.hand.release(); write(r); const s = r.rows[r.rows.length - 1]; say(`${r.plan.name}: stand ${r.hand.standAt?.toFixed(3)}, ${r.fell === undefined ? 'up' : `fell ${r.fell.toFixed(2)}`} ${r.test ?? ''}, at ${s?.slice(2, 5).map((x) => x.toFixed(6))}`);
}
ride(trunk);
closeSync(file); appendFileSync(`${E.OUT}.jsonl`, `${JSON.stringify({ kind: 'done', seconds: (Date.now() - began) / 1000 })}\n`);
