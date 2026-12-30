/**
 * The second low turn (brief of 30 December): on a recorded sea every plain hand rides its first turn; whenever its surfer stands near the crest and part of the way up the face with the nose below along the wave, copies of that surfer go into a second low turn,
 * from it the button at three headings, from each the throw after three waits. Copies of copies: what two hands share is ridden once.
 * GRID with `lets` (s): how a surfer comes back to the steep wall. The second low turn is let go after each of those times (`backs`: then a short stick the other way for so many s), nothing is pressed any more, and as the crest is `foot` m away the arrival is told: lean, deck, heading, speed, how fast the crest gains, and how steep the wall
 * stands beside the surfer from then to 0.7 s later. `rests` (s): the stance is let go so long after the stick (without it the stance is kept); `weights`: where the weight stands along the board in the second low turn, -1 on the tail, +1 on the nose; `still` (1): whoever meets the crest with the stick still over is told too; `far` (m): only from so far in front of the crest on; `follow` (s): so long after the arrival. An arrival less than `corner` m along the wave is only told, not followed. Whoever arrives upright gets a copy with the Snap: the button as the water under the board passes 10 degrees, the throws of `waits`.
 * ENTRIES (json: a list of `{ name, wave, hand, T, stance, let }`) with such a GRID: only those are ridden, and each is written down as a plan of `../../top-turn/tools/ride.ts` (`<OUT>-<name>.json`): every key by the clock from the stand to `foot` in front of the crest and on, with a step that begins 1 s before that arrival.
 * PLANS (json: wave -> list of { hand, T, stance, drop, tb, tt }) rides whole hands by the clock instead of the grid: the test with a person's fingers, every time a little off.
 * Env: SEA, WAVES, HANDS (json: plans of `hand.ts`, the first turns), SWITCHES, ADDRESS, OUT (`.jsonl` a line a hand, `.f32` the rows of those that came round, from a second before the second turn on), GRID (json, see `G`), KEEP (1: rows of all).
 */
import { appendFileSync, closeSync, openSync, readFileSync, writeFileSync, writeSync } from 'node:fs';
import { forkOf } from '../../../../../scripts/rider-copy';
import { withExtra } from '../../../../../scripts/stability-address';
import { bottomTops, noseNext, noseRound, wrap, type Row } from '../../../../../scripts/timing-moments';
import { rowsOf } from '../../../../../scripts/timing-stored';
import { recordedWaves } from '../../recorded-sea/seaRecord';
import { Player, type Eyes, type Held, type Plan, type Step } from '../../top-turn/tools/hand';
import { STEP, Player as Tape, optionsOf, seaOf, type Any } from '../../top-turn/tools/sea';
import { COLUMNS, rowOf } from '../../top-turn/tools/rows';
import { Swimmer } from '../../top-turn/tools/swim';

