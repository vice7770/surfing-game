/**
 * canyon-middle (round W4, 2026-12-12): why version B's bowl breaks later with the middle filled. One sea (the frame
 * probe's: the game's config path, the CPU sea), B or an arm, and for the waves arriving at the bowl:
 *
 * - **their height and crest angle before onset**, at two stations in every bowl column (u 55 to 88 m from the upcoast
 *   tip: its ramp and its crest's stretch): `outer`, the most shoreward cell 4.0 m deep or more, and `foot`, the most
 *   shoreward cell 2.9 m deep or more (the platform's inner edge, where the face starts). Each wave between two zero
 *   up-crossings gives its height (crest to trough) and its crest's time, so two runs of one sea pair wave by wave; at
 *   each crest's passing the crest line's angle is fitted over ±10 m along shore (0 parallel to the beach, positive
 *   when its +x side is further shoreward);
 * - **the time-averaged water level and current** over the bowl's face (1.35 to 2.9 m deep), its crest and top (to
 *   1.35 m deep, from 2 m seaward of its crest line to 12 m inside it), its foot (the platform), the ramp's face, the
 *   channel beside it (x −24…10; its floor x −9…−2) and the middle (x 10…64): the mean level above still water, the
 *   mean flow (the mean flux over the mean depth; u along +x, w toward the beach), Hs = 4 σ of the level, and the wave
 *   energy flux ρ g ⟨η′ q′⟩ (kW per m of crest) with its direction (0 straight at the beach, positive toward +x);
 *   also every two periods, to see them build;
 * - **the same along shore** on rows z −150, −120, −100, −80 and −60, every 4 m from x −140 to 100;
 * - **where each bowl column's waves start to break** (the frame probe's onsets, kept one by one): u, z, the still
 *   depth, the bed's slope along +z, the wave's height and face, ξb.
 *
 *   npx rolldown docs/research/canyon-middle-2026-12-12/bowl-probe.ts -o <scratch>/bowl-probe.mjs --format esm --platform node
 *   node <scratch>/bowl-probe.mjs [--size medium] [--seed 1] [--periods 12] [--middle joined|rips|shifted|whole] [--bar-break vb] [--sweep reach=11,…] --json <file>
 *
 * `bowl-compare.mjs` lays two runs side by side.
 */
import { writeFileSync } from 'node:fs';
import { surfZoneConfigFor } from '../../../src/game/PhysicalMode';
import { physicalSettingsFor } from '../../../src/game/SurfConditions';
import { CANYON_MIDDLE, canyonBreakLineZ, canyonSandDepth, canyonSeaDepth, canyonShape } from '../../../src/wave/Bathymetry';
import type { BoussinesqSolver } from '../../../src/wave/BoussinesqSolver';
import { GRAVITY } from '../../../src/wave/dispersion';
import { SurfZoneSimulation, type SurfZoneConfig } from '../../../src/wave/SurfZoneSimulation';

const option = (name: string) => { const i = process.argv.indexOf(`--${name}`); return i >= 0 ? process.argv[i + 1] : undefined; };
const size = option('size') ?? 'medium';
const seed = Number(option('seed') ?? 1);
const periods = Number(option('periods') ?? 12);
const middle = option('middle');
const barBreak = option('bar-break');
for (const pair of option('sweep')?.split(',') ?? []) {
  const [key, value] = pair.split('=');
  if (!(key in CANYON_MIDDLE)) throw new Error(`--sweep: no such parameter ${key}`);
  (CANYON_MIDDLE as Record<string, number>)[key] = Number(value);
}
const THRESHOLD = 0.3;
const SWASH = 0.5;
const NEW_WAVE = 15;
const RHO_G = 1025 * GRAVITY;

