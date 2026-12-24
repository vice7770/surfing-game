/** A strip of the straight map's sea (48 m wide, no reef in it), Medium: how steep each wave's front is as it passes the place where surfers stand up, on today's floor and on others. Env ADDRESS, SEEDS, LONG, FLOORS, SWELL, MODE=held|free. */
import '../../../../scripts/stability-location';
import { readFileSync, writeFileSync } from 'node:fs';
import { surfZoneConfigFor } from '../../../../src/game/PhysicalMode';
import { physicalSettingsFor } from '../../../../src/game/SurfConditions';
import { CANYON_TERRACE } from '../../../../src/wave/Bathymetry';
import { SurfZoneSimulation } from '../../../../src/wave/SurfZoneSimulation';
const E = process.env; (globalThis as any).location = { search: readFileSync(E.ADDRESS!, 'utf8').trim() };
const T: any = CANYON_TERRACE, was = { outerZ: [...T.outerZ], outerDepth: [...T.outerDepth], innerDepth: [...T.innerDepth], outerSlope: [...T.outerSlope], rounding: T.rounding };
T.reefFrom = -225; T.reefTo = -400; if (E.MODE === 'start') { T.tip = 0; T.startHalf = 60; } // no reef in the strip, and the white's line where it is at x 105
/** outer edge z, its depth, inner depth (50 m out), the slope outside, the corners' rounding; `edge195b` is the game's `?canyonFloor=climb` */
const FLOORS: Record<string, [number, number, number, number, number]> = {
  today: [-215, 2.6, 1.7, 1 / 25, 9], shallow23: [-215, 2.3, 1.7, 1 / 25, 9], shallow20: [-215, 2.0, 1.7, 1 / 25, 9],
  climb60: [-180, 2.1, 1.7, 1 / 60, 9], climb40: [-180, 2.1, 1.7, 1 / 40, 9], older: [-150, 1.75, 1.6, 1 / 65, 9], edge195: [-195, 2.3, 1.7, 1 / 25, 9], edge195b: [-195, 2.1, 1.7, 1 / 40, 9], level: [-195, 2.1, 2.0, 1 / 40, 9],
};
const mode = E.MODE ?? 'held', MARKS = [225, 215, 206, 203, 199, 195, 190, 185, 180, 171, 160, 150, 130, 110]; const out: any[] = [];
for (const name of (E.FLOORS ?? 'today').split(',')) for (const seed of (E.SEEDS ?? '1').split(',').map(Number)) {
  const [oz, od, id, sl, ro] = FLOORS[name]; Object.assign(T, was, { outerZ: [oz, was.outerZ[1]], outerDepth: [od, was.outerDepth[1]], innerDepth: [id, was.innerDepth[1]], outerSlope: [sl, was.outerSlope[1]], rounding: ro });
  const settings = physicalSettingsFor('canyon', { swell: E.SWELL ?? 'medium', tide: 'mid', wind: 'calm', time: 'midday' } as any, { stage: 2, compute: 'auto' } as any);
  const config: any = { ...surfZoneConfigFor(settings as any, seed, true), compute: 'cpu', dx: 4, alongShore: 48 };
  const clock = Date.now(), sim: any = new SurfZoneSimulation(config, 'warm'), s: any = sim.solver, { nx, nz, zCenters: zs } = s, col = nx >> 1;
  if (sim.hold) sim.hold.update = () => {}; else console.log('no hold in this sea');
  const first = s.rowBelow(-300); let same = 0; for (let c = 0; c < nx; c += 1) for (let k = first; k < nz; k += 1) { same = Math.max(same, Math.abs(s.bed[k * nx + c] - s.bed[k * nx])); s.holdBreak(k * nx + c, (mode === 'held' || (mode === 'start' && zs[k] < -210)) && s.restLevel - s.bed[k * nx + c] > 0.5); }
  const eta = (k: number) => { const i = k * nx + col; return s.h[i] + s.bed[i] - s.restLevel; }, still = (z: number) => { const k = s.rowBelow(z); return s.restLevel - s.bed[k * nx + col]; };
  if (!out.length) console.log('columns', nx, 'rows', nz, 'row width at 200 m out', (zs[s.rowBelow(-200) + 1] - zs[s.rowBelow(-200)]).toFixed(2), 'floor the same along the strip to', same, 'steps start at', s.time);
  console.log(`${name} seed ${seed}: still depth at ${MARKS.join(' ')} m out: ${MARKS.map((m) => still(-m).toFixed(2)).join(' ')}`);
  type P = { t: number; z: number; top: number; H: number; front: number; ahead: number; white: number }; const tracks: P[][] = [], end = s.time + Number(E.LONG ?? 100); let next = s.time;
  while (s.time < end) { sim.step(1 / 60); if (s.time < next) continue; next += 0.2;
    for (let k = first + 5; k < nz - 5; k += 1) { if (zs[k] > -90) break; const v = eta(k); if (v < 0.3) continue; let top = true; for (let q = -5; q <= 5; q += 1) if (eta(k + q) > v) { top = false; break; } if (!top) continue;
      let low = v, front = 0, ahead = 0; for (let q = k; q < Math.min(nz - 1, k + 40); q += 1) { const e = eta(q + 1); if (e > eta(q) + 0.02) break; low = Math.min(low, e); const d = (eta(q) - e) / (zs[q + 1] - zs[q]); if (d > front) { front = d; ahead = zs[q] + 0.5 - zs[k]; } }
      let white = 0; for (let q = k - 4; q <= k + 8; q += 1) white = Math.max(white, s.breakingStrength[q * nx + col]);
      const p = { t: s.time, z: zs[k], top: v, H: v - low, front: Math.atan(front) * 180 / Math.PI, ahead, white };
      const tr = tracks.find((u) => { const l = u[u.length - 1], dt = p.t - l.t; return dt > 0 && dt <= 0.7 && p.z - l.z > 0.4 * dt && p.z - l.z < 10 * dt + 1.1; }); if (tr) tr.push(p); else tracks.push([p]); } }
  let n = 0; for (const u of tracks) { if (u[0].z > -225 || u[u.length - 1].z < -165) continue; n += 1;
    const at = (m: number) => { let i = 1; while (i < u.length - 1 && u[i].z < -m) i += 1; const a = u[i - 1], b = u[i], w = Math.max(0, Math.min(1, (-m - a.z) / Math.max(1e-6, b.z - a.z))); return [a.top + (b.top - a.top) * w, a.H + (b.H - a.H) * w, a.front + (b.front - a.front) * w, a.t + (b.t - a.t) * w, a.white + (b.white - a.white) * w].map((q) => +q.toFixed(3)); };
    const broke = u.find((p) => p.white > 0.5); out.push({ name, seed, mode, t: +u[0].t.toFixed(1), broke: broke ? +broke.z.toFixed(0) : null, at: Object.fromEntries(MARKS.map((m) => [m, at(m)])) }); }
  console.log(`  ${n} waves, ${((Date.now() - clock) / 1000).toFixed(0)} s`); writeFileSync(E.OUT!, out.map((o) => JSON.stringify(o)).join('\n'));
}
