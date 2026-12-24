/** The straight map's own screen (`docs/research/canyon-straight-2026-12-23/probe/screen.ts` on `claude/canyon-straight`), with FLOOR=climb for `?canyonFloor=climb`; nothing else is changed, and its readers (`read.py`, `edge.py`, `parts.py`, `rides.py`, `above.py`) are its own.
 * Step A's sea, on the game's own code (`?canyonLine=reef`): the solver and the hold, nothing drawn; the output is the design's (docs/research/canyon-reef-2026-12-23), so its readers read it. Env: LINE, SWELL, SEED, DX, FROM, LONG, OUT, FRAMES (a file for pictures), RUN=clock (the white by the clock, not by its line), OVER (the line's metres over the reef's edge, in place of the map's), FURTHER (the start patch and its line this many metres further out). */
import '../../../../scripts/stability-location';
import { appendFileSync, writeFileSync } from 'node:fs';
import { surfZoneConfigFor } from '../../../../src/game/PhysicalMode';
import { physicalSettingsFor } from '../../../../src/game/SurfConditions';
import { CANYON_TERRACE } from '../../../../src/wave/Bathymetry';
import { SurfZoneSimulation } from '../../../../src/wave/SurfZoneSimulation';
const E = process.env, OUT = E.OUT!, STEP = 1 / 60;
// LINE: the page's ?canyonLine ('reef', this round's map, by itself; anything else, the owner's sea of 2026-12-23 with it).
const LINE = E.LINE ?? 'reef';
(globalThis as any).location = { search: LINE === 'reef' ? `?canyonLine=reef${E.FLOOR ? `&canyonFloor=${E.FLOOR}` : ''}` : `?canyonWaves=true&barBreak=vb&canyonMiddle=shifted&canyonLine=${LINE}&canyonHold=on` };
const settings = physicalSettingsFor('canyon', { swell: E.SWELL ?? 'medium', tide: 'mid', wind: 'calm', time: 'midday' } as any, { stage: 2, compute: 'auto' } as any);
const config: any = { ...surfZoneConfigFor(settings as any, Number(E.SEED ?? 1), true), compute: 'cpu', dx: Number(E.DX ?? 1) };
if (E.SPREAD) config.spreading = Number(E.SPREAD);
if (E.RUN === 'clock') config.canyonRun = 'clock';
if (E.FURTHER) for (const key of ['startZ', 'takeOffZ', 'startOnsetZ']) (CANYON_TERRACE as any)[key] -= Number(E.FURTHER);
if (E.OVER) (CANYON_TERRACE as any).over = [Number(E.OVER), Number(E.OVER)];
const sim: any = new SurfZoneSimulation(config, 'warm');
const s: any = sim.solver; const { nx, nz, dx, xCenters, zCenters } = s;
const first: number = s.rowBelow(sim.tank.fineFrom + 1);
const still = (i: number) => s.restLevel - s.bed[i];
const r = (v: number, n = 2) => Math.round(v * 10 ** n) / 10 ** n;
const colAt = (x: number) => Math.min(nx - 1, Math.max(0, Math.round((x - xCenters[0]) / dx)));

// Read mirrored: the design's readers take a wave whose white runs toward +x; the game's runs toward -x (a surfer's right).
const M = (col: number) => (LINE === 'reef' ? nx - 1 - col : col), side = LINE === 'reef' ? -1 : 1;
let holdMs = 0;
const hold = (time: number) => { const from = performance.now(); sim.hold?.update(time); holdMs += performance.now() - from; };

