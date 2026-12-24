/**
 * What the Canyon's breaking line asks of the live foam (part 5), stepped without a page: powers, foam on the front, thrown pieces, how steady the foam
 * stays at its place, and how the mass grows after a landing under the law and under three others. It changes nothing in the sea.
 *
 * `SEARCH` the page's address (`&foamEngine=on` in it), `SEED` (4), `SWELL` (big), `FROM` and `UNTIL` solver time (15 and 70, s).
 * Build: rolldown births.ts -o <out>.mjs --format esm --platform node.
 */
import '../../../scripts/stability-location';
import { surfZoneConfigFor } from '../../../src/game/PhysicalMode';
import { physicalSettingsFor } from '../../../src/game/SurfConditions';
import { SurfZoneSimulation } from '../../../src/wave/SurfZoneSimulation';
import { FOAM_SECTION_STRIDE } from '../../../src/wave/foamEngine/foamSections';
import { BreakLine, BREAK_LINE_STRIDE as LS, BREAK_LINE_FIELD as L } from '../../../src/wave/foamEngine/breakLine';
import { FoamBirths, FOAM_FRONT_FIELD as R, FOAM_FRONT_STRIDE as RS, lawPace } from '../../../src/wave/foamEngine/foamBirths';
type Any = any; const E = process.env;
(globalThis as Any).location = { search: E.SEARCH! };
const settings = physicalSettingsFor('canyon', { swell: E.SWELL ?? 'big', tide: 'mid', wind: 'calm', time: 'midday' } as Any, { stage: 2, compute: 'auto' } as Any);
const sim = new SurfZoneSimulation({ ...surfZoneConfigFor(settings as Any, Number(E.SEED ?? 4), true), compute: 'cpu', componentCount: 64 } as Any), s = sim.solver as Any;
const sections = sim.foamEngine!.sections, cap = sim.foamSectionCapacity, table = new Float32Array(cap * FOAM_SECTION_STRIDE);
const pixel = (2 * Math.tan((55 * Math.PI) / 360)) / 720;
const water = { height(x: number, z: number) { const h = s.sampleCentered(s.h, x, z); return h > 0.05 ? h + s.sampleCentered(s.bed, x, z) : NaN; } };
const line = new BreakLine(cap, s.dx), births = new FoamBirths(cap), out = new Float32Array(512 * 8);
const middle = (s.xCenters[0] + s.xCenters[s.nx - 1]) / 2; let ez = NaN;
const until = Number(E.UNTIL ?? 70), from = Number(E.FROM ?? 15);
const ms: number[] = [], rd: number[] = [], P: number[] = [], Fo: number[] = [], Ln: number[] = [], Dk: number[] = [], Hh: number[] = [], pc: number[] = [], sp: number[] = [], per: number[] = [], rowsN: number[] = [];
let step = 0, eng = 0, lastSec = 0, acc = 0, paidE = 0, slid = 0, foamed0 = 0;
// Steadiness at the place: each front row against the nearest one a step before, carried on.
let prev: number[][] = []; const drops: number[] = []; let jumps = 0, compared = 0, lost = 0, idOnly = 0, idDrops = 0; let prevIds = new Map<number, number>();
const naive = new Map<number, number>(); let naiveJumps = 0, naiveCompared = 0; let prevNaive: number[][] = [];
interface Land { id: number; x: number; z: number; t0: number; P: number[]; c: number[]; h: number[]; H: number[]; lip: number[]; land: number; F: number[]; ok: boolean }
const lands: Land[] = []; let seen = sections.eventCount; sections.logs = true;
while (s.time < until) {
  sim.step(1 / 60); step++; eng += sim.foamEngine!.ms;
  const n = sections.write(table, s.time);
  let t = performance.now(); line.read(table, n, s.time); const a = performance.now() - t;
  const w = line.rows; let best = 0, z = NaN;
  for (let q = 0; q < line.count; q++) { const o = q * LS, p = w[o + L.rolling]; if (Math.abs(w[o + L.x] - middle) < 8 && p > best) { best = p; z = w[o + L.z]; } }
  if (z === z) ez = ez === ez && Math.abs(ez - z) < 15 ? ez + 0.1 * (z - ez) : z;
  const eye = { x: middle, y: 2.5, z: (ez === ez ? ez : 0) + 9, pixel };
  t = performance.now(); const m = births.step(line, s.time, 1 / 60, eye, water, out); const b = performance.now() - t;
  const now: number[][] = [];
  for (let q = 0; q < births.fronts; q++) { const o = q * RS, f = births.front; now.push([f[o], f[o + 1], f[o + R.pace], f[o + R.foam], f[o + 2], f[o + 3], f[o + R.height]]); if (s.time > from) slid += f[o + R.foam] * f[o + R.width] * 9.81 * .3 / lawPace(f[o + R.pace], f[o + R.depth]) / 60; }
  // the same filter kept by number only
  const nv: number[][] = [];
  for (let q = 0; q < line.count; q++) { const o = q * LS, c = lawPace(w[o + L.pace], w[o + L.depth]), k = Math.exp(-9.81 * .3 / c / 60); const f = Math.min((naive.get(w[o]) ?? 0) * k + (1 - k) * w[o + L.rolling] / (1025 * 9.81 * c * .3) / .45, .35 / .45 * w[o + L.height] ** 2); naive.set(w[o], f); nv.push([w[o + 1], w[o + 2], w[o + L.pace], f, w[o + 3], w[o + 4]]); }
  if (s.time > from) {
    ms.push(b); rd.push(a); sp.push(m); acc += m; if (Math.floor(s.time) !== lastSec) { if (lastSec) per.push(acc); acc = 0; lastSec = Math.floor(s.time); }
    for (let q = 0; q < line.count; q++) { const o = q * LS; if (w[o + L.rolling] > 100) { if (step % 6 === 0) { P.push(w[o + L.rolling]); pc.push(w[o + L.pace]); } } }
    if (step % 6 === 0) { rowsN.push(births.fronts); for (let q = 0; q < births.fronts; q++) { const o = q * RS, f = births.front; if (f[o + R.foam] > .02) { Fo.push(f[o + R.foam]); Ln.push(f[o + R.length]); Dk.push(f[o + R.thick]); Hh.push(f[o + R.height]); } } }
    const check = (old: number[][], cur: number[][]) => { let c = 0, j = 0, l = 0; for (const p of old) { if (p[3] < .05) continue; const x = p[0] + p[4] * p[2] / 60, zz = p[1] + p[5] * p[2] / 60; if (water.height(x, zz) !== water.height(x, zz) || Math.abs(x - middle) > (s.nx / 2 - 3) * s.dx) continue; let f = 0; for (const q of cur) if (Math.abs(q[0] - x) < .75 && Math.abs(q[1] - zz) < 2.5) f = Math.max(f, q[3]); c++; if (f < .8 * p[3]) j++; if (!f) l++; } return [c, j, l]; };
    const r = check(prev, now); compared += r[0]; jumps += r[1]; lost += r[2]; const r2 = check(prevNaive, nv); naiveCompared += r2[0]; naiveJumps += r2[1];
  } else { foamed0 = births.paid; }
  if (sections.eventCount > seen && s.time > from && s.time < until - 3) for (const e of sections.events.slice(-(sections.eventCount - seen))) if (e.kind === 'impact' && Math.abs(e.x - middle) < (s.nx / 2 - 6) * s.dx) lands.push({ id: e.id, x: e.x, z: e.z, t0: s.time, P: [], c: [], h: [], H: [], lip: [], land: 0, F: [], ok: true });
  seen = sections.eventCount;
  for (const d of lands) {
    if (!d.ok || s.time - d.t0 > 3) continue;
    let b1 = -1, off = 4; for (let q = 0; q < line.count; q++) { const o = q * LS; if (Math.abs(w[o + 1] - d.x) > .6) continue; const e = w[o] === d.id ? -1 : Math.abs(w[o + 2] - d.z); if (e < off) { off = e; b1 = o; } }
    if (b1 < 0) { d.ok = d.P.length > 125; if (!d.ok) continue; d.P.push(0); d.c.push(d.c.at(-1)!); d.h.push(d.h.at(-1)!); d.H.push(d.H.at(-1)!); d.lip.push(0); d.F.push(0); continue; }
    d.id = w[b1]; d.z = w[b1 + 2] + w[b1 + L.pace] / 60; d.P.push(w[b1 + L.rolling]); d.c.push(w[b1 + L.pace]); d.h.push(w[b1 + L.depth]); d.H.push(w[b1 + L.height]); d.lip.push(w[b1 + L.lip]); d.land += w[b1 + L.landing] / 60;
    let f = 0; for (const q of now) if (Math.abs(q[0] - d.x) < .6 && Math.abs(q[1] - w[b1 + 2]) < 2.5) f = Math.max(f, q[3]); d.F.push(f);
  }
  prev = now; prevNaive = nv;
}
const q = (a: number[], p: number) => { const b = [...a].sort((x, y) => x - y); return +(b[Math.min(b.length - 1, Math.floor(p * b.length))] ?? NaN).toPrecision(3); };
const row = (a: number[]) => `middle ${q(a, .5)}  highest tenth ${q(a, .9)}  highest hundredth ${q(a, .99)}  most ${q(a, 1)}`;
console.log(E.SWELL, 'seed', E.SEED ?? 4, 'seconds', until - from);
console.log(' rolling W/m', row(P)); console.log(' pace', row(pc)); console.log(' H', row(Hh)); console.log(' F', row(Fo)); console.log(' L', row(Ln)); console.log(' D', row(Dk)); console.log(' front rows', row(rowsN));
console.log(' thrown/s', row(per), 'a step', row(sp), 'full', births.full);
console.log(' paid', (births.paid - foamed0).toFixed(1), 'slid', slid.toFixed(1), 'ratio', (slid / (births.paid - foamed0)).toFixed(3), 'over (all)', births.over.toFixed(1), 'of', births.paid.toFixed(1), 'thrown', births.thrown.toFixed(1), 'born', births.born.toFixed(1), 'dry', births.dry.toFixed(2), 'wait', births.waiting().toFixed(2));
console.log(' place loses > 20% in a step:', jumps, 'of', compared, 'gone', lost, '| kept by number only:', naiveJumps, 'of', naiveCompared);
console.log(' ms: sections', (eng / step).toFixed(3), 'door', row(rd), '| births', row(ms));

