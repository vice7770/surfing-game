/**
 * **3.6r's gate** (README §0.3), one function for the search and the gate's reader alike, so the search's merit and the
 * gate's verdict are computed by the same code.
 *
 * At a point (stance depth, speed), against today's balance on the same board:
 * 1. `z1a` — the arm's blend at rail 0 closed on R1's blend at rail 0 (`closedLoop`, 6 ticks): ζ ≥ 0.2 and every |z| < 1;
 *    `z1b` — the arm's blend at the 12° cap closed on today's blend at the cap: ζ ≥ 0.3 and every |z| < 1;
 * 2. `z2` — the arm's blend at rail 0 on today's blend at rail 0: ζ > 0;
 * 3. on today's picture, the schedule's rail, the bench's ask (600 ticks): θ(+0.5 s) ≥ today's − 0.005°; ψ(+1.0 s) ≥
 *    today's − 0.005°; the least ψ over ticks 0–30 ≥ today's − 2°;
 * 4. on that run and on R1 at rail 0 with the bench's ask: the ticks with the raw ankle past 0.25 rad, the raw twist past
 *    100 N·m, and the feet's torque over their bound, each ≤ today's on the same board;
 * 5. (`picture` only, `aim` given) the aim for the bench's largest ask at the schedule's rail within the ankle's range,
 *    the twist's clamp and the feet's bound.
 */
import { FEET, G, KA, MASS, SPEEDS, STANCES, askTarget, blendOf, scheduleRail } from '../../lean-speed/tools/lib';
import { CAP, armOf, measureM, r1F, runOn, tanTurn, today, todayF, zetaOn, type Factory, type MeasuresM } from './r';

export interface Point { stance: string; depth: number; v: number }
export const POINTS: Point[] = STANCES.flatMap((st) => SPEEDS.map((v) => ({ stance: st.name, depth: st.depth, v })));
export interface Zeta { damping: number; frequency: number; radius: number; maxRadius: number }
export interface Row {
  stance: string; v: number;
  z1a: Zeta; z1b: Zeta; z2: Zeta; z1bQ?: Zeta;
  run3: MeasuresM; run4: MeasuresM; t3: MeasuresM; t4: MeasuresM;
  aim?: AimRow;
  margins: Record<string, number>;
  checks: { c1a: boolean; c1b: boolean; c2: boolean; c3l: boolean; c3h: boolean; c3w: boolean; c4a: boolean; c4t: boolean; c4f: boolean; c5: boolean };
  pass: boolean;
}
export interface AimRow { railDeg: number; askDeg: number; ua: number; ut: number; delta: number; T: number; B: number; beta: number; r: number; todayBeta: number; ankleOk: boolean; twistOk: boolean; feetOk: boolean; ok: boolean }

/**
 * ζ for the margins: `leastDamping`'s own value, except a real mode on or outside the unit circle (which it reads as
 * exactly −1 whatever its size, 3.6o's amendment 1) reads −1 − 100 (|z|max − 1), so the merit still ranks such loops.
 */
export const zEff = (z: Zeta): number => (z.maxRadius < 1 || z.damping > -1 + 1e-12 ? z.damping : -1 - 100 * (z.maxRadius - 1));

