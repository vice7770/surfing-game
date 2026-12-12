/**
 * canyon-middle (round W4, 2026-12-12): canyon-b's frame probe (docs/research/canyon-b-2026-11-01/frame-probe.ts) on
 * version B down the game's own config path (`?canyonWaves=true`, plus `&canyonMiddle=joined|rips`, `&barBreak=vb`), with
 * a region for the middle peak and the measures the water-physics advisor's ruling sets pass lines on. Wave only, no
 * riders. Stage 2 on the CPU, one process a run.
 *
 *   npx rolldown docs/research/canyon-middle-2026-12-12/frame-probe.ts -o <scratch>/frame-probe.mjs --format esm --platform node
 *   node <scratch>/frame-probe.mjs --size practice|small|medium|big --seed 1 --periods 12 [--middle joined|rips|shifted|whole]
 *        [--bar-break vb] [--sweep angle=48,rounding=10,join=0.15] [--json <file>]
 *        [--stills <dir> --from <s> --to <s> --every <s> --x <x0,x1> --z <z0,z1>]
 *
 * What canyon-b's probe measures, kept as it was (its header has the definitions): every FRAME s, per region, the
 * solver's white (breaking strength > 0.3, still depth > SWASH) and the white drawn; per column its most seaward white
 * cell; the leading line and the patches on its crest; waves (a new wave: the region's most seaward white jumps seaward
 * by more than NEW_WAVE m); per wave its longest and typical line, the share of its frames with a patch, how wide its
 * line is 2 s after it starts, and each end's travel as one line (never vanishing, never jumping more than JUMP m after
 * the first SECTION s).
 *
 * The regions: version B's bowl (from where it ramps in to the end of its fade); each beach peak's bar (its tip, its arms'
 * reaches and tapers): 'up' (the default start's, x −112), 'down' (x 121) and 'mid' (the middle peak's, x 31). On plain
 * version B the 'mid' region is the joined bar's footprint (x −2 to 76) over the channel, so its shore break is counted the
 * same way.
 *
 * Added for the ruling's pass lines:
 * - **crests**: the waves passing each peak's axis where the bed is CREST_DEPTH m deep (seaward of Medium's breaks): the
 *   zero up-crossings of the surface there, at least 0.25 Tp apart. "Breaks on N % of crests" is a region's waves over them.
 * - **where a wave starts**: the middle of its line on its first frame, from the tip, m; the share within ±START m.
 * - **an end's reach from the tip**, as one line: the shares reaching each of REACHES m.
 * - **the visible peel** of each end (the end's speed along shore against the crest's across shore): its median, its
 *   lowest and how many waves read under 30°.
 * - **the take-off column's start depth** (each peak's tip ± 4 m): each wave's first white there (a column's white
 *   appearing, or jumping more than NEW_WAVE m seaward), the still depth at it: p10 (the depth by which nine waves in ten
 *   have started breaking, `CANYON_TAKE_OFF_DEPTH`'s measure), p50 and p90, and the wave's height there.
 * - **each column's onsets' shape along every peak's arms** (`canyon-b`'s `--bins`, always on here): by distance u from
 *   the tip in BIN m bins, the depth, the wave's height, the face's steepest slope and the bed's along +z, and ξb.
 * - **the channel and the floor**: cells breaking (strength > 0.3) where no bar raises the bed, the still depth 4 m or
 *   more and z < −60 (canyon-bar-break's floor measure): cell-frames over the run, in the channel beside the bowl (x −24
 *   to 10, to 30 with 'shifted' or to 40 with 'whole': from where the bowl's crest has backed off to the middle peak's full bar) and over
 *   the whole floor, and the
 *   longest along-shore run of such columns in a frame.
 * - **health**: the fastest water (|q|/h where h > 5 cm, every frame), the Froude caps (all, and in water deeper than
 *   5 cm), the steps that took more than one CFL substep, NaN.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { deflateSync } from 'node:zlib';
import { surfZoneConfigFor } from '../../../src/game/PhysicalMode';
import { physicalSettingsFor } from '../../../src/game/SurfConditions';
import { CANYON_MIDDLE, canyonBarAt, canyonBars, canyonReefEndX, canyonReefSpan, canyonSandDepth, canyonSeaDepth, canyonShape, type CanyonBar } from '../../../src/wave/Bathymetry';
import type { BoussinesqSolver } from '../../../src/wave/BoussinesqSolver';
import { GRAVITY } from '../../../src/wave/dispersion';
import { cflSubsteps } from '../../../src/wave/ShallowWaterSolver';
import { SurfZoneSimulation, type SurfZoneConfig } from '../../../src/wave/SurfZoneSimulation';

const option = (name: string) => { const i = process.argv.indexOf(`--${name}`); return i >= 0 ? process.argv[i + 1] : undefined; };
const size = option('size') ?? 'medium';
const seed = Number(option('seed') ?? 1);
const periods = Number(option('periods') ?? 12);
const middle = option('middle');
const barBreak = option('bar-break');
// The ruling's alternative values for the middle peak's bar: `--sweep angle=48,rounding=10,join=0.15`.
for (const pair of option('sweep')?.split(',') ?? []) {
  const [key, value] = pair.split('=');
  if (!(key in CANYON_MIDDLE)) throw new Error(`--sweep: no such parameter ${key}`);
  (CANYON_MIDDLE as Record<string, number>)[key] = Number(value);
}
const FRAME = 0.25;
const THRESHOLD = 0.3;
const SWASH = 0.5;
const LINK = 4;
const PATCH = 3;
const CREST = 12;
const NEW_WAVE = 15;
const JUMP = 6;
const SECTION = 1.5;
const SECTION_CHECK = 2;
/** The reaches an end's travel is counted to, m from the tip: the ruling's 25 m (the middle's arm) and the owner's 40 m. */
const REACHES = [25, 40];
/** A wave starts "at the tip" within this many metres of it (the ruling's ±15 m). */
const START = 15;
/** Crests are counted where the bed on a peak's axis is this deep, m. */
const CREST_DEPTH = 4.5;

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
const reef = canyonReefSpan(c);
interface Region { name: string; from: number; to: number; tip: number; ends: { side: 1 | -1; x: number }[] }
const regions: Region[] = [{ name: 'bowl', from: reef.from, to: reef.to, tip: reef.from, ends: [{ side: 1, x: canyonReefEndX(c) }] }];
// The peaks: version B's two, and the middle peak's bar (the joined one's footprint on plain B, over the channel).
const bars: CanyonBar[] = canyonBars(c).length === 3 ? canyonBars(c) : [...canyonBars(c), canyonBars(canyonShape('b', 'joined'))[2]];
const BAR_NAMES = ['up', 'down', 'mid'];
for (const [k, bar] of bars.entries()) {
  regions.push({
    name: BAR_NAMES[k], from: bar.x - bar.reach - c.barTaper, to: bar.x + bar.plusReach + bar.plusTaper, tip: bar.x,
    ends: [{ side: -1, x: bar.x - bar.reach }, { side: 1, x: bar.x + bar.plusReach }],
  });
}
/** How far from the upcoast tip its +x line reaches the bowl, m: where it ramps in, its middle, its end. */
const INTO_BOWL = [c.bowlFrom, 0.5 * (c.bowlFrom + c.bowlRamp + c.bowlEnd), c.bowlEnd];
const drawn = (sim as unknown as { drawnWhitewater?: Float64Array }).drawnWhitewater;
const fields: { name: string; values: () => ArrayLike<number> }[] = [
  { name: 'solver', values: () => sim.breaking.strength },
  { name: 'drawn', values: () => drawn ?? sim.breaking.strength },
];

