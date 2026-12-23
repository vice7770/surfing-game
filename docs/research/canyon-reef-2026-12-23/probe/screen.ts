/** Part 1's screens: the game's own water solver and a hold, nothing drawn. Env: TRY (floors.ts), SWELL, SEED, SPREAD, FROM, TO, DX, OUT, FRAMES (a file for pictures), WAVE (a regular wave). */
import '../../../../scripts/stability-location';
import { appendFileSync, writeFileSync } from 'node:fs';
import { surfZoneConfigFor } from '../../../../src/game/PhysicalMode';
import { physicalSettingsFor } from '../../../../src/game/SurfConditions';
import { SurfZoneSimulation } from '../../../../src/wave/SurfZoneSimulation';
import { pick } from './floors';
const E = process.env, OUT = E.OUT!, STEP = 1 / 60;
if (process.env.RECON) (globalThis as any).__recon = process.env.RECON;
(globalThis as any).location = { search: '?canyonWaves=true&barBreak=vb&canyonMiddle=shifted&canyonLine=straight&canyonHold=on' };
const design = pick(E.TRY ?? 'today');
if (!design.today) (globalThis as any).__canyonTry = design;
const settings = physicalSettingsFor('canyon', { swell: E.SWELL ?? 'medium', tide: 'mid', wind: 'calm', time: 'midday' } as any, { stage: 2, compute: 'auto' } as any);
const config: any = { ...surfZoneConfigFor(settings as any, Number(E.SEED ?? 1), true), compute: 'cpu', dx: Number(E.DX ?? 2) };
if (E.SPREAD) config.spreading = Number(E.SPREAD);
if (E.HS) config.significantHeight = Number(E.HS);
if (E.WAVE) config.testWave = true;
if (E.ALONG) config.alongShore = Number(E.ALONG);
if (E.FINE) config.fineSpacing = Number(E.FINE);
const sim: any = new SurfZoneSimulation(config, 'warm');
const s: any = sim.solver; const { nx, nz, dx, xCenters, zCenters } = s;
const first: number = s.rowBelow(sim.tank.fineFrom + 1);
const still = (i: number) => s.restLevel - s.bed[i];
const r = (v: number, n = 2) => Math.round(v * 10 ** n) / 10 ** n;
const colAt = (x: number) => Math.min(nx - 1, Math.max(0, Math.round((x - xCenters[0]) / dx)));