const SEARCH = `?canyonWaves=true${middle ? `&canyonMiddle=${middle}` : ''}${barBreak ? `&barBreak=${barBreak}` : ''}`;
(globalThis as unknown as { location: { search: string } }).location = { search: SEARCH };
const settings = physicalSettingsFor('canyon', { swell: size, tide: 'mid', wind: 'calm', time: 'midday' } as never, { stage: 2, compute: 'cpu' } as never);
const config = surfZoneConfigFor(settings as never, seed, false, { stage: 2, compute: 'cpu' }) as SurfZoneConfig;
if (config.canyonBed !== 'b' || config.canyonMiddle !== middle || config.barBreak !== barBreak) throw new Error(`config: canyonBed ${config.canyonBed}, canyonMiddle ${config.canyonMiddle}, barBreak ${config.barBreak}`);
const sim = new SurfZoneSimulation(config);
const solver = sim.solver as BoussinesqSolver;
const c = canyonShape('b', config.canyonMiddle);
const { nx, nz, xCenters, zCenters } = solver;
const firstRow = solver.rowBelow(sim.tank.fineFrom);
const columnOf = (x: number) => Math.min(nx - 1, Math.max(0, Math.round((x - xCenters[0]) / solver.dx)));
const still = (i: number) => solver.restLevel - solver.bed[i];
const eta = (i: number) => solver.h[i] + solver.bed[i] - solver.restLevel;
const L0 = (GRAVITY * config.peakPeriod * config.peakPeriod) / (2 * Math.PI);
const TIP = c.upPeakX;
const [U_FROM, U_TO] = [c.bowlFrom, c.bowlEnd];
const crestLine = (x: number) => canyonBreakLineZ(x, c);

// The running sums per cell (wet samples only).
const cells = nx * nz;
const sums = { n: new Float64Array(cells), e: new Float64Array(cells), e2: new Float64Array(cells), h: new Float64Array(cells), qx: new Float64Array(cells), qz: new Float64Array(cells), eqx: new Float64Array(cells), eqz: new Float64Array(cells) };
function accumulate(): void {
  for (let i = firstRow * nx; i < cells; i += 1) {
    const h = solver.h[i];
    if (!(h > 0.02)) continue;
    const e = h + solver.bed[i] - solver.restLevel;
    sums.n[i] += 1; sums.e[i] += e; sums.e2[i] += e * e; sums.h[i] += h; sums.qx[i] += solver.qx[i]; sums.qz[i] += solver.qz[i];
    sums.eqx[i] += e * solver.qx[i]; sums.eqz[i] += e * solver.qz[i];
  }
}
interface Stat { cells: number; level: number; hs: number; u: number; w: number; speed: number; direction: number; flux: number; fluxX: number; fluxZ: number; fluxDirection: number; depth: number }
/** A set of cells' time means: the level, Hs, the mean flow and the wave energy flux, each averaged over the cells. */
function statOf(list: number[], from?: typeof sums): Stat {
  let level = 0; let variance = 0; let u = 0; let w = 0; let fx = 0; let fz = 0; let depth = 0; let n = 0;
  for (const i of list) {
    const k = sums.n[i] - (from ? from.n[i] : 0);
    if (!(k > 0)) continue;
    const d = (key: keyof typeof sums) => (sums[key][i] - (from ? from[key][i] : 0)) / k;
    const [e, h, qx, qz] = [d('e'), d('h'), d('qx'), d('qz')];
    level += e; variance += d('e2') - e * e; u += qx / h; w += qz / h; fx += d('eqx') - e * qx; fz += d('eqz') - e * qz; depth += still(i); n += 1;
  }
  if (!n) return { cells: 0, level: NaN, hs: NaN, u: NaN, w: NaN, speed: NaN, direction: NaN, flux: NaN, fluxX: NaN, fluxZ: NaN, fluxDirection: NaN, depth: NaN };
  [level, variance, u, w, fx, fz, depth] = [level / n, variance / n, u / n, w / n, fx / n, fz / n, depth / n];
  const deg = (x: number, z: number) => (Math.atan2(x, z) * 180) / Math.PI;
  return {
    cells: n, level, hs: 4 * Math.sqrt(Math.max(0, variance)), u, w, speed: Math.hypot(u, w), direction: deg(u, w),
    flux: (RHO_G * Math.hypot(fx, fz)) / 1000, fluxX: (RHO_G * fx) / 1000, fluxZ: (RHO_G * fz) / 1000, fluxDirection: deg(fx, fz), depth,
  };
}

