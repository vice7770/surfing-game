/**
 * How the foam grows behind the end of a breaking crest, for "The foam wall" (WALL.md), read by `wall.py`. It changes nothing in the sea.
 * Every 0.1 s each stretch of breaking crest gives its two ends, and each metre behind them one row of 60 floats to `OUT`:
 * 0 time, 1 way the end looks along x, 2 length of the stretch, 3-4 the end's x, z, 5 metres to the next breaking place past it (99: none),
 * 6-8 the unbroken wave's height 2, 4 and 8 m past it, 9 metres behind the end along the crest, 10-11 x, z, 12 foam F, 13 F if the front were fed
 * from the first moment, 14 crest over the water ahead, 15 depth ahead, 16 rolling power, 17 the crest's whole power, 18 stage, 19 seconds since
 * the landing, 20 since it formed, 21 pace, 22-23 its way, 24 the lip's water, 25 breaking strength, 26 where the lip lands ahead of
 * the crest, 27 F if the front were fed, while its lip is in the air, what the wave loses beyond the lip's own share (`FoamSections.aloft`), 30-59 the water's height from 2 m
 * behind the crest to 12.5 m ahead, every 0.5 m.
 *
 * `SEARCH` the page's address, `SEED`, `SWELL`, `FROM`, `UNTIL` (s), `OUT` the .bin.
 */
