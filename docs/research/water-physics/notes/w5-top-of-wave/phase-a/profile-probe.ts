/**
 * W5 phase A1 and A3 (read-only measurement; the builder's copy of the advisor's `probe/profile-probe.ts`, with its
 * imports pointed at this worktree and one addition, the column for A3). For one seed, steps the bench's sea (his
 * address, Big, Canyon, CPU, 1/60 s) and at each board sample time (`tracks_s<seed>.json`, built by `tracks.py` from
 * 3.9w's `on` rows) takes:
 *  - the wave frame's own crest/trough search (waveFrame.ts) through the board along its row's direction, on the felt
 *    surface, to check the reconstruction against the row's aoc/ff;
 *  - A1: the cross-section from 8 m behind the crest to 16 m ahead, every 0.25 m, at along-crest offsets 0, ±6, ±12 m:
 *    felt height and |grad| (PhysicalSurfWater), raw solver height (bilinear on cell centres), the nearest cell's still
 *    depth, mask, breaking strength, eddy viscosity, rise rate, plunge hold and the roller lens's rise;
 *  - A3: the board's column, along-crest offsets -4..+4 m every 1 m: at each, the crest found by the same search along
 *    the board's direction, and the felt height from the crest to 4 m ahead every 0.25 m (`col`).
 * Writes one JSON line per sample. No game file is written.
 */
import '../../../../../../scripts/stability-location';
import { readFileSync, writeFileSync, appendFileSync } from 'node:fs';
import { surfZoneConfigFor } from '../../../../../../src/game/PhysicalMode';
import { physicalSettingsFor } from '../../../../../../src/game/SurfConditions';
import { PhysicalSurfWater } from '../../../../../../src/physics/PhysicalSurfWater';
import { createWaterSample } from '../../../../../../src/physics/SurfWater';
import { SurfZoneSimulation, type SurfZoneConfig } from '../../../../../../src/wave/SurfZoneSimulation';

type Any = any;
const SEED = Number(process.env.SEED ?? 1);
const TRACKS = process.env.TRACKS!;
const OUT = process.env.OUT!;
const EVERY = Number(process.env.EVERY ?? 6); // steps between samples kept (6 = 0.1 s)
const SEARCH = process.env.SEARCH!;
(globalThis as { location?: { search: string } }).location = { search: SEARCH };
const settings = physicalSettingsFor('canyon', { swell: 'big', tide: 'mid', wind: 'calm', time: 'midday' } as Any, { stage: 2, compute: 'auto' } as Any);
const config = { ...surfZoneConfigFor(settings as Any, SEED, true), compute: 'cpu' } as SurfZoneConfig & Record<string, unknown>;
const STEP = 1 / 60;
const tracks = JSON.parse(readFileSync(TRACKS, 'utf8'));
// Sample index by step number.
const want = new Map<number, Any[]>();
for (const ride of tracks.rides) {
  ride.samples.forEach((s: Any, k: number) => {
    if (k % EVERY !== 0) return;
    const n = Math.round(s.sea / STEP);
    (want.get(n) ?? want.set(n, []).get(n)!).push({ ride: `${ride.script}|${ride.wave}`, ...s });
  });
}
const lastStep = Math.max(...want.keys());
writeFileSync(OUT, `${JSON.stringify({ kind: 'config', seed: SEED, config: Object.fromEntries(Object.entries(config).filter(([, v]) => typeof v !== 'object' && typeof v !== 'function')), samples: [...want.values()].reduce((a, b) => a + b.length, 0) })}\n`);
const sim = new SurfZoneSimulation(config);
const physical = PhysicalSurfWater.forSimulation(sim, undefined, 1);
const solver = sim.solver as Any;
const roller = (sim as Any).roller;
const sample = createWaterSample();
const r = (v: number, n = 3) => (Number.isFinite(v) ? Math.round(v * 10 ** n) / 10 ** n : null);
const felt = (x: number, z: number) => physical.surfaceAt(x, z);
const raw = (x: number, z: number) => solver.sampleCentered(solver.h, x, z) + solver.sampleCentered(solver.bed, x, z);

