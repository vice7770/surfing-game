/**
 * How far the breaking's friction goes inside the steps of a Big sea, by all three rules in one go, on the processor (dev only; the counting: `water-inside.ts`):
 *
 *   node_modules/.bin/rolldown scripts/water-inside-run.ts -o dist/scripts/water-inside-run.mjs --format esm --platform node
 *   env ADDRESS=address.txt SEEDS=1,2,3 SECONDS=200 OUT=inside.jsonl node dist/scripts/water-inside-run.mjs
 *
 * `today`: the game's rule without `?waterSteps=one`; `before`: that switch's first rule (`partsBefore`); `now`: the solver's own. `RULE` (`before` without) steps the sea, nobody in the water: its
 * water and the held break, nothing else of the game writes to it. Where another rule takes other parts, they are taken from the same water first, counted, and put back. `TIER=high`: High's sea
 * (64 waves in it), not Medium's and Low's (24).
 *
 * Rows (JSON lines): one a step in which a part went past 0.85, by the rule; `ripple`, for a part past 1, the ripple at its worst cell and the largest of the sea, before it and after it and each of
 * the next steps; `end`, the sums.
 */
import './stability-location';
import { appendFileSync, writeFileSync } from 'node:fs';
import { cflSubsteps } from '../src/wave/ShallowWaterSolver';
import { SurfZoneSimulation } from '../src/wave/SurfZoneSimulation';
import { configAt } from './m1-cpu-drive';
import { begin, insideOf, largestRipple, partsBefore, rippleAt, type Begun, type Inside } from './water-inside';

/* eslint-disable @typescript-eslint/no-explicit-any */
type Inner = any;
const STEP = 1 / 60, FOLLOWED = 12, RULES = ['today', 'before', 'now'] as const;
type Rule = typeof RULES[number];
const { ADDRESS = '', SEEDS = '1', SECONDS = '200', OUT, TIER = 'low', SIZE = 'big' } = process.env, RULE = (process.env.RULE ?? 'before') as Rule;
if (OUT) writeFileSync(OUT, '');
const out = (row: object): void => {
  const line = `${JSON.stringify(row, (_key, value) => (typeof value === 'number' ? Number(value.toFixed(4)) : value))}\n`;
  if (OUT) appendFileSync(OUT, line); else process.stdout.write(line);
};

/** What a rule's steps came to: how many in more than one part; and of those in one part, how many went past each of `LEVELS` inside, in how many cells, and the largest sum and friction number. */
interface Tally { more: number; over: [number, number]; bare: [number, number]; cells: [number, number]; most: number; friction: number; overFriction: number }
const tally = (): Tally => ({ more: 0, over: [0, 0], bare: [0, 0], cells: [0, 0], most: 0, friction: 0, overFriction: 0 });
function add(sum: Tally, parts: Inside[]): void {
  if (parts.length > 1) sum.more += 1;
  for (const level of [0, 1] as const) {
    if (parts.some((part) => part.over[level])) sum.over[level] += 1;
    if (parts.some((part) => part.bare[level])) sum.bare[level] += 1;
    for (const part of parts) sum.cells[level] += part.over[level];
  }
  sum.most = Math.max(sum.most, ...parts.map((part) => part.most));
  sum.friction = Math.max(sum.friction, ...parts.map((part) => part.friction));
  if (parts.some((part) => part.friction > 0.2)) sum.overFriction += 1;
}
const worstOf = (parts: Inside[]): Inside => parts.reduce((a, b) => (b.most > a.most ? b : a));

function run(seed: number): void {
  const config = { ...configAt(ADDRESS, 'canyon', SIZE as 'big', 2, seed), compute: 'cpu' as const, waterSteps: 'one' as const };
  if (TIER === 'low') delete (config as Inner).componentCount;
  const sim = new SurfZoneSimulation(config) as Inner, s = sim.solver as Inner;
  const advance = s.advance as (dt: number) => void, choose = s.stepParts as (dt: number) => number;
  const carried = (): Float64Array[] => [s.h, s.qx, s.qz, s.breakingStrength, s.breakingAge, s.viscosity, s.predictorX, s.predictorZ, s.surfaceRiseRate, s.plungeHold];
  let start: Begun | undefined, parts: Inside[] = [];
  s.advance = (dt: number): void => { start = begin(s, start); advance.call(s, dt); parts.push(insideOf(s, start, dt)); };
  const step = (count: number): Inside[] => { parts = []; s.stepParts = () => count; s.step(STEP); s.stepParts = choose; return parts; };
  const sums: Record<Rule, Tally> = { today: tally(), before: tally(), now: tally() }, follow: { at: number; most: number; cell: number; here: number[]; sea: number[] }[] = [];
  out({ sea: { seed, size: SIZE, tier: TIER, rule: RULE, seconds: Number(SECONDS) }, from: sim.seaTime });
  const began = performance.now();
  let steps = 0, chosen = 0, asked = 0;
  for (; steps < Number(SECONDS) * 60; steps += 1) {
    const time = s.time, today = cflSubsteps(STEP, s.maxStableStep()), before = partsBefore(s, STEP), from = performance.now(), now = choose.call(s, STEP);
    if (today > 1) { chosen += performance.now() - from; asked += 1; }
    const count: Record<Rule, number> = { today, before, now }, found = new Map<number, Inside[]>();
    for (const other of new Set([today, before, now])) {
      if (other === count[RULE]) continue;
      const kept = carried().map((field) => field.slice()), was = { time: s.time, viscosityPeak: s.viscosityPeak, froudeCaps: s.froudeCaps, froudeCapsInWater: s.froudeCapsInWater, plungeVersion: s.plungeVersion };
      found.set(other, step(other));
      carried().forEach((field, n) => field.set(kept[n]));
      Object.assign(s, was);
    }
    const ripple = largestRipple(s).ripple;
    found.set(count[RULE], step(count[RULE]));
    sim.hold?.update(s.time);
    for (const rule of RULES) {
      const own = found.get(count[rule])!, worst = worstOf(own);
      add(sums[rule], own);
      if (worst.over[0]) out({ t: time, rule, parts: own.length, over: worst.over, bare: worst.bare, most: worst.most, friction: worst.friction, x: s.xCenters[worst.cell % s.nx], z: s.zCenters[Math.floor(worst.cell / s.nx)], h: start!.h[worst.cell] });
    }
    for (let n = follow.length - 1; n >= 0; n -= 1) {
      const one = follow[n];
      one.here.push(rippleAt(s, one.cell)); one.sea.push(largestRipple(s).ripple);
      if (one.here.length > FOLLOWED) { out({ ripple: one }); follow.splice(n, 1); }
    }
    const last = worstOf(found.get(count[RULE])!);
    if (last.over[1] && follow.length < 6) follow.push({ at: time, most: last.most, cell: last.cell, here: [rippleAt(s, last.cell, start), rippleAt(s, last.cell)], sea: [ripple, largestRipple(s).ripple] });
    if ((steps + 1) % 1500 === 0) out({ soFar: seed, seconds: (steps + 1) / 60, ...sums, msAStep: (performance.now() - began) / (steps + 1), msTheChoice: chosen / Math.max(1, asked) });
  }
  let bad = 0;
  for (let i = 0; i < s.h.length; i += 1) if (!(s.h[i] >= 0) || !Number.isFinite(s.qx[i]) || !Number.isFinite(s.qz[i])) bad += 1;
  out({ end: seed, steps, ...sums, bad, msTheChoice: chosen / Math.max(1, asked) });
}
for (const seed of SEEDS.split(',').map(Number)) run(seed);
