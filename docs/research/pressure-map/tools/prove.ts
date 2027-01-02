/**
 * Dev only: the clip method (`clipPress.ts`) on our own surfer, whose true numbers the engine knows: first from the exact joints, for every
 * `tilt` of the push along the board, then with each joint off by a hand's width.
 *   node prove.mjs <loads.json> [...]
 */
import { readFileSync } from 'node:fs';
import { Quaternion, Vector3 } from 'three';
import { WORKS, type V } from '../../../../src/scene/rig/bodyLoad';
import { TILT, guess } from './clipPress';

const rows = process.argv.slice(2).flatMap((f) => JSON.parse(readFileSync(f, 'utf8')).rows.filter((r: any) => r && r.t > 0.5 && r.load > 0.5));
const mid = (v: number[]) => { const s = [...v].sort((a, b) => a - b); return s.length ? s[Math.floor(s.length / 2)] : NaN; }, far = (v: number[], q = 0.68) => { const s = v.map(Math.abs).sort((a, b) => a - b); return s[Math.floor(s.length * q)]; };
let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }, gauss = () => Math.sqrt(-2 * Math.log(rnd())) * Math.cos(2 * Math.PI * rnd());
const turned = (r: any, v: V) => new Vector3(...(v as [number, number, number])).applyQuaternion(new Quaternion().fromArray(r.board.slice(3, 7))).toArray() as V;
function run(name: string, tilt: number, noise: number, pick = (_: any) => true) {
  const e: number[] = [], l: number[] = [], w: Record<string, number[]> = Object.fromEntries(WORKS.map((k) => [k, []])), hard: number[] = [];
  for (const r of rows) {
    if (!pick(r)) continue;
    const p = r.places.map((x: number) => x + noise * gauss()), g = guess(p, turned(r, [0, 1, 0]), turned(r, [0, 0, 1]), { tilt });
    e.push(g.raw - r.front); l.push(g.load - r.load);
    for (const k of WORKS) w[k].push(g.loads.share[k] - r.share[k]);
    const top = (s: any) => WORKS.reduce((a, b) => (s[b] > s[a] ? b : a));
    hard.push(top(g.loads.share) === top(r.share) ? 1 : 0);
  }
  console.log(`${name.padEnd(34)} n ${String(e.length).padStart(5)} | front share off: middle ${(mid(e) * 100).toFixed(0).padStart(4)}, two of three within ${(far(e.map((x) => x - mid(e))) * 100).toFixed(0).padStart(3)} (raw ${(far(e) * 100).toFixed(0)}) points | load ${mid(l).toFixed(2)} +- ${far(l).toFixed(2)} | joints within: ${WORKS.map((k) => `${k.replace('left', 'F').replace('right', 'R')} ${(far(w[k]) * 100).toFixed(0)}`).join(', ')} | same hardest ${(100 * hard.reduce((a, b) => a + b, 0) / hard.length).toFixed(0)} %`);
}
for (const t of [0, 0.25, 0.5, 0.75, 1]) run(`exact joints, tilt ${t}`, t, 0);
for (const n of [0.02, 0.05, 0.08]) run(`every joint off by ${n * 100} cm`, TILT, n);
run('exact, lean under 20', TILT, 0, (r) => Math.abs(r.as.roll) < 15); run('exact, board rolled over 30', TILT, 0, (r) => Math.abs(r.as.roll) > 30);