import '../../../scripts/stability-location';
import { writeFileSync } from 'node:fs';
import { surfZoneConfigFor } from '../../../src/game/PhysicalMode';
import { physicalSettingsFor } from '../../../src/game/SurfConditions';
import { SurfZoneSimulation } from '../../../src/wave/SurfZoneSimulation';
import { FOAM_SECTION_FIELD as S, FOAM_SECTION_STRIDE as SS, FOAM_STAGE } from '../../../src/wave/foamEngine/foamSections';
import { BreakLine, BREAK_LINE_STRIDE as LS, BREAK_LINE_FIELD as L } from '../../../src/wave/foamEngine/breakLine';
import { FOAM_FRONT_STRIDE, FoamBirths } from '../../../src/wave/foamEngine/foamBirths';
type Any = any; const E = process.env;
(globalThis as Any).location = { search: E.SEARCH! };
const settings = physicalSettingsFor('canyon', { swell: E.SWELL ?? 'big', tide: 'mid', wind: 'calm', time: 'midday' } as Any, { stage: 2, compute: 'auto' } as Any);
const sim = new SurfZoneSimulation({ ...surfZoneConfigFor(settings as Any, Number(E.SEED ?? 4), true), compute: 'cpu' } as Any) as Any, s = sim.solver;
const power = sim.foamEngine.power, cap = sim.foamSectionCapacity, table = new Float32Array(cap * SS), out = new Float32Array(512 * 8);
const line = new BreakLine(cap, s.dx), births = new FoamBirths(cap), early = new FoamBirths(cap), under = new FoamBirths(cap), spare = new Float32Array(cap * LS), fed = new Float32Array(cap * LS);
const from = Number(E.FROM ?? 40), until = Number(E.UNTIL ?? 124), eye = { x: 0, y: 2.5, z: 0, pixel: 0.0015 };
const depthAt = (x: number, z: number) => s.sampleCentered(s.h, x, z);
const eta = (x: number, z: number) => { const h = depthAt(x, z), b = s.sampleCentered(s.bed, x, z); return h > 0.02 ? h + b : Math.max(b, 0); };
const water = { height: (x: number, z: number) => (depthAt(x, z) > 0.05 ? eta(x, z) : Number.NaN) };
const held = (b: FoamBirths, id: number) => { const slot = (b as Any).slotOf.get(id); return slot === undefined ? 0 : (b as Any).v[slot * ((b as Any).v.length / (2 * cap)) + FOAM_FRONT_STRIDE]; };
const rec: number[] = []; let step = 0; const began = Date.now(), x0 = s.xCenters[0];
/** The unbroken wave's height near (x, z): the highest water within 4 m less the lowest in the 14 m ahead of it. */
const tallAt = (x: number, z: number) => { let top = -9, at = z; for (let d = -4; d <= 4; d += 0.5) { const e = eta(x, z + d); if (e > top) { top = e; at = z + d; } } let low = top; for (let d = 0; d <= 14; d += 0.5) low = Math.min(low, eta(x, at + d)); return top - low; };
while (s.time < until) {
  sim.step(1 / 60); step++;
  const n = sim.writeFoamSections(table); line.read(table, n, s.time);
  const stage = new Map<number, number>(); for (let k = 0; k < n; k++) stage.set(table[k * SS + S.id], k * SS);
  fed.set(line.rows.subarray(0, line.count * LS)); spare.set(line.rows.subarray(0, line.count * LS));
  const jumps = new Map<number, number[]>(); for (let k = 0; k < power.count; k++) { const c = power.column[k]; if (!jumps.has(c)) jumps.set(c, []); jumps.get(c)!.push(k); }
  const jumpOf = (x: number, z: number) => { let best = -1, off = 3; for (const k of jumps.get(Math.round((x - x0) / s.dx)) ?? []) { const d = Math.abs(power.z[k] - z); if (d < off) { off = d; best = k; } } return best; };
  for (let k = 0; k < line.count; k++) { const o = k * LS, t = stage.get(fed[o + L.id])!; if (table[t + S.stage] === FOAM_STAGE.formation) { const j = jumpOf(fed[o + L.x], fed[o + L.z]); fed[o + L.rolling] = j < 0 ? 0 : power.power[j]; spare[o + L.rolling] = j < 0 ? 0 : Math.max(0, power.power[j] - power.lip[j]); } }
  births.step(line, s.time, 1 / 60, eye, water, out);
  early.step({ rows: fed, count: line.count, time: line.time }, s.time, 1 / 60, eye, water, out);
  under.step({ rows: spare, count: line.count, time: line.time }, s.time, 1 / 60, eye, water, out);
  if (step % 600 === 0) console.log(s.time.toFixed(1), rec.length / 60, ((Date.now() - began) / 1000).toFixed(0) + ' s');
  if (s.time < from || step % 6) continue;
  // The stretches: each place joined to the nearest one in the next column or the one after.
  const w = line.rows, by = new Map<number, number[]>();
  for (let k = 0; k < line.count; k++) { const c = Math.round((w[k * LS + L.x] - x0) / s.dx); if (!by.has(c)) by.set(c, []); by.get(c)!.push(k); }
  const next = new Int32Array(line.count).fill(-1), last = new Int32Array(line.count).fill(-1);
  for (const gap of [1, 2]) for (const [c, list] of by) for (const k of list) { if (next[k] >= 0) continue; let best = -1, off = 2.5; for (const m of by.get(c + gap) ?? []) { const d = Math.abs(w[m * LS + L.z] - w[k * LS + L.z]); if (last[m] < 0 && d < off) { off = d; best = m; } } if (best >= 0) { next[k] = best; last[best] = k; } }
  for (let k = 0; k < line.count; k++) { if (last[k] >= 0) continue; const chain = [k]; while (next[chain.at(-1)!] >= 0) chain.push(next[chain.at(-1)!]);
    const X = (q: number) => w[q * LS + L.x], Z = (q: number) => w[q * LS + L.z];
    let long = 0; for (let q = 1; q < chain.length; q++) long += Math.hypot(X(chain[q]) - X(chain[q - 1]), Z(chain[q]) - Z(chain[q - 1]));
    if (long < 2) continue;
    for (const way of [-1, 1]) { const c = way < 0 ? chain : [...chain].reverse(); const ex = X(c[0]), ez = Z(c[0]); if (Math.abs(ex) > 185 || depthAt(ex, ez) < 0.6) continue;
      const back = c[Math.min(c.length - 1, 5)], lean = (ez - Z(back)) / Math.max(1, Math.abs(ex - X(back))), beyond = (d: number) => ez + Math.max(-1, Math.min(1, lean)) * d;
      let gap = 99; for (let m = 0; m < line.count; m++) { const d = (X(m) - ex) * way; if (d > 0.4 && d < gap && Math.abs(Z(m) - beyond(d)) < 5) gap = d; }
      const past = [2, 4, 8].map((d) => tallAt(ex + way * d, beyond(d)));
      let arc = 0; for (let q = 0; q < c.length && arc <= 12.5; q++) { if (q) arc += Math.hypot(X(c[q]) - X(c[q - 1]), Z(c[q]) - Z(c[q - 1])); const o = c[q] * LS, id = w[o], t = stage.get(id)!, j = jumpOf(w[o + L.x], w[o + L.z]);
        rec.push(s.time, way, long, ex, ez, gap, ...past, arc, w[o + L.x], w[o + L.z], held(births, id), held(early, id), w[o + L.height], w[o + L.depth], w[o + L.rolling], j < 0 ? 0 : power.power[j], table[t + S.stage], table[t + S.landed], table[t + S.age], w[o + L.pace], w[o + L.normalX], w[o + L.normalZ], w[o + L.lip], j < 0 ? 0 : power.strength[j], w[o + L.ahead], held(under, id), 0, 0);
        for (let d = -2; d <= 12.5; d += 0.5) rec.push(eta(w[o + L.x] + w[o + L.normalX] * d, w[o + L.z] + w[o + L.normalZ] * d)); } }
  }
}
writeFileSync(E.OUT!, new Uint8Array(Float32Array.from(rec).buffer)); console.log('rows', rec.length / 60);