// The hold: one front per wave, running from the tip outward; read once a tick, so the white moves one column a tick.
const H = design.hold;
const LINE = E.LINE === undefined ? NaN : Number(E.LINE); const TIPOUT = Number(E.TIPOUT ?? 0); const LEAD = Number(E.LEAD ?? 6), RISE = Number(E.RISE ?? 0.35);
const across = 8, keep = 2, slow = 4, run = 9, WHITE = 0.15;
const keptZ = new Float64Array(nx * 3), keptAt = new Float64Array(nx * 3).fill(-1e9);
const way = H ? Math.sign(H.to - H.tip) : 1;
const due = new Float64Array(nx);
const whiteBefore: Uint8Array[] = [];
let holdNext = 0;
function hold(time: number): void {
  if (!H || time < holdNext) return;
  holdNext += dx / 20; // sub-ticks: each column opens to its neighbour's white after dx / pace
  const from = colAt(H.from), tip = colAt(H.tip), to = colAt(H.to);
  const band = Math.round(across);
  for (let col = 0; col < nx; col += 1) {
    const x = xCenters[col];
    const inTip = way > 0 ? col >= from && col <= tip : col <= from && col >= tip;
    const west = way > 0 ? col < from : col > from;
    const past = way > 0 ? col > to : col < to;
    if (inTip && TIPOUT < 0) {
      // The start's own columns wait too, until the wave is TIPOUT m from the beach: every wave starts at one distance, the biggest as well.
      for (let row = first; row < nz; row += 1) { const c = row * nx + col; s.holdBreak(c, zCenters[row] < TIPOUT && still(c) > 0.5); }
      continue;
    }
    if (inTip || (west && H.west === 'free')) continue;
    const free = new Uint8Array(nz);
    // LINE: a column opens by place and not by time: toward the beach of one fixed line on the map, from the start to the reef's edge and along it, LINE m past it. Then each wave's own speed sets the pace.
    if (LINE === LINE && !west && !past) { const u = x * way, bend = -55, zEdge = -150 + LINE, line = u < bend ? TIPOUT + ((zEdge - TIPOUT) * (u + 135)) / (bend + 135) : zEdge + 0.9004 * (u - bend); for (let row = first; row < nz; row += 1) if (zCenters[row] >= line) free[row] = 1; }
    else if (!west && !past) {
      // The gate opens from the white LEAD m back along the crest, as late as the pace asks, less the moment a break takes to turn white.
      const back = Math.min(Math.abs(col - tip), Math.max(1, Math.round(LEAD / dx))), n = col - way * back, lag = Math.max(0.02, (back * dx) / H.pace(x) - RISE);
      // The neighbour's white as it was `lag` s ago: its most seaward rows, moved in with the crest.
      const log = whiteLog[n];
      for (const w of log) { const since = time - w.t; if (since < lag - 1e-6 || since > lag + 0.35) continue; const z = w.z; for (let row = first; row < nz; row += 1) { const zz = zCenters[row]; if (zz < z - across) continue; if (zz > z + run * since + across) break; free[row] = 1; } }
      // its own white frees it, and for `keep` s after
      for (let row = first; row < nz; row += 1) { const c = row * nx + col; if (s.breakingStrength[c] > WHITE && s.h[c] > 0.05 && still(c) > 0.5) for (let k = Math.max(first, row - band); k <= Math.min(nz - 1, row + band); k += 1) free[k] = 1; }
      for (let k = 0; k < 3; k += 1) { const since = time - keptAt[col * 3 + k]; if (!(since > 0 && since <= keep)) continue; const a = keptZ[col * 3 + k] + slow * since - 2, b = keptZ[col * 3 + k] + run * since + across; for (let row = first; row < nz; row += 1) { const zz = zCenters[row]; if (zz < a) continue; if (zz > b) break; free[row] = 1; } }
    }
    const shallow = west || past ? (H.shutDepth ?? 1.6) : 0.5;
    for (let row = first; row < nz; row += 1) { const c = row * nx + col; s.holdBreak(c, !free[row] && still(c) > shallow && !(H.free?.(x, zCenters[row]))); }
  }
  // log every column's white now
  for (let col = 0; col < nx; col += 1) {
    const log = whiteLog[col]; while (log.length && time - log[0].t > 1.5) log.shift();
    let prev = -9;
    for (let row = first; row < nz; row += 1) { const c = row * nx + col; if (!(s.breakingStrength[c] > WHITE && s.h[c] > 0.05 && still(c) > 0.5)) continue; if (row - prev > 2) { log.push({ t: time, z: zCenters[row] }); let seat = -1, oldest = 0; for (let k = 0; k < 3; k += 1) { const since = time - keptAt[col * 3 + k]; if (since <= keep && zCenters[row] >= keptZ[col * 3 + k] + slow * since - across && zCenters[row] <= keptZ[col * 3 + k] + run * since + across) seat = k; if (keptAt[col * 3 + k] < keptAt[col * 3 + oldest]) oldest = k; } if (seat < 0) seat = oldest; keptZ[col * 3 + seat] = zCenters[row]; keptAt[col * 3 + seat] = time; } prev = row; }
  }
}
const whiteLog: { t: number; z: number }[][] = Array.from({ length: nx }, () => []);