// The regions.
const regionCells = new Map<string, number[]>();
const add = (name: string, i: number) => (regionCells.get(name) ?? regionCells.set(name, []).get(name)!).push(i);
for (let iz = firstRow; iz < nz; iz += 1) for (let ix = 0; ix < nx; ix += 1) {
  const [x, z, i] = [xCenters[ix], zCenters[iz], iz * nx + ix];
  const u = x - TIP;
  const d = still(i);
  const line = crestLine(x);
  if (u >= c.bowlRamp && u <= U_TO) {
    if (z < line - 2 && z > line - 45 && d > 1.35 && d < 2.9) add('bowl face', i);
    if (z >= line - 2 && z <= line + 12 && d <= 1.35 && d > 0.6) add('bowl crest', i);
    if (z < line && z > line - 70 && d >= 2.9 && d <= 3.3) add('bowl foot', i);
  }
  if (u >= U_FROM && u < c.bowlRamp && z < line - 2 && z > line - 45 && d > 1.35 && d < 2.9) add('ramp face', i);
  if (x >= -24 && x <= 10 && z >= -150 && z <= -45) add('channel', i);
  if (x >= -9 && x <= -2 && z >= -150 && z <= -45) add('channel floor', i);
  if (x >= 10 && x < 64 && z >= -150 && z <= -45) add('middle', i);
  if (Math.abs(u) <= 10 && z >= -150 && z <= -100) add('upcoast take-off', i);
}
// The rows along shore: 4 m cells, ±2 m across shore.
const ROWS = [-150, -120, -100, -80, -60];
const profileCells = ROWS.map((z) => {
  const out: { x: number; list: number[] }[] = [];
  for (let x = -140; x <= 100; x += 4) {
    const list: number[] = [];
    for (let iz = solver.rowBelow(z - 2); iz <= solver.rowBelow(z + 2); iz += 1) for (let ix = columnOf(x - 1.5); ix <= columnOf(x + 1.5); ix += 1) list.push(iz * nx + ix);
    out.push({ x, list });
  }
  return out;
});

