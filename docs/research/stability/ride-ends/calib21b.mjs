// the rule as it will be used: the radius grows from 0.6 until eight other waves have look-alikes (0.75, 0.9, 1.1); then what share was up HOLD s later, by how many waves had a survivor
import { open, index, ask, HOLD } from './value21.mjs';
const d = open('all21'), old = (r) => r.fo !== 'next11', ix = index(d, old); let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const Q = []; while (Q.length < 12000) { const i = Math.floor(rnd() * d.N), r = d.rides[d.ride[i]]; if (!d.ok[i] || !old(r) || d.t[i] < 0.3) continue; if (d.left[i] === Infinity && r.watched - d.t[i] < HOLD) continue; Q.push(i); }
const T = {}; let none = 0, ll = 0, n = 0;
for (const i of Q) {
  let a; for (const R of [0.6, 0.75, 0.9, 1.1]) { a = ask(d, ix, i, R); if (a[0] >= 8) break; }
  if (a[0] < 8) { none += 1; continue; }
  const up = d.left[i] >= HOLD ? 1 : 0, s = a[1] / a[0], z = d.rides[d.ride[i]].z, k = s === 0 ? 'a none' : s < 0.1 ? 'b under .1' : s < 0.2 ? 'c under .2' : s < 0.35 ? 'd under .35' : s < 0.5 ? 'e under .5' : 'f half or more';
  for (const g of [z, 'all']) { const b = ((T[g] ??= {})[k] ??= [0, 0]); b[0] += 1; b[1] += up; } const p = Math.max(.01, Math.min(.99, a[2])); ll -= up ? Math.log(p) : Math.log(1 - p); n += 1;
}
console.log('HOLD', HOLD, 'moments', Q.length, 'without eight waves', none, 'log loss', (ll / n).toFixed(3));
for (const g of ['all', 'M', 'B']) console.log(g, Object.entries(T[g]).sort().map(([k, [a, b]]) => `${k}: ${b} of ${a} up (${(100 * b / a).toFixed(1)} %)`).join(' | '));
