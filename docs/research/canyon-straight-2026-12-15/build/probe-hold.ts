/**
 * The held break's probe: the design's probe below as it was run for the hold (`probe.ts` is the same without the last rows), plus
 *  - `faces` rows (env FACES=1): the arms' unbroken faces ahead of the white, with the sea's health (ahead.py reads them);
 *  - a `freed` row at the end: the crests freed before their own white (F3 of the held break; see `followCrests` below);
 *  - `debug` rows (env DEBUG="x:from:to" with the hold, FREEDEBUG="x:from:to" without): one column's water, breaking strength, held
 *    cells and followed crests row by row, five times a second (dbg.py reads them).
 * Build: rolldown probe-hold.ts -o probe-hold.mjs --format esm --platform node. Env as below, with `&canyonLine=straight&canyonHold=on`
 * in SEARCH.
 *
 * sw1 probe (the straight-wave design round, part 1): one sea, read four ways as it runs.
 *  - `line` rows: the crest's line from above on the felt surface (crest-line.ts's rows, same format, so look.py and bend.py read them),
 *    plus per 1 m column the most seaward white cell of the solver (strength > 0.3) and of the drawn white.
 *  - `onset` rows: every column's new break (its most seaward white appearing, or jumping > 15 m seaward): t, x, z, still depth,
 *    the wave's height there (crest above the trough ahead, solver surface), the steepest 2 m chord of its front face, the bed's slope
 *    along +z over 20 m, and the breaker number xi = slope / sqrt(H / L0), L0 = g Tp^2 / 2 pi.
 *  - `step` row at the end: mean ms per solver step (with the probe's own reading left out).
 * Env: SEARCH (the page's address), SWELL, SEED, FROM, TO, EVERY, OUT, DESIGN (a module: default { setup, bed, onset, join, end, config, sea }).
 * The bundle is patched (patch.py) so the Canyon's bed, onset, join, end and sea pass through globalThis.__sw hooks; no source is edited.
 */
