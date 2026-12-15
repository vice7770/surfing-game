/**
 * The moves as controller timelines (REGISTRATION.md §2). Each is what a player's thumbs and fingers do, in seconds since
 * the stand, on the pad's default layout: the left stick across, R2 (Compress), L2 (Crouch) and R1 (Snap).
 *
 * The stick is written as the way it sends the rider, because the open side of the wave changes from wave to wave:
 * +1 is full stick toward the wave (from straight down the face it turns the board toward the open side, then up the face),
 * -1 is full stick toward the beach (back down the face, then toward the foam). The probe turns it into the pad's axis.
 */
export interface PadNow { stick: number; r2: number; r1: number; l2: number }
/** A stick timeline is points [time, value]; the value runs straight from one point to the next (two points at one time are a step). */
interface Track { points: [number, number][] }
/** A press, s since the stand: a presser's cue the scorer measures from. `at` the input's time, `kind` what it is. */
export interface Cue { name: string; at: number; kind: 'stick' | 'fold' | 'rise'; way?: 1 | -1 }
/** `like` and `along`: the same timeline from the second start (amendment 1), the board put `along` degrees from the wave's travel at the stand. */
export interface Move { name: string; like?: string; along?: number; /** L2's presses (amendment 2); none, it is never touched. */ l2?: [number, number][]; /** Played only when MOVES names it. */ asked?: true; stick: Track; r2: [number, number][]; r1: [number, number][]; start: number; end: number; hold: number; cues: Cue[] }

/** His way: Compress from this long after the stand (the benches' `C_AT`), and the moves' first input (their `TURN_AT`). */
export const R2_AT = 0.2;
export const T0 = 1.0;
/** Watched for this long after a move's end. */
const AFTER = 2.0;
const FOREVER = 99;

const PUMP = 1.05;
/** One pump from the bottom, the goal page's table: stick toward the wave and R2 let go; easing; toward the beach and R2 pressed; easing. */
const pumpStick = (t: number): [number, number][] => [[t, 1], [t + 0.3, 1], [t + 0.6, 0], [t + 0.6, -1], [t + 0.8, -1], [t + PUMP, 0]];
const round = (x: number) => Math.round(x * 1000) / 1000;

const held: [number, number][] = [[R2_AT, FOREVER]];
/** R2 as held from R2_AT, let go over each [from, to]. */
const letGo = (...gaps: [number, number][]): [number, number][] => {
  const out: [number, number][] = [];
  let from = R2_AT;
  for (const [a, b] of gaps) { out.push([from, round(a)]); from = round(b); }
  out.push([from, FOREVER]);
  return out;
};
const step = (...spans: [number, number, number][]): [number, number][] => spans.flatMap(([a, b, v]) => [[a, 0], [a, v], [b, v], [b, 0]] as [number, number][]);

const move = (name: string, stick: [number, number][], r2: [number, number][], r1: [number, number][], start: number, end: number, cues: Cue[]): Move =>
  ({ name, stick: { points: stick.map(([t, v]) => [round(t), v]) }, r2, r1, start, end: round(end), hold: round(end + AFTER), cues });

const P1 = T0, P2 = T0 + PUMP, PE = T0 + 2 * PUMP;
/** The climb before the top's moves: the stick toward the wave this long. */
export const CLIMB = 1.5;
const TOP = T0 + CLIMB;

