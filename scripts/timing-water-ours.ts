/**
 * Our side of the water, the speed and the force of every move (`timing-water.ts`): the same moments and numbers from a ride's rows and from the pieces the hull threw in it
 * (`splash-flight.ts`), timed from the same moments of the move. A move's own water is what leaves from its beginning on; what the way up threw before it is told beside it.
 */
import type { SplashFlight, Thrown, Wall } from './splash-flight';
import { G, noseSeen, trackOf, type Move, type Row, type Track } from './timing-moments';
import { KINDS, SURFER, gained, linesOf, thinned, tied, upward, wayRound, type Kind, type Lines, type Way } from './timing-water';

/** More than the ordinary wake: so many kilos a second, thrown so high, m (the clips' ordinary riding shows 0.15 to 0.3 m). New water has ended once none came for `rests` s. */
export const FRESH = { kg: 5, rise: 0.25, rests: 0.15 } as const;
export interface OurWater { kind: Kind; ref: number; measures: Record<string, number | null>; lines: Lines }

/** From when to when a move's water is looked for, s from its own moment: from a little before it to its end. */
const WINDOW: Partial<Record<Kind, (m: Move, ref: number) => [number, number]>> = {
  top: () => [-0.15, 0.8],
  low: (m, ref) => [-0.5, Math.min(1, (m.moments.T1 ? m.moments.T1.t - 0.15 : Infinity) - ref)],
  cutback: (m, ref) => [0, (m.moments.K5?.t ?? m.moments.K3?.t ?? m.moments.K2?.t ?? ref + 1.5) - ref],
  pump: (m, ref) => [Math.max(-0.6, (m.moments.U1?.t ?? ref - 0.3) - ref), (m.moments.U2?.t ?? ref + 0.3) - ref],
  'stand-up': () => [-0.1, 1],
};
const fresh = (s: Thrown): boolean => s.kg >= FRESH.kg && s.rise >= FRESH.rise;

/** The water thrown in a window round `ref`, and the push that threw it. `end`: the surfer fell or the ride ended. `track`: the body's way on the ride's own clock. */
export function thrownIn(flight: SplashFlight, ref: number, [a, b]: readonly [number, number], end: number, track: Track | null): { measures: Record<string, number | null>; walls: Wall[]; first: number | null; last: number | null } {
  const { steps } = flight, dt = steps.length > 1 ? steps[1].t - steps[0].t : 1 / 60, till = steps.length ? steps[steps.length - 1].t : 0, inside = steps.filter((s) => s.t >= ref + a - 1e-6 && s.t <= Math.min(ref + b, end) + 1e-6);
  // A throw that is already dying as the window opens (half of it gone within `FRESH.rests`) belongs to what came before (the way up, for a turn at the top).
  let from = 0;
  if (inside.length && fresh(inside[0]) && inside.some((s) => s.t <= inside[0].t + FRESH.rests + 1e-6 && s.kg <= 0.5 * inside[0].kg)) for (let least = inside[0].kg; from < inside.length && fresh(inside[from]) && inside[from].kg <= 1.3 * least; from += 1) least = Math.min(least, inside[from].kg);
  const begin = inside.slice(from < inside.length ? from : 0).find(fresh), out: Record<string, number | null> = Object.fromEntries(['first', 'shut', 'highestAt', 'last', 'broken', 'down', 'throws', 'h1', 'h3', 'h5', 'highest', 'long3', 'longest', 'closed3', 'leaves', 'leavesUp', 'from', 'pushTime', 'mostKg', 'wall3', 'kg', 'hullPush', 'carries'].map((k) => [k, null]));
  if (!begin) return { measures: { ...out, kg: inside.reduce((s, q) => s + q.kg * dt, 0) }, walls: [], first: null, last: null };
  let stop = begin;
  for (const s of inside) if (s.t >= begin.t && fresh(s)) { if (s.t - stop.t > FRESH.rests + 1e-6) break; stop = s; }
  const own = inside.filter((s) => s.t >= begin.t - 1e-6 && s.t <= stop.t + 1e-6), mean = (f: (s: Thrown) => number, of = own): number => { const w = of.reduce((s, q) => s + q.kg, 0); return w > 0 ? of.reduce((s, q) => s + q.kg * f(q), 0) / w : 0; };
  const walls: Wall[] = []; for (let k = 0; begin.t + 0.05 * k <= Math.min(till, stop.t + 2.2) + 1e-6; k += 1) walls.push(flight.wall(begin.t + 0.05 * k, begin.t, stop.t));
  const near = (after: number): Wall | null => walls[Math.round(after / 0.05)] ?? null, best = walls.reduce((p, w) => (w.height > p.height ? w : p), walls[0]), most = Math.max(...walls.map((w) => w.closed));
  const shut = walls.find((w) => w.shutHalf >= 0.5), broken = shut ? walls.find((w) => w.t > shut.t && w.closed < 0.5 * most) : undefined, down = flight.down(begin.t, stop.t, till), hull = own.reduce((s, q) => s + q.push * dt, 0), kick = own.reduce((s, q) => s + q.kick * dt, 0);
  Object.assign(out, {
    first: begin.t - ref, last: stop.t - ref, throws: stop.t - begin.t, shut: shut ? shut.t - ref : null, highestAt: best.t - ref, highest: best.height, broken: broken ? broken.t - ref : null, down: down === null ? null : down - ref,
    h1: near(0.1)?.height ?? null, h3: near(0.3)?.height ?? null, h5: near(0.5)?.height ?? null, long3: near(0.3)?.length ?? null, longest: Math.max(...walls.map((w) => w.length)), closed3: near(0.3)?.closed ?? null,
    leaves: mean((s) => s.seen), leavesUp: mean((s) => s.up), from: mean((s) => s.from, own.filter((s) => s.t <= begin.t + 0.05)), kg: own.reduce((s, q) => s + q.kg * dt, 0), hullPush: hull / (SURFER * G), carries: hull > 0 ? kick / hull : null,
  });
  tied(out, track, begin.t, stop.t);
  return { measures: out, walls, first: begin.t, last: stop.t };
}
const refOf = (kind: Kind): string => KINDS.find((k) => k.kind === kind)!.ref;
/** The hips' way as the beach sees it, along the wave and up, from `ref`. */
export const wayOf = (rows: readonly Row[], ref: number): Way => { const on = rows.filter((r) => r.phase === 'standing'); return { t: on.map((r) => r.t - ref), along: on.map((r) => r.hips[0]), up: on.map((r) => r.hips[1]) }; };

