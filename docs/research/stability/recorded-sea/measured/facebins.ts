/** The push of the face on the body, by speed, by side and by size: what the level picture leaves out of the lean's change, beside the lean's row of the law of the face and beside gravity alone, g·sin(tilt)/HEIGHT.
 * Means over `WIN` ticks of rides written with `told.log: 'water'`; down = the board rolls (against the water) toward the low side of the face. + = with the lean of that side, deg/s^2.
 * usage: node facebins.mjs <arms file> <arm> <rows `true`...>   env WIN=12 FROM=1 HEIGHT=0.9 ROW=<the lean's row> */
import { readFileSync } from 'node:fs';
import { scheduledDesign, DEFAULT_WEIGHTS } from '../../../../../src/physics/predictiveBalance';
import { lawAt, missing, smoothed, faceTerms } from '../curved';
const D = 180 / Math.PI, STEP = 1 / 60, [arms, arm, ...files] = process.argv.slice(2), WIN = Number(process.env.WIN ?? 12), FROM = Number(process.env.FROM ?? 1), HEIGHT = Number(process.env.HEIGHT ?? 0.9);
const ROW = (process.env.ROW ?? '-6.4772,-6.3028,-2.5464,-7.1385,0,0,0,0').split(',').map(Number);
const A = JSON.parse(readFileSync(arms, 'utf8'))[arm].curved, W: any = { ...DEFAULT_WEIGHTS, plantFloor: 6, railRows: 'G12b', riderBody: 'two', twistLegs: 'braced' };
interface Cell { left: number[]; law: number[]; grav: number[]; tilt: number[]; lean: number[]; rides: Set<string> }
const cells = new Map<string, Cell>(), SPEED = [4, 6, 8, 10, 14], TILT = [5, 10, 15, 20, 35];
for (const f of files) {
  const rides = new Map<string, any[]>();
  for (const l of readFileSync(f, 'utf8').split('\n')) if (l.startsWith('{"kind":"true"')) { const d = JSON.parse(l); if (!d.at || !d.w) continue; const k = `${f}|${d.wave}|${d.script}`; let q = rides.get(k); if (!q) rides.set(k, q = []); q.push(d); }
  for (const [ride, q] of rides) {
    let sum = { left: 0, law: 0, grav: 0, tilt: 0, lean: 0, v: 0, side: 0, n: 0 };
    for (let i = 0; i + 1 < q.length; i += 1) {
      const d = q[i], z = q[i + 1];
      if (d.t < FROM || Math.abs(z.t - d.t - STEP) > 0.004 || (d.w.lens ?? 0) > 0 || d.w.wet < 0.1) { sum = { left: 0, law: 0, grav: 0, tilt: 0, lean: 0, v: 0, side: 0, n: 0 }; continue; }
      const tilt = -d.w.cs / D, v = Math.max(3, d.v - d.w.fa), depth = d.at[1], dd = smoothed((s) => scheduledDesign(Math.max(4, s), Math.min(0.45, depth), d.at[2], W), v), c = lawAt(A, v, depth);
      const m = missing(c, d.x, v, 1); let was = dd.gamma[3][0] * d.u[0] + dd.gamma[3][1] * d.u[1] + m[3]; for (let b = 0; b < 10; b += 1) was += dd.phi[3][b] * d.x[b];
      const low = Math.sign(tilt) || 1; // counted toward the low side of the face
      sum.left += (low * (z.x[3] - was)) / STEP; sum.law += low * faceTerms(d.x, tilt, v).reduce((s: number, w: number, k: number) => s + w * ROW[k], 0); sum.grav += -(9.81 * Math.sin(Math.abs(tilt))) / HEIGHT;
      sum.tilt += Math.abs(tilt); sum.lean += low * d.x[2]; sum.v += v; sum.side += low * (d.x[0] - tilt); sum.n += 1;
      if (sum.n === WIN) {
        const n = WIN, tl = (sum.tilt / n) * D, sp = sum.v / n, rel = (sum.side / n) * D, b = TILT.findIndex((x, j) => tl >= x && tl < TILT[j + 1]), s = SPEED.findIndex((x, j) => sp >= x && sp < SPEED[j + 1]);
        if (b >= 0 && b < TILT.length - 1 && s >= 0 && s < SPEED.length - 1) {
          const key = `${rel > 3 ? 'rolled to the low side' : rel < -3 ? 'rolled to the high side' : 'flat on the water'}|${SPEED[s]}-${SPEED[s + 1]} m/s|${TILT[b]}-${TILT[b + 1]}°`;
          let c2 = cells.get(key); if (!c2) cells.set(key, c2 = { left: [], law: [], grav: [], tilt: [], lean: [], rides: new Set() });
          c2.left.push((sum.left / n) * D); c2.law.push((sum.law / n) * D); c2.grav.push((sum.grav / n) * D); c2.tilt.push(tl); c2.lean.push((sum.lean / n) * D); c2.rides.add(ride);
        }
        sum = { left: 0, law: 0, grav: 0, tilt: 0, lean: 0, v: 0, side: 0, n: 0 };
      }
    }
  }
}
const mid = (a: number[]): number => { const s = [...a].sort((x, y) => x - y); return s[Math.floor(s.length / 2)]; };
console.log(`the middle of means over ${WIN} ticks, deg/s^2, + = toward the low side of the face\n${'the board'.padEnd(26)}${'speed'.padEnd(12)}${'tilt'.padEnd(10)}  n rides | left out | the law | gravity alone | lean toward the low side`);
for (const key of [...cells.keys()].sort()) { const c = cells.get(key)!; if (c.left.length < 8) continue; const [a, b, t] = key.split('|'); console.log(`${a.padEnd(26)}${b.padEnd(12)}${t.padEnd(10)}${String(c.left.length).padStart(4)} ${String(c.rides.size).padStart(4)} | ${mid(c.left).toFixed(0).padStart(7)}  | ${mid(c.law).toFixed(0).padStart(6)}  | ${mid(c.grav).toFixed(0).padStart(6)}        | ${mid(c.lean).toFixed(0).padStart(4)}°`); }
