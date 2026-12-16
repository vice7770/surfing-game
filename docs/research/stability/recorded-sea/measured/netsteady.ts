/** The steady turns the learned forward model knows (`netTurn`): per speed and lean the roll, turn, slide and commands at which a tenth of a second changes nothing; then the gains there.
 * usage: node netsteady.mjs <net.json> [depth 0.3] [load, or 0: what the lean weighs]   env AL CS NOSE (deg) VY WET TWIST (deg): the water and the hips it is asked for */
import { readFileSync } from 'node:fs';
import { blockGains, netSlope, netTurn, type Net } from '../net';
const net = JSON.parse(readFileSync(process.argv[2], 'utf8')) as Net, dep = Number(process.argv[3] ?? 0.3), load = Number(process.argv[4] ?? 0), D = 180 / Math.PI, E = process.env, num = (k: string, d: number): number => Number(E[k] ?? d);
const look = { vy: num('VY', -0.3), al: num('AL', -2), cs: num('CS', 0), sl: Math.hypot(num('AL', -2), num('CS', 0)), nose: num('NOSE', 0), wet: num('WET', 0.25) }, twist = num('TWIST', 0) / D;
console.log(' v  lean:  roll  turn slide ankle (deg) trunk (N m) | flat water g tan(lean)/v | miss | ankle by: ' + (E.GAINS ? 'roll r.rate lean l.rate turn slide twist trunk' : ''));
for (const v of [6, 7, 8, 9, 10, 11]) {
  let from: number[] | undefined;
  for (let L = 5; L <= 55; L += 5) {
    const at = { v, depth: dep, load: load || 1 / Math.cos((0.83 * L) / D), look }, r = netTurn(net, L / D, twist, at, from, 40); from = r.p;
    let g = '';
    if (E.GAINS) { const s = netSlope(net, r.x, r.u, at), w = [0.05, 0.5, 0.05, 0.25, 0.2, 0.02, 0.5, 1], b = blockGains(s.A, s.B, [...w.map((z) => 0.1 / (z * z)), 0, 0], [0.09, 60, 0.09, 60].map((z) => 0.05 / (z * z)), undefined, 400); g = b.k[0].slice(0, 8).map((z) => z.toFixed(2).padStart(6)).join(' ') + ' off ' + b.off.toExponential(1); }
    if (L % 10 === 5 || L >= 40) console.log(`${String(v).padStart(2)}  ${String(L).padStart(3)} : ${r.p.map((z, i) => (i < 4 ? z * D : z).toFixed(1).padStart(6)).join('')} | ${(((9.81 * Math.tan(L / D)) / v) * D).toFixed(1).padStart(5)} | ${r.miss.toFixed(3)} | ${g}`);
  }
}