const E = process.env, DIR = E.SEA!, OUT = E.OUT!, WAY = -1, info = JSON.parse(readFileSync(`${DIR}/sea.json`, 'utf8')) as Any, address = readFileSync(E.ADDRESS!, 'utf8').trim(), began = Date.now();
const G = { from: 3.25, to: 7.5, each: 0.5, shift: 0, near: 8, up: 0.25, below: -20, sticks: [0.5, 0.75, 1], stances: ['l2', 'r2', ''], buttons: [-40, -25, -10], waits: [0.3, 0.4, 0.5], throws: [-1], trims: [0], press: [1], hold: [0], drops: [0], least: 0.05, along: -99, lets: [], backs: [0], foot: 4.5, corner: -99, rests: [], weights: [0], still: 0, far: -99, follow: 2, pace: 0, low: -110, high: 9, after: 1.7, long: 2.4, ...(JSON.parse(E.GRID ?? '{}') as Any) };
interface Whole { hand: string; T: number; stance: string; drop: number; tb: number; tt: number }
const PLANS = E.PLANS ? JSON.parse(readFileSync(E.PLANS, 'utf8')) as Record<string, Whole[]> : undefined;
const hands = JSON.parse(readFileSync(E.HANDS!, 'utf8')) as Plan[], options = optionsOf(withExtra(address, E.SWITCHES!), info.swell, info.seed), sea = seaOf(address, info.swell, info.seed), { sim, water } = sea, I = Object.fromEntries(COLUMNS.map((c: string, i: number) => [c, i])) as Record<string, number>, W = COLUMNS.length;
writeFileSync(`${OUT}.jsonl`, `${JSON.stringify({ kind: 'sea', swell: info.swell, seed: info.seed, switches: E.SWITCHES, grid: G, columns: COLUMNS, way: WAY })}\n`);
const file = openSync(`${OUT}.f32`, 'w'); let written = 0, leaves = 0;
interface Tag { hand: string; T?: number; stick?: number; stance?: string; drop?: number; button?: number; press?: number; keep?: number; wait?: number; trim?: number; over?: number; tb?: number; tt?: number; let?: number; back?: number; tl?: number; rest?: number; still?: number; weight?: number }
/** An arrival at the wall: told once the wall beside the surfer is known for 0.7 s and the ride is over. */
interface Arrival { n: Node; t: number; x: number; vx: number; walls: number[]; halves: number[]; line: Any; upright: boolean; pressed: boolean }
interface Node { kind: 'trunk' | 'drop' | 'low' | 'go' | 'button' | 'leaf'; tag: Tag; came?: Arrival; born: number; session: Any; gauge: Any; hand: Player; held: Held; seen: number | null; round: number; rows: number[][]; fell?: number; cause?: string; after: number; done: boolean; asked: Set<number>; whole?: Whole[] }
/** The ride along the wave between the two turns: from `from` s on the hand keeps the nose at `to` degrees from above with a stick no further than `most`, on what it saw 0.15 s ago, in the stance `stance`. */
interface Follow { from: number; to: number; most: number; stance?: string; /** Instead of one heading: the height on the face to stay at; the nose goes 80 degrees further up for each whole face the surfer is under it, from `to`. */ high?: number; /** The nose goes 8 degrees lower for each m/s the board runs slower than this through the water. */ pace?: number }
class Along extends Player {
  private readonly saw: number[] = [];
  private stick = 0;
  constructor(plan: Plan, private readonly way?: Follow) { super(plan); }
  override hold(t: number, eyes: Eyes): Held {
    const held = super.hold(t, eyes), w = this.way;
    this.saw.push(eyes.round);
    if (!w || t < w.from) { this.stick = held.stick; return held; }
    const old = this.saw[Math.max(0, this.saw.length - 10)], now = this.saw[Math.max(0, this.saw.length - 4)], turning = (now - old) / 0.1, goal = Math.max(-70, Math.min(5, w.to + (w.high === undefined ? 0 : 80 * (w.high - (eyes.face ?? w.high))) - (w.pace === undefined ? 0 : 8 * Math.max(0, w.pace - ((eyes as Any).pace ?? 9))))), want = Math.max(-w.most, Math.min(w.most, (goal - old - 0.25 * turning) / 35));
    this.stick += Math.max(-0.1, Math.min(0.1, want - this.stick));
    return { ...held, stick: this.stick, l2: w.stance === 'l2' ? Math.min(1, held.l2 + 1) : 0, r2: w.stance === 'r2' ? Math.min(1, held.r2 + 1) : 0 };
  }
}
const plan = (steps: Step[]): Plan => ({ name: '', steps, ends: 99 });
const NONE: Held = { stick: 0, l2: 0, r2: 0, snap: 0, trim: 0, back: 0 } as Held;
let shared: object[] = [];
const kid = (n: Node, kind: Node['kind'], tag: Tag, steps: Step[], since: number): Node => ({ ...n, kind, tag, born: since, session: forkOf(n.session, shared), gauge: forkOf(n.gauge, shared), hand: new Player(plan(steps), n.held), rows: n.rows.slice(), done: false, asked: new Set(), came: undefined });
const g = (r: number[], c: string): number => r[I[c]];