const xs: number[] = []; for (let x = -195; x <= 195 + 1e-6; x += 5) xs.push(x);
const Tp = config.peakPeriod, L0 = 9.81 * Tp * Tp / (2 * Math.PI);
const FROM = Number(E.FROM ?? 2 * Tp), TO = FROM + Number(E.LONG ?? 38), EVERY = Number(E.EVERY ?? 0.5);
const prof = [-160, -112, -60, -20, 20, 60, 100, 160].map((x) => [x, ...[-300, -260, -230, -200, -170, -150, -130, -110, -90, -70, -50, -30, -15].map((z) => r(sim.spot.depthAt(side * x, z)))]);
writeFileSync(OUT, `${JSON.stringify({ kind: 'config', try: LINE, floor: config.canyonFloor ?? 'today', run: E.RUN ?? 'line', over: CANYON_TERRACE.over, startZ: CANYON_TERRACE.startZ, pace: sim.hold?.pace, swell: E.SWELL ?? 'medium', seed: config.seed, hs: config.significantHeight, tp: Tp, spreading: config.spreading, nx, nz, dx, xs, prof, shore: xs.map(() => 0) })}\n`);
if (E.FRAMES) writeFileSync(E.FRAMES, '');
const eta = (i: number) => s.h[i] + s.bed[i] - s.restLevel;
const seen = new Float64Array(nx).fill(NaN), seenAt = new Float64Array(nx).fill(-1e9);
function wave(col: number, row: number) {
  let top = -1e9, tr = row; for (let k = Math.max(first, row - 12); k <= Math.min(nz - 1, row + 4); k += 1) { const v = eta(k * nx + M(col)); if (v > top) { top = v; tr = k; } }
  let low = top, lr = tr; for (let k = tr + 1; k < Math.min(nz, tr + 45); k += 1) { const i = k * nx + M(col); if (!(s.h[i] > 0.05)) break; const v = eta(i); if (v > top + 0.02) break; if (v < low) { low = v; lr = k; } }
  let chord = 0; for (let k = tr; k + 2 <= lr; k += 1) chord = Math.max(chord, (eta(k * nx + M(col)) - eta((k + 2) * nx + M(col))) / (zCenters[k + 2] - zCenters[k]));
  return { H: top - low, face: Math.atan(chord) * 180 / Math.PI, z: zCenters[tr] };
}
function onsets(t: number): void {
  for (let col = 1; col < nx - 1; col += 1) {
    let row = -1; for (let k = first; k < nz; k += 1) { const i = k * nx + M(col); if (s.breakingStrength[i] > 0.3 && still(i) > 0.5 && s.h[i] > 0.05) { row = k; break; } }
    if (row < 0) continue; const z = zCenters[row]; const fresh = !(seen[col] === seen[col]) || t - seenAt[col] > 3 || z < seen[col] - 15; seen[col] = z; seenAt[col] = t; if (!fresh) continue;
    const w = wave(col, row), i = row * nx + M(col), a = Math.max(first, row - 10), b = Math.min(nz - 1, row + 10);
    const slope = (s.bed[b * nx + M(col)] - s.bed[a * nx + M(col)]) / (zCenters[b] - zCenters[a]);
    appendFileSync(OUT, `${JSON.stringify({ kind: 'onset', t: r(t), x: r(xCenters[col], 1), z: r(z, 1), d: r(still(i)), H: r(w.H), zTop: r(w.z, 1), face: r(w.face, 1), slope: r(slope, 4), xi: r(w.H > 0.05 ? slope / Math.sqrt(w.H / L0) : 0, 3) })}\n`);
  }
}
// Energy: the flux past lines across the shore (kW a metre of beach, the mean), and the breaking's own work (Kennedy's viscosity on the flow), kW a metre.
const marks = [-240, -220, -200, -170, -150, -130, -110, -90, -70, -50, -30].map((z) => s.rowBelow(z)); const flux = marks.map(() => new Float64Array(nx)); let fluxT = 0; const work = new Float64Array(nx); let workN = 0;
const RHO = 1025; const cellWork = (i: number) => { const h = s.h[i]; return h > 0.05 ? -RHO * (s.qx[i] * s.viscousX[i] + s.qz[i] * s.viscousZ[i]) / h / 1000 : 0; };
function energy(dt: number): void { fluxT += dt; marks.forEach((row, m) => { for (let c = 0; c < nx; c += 1) { const i = row * nx + M(c), h = s.h[i]; if (h > 0.05) flux[m][c] += dt * RHO * s.qz[i] * (9.81 * eta(i) + 0.5 * (s.qx[i] ** 2 + s.qz[i] ** 2) / (h * h)) / 1000; } }); }
let next = FROM, nextOn = FROM - 4, t0 = Date.now(), n = 0;
while (s.time < TO) {
  const dt = s.time < 2 * Tp ? Math.min(s.maxStableStep(), STEP * 2) : STEP;
  s.step(dt); hold(s.time); n += 1;
  if (s.time >= FROM) energy(dt);
  if (s.time >= nextOn) { nextOn += 0.1; onsets(s.time); if (s.time >= FROM) { workN += 1; for (let c = 0; c < nx; c += 1) for (let k = first; k < nz; k += 1) if (zCenters[k] > -200 && zCenters[k] < -30) work[c] += cellWork(k * nx + M(c)); } }
  if (s.time + 1e-6 < next) continue; next += EVERY;
  const cols = xs.map((x) => {
    const col = colAt(x), out: number[][] = [];
    for (let k = first + 4; k < nz - 4; k += 1) {
      const v = eta(k * nx + M(col)); if (!(s.h[k * nx + M(col)] > 0.05)) break; let top = true; for (let q = -4; q <= 4; q += 1) if (eta((k + q) * nx + M(col)) > v) { top = false; break; } if (!top) continue;
      let low = v, lr = k; for (let q = k + 1; q < Math.min(nz, k + 45); q += 1) { const j = q * nx + M(col); if (!(s.h[j] > 0.05)) break; const e = eta(j); if (e > v) break; if (e < low) { low = e; lr = q; } }
      let back = v; for (let q = k - 1; q > Math.max(first, k - 45); q -= 1) { const e = eta(q * nx + M(col)); if (e > v) break; back = Math.min(back, e); }
      if (v - low < 0.25 || v - back < 0.15) continue;
      let chord = 0; for (let q = k; q + 2 <= lr; q += 1) chord = Math.max(chord, (eta(q * nx + M(col)) - eta((q + 2) * nx + M(col))) / (zCenters[q + 2] - zCenters[q]));
      let w = 0; for (let q = Math.max(first, k - 3); q <= Math.min(nz - 1, k + 9); q += 1) w = Math.max(w, s.breakingStrength[q * nx + M(col)]);
      out.push([r(zCenters[k], 1), r(v - low), r(v), r(Math.atan(chord) * 180 / Math.PI, 1), r(still(k * nx + M(col))), r(w), r((() => { let p = 0; for (let q = Math.max(first, k - 6); q <= Math.min(nz - 1, k + 12); q += 1) p += cellWork(q * nx + M(col)); return p; })(), 1)]);
    }
    return out;
  });
  let bad = 0, fast = 0; for (let i = first * nx; i < nz * nx; i += 1) { const h = s.h[i]; if (h !== h) bad += 1; else if (h > 0.05) fast = Math.max(fast, Math.hypot(s.qx[i], s.qz[i]) / h); }
  appendFileSync(OUT, `${JSON.stringify({ kind: 'line', t: r(s.time, 2), cols, bad, fast: r(fast) })}\n`);
  if (bad) { appendFileSync(OUT, `${JSON.stringify({ kind: 'blown', t: s.time })}\n`); break; }
  if (E.FRAMES) {
    const a: number = s.rowBelow(-260), rows = nz - a; const b = Buffer.alloc(16 + nx * rows * 2); b.writeFloatLE(s.time, 0); b.writeInt32LE(nx, 4); b.writeInt32LE(rows, 8); b.writeFloatLE(zCenters[a], 12);
    for (let k = 0; k < rows; k += 1) for (let c = 0; c < nx; c += 1) { const i = (a + k) * nx + M(c); b[16 + (k * nx + c) * 2] = Math.max(0, Math.min(255, Math.round(100 + 40 * eta(i)))); b[17 + (k * nx + c) * 2] = s.h[i] > 0.05 ? Math.round(200 * Math.min(1, s.breakingStrength[i])) : 255; }
    appendFileSync(E.FRAMES, b);
  }
}
const bins = [[-195, -140], [-140, -60], [-60, 50], [50, 195]].map(([a, b]) => [colAt(a), colAt(b)]); const mean = (v: Float64Array, a: number, b: number, d: number) => { let q = 0; for (let c = a; c < b; c += 1) q += v[c]; return r(q / (b - a) / d, 1); };
appendFileSync(OUT, `${JSON.stringify({ kind: 'energy', marks: marks.map((m) => r(zCenters[m], 0)), flux: flux.map((f) => [mean(f, 5, nx - 5, fluxT), ...bins.map(([a, b]) => mean(f, a, b, fluxT))]), work: [mean(work, 5, nx - 5, workN), ...bins.map(([a, b]) => mean(work, a, b, workN))] })}\n`);
appendFileSync(OUT, `${JSON.stringify({ kind: 'done', ms: r((Date.now() - t0) / n), steps: n, holdMs: r(holdMs / n, 3) })}\n`);