function frameAt(x: number, z: number, dx: number, dz: number) {
  // waveFrame.ts: 0.5 m spacing, 40 m back, crest within 12 m ahead, trough within 40 m ahead of the crest.
  const SP = 0.5, BACK = 40, AHEAD = 12, TR = 40;
  const count = Math.round((BACK + AHEAD + TR) / SP) + 1;
  const last = Math.round((BACK + AHEAD) / SP);
  const hs: number[] = [];
  for (let i = 0; i < count; i += 1) { const s = i * SP - BACK; hs.push(felt(x + dx * s, z + dz * s)); }
  let crest = 0;
  for (let i = 1; i <= last; i += 1) if (hs[i] > hs[crest]) crest = i;
  let trough = crest;
  for (let i = crest + 1; i <= Math.min(count - 1, crest + Math.round(TR / SP)); i += 1) if (hs[i] < hs[trough]) trough = i;
  let off = 0; let ch = hs[crest];
  if (crest > 0 && crest < last) {
    const b = hs[crest - 1], a = hs[crest + 1], c = b - 2 * ch + a;
    if (c < 0) { off = Math.max(-0.5, Math.min(0.5, (0.5 * (b - a)) / c)); ch -= 0.25 * (b - a) * off; }
  }
  const along = (crest + off) * SP - BACK;
  const fh = ch - hs[trough];
  const ff = Math.min(1, Math.max(0, (hs[Math.round(BACK / SP)] - hs[trough]) / fh));
  return { aoc: -along, fh, ff, crestX: x + dx * along, crestZ: z + dz * along, crestY: ch, troughS: (trough * SP - BACK) - along };
}

function section(cx: number, cz: number, dx: number, dz: number) {
  const out: Record<string, (number | null)[]> = { s: [], f: [], g: [], raw: [], d: [], m: [], b: [], nu: [], rise: [], ph: [], rl: [], hc: [] };
  for (let s = -8; s <= 16 + 1e-9; s += 0.25) {
    const x = cx + dx * s, z = cz + dz * s;
    physical.sampleAt(x, felt(x, z), z, sample);
    const i = solver.cellIndex(x, z);
    out.s.push(r(s, 2));
    out.f.push(r(felt(x, z), 4));
    out.g.push(r(Math.hypot(sample.slopeX, sample.slopeZ), 4));
    out.raw.push(r(raw(x, z), 4));
    out.d.push(r(solver.still[i], 3));
    out.m.push(solver.mask[i]);
    out.b.push(r(solver.breakingStrength[i], 3));
    out.nu.push(r(solver.viscosity[i], 3));
    out.rise.push(r(solver.riseRate[i], 3));
    out.ph.push(r(solver.plungeHold[i], 2));
    out.rl.push(roller ? r(roller.riseAt(x, z), 4) : 0);
    out.hc.push(r(solver.h[i] + solver.bed[i], 4)); // the nearest cell's own surface (no interpolation)
  }
  return out;
}

const wall = Date.now();
let n = 0;
while (n < lastStep) {
  sim.step(STEP);
  n = Math.round(sim.solver.time / STEP);
  const list = want.get(n);
  if (!list) continue;
  for (const s of list) {
    if (!(s.dX !== null && s.dZ !== null)) continue;
    const fr = frameAt(s.x, s.z, s.dX, s.dZ);
    // Along-crest unit (dz, -dx), as waveFrame.ts.
    const tx = s.dZ, tz = -s.dX;
    const secs: Record<string, unknown> = {};
    for (const off of [0, -6, 6, -12, 12]) {
      // The crest at this offset: search along the direction through the offset point near the board's crest.
      const ox = fr.crestX + tx * off, oz = fr.crestZ + tz * off;
      const f2 = frameAt(ox, oz, s.dX, s.dZ);
      secs[String(off)] = { crest: [r(f2.crestX), r(f2.crestZ), r(f2.crestY, 4)], fh: r(f2.fh), sec: section(f2.crestX, f2.crestZ, s.dX, s.dZ) };
    }
    // A3: the board's column, -4..+4 m along the crest; the felt surface from each offset's crest to 4 m ahead.
    const col: Record<string, unknown> = {};
    for (let off = -4; off <= 4; off += 1) {
      const ox = fr.crestX + tx * off, oz = fr.crestZ + tz * off;
      const f3 = frameAt(ox, oz, s.dX, s.dZ);
      const h: (number | null)[] = [];
      for (let k = 0; k <= 16; k += 1) h.push(r(felt(f3.crestX + s.dX * k * 0.25, f3.crestZ + s.dZ * k * 0.25), 4));
      col[String(off)] = { fh: r(f3.fh), d: r(solver.still[solver.cellIndex(f3.crestX, f3.crestZ)], 3), h };
    }
    appendFileSync(OUT, `${JSON.stringify({ kind: 's', ride: s.ride, tS: s.tS, sea: s.sea, n, row: { aoc: s.aoc, ff: s.ff, fh: s.fh, sl: s.sl, cb: s.cb, cd: s.cd, vG: s.vG, vW: s.vW, ang: s.ang, ph: s.ph, at: s.at, brk: s.brk }, me: { aoc: r(fr.aoc), ff: r(fr.ff, 4), fh: r(fr.fh), troughS: r(fr.troughS, 2) }, secs, col })}\n`);
  }
}
appendFileSync(OUT, `${JSON.stringify({ kind: 'done', seconds: (Date.now() - wall) / 1000, time: sim.solver.time })}\n`);