interface Line { from: number; to: number; along: number; arc: number; z: number; patches: number; t?: number }
interface Run { low: number; high: number; z: number; zLow: number; zHigh: number }
/** A region's white per column now (the most seaward white cell, NaN for none), and its runs along shore. */
function runsIn(values: ArrayLike<number>, region: Region): { c0: number; white: Float64Array; runs: Run[] } {
  const c0 = columnOf(region.from);
  const c1 = columnOf(region.to);
  const white = new Float64Array(c1 - c0 + 1).fill(Number.NaN);
  for (let col = c0; col <= c1; col += 1) {
    for (let iz = firstRow; iz < nz; iz += 1) {
      const i = iz * nx + col;
      if (values[i] > THRESHOLD && still(i) > SWASH && solver.h[i] > 0.05) { white[col - c0] = zCenters[iz]; break; }
    }
  }
  // Runs: neighbouring white columns within LINK m across shore of each other (one column may be skipped).
  const runs: Run[] = [];
  const used = new Uint8Array(white.length);
  for (let k = 0; k < white.length; k += 1) {
    if (white[k] !== white[k] || used[k]) continue;
    let high = k;
    let last = white[k];
    used[k] = 1;
    for (let m = k + 1; m < white.length;) {
      if (white[m] === white[m] && !used[m] && Math.abs(white[m] - last) <= LINK) { high = m; last = white[m]; used[m] = 1; m += 1; continue; }
      const skip = m + 1;
      if (skip < white.length && white[skip] === white[skip] && !used[skip] && Math.abs(white[skip] - last) <= LINK) { high = skip; last = white[skip]; used[skip] = 1; m = skip + 1; continue; }
      break;
    }
    if (high - k + 1 < PATCH) continue;
    let zSum = 0; let count = 0;
    for (let m = k; m <= high; m += 1) if (white[m] === white[m]) { zSum += white[m]; count += 1; }
    runs.push({ low: k, high, z: zSum / count, zLow: white[k], zHigh: white[high] });
  }
  return { c0, white, runs };
}