export const MOVES: Move[] = [
  // No input at all: his way, Compress held. The 2 s of Compress held straight, and the ride every other move is read against.
  { ...move('straight', [], held, [], T0, T0 + 2, []), hold: 8 },
  move('pump', [[P1, 0], ...pumpStick(P1), ...pumpStick(P2)], letGo([P1, P1 + 0.6], [P2, P2 + 0.6]), [], P1, PE, [
    { name: 'up1', at: P1, kind: 'stick', way: 1 }, { name: 'down1', at: round(P1 + 0.6), kind: 'stick', way: -1 },
    { name: 'up2', at: round(P2), kind: 'stick', way: 1 }, { name: 'down2', at: round(P2 + 0.6), kind: 'stick', way: -1 },
    { name: 'rise1', at: P1, kind: 'rise' }, { name: 'fold1', at: round(P1 + 0.6), kind: 'fold' },
    { name: 'rise2', at: round(P2), kind: 'rise' }, { name: 'fold2', at: round(P2 + 0.6), kind: 'fold' },
  ]),
  // Toward the wave, then four changes of side, one every 0.5 s.
  move('sides', step([1.0, 1.5, 1], [1.5, 2.0, -1], [2.0, 2.5, 1], [2.5, 3.0, -1], [3.0, 3.5, 1]), held, [], T0, 3.5, [
    { name: 'first', at: 1.0, kind: 'stick', way: 1 }, { name: 'change1', at: 1.5, kind: 'stick', way: -1 }, { name: 'change2', at: 2.0, kind: 'stick', way: 1 },
    { name: 'change3', at: 2.5, kind: 'stick', way: -1 }, { name: 'change4', at: 3.0, kind: 'stick', way: 1 },
  ]),
  move('bottom', step([T0, T0 + 1, 1]), held, [], T0, T0 + 1, [{ name: 'turn', at: T0, kind: 'stick', way: 1 }]),
  move('top', step([T0, TOP, 1], [TOP, TOP + 1, -1]), held, [], TOP, TOP + 1, [{ name: 'climb', at: T0, kind: 'stick', way: 1 }, { name: 'turn', at: TOP, kind: 'stick', way: -1 }]),
  // Snap: R2 is kept down under R1, as a player does (R1 wins while it is held, and hands back to R2).
  move('snap', step([T0, TOP, 1], [TOP, TOP + 1, -1]), held, [[TOP, TOP + 1]], TOP, TOP + 1, [{ name: 'climb', at: T0, kind: 'stick', way: 1 }, { name: 'turn', at: TOP, kind: 'stick', way: -1 }]),
  // R2 let go for 1 s and pressed again, riding straight.
  move('legs', [], letGo([T0, T0 + 1]), [], T0, T0 + 2, [{ name: 'rise', at: T0, kind: 'rise' }, { name: 'fold', at: T0 + 1, kind: 'fold' }]),
  // A hard turn, 2 s of full stick, then nothing: how long until he is steady again.
  move('recover', step([T0, T0 + 2, 1]), held, [], T0 + 2, T0 + 3, [{ name: 'turn', at: T0, kind: 'stick', way: 1 }]),
  // All in one ride: two pumps, the bottom turn, the top turn, back to the foam.
  move('ride', [[P1, 0], ...pumpStick(P1), ...pumpStick(P2), ...step([PE, PE + 1, 1], [PE + 1, PE + 2, -1])], letGo([P1, P1 + 0.6], [P2, P2 + 0.6]), [], P1, PE + 2, [
    { name: 'pump', at: P1, kind: 'stick', way: 1 }, { name: 'bottom', at: round(PE), kind: 'stick', way: 1 }, { name: 'top', at: round(PE + 1), kind: 'stick', way: -1 },
  ]),
];

/** The second start (amendment 1): already riding along the wave, as the clip's surfer is. `straight50` is its ride with no input. */
export const ALONG = 50;
for (const name of ['straight', 'pump', 'legs']) MOVES.push({ ...(MOVES.find((m) => m.name === name) as Move), name: `${name}${ALONG}`, like: name, along: ALONG });

// Amendment 2: the pump between Crouch and Compress, L2 held with R2 from 0.2 s to the end; all else is the pump's. With his
// address's `deepen=on` a full L2 is the 0.45 m tuck, under Compress, and R2 would change nothing: it needs `deepen` left out.
for (const m of MOVES.filter((q) => q.name === 'pump' || q.name === `pump${ALONG}`)) MOVES.push({ ...m, name: m.name.replace('pump', 'pumpcrouch'), l2: [[R2_AT, FOREVER]], asked: true });

/** The pad `t` s after the stand. */
export function padAt(move: Move, t: number): PadNow {
  const on = (spans: [number, number][]) => (spans.some(([a, b]) => t >= a && t < b) ? 1 : 0);
  let stick = 0;
  const p = move.stick.points;
  for (let i = 0; i + 1 < p.length; i += 1) {
    const [a, va] = p[i], [b, vb] = p[i + 1];
    if (b > a && t >= a && t < b) stick = va + ((vb - va) * (t - a)) / (b - a);
  }
  return { stick: Math.abs(stick) < 1e-9 ? 0 : stick, r2: on(move.r2), r1: on(move.r1), l2: on(move.l2 ?? []) };
}
