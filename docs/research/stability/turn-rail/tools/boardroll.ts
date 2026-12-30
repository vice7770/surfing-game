/**
 * The game's own board (outline, rocker, 4 strips by 12 stations, no fins) rolled on flat water under a surfer's push square to the deck, in three arms: how far off the board's middle line the water's push stands, and the righting moment about it, beside the law K = 0.055 load beam / (trim wetted length).
 *   env ADDRESS (a file), SPEEDS, ROLLS, LOAD (N, down through the deck), TRIMS (deg)   node …/boardroll.mjs
 */
import { readFileSync } from 'node:fs';
import { Hull, optionsOf, type Any } from './hull';
const E = process.env, D = 180 / Math.PI, nums = (s: string): number[] => s.split(',').map(Number), f = (x: number, n = 2): string => x.toFixed(n), b = 0.464, load = Number(E.LOAD ?? 741);
const base = readFileSync(E.ADDRESS!, 'utf8').trim(), arms = ([['shipped', { wallGlide: undefined, railWet: undefined }], ['on', { railWet: undefined }], ['wet', { railWet: 'on' }]] as const).map(([name, more]) => { const o = { ...optionsOf(base), ...more } as Any; for (const k of Object.keys(o)) if (o[k] === undefined) delete o[k]; return { name, hull: new Hull(o) }; });
for (const v of nums(E.SPEEDS ?? '7,8.5,10,12')) for (const trim of nums(E.TRIMS ?? '7,10')) for (const roll of nums(E.ROLLS ?? '5,10,15,20,30,40,45')) console.log(`${v} m/s trim ${trim} roll ${String(roll).padStart(2)} | ` + arms.map(({ name, hull }) => {
  const at = { roll: roll / D, rollRate: 0, turn: 0, slip: 0, speed: v }; let lo = -0.3, hi = 0.6;
  // The sink that carries the load at this trim: the push square to the deck, so the vertical is its cosine.
  const want = load * Math.cos(roll / D) * Math.cos(trim / D);
  for (let i = 0; i < 40; i += 1) { const m = (lo + hi) / 2; if (hull.pass(at, m, trim / D, 0).up < want) lo = m; else hi = m; }
  const h = hull.here(at, (lo + hi) / 2, trim / D, 0), lambda = h.wet / (b * b), M = -h.roll, K = M / (roll / D), law = (0.055 * load * b) / ((trim / D) * lambda);
  return `${name}: wet ${f(h.wet)} m2, moment ${f(M, 0)} N m = ${f((1000 * M) / load, 0)} mm, ${f(K / (load * b))} load b/rad, x${f(K / law)} of the law`; }).join(' | '));
