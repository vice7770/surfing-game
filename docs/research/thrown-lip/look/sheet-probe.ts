// The water-physics advisor's read-only probe (2026-12-02; imports made relative by the coordinator; bundle it with
// `npx rolldown <this file> -o <out>.mjs --format esm --platform node`, run `node <out>.mjs 50` from the repo root): the Thrown lip sheet's geometry as the page draws it (writeSheet), at the choice's own config.
(globalThis as any).location = { search: '' };
import { surfZoneConfigFor } from '../../../../src/game/PhysicalMode';
import { physicalSettingsFor } from '../../../../src/game/SurfConditions';
import { libraryFromBytes } from '../../../../src/wave/barrel/barrelLibrary';
import { readBarrelCases } from '../../../../src/wave/barrel/nodeBarrelCases';
import { SurfZoneSimulation } from '../../../../src/wave/SurfZoneSimulation';
import { THROWN_SHEET_STRIDE } from '../../../../src/wave/thrownLip/ThrownLip';
const UNTIL = Number(process.argv[2] ?? '40');
const settings = physicalSettingsFor('pool', { swell: 'big', tide: 'mid', wind: 'calm', time: 'midday', waves: 'thrown' } as never, { stage: 2, compute: 'cpu' } as never);
const config = surfZoneConfigFor(settings as never, 1, false, { stage: 2, compute: 'cpu' }) as any;
const barrel = libraryFromBytes(readBarrelCases(config.spot, undefined, config.poolTubeCase), config.tubeShape, config.spot, config.heldRule);
const sim = new SurfZoneSimulation(config, 'spun-up', barrel);
const solver = sim.solver;
const thrown: any = (sim.crash as any)?.thrown;
if (!thrown) { console.log('no thrown'); process.exit(0); }
console.log(`spun up ${solver.time.toFixed(1)} s; thrownLip ${config.thrownLip}`);
const P = new Float32Array(4096 * THROWN_SHEET_STRIDE);
const T = new Uint32Array(8192 * 3);
const S = { frames: 0, tris: 0, pts: 0, edges: 0, folds: 0, creases45: 0, vnWeak: 0, vnZero: 0, verts: 0, slivers: 0, steepTall: 0, longJoin: 0, joins: 0,
  rowInv: 0, rowPairs: 0, row0Twist: 0, row0Quads: 0, rowSpacing: [] as number[], stationSpacing: [] as number[], downFacing: 0, minAngleLt5: 0, ptsUsed: 0, isolated: 0, drop: [] as number[] };
