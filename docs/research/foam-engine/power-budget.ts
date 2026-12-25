/**
 * Where a Canyon sea loses its energy, and what the foam's reading (`BreakingPower`) sees of it. Steps a sea on the processor and
 * changes nothing in it. Per row across shore and per chunk of one wave period, over |x| <= HALF: the energy flux, the work of the
 * breaking eddies, friction, the speed cap, the relaxation zones, the local loss (what the energy equation leaves over in each cell)
 * by class of cell, and the foam's reading by where its jump lies.
 *
 * `SEARCH` the page's address, `SEED`, `SWELL`, `FROM`, `CHUNKS`, `CHUNK` (s), `HALF` (150, m), `OUT` the .json.
 */
import '../../../scripts/stability-location';
import { writeFileSync } from 'node:fs';
import { surfZoneConfigFor } from '../../../src/game/PhysicalMode';
import { physicalSettingsFor } from '../../../src/game/SurfConditions';
import { SurfZoneSimulation } from '../../../src/wave/SurfZoneSimulation';
import { MADSEN_SORENSEN_B } from '../../../src/wave/BoussinesqSolver';
import { FOAM_SECTION_STRIDE } from '../../../src/wave/foamEngine/foamSections';
import { BreakLine, BREAK_LINE_STRIDE as LS, BREAK_LINE_FIELD as L } from '../../../src/wave/foamEngine/breakLine';
type Any = any; const E = process.env, RHO = 1025, G = 9.81;
(globalThis as Any).location = { search: E.SEARCH! };
const settings = physicalSettingsFor('canyon', { swell: E.SWELL ?? 'big', tide: 'mid', wind: 'calm', time: 'midday' } as Any, { stage: 2, compute: 'auto' } as Any);
const config = { ...surfZoneConfigFor(settings as Any, Number(E.SEED ?? 4), true), compute: 'cpu' } as Any;
const sim = new SurfZoneSimulation(config) as Any, s = sim.solver as Any;
const { nx, nz, dx, dz, h, qx, qz, bed, still, mask, zCenters, xCenters } = s;
const half = Number(E.HALF ?? 150), from = Number(E.FROM ?? 75), chunk = Number(E.CHUNK ?? 14), chunks = Number(E.CHUNKS ?? 12), dt = 1 / 60;
let c0 = 0; while (xCenters[c0] < -half) c0++; let c1 = nx - 1; while (xCenters[c1] > half) c1--;
const width = (c1 - c0 + 1) * dx;
const names = ['F', 'Fdisp', 'side', 'eddy', 'friction', 'cap', 'relax', 'rolling', 'landing', 'readAll', 'jumpNear', 'heldSteep', 'steep', 'rest', 'E0', 'E1', 'eta2'] as const;
type Acc = Record<(typeof names)[number], Float64Array>;
const fresh = (): Acc => Object.fromEntries(names.map((n) => [n, new Float64Array(nz)])) as Acc;
let acc: Acc | undefined; const out: Acc[] = [];
const ke = (i: number) => (h[i] > s.dryDepth ? 0.5 * (qx[i] ** 2 + qz[i] ** 2) / h[i] : 0);
// The solver's own steps, watched: work of the eddies, friction, cap and zones, W a metre of beach times seconds, by row.
const watch = (name: string, into: 'friction' | 'cap' | 'relax') => { const was = s[name].bind(s); s[name] = (...a: Any[]) => { if (!acc) return was(...a);
  const before = new Float64Array(nz); for (let j = 0; j < nz; j++) { let e = 0; for (let c = c0; c <= c1; c++) { const i = j * nx + c; e += ke(i) + (into === 'relax' ? 0.5 * G * (h[i] + bed[i]) ** 2 : 0); } before[j] = e; }
  was(...a); for (let j = 0; j < nz; j++) { let e = 0; for (let c = c0; c <= c1; c++) { const i = j * nx + c; e += ke(i) + (into === 'relax' ? 0.5 * G * (h[i] + bed[i]) ** 2 : 0); } acc[into][j] += (RHO * (before[j] - e) * dx * dz[j]) / width; } }; };