interface Wave {
  start: number; z: number; speed: number; seen: number; frames: Line[]; tip: Line; reached: Map<number, { x: number; ok: boolean; t?: number }>;
  gap: number; split: number; streak: number;
}
const waves = new Map<string, Wave[]>();
const live = new Map<string, Wave[]>();
const frames = new Map<string, { length: number; patches: number }[]>();
function record(time: number): void {
  for (const field of fields) {
    const values = field.values();
    for (const region of regions) {
      const key = `${field.name} ${region.name}`;
      const { c0, runs } = runsIn(values, region);
      const active = (live.get(key) ?? []).filter((w) => time - w.seen <= 1);
      const taken = new Set<Run>();
      // Each live wave takes the runs on its crest (seaward waves first: they are the newest).
      for (const wave of [...active].sort((a, b) => a.z - b.z)) {
        const expected = wave.z + wave.speed * (time - wave.seen);
        const mine = runs.filter((r) => !taken.has(r) && Math.abs(r.z - expected) <= CREST);
        if (!mine.length) continue;
        for (const r of mine) taken.add(r);
        const main = mine.reduce((a, b) => (b.high - b.low > a.high - a.low ? b : a));
        for (const r of mine) {
          if (r === main) continue;
          wave.gap = Math.max(wave.gap, (r.low > main.high ? r.low - main.high : main.low - r.high) * solver.dx);
        }
        wave.streak = mine.length > 1 ? wave.streak + FRAME : 0;
        wave.split = Math.max(wave.split, wave.streak);
        const line: Line = {
          from: xCenters[c0 + main.low], to: xCenters[c0 + main.high], along: (main.high - main.low) * solver.dx,
          arc: Math.hypot((main.high - main.low) * solver.dx, main.zHigh - main.zLow), z: main.z, patches: mine.length - 1, t: time,
        };
        wave.speed = time > wave.seen ? Math.max(0, Math.min(8, (line.z - wave.z) / (time - wave.seen))) * 0.5 + wave.speed * 0.5 : wave.speed;
        wave.z = line.z;
        wave.seen = time;
        wave.frames.push(line);
        (frames.get(key) ?? frames.set(key, []).get(key)!).push({ length: line.along, patches: line.patches });
        for (const [side, end] of wave.reached) {
          if (!end.ok) continue;
          const x = side > 0 ? line.to : line.from;
          // The peak's own section spreads freely for its first SECTION s; after it, a farther jump is a patch ahead joining.
          if (side * (x - end.x) > JUMP && time - wave.start > SECTION) wave.reached.set(side, { x: end.x, ok: false, t: end.t });
          else if (side * (x - end.x) > 0) wave.reached.set(side, { x, ok: true, t: time });
        }
      }
      // A wave not seen this frame stops travelling: its line vanished.
      for (const wave of active) {
        if (wave.seen === time) continue;
        for (const [side, end] of wave.reached) wave.reached.set(side, { ...end, ok: false });
      }
      // A run no live wave takes, seaward of them all, starts a new wave.
      const seaward = Math.min(Infinity, ...active.map((w) => w.z));
      for (const r of runs) {
        if (taken.has(r) || !(r.z < seaward - NEW_WAVE)) continue;
        const line: Line = {
          from: xCenters[c0 + r.low], to: xCenters[c0 + r.high], along: (r.high - r.low) * solver.dx,
          arc: Math.hypot((r.high - r.low) * solver.dx, r.zHigh - r.zLow), z: r.z, patches: 0, t: time,
        };
        const wave: Wave = { start: time, z: r.z, speed: 4, seen: time, frames: [line], tip: line, reached: new Map(), gap: 0, split: 0, streak: 0 };
        for (const end of region.ends) wave.reached.set(end.side, { x: end.side > 0 ? line.to : line.from, ok: true });
        (waves.get(key) ?? waves.set(key, []).get(key)!).push(wave);
        active.push(wave);
        (frames.get(key) ?? frames.set(key, []).get(key)!).push({ length: line.along, patches: 0 });
        break;
      }
      live.set(key, active.filter((w) => w.seen === time));
    }
  }
}