const xs: number[] = []; for (let x = -195; x <= 195 + 1e-6; x += 5) xs.push(x);
const Tp = config.peakPeriod, L0 = 9.81 * Tp * Tp / (2 * Math.PI);
const FROM = Number(E.FROM ?? 2 * Tp), TO = FROM + Number(E.LONG ?? 38), EVERY = Number(E.EVERY ?? 0.5);
const prof = [-160, -112, -60, -20, 20, 60, 100, 160].map((x) => [x, ...[-300, -260, -230, -200, -170, -150, -130, -110, -90, -70, -50, -30, -15].map((z) => r(sim.spot.depthAt(x, z)))]);
writeFileSync(OUT, `${JSON.stringify({ kind: 'config', try: design.name, note: design.note, swell: E.SWELL ?? 'medium', seed: config.seed, hs: config.significantHeight, tp: Tp, spreading: config.spreading, nx, nz, dx, xs, prof, shore: xs.map(() => 0) })}\n`);
if (E.FRAMES) writeFileSync(E.FRAMES, '');
const eta = (i: number) => s.h[i] + s.bed[i] - s.restLevel;
const seen = new Float64Array(nx).fill(NaN), seenAt = new Float64Array(nx).fill(-1e9);
function wave(col: number, row: number) {
  let top = -1e9, tr = row; for (let k = Math.max(first, row - 12); k <= Math.min(nz - 1, row + 4); k += 1) { const v = eta(k * nx + col); if (v > top) { top = v; tr = k; } }
  let low = top, lr = tr; for (let k = tr + 1; k < Math.min(nz, tr + 45); k += 1) { const i = k * nx + col; if (!(s.h[i] > 0.05)) break; const v = eta(i); if (v > top + 0.02) break; if (v < low) { low = v; lr = k; } }
  let chord = 0; for (let k = tr; k + 2 <= lr; k += 1) chord = Math.max(chord, (eta(k * nx + col) - eta((k + 2) * nx + col)) / (zCenters[k + 2] - zCenters[k]));
  return { H: top - low, face: Math.atan(chord) * 180 / Math.PI, z: zCenters[tr] };
}
function onsets(t: number): void {
  for (let col = 1; col < nx - 1; col += 1) {
    let row = -1; for (let k = first; k < nz; k += 1) { const i = k * nx + col; if (s.breakingStrength[i] > 0.3 && still(i) > 0.5 && s.h[i] > 0.05) { row = k; break; } }
    if (row < 0) continue; const z = zCenters[row]; const fresh = !(seen[col] === seen[col]) || t - seenAt[col] > 3 || z < seen[col] - 15; seen[col] = z; seenAt[col] = t; if (!fresh) continue;
    const w = wave(col, row), i = row * nx + col, a = Math.max(first, row - 10), b = Math.min(nz - 1, row + 10);
    const slope = (s.bed[b * nx + col] - s.bed[a * nx + col]) / (zCenters[b] - zCenters[a]);
    appendFileSync(OUT, `${JSON.stringify({ kind: 'onset', t: r(t), x: r(xCenters[col], 1), z: r(z, 1), d: r(still(i)), H: r(w.H), zTop: r(w.z, 1), face: r(w.face, 1), slope: r(slope, 4), xi: r(w.H > 0.05 ? slope / Math.sqrt(w.H / L0) : 0, 3) })}\n`);
  }
}
// Energy: the flux past lines across the shore (kW a metre of beach, the mean), and the breaking's own work (Kennedy's viscosity on the flow), kW a metre.
const marks = [-240, -220, -200, -170, -150, -130, -110, -90, -70, -50, -30].map((z) => s.rowBelow(z)); const flux = marks.map(() => new Float64Array(nx)); let fluxT = 0; const work = new Float64Array(nx); let workN = 0;
const RHO = 1025; const cellWork = (i: number) => { const h = s.h[i]; return h > 0.05 ? -RHO * (s.qx[i] * s.viscousX[i] + s.qz[i] * s.viscousZ[i]) / h / 1000 : 0; };
function energy(dt: number): void { fluxT += dt; marks.forEach((row, m) => { for (let c = 0; c < nx; c += 1) { const i = row * nx + c, h = s.h[i]; if (h > 0.05) flux[m][c] += dt * RHO * s.qz[i] * (9.81 * eta(i) + 0.5 * (s.qx[i] ** 2 + s.qz[i] ** 2) / (h * h)) / 1000; } }); }
// REC: the water around the reef, REC times a second, for trying the steep face on it: Int16 height mm, along and across flow cm/s, white 1/1000.
const REC = Number(E.REC ?? 0), rx0 = colAt(Number(E.RX ?? -80)), rx1 = colAt(Number(E.RXE ?? 150)), rz0: number = s.rowBelow(-228), rz1: number = s.rowBelow(-22); let nextRec = FROM;
if (REC) writeFileSync(`${E.FRAMES}.rec.json`, JSON.stringify({ x0: xCenters[rx0], z0: zCenters[rz0], nx: rx1 - rx0, nz: rz1 - rz0, dx, hz: REC, from: FROM, bed: Array.from({ length: (rz1 - rz0) * (rx1 - rx0) }, (_, k) => r(s.restLevel - s.bed[(rz0 + Math.floor(k / (rx1 - rx0))) * nx + rx0 + (k % (rx1 - rx0))])) })), writeFileSync(`${E.FRAMES}.rec`, '');
function record(): void { const w = rx1 - rx0, d = rz1 - rz0, b = new Int16Array(w * d * 4); for (let k = 0; k < d; k += 1) for (let c = 0; c < w; c += 1) { const i = (rz0 + k) * nx + rx0 + c, o = (k * w + c) * 4, h = s.h[i]; b[o] = Math.round(1000 * eta(i)); b[o + 1] = h > 0.05 ? Math.round(100 * s.qx[i] / h) : 0; b[o + 2] = h > 0.05 ? Math.round(100 * s.qz[i] / h) : 0; b[o + 3] = Math.round(1000 * Math.min(1, s.breakingStrength[i])); } appendFileSync(`${E.FRAMES}.rec`, Buffer.from(b.buffer)); }
let next = FROM, nextOn = FROM - 4, t0 = Date.now(), n = 0;
while (s.time < TO) {
  const dt = s.time < 2 * Tp ? Math.min(s.maxStableStep(), STEP * 2) : STEP;
  s.step(dt); hold(s.time); n += 1;
  if (s.time >= FROM) energy(dt);
  if (REC && s.time + 1e-6 >= nextRec) { nextRec += 1 / REC; record(); }
  if (s.time >= nextOn) { nextOn += 0.1; onsets(s.time); if (s.time >= FROM) { workN += 1; for (let c = 0; c < nx; c += 1) for (let k = first; k < nz; k += 1) if (zCenters[k] > -200 && zCenters[k] < -30) work[c] += cellWork(k * nx + c); } }
  if (s.time + 1e-6 < next) continue; next += EVERY;
  const cols = xs.map((x) => {
    const col = colAt(x), out: number[][] = [];
    for (let k = first + 4; k < nz - 4; k += 1) {
      const v = eta(k * nx + col); if (!(s.h[k * nx + col] > 0.05)) break; let top = true; for (let q = -4; q <= 4; q += 1) if (eta((k + q) * nx + col) > v) { top = false; break; } if (!top) continue;
      let low = v, lr = k; for (let q = k + 1; q < Math.min(nz, k + 45); q += 1) { const j = q * nx + col; if (!(s.h[j] > 0.05)) break; const e = eta(j); if (e > v) break; if (e < low) { low = e; lr = q; } }
      let back = v; for (let q = k - 1; q > Math.max(first, k - 45); q -= 1) { const e = eta(q * nx + col); if (e > v) break; back = Math.min(back, e); }
      if (v - low < 0.25 || v - back < 0.15) continue;
      let chord = 0; for (let q = k; q + 2 <= lr; q += 1) chord = Math.max(chord, (eta(q * nx + col) - eta((q + 2) * nx + col)) / (zCenters[q + 2] - zCenters[q]));
      let w = 0; for (let q = Math.max(first, k - 3); q <= Math.min(nz - 1, k + 9); q += 1) w = Math.max(w, s.breakingStrength[q * nx + col]);
      out.push([r(zCenters[k], 1), r(v - low), r(v), r(Math.atan(chord) * 180 / Math.PI, 1), r(still(k * nx + col)), r(w), r((() => { let p = 0; for (let q = Math.max(first, k - 6); q <= Math.min(nz - 1, k + 12); q += 1) p += cellWork(q * nx + col); return p; })(), 1)]);
    }
    return out;
  });
  let bad = 0, fast = 0; for (let i = first * nx; i < nz * nx; i += 1) { const h = s.h[i]; if (h !== h) bad += 1; else if (h > 0.05) fast = Math.max(fast, Math.hypot(s.qx[i], s.qz[i]) / h); }
  appendFileSync(OUT, `${JSON.stringify({ kind: 'line', t: r(s.time, 2), cols, bad, fast: r(fast) })}\n`);
  if (bad) { appendFileSync(OUT, `${JSON.stringify({ kind: 'blown', t: s.time })}\n`); break; }
  if (E.FRAMES) {
    const a: number = s.rowBelow(-260), rows = nz - a; const b = Buffer.alloc(16 + nx * rows * 2); b.writeFloatLE(s.time, 0); b.writeInt32LE(nx, 4); b.writeInt32LE(rows, 8); b.writeFloatLE(zCenters[a], 12);
    for (let k = 0; k < rows; k += 1) for (let c = 0; c < nx; c += 1) { const i = (a + k) * nx + c; b[16 + (k * nx + c) * 2] = Math.max(0, Math.min(255, Math.round(100 + 40 * eta(i)))); b[17 + (k * nx + c) * 2] = s.h[i] > 0.05 ? Math.round(200 * Math.min(1, s.breakingStrength[i])) : 255; }
    appendFileSync(E.FRAMES, b);
  }
}
const bins = [[-195, -140], [-140, -60], [-60, 50], [50, 195]].map(([a, b]) => [colAt(a), colAt(b)]); const mean = (v: Float64Array, a: number, b: number, d: number) => { let q = 0; for (let c = a; c < b; c += 1) q += v[c]; return r(q / (b - a) / d, 1); };
appendFileSync(OUT, `${JSON.stringify({ kind: 'energy', marks: marks.map((m) => r(zCenters[m], 0)), flux: flux.map((f) => [mean(f, 5, nx - 5, fluxT), ...bins.map(([a, b]) => mean(f, a, b, fluxT))]), work: [mean(work, 5, nx - 5, workN), ...bins.map(([a, b]) => mean(work, a, b, workN))] })}\n`);
appendFileSync(OUT, `${JSON.stringify({ kind: 'done', ms: r((Date.now() - t0) / n), steps: n })}\n`);