watch('applyFriction', 'friction'); watch('capFroude', 'cap'); watch('relax', 'relax');
const terms = s.breakingTerms.bind(s);
s.breakingTerms = (sub: number) => { terms(sub); if (!acc) return; for (let j = 0; j < nz; j++) { let e = 0; for (let c = c0; c <= c1; c++) { const i = j * nx + c; if (h[i] > s.dryDepth) e -= (qx[i] * s.viscousX[i] + qz[i] * s.viscousZ[i]) / h[i]; } acc.eddy[j] += (RHO * e * sub * dx * dz[j]) / width; } };
const size = nx * nz, B = MADSEN_SORENSEN_B, AL = B + 1 / 3;
const en = new Float64Array(size), old = new Float64Array(size), fz = new Float64Array(size), fx = new Float64Array(size), fd = new Float64Array(size), pz = new Float64Array(size), eta = new Float64Array(size), etaOld = new Float64Array(size), local = new Float64Array(size);
const ofz = new Float64Array(size), ofx = new Float64Array(size), ofd = new Float64Array(size);
function state(): void { // energy and flux of each cell as the step left it, over rho
  for (let i = 0; i < size; i++) { const wet = h[i] > s.dryDepth; eta[i] = wet ? h[i] + bed[i] : Math.max(0, bed[i]); }
  for (let j = 1; j < nz - 1; j++) for (let c = 1; c < nx - 1; c++) { const i = j * nx + c, d = h[i], wet = d > s.dryDepth;
    const u = wet ? qx[i] / d : 0, w = wet ? qz[i] / d : 0, head = 0.5 * (u * u + w * w) + G * eta[i];
    en[i] = 0.5 * d * (u * u + w * w) + 0.5 * G * (bed[i] < 0 ? eta[i] ** 2 : eta[i] ** 2 - bed[i] ** 2); fz[i] = head * qz[i]; fx[i] = head * qx[i]; fd[i] = 0;
    if (mask[i] > 0) { const D = still[i], span = zCenters[j + 1] - zCenters[j - 1], up = zCenters[j + 1] - zCenters[j], dn = zCenters[j] - zCenters[j - 1];
      const qzz = (qz[i + nx] - qz[i - nx]) / span, ez = (eta[i + nx] - eta[i - nx]) / span, ezz = (2 * ((eta[i + nx] - eta[i]) / up - (eta[i] - eta[i - nx]) / dn)) / (up + dn);
      const et = (eta[i] - etaOld[i]) / dt, qt = (qz[i] - pz[i]) / dt, qzt = ((qz[i + nx] - pz[i + nx]) - (qz[i - nx] - pz[i - nx])) / span / dt;
      const uD = qz[i] / D;
      en[i] += 0.5 * AL * D * qzz ** 2 + 0.5 * B * G * D * D * ez ** 2;
      fd[i] = -AL * D * D * uD * qzt - B * G * D ** 3 * uD * ezz - B * G * D * D * et * ez; void qt; } }
  pz.set(qz); etaOld.set(eta);
}
const line = new BreakLine(sim.foamSectionCapacity, dx), table = new Float32Array(sim.foamSectionCapacity * FOAM_SECTION_STRIDE);
const rowOf = (z: number) => { let a = 0, b = nz - 1; while (a < b) { const m = (a + b) >> 1; if (zCenters[m] < z) a = m + 1; else b = m; } return a; };
const near = new Uint8Array(size);
const began = Date.now();
while (s.time < from - 0.1) sim.step(dt);
state(); sim.step(dt); state(); line.read(table, sim.writeFoamSections(table), s.time);
const steps = Math.round(chunk / dt);
for (let n = 0; n < chunks; n++) {
  acc = fresh();
  const total = (k: 'E0' | 'E1') => { for (let j = 0; j < nz; j++) for (let c = c0; c <= c1; c++) acc![k][j] += (RHO * en[j * nx + c] * dx * dz[j]) / width; };
  total('E0');
  for (let q = 0; q < steps; q++) {
    old.set(en); ofz.set(fz); ofx.set(fx); ofd.set(fd);
    sim.step(dt); state();
    for (let j = 0; j < nz; j++) { let f = 0, d = 0, e2 = 0; const r = j * nx; for (let c = c0; c <= c1; c++) { f += 0.5 * (fz[r + c] + ofz[r + c]); d += 0.5 * (fd[r + c] + ofd[r + c]); e2 += eta[r + c] ** 2; } acc.F[j] += (RHO * f * dt * dx) / width; acc.Fdisp[j] += (RHO * d * dt * dx) / width; acc.eta2[j] += e2 / (c1 - c0 + 1) / steps;
      acc.side[j] += (RHO * dt * dz[j] * 0.25 * (fx[r + c1] + fx[r + c1 + 1] + ofx[r + c1] + ofx[r + c1 + 1] - fx[r + c0] - fx[r + c0 - 1] - ofx[r + c0] - ofx[r + c0 - 1])) / width; }
    // The local loss: what the energy equation leaves over in each cell, central in space, halfway in time.
    near.fill(0); const strength = s.breakingStrength;
    for (let n2 = 0; n2 < sim.foam.breakingCount; n2++) { const i = sim.foam.breakingCells[n2]; const j = (i - (i % nx)) / nx; for (let k = Math.max(0, j - 5); k <= Math.min(nz - 1, j + 3); k++) near[k * nx + (i % nx)] = 1; } void strength;
    for (let j = 2; j < nz - 2; j++) for (let c = c0; c <= c1; c++) { const i = j * nx + c; const span = zCenters[j + 1] - zCenters[j - 1];
      const div = (0.5 * (fz[i + nx] + fd[i + nx] + ofz[i + nx] + ofd[i + nx] - fz[i - nx] - fd[i - nx] - ofz[i - nx] - ofd[i - nx])) / span + (0.25 * (fx[i + 1] - fx[i - 1] + ofx[i + 1] - ofx[i - 1])) / dx;
      local[i] = (old[i] - en[i]) / dt - div;
      const slope = Math.abs(eta[i + nx] - eta[i - nx]) / span; const v = (RHO * local[i] * dt * dx * dz[j]) / width;
      const k = near[i] ? 'jumpNear' : slope > 0.12 ? (s.breakHeld?.[i] ? 'heldSteep' : 'steep') : 'rest'; acc[k][j] += v; }
    line.read(table, sim.writeFoamSections(table), s.time); const w = line.rows;
    for (let k = 0; k < line.count; k++) { const o = k * LS; if (Math.abs(w[o + L.x]) > half) continue; const j = Math.min(nz - 1, rowOf(w[o + L.z] + 0.5)); acc.rolling[j] += (w[o + L.rolling] * dt * dx) / width; acc.landing[j] += (w[o + L.landing] * dt * dx) / width; }
    const p = sim.foamEngine.power; for (let k = 0; k < p.count; k++) if (p.column[k] >= c0 && p.column[k] <= c1) acc.readAll[Math.min(nz - 1, rowOf(p.z[k] + 0.5))] += (p.power[k] * dt * dx) / width;
  }
  total('E1'); out.push(acc);
  writeFileSync(E.OUT!, JSON.stringify({ seed: config.seed, swell: E.SWELL ?? 'big', config: { Hs: config.significantHeight, T: config.peakPeriod, n: config.componentCount }, from, chunk, half, z: [...zCenters], dz: [...dz], depth: Array.from({ length: nz }, (_, j) => { let d = 0; for (let c = c0; c <= c1; c++) d -= bed[j * nx + c]; return d / (c1 - c0 + 1); }), chunks: out.map((a) => Object.fromEntries(names.map((k) => [k, [...a[k]].map((v) => +v.toPrecision(7))]))) }));
  console.log(n + 1, s.time.toFixed(1), ((Date.now() - began) / 1000).toFixed(0) + ' s');
}