// Stills (optional): the water from above with the solver's white and the drawn white side by side, seaward up.
const stills = option('stills');
const stillFrom = Number(option('from') ?? Infinity);
const stillTo = Number(option('to') ?? -Infinity);
const stillEvery = Number(option('every') ?? 0.5);
const [sx0, sx1] = (option('x') ?? '-200,200').split(',').map(Number);
const [sz0, sz1] = (option('z') ?? '-220,0').split(',').map(Number);
if (stills) mkdirSync(stills, { recursive: true });
function png(w: number, h: number, rgb: Buffer): Buffer {
  const raw = Buffer.alloc((w * 3 + 1) * h);
  for (let y = 0; y < h; y += 1) rgb.copy(raw, y * (w * 3 + 1) + 1, y * w * 3, (y + 1) * w * 3);
  const table = new Int32Array(256).map((_, n) => { let v = n; for (let k = 0; k < 8; k += 1) v = v & 1 ? 0xedb88320 ^ (v >>> 1) : v >>> 1; return v; });
  const crc = (buf: Buffer) => { let v = -1; for (const byte of buf) v = table[(v ^ byte) & 0xff] ^ (v >>> 8); return (v ^ -1) >>> 0; };
  const chunk = (type: string, data: Buffer) => {
    const length = Buffer.alloc(4); length.writeUInt32BE(data.length);
    const body = Buffer.concat([Buffer.from(type, 'ascii'), data]);
    const sum = Buffer.alloc(4); sum.writeUInt32BE(crc(body));
    return Buffer.concat([length, body, sum]);
  };
  const header = Buffer.alloc(13);
  header.writeUInt32BE(w, 0); header.writeUInt32BE(h, 4); header[8] = 8; header[9] = 2;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', header), chunk('IDAT', deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]);
}
function stillShot(path: string): void {
  const i0 = columnOf(sx0); const i1 = columnOf(sx1);
  const j0 = solver.rowBelow(sz0); const j1 = solver.rowBelow(sz1);
  const w = i1 - i0 + 1; const h = j1 - j0 + 1;
  const W = 2 * w + 6; const H = h;
  const rgb = Buffer.alloc(W * H * 3, 255);
  const hs = config.significantHeight;
  fields.forEach((field, f) => {
    const values = field.values();
    for (let jj = 0; jj < h; jj += 1) for (let ii = 0; ii < w; ii += 1) {
      const k = (j0 + jj) * nx + i0 + ii;
      const depth = still(k);
      const e = solver.h[k] + solver.bed[k] - solver.restLevel;
      let r: number; let g: number; let b: number;
      if (solver.h[k] < 0.02) { r = 214; g = 196; b = 150; } else {
        const s = Math.max(-1, Math.min(1, e / hs));
        const base = 0.55 + 0.4 * s;
        r = 20 * base; g = 110 * base + 40 * Math.max(0, 1 - depth / 6); b = 170 * base + 40;
        const white = Math.min(1, values[k] * 1.5);
        r += (255 - r) * white; g += (255 - g) * white; b += (255 - b) * white;
      }
      const level = (kk: number) => Math.floor(still(kk));
      if (depth > 0.5 && depth < 6.5 && ii + 1 < w && jj + 1 < h && (level(k) !== level(k + 1) || level(k) !== level(k + nx))) { r = r * 0.6 + 60; g = g * 0.6 + 40; b *= 0.6; }
      const o = (jj * W + f * (w + 6) + ii) * 3;
      rgb[o] = r; rgb[o + 1] = g; rgb[o + 2] = b;
    }
  });
  writeFileSync(path, png(W, H, rgb));
}

// Each column's onsets along every peak's arms, binned by distance from its tip: a column's solver white appearing, or
// jumping more than NEW_WAVE m seaward, is a wave starting to break there. The tip's columns (± TIP_HALF m) give the
// take-off's start depth.
const BIN = 5;
const TIP_HALF = 4;
const L0 = (GRAVITY * config.peakPeriod * config.peakPeriod) / (2 * Math.PI);
const lastWhite = new Float64Array(nx).fill(Number.NaN);
// Where and when each column's white was last seen: white coming back shoreward of it within REBREAK periods is the same
// wave breaking again (its bore re-forming inshore), not a wave's first break in the column.
const lastSeenZ = new Float64Array(nx).fill(Number.NaN);
const lastSeenT = new Float64Array(nx).fill(-Infinity);
const REBREAK = 0.35;
interface Onset { depth: number; height: number; face: number; slope: number; xi: number; u: number; t: number; rock: boolean; first: boolean }
const onsetBins = bars.map(() => new Map<number, Onset[]>());
const tipOnsets = bars.map(() => [] as Onset[]);
const eta = (iz: number, col: number) => solver.h[iz * nx + col] + solver.bed[iz * nx + col] - solver.restLevel;
function onsetShapes(): void {
  const values = sim.breaking.strength;
  for (let col = 0; col < nx; col += 1) {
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
    const first = before === before || !(z > seenZ - NEW_WAVE && solver.time - seenT < REBREAK * config.peakPeriod);
    const x = xCenters[col];
    // The peak whose arm this column is (the nearer tip where two overlap), if any.
    let k = -1;
    for (const [n, bar] of bars.entries()) {
      if (x < bar.x - bar.reach - c.barTaper || x > bar.x + bar.plusReach + bar.plusTaper) continue;
      if (k < 0 || Math.abs(x - bar.x) < Math.abs(x - bars[k].x)) k = n;
    }
    if (k < 0) continue;
    // Its height: the crest near the break over the lowest water within 40 m either side; its face: the steepest fall of
    // the water toward +z within 12 m shoreward of the break; the bed's slope along +z there, ±2 m.
    let crest = -Infinity; let trough = Infinity; let face = 0;
    for (let iz = Math.max(firstRow, row - 40); iz < Math.min(nz - 1, row + 40); iz += 1) {
      const e = eta(iz, col);
      if (Math.abs(iz - row) <= 4) crest = Math.max(crest, e);
      trough = Math.min(trough, e);
      if (iz >= row - 2 && iz <= row + 12) face = Math.max(face, (e - eta(iz + 1, col)) / (zCenters[iz + 1] - zCenters[iz]));
    }
    const depthAt = (dz: number) => still(solver.rowBelow(z + dz) * nx + col);
    const slope = Math.max(0, (depthAt(-2) - depthAt(2)) / 4);
    const height = crest - trough;
    const onset: Onset = {
      depth: still(row * nx + col), height, face: (Math.atan(face) * 180) / Math.PI, slope, xi: height > 0 ? slope / Math.sqrt(height / L0) : Number.NaN,
      u: x - bars[k].x, t: solver.time, rock: canyonSandDepth(x, z, c) - canyonSeaDepth(x, z, c) > 0.05, first,
    };
    const bin = Math.floor((x - bars[k].x) / BIN) * BIN;
    (onsetBins[k].get(bin) ?? onsetBins[k].set(bin, []).get(bin)!).push(onset);
    if (Math.abs(x - bars[k].x) <= TIP_HALF) tipOnsets[k].push(onset);
  }
}

