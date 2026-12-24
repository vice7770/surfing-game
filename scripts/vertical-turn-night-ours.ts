/**
 * Dev only: one job of the long search for our own surfer's ride (step 3, E). It needs node and nothing else, reads no file and steers itself by its own results.
 *   env SEED=1 HOURS=1 OUT=<file> [SIDE=chest|back] [CLIMB=0] node vertical-turn-night-ours.mjs
 * The climbs are those that are easy on the body (`vertical-turn-easy.ts`), each with the body's own answer; they stand in front of the bundle (`globalThis.EASY_CLIMBS`, put there when it is built).
 * The game's own surfer is led along a climb (`look` of `vertical-turn-plan.ts`) and the ride is read as `vertical-turn-free.ts` reads it. How the surfer is led decides what comes out, so that is what is drawn: the side, the climb,
 * how close the shoulders and the upper body's lean keep to the good throw, when the legs fold, how far the lean along the board may go, where and how fast the ride begins, what a miss of the nose or the deck counts. The first draws are
 * free; later ones are mostly changes of the best three so far. `SIDE` and `CLIMB` keep to one side or one climb.
 * OUT: JSON lines: `{ n, climb, set, minutes, found, whole, spec }`; `found` is what is read off the ride: the nose, where, the slide, the round in 0.6 s, when the foam's line passes and where the nose is then, for how long the surfer stays up after the highest nose.
 */
