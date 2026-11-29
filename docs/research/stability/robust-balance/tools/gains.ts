/**
 * 3.6r: the gains K and the filter's gain L of an arm beside today's, at the gate's points (README §0.3), the blend at
 * rail 0 and at the 12° cap. K's main entries (the ankle's row on φ, θ, β; the twist's on r, β; model signs, rad or
 * N·m per state unit), ‖K‖_F, ‖L‖_F and ‖L − L_today‖_F / ‖L_today‖_F.
 *
 *   node <s>/gains.mjs <label> <arm> [<stance> [<noise logs> [<lqr logs>]]]     arm: picture | rail | filter
 */
import { POINTS } from './gateLib';
import { CAP, blendOf, f, factory, fadeF, railF, todayF, weightsOf, type Factory } from './r';

const [label, armName, stance, noiseArg, lqrArg] = process.argv.slice(2);
const arm: Factory = armName === 'picture' ? fadeF : armName === 'rail' ? railF
  : factory(weightsOf(noiseArg.split(',').map(Number).map(Math.exp), lqrArg ? lqrArg.split(',').map(Number).map(Math.exp) : null));
const fro = (m: number[][]) => Math.sqrt(m.reduce((s, r) => s + r.reduce((t, v) => t + v * v, 0), 0));
console.log(`### ${label}`);
console.log('');
console.log('| stance, speed, rail | K ankle on φ / θ / β (today\'s) | K twist on r / β (today\'s) | ‖K‖ arm / today\'s | ‖L‖ arm / today\'s | ‖ΔL‖ / ‖L_today‖ |');
console.log('| --- | --- | --- | --- | --- | --- |');
for (const p of POINTS.filter((x) => !stance || stance === 'all' || x.stance === stance)) for (const [rn, r] of [['0', 0], ['cap', CAP]] as const) {
  const a = blendOf(arm, p.v, p.depth, r), t = blendOf(todayF, p.v, p.depth, r);
  const dl = fro(a.l.map((row, i) => row.map((v, j) => v - t.l[i][j]))) / fro(t.l);
  console.log(`| ${p.stance} ${p.v}, ${rn} | ${f(a.k[0][0], 2)} / ${f(a.k[0][2], 2)} / ${f(a.k[0][5], 2)} (${f(t.k[0][0], 2)} / ${f(t.k[0][2], 2)} / ${f(t.k[0][5], 2)}) | ${f(a.k[1][4], 0)} / ${f(a.k[1][5], 0)} (${f(t.k[1][4], 0)} / ${f(t.k[1][5], 0)}) | ${f(fro(a.k), 1)} / ${f(fro(t.k), 1)} | ${f(fro(a.l), 3)} / ${f(fro(t.l), 3)} | ${f(dl, 3)} |`);
}
console.log('');
