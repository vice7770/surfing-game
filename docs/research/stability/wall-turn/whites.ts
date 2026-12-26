/**
 * Where and when every wave of a sea begins to break (order 24, "Where a surfer has to wait" in LINE.md). The sea is run the game's way with nobody in it. Five times a second every crest is looked for on lines straight out from the beach, 5 m apart: where it is, how high over the still water, how low the water in front of it, and whether
 * it is white there (the sea's own breaking strength over 0.15 from 2 m behind the crest to 6 m in front, the number by which the test surfers look for the white). `whites.py` ties the crests of one wave together, backwards from its steep wall (`kinds.ts` has the walls of the same sea).
 *   env ADDRESS=<file> SWELL=big SEED=1 TO=205 OUT=<jsonl> node dist/wall-turn/whites.mjs
 * OUT: `[s of the sea, [x, [[z, crest over the still water, lowest water in front of it, white (0/1)], …]], …]`, the crests of each line from the sea to the beach.
 */
import '../../../../scripts/stability-location';
import { appendFileSync, readFileSync, writeFileSync } from 'node:fs';
import { seaOf } from './keepOne';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = any;
const E = process.env, OUT = E.OUT!, sim = seaOf(E.SWELL ?? 'big', Number(E.SEED ?? 1), readFileSync(E.ADDRESS!, 'utf8').trim(), 'spun-up'), s = sim.solver as Any, STEP = 1 / 60, LOW = -300, HIGH = -60, RISE = 0.12, r = (x: number): number => Math.round(x * 100) / 100, began = Date.now();
const top = new Float64Array(s.nx * s.nz), xs: number[] = []; for (let x = -40; x <= Math.min(170, s.xCenters[s.nx - 1] - 2); x += 5) xs.push(x);
writeFileSync(OUT, `${JSON.stringify({ kind: 'control', swell: E.SWELL, seed: Number(E.SEED ?? 1), x: [s.xCenters[0], s.xCenters[s.nx - 1]], z: [s.zCenters[0], s.zCenters[s.nz - 1]], rest: s.restLevel, start: 'game' })}\n`);
/** The crests on one line, each at least RISE higher than the water before and behind it. */
function crests(x: number): number[][] {
  const col = Math.max(0, Math.min(s.nx - 1, Math.round((x - s.xCenters[0]) / s.dx))), out: number[][] = []; let high = -9, at = 0, low = 9, up = true;
  for (let z = LOW; z <= HIGH; z += 1) {
    const e = s.sampleCentered(top, x, z) - s.restLevel; if (up) { if (e > high) { high = e; at = z; } else if (high - e > RISE) { out.push([at, r(high), 9, 0]); up = false; low = e; } } else if (e < low) low = e; else if (e - low > RISE) { out[out.length - 1][2] = r(low); up = true; high = e; at = z; }
    if (!up && z === HIGH) out[out.length - 1][2] = r(low);
  }
  for (const c of out) for (let row = s.rowBelow(c[0] - 2); row <= s.rowBelow(c[0] + 6); row += 1) if (s.breakingStrength[row * s.nx + col] > 0.15) c[3] = 1;
  return out;
}
let n = 0, told = 0; while (s.time < Number(E.TO ?? 205) - 1e-9) {
  if (n % 12 === 0) { for (let i = 0; i < top.length; i += 1) top[i] = s.h[i] + s.bed[i]; appendFileSync(OUT, `${JSON.stringify([r(s.time), ...xs.map((x) => [x, crests(x)])])}\n`); }
  sim.step(STEP); n += 1; if (s.time > told + 20) { told = s.time; console.log(`${told.toFixed(0)} s of the sea, ${((Date.now() - began) / 60000).toFixed(1)} min`); }
}
appendFileSync(OUT, `${JSON.stringify({ kind: 'done', minutes: r((Date.now() - began) / 60000) })}\n`); console.log(`${((Date.now() - began) / 60000).toFixed(1)} min`);
