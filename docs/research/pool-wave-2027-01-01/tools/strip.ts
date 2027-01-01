// One line of a pool, from the machine to the beach: a wave in its lasting form every T s over a floor, as the game's own sea steps it.
// Bundle with rolldown (--format esm --platform node --inlineDynamicImports), then CASES="$(cat <list.json>)" OUT=<out.json> node strip.mjs. The lists and what came out of them: ../strip/.
import { BoussinesqSolver } from '../../../../src/wave/BoussinesqSolver';
import { relaxationRamp } from '../../../../src/wave/ShallowWaterSolver';
import { solitaryShape } from '../../../../src/wave/steadyWave';
import { writeFileSync } from 'node:fs';
const g = 9.81;
interface Case { name: string; H: number; T: number; floor: [number, number][]; zone: number; sharp?: boolean; onset?: number; end?: number; hold?: number; form?: 'whole' | 'sine'; waves?: number; at: number[] }
const list: Case[] = JSON.parse(process.env.CASES!);
const out: unknown[] = [];
for (const c of list) {
  const depthAt = (z: number): number => { const f = c.floor; if (z <= f[0][0]) return f[0][1]; for (let i = 1; i < f.length; i += 1) if (z <= f[i][0]) return f[i - 1][1] + ((f[i][1] - f[i - 1][1]) * (z - f[i - 1][0])) / (f[i][0] - f[i - 1][0]); return f[f.length - 1][1]; };
  const edge = c.floor[0][0], far = edge - c.zone, d = c.floor[0][1], shore = 20, zEdges = Float64Array.from({ length: shore - far + 1 }, (_, i) => far + i);
  const s = new BoussinesqSolver({ nx: 1, xMin: -0.5, dx: 1, xBoundary: 'periodic', zEdges }, (_x: number, z: number) => depthAt(z), { ...(c.sharp === false ? {} : { sharpCrests: true }), breaking: { onset: c.onset ?? 0.65, onsetAt: () => c.onset ?? 0.65, joinAt: () => 0, ...(c.end ? { end: c.end } : {}) } });
  // The lasting form on this depth, what it carries in running back out between two waves.
  let form = solitaryShape(c.H, d), rest = 0, back = 0;
  for (let i = 0; i < 6; i += 1) { let mass = 0; form.eta.forEach((e, k) => { mass += (k ? 2 : 1) * e * form.step; }); back = mass / c.T; rest = mass / (form.speed - back / d) / c.T; form = solitaryShape(c.H, d - rest); }
  const speed = form.speed - back / (d - rest), shape = (x: number): number => { const f = Math.abs(x) / form.step, k = Math.floor(f); return k + 1 < form.eta.length ? form.eta[k] + (form.eta[k + 1] - form.eta[k]) * (f - k) : 0; };
  const first = 4, omega = (2 * Math.PI) / c.T, k0 = (() => { let k = omega / Math.sqrt(g * d); for (let i = 0; i < 60; i += 1) k = (omega * omega) / (g * Math.tanh(k * d)); return k; })();
  const weights = new Float64Array(s.nz); for (let i = 0; i < s.nz; i += 1) { const z = s.zCenters[i]; weights[i] = z < edge ? relaxationRamp((edge - z) / c.zone) : 0; }
  s.addRelaxationZone({ weights, target: (_x: number, z: number, t: number, o: { eta: number; qx: number; qz: number }) => {
    o.qx = 0;
    if (c.form === 'sine') { const e = (c.H / 2) * Math.cos(k0 * (z - edge) - omega * (t - first)) * Math.min(1, t / c.T); o.eta = e; o.qz = (omega / k0) * e; return; }
    let e = 0; for (let n = Math.floor((t - first - 3 * c.T) / c.T); n <= (t - first) / c.T + 3; n += 1) if (n >= 0) e += shape(z - edge - speed * (t - first - n * c.T));
    const on = Math.min(1, t / first); o.eta = e - rest * on; o.qz = speed * e - back * on;
  } });
  if (c.hold !== undefined) for (let i = 0; i < s.nz; i += 1) if (s.zCenters[i] < c.hold) s.holdBreak(i, true);
  const N = c.waves ?? 7, eta = (z: number): number => { const f = z - 0.5 - far, i = Math.max(0, Math.min(s.nz - 2, Math.floor(f))), a = f - i; return (1 - a) * (s.h[i] + s.bed[i] - s.restLevel) + a * (s.h[i + 1] + s.bed[i + 1] - s.restLevel); };
  interface Row { t: number; z: number; top: number; low: number; mid: number; steep: number; white: number; v: number }
  const tracks: Row[][] = Array.from({ length: N }, () => []), dt = 0.05, seen = c.at.map(() => [] as number[]), times: number[] = [];
  for (let t = 0; t < first + N * c.T + 30; t = s.time) {
    s.step(dt);
    if (s.time > first + (N - 3) * c.T) { times.push(s.time); c.at.forEach((z, i) => seen[i].push(eta(z))); }
    for (let n = 0; n < N; n += 1) {
      const rows = tracks[n], last = rows[rows.length - 1]; let z: number;
      if (!last) { if (s.time < first + n * c.T + 1.5) continue; z = edge + speed * (s.time - first - n * c.T); } else z = last.z + Math.max(2, last.v) * dt;
      if (z > -3) continue;
      let best = z, top = -9; for (let at = z - (last ? 1.5 : 12); at <= z + (last ? 1.5 : 12); at += 0.25) { const e = eta(at); if (e > top) { top = e; best = at; } }
      // to a twentieth of a metre
      const a = eta(best - 0.5), b = eta(best + 0.5), curve = a - 2 * top + b; if (curve < 0) best += Math.max(-0.25, Math.min(0.25, (0.25 * (a - b)) / curve));
      let low = top, lowAt = best; for (let at = best; at < Math.min(18, best + 30); at += 0.25) { const e = eta(at); if (e > low + 0.05 && at > best + 4) break; if (e < low) { low = e; lowAt = at; } }
      const H = top - low; let z80 = best, z20 = lowAt, steep = 0;
      for (let at = best; at < lowAt; at += 0.05) { const e = eta(at); if (e > low + 0.8 * H) z80 = at; if (e > low + 0.2 * H) z20 = at; }
      for (let at = best; at < lowAt; at += 0.25) steep = Math.max(steep, eta(at) - eta(at + 1));
      let white = 0; for (let at = best - 1; at <= best + 3; at += 1) { const i = Math.round(at - 0.5 - far); if (i >= 0 && i < s.nz) white = Math.max(white, s.breakingStrength[i]); }
      const from = rows[Math.max(0, rows.length - 20)];
      rows.push({ t: s.time, z: best, top, low, mid: z20 > z80 ? (0.6 * H) / (z20 - z80) : 0, steep, white, v: from && s.time - from.t > 0.3 ? (best - from.z) / (s.time - from.t) : speed });
    }
  }
  // Beside each wave's crest: the highest other crest before the next wave, over the lowest water between the two, and how long after.
  const second = (v: number[], when: number): { rise: number; late: number } => {
    const from = times.findIndex((t) => t >= when), to = times.findIndex((t) => t >= when + c.T - 1.2); if (from < 0 || to < 0) return { rise: 0, late: 0 };
    let low = v[from], rise = 0, late = 0; for (let i = from; i < to; i += 1) { if (v[i] < low) low = v[i]; if (v[i] > v[i - 1] && v[i] >= v[i + 1]) { let dip = v[i]; for (let k = i; k < to && v[k] <= v[i] + 1e-9; k += 1) dip = Math.min(dip, v[k]); const up = Math.min(v[i] - low, v[i] - dip); if (up > rise) { rise = up; late = times[i] - when; } } }
    return { rise, late };
  };
  const deg = (v: number): number => (Math.atan(v) * 180) / Math.PI, used = tracks.slice(N - 3);
  const when = (rows: Row[], z: number): number => { const i = rows.findIndex((r) => r.z >= z); if (i < 1) return Number.NaN; const a = rows[i - 1], b = rows[i]; return a.t + ((b.t - a.t) * (z - a.z)) / (b.z - a.z); };
  const mean = (v: number[]): number => { const ok = v.filter(Number.isFinite); return ok.reduce((a, b) => a + b, 0) / Math.max(1, ok.length); };
  const lines = c.at.map((z, place) => { const hit = used.map((rows) => rows.find((r) => r.z >= z)).filter((r): r is Row => !!r), m = (f: (r: Row) => number): number => hit.reduce((a, r) => a + f(r), 0) / Math.max(1, hit.length);
    return { z, depth: +depthAt(z).toFixed(2), H: +m((r) => r.top - r.low).toFixed(2), 'H/d': +(m((r) => r.top - r.low) / depthAt(z)).toFixed(2), mid: +deg(m((r) => r.mid)).toFixed(1), steep: +deg(m((r) => r.steep)).toFixed(1), v: +m((r) => r.v).toFixed(2), white: +m((r) => r.white).toFixed(2), n: hit.length, behind: +mean(used.map((rows) => speed * (when(rows, z) - when(rows, c.at[0])) - (z - c.at[0]))).toFixed(2), each: tracks.map((rows) => { const r = rows.find((q) => q.z >= z); return r ? [+r.t.toFixed(2), +r.top.toFixed(3), +r.low.toFixed(3)] : null; }), ...(() => { const r = hit.slice(0, 2).map((h) => second(seen[place], h.t)); const b = r.reduce((a, x) => (x.rise > a.rise ? x : a), { rise: 0, late: 0 }); return { other: +b.rise.toFixed(3), late: +b.late.toFixed(1) }; })(), spread: +(Math.max(...hit.map((r) => r.top - r.low)) - Math.min(...hit.map((r) => r.top - r.low))).toFixed(3) }; });
  console.log(`\n${c.name}: H ${c.H} m every ${c.T} s on ${d} m, ${c.form ?? 'whole'}; runs at ${speed.toFixed(2)} m/s, rest ${(-rest).toFixed(3)} m, back ${(back / d).toFixed(2)} m/s`);
  console.log('    z  depth   H     H/d   middle  steepest  speed  white  behind  other crest  spread'); for (const l of lines) console.log(`${String(l.z).padStart(5)}  ${l.depth.toFixed(2)}  ${l.H.toFixed(2)}  ${l['H/d'].toFixed(2)}  ${l.mid.toFixed(1).padStart(5)}°  ${l.steep.toFixed(1).padStart(5)}°   ${l.v.toFixed(2)}   ${l.white.toFixed(2)}  ${l.behind.toFixed(2).padStart(5)}   ${l.other > 0.02 ? `${l.other.toFixed(2)} m ${l.late.toFixed(1)} s` : '-         '}   ${l.spread.toFixed(2)}${l.n < 3 ? `  (${l.n})` : ''}`);
  out.push({ ...c, speed, rest, back, lines });
}
if (process.env.OUT) writeFileSync(process.env.OUT, JSON.stringify(out));
