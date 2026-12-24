/** The front's foam with the new reading beside the old one on the same sea, run in the engine (POWER.md, "What it does to the front"). `SEARCH` the page's address, `SEED`, `SWELL`, `FROM`, `UNTIL`. The living pieces are worked out from the motion's size law, not counted on the card. */
import '../../../scripts/stability-location';
import { surfZoneConfigFor } from '../../../src/game/PhysicalMode';
import { physicalSettingsFor } from '../../../src/game/SurfConditions';
import { SurfZoneSimulation } from '../../../src/wave/SurfZoneSimulation';
import { FOAM_SECTION_STRIDE, FoamSections } from '../../../src/wave/foamEngine/foamSections';
import { BreakLine, BREAK_LINE_STRIDE as LS, BREAK_LINE_FIELD as L } from '../../../src/wave/foamEngine/breakLine';
import { FoamBirths, FOAM_FRONT_FIELD as R, FOAM_FRONT_STRIDE as RS, FOAM_LAWS } from '../../../src/wave/foamEngine/foamBirths';
type Any = any; const E = process.env;
(globalThis as Any).location = { search: E.SEARCH! };
const settings = physicalSettingsFor('canyon', { swell: E.SWELL ?? 'big', tide: 'mid', wind: 'calm', time: 'midday' } as Any, { stage: 2, compute: 'auto' } as Any);
const sim = new SurfZoneSimulation({ ...surfZoneConfigFor(settings as Any, Number(E.SEED ?? 4), true), compute: 'cpu' } as Any) as Any, s = sim.solver;
const power = sim.foamEngine.power, cap = sim.foamSectionCapacity, table = new Float32Array(cap * FOAM_SECTION_STRIDE), out = new Float32Array(512 * 8);
const pixel = (2 * Math.tan((55 * Math.PI) / 360)) / 720;
const water = { height(x: number, z: number) { const h = s.sampleCentered(s.h, x, z); return h > 0.05 ? h + s.sampleCentered(s.bed, x, z) : NaN; } };
// Today's rule beside it, on the same sea: the same jumps with the lip's reading for all.
const make = (name: string, sections: FoamSections) => ({ name, sections, line: new BreakLine(cap, s.dx), births: new FoamBirths(cap), F: [] as number[], len: [] as number[], lim: 0, n: 0, thick: [] as number[], edge: {} as Any, rows: 0, rowsN: [] as number[], asks: [] as number[], thrownNow: [] as number[], pieces0: 0, seen: 0, impacts: 0, thrown0: 0, strong: [] as number[] });
const now = make('cure', sim.foamEngine.sections), old = make('today', new FoamSections(s)); now.sections.logs = old.sections.logs = true;
const own = now.sections.update.bind(now.sections);
now.sections.update = (time: number, dt: number, p: Any, ...rest: Any[]) => { (own as Any)(time, dt, p, ...rest); const keep = p.power; p.power = p.lip; (old.sections.update as Any).call(old.sections, time, dt, p, ...rest); p.power = keep; };
const from = Number(E.FROM ?? 40), until = Number(E.UNTIL ?? 124);
const middle = (s.xCenters[0] + s.xCenters[s.nx - 1]) / 2; let ez = -60, step = 0;
const mix = (a: number, b: number, t: number) => a + (b - a) * t, smooth = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const q = (a: number[], p: number) => { const b = [...a].sort((x, y) => x - y); return +(b[Math.min(b.length - 1, Math.floor(p * b.length))] ?? NaN).toPrecision(3); };
while (s.time < until) {
  sim.step(1 / 60); step++;
  let best = 0, z = NaN;
  for (const a of [now, old]) {
    a.line.read(table, a.sections.write(table, s.time), s.time);
    if (a === now) { const w = a.line.rows; for (let k = 0; k < a.line.count; k++) { const o = k * LS; if (Math.abs(w[o + L.x] - middle) < 8 && w[o + L.rolling] > best) { best = w[o + L.rolling]; z = w[o + L.z]; } } if (z === z) ez += 0.1 * Math.max(-10, Math.min(10, z - ez)); }
    const eye = { x: middle, y: 2.5, z: ez + 9, pixel };
    const n = a.births.step(a.line, s.time, 1 / 60, eye, water, out);
    { const S = a.sections as Any, fresh = S.eventCount - a.seen; a.seen = S.eventCount; if (s.time >= from && fresh > 0) for (const e of S.events.slice(-fresh)) if (e.kind === 'impact') { a.impacts++; } }
    if (s.time < from) { a.pieces0 = a.births.pieces; a.thrown0 = a.births.thrown; continue; }
    if (n) a.thrownNow.push(n);
    if (step % 6) continue;
    const f = a.births.front; let need = 0; a.rowsN.push(a.births.fronts);
    for (let k = 0; k < a.births.fronts; k++) { const o = k * RS, F = f[o + R.foam], H = f[o + R.height], Z = f[o + R.z];
      const lim = FOAM_LAWS.carried * H * H / FOAM_LAWS.water;
      if (f[o + R.depth] > 0.6 && F > 0.004) { a.F.push(F); a.len.push(f[o + R.length]); a.thick.push(f[o + R.thick]); a.n++; if (F > 0.98 * lim) a.lim++; }
      for (const [lo, hi] of [[-30, -20], [-20, -10], [-10, -5], [-5, 0], [0, 30]]) if (Z >= lo && Z < hi) { const e = a.edge[lo] ??= { F: [], D: [], L: [], lim: 0 }; e.F.push(F); e.D.push(f[o + R.thick]); e.L.push(f[o + R.length]); if (F > 0.98 * lim) e.lim++; }
      // Living pieces: the motion's births fill 0.7 of F; what one stands for on average by its size law.
      const far = Math.hypot(f[o] - eye.x, f[o + 1] - eye.z, eye.y), T = f[o + R.thick];
      const small = Math.max(0.035, 0.0039 * far * mix(1, 1.5, smooth(12, 40, far))); let each = 0;
      for (const lies of [0.1, 0.3, 0.5, 0.7, 0.9]) { const deep = smooth(0.12, 0.3, T * (1 - lies)); const large = Math.min(0.9, mix(1.65 * small, Math.max(Math.min(0.7 * T, 0.24), 1.3 * 2.2 * small), deep)), least = Math.min(small * mix(1, 2.2, deep), 0.75 * large);
        each += 0.2 / ((4.18879 / 8 / 1.25) * 2 * (large - least) / (least ** -2 - large ** -2)); }
      need += 0.7 * F * f[o + R.width] * each; }
    a.asks.push(need);
  }
}
for (const a of [old, now]) {
  console.log(`\n${a.name} ${E.SWELL ?? 'big'} seed ${E.SEED ?? 4}, ${from} to ${until} s`);
  console.log('F middle, tenth, most', q(a.F, .5), q(a.F, .9), q(a.F, 1), '| length', q(a.len, .5), q(a.len, .9), q(a.len, 1), '| thick', q(a.thick, .5), q(a.thick, .9), '| at limit', (a.lim / a.n).toFixed(2));
  for (const [z, e] of Object.entries(a.edge) as Any) console.log(' z from', z, 'n', e.F.length, 'F middle', q(e.F, .5), 'tenth', q(e.F, .9), 'mean', (e.F.reduce((x: number, y: number) => x + y, 0) / e.F.length).toFixed(3), 'length', q(e.L, .5), 'thick', q(e.D, .5), 'limit', (e.lim / e.F.length).toFixed(2));
  console.log('rows middle, most', q(a.rowsN, .5), q(a.rowsN, 1), '| living pieces by the formula: middle, tenth, most', q(a.asks, .5), q(a.asks, .9), q(a.asks, 1), '| thrown a step most', q(a.thrownNow, 1), 'thrown pieces a s', ((a.births.pieces - a.pieces0) / (until - from)).toFixed(0), 'full steps', a.births.full, 'over/paid', (a.births.over / a.births.paid).toFixed(2));
  const S = a.sections as Any; console.log('energy MJ taken', (S.taken / 1e6).toFixed(1), 'aloft', (S.aloft / 1e6).toFixed(2), 'missed', (S.missed / 1e6).toFixed(2), 'thrown m3', a.births.thrown.toFixed(1), 'thrown in the window', (a.births.thrown - a.thrown0).toFixed(1), 'landings', a.impacts, '| share of the time over 100,000 and 114,688 pieces', [1e5, 114688].map((m) => (a.asks.filter((v) => v > m).length / a.asks.length).toFixed(2)));
}
