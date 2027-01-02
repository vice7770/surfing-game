// The largest jump of what a board's sample gets between two places 1 mm apart across the wave (WAY=across), between two moments 1 ms apart going with the crest (WAY=time), and between
// two places 1 mm apart along it (WAY=along). Ages count from the lip's release, d from the crest toward the beach.
import { PoolWave } from 'TREE/src/wave/pool/PoolWave';
import { TUBE_RUN, tubeFloor } from 'TREE/src/wave/pool/TubeRun';
import { createWaterSample } from 'TREE/src/physics/SurfWater';
const H = Number(process.env.H ?? 2), focus = { x: 84.4, z: -213 }, WAY = process.env.WAY ?? 'across', Y = Number(process.env.Y ?? 9);
Object.assign(TUBE_RUN, JSON.parse(process.env.TUBE_RUN ?? '{}'));
const wave = new PoolWave(focus as never, H, 'on') as any, floor = tubeFloor(focus, H), o: any = createWaterSample();
const look = (x: number, z: number, t: number): number[] => { o.bedY = -floor(x, z); const rise = wave.sampleSurface(x, Y, z, o, t); return [o.surfaceY, o.slopeX, o.slopeZ, o.flowX, o.flowZ, rise]; };
const crestAt = (x: number, age: number): [number, number] => { const p0 = wave.at(x, -150, 40), t = 40 - p0.age + age; for (let q = -330; q < 30; q += 2) { const p = wave.at(x, q, t); if (Math.abs(p.age - age) < 1e-6) return [p.crest, t]; } return [NaN, t]; };
const names = ['level m', 'slopeX', 'slopeZ', 'flowX m/s', 'flowZ m/s', 'rise m/s'], best = names.map(() => ({ v: 0, lane: 0, a: 0, d: 0 }));
const note = (was: number[] | undefined, now: number[], lane: number, a: number, d: number): void => { if (was) now.forEach((v, i) => { const s = Math.abs(v - was[i]); if (s > best[i].v) best[i] = { v: s, lane, a, d }; }); };
let n = 0;
for (let lane = 19.3; lane > -110; lane -= WAY === 'along' ? 9.1 : 7.7) {
  const x = focus.x + lane;
  if (WAY === 'across') for (let a = -1; a <= 5.0001; a += 0.1) { const [c, t] = crestAt(x, a); if (!(c < -14)) continue; let last: number[] | undefined; for (let k = -1500; k <= 5500; k += 1) { const now = look(x, c + k / 1000, t); note(last, now, lane, a, k / 1000); last = now; n += 1; } }
  if (WAY === 'time') for (let d = -1.45; d <= 5.5; d += 0.1) { const [c, t0] = crestAt(x, -0.1); if (!(c < -50)) continue; let last: number[] | undefined; for (let k = 0; k <= 5200; k += 1) { const now = look(x, c + d + wave.speed * k / 1000, t0 + k / 1000); note(last, now, lane, -0.1 + k / 1000, d); last = now; n += 1; } }
  if (WAY === 'along') for (let a = -0.5; a <= 4.0001; a += 0.15) for (let d = -1.4; d <= 5.5; d += 0.23) { const [c, t] = crestAt(x, a); if (!(c < -20)) continue; let last: number[] | undefined; for (let k = -600; k <= 600; k += 1) { const now = look(x + k / 1000, c + d, t); note(last, now, lane + k / 1000, a, d); last = now; n += 1; } }
}
console.log(`${WAY}, ${n} looks: ` + best.map((b, i) => `${names[i]} ${b.v.toFixed(4)} (lane ${b.lane.toFixed(2)}, ${b.a.toFixed(2)} s, ${b.d.toFixed(3)} m)`).join('; '));
