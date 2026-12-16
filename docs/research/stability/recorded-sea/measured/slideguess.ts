/** The slide is the one thing the balance can't sense: it guesses it. How far off is the guess on the face of a wave, and how far with the tilt's part in the guess (`face.by`)? The balance's filter, run again over rides written
 * with `told.log: 'water'` (its senses made from the true ten, the commands as they were sent, the tilt read 0.1 s late and carried on), each kind from the ride's start.
 * usage: node slideguess.mjs <arms file> <arm> <rows `true`...> */
import { readFileSync } from 'node:fs';
import { scheduledDesign, DEFAULT_WEIGHTS } from '../../../../../src/physics/predictiveBalance';
import { lawAt, missing, smoothed, tilted } from '../curved';
const D = 180 / Math.PI, STEP = 1 / 60, [arms, arm, ...files] = process.argv.slice(2);
const A = JSON.parse(readFileSync(arms, 'utf8'))[arm].curved, W: any = { ...DEFAULT_WEIGHTS, plantFloor: 6, railRows: 'G12b', riderBody: 'two', twistLegs: 'braced' };
const KINDS: [string, number[] | undefined][] = [['level picture (now)', undefined], ['the tilt in the turn and the slide', [0, 0, 1, 1]], ['... and 0.5 in the roll', [0.5, 0, 1, 1]], ['0.5, 0.3, 1, 0.7', [0.5, 0.3, 1, 0.7]], ['all of it', [1, 1, 1, 1]]];
const off = KINDS.map(() => [] as [number, number, number][]);
for (const f of files) {
  const rides = new Map<string, any[]>();
  for (const l of readFileSync(f, 'utf8').split('\n')) if (l.startsWith('{"kind":"true"')) { const d = JSON.parse(l); if (!d.at || !d.w) continue; const k = `${f}|${d.wave}|${d.script}`; let q = rides.get(k); if (!q) rides.set(k, q = []); q.push(d); }
  for (const q of rides.values()) {
    const es = KINDS.map(() => new Array<number>(12).fill(0)); let rate = 0;
    for (let i = 0; i < q.length; i += 1) {
      const d = q[i], [v, depth, rail] = d.at, dd = smoothed((s) => scheduledDesign(Math.max(4, s), Math.min(0.45, depth), rail, W), v), c = lawAt(A, v, depth), old = i > 0 ? q[i - 1].u : [0, 0], ne = dd.phiE.length as number, x = d.x;
      const y = [x[2], x[3], x[7], x[6], x[7] - x[4], x[2] - x[0], x[3] - x[1]], at = Math.max(0, i - 6), then = (k: number): number => -q[Math.max(0, k)].w.cs / D;
      rate += 0.3 * ((then(at) - then(at - 3)) / (3 * STEP) - rate); const tilt = then(at) + rate * STEP * 6;
      KINDS.forEach(([, by], k) => {
        const e = es[k], out = missing(c, e, v, 1); if (by) tilted(c, dd, e, v, 1, tilt, by).z.forEach((z, j) => { out[j] += z; });
        const pred = Array.from({ length: ne }, (_, a) => { let s = dd.gammaE[a][0] * old[0] + dd.gammaE[a][1] * old[1]; for (let b = 0; b < ne; b += 1) s += dd.phiE[a][b] * e[b]; return a < 10 ? s + out[a] : s; });
        const inn = y.map((z, a) => { let s = z; for (let b = 0; b < ne; b += 1) s -= dd.cE[a][b] * pred[b]; return s; });
        for (let a = 0; a < ne; a += 1) { let s = pred[a]; for (let b = 0; b < y.length; b += 1) s += dd.l[a][b] * inn[b]; e[a] = s; }
        [x[0], x[1], x[2], x[3], x[4]].forEach((z, a) => { e[a] = z; }); e[6] = x[6]; e[7] = x[7]; e[8] = x[8]; e[9] = x[9];
        if (d.t > 1 && (d.w.lens ?? 0) === 0) off[k].push([-d.w.cs, e[5] - x[5], d.xh[5] - x[5]]);
      });
    }
  }
}
const p = (a: number[], z: number): number => { const s = a.map(Math.abs).sort((x, y) => x - y); return s[Math.floor(z * s.length)] ?? NaN; }, med = (a: number[]): number => { const s = a.slice().sort((x, y) => x - y); return s[Math.floor(s.length / 2)] ?? NaN; };
const BINS = [[-30, -12], [-12, -5], [-5, 5], [5, 12], [12, 30]];
console.log(`${off[0].length} ticks | the guess less the true slide, degrees: 68 % within | in the middle, by the tilt ${BINS.map((b) => b.join('..')).join(', ')}`);
console.log(`${'as the ride itself had it'.padEnd(38)} ${(p(off[0].map((z) => z[2]), 0.68) * D).toFixed(2)} | ${BINS.map(([a, b]) => (med(off[0].filter((z) => z[0] >= a && z[0] < b).map((z) => z[2])) * D).toFixed(1).padStart(6)).join(' ')}`);
KINDS.forEach(([n], k) => console.log(`${n.padEnd(38)} ${(p(off[k].map((z) => z[1]), 0.68) * D).toFixed(2)} | ${BINS.map(([a, b]) => (med(off[k].filter((z) => z[0] >= a && z[0] < b).map((z) => z[1])) * D).toFixed(1).padStart(6)).join(' ')}`));
