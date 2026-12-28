/**
 * What a player's hands get out of the surfer, and which limit of the code holds it (order of 28 December, 11:42 UTC; the lines A1 to A11 of the study in LINE.md). The surfer was let in by the game's own cue and kept with their sea (`chainKeep.ts`);
 * from the first tick of the piece the hands go: the stick to the wave with R2 held, R2 let go `t1` s later, the stick thrown over `t2` s after it began, with the button of the back foot (`x`) or without. One case (limits off, `src/physics/limits.ts` of the bench) after the other on the whole grid.
 *   env ADDRESS SWELL SEED SEA=<kept piece> KEEPWAVE WHO=<its .who.json> CASES='name:{json};name:{json}' HANDS=usual,keys,quick GRID='t1 from,to,step;gap from,to,step' X=0,1 AGAIN=0,1 LET=0,1 [LONG=1.3] [ROWS=1] OUT=<jsonl> node limits.mjs
 * Hands: `usual` the stick and the trigger over their whole travel in 0.3 s, `keys` in 0.2 s (`AxisRamp`), `quick` in 0.1 s. The measures are the time map's own (`scripts/timing-moments.ts`), so clips and rides are read by the same rules.
 */
import { appendFileSync, writeFileSync } from 'node:fs';
import { Vector3 } from 'three';
import { forkOf } from '../../../../scripts/rider-copy';
import { bottomTops, curve, feetOf, linesOf, swings, G, RULES, type Move, type Row } from '../../../../scripts/timing-moments';
import { BackFootPress } from '../../../../src/physics/backFootPress';
import { LIM, LIM0 } from '../../../../src/physics/limits';
import { exactSea } from './exactSea';
import { STEP, begin, comerOf, readOnBoard, rideOf, type Any } from './wholeRide';

