/**
 * Why a plate rolled 30 to 45 degrees rights itself harder than the law of the small rolls says (K = 0.055 load beam / (trim wetted length)): the same plate at the same upward load, one thing changed at a time.
 *   node …/split.mjs     env V, TRIMS, ROLLS, LOAD, ARMS
 */
import { rolled, solve, type Arm } from './rolled';
const E = process.env, D = 180 / Math.PI, nums = (s: string): number[] => s.split(',').map(Number), b = 0.464, load = Number(E.LOAD ?? 1000), f = (x: number, n = 2): string => x.toFixed(n);
const mean = (x: number[]): number => x.reduce((a, c) => a + c, 0) / x.length;
for (const arm of (E.ARMS ?? 'shipped,on,wet').split(',') as Arm[]) for (const roll of nums(E.ROLLS ?? '10,20,30,40,45')) {
  const rows = nums(E.V ?? '7,8.5,10').flatMap((v) => nums(E.TRIMS ?? '7,10').map((trim) => {
    const p = rolled(trim, roll, solve(load, (d) => rolled(trim, roll, d, v, b, arm).lift), v, b, arm), r = roll / D, law = 0.055 / ((trim / D) * p.lambda);
    // The moment's three factors: the push for the load, the place of the push for what the law's small roll says of it, and in that the slope of the waterline over the beam (tan for the angle).
    return { K: p.moment / (r * load * b) / law, push: p.push / load, slope: Math.tan(r) / r, place: p.at / (law * Math.tan(r)), at: p.at };
  }));
  console.log(`${arm.padEnd(7)} roll ${roll}: moment / law ${f(mean(rows.map((q) => q.K)))} (${f(Math.min(...rows.map((q) => q.K)))} to ${f(Math.max(...rows.map((q) => q.K)))}) = push / load ${f(mean(rows.map((q) => q.push)))} x tan / angle ${f(rows[0].slope)} x the rest, the place of the push for its wetted length ${f(mean(rows.map((q) => q.place)))} (${f(Math.min(...rows.map((q) => q.place)))} to ${f(Math.max(...rows.map((q) => q.place)))}); place ${rows.map((q) => f(q.at, 3)).join(' ')} b`);
}
