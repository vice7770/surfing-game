/**
 * How strong the Canyon's breaking crests are, metre by metre, and what jump each is (order 2026-12-23, "forms"): the tenths
 * of their power, and in the lowest, the middle and the highest tenth the still water ahead, the rise and the pace that make it.
 * What the tank's shapes are set by. It reads the held Big Canyon B sea without a page, as `../sections.ts` does.
 *
 * `SEARCH` the page's address with `&foamEngine=on`, `SEED` (4), `SWELL` (big), `UNTIL` solver time (60), `EVERY` steps (6).
 * Only crests a head is drawn on count: landed or landing, at least `FOAM_HEAD.shore`'s middle high.
 * Build: rolldown strengths.ts -o <out>.mjs --format esm --platform node.
 */
import '../../../../scripts/stability-location';
import { surfZoneConfigFor } from '../../../../src/game/PhysicalMode';
import { physicalSettingsFor } from '../../../../src/game/SurfConditions';
import { SurfZoneSimulation, type SurfZoneConfig } from '../../../../src/wave/SurfZoneSimulation';
import { FOAM_STAGE } from '../../../../src/wave/foamEngine/foamSections';
import { FOAM_HEAD } from '../../../../src/wave/foamEngine/headPieces';

type Any = any;
const E = process.env;
(globalThis as { location?: { search: string } }).location = { search: E.SEARCH! };
const settings = physicalSettingsFor('canyon', { swell: E.SWELL ?? 'big', tide: 'mid', wind: 'calm', time: 'midday' } as Any, { stage: 2, compute: 'auto' } as Any);
const sim = new SurfZoneSimulation({ ...surfZoneConfigFor(settings as Any, Number(E.SEED ?? 4), true), compute: 'cpu' } as SurfZoneConfig);
const { sections, power } = sim.foamEngine! as Any;
const until = Number(E.UNTIL ?? 60), every = Number(E.EVERY ?? 6), high = (FOAM_HEAD.shore[0] + FOAM_HEAD.shore[1]) / 2;
interface Row { power: number; still: number; rise: number; strength: number; share: number }
const rolling: Row[] = [], landing: Row[] = [];
let steps = 0;
while (sim.solver.time < until) {
  sim.step(1 / 60);
  steps += 1;
  if (steps % every) continue;
  for (let j = 0; j < power.count; j += 1) {
    if (power.rise[j] < high || power.power[j] < 50) continue;
    const base = power.column[j] * 8;
    let k = -1;
    for (let s = base; s < base + 8; s += 1) if (sections.stage[s] !== FOAM_STAGE.none && Math.abs(sections.crest[s] - power.z[j]) < 3 && (k < 0 || Math.abs(sections.crest[s] - power.z[j]) < Math.abs(sections.crest[k] - power.z[j]))) k = s;
    if (k < 0) continue;
    // Its power against that of any wave its size: a full jump's depends on its depth ratio alone, whatever the size.
    const row = { power: power.power[j], still: power.still[j], rise: power.rise[j], strength: power.strength[j], share: power.power[j] / (1025 * 9.81 ** 1.5 * power.rise[j] ** 2.5) };
    if (sections.stage[k] === FOAM_STAGE.rolling) rolling.push(row); else if (sections.stage[k] === FOAM_STAGE.impact) landing.push(row);
  }
}
const at = (rows: Row[], key: keyof Row, q: number) => { const v = rows.map((r) => r[key]).sort((a, b) => a - b); return v[Math.min(v.length - 1, Math.floor(q * v.length))]; };
const tell = (name: string, rows: Row[]) => {
  console.log(`${name}: ${rows.length} metre-samples; tenths of power, kW/m: ${[0.05, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 0.95].map((q) => (at(rows, 'power', q) / 1000).toFixed(2)).join(' ')}`);
  console.log(`  tenths of power over 1025 g^1.5 rise^2.5: ${[0.1, 0.5, 0.9].map((q) => at(rows, 'share', q).toFixed(3)).join(' ')}`);
  const sorted = [...rows].sort((a, b) => a.power - b.power);
  for (const [what, a, b] of [['lowest tenth', 0, 0.1], ['round the lowest tenth', 0.05, 0.15], ['middle', 0.45, 0.55], ['round the highest tenth', 0.85, 0.95], ['highest tenth', 0.9, 1]] as const) {
    const part = sorted.slice(Math.floor(a * rows.length), Math.max(1, Math.floor(b * rows.length)));
    const still = at(part, 'still', 0.5), rise = at(part, 'rise', 0.5), pace = Math.sqrt((9.81 * (still + rise) * (2 * still + rise)) / (2 * still));
    console.log(`  ${what}: ${(at(part, 'power', 0.5) / 1000).toFixed(2)} kW/m; still water ${still.toFixed(2)} m (${at(part, 'still', 0.25).toFixed(2)} to ${at(part, 'still', 0.75).toFixed(2)}), rise ${rise.toFixed(2)} m (${at(part, 'rise', 0.25).toFixed(2)} to ${at(part, 'rise', 0.75).toFixed(2)}), breaking ${at(part, 'strength', 0.5).toFixed(2)}; a jump of these depths runs at ${pace.toFixed(2)} m/s, Froude ${(pace / Math.sqrt(9.81 * still)).toFixed(2)}`);
  }
};
tell('rolling', rolling);
tell('landing', landing);
