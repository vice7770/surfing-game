/**
 * Part 3, the hardest turn in and out, on level water: a search (CMA-ES, 16 a round) for a smooth movement on top of the game's own balance which pulls hardest over its best 0.5 s and is
 * still up 1.5 s after the stick has gone back. The movement is `PlannedTurn`'s four channels (ankles, twist of the trunk, lean asked, twist asked; knots every 0.4 s over 2 s) and the
 * legs' length (a smooth curve through 5 values over the same 2 s, between Compress and a little over standing). The body keeps its limits (ankles' range, 0.13 m of sole, knees, grip, the
 * balance's 0.1 s), and the ride ends where the game's own tests end it. A lower bound: a better movement may exist.
 *   low:  from riding straight, the stick out for 0.8 s.
 *   back: out of a turn to the other side (held 1.2 s), the stick thrown over for 0.8 s.
 * A movement that asks what no body or board does is refused, also where the game would let it stand: the push past the sole's edge (130 mm), the balance's reserve gone, the knees at their
 * limit, the board more than 10 deg sideways (the first try, without this, "won" with 3.0 g: a spin of the nose with the push 152 to 187 mm out).
 * Needs the bundle made changeable by `bundle.sh`.
 *   env RULES=48:0,60:0  KINDS=low,back SPEEDS=7,9,10.5 STANCES=… RIDES=400 SEEDS=1 LEGS=1|0 KEEP=0.7 (the least speed over the ground, as a part of the speed at the start) OUT=<f> node …/best.mjs
 */
import { appendFileSync, writeFileSync } from 'node:fs';
import { PLAN_VALUES } from '../../../../src/physics/plannedTurn';
import { riderOptions, type Any, type Stance } from './lab';
import { KNOTS, play, type Told, type Vary } from './play';
import { Cma } from './cma';

const E = process.env, options = riderOptions(E.ADDRESS ?? 'docs/research/stability/turn-ceiling/address.txt', E.EXTRA ?? '');
const RULES = (E.RULES ?? '48:0,60:0').split(','), KINDS = (E.KINDS ?? 'low,back').split(','), SPEEDS = (E.SPEEDS ?? '7,9,10.5').split(',').map(Number);
const STANCES = (E.STANCES ?? 'stand,crouch,compress').split(',') as Stance[], RIDES = Number(E.RIDES ?? 400), SEEDS = (E.SEEDS ?? '1').split(',').map(Number), LEGS = E.LEGS !== '0', OUT = E.OUT!;
const OUTFOR = Number(E.OUTFOR ?? 0.8), KEEP = Number(E.KEEP ?? 0), N = PLAN_VALUES + (LEGS ? KNOTS : 0);
const rules = globalThis as Any, vary: Vary = { out: OUTFOR, legsLate: 0, legs: LEGS, keep: KEEP };
if (!rules.__turnRules) throw new Error('the bundle is not made changeable: bundle.sh');
const short = (o: Told): Any => Object.fromEntries(Object.entries(o).filter(([k]) => k !== 'rows').map(([k, v]) => [k, typeof v === 'number' ? Math.round(v * 100) / 100 : v]));
writeFileSync(OUT, '');
for (const rule of RULES) for (const kind of KINDS) for (const speed of SPEEDS) for (const stance of STANCES) {
  const [bite, cap] = rule.split(':').map(Number);
  rules.__turnRules(bite, cap);
  appendFileSync(OUT, `${JSON.stringify({ kind, rule, ask: speed, stance, plan: null, ...short(play(options, kind, stance, speed, null, false, vary)) })}\n`);
  for (const seed of SEEDS) {
    const cma = new Cma(N, 16, 0.3, seed);
    let best: { x: number[]; score: number } | null = null, stood = 0, at = 0;
    for (let n = 0; n < RIDES; n += 16) {
      const xs = cma.ask(), told = xs.map((x) => play(options, kind, stance, speed, x, false, vary));
      told.forEach((o, i) => { if (!o.fell) stood += 1; if (!best || o.score > best.score) { best = { x: xs[i], score: o.score }; at = n + i; } });
      cma.tell(xs, told.map((o) => o.score));
    }
    const o = play(options, kind, stance, speed, best!.x, true, vary);
    appendFileSync(OUT, `${JSON.stringify({ kind, rule, ask: speed, stance, seed, plan: best!.x.map((v) => Math.round(v * 1e4) / 1e4), rides: RIDES, stood, foundAt: at, ...short(o), rows: o.rows })}\n`);
  }
}