import '../../../../scripts/stability-location';
import { appendFileSync, writeFileSync } from 'node:fs';
import { surfZoneConfigFor } from '../../../../src/game/PhysicalMode';
import { physicalSettingsFor } from '../../../../src/game/SurfConditions';
import { PhysicalSurfWater } from '../../../../src/physics/PhysicalSurfWater';
import { CANYON_MIDDLE, canyonShape } from '../../../../src/wave/Bathymetry';
import { SurfZoneSimulation, type SurfZoneConfig } from '../../../../src/wave/SurfZoneSimulation';
type Any = any;
const E = process.env, STEP = 1 / 60, OUT = E.OUT!;
(globalThis as Any).location = { search: E.SEARCH! };
const design: Any = E.DESIGN ? (await import(E.DESIGN)).default : {};
const G = globalThis as Any;
G.__sw = design;
const settings = physicalSettingsFor('canyon', { swell: E.SWELL ?? 'practice', tide: 'mid', wind: 'calm', time: 'midday' } as Any, { stage: 2, compute: 'auto' } as Any);
let config = { ...surfZoneConfigFor(settings as Any, Number(E.SEED ?? 1), true), compute: 'cpu' } as SurfZoneConfig & Record<string, unknown>;
if (E.SPREADING) (config as Any).spreading = Number(E.SPREADING);
if (design.config) config = design.config(config) ?? config;
const shape = canyonShape((config as Any).canyonBed, (config as Any).canyonMiddle, (config as Any).canyonLine) as Any;
if (design.setup) design.setup({ shape, middle: CANYON_MIDDLE, config });
const t00 = Date.now();
const sim = new SurfZoneSimulation(config), solver = sim.solver as Any;
const water = PhysicalSurfWater.forSimulation(sim, undefined, 1) as Any;
const built = (Date.now() - t00) / 1000;
const r = (v: number, n = 2) => Math.round(v * 10 ** n) / 10 ** n;
const X0 = Number(E.X0 ?? -195), X1 = Number(E.X1 ?? 195), DX = Number(E.DX ?? 5), Z0 = Number(E.Z0 ?? -260), DZ = 0.5;
const FROM = Number(E.FROM ?? 24), TO = Number(E.TO ?? 84), EVERY = Number(E.EVERY ?? 0.5);
const xs: number[] = []; for (let x = X0; x <= X1 + 1e-6; x += DX) xs.push(x);
const depthAt = (x: number, z: number): number => (sim as Any).spot.depthAt(x, z);
const contour = (d: number) => xs.map((x) => { for (let z = Z0; z < 60; z += 0.5) if (depthAt(x, z) <= d) return r(z); return null; });
const { nx, nz, xCenters, zCenters } = solver as { nx: number; nz: number; xCenters: Float64Array; zCenters: Float64Array };
const firstRow: number = solver.rowBelow((sim as Any).tank.fineFrom + 1);
const still = (i: number) => solver.restLevel - solver.bed[i];
// The bed on a few lines, for the record: across shore at chosen x, along shore at chosen z.
const bedX = [-195, -170, -150, -130, -112, -95, -75, -57, -40, -24, 0, 18, 41, 60, 80, 100, 121, 140, 160, 180, 195];
const bedZ = [-300, -260, -230, -200, -175, -150, -130, -110, -90, -70, -50, -30];
const bedGrid = bedZ.map((z) => bedX.map((x) => r(depthAt(x, z), 2)));
const Tp = (config as Any).peakPeriod, L0 = 9.81 * Tp * Tp / (2 * Math.PI);
writeFileSync(OUT, `${JSON.stringify({ kind: 'config', design: design.name ?? null, note: design.note ?? null, t0: solver.time, built, swell: E.SWELL ?? 'practice', seed: (config as Any).seed, hs: (config as Any).significantHeight, tp: Tp, dir: (config as Any).directionDegrees, spreading: (config as Any).spreading, components: (config as Any).componentCount, barBreak: (config as Any).barBreak ?? null, bedKind: (config as Any).canyonBed ?? null, middle: (config as Any).canyonMiddle ?? null, line: (config as Any).canyonLine ?? null, pocket: (config as Any).canyonPocket ?? null, hold: (config as Any).canyonHold ?? null, holdLimit: (config as Any).canyonHoldLimit ?? null, nx, nz, x0: xCenters[0], firstRow, z0: zCenters[firstRow], xs, c05: contour(0.5), c1: contour(1), c15: contour(1.5), c2: contour(2), c25: contour(2.5), c3: contour(3), c4: contour(4), c45: contour(4.5), bedX, bedZ, bedGrid, shore: xs.map(() => 0) })}\n`);
const strength = () => sim.breaking.strength as Float64Array;
const drawn: Float64Array | undefined = (sim as Any).drawnWhitewater;
const whiteOf = (values: ArrayLike<number>) => {
  const out = new Array<number | null>(nx).fill(null);
  for (let col = 0; col < nx; col += 1) {
    for (let iz = firstRow; iz < nz; iz += 1) {
      const i = iz * nx + col;
      if (values[i] > 0.3 && still(i) > 0.5 && solver.h[i] > 0.05) { out[col] = r(zCenters[iz], 1); break; }
    }
  }
  return out;
};
// Onsets, read every ONSET_EVERY s.
const ONSET_EVERY = 0.1, NEW_WAVE = 15;
const lastZ = new Float64Array(nx).fill(Number.NaN), lastSeen = new Float64Array(nx).fill(-1e9);
const eta = (i: number) => solver.h[i] + solver.bed[i] - solver.restLevel;
function onsets(t: number): void {
  const s = strength();
  for (let col = 2; col < nx - 2; col += 1) {
    let row = -1;
    for (let iz = firstRow; iz < nz; iz += 1) { const i = iz * nx + col; if (s[i] > 0.3 && still(i) > 0.5 && solver.h[i] > 0.05) { row = iz; break; } }
    if (row < 0) continue;
    const z = zCenters[row];
    const fresh = !(lastZ[col] === lastZ[col]) || t - lastSeen[col] > 3 || z < lastZ[col] - NEW_WAVE;
    lastZ[col] = z; lastSeen[col] = t;
    if (!fresh) continue;
    // The wave there: the crest within 12 m seaward and 4 m shoreward, the trough over the 45 m ahead of it.
    let top = -Infinity, topRow = row;
    for (let k = Math.max(firstRow, row - 12); k <= Math.min(nz - 1, row + 4); k += 1) { const v = eta(k * nx + col); if (v > top) { top = v; topRow = k; } }
    let low = top, lowRow = topRow;
    for (let k = topRow + 1; k < Math.min(nz, topRow + 45); k += 1) { const i = k * nx + col; if (!(solver.h[i] > 0.05)) break; const v = eta(i); if (v > top + 0.02) break; if (v < low) { low = v; lowRow = k; } }
    let chord = 0;
    for (let k = topRow; k + 2 <= lowRow; k += 1) chord = Math.max(chord, (eta(k * nx + col) - eta((k + 2) * nx + col)) / (zCenters[k + 2] - zCenters[k]));
    const a = Math.max(firstRow, row - 10), b = Math.min(nz - 1, row + 10);
    const slope = (solver.bed[b * nx + col] - solver.bed[a * nx + col]) / (zCenters[b] - zCenters[a]);
    const H = top - low;
    appendFileSync(OUT, `${JSON.stringify({ kind: 'onset', t: r(t, 2), x: r(xCenters[col], 1), z: r(z, 1), d: r(still(row * nx + col), 2), H: r(H, 2), top: r(top, 2), zTop: r(zCenters[topRow], 1), face: r(Math.atan(chord) * 180 / Math.PI, 1), slope: r(slope, 4), xi: r(H > 0.05 ? slope / Math.sqrt(H / L0) : 0, 3), age: r((solver.breakingAge?.[row * nx + col]) ?? -1, 2) })}\n`);
  }
}
// Faces along the arms (every 2 m of x over the two outer peaks' arms): each crest's z, height, steepest 2 m of its face, still depth and
// whether it is white there (strength > 0.3 within 3 m behind to 9 m ahead of the crest); the fine zone's water volume and fastest water.
const faceXs: number[] = []; for (let x = -199; x <= 199; x += 2) if ((x <= -56) || (x >= 36)) faceXs.push(x);
const colOfX = (x: number) => Math.min(nx - 1, Math.max(0, Math.round(x - xCenters[0])));
function facesNow(): number[][][] {
  const s = strength();
  return faceXs.map((x) => {
    const col = colOfX(x), out: number[][] = [];
    for (let iz = firstRow + 4; iz < nz - 4; iz += 1) {
      const i = iz * nx + col; if (!(solver.h[i] > 0.05)) break;
      const v = eta(i); let top = true;
      for (let k = -4; k <= 4; k += 1) if (eta((iz + k) * nx + col) > v) { top = false; break; }
      if (!top) continue;
      let low = v, lowRow = iz;
      for (let k = iz + 1; k < Math.min(nz, iz + 45); k += 1) { const j = k * nx + col; if (!(solver.h[j] > 0.05)) break; const e = eta(j); if (e > v + 0.02) break; if (e < low) { low = e; lowRow = k; } }
      if (v - low < 0.4) continue;
      let chord = 0; for (let k = iz; k + 2 <= lowRow; k += 1) chord = Math.max(chord, (eta(k * nx + col) - eta((k + 2) * nx + col)) / (zCenters[k + 2] - zCenters[k]));
      let white = 0, any = 0; for (let k = Math.max(firstRow, iz - 3); k <= Math.min(nz - 1, iz + 9); k += 1) { const b = s[k * nx + col]; if (b > 0.3) white = 1; if (b > 0) any = 1; }
      out.push([r(zCenters[iz], 1), r(v - low), r(Math.atan(chord) * 180 / Math.PI, 1), r(still(i)), white, any]);
    }
    return out;
  });
}
function health(): { vol: number; fast: number; bad: number } {
  let vol = 0, fast = 0, bad = 0;
  for (let i = firstRow * nx; i < nz * nx; i += 1) { const h = solver.h[i]; if (h !== h) { bad += 1; continue; } vol += h; if (h > 0.05) { const u = Math.hypot(solver.qx[i], solver.qz[i]) / h; if (u > fast) fast = u; } }
  return { vol: Math.round(vol), fast: r(fast), bad };
}
// F3 (the held break, "no crest freed before its own white"): every crest of the held arms' columns is followed here step by step
// (a row at most a step, so which crest is which is not in doubt), with whether white has ever been on it in that column. At each tick
// of the hold a crest 0.3 m or more over the trough ahead, never white there, in water deeper than 0.5 m, whose own cell is not held,
// with no white within 8 m of it in its own column or its neighbour's on the peak's side, counts: the crest, and a tick of it.
// Crests already there at the probe's first step are not judged (what they did before it is not known).
interface Seen { row: number; white: boolean; id: number; miss: number }
const holdOf = (sim as Any).hold as { arms: { free: number; columns: number[] }[]; pace: number } | undefined;
const seen = new Map<number, Seen[]>();
const freedCrests = new Set<number>();
let freedTicks = 0, checkedTicks = 0, seenIds = 0, lastTick = Number.NaN, mostFollowed = 0, firstStep = true;
const freedBy = new Map<number, number[]>();
const etaAt = (c: number, row: number) => solver.h[row * nx + c] + solver.bed[row * nx + c] - solver.restLevel;
const whiteAt = (c: number, row: number) => solver.breakingStrength[row * nx + c] > 0.15 && solver.h[row * nx + c] > 0.05 && still(row * nx + c) > 0.5;
function followCrests(): void {
  // FREEDEBUG="x:from:to": with no hold, one column's water and breaking strength row by row, five times a second.
  if (!holdOf && E.FREEDEBUG) {
    const [dx, d0, d1] = E.FREEDEBUG.split(':').map(Number);
    const tick = Math.floor(solver.time * 5 + 1e-9), atTick = tick !== lastTick;
    lastTick = tick;
    if (atTick && solver.time >= d0! && solver.time <= d1!) {
      const c = Math.round((dx! - xCenters[0]!) / (xCenters[1]! - xCenters[0]!));
      const eta: number[] = [], b: number[] = [];
      for (let row = firstRow; row < nz; row += 1) { eta.push(r(etaAt(c, row))); b.push(r(solver.breakingStrength[row * nx + c])); }
      appendFileSync(OUT, `${JSON.stringify({ kind: 'debug', t: r(solver.time), x: xCenters[c], z0: zCenters[firstRow], eta, b, held: eta.map(() => 0), rows: [], seen: [] })}\n`);
    }
  }
  if (!holdOf) return;
  const tick = Math.floor(solver.time * holdOf.pace + 1e-9), atTick = tick !== lastTick;
  lastTick = tick;
  if (atTick) mostFollowed = Math.max(mostFollowed, (holdOf as Any).followed ?? 0);
  for (const arm of holdOf.arms) for (let n = 0; n < arm.columns.length; n += 1) {
    const c = arm.columns[n]!, beside = n > 0 ? arm.columns[n - 1]! : arm.free;
    const tops: number[] = [];
    for (let row = firstRow + 3; row < nz - 3; row += 1) {
      if (!(solver.h[row * nx + c] > 0.05)) continue;
      const top = etaAt(c, row);
      let isTop = true, over = false;
      for (let k = 1; k <= 3 && isTop; k += 1) { const a = etaAt(c, row - k), b = etaAt(c, row + k); if (a > top || b > top) isTop = false; if (a < top || b < top) over = true; }
      if (isTop && over && tops[tops.length - 1] !== row - 1) tops.push(row);
    }
    const old = seen.get(c) ?? [], taken = new Set<number>(), now: Seen[] = [];
    for (const crest of old) {
      let best = -1;
      for (const row of tops) if (!taken.has(row) && row >= crest.row - 1 && row <= crest.row + 2 && (best < 0 || Math.abs(row - crest.row) < Math.abs(best - crest.row))) best = row;
      if (best >= 0) { taken.add(best); now.push({ ...crest, row: best, miss: 0 }); }
      else if (crest.miss < 12) now.push({ ...crest, miss: crest.miss + 1 });
    }
    for (const row of tops) if (!taken.has(row)) { seenIds += 1; now.push({ row, white: firstStep, id: seenIds, miss: 0 }); }
    for (const crest of now) {
      if (!crest.white) for (let row = Math.max(firstRow, crest.row - 2); row <= Math.min(nz - 1, crest.row + 6); row += 1) if (whiteAt(c, row)) { crest.white = true; break; }
      if (!atTick || crest.white || crest.miss > 0) continue;
      const cell = crest.row * nx + c;
      if (!(still(cell) > 0.5)) continue;
      const top = etaAt(c, crest.row);
      let low = top;
      for (let row = crest.row + 1; row <= Math.min(nz - 1, crest.row + 15); row += 1) low = Math.min(low, etaAt(c, row));
      if (top - low < 0.3) continue;
      checkedTicks += 1;
      if (solver.breakIsHeld(cell)) continue;
      let near = false;
      for (let row = Math.max(firstRow, crest.row - 8); row <= Math.min(nz - 1, crest.row + 8) && !near; row += 1) near = whiteAt(c, row) || whiteAt(beside, row);
      if (near) continue;
      freedTicks += 1; freedCrests.add(crest.id);
      const by = freedBy.get(crest.id);
      if (by) by[4]! += 1; else if (freedBy.size < 300) freedBy.set(crest.id, [r(solver.time), xCenters[c]!, r(zCenters[crest.row]!), r(top - low), 1]);
    }
    seen.set(c, now);
  }
  firstStep = false;
  // DEBUG="x:from:to": at each tick in that time, one column's water, white, held cells and followed crests, row by row.
  if (E.DEBUG && atTick) {
    const [dx, d0, d1] = E.DEBUG.split(':').map(Number);
    if (solver.time >= d0! && solver.time <= d1!) {
      const c = Math.round((dx! - xCenters[0]!) / (xCenters[1]! - xCenters[0]!));
      const eta: number[] = [], b: number[] = [], held: number[] = [];
      for (let row = firstRow; row < nz; row += 1) { eta.push(r(etaAt(c, row))); b.push(r(solver.breakingStrength[row * nx + c])); held.push(solver.breakIsHeld(row * nx + c) ? 1 : 0); }
      const rows: number[] = []; for (let k = 0; k < 8; k += 1) rows.push((holdOf as Any).crestRows[c * 8 + k] - firstRow);
      appendFileSync(OUT, `${JSON.stringify({ kind: 'debug', t: r(solver.time), x: xCenters[c], z0: zCenters[firstRow], eta, b, held, rows, seen: (seen.get(c) ?? []).map((q) => [q.row - firstRow, q.white ? 1 : 0, q.id]) })}\n`);
    }
  }
}
let next = FROM, nextOnset = FROM - 4, stepMs = 0, steps = 0;
while (solver.time < TO) {
  const a = performance.now();
  if (design.step) design.step(sim, solver, solver.time);
  sim.step(STEP);
  stepMs += performance.now() - a; steps += 1;
  followCrests();
  if (solver.time + 1e-6 >= nextOnset) { nextOnset += ONSET_EVERY; onsets(solver.time); }
  if (solver.time + 1e-6 < next) continue;
  next += EVERY;
  const cols = xs.map((x) => {
    const h: number[] = []; for (let z = Z0; z < 10; z += DZ) h.push(water.surfaceAt(x, z));
    const out: number[][] = [];
    for (let i = 4; i < h.length - 4; i += 1) {
      const v = h[i]!; let top = true; for (let k = -4; k <= 4; k += 1) if (h[i + k]! > v) { top = false; break; }
      if (!top || !Number.isFinite(v)) continue;
      let low = v; for (let k = i + 1; k < Math.min(h.length, i + 70); k += 1) { if (!Number.isFinite(h[k]!)) break; if (h[k]! > v) break; low = Math.min(low, h[k]!); }
      let back = v; for (let k = i - 1; k > Math.max(0, i - 70); k -= 1) { if (h[k]! > v) break; back = Math.min(back, h[k]!); }
      if (v - low < 0.25 || v - back < 0.15) continue;
      out.push([r(Z0 + i * DZ), r(v - low), r(v)]);
    }
    return out;
  });
  appendFileSync(OUT, `${JSON.stringify({ kind: 'line', t: r(solver.time, 3), cols, white: whiteOf(strength()), drawn: drawn ? whiteOf(drawn) : null })}\n`);
  if (E.FACES) appendFileSync(OUT, `${JSON.stringify({ kind: 'faces', t: r(solver.time, 3), xs: faceXs, cols: facesNow(), ...health() })}\n`);
}
appendFileSync(OUT, `${JSON.stringify({ kind: 'step', ms: r(stepMs / steps, 2), steps })}\n`);
if (holdOf) appendFileSync(OUT, `${JSON.stringify({ kind: 'freed', crests: freedCrests.size, ticks: freedTicks, seconds: r(freedTicks / holdOf.pace), checked: checkedTicks, seen: seenIds, mostFollowed, samples: [...freedBy.values()] })}\n`);
appendFileSync(OUT, `${JSON.stringify({ kind: 'done' })}\n`);
