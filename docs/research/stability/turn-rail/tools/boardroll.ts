/**
 * The game's own board (outline, rocker, 4 strips by 12 stations, no fins) rolled on flat water under a surfer's push square to the deck, in three arms: how far off the board's middle line the water's push stands, and the righting moment about it, beside the law K = 0.055 load beam / (trim wetted length).
 *   env ADDRESS (a file), SPEEDS, ROLLS, LOAD (N, up), TRIMS (deg), GRIDS (stations x strips, `12x4,48x16`: the game's and a finer one of the same board)   node …/boardroll.mjs
 */
import { readFileSync } from 'node:fs';
import { BoardBody } from '../../../../../src/physics/BoardBody';
import { buildBoardShape } from '../../../../../src/physics/BoardShape';
import { Hull, optionsOf, type Any } from './hull';
const E = process.env, D = 180 / Math.PI, nums = (s: string): number[] => s.split(',').map(Number), f = (x: number, n = 2): string => x.toFixed(n), b = 0.464, load = Number(E.LOAD ?? 1000);
const base = readFileSync(E.ADDRESS!, 'utf8').trim(), arms = ([['shipped', { wallGlide: undefined, railWet: undefined }], ['on', { railWet: undefined }], ['wet', { railWet: 'on' }]] as const).flatMap(([name, more]) => (E.GRIDS ?? '12x4').split(',').map((grid) => {
  const o = { ...optionsOf(base), ...more } as Any; for (const k of Object.keys(o)) if (o[k] === undefined) delete o[k];
  const hull = new Hull(o), [n, across] = grid.split('x').map(Number);
  if (grid !== '12x4') { const rider = hull.board.rider, own = { deckHollow: o.deckHollow, railWet: o.railWet, wallGlide: o.wallGlide, buoyFrame: o.buoyFrame, submerged: o.submerged } as Any; for (const k of Object.keys(own)) if (own[k] === undefined) delete own[k]; (hull as Any).board = new BoardBody({ ...own, shape: buildBoardShape(undefined, n, across) }); hull.board.rider = rider; }
  return { name: `${name} ${grid}`, hull };
}));
for (const v of nums(E.SPEEDS ?? '7,8.5,10')) for (const trim of nums(E.TRIMS ?? '7,10')) for (const roll of nums(E.ROLLS ?? '10,20,30,40,45')) console.log(`${v} m/s trim ${trim} roll ${String(roll).padStart(2)} | ` + arms.map(({ name, hull }) => {
  const at = { roll: roll / D, rollRate: 0, turn: 0, slip: 0, speed: v }; let lo = -0.3, hi = 0.8;
  for (let i = 0; i < 40; i += 1) { const m = (lo + hi) / 2; if (hull.pass(at, m, trim / D, 0).up < load) lo = m; else hi = m; }
  const h = hull.here(at, (lo + hi) / 2, trim / D, 0), lambda = h.wet / (b * b), M = -h.roll, law = ((0.055 * load * b) / ((trim / D) * lambda)) * (roll / D), push = Math.hypot(load, h.side);
  return `${name}: wet ${f(h.wet)}, ${f((1000 * M) / push, 0)} mm, x${f(M / law)}`; }).join(' | '));