// The stations: two per bowl column.
interface Station { name: 'outer' | 'foot'; col: number; row: number; u: number; depth: number; last: number; max: number; min: number; tMax: number; tUp: number; waves: { t: number; h: number; crest: number; angle: number }[]; hist: number[]; lastCrest: number; angleNow: number }
const stations: Station[] = [];
for (let col = columnOf(TIP + U_FROM); col <= columnOf(TIP + U_TO); col += 1) {
  const lineRow = solver.rowBelow(crestLine(xCenters[col]));
  for (const [name, depth] of [['outer', 4.0], ['foot', 2.9]] as const) {
    let row = lineRow;
    while (row > firstRow && still(row * nx + col) < depth) row -= 1;
    stations.push({ name, col, row, u: xCenters[col] - TIP, depth: still(row * nx + col), last: 0, max: -9, min: 9, tMax: 0, tUp: -Infinity, waves: [], hist: [], lastCrest: -Infinity, angleNow: NaN });
  }
}
/** The crest line's angle at a station now: each column's highest water within reach of its neighbour's, ±10 m along shore, fitted. */
function crestAngle(s: Station): number {
  const points: [number, number][] = [];
  for (const side of [-1, 1]) {
    let near = s.row;
    for (let k = side < 0 ? 0 : 1; k <= 10; k += 1) {
      const col = s.col + side * k;
      if (col < 1 || col >= nx - 1) break;
      let best = -1; let bestEta = -Infinity;
      for (let row = Math.max(firstRow + 1, near - (k === 0 ? 6 : 3)); row <= Math.min(nz - 2, near + (k === 0 ? 6 : 3)); row += 1) {
        const e = eta(row * nx + col);
        if (e > bestEta) { best = row; bestEta = e; }
      }
      if (best < 0) break;
      const [a, b] = [eta((best - 1) * nx + col), eta((best + 1) * nx + col)];
      const curve = a - 2 * bestEta + b;
      const shift = curve < 0 ? Math.max(-0.5, Math.min(0.5, (0.5 * (a - b)) / curve)) : 0;
      points.push([xCenters[col], zCenters[best] + shift * (zCenters[best + 1] - zCenters[best])]);
      near = best;
    }
  }
  const n = points.length;
  if (n < 12) return NaN;
  const mx = points.reduce((sum, p) => sum + p[0], 0) / n;
  const mz = points.reduce((sum, p) => sum + p[1], 0) / n;
  let sxx = 0; let sxz = 0;
  for (const p of points) { sxx += (p[0] - mx) ** 2; sxz += (p[0] - mx) * (p[1] - mz); }
  return (Math.atan(sxz / sxx) * 180) / Math.PI;
}
function sampleStations(t: number): void {
  for (const s of stations) {
    const e = eta(s.row * nx + s.col);
    // A crest passing: the level's peak in time, 0.2 Hs or more above still water, 0.4 periods after the last.
    s.hist.push(e);
    if (s.hist.length > 3) s.hist.shift();
    if (s.hist.length === 3 && s.hist[1] > s.hist[0] && s.hist[1] >= s.hist[2] && s.hist[1] > 0.2 * config.significantHeight && t - s.lastCrest > 0.4 * config.peakPeriod) {
      s.lastCrest = t;
      s.angleNow = crestAngle(s);
    }
    // A wave: from one zero up-crossing to the next, 0.3 periods or more apart.
    if (s.last < 0 && e >= 0 && t - s.tUp >= 0.3 * config.peakPeriod) {
      if (Number.isFinite(s.tUp) && s.max - s.min > 0.05) s.waves.push({ t: s.tMax, h: s.max - s.min, crest: s.max, angle: s.angleNow });
      s.tUp = t; s.max = -9; s.min = 9; s.angleNow = NaN;
    }
    if (e > s.max) { s.max = e; s.tMax = t; }
    if (e < s.min) s.min = e;
    s.last = e;
  }
}

// The bowl columns' onsets (the frame probe's rule), one by one.
interface Onset { u: number; z: number; depth: number; slope: number; height: number; face: number; xi: number; t: number; first: boolean; rock: boolean; level: number }
const onsets: Onset[] = [];
const lastWhite = new Float64Array(nx).fill(Number.NaN);
const lastSeenZ = new Float64Array(nx).fill(Number.NaN);
const lastSeenT = new Float64Array(nx).fill(-Infinity);
function onsetsNow(): void {
  const values = sim.breaking.strength;
  for (let col = columnOf(TIP + U_FROM - 5); col <= columnOf(TIP + U_TO + 15); col += 1) {
    let row = -1;
    for (let iz = firstRow; iz < nz; iz += 1) {
      const i = iz * nx + col;
      if (values[i] > THRESHOLD && still(i) > SWASH && solver.h[i] > 0.05) { row = iz; break; }
    }
    const z = row >= 0 ? zCenters[row] : Number.NaN;
    const before = lastWhite[col];
    lastWhite[col] = z;
    const [seenZ, seenT] = [lastSeenZ[col], lastSeenT[col]];
    if (row >= 0) { lastSeenZ[col] = z; lastSeenT[col] = solver.time; }
    if (row < 0 || !(before !== before || z < before - NEW_WAVE)) continue;
    const first = before === before || !(z > seenZ - NEW_WAVE && solver.time - seenT < 0.35 * config.peakPeriod);
    let crest = -Infinity; let trough = Infinity; let face = 0;
    for (let iz = Math.max(firstRow, row - 40); iz < Math.min(nz - 1, row + 40); iz += 1) {
      const e = eta(iz * nx + col);
      if (Math.abs(iz - row) <= 4) crest = Math.max(crest, e);
      trough = Math.min(trough, e);
      if (iz >= row - 2 && iz <= row + 12) face = Math.max(face, (e - eta((iz + 1) * nx + col)) / (zCenters[iz + 1] - zCenters[iz]));
    }
    const depthAt = (dz: number) => still(solver.rowBelow(z + dz) * nx + col);
    const slope = Math.max(0, (depthAt(-2) - depthAt(2)) / 4);
    const height = crest - trough;
    const x = xCenters[col];
    const i = row * nx + col;
    onsets.push({
      u: x - TIP, z, depth: still(i), slope, height, face: (Math.atan(face) * 180) / Math.PI, xi: height > 0 ? slope / Math.sqrt(height / L0) : Number.NaN, t: solver.time, first,
      rock: canyonSandDepth(x, z, c) - canyonSeaDepth(x, z, c) > 0.05, level: sums.n[i] > 0 ? sums.e[i] / sums.n[i] : 0,
    });
  }
}

