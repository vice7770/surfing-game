/** Dev only: the clip method on one stretch of our own stored ride, moment by moment: own.mjs <loads.json> <from s> <to s> <every n>. In brackets the front share with the push taken straight up. */
import { readFileSync } from 'node:fs';
import { Quaternion, Vector3 } from 'three';
import { guess } from './clipPress';
const [file, a, b, e] = process.argv.slice(2), rows = JSON.parse(readFileSync(file, 'utf8')).rows.filter((r: any) => r && r.t >= +a && r.t <= +b), off: number[] = [], lo: number[] = [];
rows.forEach((r: any, i: number) => { const q = new Quaternion().fromArray(r.board.slice(3, 7)), t = (v: number[]) => new Vector3(v[0], v[1], v[2]).applyQuaternion(q).toArray() as any;
  const g = [0, 1].map((tilt) => guess(r.places, t([0, 1, 0]), t([0, 0, 1]), { tilt })); off.push(Math.min(1, Math.max(0, g[1].raw)) - r.front); lo.push(Math.min(1.72, g[1].load) - r.load);
  if (i % +e === 0) console.log(r.t.toFixed(2), `nose up ${(Math.asin(t([0, 0, 1])[1]) * 57.3).toFixed(0)}`, `true front ${(100 * r.front).toFixed(0)} load ${r.load.toFixed(2)} | clip method ${(100 * g[1].raw).toFixed(0)} (${(100 * g[0].raw).toFixed(0)}) load ${Math.min(1.72, g[1].load).toFixed(2)}`); });
const q = (v: number[], p: number) => [...v].sort((x, y) => x - y)[Math.floor(p * (v.length - 1))]; console.log('front off: middle', (100 * q(off, .5)).toFixed(0), 'two of three', (100 * q(off, .16)).toFixed(0), (100 * q(off, .84)).toFixed(0), '| load off', q(lo, .5).toFixed(2), q(lo, .16).toFixed(2), q(lo, .84).toFixed(2));