const good = lands.filter((d) => d.F.length > 125);
const mean = (d: Land) => d.P.slice(0, 120).reduce((a, b) => a + b, 0) / 120;
good.sort((a, b) => mean(a) - mean(b));
const run = (d: Land, half: number, lip: boolean) => { let f = 0; return d.P.map((p, i) => { const c = lawPace(d.c[i], d.h[i]), k = Math.exp(-(half * 9.81 * .3) / c / 60); f = f * k + (1 - k) * p / (1025 * 9.81 * c * .3) / .45 + (lip ? .7 * d.lip[i] / 60 / .45 : 0); f = Math.min(f, .35 / .45 * d.H[i] ** 2); return f; }); };
console.log(' landings', lands.length, 'followed for 2 s', good.length);
const show = (name: string, set: Land[]) => { const m = (g: (d: Land) => number) => q(set.map(g), .5); const at = [1, 30, 60, 119]; const len = (f: number) => 3.3 * Math.sqrt(f);
  console.log(' ', name, set.length, 'landings: rolling W/m over 2 s', m(mean), 'landed J/m', m((d) => d.land), 'pace', m((d) => q(d.c.slice(0, 120), .5)), 'H at landing', m((d) => d.H[0]), 'splash m3/m', m((d) => 2 * d.lip.reduce((a, b) => a + b, 0) / 60));
  for (const [what, series] of [['law F', (d: Land) => d.F], ['half the time', (d: Land) => run(d, 2, false)], ['with the lip\'s other 0.7', (d: Land) => run(d, 1, true)], ['both', (d: Land) => run(d, 2, true)]] as const) console.log('    ', what, at.map((i) => { const f = m((d) => series(d)[i]); return `${(i / 60).toFixed(1)}s F ${f} L ${len(f).toFixed(2)} D ${(100 * f / Math.max(.01, len(f))).toFixed(1)}cm`; }).join(' | '));
  console.log('     power W/m at', at.map((i) => m((d) => q(d.P.slice(Math.max(0, i - 6), i + 6), .5))).join(' | '), ' splash made by then', at.map((i) => m((d) => 2 * d.lip.slice(0, i + 1).reduce((a, b) => a + b, 0) / 60)).join(' | ')); };
show('middle (40-60 %)', good.slice(Math.floor(.4 * good.length), Math.ceil(.6 * good.length))); show('strongest tenth', good.slice(Math.floor(.9 * good.length)));