let step = 0;
while (solver.time < UNTIL) {
  sim.step(1 / 60);
  step += 1;
  if (step % 6 !== 0) continue;
  const w = thrown.writeSheet(P, T);
  if (w.triangles === 0) continue;
  S.frames += 1; S.tris += w.triangles; S.pts += w.points;
  const n = w.points;
  const vx = (i: number) => [P[i * 4], P[i * 4 + 1], P[i * 4 + 2]];
  const fn: number[][] = [];
  const vn = new Float64Array(n * 3);
  const vsum = new Float64Array(n);
  const used = new Uint8Array(n);
  const edgeMap = new Map<string, number[]>();
  for (let t = 0; t < w.triangles; t += 1) {
    const ia = T[3 * t], ib = T[3 * t + 1], ic = T[3 * t + 2];
    const a = vx(ia), b = vx(ib), c = vx(ic);
    const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
    const cr = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    const L = Math.hypot(cr[0], cr[1], cr[2]);
    fn.push(L > 0 ? cr.map((q) => q / L) : [0, 0, 0]);
    for (const i of [ia, ib, ic]) { vn[3 * i] += cr[0]; vn[3 * i + 1] += cr[1]; vn[3 * i + 2] += cr[2]; vsum[i] += L; used[i] = 1; }
    const e = [Math.hypot(...u), Math.hypot(...v), Math.hypot(c[0] - b[0], c[1] - b[1], c[2] - b[2])];
    const emax = Math.max(...e);
    // min altitude / max edge: a sliver measure
    if (L / emax / emax < 0.05) S.slivers += 1;
    const ys = [a[1], b[1], c[1]];
    if (Math.max(...ys) - Math.min(...ys) > 0.8 && L > 0 && Math.abs(fn[t][1]) < 0.3) S.steepTall += 1;
    for (const [p, q] of [[ia, ib], [ib, ic], [ic, ia]]) {
      const k = p < q ? `${p},${q}` : `${q},${p}`;
      const l = edgeMap.get(k); if (l) l.push(t); else edgeMap.set(k, [t]);
    }
  }
  for (const l of edgeMap.values()) {
    if (l.length < 2) continue;
    S.edges += 1;
    const d = fn[l[0]][0] * fn[l[1]][0] + fn[l[0]][1] * fn[l[1]][1] + fn[l[0]][2] * fn[l[1]][2];
    if (d < 0) S.folds += 1;
    if (d < Math.SQRT1_2) S.creases45 += 1;
  }
  for (let i = 0; i < n; i += 1) {
    if (!used[i]) { S.isolated += 1; continue; }
    S.verts += 1;
    const m = Math.hypot(vn[3 * i], vn[3 * i + 1], vn[3 * i + 2]);
    if (m < 0.3 * vsum[i]) S.vnWeak += 1;
    if (m < 0.05 * vsum[i]) S.vnZero += 1;
  }
  // rows per station: ordering along the flight (distance from the station's first row's launch)
  const by = new Map<number, number[]>();
  for (let i = 0; i < thrown.count; i += 1) { const s = thrown.stationNum[i]; let r = by.get(s); if (!r) { r = []; by.set(s, r); } r[thrown.rowOf[i]] = i; }
  for (const rows of by.values()) {
    const list = rows.map((i, r) => [r, i]).filter((q) => q[1] !== undefined);
    for (let k = 0; k + 2 < list.length; k += 1) {
      const [, i0] = list[k], [, i1] = list[k + 1], [, i2] = list[k + 2];
      const d1 = [thrown.x[i1] - thrown.x[i0], thrown.y[i1] - thrown.y[i0], thrown.z[i1] - thrown.z[i0]];
      const d2 = [thrown.x[i2] - thrown.x[i1], thrown.y[i2] - thrown.y[i1], thrown.z[i2] - thrown.z[i1]];
      S.rowPairs += 1;
      if (d1[0] * d2[0] + d1[1] * d2[1] + d1[2] * d2[2] < 0) S.rowInv += 1;
      if (k > 0) S.rowSpacing.push(Math.hypot(...d1));
    }
    if (rows[0] !== undefined && rows[1] !== undefined) {
      S.row0Quads += 1;
      S.drop.push(Math.hypot(thrown.x[rows[1]] - thrown.x[rows[0]], thrown.y[rows[1]] - thrown.y[rows[0]], thrown.z[rows[1]] - thrown.z[rows[0]]));
    }
  }
  const nextOf: Map<number, number> = thrown.nextOf;
  for (const [from, to] of nextOf) {
    const a = by.get(from), b = by.get(to);
    if (!a || !b) continue;
    const ra = a.findIndex((q) => q !== undefined), rb = b.findIndex((q) => q !== undefined);
    if (ra < 0 || rb < 0) continue;
    S.joins += 1;
    const ia = a[ra], ib = b[ra] ?? b[rb];
    const d = Math.hypot(thrown.x[ia] - thrown.x[ib], thrown.z[ia] - thrown.z[ib]);
    S.stationSpacing.push(d);
    if (d > 1.0) S.longJoin += 1;
  }
}
const q = (a: number[], p: number) => { const s = [...a].sort((x, y) => x - y); return s.length ? s[Math.floor(p * (s.length - 1))].toFixed(3) : '-'; };
console.log(JSON.stringify({ until: UNTIL, frames: S.frames, meanTris: (S.tris / S.frames).toFixed(0), meanPts: (S.pts / S.frames).toFixed(0),
  interiorEdges: S.edges, foldsPct: (100 * S.folds / S.edges).toFixed(1), creases45Pct: (100 * S.creases45 / S.edges).toFixed(1),
  vertsWeakNormalPct: (100 * S.vnWeak / S.verts).toFixed(1), vertsNearZeroNormalPct: (100 * S.vnZero / S.verts).toFixed(1), isolatedPts: S.isolated,
  sliverPct: (100 * S.slivers / S.tris).toFixed(1), steepTallTris: S.steepTall, rowDirReversalPct: (100 * S.rowInv / S.rowPairs).toFixed(1),
  rowSpacing_m: [q(S.rowSpacing, 0.1), q(S.rowSpacing, 0.5), q(S.rowSpacing, 0.9)], row0to1_m: [q(S.drop, 0.1), q(S.drop, 0.5), q(S.drop, 0.9)],
  joinSpacing_m: [q(S.stationSpacing, 0.1), q(S.stationSpacing, 0.5), q(S.stationSpacing, 0.9), q(S.stationSpacing, 0.99)], longJoinsPct: (100 * S.longJoin / Math.max(1, S.joins)).toFixed(1) }, null, 1));