const E = process.env, DEGREES = 180 / Math.PI;
export const RAMP: Record<string, number> = { usual: 0.3, keys: 0.2, quick: 0.1 };
export interface Hands { ramp: number; t1: number; t2: number; x: number; /** R2 pressed again as the stick is thrown over: the legs fold and the feet go light. */ again?: number; /** The stick let go with R2 at `t1`, and thrown over from the middle at `t2` (else it stays to the wave until `t2`). */ let?: number }
/** What is held at the tick `n` (1 is the first): stick + to the wave. The trigger is held from the start. */
export function held({ ramp, t1, t2, x, again, let: free }: Hands, n: number): { stick: number; r2: number; foot: boolean } {
  const t = n * STEP, go = (from: number): number => Math.max(0, Math.min(1, (t - from) / ramp));
  return { stick: free ? Math.max(0, go(0) - go(t1)) - go(t2) : go(0) - 2 * Math.max(0, Math.min(1, (t - t2) / (2 * ramp))), r2: Math.max(1 - go(t1), again ? go(t2) : 0), foot: x > 0 && t > t2 && t <= t2 + x };
}
const p0 = new Vector3(), p2 = new Vector3();
interface State { session: Any; n: number }
function run(): void {
  const wave = exactSea()!, who = comerOf(), way = -1, base = rideOf({ speed: 8, heading: 0, ahead: 1, along: 1, moment: who.from, contact: 'game', top: 1, who: 1, trials: { body: { from: 99, every: 1 } } } as Any), { run: ride } = begin(base, { moment: who.from } as Any), face = ride.face as Any, water = ride.water as Any;
  const root: Any = ride.session; if (!root.rider.press) root.rider.press = new BackFootPress();
  const shared = [water, face, wave, (wave as Any).sea, (wave as Any).water, root.board.shape].filter(Boolean), out = E.OUT!, long = Number(E.LONG ?? 1.3), last = Math.round((wave.to - who.from) / STEP) - 2;
  const sample: Any = { flowX: 0, flowY: 0, flowZ: 0 };
  const rowOf = (s: Any, n: number, hand: ReturnType<typeof held>): Row => {
    const { board, rider } = s, c = board.centerOfMass, q = board.orientation, v = board.velocity, a = s.renderPoint(0, p0), b = s.renderPoint(2, p2), f = rider.contact.force, u = water.sampleAt(board.position.x, board.position.y, board.position.z, sample) ?? sample;
    return { t: n * STEP, phase: rider.attached ? 'standing' : 'fallen', board: [c.x, c.y, c.z], lie: [q.x, q.y, q.z, q.w], speed: [v.x, v.y, v.z], hips: [a.x, a.y, a.z], head: [b.x, b.y, b.z], stick: hand.stick, r2: hand.r2, l2: 0, shoulders: rider.attached ? rider.drawnTwist * DEGREES : null,
      load: rider.attached ? Math.hypot(f.x, f.y, f.z) / (rider.mass * 9.81) : null, through: Math.hypot(v.x - u.flowX, v.y - u.flowY, v.z - u.flowZ), face: face.highOf(c.x, c.y), body: [rider.position.x, rider.position.y, rider.position.z], left: rider.attached ? rider.balanceReserve : 0, why: rider.attached ? '' : `${s.separation ?? rider.fallCause ?? ''}/${rider.fallTest ?? ''}`, sole: 1 - rider.rawMargin, leg: rider.leg.rest, lean: way * rider.bank.angle * DEGREES, asked: way * rider.leanAsked * DEGREES } as Any;
  };
  /** One tick more of a ride. */
  const go = (s: State, hand: ReturnType<typeof held>, rows: Row[]): boolean => {
    s.n += 1; face.time = s.n * STEP; const { rider } = s.session; s.session.step(STEP, water, { paddle: false, sprint: false, popUp: false, steer: way * hand.stick, ...(hand.r2 > 0.005 ? { compress: hand.r2 } : {}), ...(hand.foot ? { backFoot: true } : {}) }); water.setSampleTime(0); rows.push(rowOf(s.session, s.n, hand)); return rider.attached;
  };
  const range = (words: string): number[] => { const [a, b, by] = words.split(',').map(Number), list: number[] = []; for (let v = a; v <= b + 1e-9; v += by) list.push(Math.round(v * 1000) / 1000); return list; }, [T1, GAP] = (E.GRID ?? '0.1,0.9,0.1;0,0.5,0.1').split(';').map(range), X = (E.X ?? '0').split(',').map(Number), AGAIN = (E.AGAIN ?? '0').split(',').map(Number), LET = (E.LET ?? '0').split(',').map(Number), cases = (E.CASES ?? 'today:{}').split(';').map((c): [string, Any] => { const i = c.indexOf(':'); return [c.slice(0, i), JSON.parse(c.slice(i + 1))]; });
  writeFileSync(out, '');
  for (const [name, what] of cases) for (const kind of (E.HANDS ?? 'quick').split(',')) {
    const began = Date.now(), ramp = RAMP[kind], { reads, low, held: lasts, ...limits } = what; Object.assign(LIM, LIM0, limits); let ticks = 0, count = 0;
    face.time = 0; const trunk: State = { session: forkOf(root, shared, true), n: 0 }; if (reads) readOnBoard(trunk.session.rider, trunk.session.board, reads);
    { const { planner } = trunk.session.rider.predictor; if (planner) { planner.quickCost[2] /= LIM.planLean ** 2; for (const q of [0, 1]) planner.quickCommandCost[q] /= LIM.planCommand ** 2; } }
    const rowsT: Row[] = []; let alive = true; const copy = (s: State): State => ({ session: forkOf(s.session, shared), n: s.n });
    /** Rides on until `n` ticks are over. */
    const till = (s: State, rows: Row[], hands: Hands, n: number): boolean => { while (s.n < n) { ticks += 1; part(s, rows, 99); if (!go(s, held(hands, s.n + 1), rows)) return false; } return true; };
    const never = { ramp, t1: 99, t2: 99, x: 0 };
    /** `low`: the lean's limit and pace of the case hold only until the stick is thrown over. `held`: [s, s, m/s, m/s]: from the stick's going out (and again from its being thrown over) in full for so long, then back over so long; in full up to that speed through the water, not at all from the second. */
    const base = lasts ? (trunk.session.rider.predictor.planner?.quickCost[2] ?? 0) * limits.planLean ** 2 : 0;
    const part = (s: State, rows: Row[], t2: number): void => {
      const t = s.n * STEP;
      if (low) { const on = t < t2; LIM.cap = on ? (limits.cap ?? 0) : 0; LIM.pace = on ? (limits.pace ?? 1) : 1; }
      if (!lasts) return;
      const since = t < t2 ? t : t - t2, v = (rows[rows.length - 1] as Any)?.through ?? 9, share = Math.max(0, Math.min(1, 1 - (since - lasts[0]) / lasts[1])) * Math.max(0, Math.min(1, (lasts[3] - v) / (lasts[3] - lasts[2])));
      LIM.cap = limits.cap ?? 0; LIM.capShare = share; LIM.pace = 1 + ((limits.pace ?? 1) - 1) * share; const { planner } = s.session.rider.predictor; if (planner) planner.quickCost[2] = base * (1 + (1 / limits.planLean ** 2 - 1) * share);
    };
    for (const t1 of T1) {
      if (alive) alive = till(trunk, rowsT, never, Math.round(t1 / STEP)); if (!alive) break; for (const free of LET) { const mid = copy(trunk), rowsM = rowsT.slice(); let on = true;
      // NOTHROW=1: R2 let go and the stick kept to the wave till the end.
      if (E.NOTHROW) { till(mid, rowsM, { ...never, t1, let: free }, Math.min(last, Math.round((t1 + long) / STEP))); count += 1; appendFileSync(out, `${JSON.stringify({ case: name, hands: kind, t1, t2: 99, let: free, ...lowTurn(rowsM, way), rows: rowsM })}\n`); continue; }
      for (const gap of GAP) {
        const t2 = t1 + gap; on = on && till(mid, rowsM, { ...never, t1, let: free }, Math.round(t2 / STEP)); if (!on) break;
        for (const again of AGAIN) for (const x of X) { const one = copy(mid), rows = rowsM.slice(), hands = { ramp, t1, t2, x, again, let: free }, end = Math.min(last, Math.round((t2 + long) / STEP)); while (one.n < end) { ticks += 1; part(one, rows, t2); if (!go(one, held(hands, one.n + 1), rows)) break; } count += 1; appendFileSync(out, `${JSON.stringify({ case: name, hands: kind, t1, t2: r(t2), x, again, let: free, ...told(rows, way), ...(E.ROWS ? { rows } : {}) })}\n`); }
      } }
    }
    // The low turn itself, with R2 held and the stick kept to the wave: how quickly it goes round.
    if (alive) till(trunk, rowsT, never, Math.min(last, Math.round(3 / STEP)));
    appendFileSync(out, `${JSON.stringify({ case: name, hands: kind, trunk: 1, ...lowTurn(rowsT, way), ...(E.ROWS ? { rows: rowsT } : {}) })}\n`); console.log(`${name} ${kind}: ${count} rides, ${ticks} ticks, ${((Date.now() - began) / 1000).toFixed(1)} s`);
  }
}
const r = (x: number | null | undefined, d = 3): number | null => (typeof x === 'number' && Number.isFinite(x) ? Math.round(x * 10 ** d) / 10 ** d : null);
const mean = (list: number[]): number => (list.length ? list.reduce((a, b) => a + b, 0) / list.length : NaN);
/** How hard the turn pulls to the side, in g, between two rows: the board's middle, square to its way from above; the mean of what a curve through 0.1 s on both sides says. */
function pull(rows: Row[], a: number, b: number): number {
  const t = rows.map((x) => x.t), out: number[] = []; for (let i = a; i <= b; i += 1) { const x = curve(t, rows.map((o) => o.board[0]), t[i], RULES.half), z = curve(t, rows.map((o) => o.board[2]), t[i], RULES.half); if (x && z) out.push(Math.abs(x.v * z.a - z.v * x.a) / (Math.hypot(x.v, z.v) || 1) / G); } return mean(out);
}
/** The low turn alone, R2 held and the stick to the wave: when the body and the board are over, how fast it goes round then, how long 80 degrees take, how hard it pulls and how much of the sole is used. */
export function lowTurn(rows: Row[], way: number): Any {
  const L = linesOf(rows, way), from = L.round[0], find = (f: (i: number) => boolean): number => rows.findIndex((_, k) => f(k)), at = (f: (i: number) => boolean): number | null => { const i = find(f); return i < 0 ? null : rows[i].t; }, body = rows.map((x: Any) => x.lean as number), most = Math.max(...L.tilt), turn = rows.map((_, i) => (i < 6 ? 0 : (L.round[i] - L.round[i - 6]) / (6 * STEP)));
  const i10 = find((i) => L.round[i] - from >= 10), i80 = find((i) => L.round[i] - from >= 80), end = i80 < 0 ? L.round.indexOf(Math.max(...L.round)) : i80, sole = rows.map((x: Any) => x.sole as number);
  return { from: r(from, 0), tilt: r(most, 0), tilt20: r(at((i) => L.tilt[i] >= 20)), tilt34: r(at((i) => L.tilt[i] >= 34)), body30: r(at((i) => body[i] >= 30)), body45: r(at((i) => body[i] >= 45)), bodyMost: r(Math.max(...body), 0), round10: r(i10 < 0 ? null : rows[i10].t), round80: r(i80 < 0 ? null : rows[i80].t), rate: r(Math.max(...turn), 0), roundMost: r(Math.max(...L.round) - from, 0), pull0: r(pull(rows, 0, end), 2), pull: r(i10 < 0 ? null : pull(rows, i10, end), 2), load: r(i10 < 0 ? null : mean(rows.slice(i10, end + 1).map((x) => x.load ?? 0)), 2), sole: r(i10 < 0 ? null : mean(sole.slice(i10, end + 1)), 2), soleMost: r(Math.max(...sole.slice(0, end + 1)), 2),
    speed: [0, 0.5, 1, 1.5].map((s) => r((rows[Math.min(rows.length - 1, Math.round(s / STEP))] as Any).through, 1)), fell: rows[rows.length - 1].phase === 'fallen' ? r(rows[rows.length - 1].t, 2) : null, why: (rows[rows.length - 1] as Any).why };
}
/** A ride by the time map's rules: the study's lines A1 to A10, and what they are made of. */
export function told(rows: Row[], way: number): Any {
  const moves = bottomTops(rows, way), move: Move | undefined = moves.find((m) => m.moments.T1) ?? moves[0], L = linesOf(rows, way), fell = rows[rows.length - 1].phase === 'fallen' ? rows[rows.length - 1].t : null, top = Math.max(...L.seen.filter((x) => Number.isFinite(x))), turn = swings(rows, way)[0]?.measures ?? {}, q = move?.measures ?? {}, m = move?.moments ?? {};
  const t = rows.map((x) => x.t), y = rows.map((x) => RULES.hips * x.hips[1] + (1 - RULES.hips) * x.head[1]), deck = rows.map((x) => feetOf(x)[1]); let k = 0, rise = -9; rows.forEach((_, i) => { const c = curve(t, y, t[i], RULES.half); if (c && c.v > rise && rows[i].phase === 'standing') { rise = c.v; k = i; } }); const d = curve(t, deck, t[k], RULES.half);
  const after = m.T1 ? rows.map((_, i) => i).filter((i) => t[i] >= m.T1!.t && t[i] <= m.T1!.t + 0.4 && rows[i].phase === 'standing').map((i) => curve(t, y, t[i], RULES.pushed)).filter((c) => c !== null).map((c) => 1 + c!.a / G) : [], left = Math.min(...rows.filter((x) => x.phase === 'standing').map((x: Any) => x.left as number));
  return { A1: r(q['B0-C0']), A2: r(q['B1-C1']), A3: r(q['B2-B3']), A4: r(q['C0-T1']), A5: r(rise, 2), deck: r(d?.v, 2), legs: r(d ? rise - d.v : null, 2), A6: r(q.pushLow, 2), A6m: r(q.pushLowMost, 2), A7: r(q['T1-T5']), A8: r(after.length > 12 ? mean(after) : null, 2), A9: r(q['B0-T5']),
    nose: r(q.noseUp, 0), noseMost: r(top, 0), noseLeast: r(Math.min(...L.seen.slice(L.seen.indexOf(top)).filter((x) => Number.isFinite(x))), 0), climbed: r(q.climbed, 2), long: r(Math.max(...L.legs), 2), low: [r(turn.lowDeg, 0), r(turn.lowSec, 2), r(turn.lowRate, 0), r(turn.lowLean, 0)], topTurn: [r(turn.topDeg, 0), r(turn.topSec, 2), r(turn.topRate, 0), r(turn.topLean, 0)], through: r(q.throughC0, 1), face: r(q.faceTop, 2), left: r(left, 2), fell: r(fell, 2), why: (rows[rows.length - 1] as Any).why };
}
if (/limits\w*\.mjs$/.test(process.argv[1] ?? '')) run();
