/**
 * Dev only (step 3): rides given climbs again, each once a way: as they were, or with the bench's and the surfer's readings of a steep nose put right (`knowWall.ts` `steepest`; `AttachedRider` `rollRead`, `ankleRead`,
 * `swingAxis`, `bodyBank`, `bodyRead`), or with their start moved a little, which says how much of a loss is the cure's and how much is only that a ride picked for its height was moved at all.
 *   env ADDRESS=<file> FROM=<jsonl with `spec` in each line, or a json with `specs`> WAYS=<json> PART=0/2 OUT=<jsonl> node dist/scripts/vertical-turn-again.mjs
 * WAYS: `[{ name, options, steepest, ahead, move: { speed, heading, along }, every, first }]`; `every`: only one climb in so many.
 */
import { appendFileSync, readFileSync, writeFileSync } from 'node:fs';
import { ride } from './vertical-turn';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = any;
const text = readFileSync(process.env.FROM!, 'utf8'), specs = (text.startsWith('{"specs"') || /^\{[^\n]*"specs"/.test(text.slice(0, 400)) ? JSON.parse(text).specs : text.trim().split('\n').map((l) => JSON.parse(l) as Any)).filter((o: Any) => o.spec) as Any[];
const ways = JSON.parse(process.env.WAYS!) as Any[], [part, of] = (process.env.PART ?? '0/1').split('/').map(Number), OUT = process.env.OUT!, seconds = Number(process.env.SECONDS ?? 6);
writeFileSync(OUT, `${JSON.stringify({ ways, climbs: specs.length })}\n`);
const began = Date.now();
specs.forEach((one, i) => {
  if (i % of !== part) return;
  for (const way of ways) {
    if (way.every && i % way.every !== 0) continue;
    const spec = structuredClone(one.spec) as Any, move = way.move ?? {};
    for (const key of ['speed', 'heading', 'along', 'ahead']) if (move[key]) spec[key] += move[key];
    if (way.options) spec.trials = { ...spec.trials, options: { ...spec.trials?.options, ...way.options } };
    if (spec.trials?.wall) { if (way.steepest) spec.trials.wall.steepest = true; if (way.ahead) spec.trials.wall.ahead = way.ahead; }
    if (way.wall === false && spec.trials) delete spec.trials.wall;
    const o = ride(spec, seconds, false), { spec: _spec, ...rest } = o;
    appendFileSync(OUT, `${JSON.stringify({ i, id: one.id, way: way.name, ...rest })}\n`);
  }
});
console.log(`${((Date.now() - began) / 1000).toFixed(0)} s`);