// Crests: zero up-crossings of the surface on each peak's axis where the bed is CREST_DEPTH m deep.
const crestCells = bars.map((bar) => {
  const col = columnOf(bar.x);
  let row = firstRow;
  while (row < nz - 1 && still(row * nx + col) > CREST_DEPTH) row += 1;
  return row * nx + col;
});
const crestLast = bars.map(() => 0);
const crestAt = bars.map(() => -Infinity);
const crests = bars.map(() => 0);
function countCrests(time: number): void {
  for (const [k, i] of crestCells.entries()) {
    const e = solver.h[i] + solver.bed[i] - solver.restLevel;
    if (crestLast[k] < 0 && e >= 0 && time - crestAt[k] >= 0.25 * config.peakPeriod) { crests[k] += 1; crestAt[k] = time; }
    crestLast[k] = e;
  }
}

// The channel and the floor: breaking where no bar raises the bed, 4 m or more deep, seaward of z −60.
const floorMask = new Uint8Array(nx * nz);
for (let iz = 0; iz < nz; iz += 1) for (let ix = 0; ix < nx; ix += 1) {
  const i = iz * nx + ix;
  floorMask[i] = zCenters[iz] < -60 && still(i) >= 4 && canyonBarAt(xCenters[ix], zCenters[iz], c) < 0 ? 1 : 0;
}
const CHANNEL = { from: c.upPeakX + c.bowlEnd + c.bowlBackOff, to: bars[2].x - bars[2].reach };
const floor = { cellFrames: 0, channelCellFrames: 0, longestRun: 0, channelLongestRun: 0, frames: 0, channelFrames: 0 };
// The same by 5 m of x from the bowl's end to the downcoast bar (x −30 to 80), so two layouts can be read over one stretch:
// cell-frames, the frames with any, and the floor cells there are.
const FLOOR_X = { from: -30, bin: 5, bins: 22 };
const floorByX = { cellFrames: new Array<number>(FLOOR_X.bins).fill(0), frames: new Array<number>(FLOOR_X.bins).fill(0), cells: new Array<number>(FLOOR_X.bins).fill(0) };
const floorBin = (x: number) => Math.floor((x - FLOOR_X.from) / FLOOR_X.bin);
for (let ix = 0; ix < nx; ix += 1) {
  const b = floorBin(xCenters[ix]);
  if (b < 0 || b >= FLOOR_X.bins) continue;
  for (let iz = firstRow; iz < nz; iz += 1) floorByX.cells[b] += floorMask[iz * nx + ix];
}
function floorBreaking(): void {
  const values = sim.breaking.strength;
  let run = 0; let channelRun = 0; let any = false; let channelAny = false;
  const binAny = new Uint8Array(FLOOR_X.bins);
  for (let ix = 0; ix < nx; ix += 1) {
    let column = 0;
    for (let iz = firstRow; iz < nz; iz += 1) {
      const i = iz * nx + ix;
      if (floorMask[i] && values[i] > THRESHOLD) column += 1;
    }
    const inChannel = xCenters[ix] >= CHANNEL.from && xCenters[ix] <= CHANNEL.to;
    floor.cellFrames += column;
    const b = floorBin(xCenters[ix]);
    if (column > 0 && b >= 0 && b < FLOOR_X.bins) { floorByX.cellFrames[b] += column; binAny[b] = 1; }
    if (inChannel) floor.channelCellFrames += column;
    run = column > 0 ? run + 1 : 0;
    channelRun = column > 0 && inChannel ? channelRun + 1 : 0;
    floor.longestRun = Math.max(floor.longestRun, run * solver.dx);
    floor.channelLongestRun = Math.max(floor.channelLongestRun, channelRun * solver.dx);
    any ||= column > 0;
    channelAny ||= column > 0 && inChannel;
  }
  if (any) floor.frames += 1;
  for (let b = 0; b < FLOOR_X.bins; b += 1) floorByX.frames[b] += binAny[b];
  if (channelAny) floor.channelFrames += 1;
}