function step(n: Node, since: number, pop: boolean, tape: Tape): void {
  const { session } = n, { board } = session, f = n.gauge.update(water, board.centerOfMass, board.velocity, STEP, 55);
  let held = NONE;
  if (session.phase === 'standing') {
    const q = board.orientation, lie = [q.x, q.y, q.z, q.w] as const, above = noseRound([{ lie }] as unknown as Row[], WAY)[0];
    n.seen = noseNext(n.seen, lie, WAY); n.round = Number.isFinite(n.round) ? n.round + wrap(above - n.round) : above;
    const eyes: Eyes = { seen: n.seen ?? 0, round: n.round, face: f.valid ? f.faceFraction : null, ahead: f.valid ? Math.abs(f.aheadOfCrest) : null, load: 1, pace: n.rows.length ? g(n.rows[n.rows.length - 1], 'through') : 9 } as Eyes;
    held = n.hand.hold(Math.max(0, n.kind === 'trunk' ? since : since - n.born), eyes);
  }
  session.step(STEP, water, { paddle: false, sprint: false, popUp: pop, steer: WAY * held.stick, ...(held.l2 > 0 ? { crouch: held.l2 } : {}), ...(held.r2 > 0 ? { compress: held.r2 } : {}), ...(held.trim ? { trim: held.trim } : {}), ...(held.snap > 0 ? { snap: held.snap } : {}), ...(held.back > 0 ? { backFoot: true } : {}) } as Any);
  const c = board.centerOfMass;
  if (!tape.inside(c.x, c.z)) { n.done = true; n.cause = 'left the water kept'; return; }
  n.held = held; n.rows.push(rowOf(session, water, since, f, held));
  if (!session.rider.attached && n.fell === undefined) { n.fell = since; n.cause = session.separation ?? '?'; }
  if (n.fell !== undefined && (n.after += 1) > 3) n.done = true;
}
/** The wave's face at `x`, looked for round `z`: its steepest metre from the crest down (deg, as `faces.ts` reads it), its height (m), and its steepest half metre. */
function wallAt(x: number, z: number, tape: Tape): [number, number, number] {
  const y: number[] = [], dz = 0.25; for (let k = 0; k < 120; k += 1) y.push(tape.inside(x, z - 12 + k * dz, 0) ? water.surfaceAt(x, z - 12 + k * dz) : Number.NaN);
  let c = -1; for (let k = 0; k < y.length; k += 1) if (Number.isFinite(y[k]) && (c < 0 || y[k] > y[c])) c = k;
  if (c < 0) return [Number.NaN, Number.NaN, Number.NaN];
  let low = c; for (let k = c; k < Math.min(y.length, c + 60) && Number.isFinite(y[k]); k += 1) if (y[k] < y[low]) low = k;
  let steep = 0, half = 0; for (let k = c; k < low - 1; k += 1) { half = Math.max(half, (y[k] - y[k + 2]) / (2 * dz)); if (k < low - 3) steep = Math.max(steep, (y[k] - y[k + 4]) / (4 * dz)); }
  return [(Math.atan(steep) * 180) / Math.PI, y[c] - y[low], (Math.atan(half) * 180) / Math.PI];
}
const slopeUnder = (r: number[]): number => (Math.atan(Math.hypot(g(r, 'slopeX'), g(r, 'slopeZ'))) * 180) / Math.PI;
interface Entry { name: string; wave: number; hand: string; T: number; stance: string; let: number }
const ENTRIES = E.ENTRIES ? (JSON.parse(readFileSync(E.ENTRIES, 'utf8')) as Entry[]) : undefined;
/** ONLY (json: a list of `{ wave, hand, T, stance }`): only these second low turns are begun, with every let-go of the grid. */
const ONLY = E.ONLY ? (JSON.parse(readFileSync(E.ONLY, 'utf8')) as Entry[]) : undefined;
/** `let` 9: the stick held to the crest (`still`). */
const listed = (wave: number, tag: Tag, L?: number): Entry | undefined => ENTRIES?.find((e) => e.wave === wave && e.hand === tag.hand && Math.abs(e.T - tag.T!) < 0.03 && e.stance === tag.stance && (L === undefined || Math.abs(e.let - L) < 1e-6 || (e.let === 9 && tag.still === 1)));
/** The keys of a ride as a plan by the clock. */
function writeDown(a: Arrival, e: Entry): void {
  const R = a.n.rows, steps: Any[] = [], begin = a.t - 1; let last = ''; let enter = -1;
  for (const r of R) {
    const t = g(r, 't'), keys = [g(r, 'stick'), g(r, 'l2'), g(r, 'r2')], now = keys.join(), cut = enter < 0 && t >= begin - 1e-6;
    if (now === last && !cut) continue;
    if (steps.length) steps[steps.length - 1].until = { since: Math.round((t - 0.5 / 60) * 1e5) / 1e5 };
    if (cut) enter = steps.length;
    steps.push({ stick: [keys[0], 0, 0.001], l2: [keys[1], 0, 0.001], r2: [keys[2], 0, 0.001] }); last = now;
  }
  const at = R.find((r) => g(r, 't') >= a.t - 1e-6)!;
  writeFileSync(`${OUT}-${e.name}.json`, JSON.stringify([{ name: e.name, steps, ends: 13, trims: false }]));
  appendFileSync(`${OUT}.jsonl`, `${JSON.stringify({ kind: 'entry', ...e, step: enter, steps: steps.length, arrives: a.t, check: Object.fromEntries(['t', 'x', 'z', 'y', 'through', 'bank', 'roll', 'vx', 'vz'].map((c) => [c, g(at, c)])) })}\n`);
}
const r2 = (x: Any): Any => (typeof x === 'number' ? (Number.isFinite(x) ? Math.round(x * 1000) / 1000 : null) : x);
let open: Arrival[] = [], late = 0, gone0 = 0;
/** What came of an arrival with no button and no stick: when the water under the board passed 10, 20 and 39 degrees while the feet held, and the fall. */
function arrived(a: Arrival): void {
  const R = a.n.rows.filter((r) => g(r, 't') >= a.t - 1e-6 && (a.n.fell === undefined || g(r, 't') < a.n.fell - 1e-6)), when = (deg: number): number | null => { const r = R.find((q) => slopeUnder(q) >= deg); return r ? g(r, 't') - a.t : null; };
  const chosen = listed(a.line.wave, a.line, a.line.let); if (chosen) writeDown(a, chosen);
  // The second low turn in numbers, from its beginning to the arrival: how fast and how far in front it begins, how long the crest leaves it, how far the nose and the way come round, the turning (deg/s over a quarter of a second) and the pull of the way (g) at their most, the lean, and what speed is left.
  const Q = a.n.rows.filter((r) => g(r, 't') >= a.line.T - 1e-6 && g(r, 't') <= a.t + 1e-6), nose = (r: number[]): number => noseRound([{ lie: [g(r, 'qx'), g(r, 'qy'), g(r, 'qz'), g(r, 'qw')] }] as unknown as Row[], WAY)[0], way = (r: number[]): number => (Math.atan2(-g(r, 'vz'), -g(r, 'vx')) * 180) / Math.PI;
  const turn: Any = {};
  if (Q.length > 16) {
    const f0 = Q[0], z = Q[Q.length - 1]; let rate = 0, pull = 0, at = 0; for (let i = 15; i < Q.length; i += 1) { const w = wrap(nose(Q[i]) - nose(Q[i - 15])) / 0.25, v = Math.hypot(g(Q[i - 7], 'vx'), g(Q[i - 7], 'vz')), u = (wrap(way(Q[i]) - way(Q[i - 15])) / 0.25 / 180) * Math.PI * v / 9.81; if (w > rate) { rate = w; at = g(Q[i - 7], 't') - g(f0, 't'); } pull = Math.max(pull, u); }
    Object.assign(turn, { secs: a.t - a.line.T, ahead0: g(f0, 'ahead'), through0: g(f0, 'through'), ground0: Math.hypot(g(f0, 'vx'), g(f0, 'vz')), nose0: nose(f0), way0: way(f0), nose1: nose(z), way1: way(z), rate, rateAt: at, pull, leanMost: Math.min(...Q.map((r) => g(r, 'bank'))), loadMost: Math.max(...Q.map((r) => g(r, 'load')).filter(Number.isFinite)), slowest: Math.min(...Q.map((r) => g(r, 'through'))), reserve: Math.min(...Q.map((r) => g(r, 'reserve'))) });
    // Split where the body lies 30 deg over into the wave: the way into the lean before it, the turn itself after it.
    const k30 = Q.findIndex((r) => g(r, 'bank') <= -30), part = (i0: number, i1: number, name: string): void => { if (i1 - i0 < 6) return; const X = Q.slice(i0, i1 + 1), s = g(X[X.length - 1], 't') - g(X[0], 't'), m = (f: (r: number[]) => number): number => X.reduce((u, r) => u + f(r), 0) / X.length, w = wrap(way(X[X.length - 1]) - way(X[0])), v = m((r) => Math.hypot(g(r, 'vx'), g(r, 'vz'))); Object.assign(turn, { [`${name}Secs`]: s, [`${name}Nose`]: wrap(nose(X[X.length - 1]) - nose(X[0])), [`${name}Way`]: w, [`${name}Pull`]: ((w / s / 180) * Math.PI * v) / 9.81, [`${name}Lean`]: m((r) => g(r, 'bank')), [`${name}Deck`]: m((r) => g(r, 'roll')), [`${name}Through`]: m((r) => g(r, 'through')), [`${name}Load`]: m((r) => g(r, 'load')), [`${name}Crest`]: m((r) => g(r, 'crest')) }); };
    if (k30 >= 0) { Object.assign(turn, { to30: g(Q[k30], 't') - g(f0, 't'), ahead30: g(Q[k30], 'ahead'), nose30: nose(Q[k30]), through30: g(Q[k30], 'through') }); part(0, k30, 'in'); part(k30, Q.length - 1, 'on'); } else part(0, Q.length - 1, 'in');
    const k15 = Q.findIndex((r) => g(r, 'bank') <= -15); if (k15 >= 0) turn.to15 = g(Q[k15], 't') - g(f0, 't');
    for (const k of Object.keys(turn)) turn[k] = r2(turn[k]);
  }
  const line: Any = { ...a.line, turn, walls: a.walls.map((x) => (Number.isFinite(x) ? Math.round(x) : null)), halves: a.halves.map((x) => (Number.isFinite(x) ? Math.round(x) : null)), pass10: when(10), pass20: when(20), pass39: when(39), most: R.length ? Math.max(...R.map(slopeUnder).filter(Number.isFinite)) : null, highest: R.length ? Math.max(...R.map((r) => g(r, 'face')).filter(Number.isFinite)) : null, fell: a.n.fell === undefined ? null : a.n.fell - a.t, cause: a.n.cause ?? null, until: R.length ? g(R[R.length - 1], 't') - a.t : 0 };
  for (const k of Object.keys(line)) if (typeof line[k] === 'number') line[k] = r2(line[k]);
  appendFileSync(`${OUT}.jsonl`, `${JSON.stringify(line)}\n`);
}
/** What a hand brought, from its rows. */
function tell(n: Node, wave: number): void {
  leaves += 1;
  const R = n.rows, t = R.map((r) => g(r, 't')), T = n.tag.T!, cut = Math.max(0, t.findIndex((x) => x >= T - 1)), rows = rowsOf({ way: WAY, columns: COLUMNS, rows: R.slice(cut) } as Any) as Row[], end = n.fell === undefined ? R.length : Math.max(1, t.findIndex((x) => x >= n.fell! - 1e-6));
  const round: number[] = []; for (const r of R.slice(0, end)) { const a = noseRound([{ lie: [g(r, 'qx'), g(r, 'qy'), g(r, 'qz'), g(r, 'qw')] }] as unknown as Row[], WAY)[0], last = round[round.length - 1]; round.push(last === undefined ? a : last + wrap(a - last)); }
  const b = Math.max(0, t.findIndex((x) => x >= n.tag.tb! - 1e-6)); let k = b; for (let i = b; i < Math.min(end, b + 90); i += 1) if (round[i] > round[k]) k = i;
  const back = (to: number): number | null => { for (let i = k; i < end; i += 1) if (round[i] <= to) { let s = 0; for (let j = k; j <= i; j += 1) s += g(R[j], 'load'); return s / (i - k + 1) >= 0.35 ? t[i] - t[k] : null; } return null; };
  const tops = rows.length > 5 ? bottomTops(rows, WAY) : [], tops2 = tops.filter((m) => m.moments.T1 ? m.moments.T1.t > n.tag.tb! - 0.05 : (m.moments.C0?.t ?? 0) > T - 0.3), m = tops2[0], M = m?.measures ?? {}, mo = m?.moments ?? {}, at = (x: number | undefined): number[] | undefined => (x === undefined ? undefined : R[Math.min(R.length - 1, Math.max(0, t.findIndex((y) => y >= x - 1e-6)))]);
  const iT = Math.max(0, t.findIndex((x) => x >= T - 1e-6)), s = R[iT], c0 = at(mo.C0?.t), t1 = at(mo.T1?.t), most = (c: string, a: number, z: number): number => { let best = -Infinity; for (let i = a; i < z; i += 1) best = Math.max(best, g(R[i], c)); return best; };
  let rate = 0; for (let i = b + 6; i < end; i += 1) { const v = (r: number[]): number[] => [2 * (g(r, 'qx') * g(r, 'qz') + g(r, 'qw') * g(r, 'qy')), 2 * (g(r, 'qy') * g(r, 'qz') - g(r, 'qw') * g(r, 'qx')), 1 - 2 * (g(r, 'qx') ** 2 + g(r, 'qy') ** 2)], p = v(R[i - 6]), q = v(R[i]); rate = Math.max(rate, (Math.acos(Math.min(1, p[0] * q[0] + p[1] * q[1] + p[2] * q[2])) * 180) / Math.PI / 0.1); }
  // How the wave meets the surfer: when the water under them passes 10 and 20 degrees after the second turn has begun, how fast the crest gains on them, where the nose points then, the lean; and where the nose passes the wave's line.
  const slopeOf = (q: number[]): number => (Math.atan(Math.hypot(g(q, 'slopeX'), g(q, 'slopeZ'))) * 180) / Math.PI, meets = (deg: number): Any => { for (let i = Math.max(1, iT); i < end; i += 1) if (slopeOf(R[i]) >= deg && (i === iT || slopeOf(R[i - 1]) < deg)) return { t: r2(t[i]), gain: r2(g(R[i], 'crest') - g(R[i], 'vz')), nose: r2(round[i]), ahead: r2(g(R[i], 'ahead')), lean: r2(g(R[i], 'bank')), face: r2(g(R[i], 'face')) }; return null; };
  let level: Any = null; for (let i = Math.max(1, iT); i < end; i += 1) if (round[i] >= 0 && round[i - 1] < 0) { level = { t: r2(t[i]), ahead: r2(g(R[i], 'ahead')), face: r2(g(R[i], 'face')), slope: r2(slopeOf(R[i])), gain: r2(g(R[i], 'crest') - g(R[i], 'vz')) }; break; }
  const o: Any = { wave, meets10: meets(10), meets20: meets(20), level, ...n.tag, at: { ahead: g(s, 'ahead'), face: g(s, 'face'), high: g(s, 'faceHeight'), round: round[Math.min(iT, round.length - 1)], ground: Math.hypot(g(s, 'vx'), g(s, 'vz')), through: g(s, 'through'), reserve: g(s, 'reserve') },
    above: round[k], aboveAt: t[k], a0: back(0), a20: back(-20), a45: back(-45), fell: n.fell ?? null, cause: n.cause ?? null, ended: t[t.length - 1],
    seen: mo.T1?.angle ?? M.noseUp ?? null, T1: mo.T1?.t ?? null, s0: M['T1-T3'] ?? null, s45: M['T1-T5'] ?? null, stops: M['T1-T6'] ?? null, foot: mo.B0 && mo.C0 ? mo.C0.t - mo.B0.t : null, up: M['C0-T1'] ?? null, rise: M.rise ?? null, climbed: M.climbed ?? null, why: m ? undefined : 'no climb', rate,
    push: c0 ? most('load', iT, Math.min(end, R.indexOf(c0) + 18)) : most('load', iT, end), footSpeed: c0 ? g(c0, 'through') : null, closing: c0 ? g(c0, 'crest') - g(c0, 'vz') : null, topFace: t1 ? g(t1, 'face') : g(R[Math.min(k, R.length - 1)], 'face'), topSpeed: t1 ? g(t1, 'through') : null, topSlope: (Math.atan(Math.hypot(g(R[k], 'slopeX'), g(R[k], 'slopeZ'))) * 180) / Math.PI };
  for (const key of Object.keys(o)) if (!['meets10', 'meets20', 'level'].includes(key)) o[key] = key === 'at' ? Object.fromEntries(Object.entries(o.at).map(([a, x]) => [a, r2(x)])) : r2(o[key]);
  if (E.KEEP === '1' || o.a20 !== null || (o.s45 !== null && o.seen >= 25)) {
    const flat = new Float32Array((R.length - cut) * W); R.slice(cut).forEach((row, j) => { flat.set(row, j * W); });
    const bytes = new Uint8Array(flat.buffer); let left = bytes.length, a = 0; while (left > 0) { const w = writeSync(file, bytes, a, left); a += w; left -= w; }
    o.rowsAt = written; o.count = R.length - cut; written += R.length - cut;
  }
  appendFileSync(`${OUT}.jsonl`, `${JSON.stringify({ kind: 'hand', ...o })}\n`);
}
for (const n of E.WAVES ? E.WAVES.split(',').map(Number) : recordedWaves(DIR)) {
  const tape = new Tape(sim, DIR, n), { head } = tape, swimmer = new Swimmer(sea, options, false); let nodes: Node[] = [], stand: number | null = null, starts = 0, most = 0, gone = false;
  for (let i = 0; i < head.frames.length; i += 1) {
    tape.apply(i);
    if (i === 0) swimmer.place();
    const t = sim.solver.time - head.placed;
    if (!gone) {
      const came = swimmer.step(t);
      if (came === 'lost') throw new Error(`wave ${n}: the paddler was lost`);
      if (came === 'pop') { gone = true; shared = [water, sea.physical, sim, sim.solver, sea.config, swimmer.session.board.shape] as object[];
        for (const h of hands) { const x: Node = { kind: 'trunk', tag: { hand: h.name }, born: 0, session: forkOf(swimmer.session, shared), gauge: forkOf(swimmer.gauge, shared), hand: new Along(h, (h as Any).follow), held: NONE, seen: null, round: Number.NaN, rows: [], after: 0, done: false, asked: new Set() }; nodes.push(x); step(x, -1, true, tape); } continue; }
    }
    if (!nodes.length) continue;
    const since = stand === null ? -1 : t - stand, more: Node[] = [];
    for (const x of nodes) {
      if (x.done) continue;
      step(x, since, false, tape);
      if (x.done || x.fell !== undefined || since < 0) continue;
      const last = x.rows[x.rows.length - 1], rel = since - x.born;
      if (PLANS) {
        // By the clock: the trunk splits at every T, the low turn at every press, the press at every throw.
        const mine = x.whole ?? (PLANS[String(n)] ?? []).filter((w) => w.hand === x.tag.hand), key = x.kind === 'trunk' ? 'T' : x.kind === 'low' ? 'tb' : 'tt';
        if (x.kind === 'leaf') { if (rel >= G.after) x.done = true; continue; }
        const due = mine.filter((w) => w[key] <= since + 1e-6 && !x.asked.has(mine.indexOf(w)));
        for (const w of due) x.asked.add(mine.indexOf(w));
        const groups = new Map<string, Whole[]>(); for (const w of due) { const k = x.kind === 'trunk' ? `${w.T}|${w.stance}|${w.drop}` : String(w[key]); groups.set(k, [...(groups.get(k) ?? []), w]); }
        for (const group of groups.values()) {
          const w = group[0]; let k: Node;
          if (x.kind === 'trunk') { starts += 1; k = kid(x, 'low', { hand: x.tag.hand, T: since, stick: 1, stance: w.stance, drop: w.drop, pT: w.T } as Tag, [...(w.drop ? [{ stick: [-0.7, 0, 0.15] as [number, number, number], until: { t: w.drop } }] : []), { stick: [1, 0, 0.1], l2: [w.stance === 'l2' ? 1 : 0, 0, 0.1], r2: [w.stance === 'r2' ? 1 : 0, 0, 0.1] }], since); }
          else if (x.kind === 'low') k = kid(x, 'button', { ...x.tag, press: 1, keep: 0, button: Math.round(x.round), tb: since, pb: w.tb } as Tag, [{ snap: [1, 0, 0.0167], l2: [0, 0, 0.05], r2: [0, 0, 0.05] }], since);
          else k = kid(x, 'leaf', { ...x.tag, wait: rel, over: -1, trim: 0, tt: since, pt: w.tt } as Tag, [{ stick: [-1, 0, 0.1], until: { t: 1.1 } }, { stick: 0, snap: 0, trim: 0 }], since);
          k.whole = group; more.push(k);
        }
        if (x.asked.size === mine.length) x.done = true;
        continue;
      }
      if (x.kind === 'trunk') {
        const q = Math.round((since - G.from - G.shift) / G.each), near = Math.abs(g(last, 'ahead'));
        if (q >= 0 && !x.asked.has(q) && since >= G.from + G.shift + q * G.each - 1e-6) { x.asked.add(q); appendFileSync(`${OUT}.jsonl`, `${JSON.stringify({ kind: 'state', wave: n, hand: x.tag.hand, t: r2(since), along: r2(sea.startX - g(last, 'x')), speedAlong: r2(-g(last, 'vx')), ahead: r2(g(last, 'ahead')), face: r2(g(last, 'face')), high: r2(g(last, 'faceHeight')), round: r2(x.round), ground: r2(Math.hypot(g(last, 'vx'), g(last, 'vz'))), through: r2(g(last, 'through')), slope: r2((Math.atan(Math.hypot(g(last, 'slopeX'), g(last, 'slopeZ'))) * 180) / Math.PI), reserve: r2(g(last, 'reserve')) })}\n`);
          if (since <= G.to && sea.startX - g(last, 'x') >= G.along && near <= G.near && g(last, 'ahead') >= G.far && g(last, 'face') >= G.up && g(last, 'face') <= G.high && g(last, 'through') >= G.pace && x.round <= G.below && x.round > G.low && g(last, 'reserve') > 0.05) { starts += 1;
            for (const drop of G.drops) for (const stick of G.sticks) for (const stance of G.stances) for (const weight of G.weights) if ((!ENTRIES || listed(n, { hand: x.tag.hand, T: since, stance })) && (!ONLY || ONLY.some((e) => e.wave === n && e.hand === x.tag.hand && Math.abs(e.T - since) < 0.03 && e.stance === stance))) more.push(kid(x, 'low', { hand: x.tag.hand, T: since, stick, stance, drop, ...(weight ? { weight } : {}) }, [...(drop ? [{ stick: [-0.7, 0, 0.15] as [number, number, number], until: { t: drop } }] : []), { stick: [stick, 0, 0.1], ...(weight ? { trim: [weight, 0, 0.1] as [number, number, number] } : {}), l2: [stance === 'l2' ? 1 : 0, 0, 0.1], r2: [stance === 'r2' ? 1 : 0, 0, 0.1] }], since)); } }
        if (since > G.to) x.done = true;
      } else if (x.kind === 'low' && G.lets.length) {
        const ahead = Math.abs(g(last, 'ahead'));
        G.lets.forEach((L: number, j: number) => { if (x.asked.has(j) || rel < L - 1e-6) return; x.asked.add(j); if (ahead <= G.foot || (ENTRIES && !listed(n, x.tag, L))) return;
          for (const back of G.backs) for (const rest of (G.rests.length ? G.rests : [undefined]) as (number | undefined)[]) gone0 += more.push(kid(x, 'go', { ...x.tag, let: L, back, tl: since, ...(rest === undefined ? {} : { rest }) }, [...(back ? [{ stick: [-0.7, 0, 0.1] as [number, number, number], until: { t: back } }] : []), { stick: [0, 0, 0.1], ...(x.tag.weight ? { trim: [0, 0, 0.1] as [number, number, number] } : {}), ...(rest === undefined ? {} : { l2: [0, rest, 0.1] as [number, number, number], r2: [0, rest, 0.1] as [number, number, number] }) }], since)) > 0 ? 1 : 0; });
        if (G.still && ahead <= G.foot) { x.kind = 'go'; x.tag = { ...x.tag, let: r2(rel), tl: since, still: 1 }; } else if (x.asked.size === G.lets.length || ahead <= G.foot) x.done = true;
      } else if (x.kind === 'go') {
        const ahead = Math.abs(g(last, 'ahead'));
        if (!x.came && ahead <= G.foot) {
          const [steep, high, half] = wallAt(g(last, 'x'), g(last, 'z'), tape), upright = Math.abs(g(last, 'roll')) <= 15 && Math.abs(g(last, 'bank')) <= 20, up = 2 * (g(last, 'qy') * g(last, 'qz') - g(last, 'qw') * g(last, 'qx'));
          x.came = { n: x, t: since, x: g(last, 'x'), vx: g(last, 'vx'), walls: [steep], halves: [half], upright, pressed: false, line: { kind: 'arrival', wave: n, ...x.tag, t: since, along: sea.startX - g(last, 'x'), ahead, gain: g(last, 'crest') - g(last, 'vz'), through: g(last, 'through'), speedAlong: -g(last, 'vx'), round: x.round, nose: (Math.asin(Math.max(-1, Math.min(1, up))) * 180) / Math.PI, lean: g(last, 'bank'), roll: g(last, 'roll'), rail: g(last, 'rail'), reserve: g(last, 'reserve'), load: g(last, 'load'), face: g(last, 'face'), high, slope: slopeUnder(last), tail: g(last, 'tailUnder'), upright } };
          open.push(x.came);
        }
        if (x.came && !x.done && x.came.line.along >= G.corner && x.came.upright && !x.came.pressed && G.press[0] && slopeUnder(last) >= 10) { x.came.pressed = true; more.push(kid(x, 'button', { ...x.tag, button: 0, press: 1, keep: 0, tb: since }, [{ snap: [1, 0, 0.0167], l2: [0, 0, 0.05], r2: [0, 0, 0.05] }], since)); }
        if (x.came && x.came.line.along < G.corner) { x.done = true; x.cause = 'not followed'; }
        if (x.came ? since >= x.came.t + G.follow : (x.tag.still ? false : rel > G.long) || ahead > 24) { x.done = true; if (!x.came) late += 1; }
      } else if (x.kind === 'low') {
        G.buttons.forEach((at: number, j: number) => { if (!x.asked.has(j) && x.round >= at && rel >= (x.tag.drop ? x.tag.drop + 0.25 : 0)) { x.asked.add(j); if (j + 1 < G.buttons.length && x.round >= G.buttons[j + 1]) return; for (const press of G.press) for (const keep of G.hold) { if (keep && !x.tag.stance) continue; more.push(kid(x, 'button', { ...x.tag, button: at, press, keep, tb: since }, [{ ...(press ? { snap: [press, 0, 0.0167] as [number, number, number] } : {}), ...(keep ? {} : { l2: [0, 0, 0.05] as [number, number, number], r2: [0, 0, 0.05] as [number, number, number] }) }], since)); } } });
        if (x.asked.size === G.buttons.length || rel > G.long) x.done = true;
      } else if (x.kind === 'button') {
        G.waits.forEach((w: number, j: number) => { if (!x.asked.has(j) && rel >= w - 1e-6) { x.asked.add(j); for (const over of G.throws) for (const trim of G.trims) more.push(kid(x, 'leaf', { ...x.tag, wait: w, over, trim, tt: since }, [{ stick: [over, 0, 0.1], ...(trim ? { trim: [trim, 0, 0.1] as [number, number, number] } : {}), until: { t: 1.1 } }, { stick: 0, snap: 0, trim: 0 }], since)); } });
        if (x.asked.size === G.waits.length) x.done = true;
      } else if (rel >= G.after) x.done = true;
    }
    for (const a of open) if (a.walls.length < 8 && since >= a.t + 0.1 * a.walls.length - 1e-6) { const l = a.n.rows[a.n.rows.length - 1], here = a.n.fell === undefined && !a.n.done; const [one, , half] = wallAt(here ? g(l, 'x') : a.x + a.vx * (since - a.t), here ? g(l, 'z') : a.n.rows[a.n.rows.length - 1][I.z] + 6 * (since - g(l, 't')), tape); a.walls.push(one); a.halves.push(half); }
    for (const a of open) if (a.walls.length >= 8 && a.n.done) arrived(a);
    open = open.filter((a) => !(a.walls.length >= 8 && a.n.done));
    if (stand === null && nodes[0].session.phase === 'standing') { stand = t; for (const x of nodes) x.rows = []; }
    for (const x of nodes) if (x.done && (x.kind === 'leaf' || (x.fell !== undefined && x.kind === 'button'))) { if (x.kind === 'leaf') tell(x, n); else appendFileSync(`${OUT}.jsonl`, `${JSON.stringify({ kind: 'early', wave: n, ...x.tag, fell: r2(x.fell) })}\n`); }
    for (const x of nodes) if (x.done && x.kind === 'low' && x.asked.size === 0 && !G.lets.length) appendFileSync(`${OUT}.jsonl`, `${JSON.stringify({ kind: 'early', wave: n, ...x.tag, fell: r2(x.fell ?? null), round: r2(x.round) })}\n`);
    nodes = nodes.filter((x) => !x.done).concat(more); most = Math.max(most, nodes.length);
    if (gone && stand !== null && !nodes.length) break;
  }
  for (const a of open) arrived(a);
  open = [];
  // The water kept ends here: what is still riding is told as it stands.
  for (const x of nodes) if (x.kind === 'leaf') tell(x, n);
  appendFileSync(`${OUT}.jsonl`, `${JSON.stringify({ kind: 'wave', wave: n, starts, leaves, lets: gone0, late, most, seconds: (Date.now() - began) / 1000 })}\n`);
  tape.close();
}
closeSync(file);
