/**
 * What more speed into the wall does (LINE.md, "What more speed into the wall does"): a ride from faster starts, and what comes of each: speed at the foot and at the top, height, how quick, how loaded, how it lands. Bench only: no surfer of the game comes that fast there.
 *   env ADDRESS=<file> SEA=… KEEPWAVE=… SWELL=… SEED=… [MORE=0,1,2,3 (m/s) BACK=1 (put back along the start's own way by so many seconds of the added speed) TABLE=<table.json>] node faster.mjs <file.jsonl>[:line] …
 */
import { readFileSync } from 'node:fs';
import { answered, type Answers } from './answers';
import { exactSea } from './exactSea';
import { change, physics, pushed, readUp, type Tick } from './physics';
import { STEP, r, rideOf, wallOf, type Any, type Ride } from './wholeRide';

/** The start with so much more speed along its heading, the place put back by `back` seconds of it. */
export function quickened(o: Ride, more: number, back: number): Ride { const s = o.start as Any, a = (s.heading * Math.PI) / 180; return { ...o, start: { ...s, speed: r(s.speed + more, 6), along: r(s.along - Math.sin(a) * more * back, 6), ahead: r(s.ahead - Math.cos(a) * more * back, 6) } }; }
/** The body's middle from the feet's middle: square to the deck and back along it, m, and how far that line leans off straight up, deg; what the front foot carries and how high the body's middle is over it at the highest nose. */
export function legsOf(ticks: Tick[], to45?: number): string {
  const at = (t: number): Tick => ticks.reduce((a, x) => (Math.abs(x.t - t) < Math.abs(a.t - t) ? x : a)), low = ticks.filter((x) => x.t < 0).reduce((a, x) => (x.over < a.over ? x : a)), long = ticks.filter((x) => x.t > -0.6 && x.t < 0.6).reduce((a, x) => (x.square > a.square ? x : a)), s = [low, at(-0.2), at(0), at(0.4)], q = (k: 'square' | 'aback'): string => s.map((x) => x[k].toFixed(2)).join(' ');
  return `body from the feet (lowest point at ${low.t.toFixed(2)}, -0.2, 0, 0.4 s): square to the deck ${q('square')} m, longest ${long.square.toFixed(2)} at ${long.t.toFixed(2)}; back along it ${q('aback')} m; off straight up ${at(0).tilt.toFixed(0)} deg at the top${to45 === undefined ? '' : `, ${at(to45).tilt.toFixed(0)} at 45 below`}; ${at(0).overFront.toFixed(2)} m over the front foot, which carries ${at(0).front.toFixed(2)}`;
}
/** One line of what came of a ride. */
export function lineOf(q: ReturnType<typeof physics>): string {
  const { ticks, snap, to45, fell } = q, at = (t: number): Tick => ticks.reduce((a, x) => (Math.abs(x.t - t) < Math.abs(a.t - t) ? x : a)), end = Math.min(to45 ?? 0.45, fell ?? 9), c = change(ticks, 0, end), up = ticks.filter((x) => x.t > -1 && x.t < 0.4).reduce((a, x) => (x.up > a.up ? x : a)), high = ticks.filter((x) => x.t < 1).reduce((a, x) => (x.over > a.over ? x : a)); let thin = 0, run = 0; for (const x of ticks) if (x.t >= 0 && x.t <= end) { run = x.load < 0.2 ? run + STEP : 0; thin = Math.max(thin, run); }
  const foot = Math.max(...ticks.filter((x) => x.t > -1.3 && x.t < -0.6).map((x) => x.water)); return `foot ${foot.toFixed(1)} m/s, top ${at(0).water.toFixed(1)}; body up ${up.up.toFixed(1)} m/s at ${up.t.toFixed(2)}, highest ${high.over.toFixed(2)} m; nose ${snap.nose} at ${snap.high}; 45 below ${to45 ?? '-'} s, quarter second ${snap.quickSeen}; load ${c.g.toFixed(2)} (least ${c.least.toFixed(2)}, under 0.2 for ${thin.toFixed(2)} s), feet gave ${c.feetSize.toFixed(1)} of ${c.size.toFixed(1)} m/s, body's way round ${c.turned.toFixed(0)}, nose ${c.nose.toFixed(0)}; push up before the top (-0.4 to -0.2 s) ${readUp(ticks, -0.4, -0.2).toFixed(2)} through the curve, ${pushed(ticks, -0.4, -0.2)[0].toFixed(2)} tick by tick; push at it up/along/beach ${pushed(ticks, -0.05, 0.05).map((x) => x.toFixed(2)).join('/')}, 0.15 to 0.25 s after ${pushed(ticks, 0.15, 0.25).map((x) => x.toFixed(2)).join('/')}; most before ${Math.max(...ticks.filter((x) => x.t > -0.6 && x.t <= 0).map((x) => x.load)).toFixed(2)}; stands ${snap.up} s${fell === undefined ? '' : `, falls ${fell} (${q.why})`}, lines ${snap.ok.map((x: boolean) => (x ? 'y' : 'n')).join('')}; ${legsOf(ticks, to45 ?? undefined)}`;
}
if (/faster\w*\.mjs$/.test(process.argv[1] ?? '')) {
  exactSea(); const E = process.env, more = (E.MORE ?? '0,1,2,3').split(',').map(Number), back = Number(E.BACK ?? 1), t = E.TABLE ? (JSON.parse(readFileSync(E.TABLE, 'utf8')) as Any) : undefined, T = t && ({ ...t, S: Float64Array.from(t.S), K: Float64Array.from(t.K), n: t.n ?? 37 } as Answers);
  for (const arg of process.argv.slice(2)) { const [file, line] = arg.split(':'), all = readFileSync(file, 'utf8').trim().split('\n').map((l) => JSON.parse(l) as Any).filter((x) => x.spec), one = all[Number(line ?? all.length - 1)], w = wallOf(one), o = rideOf(one.spec);
    for (const m of more) { try { console.log(`${file.split('/').pop()} +${m} m/s: ${lineOf(physics(quickened(o, m, back), w, 0, 2.2, T))}`); } catch (e) { const g = answered(quickened(o, m, back), w, T, { stay: 1 }); console.log(`${file.split('/').pop()} +${m} m/s: no turn (${(e as Error).message}); ${g.rows.length} ticks, falls ${g.fell} (${g.why}), nose at most ${Math.max(...g.rows.map((x) => x.pitch)).toFixed(0)}, high ${Math.max(...g.rows.map((x) => x.high)).toFixed(2)}`); } }
  }
}
