/**
 * Beside each jump `BreakingPower` reads, each step: what the wave loses around it, and other ways to read it (POWER.md). It changes nothing
 * in the sea. The solver's own steps are watched as in power-budget.ts. `OUT` gets rows of 19 floats: number, time, x, z, stage, pace, power,
 * strength, rise, ahead, tall, depth and height over the lowest water found ahead, still depth, steepest slope, a full bore over that
 * lowest water, the loss from 5 m behind the crest to 3 m past the foot, the same from 10 to 5 m, the jump's length across shore.
 *
 * `SEARCH` the page's address, `SEED`, `SWELL`, `FROM`, `CHUNKS` x `CHUNK` (s), `HALF` (150, m), `OUT` the .bin.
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

const table = new Float32Array(sim.foamSectionCapacity * FOAM_SECTION_STRIDE); void LS; void L; void half; void width;
const p = sim.foamEngine.power; const began = Date.now();
while (s.time < from - 0.1) sim.step(dt);
state(); sim.step(dt); state();
const steps = Math.round((chunk * chunks) / dt); const rec: number[] = [];
const bore = (a: number, b: number) => (a > 0 && b > a ? G * Math.sqrt((G * b * (a + b)) / (2 * a)) * a * ((b - a) ** 3 / (4 * a * b)) : 0);
for (let q = 0; q < steps; q++) {
  old.set(en); ofz.set(fz); ofx.set(fx); ofd.set(fd); sim.step(dt); state();
  for (let j = 2; j < nz - 2; j++) for (let c = c0; c <= c1; c++) { const i = j * nx + c; const span = zCenters[j + 1] - zCenters[j - 1];
    local[i] = (old[i] - en[i]) / dt - (0.5 * (fz[i + nx] + fd[i + nx] + ofz[i + nx] + ofd[i + nx] - fz[i - nx] - fd[i - nx] - ofz[i - nx] - ofd[i - nx])) / span - (0.25 * (fx[i + 1] - fx[i - 1] + ofx[i + 1] - ofx[i - 1])) / dx; }
  const n = sim.writeFoamSections(table);
  const first = new Map<number, number[]>(); for (let k = 0; k < n; k++) { const c = Math.round((table[k * FOAM_SECTION_STRIDE] - xCenters[0]) / dx); if (!first.has(c)) first.set(c, []); first.get(c)!.push(k * FOAM_SECTION_STRIDE); }
  for (let k = 0; k < p.count; k++) { const c = p.column[k]; if (c < c0 || c > c1) continue;
    let id = -1, best = 3, stage = 0, pace = 0; for (const o of first.get(c) ?? []) { const off = Math.abs(table[o + 1] - p.z[k]); if (off < best && table[o + 2] < 5) { best = off; id = table[o + 13]; stage = table[o + 2]; pace = table[o + 15]; } } if (id < 0) continue;
    const sum = (a: number, b: number) => { let e = 0; const from = Math.max(2, Math.ceil((a - zCenters[nz - 1]) + nz - 1)), to = Math.min(nz - 3, Math.floor((b - zCenters[nz - 1]) + nz - 1)); for (let j = from; j <= to; j++) e += RHO * local[j * nx + c] * dz[j]; return e; };
    const row = Math.round(p.z[k] - zCenters[nz - 1]) + nz - 1; let hi = row; for (let j = Math.max(1, row - 3); j <= Math.min(nz - 2, row + 3); j++) if (eta[j * nx + c] > eta[hi * nx + c]) hi = j; let lo = hi; for (let j = hi; j <= Math.min(nz - 2, hi + 12); j++) if (eta[j * nx + c] < eta[lo * nx + c]) lo = j;
    let slope = 0; for (let j = Math.max(1, row - 1); j <= Math.min(nz - 2, row + 6); j++) slope = Math.max(slope, (eta[(j - 1) * nx + c] - eta[(j + 1) * nx + c]) / 2);
    const h1 = h[lo * nx + c], top = eta[hi * nx + c] - eta[lo * nx + c]; const still0 = Math.max(0.05, -bed[row * nx + c]);
    rec.push(id, s.time, xCenters[c], p.z[k], stage, pace, p.power[k], p.strength[k], p.rise[k], p.ahead[k], p.tall[k], h1, top, still0, slope, RHO * bore(h1, h1 + top), sum(p.z[k] - 5, p.to[k] + 3), sum(p.z[k] - 10, p.to[k] + 5), p.to[k] - p.z[k]);
  }
  if (q % 300 === 299) console.log(q + 1, s.time.toFixed(1), ((Date.now() - began) / 1000).toFixed(0) + ' s');
}
writeFileSync(E.OUT!, new Uint8Array(Float32Array.from(rec).buffer));
