// The picture's own side force, term by term, at the ride's true states, against the side force the ride's motion needs. usage: rows.mjs <runs/run> <name> <seeds>
import { readFileSync } from 'node:fs';
import { plantAt, railTableFor, bodyInertiaAt, stanceAt, type DesignWeights } from '../../../../../src/physics/predictiveBalance';
const [run, name, seeds] = process.argv.slice(2);
const D = 180 / Math.PI, G = 9.81, M = 73, H = 3;
const table = railTableFor({ railRows: 'G12b' } as unknown as DesignWeights);
const opt = (rail: number): any => ({ rail: rail / D, sink: false, body: true, plantFloor: 6, stanceDeep: true, railTable: table });
for (const v of [7, 8, 9, 10, 11]) for (const r of [0, 4, 8, 12]) { const { y } = plantAt(v, 0.3, opt(r)); if (v === 7 && r === 0) console.log('speed rail | side force per rad: roll, slip; per rad/s: turn, roll rate | roll moment per rad: roll, slip; turn, roll rate | yaw moment per rad: roll, slip; turn, roll rate | roll inertia, board yaw, rider yaw, board mass, height, feet station, deck height | coupling', Object.keys(y).join(',')); console.log(`${v} ${String(r).padStart(2)} | ${[y.heelSide, y.slipSide, y.yawSide, y.rollRateSide].map((z) => z.toFixed(0).padStart(6)).join(' ')} | ${[y.heelRoll, y.slipRoll, y.yawRoll, y.rollDamping].map((z) => z.toFixed(0).padStart(6)).join(' ')} | ${[y.heelYaw, y.slipYaw, y.yawDamping, y.rollRateYaw].map((z) => z.toFixed(0).padStart(6)).join(' ')} | ${[y.boardRollInertia, y.boardYawInertia, y.riderYawInertia, y.boardMass, y.height, y.feetStation, y.deckHeight].map((z) => z.toFixed(2)).join(' ')}${v === 7 && r === 0 ? ' ' + JSON.stringify(y.body) : ''}`); }
type Row = any;
const rides = new Map<string, Map<number, Row>>();
for (const s of seeds.split(',')) for (const l of readFileSync(`${run}/${name}/T2/big_s${s}.jsonl`, 'utf8').split('\n')) {
  if (!l.startsWith('{"kind":"km"')) continue;
  const r = JSON.parse(l); const k = `${s}|${r.script}|${r.wave}`; if (!rides.has(k)) rides.set(k, new Map()); rides.get(k)!.set(r.n, r);
}
const B = new Map<number, number[][]>();
for (const rows of rides.values()) {
  const r0 = [...rows.values()].find((r) => r.n >= 30); if (!r0) continue;
  for (const [n, a] of rows) {
    const p = rows.get(n - H), b = rows.get(n + H); if (!p || !b || n < 9) continue;
    const sg = r0.rx[2] > 0 ? 1 : -1; const psi = a.w[20], e = [-sg * Math.cos(psi), 0, sg * Math.sin(psi)];
    const acc = (o: number): number => { const g = [0, 2].map((i) => (b.w[o + i] - 2 * a.w[o + i] + p.w[o + i]) * 3600 / (H * H)); return g[0] * e[0] + g[1] * e[2]; };
    const x = a.x.map((v: number) => sg * v); const { y } = plantAt(a.v, a.dep, opt(12));
    // The ride's: the body's mass by its own centre, the board's by the feet point; picture: the water's side force from its rows.
    const body = M * acc(0), board = y.boardMass * acc(6);
    const key = Math.floor(x[0] * D / 5) * 5; if (!B.has(key)) B.set(key, []);
    B.get(key)!.push([x[0] * D, x[5] * D, x[4] * D, x[1] * D, body + board, y.heelSide * x[0], y.slipSide * x[5], y.yawSide * x[4], y.rollRateSide * x[1], (a.w[18] / (M * G)), body, a.v, (a.w[18] + y.boardMass * G) * Math.tan(x[0])]);
  }
}
const med = (q: number[]): number => { const s = [...q].sort((a, b) => a - b); return s[s.length >> 1]; };
console.log('\nroll bin steps | roll slip turn rollrate v load | side force in the ride, N | the picture: total = roll + slip + turn + roll rate | the weight on the deck x tan(roll)');
for (const k of [...B.keys()].sort((a, b) => a - b)) { const q = B.get(k)!; if (q.length < 50) continue; const m = (i: number): number => med(q.map((z) => z[i])); const tot = med(q.map((z) => z[5] + z[6] + z[7] + z[8]));
  console.log(`${String(k).padStart(4)} ${String(q.length).padStart(5)} | ${m(0).toFixed(1).padStart(5)} ${m(1).toFixed(1).padStart(5)} ${m(2).toFixed(0).padStart(4)} ${m(3).toFixed(0).padStart(5)} ${m(11).toFixed(1)} ${m(9).toFixed(2)} | ${m(4).toFixed(0).padStart(6)} | ${tot.toFixed(0).padStart(6)} = ${[5, 6, 7, 8].map((i) => m(i).toFixed(0).padStart(5)).join(' ')} | ${m(12).toFixed(0).padStart(6)}`); }
