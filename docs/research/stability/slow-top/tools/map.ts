/** What a recorded wave looks like beside its white: SEA=<folder> WAVE=<n> [EVERY=1] [ADDRESS=<file>] prints, per moment, the line of the crest along the wave. */
import { readFileSync } from 'node:fs';
import { Player as Tape, seaOf, type Any } from '../../top-turn/tools/sea';
import { WHITE, lineAt } from './wave';

const E = process.env, DIR = E.SEA!, info = JSON.parse(readFileSync(`${DIR}/sea.json`, 'utf8')) as Any, sea = seaOf(readFileSync(E.ADDRESS!, 'utf8').trim(), info.swell, info.seed), { sim, water } = sea, tape = new Tape(sim, DIR, Number(E.WAVE)), { head } = tape, xs = (sim.solver as Any).xCenters as number[], zs = (sim.solver as Any).zCenters as number[];
const f0 = (x: number, d = 1): string => x.toFixed(d).padStart(6);
let next = head.stand!;
for (let i = 0; i < head.frames.length; i += 1) {
  const f = head.frames[i] as Any; if (f.t - head.placed < next - 1e-6) continue; next += Number(E.EVERY ?? 1);
  tape.apply(i);
  const x0 = xs[f.c0 + 5], x1 = xs[f.c0 + f.w - 6], z0 = zs[f.r0 + 8], z1 = zs[f.r0 + f.n - 14], mid = (x0 + x1) / 2;
  let near = z0, best = -Infinity; for (let z = z0 + 12; z <= z1 - 14; z += 0.5) { const y = water.surfaceAt(mid, z); if (y > best) { best = y; near = z; } }
  const cells = []; let from = near; const out = new Map<number, Any>();
  for (let x = mid; x <= x1; x += 2) { const l = lineAt(water, x, from); from = l.crestZ; out.set(x, l); } from = near; for (let x = mid - 2; x >= x0; x -= 2) { const l = lineAt(water, x, from); from = l.crestZ; out.set(x, l); }
  for (const x of [...out.keys()].sort((a, b) => a - b)) { const l = out.get(x); cells.push(`${f0(x - sea.startX, 0)} z${f0(l.crestZ - sea.startZ)} high${f0(l.crestY - l.troughY)} white ${l.white.toFixed(2)}${l.white > WHITE ? '*' : ' '} at ${f0(l.whiteZ - l.crestZ)} steep ${f0(l.steep, 0)} at ${f0(l.steepZ - l.crestZ)}`); }
  console.log(`t ${(f.t - head.placed - head.stand!).toFixed(1)} s after the stand, window x ${f0(x0 - sea.startX)}..${f0(x1 - sea.startX)}, z ${f0(z0 - sea.startZ)}..${f0(z1 - sea.startZ)}\n  ${cells.filter((_, k) => k % 2 === 0).join('\n  ')}`);
}
tape.close();