/** The water, speed and push of every move found in a ride. `flight`: missing for a ride stored without what the hull threw. */
export function ourWater(rows: readonly Row[], way: number, moves: readonly Move[], flight: SplashFlight | null): OurWater[] {
  const on = rows.filter((r) => r.phase === 'standing');
  if (!on.length) return [];
  const end = on[on.length - 1].t, track = trackOf(rows), seen = noseSeen(rows, way), one = (kind: Kind, m: Move): OurWater[] => {
    const ref = m.moments[refOf(kind)]?.t ?? (kind === 'low' ? m.moments.B0?.t : undefined);
    if (ref === undefined) return [];
    const at = { ...track, t: track.t.map((t) => t - ref) }, water = flight && WINDOW[kind] ? thrownIn(flight, ref, WINDOW[kind]!(m, ref), end, track) : null, near = on.reduce((p, r) => (Math.abs(r.t - ref) < Math.abs(p.t - ref) ? r : p));
    const body = wayOf(rows, ref), nose = rows.flatMap((r, i): [number, number][] => (r.phase === 'standing' && Number.isFinite(seen[i]) ? [[r.t - ref, seen[i]]] : []));
    const times = Object.fromEntries(KINDS.find((k) => k.kind === kind)!.times.map((q) => [q.key, m.moments[q.from] && m.moments[q.to] ? m.moments[q.to]!.t - m.moments[q.from]!.t : null]));
    return [{ kind, ref, lines: linesOf(nose, body, at, (water?.walls ?? []).map((w) => ({ t: w.t - ref, height: w.height, length: w.length }))), measures: { ...times, ...wayRound(0, body, at), through: near.through ?? null, ...(kind === 'top' ? { rise: upward(thinned(body))?.rise ?? null, pushUp: upward(thinned(body))?.push ?? null, gains: gained(body)?.gains ?? null, gainsIn: gained(body)?.gainsIn ?? null } : {}), ...(water?.measures ?? {}) } }];
  };
  return moves.flatMap((m) => (m.move === 'bottom-top' ? [...one('low', m), ...one('top', m)] : m.move === 'cutback' ? one('cutback', m) : m.move === 'pump' ? one('pump', m) : m.move === 'stand-up' ? one('stand-up', m) : []));
}
/** Just riding along: the second from 1 s after the stand on, with nothing held: how high the ordinary water stands and how much it is. */
export function ordinary(rows: readonly Row[], flight: SplashFlight): { height: number; kg: number } | null {
  const on = rows.filter((r) => r.phase === 'standing');
  if (!on.length || on[on.length - 1].t < on[0].t + 2) return null;
  const a = on[0].t + 1, walls = [0.5, 0.6, 0.7, 0.8, 0.9, 1].map((s) => flight.wall(a + s, a)), kg = flight.steps.filter((s) => s.t >= a && s.t <= a + 1);
  return { height: walls.reduce((s, w) => s + w.height, 0) / walls.length, kg: kg.reduce((s, q) => s + q.kg, 0) / Math.max(1, kg.length) };
}
