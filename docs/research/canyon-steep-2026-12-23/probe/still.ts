/**
 * How still the steep face is for somebody who rides with it: the place at one share of the height, `a` m ahead of the white, over a recorded sea.
 * The root mean square of its acceleration, across shore and up, read 20 times a second as in STEEP.md (and at every step). Env: REC.
 */
import { SteepFaceTracker } from '../../../../src/wave/SteepFaceTracker';
import { emptyLane, steepHeight, steepPlace, type SteepPoint } from '../../../../src/wave/steepMap';
import { RecordedSea } from './sea';

const sea = new RecordedSea(process.env.REC!), way = -1 as const, tracker = new SteepFaceTracker(way, { from: 40, reef: 67, to: -70 }), { map } = tracker;
const lane = emptyLane(), point: SteepPoint = { z: 0, q: 0, w: 0 }, AT = [[1, 0.15], [1, 0.3], [1, 0.6], [1, 0.85], [4, 0.15], [4, 0.3], [4, 0.6], [4, 0.85]];
const path = new Map<string, number[][]>(); let last = NaN;
for (let n = 0; n < sea.count; n += 1) {
  sea.load(n); tracker.update(sea, sea.time, n ? sea.time - last : 1 / 60); last = sea.time;
  for (const wave of tracker.read()) for (const [a, q] of AT) {
    const x = wave.front + way * a;
    if (!(map.count(wave.slot) > 0) || !map.laneAt(wave.slot, x, lane) || lane.g < 0.6) continue;
    const y = lane.low + q * (lane.top - lane.low), at = (u: number) => { steepPlace(lane, u, point); return steepHeight(lane, point, sea.eta(x, lane.zc + u)); };
    let lo = 0.05 * lane.L, hi = lane.L; if (at(lo) < y) lo = 0; for (let i = 0; i < 30; i += 1) { const mid = 0.5 * (lo + hi); if (at(mid) > y) lo = mid; else hi = mid; }
    at(lo); const key = `${wave.id} ${a} ${q}`; if (!path.has(key)) path.set(key, []); path.get(key)!.push([n, point.z, y, lane.d, lane.g, wave.speed, x]);
  }
}
const rms = (v: number[]) => (v.length ? Math.sqrt(v.reduce((s, p) => s + p * p, 0) / v.length) : NaN);
const shake = (P: number[][], j: number, step: number) => { const v: number[] = []; for (let i = 2 * step; i < P.length; i += step) if (P[i][0] - P[i - 2 * step][0] === 2 * step) v.push((P[i][j] - 2 * P[i - step][j] + P[i - 2 * step][j]) * (60 / step) ** 2); return v; };
console.log(`${sea.head.swell} ${sea.head.seed}: root mean square, m/s2 (the most in brackets), read 20 times a second`);
for (const [key, P] of path) {
  if (P.length < 120) continue; const [id, a, q] = key.split(' ');
  const f = (j: number, s: number) => { const v = shake(P, j, s); return `${rms(v).toFixed(2)} (${Math.max(...v.map(Math.abs)).toFixed(1)})`; };
  console.log(`wave ${id}, ${a} m ahead at ${q}: ${(P.length / 60).toFixed(1)} s; across ${f(1, 3)}, up ${f(2, 3)}, along ${f(6, 3)}; at every step: across ${f(1, 1)}, up ${f(2, 1)}`);
}
// SHOW=wave,a,q: that place's strongest readings, second by second.
if (process.env.SHOW) {
  const P = path.get(process.env.SHOW.split(',').join(' '))!, by = new Map<number, number>();
  for (let i = 6; i < P.length; i += 3) if (P[i][0] - P[i - 6][0] === 6) { const v = (P[i][1] - 2 * P[i - 3][1] + P[i - 6][1]) * 400, t = Math.round(2 * (sea.head.steps[P[i][0]][0])) / 2; if (Math.abs(v) > Math.abs(by.get(t) ?? 0)) by.set(t, v); }
  console.log([...by].map(([t, v]) => `${t}: ${v.toFixed(1)}`).join('  '));
}
