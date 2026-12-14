/**
 * W5 attribution (read-only measurement on the game's own solver class, nothing in the repo changed): one cross-shore
 * transect of Canyon B (shifted middle) at the riding place's x, as a 3-column periodic strip, run with the game's
 * BoussinesqSolver and its bars' Vincent & Briggs breaking (canyonOnset / canyonEnd), forced by a regular 14 s wave
 * through the game's own relaxation ramp. Variants by env: DX (cell, m), BREAK (vb | off | kennedy), AMP (edge amplitude),
 * DISP (on | off). Reports, for crests whose still depth is 2.9-3.4 m, the slope by metres ahead of the crest, the crest
 * radius, H/d, crest/H and where the face breaks.
 */
import '../../wt/w5/scripts/stability-location';
import { BoussinesqSolver, KENNEDY_END } from '../../wt/w5/src/wave/BoussinesqSolver';
import { BAR_BREAK, canyonEnd, canyonOnset, canyonShape, createSpot } from '../../wt/w5/src/wave/Bathymetry';
import { madsenSorensenWaveNumber } from '../../wt/w5/src/wave/BoussinesqSolver';
import { tankDepth } from '../../wt/w5/src/wave/SurfZoneSimulation';

type Any = any;
const DX = Number(process.env.DX ?? 1);
const BREAK = process.env.BREAK ?? 'vb';
const AMP = Number(process.env.AMP ?? 0.8);
const T = Number(process.env.T ?? 14);
const X = Number(process.env.X ?? -122);
const DISP = process.env.DISP ?? 'on';
const SECONDS = Number(process.env.SECONDS ?? 200);
const shape0 = canyonShape('b', 'shifted');
const shape = BREAK === 'vb' ? { ...shape0, barOnset: BAR_BREAK.vb.onset } : BREAK === 'kennedy' ? { ...shape0, barOnset: 0.65 } : shape0;
const spot = createSpot('canyon', 1, { canyonBed: 'b', canyonMiddle: 'shifted' });
const layout = { offshore: shape0.zoneInner - shape0.zoneLength, zoneInner: shape0.zoneInner, blendEnd: shape0.zoneInner + shape0.blendLength };
const edgeDepth = shape0.edgeDepth;
const depthAt = (_x: number, z: number) => tankDepth(spot, edgeDepth, X, z, layout);
// Shore end: where the bed reaches 0.4 m (a dry beach is not needed for the profile; an absorbing end is not available,
// so the strip ends in shallow water where the bores have died).
let shore = 0; for (let z = layout.offshore; z < 30; z += 0.5) { if (depthAt(X, z) < 0.4) { shore = z; break; } }
const nz = Math.round((shore - layout.offshore) / DX);
const zEdges = Float64Array.from({ length: nz + 1 }, (_, i) => layout.offshore + i * DX);
const onset = 0.65;
const kennedy = BREAK === 'off' ? false : {
  onset,
  onsetAt: (_x: number, z: number) => canyonOnset(X, z, onset, shape as Any),
  ...(BREAK === 'vb' ? { endAt: (_x: number, z: number) => canyonEnd(X, z, KENNEDY_END, BAR_BREAK.vb.end!, shape as Any) } : {}),
};
const solver = new BoussinesqSolver({ nx: 3, xMin: X - 1.5 * DX, dx: DX, xBoundary: 'periodic', zEdges }, depthAt, { waterLevel: 0, breaking: kennedy as Any, dispersion: DISP !== 'off' } as Any) as Any;
const omega = (2 * Math.PI) / T;
const k = madsenSorensenWaveNumber(omega, edgeDepth);
const weights = solver.zoneWeightsAlongZ(layout.zoneInner, layout.offshore);
solver.addRelaxationZone({
  weights,
  target(_x: number, z: number, t: number, out: Any) {
    const ramp = Math.min(1, t / (2 * T));
    const eta = ramp * AMP * Math.cos(k * (z - layout.zoneInner) - omega * t);
    out.eta = eta; out.qx = 0; out.qz = (eta * omega) / k;
  },
});
const zc: Float64Array = solver.zCenters;
const nx = 3, mid = 1;
const etaAt = (iz: number) => solver.h[iz * nx + mid] + solver.bed[iz * nx + mid];
const still = (iz: number) => solver.still[iz * nx + mid];
const deg = (v: number) => (Math.atan(Math.abs(v)) * 180) / Math.PI;
const BINS: [number, number][] = [[0, 1], [1, 2], [2, 4], [4, 6], [6, 9], [9, 14]];
const acc: Record<string, number[]> = {}; BINS.forEach(([lo, hi]) => { acc[`${lo}-${hi}`] = []; });
const R: number[] = [], Hd: number[] = [], cH: number[] = [], smax: number[] = [], gmax: number[] = [], bface: number[] = [], bcrest: number[] = [], mask0: number[] = [];
let t = 0, next = 120;
const dtTarget = 1 / 60;
while (t < SECONDS) {
  const dt = Math.min(dtTarget, 0.9 * solver.maxStableStep());
  solver.step(dt); t += dt;
  if (t < next) continue;
  next += 0.1;
  // Crests: local maxima of eta whose still depth is 2.9-3.4 m and whose rise over the trough ahead is > 1 m.
  for (let iz = 2; iz < nz - 2; iz += 1) {
    const d = still(iz);
    if (!(d >= 2.9 && d <= 3.4)) continue;
    const e = etaAt(iz);
    if (!(e > etaAt(iz - 1) && e >= etaAt(iz + 1))) continue;
    let trough = e; for (let j = iz + 1; j < nz && zc[j] - zc[iz] <= 40; j += 1) trough = Math.min(trough, etaAt(j));
    const H = e - trough; if (!(H > 1.0)) continue;
    // Sub-cell crest and radius from the parabola through the three cells.
    const a = etaAt(iz - 1), c = etaAt(iz + 1);
    const curv = (a - 2 * e + c) / (DX * DX);
    const off = curv < 0 ? Math.max(-0.5, Math.min(0.5, (0.5 * (a - c)) / (a - 2 * e + c))) * DX : 0;
    const zCrest = zc[iz] + off;
    R.push(curv < 0 ? -1 / curv : Infinity);
    Hd.push(H / d); cH.push((e - solver.restLevel) / H);
    // Slopes ahead: centred differences on cells, assigned to cell centres' distance ahead of the sub-cell crest.
    const sl: { s: number; a: number; b: number; m: number }[] = [];
    for (let j = iz; j < nz - 1 && zc[j] - zCrest <= 14; j += 1) {
      const s = zc[j] - zCrest; if (s < 0) continue;
      sl.push({ s, a: deg((etaAt(j + 1) - etaAt(j - 1)) / (zc[j + 1] - zc[j - 1])), b: solver.breakingStrength[j * nx + mid], m: solver.mask[j * nx + mid] });
    }
    for (const [lo, hi] of BINS) { const g = sl.filter((p) => p.s >= lo && p.s < hi); if (g.length) acc[`${lo}-${hi}`].push(g.reduce((t2, p) => t2 + p.a, 0) / g.length); }
    const m = sl.filter((p) => p.s <= 12).reduce((x, p) => (p.a > x.a ? p : x), { s: 0, a: 0, b: 0, m: 1 });
    smax.push(m.s); gmax.push(m.a);
    bface.push(Math.max(0, ...sl.filter((p) => p.s <= 12).map((p) => p.b)));
    bcrest.push(solver.breakingStrength[iz * nx + mid]);
    mask0.push(solver.mask[iz * nx + mid] === 0 ? 1 : 0);
  }
}
const med = (v: number[]) => { const s = v.filter(Number.isFinite).sort((p, q) => p - q); return s.length ? s[Math.floor(s.length / 2)] : NaN; };
const qt = (v: number[], p: number) => { const s = v.filter(Number.isFinite).sort((x, y) => x - y); return s.length ? s[Math.round(p * (s.length - 1))] : NaN; };
console.log(`DX ${DX} BREAK ${BREAK} DISP ${DISP} AMP ${AMP} T ${T} X ${X}: shore end z ${shore}, cells ${nz}, crest samples ${R.length}`);
console.log(`  slope by m ahead (median): ${BINS.map(([lo, hi]) => `${lo}-${hi}: ${med(acc[`${lo}-${hi}`]).toFixed(1)}`).join('  ')}`);
console.log(`  steepest ${med(gmax).toFixed(1)} deg at ${med(smax).toFixed(2)} m (p25-p75 ${qt(smax, 0.25).toFixed(2)}-${qt(smax, 0.75).toFixed(2)}); crest radius ${med(R).toFixed(2)} m (p25-p75 ${qt(R, 0.25).toFixed(2)}-${qt(R, 0.75).toFixed(2)}); H/d ${med(Hd).toFixed(2)} (p25-p75 ${qt(Hd, .25).toFixed(2)}-${qt(Hd, .75).toFixed(2)}); crest/H ${med(cH).toFixed(2)}; breaking at the crest ${(bcrest.filter((b) => b > 0).length / Math.max(1, bcrest.length)).toFixed(2)}, on the face ${(bface.filter((b) => b > 0.05).length / Math.max(1, bface.length)).toFixed(2)}; crest non-dispersive ${(mask0.reduce((p, q) => p + q, 0) / Math.max(1, mask0.length)).toFixed(2)}`);
