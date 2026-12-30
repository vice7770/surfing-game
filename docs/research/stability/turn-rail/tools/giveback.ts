/**
 * What outward press a board gives back: the game's own board on level water at a small roll, still rolling further the same way, and how far off its middle the water then stands. A foot that presses further out than that rolls the board on.
 *   env ADDRESS (a file), WET=1 (with `railWet`)   node …/giveback.mjs
 */
import { readFileSync } from 'node:fs';
import { Hull, optionsOf, type Any } from './hull';
const D = 180 / Math.PI, base = readFileSync(process.env.ADDRESS!, 'utf8').trim(), o = { ...optionsOf(base) } as Any; if (process.env.WET) o.railWet = 'on'; else delete o.railWet;
const hull = new Hull(o), load = 716 + 40;
for (const v of [8.1, 11.1]) for (const trim of v < 9 ? [7] : [5]) { console.log(`${v} m/s, trim ${trim}: how far off the middle the water stands, mm, at a roll (rows, deg) while it still rolls further at 0 / 30 / 60 / 100 / 150 deg/s`);
  for (const roll of [1, 2, 4, 6, 8, 10, 15]) console.log(String(roll).padStart(5), [0, 30, 60, 100, 150].map((rate) => { const at = { roll: roll / D, rollRate: rate / D, turn: 0, slip: 0, speed: v }; let lo = -0.3, hi = 0.8;
    for (let i = 0; i < 40; i += 1) { const m = (lo + hi) / 2; if (hull.pass(at, m, trim / D, 0).up < load) lo = m; else hi = m; }
    const h = hull.here(at, (lo + hi) / 2, trim / D, 0); return String(Math.round((-1000 * h.roll) / Math.hypot(load, h.side))).padStart(5); }).join(' ')); }
