/**
 * What a found ride stands beside it (order 28, step 4): ten rides, each with one thing off at the moment the numbers take over: 1 % faster or slower, 1 degree higher or lower, 10 cm nearer to the white or farther, 10 cm nearer to the crest or farther, the numbers one step (1/60 s) early or late. No table answers. Bench only.
 *   env ADDRESS=<file> SEA=… WHO=… KEEPWAVE=… SWELL=… SEED=… node near.mjs <jsonl>:<line>
 */
import { readFileSync } from 'node:fs';
import { answered, another } from './answers';
import { exactSea } from './exactSea';
import { SNAP, snapOf, told } from './snap';
import { rideOf, wallOf, type Any, type Ride } from './wholeRide';

if (/near\w*\.mjs$/.test(process.argv[1] ?? '')) {
  exactSea(); const [file, line] = process.argv[2].split(':'), one = readFileSync(file, 'utf8').trim().split('\n').map((l) => JSON.parse(l) as Any).filter((x) => x.spec)[Number(line)], o = rideOf(one.spec), w = wallOf(one), tick = o.enter!.tick; let up = 0, whole = 0;
  const step = (n: number): Ride => { const plan = { ...o.plan } as Any; for (const k of Object.keys(plan)) if (Array.isArray(plan[k])) plan[k] = (plan[k] as number[]).map((_, j, l) => l[Math.max(0, Math.min(l.length - 1, j - n))]); return { ...o, plan }; };
  const say = (name: string, ride: Ride, d?: Parameters<typeof another>[1]): void => { const g = answered(ride, w, undefined, { soft: true, stay: 2.2, ...(d ? { at: { tick, change: (run) => another(run, d) } } : {}) }), s = snapOf(g.rows, g.lets?.t, { ...SNAP, bySeen: true }); if (name !== 'as it is') { up += s && s.up >= 2 ? 1 : 0; whole += s && s.up >= 2 && s.nose >= 50 && s.high >= 0.6 && s.to45 !== null && s.to45 <= 0.4 ? 1 : 0; } console.log(`${name}: ${told(s)}${g.lets ? `, the game lets go ${(g.lets.t - (s?.t ?? 0)).toFixed(2)} s after the highest nose (${g.lets.why})` : ''}`); };
  say('as it is', o); for (const f of [1, -1]) { say(`${f} % speed`, o, { speed: 0.01 * f }); say(`${f} deg`, o, { way: f }); say(`${0.1 * f} m along`, o, { white: 0.1 * f }); say(`${0.1 * f} m from the crest`, o, { crest: 0.1 * f }); say(`the numbers ${f > 0 ? 'one step late' : 'one step early'}`, step(f)); }
  console.log(`of ten: ${up} stand 2 s, ${whole} of them with nose 50 at 0.6 and 45 below within 0.40 s`);
}