const step = 1 / 30;
const perFrame = Math.round(FRAME / step);
const perStill = Math.round(stillEvery / step);
const steps = Math.round((periods * config.peakPeriod) / step);
const t0 = Date.now();
const caps0 = solver.froudeCaps ?? 0;
const capsInWater0 = solver.froudeCapsInWater ?? 0;
let fastest = 0; let doubled = 0; let finite = true;
for (let n = 1; n <= steps; n += 1) {
  if (cflSubsteps(step, solver.maxStableStep()) > 1) doubled += 1;
  sim.step(step);
  countCrests(solver.time);
  if (n % perFrame === 0) {
    record(solver.time);
    onsetShapes();
    floorBreaking();
    for (let i = 0; i < solver.h.length; i += 1) {
      const h = solver.h[i];
      if (h !== h) finite = false;
      if (h > 0.05) fastest = Math.max(fastest, Math.hypot(solver.qx[i], solver.qz[i]) / h);
    }
  }
  if (stills && n % perStill === 0 && solver.time >= stillFrom && solver.time <= stillTo) stillShot(`${stills}/${size}-t${solver.time.toFixed(2).padStart(7, '0')}.png`);
}
const quantile = (values: number[], q: number) => {
  const v = values.filter(Number.isFinite).sort((a, b) => a - b);
  return v.length ? v[Math.min(v.length - 1, Math.floor(q * v.length))] : Number.NaN;
};
const fmt = (v: number, d = 0) => (Number.isFinite(v) ? v.toFixed(d) : '—');
const pct = (n: number, of: number) => (of > 0 ? `${n} of ${of} (${fmt((100 * n) / of)} %)` : `${n} of ${of}`);
console.log(`canyon b${middle ? ` + middle ${middle}` : ''}${barBreak ? ` + barBreak ${barBreak}` : ''}${option('sweep') ? ` sweep ${option('sweep')}` : ''} ${size} (Hs ${config.significantHeight} m, Tp ${config.peakPeriod} s, ${config.componentCount ?? 'default'} components) seed ${seed}, ${periods} periods (${((Date.now() - t0) / 1000).toFixed(0)} s wall); frames every ${FRAME} s; search ${SEARCH}`);
console.log(`bars: ${bars.map((bar, k) => `${BAR_NAMES[k]} x ${bar.x} (−${bar.reach} / +${bar.plusReach} m, taper ${c.barTaper} / ${bar.plusTaper})`).join('; ')}; middle bar ${JSON.stringify(CANYON_MIDDLE)}`);
console.log(`crests (zero up-crossings on each peak's axis at ${CREST_DEPTH} m): ${bars.map((_, k) => `${BAR_NAMES[k]} ${crests[k]}`).join(', ')}`);
const json: Record<string, unknown> = { search: SEARCH, ...(option('sweep') ? { sweep: option('sweep') } : {}), size, seed, periods, crests: Object.fromEntries(bars.map((_, k) => [BAR_NAMES[k], crests[k]])) };
for (const field of fields) {
  for (const region of regions) {
    const key = `${field.name} ${region.name}`;
    const list = (waves.get(key) ?? []).filter((w) => w.frames.length >= 4);
    const lines = frames.get(key) ?? [];
    const longest = list.map((w) => Math.max(...w.frames.map((l) => l.along)));
    const typical = list.map((w) => quantile(w.frames.map((l) => l.along), 0.5));
    const patchy = list.map((w) => w.frames.filter((l) => l.patches > 0).length / w.frames.length);
    const sections = list.map((w) => w.frames.find((l) => l.t! >= w.start + SECTION_CHECK)?.along ?? Number.NaN).filter(Number.isFinite);
    // Where each wave starts: the middle of its first frame's line, from the tip.
    const starts = list.map((w) => 0.5 * (w.tip.from + w.tip.to) - region.tip);
    const startZ = list.map((w) => w.tip.z);
    const barIndex = BAR_NAMES.indexOf(region.name);
    const crestCount = barIndex >= 0 ? crests[barIndex] : Number.NaN;
    const ends = region.ends.map((end) => {
      const ok = list.filter((w) => end.side * (w.reached.get(end.side)!.x - end.x) >= -LINK);
      const peel = list.map((w) => {
        const r = w.reached.get(end.side)!;
        const first = w.frames[0];
        if (!(r.t !== undefined && r.t - first.t! >= 2)) return Number.NaN;
        const v = Math.abs(r.x - (end.side > 0 ? first.to : first.from)) / (r.t - first.t!);
        const last = w.frames.filter((l) => l.t! <= r.t!).at(-1)!;
        const crest = (last.z - first.z) / (r.t - first.t!);
        return crest > 0 && v > 0 ? (Math.atan(crest / v) * 180) / Math.PI : Number.NaN;
      });
      const fromTip = list.map((w) => Math.abs(w.reached.get(end.side)!.x - region.tip));
      const measured = peel.filter(Number.isFinite);
      const bowlReach = end.side > 0 && region.name === 'up'
        ? `into the bowl: ${INTO_BOWL.map((u) => `${fmt(u, 1)} m in ${list.filter((_, k) => fromTip[k] >= u).length}`).join(', ')} of ${list.length}; `
        : '';
      return `${bowlReach}${end.side > 0 ? '+x' : '−x'}: one travelling line reached ${REACHES.map((reach) => `${reach} m from the tip in ${pct(list.filter((_, k) => fromTip[k] >= reach).length, list.length)}`).join(', ')}, `
        + `the end (x ${fmt(end.x)}) in ${ok.length}; its end got median ${fmt(quantile(fromTip, 0.5))} m from the tip (90th ${fmt(quantile(fromTip, 0.9))}), `
        + `its visible peel median ${fmt(quantile(peel, 0.5))}° (lowest ${fmt(Math.min(...measured, Infinity))}°, under 30° in ${measured.filter((v) => v < 30).length} of ${measured.length} waves)`;
    });
    console.log(`${key}: ${list.length} waves${Number.isFinite(crestCount) ? ` on ${crestCount} crests (${fmt((100 * list.length) / Math.max(1, crestCount))} %)` : ''}; `
      + `starts within ±${START} m of the tip ${pct(starts.filter((s) => Math.abs(s) <= START).length, list.length)}, start from the tip p50 ${fmt(quantile(starts, 0.5))} m (p10 ${fmt(quantile(starts, 0.1))}, p90 ${fmt(quantile(starts, 0.9))}), start z p50 ${fmt(quantile(startZ, 0.5))} (p10 ${fmt(quantile(startZ, 0.1))}, p90 ${fmt(quantile(startZ, 0.9))}); `
      + `frames breaking ${lines.length}, line along shore p50 ${fmt(quantile(lines.map((l) => l.length), 0.5))} m, p90 ${fmt(quantile(lines.map((l) => l.length), 0.9))} m, `
      + `frames with patches ${fmt((100 * lines.filter((l) => l.patches > 0).length) / Math.max(1, lines.length))} %; per wave: longest line p50 ${fmt(quantile(longest, 0.5))} m (90th ${fmt(quantile(longest, 0.9))}), `
      + `typical line p50 ${fmt(quantile(typical, 0.5))} m, frames with patches p50 ${fmt(100 * quantile(patchy, 0.5))} %; `
      + `the peak's section (its line ${SECTION_CHECK} s after it starts) p50 ${fmt(quantile(sections, 0.5))} m, ≥ 40 m (closing out at the peak) ${pct(sections.filter((v) => v >= 40).length, sections.length)}; `
      + `widest gap to a patch p50 ${fmt(quantile(list.map((w) => w.gap), 0.5))} m (90th ${fmt(quantile(list.map((w) => w.gap), 0.9))}), longest split p50 ${fmt(quantile(list.map((w) => w.split), 0.5), 2)} s `
      + `(90th ${fmt(quantile(list.map((w) => w.split), 0.9), 2)}); ${ends.join('; ')}`);
    json[key] = {
      waves: list.map((w) => ({ start: w.start, frames: w.frames.map((l) => [Number(l.from.toFixed(1)), Number(l.to.toFixed(1)), Number(l.z.toFixed(1)), l.patches]), reached: [...w.reached] })),
      crests: crestCount,
      // The numbers of the line above, for the pass-line table (`pass-table.mjs`).
      summary: {
        waves: list.length, startsNearTip: starts.filter((v) => Math.abs(v) <= START).length, starts,
        framesBreaking: lines.length, framesWithPatches: lines.filter((l) => l.patches > 0).length, patchyPerWave: patchy,
        sections, longest, typical,
        ends: region.ends.map((end) => {
          const fromTip = list.map((w) => Math.abs(w.reached.get(end.side)!.x - region.tip));
          const peel = list.map((w) => {
            const r = w.reached.get(end.side)!;
            const first = w.frames[0];
            if (!(r.t !== undefined && r.t - first.t! >= 2)) return null;
            const v = Math.abs(r.x - (end.side > 0 ? first.to : first.from)) / (r.t - first.t!);
            const last = w.frames.filter((l) => l.t! <= r.t!).at(-1)!;
            const crest = (last.z - first.z) / (r.t - first.t!);
            return crest > 0 && v > 0 ? (Math.atan(crest / v) * 180) / Math.PI : null;
          });
          return { side: end.side, x: end.x, fromTip, peel };
        }),
      },
    };
  }
}
// The take-off columns' start depths, and the onsets' shape along each peak's arms by distance from its tip.
const tips: Record<string, unknown> = {};
const binsOut: Record<string, unknown> = {};
for (const [k, bar] of bars.entries()) {
  const tip = tipOnsets[k];
  console.log(`${BAR_NAMES[k]} tip (x ${bar.x} ± ${TIP_HALF} m): ${tip.length} column onsets; start depth p10 ${fmt(quantile(tip.map((o) => o.depth), 0.1), 2)} m, p50 ${fmt(quantile(tip.map((o) => o.depth), 0.5), 2)} m, p90 ${fmt(quantile(tip.map((o) => o.depth), 0.9), 2)} m; `
    + `H p50 ${fmt(quantile(tip.map((o) => o.height), 0.5), 2)} m (p90 ${fmt(quantile(tip.map((o) => o.height), 0.9), 2)}); face p50 ${fmt(quantile(tip.map((o) => o.face), 0.5), 1)}°; ξb p50 ${fmt(quantile(tip.map((o) => o.xi), 0.5), 2)}`);
  // The take-off's start depth as the game fits it (`CANYON_TAKE_OFF_DEPTH`): each wave's most seaward break in the tip's
  // columns (a wave's first breaks there, less than 0.4 periods apart; its bore breaking again inshore left out), and the
  // depth nine in ten waves start no deeper than.
  const perWave: Onset[] = [];
  let lastT = -Infinity;
  for (const o of tip.filter((v) => v.first).sort((a, b) => a.t - b.t)) {
    if (o.t - lastT > 0.4 * config.peakPeriod) perWave.push(o);
    else if (o.depth > perWave[perWave.length - 1].depth) perWave[perWave.length - 1] = o;
    lastT = o.t;
  }
  console.log(`${BAR_NAMES[k]} take-off (each wave's most seaward break at the tip, ${perWave.length} waves): start depth p90 ${fmt(quantile(perWave.map((o) => o.depth), 0.9), 2)} m (nine in ten start no deeper), `
    + `p50 ${fmt(quantile(perWave.map((o) => o.depth), 0.5), 2)} m, p10 ${fmt(quantile(perWave.map((o) => o.depth), 0.1), 2)} m; H there p50 ${fmt(quantile(perWave.map((o) => o.height), 0.5), 2)} m; face p50 ${fmt(quantile(perWave.map((o) => o.face), 0.5), 1)}°`);
  tips[BAR_NAMES[k]] = {
    n: tip.length, depth: [0.1, 0.5, 0.9].map((q) => quantile(tip.map((o) => o.depth), q)), height: [0.5, 0.9].map((q) => quantile(tip.map((o) => o.height), q)),
    waves: perWave.map((o) => ({ t: Number(o.t.toFixed(2)), depth: Number(o.depth.toFixed(3)), height: Number(o.height.toFixed(3)), face: Number(o.face.toFixed(2)) })),
  };
  const plunging: number[] = [];
  const rows: unknown[] = [];
  for (const bin of [...onsetBins[k].keys()].sort((a, b) => a - b)) {
    const list = onsetBins[k].get(bin)!;
    const xi = quantile(list.map((o) => o.xi), 0.5);
    if (xi >= 0.5) plunging.push(bin);
    console.log(`${BAR_NAMES[k]} onsets u ${String(bin).padStart(4)}–${bin + BIN} m: ${String(list.length).padStart(3)}; depth p50 ${fmt(quantile(list.map((o) => o.depth), 0.5), 2)} m, H p50 ${fmt(quantile(list.map((o) => o.height), 0.5), 2)} m, `
      + `face p50 ${fmt(quantile(list.map((o) => o.face), 0.5))}° (p90 ${fmt(quantile(list.map((o) => o.face), 0.9))}), bed 1:${fmt(1 / quantile(list.map((o) => o.slope), 0.5))}, `
      + `ξb p50 ${fmt(xi, 2)} (p90 ${fmt(quantile(list.map((o) => o.xi), 0.9), 2)}), ξb ≥ 0.5 in ${fmt((100 * list.filter((o) => o.xi >= 0.5).length) / list.length)} %`
      + `${list.some((o) => o.rock) ? `, on rock ${fmt((100 * list.filter((o) => o.rock).length) / list.length)} %` : ''}`);
    rows.push({
      u: bin, n: list.length, depth: quantile(list.map((o) => o.depth), 0.5), height: quantile(list.map((o) => o.height), 0.5), face: quantile(list.map((o) => o.face), 0.5), xi,
      plunging: list.filter((o) => o.xi >= 0.5).length / list.length, rock: list.filter((o) => o.rock).length / list.length, slope: quantile(list.map((o) => o.slope), 0.5),
    });
  }
  console.log(`${BAR_NAMES[k]}: plunging (median ξb ≥ 0.5) over ${plunging.length * BIN} m (${plunging.map((b) => `${b}–${b + BIN}`).join(', ') || 'none'})`);
  binsOut[BAR_NAMES[k]] = rows;
}
console.log(`floor (no bar, ≥ 4 m deep, z < −60): breaking cell-frames ${floor.cellFrames} in ${floor.frames} frames, longest run ${floor.longestRun} m; `
  + `the channel beside the bowl (x ${CHANNEL.from} to ${CHANNEL.to}): ${floor.channelCellFrames} cell-frames in ${floor.channelFrames} frames, longest run ${floor.channelLongestRun} m`);
console.log(`health: fastest water ${fastest.toFixed(2)} m/s; Froude caps ${(solver.froudeCaps ?? 0) - caps0} (${(solver.froudeCapsInWater ?? 0) - capsInWater0} in water); `
  + `${doubled} of ${steps} steps took more than one solver substep; finite ${finite}`);
json.tips = tips;
json.bins = binsOut;
console.log(`floor by 5 m of x from ${FLOOR_X.from}: cell-frames ${floorByX.cellFrames.join(' ')}; frames ${floorByX.frames.join(' ')}; floor cells ${floorByX.cells.join(' ')}`);
json.floor = { ...floor, byX: { ...FLOOR_X, ...floorByX } };
json.health = { fastest, caps: (solver.froudeCaps ?? 0) - caps0, capsInWater: (solver.froudeCapsInWater ?? 0) - capsInWater0, doubled, steps, finite };
const out = option('json');
if (out) writeFileSync(out, JSON.stringify(json));