const todayCache = new Map<string, { t3: MeasuresM; t4: MeasuresM }>();
export function todayRuns(p: Point): { t3: MeasuresM; t4: MeasuresM } {
  const k = `${p.depth}|${p.v}`;
  let x = todayCache.get(k);
  if (!x) {
    x = {
      t3: measureM(runOn({ depth: p.depth, speed: p.v, ask: 'bench', rail: 'schedule' }, today(), todayF)),
      t4: measureM(runOn({ depth: p.depth, speed: p.v, ask: 'bench', rail: 'zero' }, today(), r1F)),
    };
    todayCache.set(k, x);
  }
  return x;
}
/** The aim for the bench's largest ask at a rail (check 5), on the arm's blend, beside today's blend's slip. */
export function aimAt(arm: Factory, p: Point, rail: number, ask = askTarget(p.v)): AimRow {
  const dA = blendOf(arm, p.v, p.depth, rail), dT = blendOf(todayF, p.v, p.depth, rail);
  const a = tanTurn(dA, ask), t = tanTurn(dT, ask);
  const T = KA * (a.x[2] - a.x[0] - a.x[8]);
  const B = MASS * FEET * Math.hypot(G, p.v * a.x[4]);
  const ankleOk = Math.abs(a.u[0]) <= 0.25 && Math.abs(a.x[8]) <= 0.25;
  const twistOk = Math.abs(a.u[1]) <= 100;
  const feetOk = Math.abs(T) <= B;
  return { railDeg: (rail * 180) / Math.PI, askDeg: (ask * 180) / Math.PI, ua: a.u[0], ut: a.u[1], delta: a.x[8], T, B, beta: a.x[5], r: a.x[4], todayBeta: t.x[5], ankleOk, twistOk, feetOk, ok: ankleOk && twistOk && feetOk };
}
/** Every check at a point for an arm's factory. */
export function evalPoint(arm: Factory, p: Point, opts: { aim?: boolean; railBoard?: Factory } = {}): Row {
  const z1a = zetaOn(arm, r1F, p.v, p.depth, 0);
  const z1b = zetaOn(arm, todayF, p.v, p.depth, CAP);
  // Amendment 1 (the arm `rail`): Q added to check 1b's trusted pictures on the rail.
  const z1bQ = opts.railBoard ? zetaOn(arm, opts.railBoard, p.v, p.depth, CAP) : undefined;
  const z2 = zetaOn(arm, todayF, p.v, p.depth, 0);
  const { t3, t4 } = todayRuns(p);
  const run3 = measureM(runOn({ depth: p.depth, speed: p.v, ask: 'bench', rail: 'schedule' }, armOf(arm), todayF));
  const run4 = measureM(runOn({ depth: p.depth, speed: p.v, ask: 'bench', rail: 'zero' }, armOf(arm), r1F));
  const aim = opts.aim ? aimAt(arm, p, scheduleRail(p.v, askTarget(p.v))) : undefined;
  const m: Record<string, number> = {
    z1a: (zEff(z1a) - 0.2) / 0.05,
    z1b: (zEff(z1b) - 0.3) / 0.05,
    ...(z1bQ ? { z1bQ: (zEff(z1bQ) - 0.3) / 0.05 } : {}),
    z2: zEff(z2) / 0.05,
    lean05: (run3.bank['0.5'] - t3.bank['0.5'] + 0.005) / 0.5,
    head10: (run3.head['1.0'] - t3.head['1.0'] + 0.005) / 0.5,
    wrong05: (run3.minHead05 - (t3.minHead05 - 2)) / 0.5,
    ankle3: t3.clampTicks - run3.clampTicks, twist3: t3.twistClampTicks - run3.twistClampTicks, feet3: t3.overBound - run3.overBound,
    ankle4: t4.clampTicks - run4.clampTicks, twist4: t4.twistClampTicks - run4.twistClampTicks, feet4: t4.overBound - run4.overBound,
  };
  const checks = {
    c1a: z1a.maxRadius < 1 && z1a.damping >= 0.2,
    c1b: z1b.maxRadius < 1 && z1b.damping >= 0.3 && (!z1bQ || (z1bQ.maxRadius < 1 && z1bQ.damping >= 0.3)),
    c2: z2.maxRadius < 1 && z2.damping > 0,
    c3l: m.lean05 >= 0, c3h: m.head10 >= 0, c3w: m.wrong05 >= 0,
    c4a: m.ankle3 >= 0 && m.ankle4 >= 0, c4t: m.twist3 >= 0 && m.twist4 >= 0, c4f: m.feet3 >= 0 && m.feet4 >= 0,
    c5: aim ? aim.ok : true,
  };
  if (aim) m.aim = aim.ok ? 0 : -1;
  const pass = Object.values(checks).every(Boolean);
  return { stance: p.stance, v: p.v, z1a, z1b, z2, ...(z1bQ ? { z1bQ } : {}), run3, run4, t3, t4, aim, margins: m, checks, pass };
}
/** The merit (it steers the search only): the least margin over every check of every point; a pass is ≥ 0. */
export function meritOf(rows: Row[]): { merit: number; pass: boolean; least1a: number; worst: string } {
  let merit = Infinity, worst = '';
  for (const r of rows) for (const [k, v] of Object.entries(r.margins)) if (v < merit) { merit = v; worst = `${r.stance} ${r.v} ${k}`; }
  const pass = rows.every((r) => r.pass);
  const least1a = Math.min(...rows.map((r) => zEff(r.z1a)));
  return { merit, pass, least1a, worst };
}
export { POINTS as GATE_POINTS };
