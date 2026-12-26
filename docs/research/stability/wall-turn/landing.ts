/**
 * What happens to a ride after its highest nose, step by step: how near the surfer is to the game's own fall and by what (balance, posture), what stands on his feet, how he leans, how the board lies, how deep and how fast it is.
 *   env ADDRESS=<file> [WAVEGZ=<file.wave.gz> SLOWWALL=face FROM=-0.2 TO=1.6 EVERY=0.05] node dist/wall-turn/landing.mjs <file.jsonl>[:line] …
 */
import { readFileSync } from 'node:fs';
import { WATCH, answered } from './answers';
import { exactSea } from './exactSea';
import { seen, snapOf, told as snapTold } from './snap';
import { STEP, rideOf, wallOf, type Any } from './wholeRide';

const Y = WATCH.length, at = (n: string): number => (WATCH as readonly string[]).indexOf(n), FROM = Number(process.env.FROM ?? -0.2), TO = Number(process.env.TO ?? 1.6), EVERY = Number(process.env.EVERY ?? 0.05), f = (x: number | undefined, d: number, w: number): string => (x === undefined || !Number.isFinite(x) ? '-' : x.toFixed(d)).padStart(w);
exactSea();
for (const arg of process.argv.slice(2)) {
  const [file, which] = arg.split(':'), all = readFileSync(file, 'utf8').trim().split('\n').map((l) => JSON.parse(l) as Any).filter((x) => x.spec), line = all[Number(which ?? all.length - 1)], ride = rideOf(line.spec), w = wallOf(line), g = answered(ride, w, undefined, { soft: true, stay: TO + 0.1 }), s = snapOf(g.rows, g.fell)!, top = Math.round(s.t / STEP) - 1;
  console.log(`${arg.split('/').pop()}: ${snapTold(s)}; falls ${g.fell === undefined ? 'not' : `${(g.fell - s.t).toFixed(2)} s after the top (${g.why})`}, ${g.downs} times over the fall's line\n  s from the top | seen | nose | high | over the wall's water, m | tail in, m | weight | danger | posture | reserve | body lean | out | deck | roll | skid | up, m/s | wet, m2 | light | across | swing | legs | along`);
  for (let d = Math.round(FROM / STEP); d <= Math.round(TO / STEP); d += Math.max(1, Math.round(EVERY / STEP))) { const k = top + d, o = g.rows[k]; if (!o) continue; const v = (n: string): number => g.seen[k * Y + at(n)], own = (p: string): number | undefined => (ride.plan as Any)[p]?.[Math.round(ride.plan.from ? k + 1 - ride.plan.from / STEP : k)];
    console.log(` ${f(d * STEP, 2, 6)} |${f(seen(o), 0, 5)} |${f(o.pitch, 0, 5)} |${f(o.high, 2, 6)} |${f(-o.deep, 2, 6)} |${f(o.tail, 2, 6)} |${f(o.load, 2, 5)} |${f(v('danger'), 2, 6)} |${f(v('posture'), 2, 6)} |${f(o.left, 2, 6)} |${f(o.lean, 0, 5)} |${f(v('out'), 0, 5)} |${f(o.deck, 0, 5)} |${f(o.roll, 0, 5)} |${f(o.skid, 0, 5)} |${f(o.vy, 1, 6)} |${f(o.wet, 2, 5)} |${f(v('light'), 2, 5)} |${f(own('across'), 3, 7)} |${f(own('lean') ?? own('swing'), 2, 6)} |${f(own('legs'), 2, 5)} |${f(own('along'), 2, 6)}`); }
}
