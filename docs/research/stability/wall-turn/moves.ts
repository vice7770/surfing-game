/**
 * Which movement makes the board come round (order 24, "The turn has to be a snap"): a ride with ONE of the owner's steps moved at a time, by the clock and with nothing answering, and what the turn is then. A fall doesn't end these rides (the hold on the board stays), it is only told.
 *   env ADDRESS=<file> [WAVEGZ=<file.wave.gz>] BASE=<jsonl> [LINE=<n>] node dist/wall-turn/moves.mjs
 * A ride whose plan says where the shoulders are to be (`shoulders`, the snap of the test wall) is asked the other way round: each of the steps is taken OUT of it, one at a time, and what is left of the turn is printed.
 */
import { readFileSync } from 'node:fs';
import type { Part } from '../../../../src/dev/bodyPlan';
import { bench } from './answers';
import { judgeOf, type Row } from '../../../../scripts/vertical-turn-free';
import { TIMES, snapOf } from './snap';
import { STEP, r, rideOf, wallOf, type Any, type Ride } from './wholeRide';

const lines = readFileSync(process.env.BASE!, 'utf8').trim().split('\n').map((l) => JSON.parse(l) as Any).filter((x) => x.spec), line = lines[Number(process.env.LINE ?? lines.length - 1)], ride = rideOf(line.spec), w = wallOf(line), n0 = Math.round(ride.plan.from / STEP), D = 180 / Math.PI;
if (ride.plan.every > 0.017) throw new Error('one number a tick is needed');
/** The ride with other numbers, watched to 1 s after its top; `press`: the game's own press of the back foot from `press[0]` to `press[1]` s after the start. */
function go(o: Ride, press?: [number, number]): { rows: Row[]; fell?: number; feel: number[][] } {
  if (press) o = { ...o, rest: { ...o.rest, trials: { ...o.rest.trials, options: { ...o.rest.trials.options, backFoot: 'press' } } } };
  const b = bench(o, w), { run } = b, { read } = judgeOf(run, {}), rows: Row[] = [], feel: number[][] = [], rider = run.session.rider as Any, next = run.drive.next.bind(run.drive); let fell: number | undefined;
  if (press) run.drive.next = (t, board, high): Any => { const input = next(t, board, high) as Any; if (run.time >= press[0] && run.time < press[1]) input.backFoot = true; return input; };
  for (let k = 0; k < Math.round((TOP + 1.05) / STEP); k += 1) { b.step(); if (b.fell()) fell ??= run.time; const s = read(); rows.push(s); feel.push([run.side * rider.twistBody.angle * D, s.load, run.side * rider.swing.angle * D, rider.standingBody.hip.angle * D]); if (s.d < -1.5 || (run.face as Any).over) break; } return { rows, fell, feel };
}
let TOP = 3; const own = go(ride), mine = snapOf(own.rows, undefined)!; TOP = mine.t; const top = Math.round(TOP / STEP);
const at = (p: Part, s: number): number => { const l = ride.plan[p]!, k = top + Math.round(s / STEP) - n0; return l[Math.max(0, Math.min(l.length - 1, k))]; };
const PARTS: Part[] = ['rest', 'swing', 'legs', 'along', 'twist'];
/** Other numbers: `f` gets the part and the seconds from the top. */
const edit = (f: (p: Part, s: number) => number | undefined): Ride => ({ ...ride, plan: { ...ride.plan, ...Object.fromEntries(PARTS.map((p) => [p, ride.plan[p]!.map((x, i) => f(p, (i + n0 - top) * STEP) ?? x)])) } });
const ramp = (s: number, a: number, over = 0.05): number => Math.max(0, Math.min(1, (s - a) / over));
const tail = (p: Part, s: number): number | undefined => (p === 'along' && s >= -0.4 && s < 0 ? at(p, s) + (-0.28 - at(p, s)) * ramp(s, -0.4) : undefined);
const shoulders = (by: number) => (p: Part, s: number): number | undefined => (p === 'twist' && s >= -0.55 ? at(p, s + by) : undefined);
const legs = (p: Part, s: number): number | undefined => (p === 'legs' && s >= -0.2 && s < 0.25 ? 0 : undefined);
const lean = (by: number) => (p: Part, s: number): number | undefined => ((p === 'swing' || p === 'rest') && s >= -0.55 ? at(p, s + by) : undefined);
const all = (...fs: ((p: Part, s: number) => number | undefined)[]) => (p: Part, s: number): number | undefined => { for (const f of fs) { const x = f(p, s); if (x !== undefined) return x; } return undefined; };
const say = (name: string, g: ReturnType<typeof go>): void => { const s = snapOf(g.rows, undefined); console.log(`${name.padEnd(46)}${(s?.row ?? []).slice(0, 13).map((x) => String(Number.isNaN(x) ? '-' : x).padStart(5)).join('')} | ${s ? `top ${r(s.t - TOP, 2)} s, high ${s.high}, 45 below ${s.to45 ?? '-'}, 30 to -30 ${s.from30 ?? '-'}, quarter ${s.quick}, tail ${s.tail ?? 'in'}, over ${s.above}` : ''} | lost ${g.fell === undefined ? 'never' : `${r(g.fell - TOP, 2)} s`}`); };
console.log(`${'s after the highest nose'.padEnd(46)}${TIMES.slice(0, 13).map((x) => String(x).padStart(5)).join('')}`); say('as it is', own);
if (ride.plan.shoulders) {
  // The snap without one of its steps. The plan's `shoulders`: - wound up toward the way up the wave, + thrown over.
  const P = ['across', 'lean', 'legs', 'along', 'shoulders'] as Part[], with_ = (f: (p: Part, s: number) => number | undefined): Ride => ({ ...ride, plan: { ...ride.plan, ...Object.fromEntries(P.filter((p) => ride.plan[p]).map((p) => [p, ride.plan[p]!.map((x, i) => f(p, (i + n0 - top) * STEP) ?? x)])) } });
  const hold = (p: Part, from: number, to: number, v: number) => (q: Part, s: number): number | undefined => (q === p && s >= from && s < to ? v : undefined), was = (p: Part, s: number): number => at(p, s);
  say('no compressing: legs half folded all the way', go(with_(hold('legs', -0.9, 0.8, 0.5))));
  say('legs stay folded through the turn', go(with_(hold('legs', -0.3, 0.7, 1))));
  say('tail not pressed (ankles, -0.6 to 0.3)', go(with_(hold('along', -0.6, 0.3, 0))));
  say('shoulders never wound up, never thrown', go(with_(hold('shoulders', -1.2, 1, 0))));
  say('shoulders wound up, not thrown', go(with_(hold('shoulders', -0.35, 1, was('shoulders', -0.4)))));
  say('shoulders thrown at the foot already (-0.9)', go(with_(hold('shoulders', -0.9, 0.12, was('shoulders', 0.1)))));
  say('shoulders thrown, not swung back', go(with_(hold('shoulders', 0.1, 1, was('shoulders', 0.1)))));
  say('lean not over: stays as at -0.3', go(with_(hold('lean', -0.3, 0.8, was('lean', -0.3)))));
  for (const by of [-0.1, 0.1]) say(`shoulders ${Math.abs(by)} s ${by > 0 ? 'earlier' : 'later'}`, go(with_((p, s) => (p === 'shoulders' ? at(p, s + by) : undefined))));
  for (const by of [-0.1, 0.1]) say(`legs ${Math.abs(by)} s ${by > 0 ? 'earlier' : 'later'}`, go(with_((p, s) => (p === 'legs' ? at(p, s + by) : undefined))));
  process.exit(0);
}
say('tail pressed from -0.4 (ankles)', go(edit(tail))); say('tail pressed (the game\'s back foot)', go(ride, [TOP - 0.4, TOP + 0.1]));
for (const by of [0.1, 0.2, 0.3, 0.4]) say(`shoulders ${by} s earlier`, go(edit(shoulders(by))));
say('legs open -0.2 to 0.25', go(edit(legs)));
for (const by of [0.05, 0.1]) say(`lean ${by} s earlier`, go(edit(lean(by))));
for (const by of [0.2, 0.3, 0.4]) { say(`tail, shoulders ${by}, legs`, go(edit(all(tail, shoulders(by), legs)))); say(`tail, shoulders ${by}, legs, lean 0.05`, go(edit(all(tail, shoulders(by), legs, lean(0.05))))); }
say('back foot, shoulders 0.3, legs', go(edit(all(shoulders(0.3), legs)), [TOP - 0.4, TOP + 0.1]));
