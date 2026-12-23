/** A narrow strip of sea (the floor the same all along the beach): each wave's height, face and white as it comes in, held everywhere, free, or let go at one distance. Env as screen.ts, and MODE = held | free | at:<m out>. */
import '../../../../scripts/stability-location';
import { surfZoneConfigFor } from '../../../../src/game/PhysicalMode';
import { physicalSettingsFor } from '../../../../src/game/SurfConditions';
import { SurfZoneSimulation } from '../../../../src/wave/SurfZoneSimulation';
import { pick } from './floors';
const E = process.env;
if (process.env.RECON) (globalThis as any).__recon = process.env.RECON;
(globalThis as any).location = { search: '?canyonWaves=true&barBreak=vb&canyonMiddle=shifted&canyonLine=straight&canyonHold=on' };
const design = pick(E.TRY ?? 'terrace'); (globalThis as any).__canyonTry = design;
const settings = physicalSettingsFor('canyon', { swell: E.SWELL ?? 'medium', tide: 'mid', wind: 'calm', time: 'midday' } as any, { stage: 2, compute: 'auto' } as any);
const config: any = { ...surfZoneConfigFor(settings as any, Number(E.SEED ?? 1), true), compute: 'cpu', dx: 4, alongShore: 48, spreading: Number(E.SPREAD ?? 6000) };
if (E.FINE) config.fineSpacing = Number(E.FINE);
if (E.HS) config.significantHeight = Number(E.HS);
const sim: any = new SurfZoneSimulation(config, 'warm'); const s: any = sim.solver; const { nx, nz, zCenters } = s; const col = nx >> 1;
const first = s.rowBelow(sim.tank.fineFrom + 1), eta = (k: number) => { const i = k * nx + col; return s.h[i] + s.bed[i] - s.restLevel; }, still = (k: number) => s.restLevel - s.bed[k * nx + col];
const dz = zCenters[first + 3] - zCenters[first + 2], n4 = Math.round(4 / dz), n45 = Math.round(45 / dz), n2 = Math.round(2 / dz);
const mode = E.MODE ?? 'held', at = mode.startsWith('at:') ? -Number(mode.slice(3)) : NaN;
for (let k = first; k < nz; k += 1) for (let c = 0; c < nx; c += 1) if (mode !== 'free' && (mode === 'held' || zCenters[k] < at)) s.holdBreak(k * nx + c, still(k) > 0.5);
type T = { t: number; z: number; H: number; f: number; w: number; d: number }[]; const tracks: T[] = [];
const Tp = config.peakPeriod, FROM = 1.5 * Tp, TO = FROM + Number(E.LONG ?? 60); let next = FROM;
while (s.time < TO) {
  s.step(1 / 60); if (s.time < next) continue; next += 0.25;
  for (let k = first + n4; k < nz - n4; k += 1) {
    const v = eta(k); if (!(s.h[k * nx + col] > 0.05)) break; let top = true; for (let q = -n4; q <= n4; q += 1) if (eta(k + q) > v) { top = false; break; } if (!top) continue;
    let low = v, lr = k; for (let q = k + 1; q < Math.min(nz, k + n45); q += 1) { if (!(s.h[q * nx + col] > 0.05)) break; const e = eta(q); if (e > v) break; if (e < low) { low = e; lr = q; } } if (v - low < 0.35) continue;
    let ch = 0; for (let q = k; q + n2 <= lr; q += 1) ch = Math.max(ch, (eta(q) - eta(q + n2)) / (n2 * dz)); let w = 0; for (let q = Math.max(first, k - n4); q <= Math.min(nz - 1, k + 2 * n4); q += 1) w = Math.max(w, s.breakingStrength[q * nx + col]);
    const p = { t: s.time, z: zCenters[k], H: v - low, f: Math.atan(ch) * 180 / Math.PI, w, d: still(k) };
    const tr = tracks.find((u) => { const l = u[u.length - 1], dt = p.t - l.t; return dt > 0 && dt <= 0.6 && p.z - l.z > 0.4 * dt && p.z - l.z < 10 * dt + 0.6; }); if (tr) tr.push(p); else tracks.push([p]);
  }
}
const marks = [260, 240, 220, 200, 180, 160, 140, 120, 100, 80, 60, 40, 20];
console.log(`\n${E.NAME ?? ''} ${config.significantHeight} m ${Tp} s seed ${config.seed} ${mode} fine ${config.fineSpacing ?? 1}: ${design.note}`);
console.log('  m out      ' + marks.map((m) => String(m).padStart(9)).join('')); console.log('  still      ' + marks.map((m) => sim.spot.depthAt(0, -m).toFixed(2).padStart(9)).join(''));
const rows: { peak: number; line: string; H: number[]; sp: number }[] = [];
for (const u of tracks) { const peak = Math.max(...u.map((p) => p.H)); if (peak < 0.8 * config.significantHeight / 1.4 || u.length < 40) continue; const H: number[] = []; let line = ''; for (const m of marks) { const p = u.filter((q) => Math.abs(-q.z - m) < 3)[0]; H.push(p ? p.H : NaN); line += p ? `${p.H.toFixed(2)}/${p.f.toFixed(0)}${p.w > 0.1 ? 'w' : ' '}`.padStart(9) : '        .'; } rows.push({ peak, line, H, sp: 0 }); }
rows.sort((a, b) => b.peak - a.peak); for (const w of rows.slice(0, Number(E.TOP ?? 7))) console.log('  ' + w.peak.toFixed(2).padStart(5) + '      ' + w.line);