const step = 1 / 30;
const steps = Math.round((periods * config.peakPeriod) / step);
const perFrame = Math.round(0.25 / step);
const perWindow = Math.round((2 * config.peakPeriod) / step);
const t0 = Date.now();
const start = solver.time;
let snapshot: typeof sums | undefined;
const windows: { from: number; regions: Record<string, Stat> }[] = [];
const copy = (): typeof sums => Object.fromEntries(Object.entries(sums).map(([key, value]) => [key, value.slice()])) as typeof sums;
for (let n = 1; n <= steps; n += 1) {
  sim.step(step);
  if (n % 2 === 0) accumulate();
  sampleStations(solver.time);
  if (n % perFrame === 0) onsetsNow();
  if (n % perWindow === 0) {
    windows.push({ from: solver.time - start - 2 * config.peakPeriod, regions: Object.fromEntries([...regionCells].map(([name, list]) => [name, statOf(list, snapshot)])) });
    snapshot = copy();
  }
}
const f = (v: number, d = 2) => (Number.isFinite(v) ? v.toFixed(d) : '—');
const quantile = (values: number[], q: number) => { const v = values.filter(Number.isFinite).sort((a, b) => a - b); return v.length ? v[Math.min(v.length - 1, Math.floor(q * v.length))] : NaN; };
const mean = (values: number[]) => { const v = values.filter(Number.isFinite); return v.length ? v.reduce((a, b) => a + b, 0) / v.length : NaN; };
console.log(`bowl probe: canyon b${middle ? ` + middle ${middle}` : ''}${barBreak ? ` + barBreak ${barBreak}` : ''}${option('sweep') ? ` sweep ${option('sweep')}` : ''} ${size} (Hs ${config.significantHeight} m, Tp ${config.peakPeriod} s) seed ${seed}, ${periods} periods from sea time ${start.toFixed(1)} s (${((Date.now() - t0) / 1000).toFixed(0)} s wall); middle bar ${JSON.stringify(CANYON_MIDDLE)}`);
const regionStats = Object.fromEntries([...regionCells].map(([name, list]) => [name, statOf(list)]));
console.log('\nregion: cells, mean still depth; level above still water; Hs; mean flow u (+x), w (to the beach), speed, heading; wave energy flux, heading');
for (const [name, s] of Object.entries(regionStats)) {
  console.log(`${name.padEnd(17)} ${String(s.cells).padStart(5)} cells, ${f(s.depth)} m deep; level ${f(100 * s.level, 1)} cm; Hs ${f(s.hs)} m; flow u ${f(s.u)} w ${f(s.w)} |v| ${f(s.speed)} m/s heading ${f(s.direction, 0)}°; flux ${f(s.flux, 1)} kW/m heading ${f(s.fluxDirection, 1)}° (to the beach ${f(s.fluxZ, 1)}, along +x ${f(s.fluxX, 1)})`);
}
console.log('\nevery two periods: level cm / flow u, w m/s');
for (const name of regionCells.keys()) console.log(`${name.padEnd(17)} ${windows.map((w) => `${f(100 * w.regions[name].level, 1)} / ${f(w.regions[name].u)}, ${f(w.regions[name].w)}`).join(' | ')}`);
const profiles = ROWS.map((z, k) => ({ z, cells: profileCells[k].map(({ x, list }) => ({ x, ...statOf(list) })) }));
for (const p of profiles) {
  console.log(`\nrow z ${p.z}: x: Hs m, level cm, flow u / w m/s, flux to the beach kW/m, flux heading °`);
  console.log(p.cells.filter((_, k) => k % 2 === 0).map((s) => `${String(s.x).padStart(5)}: ${f(s.hs)} ${f(100 * s.level, 1).padStart(5)} ${f(s.u).padStart(5)}/${f(s.w).padStart(5)} ${f(s.fluxZ, 1).padStart(5)} ${f(s.fluxDirection, 0).padStart(4)}`).join('\n'));
}
console.log('\nstations by u (5 m bins): waves, mean and median height m, mean crest level m, crest angle mean ° (n)');
for (const name of ['outer', 'foot'] as const) {
  for (let u = U_FROM; u < U_TO; u += 5) {
    const list = stations.filter((s) => s.name === name && s.u >= u && s.u < u + 5);
    const waves = list.flatMap((s) => s.waves);
    console.log(`${name} u ${u}–${u + 5} (still depth ${f(mean(list.map((s) => s.depth)))} m, z ${f(mean(list.map((s) => zCenters[s.row])), 0)}): ${waves.length} waves, H mean ${f(mean(waves.map((w) => w.h)))} median ${f(quantile(waves.map((w) => w.h), 0.5))}, `
      + `crest ${f(mean(waves.map((w) => w.crest)))}, angle ${f(mean(waves.map((w) => w.angle)), 1)}° (${waves.filter((w) => Number.isFinite(w.angle)).length})`);
  }
}
console.log('\nonsets on the bowl by u (5 m bins): n; z p50; depth p50; bed 1:n p50; H p50; face p50; ξb p50; share ξb ≥ 0.5; on rock');
for (let u = U_FROM - 5; u < U_TO + 15; u += 5) {
  const list = onsets.filter((o) => o.u >= u && o.u < u + 5);
  if (!list.length) continue;
  console.log(`u ${u}–${u + 5}: ${String(list.length).padStart(3)}; z ${f(quantile(list.map((o) => o.z), 0.5), 0)}; depth ${f(quantile(list.map((o) => o.depth), 0.5))} m; bed 1:${f(1 / quantile(list.map((o) => o.slope), 0.5), 0)}; H ${f(quantile(list.map((o) => o.height), 0.5))} m; `
    + `face ${f(quantile(list.map((o) => o.face), 0.5), 0)}°; ξb ${f(quantile(list.map((o) => o.xi), 0.5))}; ${f((100 * list.filter((o) => o.xi >= 0.5).length) / list.length, 0)} %; rock ${f((100 * list.filter((o) => o.rock).length) / list.length, 0)} %`);
}
const out = option('json');
if (out) {
  writeFileSync(out, JSON.stringify({
    search: SEARCH, sweep: option('sweep') ?? null, size, seed, periods, start, tip: TIP, regions: regionStats, windows, profiles,
    stations: stations.map((s) => ({ name: s.name, u: s.u, z: zCenters[s.row], depth: s.depth, waves: s.waves.map((w) => [Number(w.t.toFixed(2)), Number(w.h.toFixed(3)), Number(w.crest.toFixed(3)), Number.isFinite(w.angle) ? Number(w.angle.toFixed(2)) : null]) })),
    onsets: onsets.map((o) => ({ ...o, t: Number(o.t.toFixed(2)), depth: Number(o.depth.toFixed(3)), slope: Number(o.slope.toFixed(4)), height: Number(o.height.toFixed(3)), face: Number(o.face.toFixed(1)), xi: Number(o.xi.toFixed(3)), level: Number(o.level.toFixed(4)) })),
  }));
}