import './vertical-turn-night-address';
import './vertical-turn-stiff';
import { appendFileSync, writeFileSync } from 'node:fs';
import { pathOf } from './vertical-turn-path';
import { look } from './vertical-turn-plan';
import { free } from './vertical-turn-free';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = any;
const env = process.env, OUT = env.OUT!, seed = Number(env.SEED ?? 1), hours = Number(env.HOURS ?? 1), CLIMBS = (globalThis as Any).EASY_CLIMBS as Any[];
if (!OUT) throw new Error('OUT names the file to write');
if (!CLIMBS?.length) throw new Error('no climbs stand in front of this bundle');
const began = Date.now(), left = (): number => hours - (Date.now() - began) / 3600000, write = (o: Any): void => appendFileSync(OUT, `${JSON.stringify(o)}\n`);
let state = (seed * 2654435761) >>> 0;
const chance = (): number => { state = (state + 0x6d2b79f5) >>> 0; let t = state; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const r = (x: number, d = 3): number => Math.round(x * 10 ** d) / 10 ** d;

/** What can be drawn: least, most, and how often it is left out (`none`: then the search has its usual). */
const WAYS: Record<string, { from: number; to: number; none: number }> = {
  hips: { from: 0.2, to: 1.2, none: 0.15 }, sway: { from: 0.2, to: 1.2, none: 0.15 }, along: { from: 0.1, to: 0.35, none: 0 }, wall: { from: 1.1, to: 1.8, none: 0 },
  heading: { from: -4, to: 16, none: 0.3 }, speed: { from: -1, to: 0.3, none: 0.3 }, beside: { from: -0.3, to: 0.4, none: 0.4 }, ahead: { from: -0.3, to: 0.3, none: 0.5 },
  legLow: { from: 0.15, to: 0.85, none: 0.35 }, legWhen: { from: -0.6, to: -0.2, none: 0 }, legFor: { from: 0.12, to: 0.35, none: 0 }, legTill: { from: -0.05, to: 0.3, none: 0 }, legHold: { from: 1, to: 4, none: 0 },
  nose: { from: 0.12, to: 0.26, none: 0.3 }, up: { from: 0.14, to: 0.3, none: 0.3 }, place: { from: 0.7, to: 2.2, none: 0.3 }, body: { from: 0.08, to: 0.25, none: 0.4 },
};
type Set = { side: 'goofy' | 'regular'; climb: number } & Record<string, Any>;
const fresh = (): Set => { const s: Set = { side: env.SIDE ? (env.SIDE === 'back' ? 'regular' : 'goofy') : chance() < 0.5 ? 'goofy' : 'regular', climb: env.CLIMB ? Number(env.CLIMB) % CLIMBS.length : Math.floor(chance() * CLIMBS.length) }; for (const [k, w] of Object.entries(WAYS)) { const skip = chance() < w.none, x = chance(); s[k] = skip ? null : r(w.from + x * (w.to - w.from)); } return s; };
const near = (old: Set): Set => { const s: Set = { ...old }; for (const [k, w] of Object.entries(WAYS)) { if (chance() > 0.45) continue; if (s[k] === null || chance() < 0.12) { const skip = chance() < w.none; s[k] = skip ? null : r(w.from + chance() * (w.to - w.from)); } else s[k] = r(Math.max(w.from, Math.min(w.to, s[k] + (chance() + chance() - 1) * 0.35 * (w.to - w.from)))); } if (!env.CLIMB && chance() < 0.15) s.climb = Math.floor(chance() * CLIMBS.length); return s; };
const jobOf = (s: Set): Any => ({
  every: 0.1, look: 0.7, lookWall: r(s.wall, 1), rounds: 5, steep: 10, commit: 3, past: 0.9, then: 1, lead: 1, grow: true, parts: ['rest', 'swing', 'legs', 'along', 'twist'], limit: { along: [-s.along, s.along] },
  weigh: { swing: 2, pastAlong: 0.08, ...(s.nose === null ? {} : { nose: s.nose }), ...(s.up === null ? {} : { up: s.up }), ...(s.place === null ? {} : { at: [r(0.25 * s.place), r(0.12 * s.place), r(0.12 * s.place)] }), ...(s.body === null ? {} : { body: s.body }) },
  ...(s.hips === null ? {} : { hips: s.hips }), ...(s.sway === null ? {} : { sway: s.sway }), start: { heading: s.heading ?? 0, speed: s.speed ?? 0, along: s.beside ?? 0, ahead: s.ahead ?? 0 },
  ...(s.legLow === null ? {} : { legWay: [[-1, s.legLow], [s.legWhen, s.legLow], [r(s.legWhen + s.legFor), 1], [Math.max(s.legTill, r(s.legWhen + s.legFor + 0.02)), 1], [r(Math.max(s.legTill, s.legWhen + s.legFor) + 0.25), s.legLow], [2, s.legLow]], hold: { legs: s.legHold } }),
  trials: { options: { rollRead: 'board', ankleRead: 'board', swingAxis: 'board', bodyBank: 'hip', bodyRead: 'board', stance: s.side } }, paper: (globalThis as Any).EASY_PAPER,
});
const whole = (o: Any): boolean => o.stand >= 45 && o.skid <= 45 && o.round >= 120 && o.white !== null && o.white >= 0.6 && o.down < 0 && o.alive >= 2;
writeFileSync(OUT, `${JSON.stringify({ job: { seed, hours, side: env.SIDE, climb: env.CLIMB, climbs: CLIMBS.length } })}\n`);

const best: { set: Set; found: Any }[] = [], paths: Any[] = [];
let n = 0, wholes = 0;
for (; left() > 0.03; n += 1) {
  const set = best.length < 3 || n < 8 || chance() < 0.25 ? fresh() : near(best[Math.floor(chance() * Math.min(3, best.length))].set), t0 = Date.now(), path = (paths[set.climb] ??= pathOf(CLIMBS[set.climb], set.climb));
  let led: Any, found: Any = { score: 0 };
  try { led = look(path, jobOf(set)); found = free({ from: -0.6, to: 1.6, after: 1, knot: 0.2, clip: true, enough: true, many: 18, rounds: 0, limit: { along: [-set.along, set.along] } }, led, () => undefined).free; } catch (error) { write({ n, climb: set.climb, set, error: String(error).slice(0, 200) }); continue; }
  if (whole(found)) wholes += 1;
  write({ n, climb: set.climb, set, minutes: r((Date.now() - t0) / 60000, 1), found, whole: whole(found), spec: led.spec });
  best.push({ set, found }); best.sort((a, b) => b.found.score - a.found.score); best.length = Math.min(best.length, 12);
  console.log(n, set.side, set.climb, whole(found) ? 'A WHOLE RIDE' : '', JSON.stringify(found), '| best', best[0].found.score, 'minutes left', Math.round(left() * 60));
}
write({ done: true, rides: n, wholes, best: best.slice(0, 3), minutes: Math.round((Date.now() - began) / 60000) });
