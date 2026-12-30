/** How soon the layer of white that runs with the wave is there: at places along the wave, from the moment their front turns white (`WHITE`), the layer's strength, thickness and speed over the time and over the way behind the edge. SEA WAVE ADDRESS */
import { readFileSync } from 'node:fs';
import { createWaterSample } from '../../../../../src/physics/SurfWater';
import { Player as Tape, seaOf, type Any } from '../../top-turn/tools/sea';
import { WHITE, edgeOf, lineAt } from './wave';

const E = process.env, DIR = E.SEA!, info = JSON.parse(readFileSync(`${DIR}/sea.json`, 'utf8')) as Any, sea = seaOf(readFileSync(E.ADDRESS!, 'utf8').trim(), info.swell, info.seed), { sim, water } = sea, tape = new Tape(sim, DIR, Number(E.WAVE)), { head } = tape, s = createWaterSample();
const first = head.frames.findIndex((f: Any) => f.t - head.placed >= head.stand! + 1), xs = new Map<number, { white?: number; rows: number[][] }>(), out: number[][] = [];
for (let i = first; i < head.frames.length; i += 6) {
  tape.apply(i); const f = head.frames[i] as Any, t = f.t - head.placed - head.stand!;
  sea.physical.withSurfaceNodeCache(() => {
    const e = edgeOf(sim, water, f); if (!Number.isFinite(e.x)) return;
    for (let x = Math.ceil(e.x); x < e.x + 40; x += 2) {
      const key = Math.round(x / 2) * 2; if (!tape.inside(key, e.z)) continue;
      const p = xs.get(key) ?? { rows: [] }, l = lineAt(water, key, e.z, 8); xs.set(key, p);
      if (p.white === undefined) { if (l.white <= WHITE || key - e.x > 4) continue; p.white = t; }
      let scale = 0, thick = 0, speed = 0, flow = 0;
      for (let z = l.crestZ - 1; z <= l.crestZ + 7; z += 0.25) { const u = water.sampleAt(key, water.surfaceAt(key, z) - 0.01, z, s); if ((u.lensScale ?? 0) * (u.lensShare === undefined ? 0 : 1) > scale) { scale = u.lensScale!; thick = u.lensThickness ?? 0; speed = Math.hypot(u.lensSpeedX ?? 0, u.lensSpeedZ ?? 0); flow = u.flowZ; } }
      out.push([t - p.white, key - e.x, scale, thick, speed, flow, l.crestY - l.troughY, water.sampleAt(key, l.crestY, l.crestZ, s).stillDepth]);
    }
  });
}
tape.close();
const mid = (a: number[]): number => { const b = [...a].sort((p, q) => p - q); return b.length ? b[b.length >> 1] : Number.NaN; };
console.log(`wave ${E.WAVE}: ${xs.size} places, high ${mid(out.map((r) => r[6])).toFixed(1)} m, still depth ${mid(out.map((r) => r[7])).toFixed(1)} m`);
for (const [name, k, step, most] of [['s since the front turned white', 0, 0.5, 6], ['m behind the edge', 1, 2, 30]] as const) { console.log(`${name}: strength, thickness m, layer m/s, flow at the surface to the beach m/s (middles)`); for (let a = 0; a < most; a += step) { const q = out.filter((r) => r[k] >= a && r[k] < a + step); if (q.length > 2) console.log(`  ${a.toFixed(1).padStart(4)}-${(a + step).toFixed(1).padEnd(4)} n ${String(q.length).padStart(4)}  ${[2, 3, 4, 5].map((j) => mid(q.map((r) => r[j])).toFixed(2)).join('  ')}`); } }
