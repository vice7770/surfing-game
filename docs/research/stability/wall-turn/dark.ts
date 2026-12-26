/**
 * What the game's fall test would say while it is asleep. It looks only while the feet carry a fifth of the weight or more (`CAPTURE_LOAD`); in the turn at the top they carry about that much, so a ride may pass where the test, awake, would call a fall,
 * and a ride a centimetre beside it wakes it there. Told tick by tick: the weight on the feet (least and most of the tick's steps), how many of the steps the test slept, how near it was to a fall awake, and how near asleep.
 *   env ADDRESS=<file> [WAVEGZ | SEA …] RIDE=<jsonl>[:line] [TABLE=<table.json>] [OFF='[[0,0],[0.01,0]]' (m along, ahead)] [FROM=0.1 TILL=0.7 (s after the highest nose)] node dist/wall-turn/dark.mjs
 */
import { readFileSync } from 'node:fs';
import { LIMITS, LOT, W, Z, bench, off, sense, type Answers } from './answers';
import { exactSea } from './exactSea';
import { STEP, clamp, r, rideOf, wallOf, type Any, type Ride } from './wholeRide';
import { valueAt, type Part } from '../../../../src/dev/bodyPlan';

exactSea(); const E = process.env, [file, which] = E.RIDE!.split(':'), lines = readFileSync(file, 'utf8').trim().split('\n').map((l) => JSON.parse(l) as Any).filter((x) => x.spec), line = lines[Number(which ?? lines.length - 1)], o = rideOf(line.spec), w = wallOf(line), raw = E.TABLE ? (JSON.parse(readFileSync(E.TABLE, 'utf8')) as Any) : undefined, T: Answers | undefined = raw && ({ ...raw, S: Float64Array.from(raw.S), K: Float64Array.from(raw.K), n: raw.n ?? Z } as Answers), top = Number(E.TOP ?? 2.28), from = Number(E.FROM ?? 0.1), till = Number(E.TILL ?? 0.7);
for (const [along, ahead] of JSON.parse(E.OFF ?? '[[0,0]]') as [number, number][]) {
  const x: Ride = { ...o, start: { ...o.start, along: (o.start as Any).along + along, ahead: o.start.ahead + ahead } as Any }, { run, body, held, step, fell } = bench(x, w), rider = run.session.rider as Any, { human } = rider, test = human.capture; let list: number[][] = [];
  human.capture = (offset: Any, velocity: Any, felt: Any, half: number, front: number, back: number, reachX: number, reachZ: number, load: number, h: number): Any => {
    const q = test(offset, velocity, felt, half, front, back, reachX, reachZ, load, h), g = Math.hypot(felt.x, felt.y, felt.z) || 1e-6, nx = felt.x / g, ny = felt.y / g, nz = felt.z / g, height = Math.max(0.2, offset.x * nx + offset.y * ny + offset.z * nz), omega = Math.sqrt(Math.max(0.5, g) / height), v = velocity.x * nx + velocity.y * ny + velocity.z * nz, px = offset.x - height * nx, pz = offset.z - height * nz, across = px + (velocity.x - v * nx) / omega, alongs = pz + (velocity.z - v * nz) / omega;
    const beyond = Math.max(Math.abs(across) / (half + reachX), alongs >= 0 ? alongs / (front + reachZ) : -alongs / (back + reachZ)), past = Math.max(Math.abs(px) / half, pz >= 0 ? pz / front : -pz / back); list.push([load, human.frozen ? 1 : 0, Math.min(beyond, past), g, across, alongs]); return q;
  };
  const put: Partial<Record<Part, number>> = {}, here = new Float64Array(W), dx = new Float64Array(T?.n ?? Z); held.put = (k: Part): number | undefined => put[k]; console.log(`the board ${along} m along, ${ahead} m ahead${T ? ', with its table' : ''}: s after the top | weight least-most | asleep of steps | awake: how near a fall | asleep: how near`);
  for (let k = 0; k < Math.round((top + till) / STEP); k += 1) {
    if (T && k >= T.from && k - T.from < T.ticks) { sense(run, here, 0); off(here, T.S, (k - T.from) * W, dx); const j = Math.floor((k - T.from) / T.hold), M = T.parts.length; T.parts.forEach((p, i) => { let y = 0; for (let l = 0; l < T.n; l += 1) y += T.K[(j * M + i) * T.n + l] * dx[l]; const [lo, hi] = LIMITS[p]; put[p] = r(clamp((valueAt(body[p], body, (k + 1) * STEP) ?? 0) + y * LOT[p], lo, hi), 5); }); } else for (const p of Object.keys(put) as Part[]) delete put[p];
    list = []; step(); const t = r((k + 1) * STEP - top); if (t < from) continue; const awake = list.filter((q) => !q[1]), asleep = list.filter((q) => q[1]), most = (l: number[][]): string => (l.length ? Math.max(...l.map((q) => q[2])).toFixed(2) : ' -  ');
    console.log(`  ${t.toFixed(2)} | ${Math.min(...list.map((q) => q[0])).toFixed(2)}-${Math.max(...list.map((q) => q[0])).toFixed(2)} | ${asleep.length}/${list.length} | ${most(awake)} | ${most(asleep)} | felt ${list[list.length - 1]?.[3].toFixed(1)} m/s2, the point ${list[list.length - 1]?.[4].toFixed(2)} across ${list[list.length - 1]?.[5].toFixed(2)} along${fell() ? ` | FALLS ${fell()}` : ''}`); if (fell()) break;
  }
}
