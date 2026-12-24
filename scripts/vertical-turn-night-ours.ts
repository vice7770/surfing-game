/**
 * Dev only: one job of the long search for our own surfer's ride (step 3, E). It needs node and nothing else, reads no file and steers itself by its own results.
 *   env CLIMB=0 SEED=1 HOURS=1 OUT=<file> node vertical-turn-night-ours.mjs
 * The climbs are those that are easy on the body (`vertical-turn-easy.ts`), each with the body's own answer; they stand in front of the bundle (`globalThis.EASY_CLIMBS`, put there when it is built). `CLIMB`: where in that list to begin. `SEED`: the draws, and with which settings the surfer is led.
 * First the game's own surfer is led along the climb (`look` of `vertical-turn-plan.ts`). What comes out is then looked for by itself (`free` of `vertical-turn-free.ts`), again and again from the best so far, with smaller steps each time it stands still. When a climb is worn out, the next one is taken, until the `HOURS` are over.
 * OUT: JSON lines: `{ stage: 'plan' | 'free', climb, set, found, spec }`; `found` is what `vertical-turn-free.ts` reads off the ride: the nose, where, the slide, the round in 0.6 s, when the foam's line passes and where the nose is then, for how long the surfer stays up after the highest nose.
 */
import './vertical-turn-night-address';
import './vertical-turn-stiff';
import { appendFileSync, writeFileSync } from 'node:fs';
import { pathOf } from './vertical-turn-path';
import { look } from './vertical-turn-plan';
import { free } from './vertical-turn-free';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = any;
const env = process.env, OUT = env.OUT!, first = Number(env.CLIMB ?? 0), seed = Number(env.SEED ?? 1), hours = Number(env.HOURS ?? 1), CLIMBS = (globalThis as Any).EASY_CLIMBS as Any[];
if (!OUT) throw new Error('OUT names the file to write');
if (!CLIMBS?.length) throw new Error('no climbs stand in front of this bundle');
const began = Date.now(), left = (): number => hours - (Date.now() - began) / 3600000, write = (o: Any): void => appendFileSync(OUT, `${JSON.stringify(o)}\n`);
/** How the surfer is led: how far the search may tell them to lean along the board, when their numbers begin, how much of the way is ridden for good before looking again. */
const SETS: Any[] = [{ limit: { along: [-0.15, 0.15] }, skip: 0.3, commit: 3 }, { limit: { along: [-0.15, 0.15] }, skip: 0, commit: 3 }, { limit: { along: [-0.08, 0.08] }, skip: 0.3, commit: 2 }, { limit: { along: [-0.25, 0.25] }, skip: 0.3, commit: 3 }];
const LED = { every: 0.1, look: 0.7, lookWall: 1.4, rounds: 5, steep: 10, past: 0.9, then: 1, lead: 1, known: true, parts: ['rest', 'swing', 'legs', 'along', 'twist'], weigh: { swing: 2, pastAlong: 0.08 }, trials: { options: { rollRead: 'board', ankleRead: 'board', swingAxis: 'board', bodyBank: 'hip', bodyRead: 'board' } }, paper: (globalThis as Any).EASY_PAPER };
const whole = (o: Any): boolean => o.stand >= 45 && o.skid <= 45 && o.round >= 120 && o.white !== null && o.white >= 0.6 && o.down < 0 && o.alive >= 2;
writeFileSync(OUT, `${JSON.stringify({ job: { first, seed, hours, climbs: CLIMBS.length } })}\n`);

let draws = seed * 1000, best: Any;
for (let n = 0; left() > 0.02; n += 1) {
  const i = (first + n) % CLIMBS.length, set = SETS[(seed - 1 + Math.floor((first + n) / CLIMBS.length)) % SETS.length], path = pathOf(CLIMBS[i], i), led = look(path, { ...LED, ...set });
  // Read once as the direct search reads it, without looking any further.
  const seen = (old: Any, more: Any): Any => free({ from: -0.6, to: 1.6, after: 1, knot: 0.2, clip: true, enough: true, many: 18, limit: { along: [-0.25, 0.25] }, ...more }, old, () => undefined);
  let now = seen(led, { rounds: 0 }), wide = 0.06, still = 0;
  write({ stage: 'plan', climb: i, set, seconds: led.seconds, fell: led.fell, found: now.free, spec: led.spec });
  console.log(i, 'led:', JSON.stringify(now.free), 'minutes left', Math.round(left() * 60));
  // Not worth more when the nose never came up.
  if ((now.free.nose ?? 0) < 28) continue;
  while (left() > 0.02 && still < 3) {
    draws += 1; const more = seen(now, { rounds: 45, wide, seed: draws });
    if (more.free.score > now.free.score + 0.01) { now = more; still = 0; write({ stage: 'free', climb: i, wide, rides: more.rides, whole: whole(more.free), found: more.free, ends: [more.ride.end, more.ride.lastT], spec: more.spec }); } else { still += 1; wide = Math.max(0.01, wide * 0.5); }
  }
  if (!best || now.free.score > best.free.score) best = now;
  console.log(i, 'found:', JSON.stringify(now.free), whole(now.free) ? 'A WHOLE RIDE' : '', 'minutes left', Math.round(left() * 60));
}
write({ done: true, best: best?.free, minutes: Math.round((Date.now() - began) / 60000) });
