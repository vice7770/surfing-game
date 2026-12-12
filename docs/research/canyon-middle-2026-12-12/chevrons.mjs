// canyon-middle W4b (2026-12-12): the ruling's edge-chevron line (within 1° of B) from `crest-current.ts`'s JSON, to two
// decimals. As the probe prints it: per band (by the crest's z at the station, the take-off's z = takeOffZ), twice the
// crest's |angle| at the window's first and last stations (x −188 and 188), its median, with the probe's quantile.
//
//   node docs/research/canyon-middle-2026-12-12/chevrons.mjs <B.json> <arm.json> [<arm.json> …]
import { readFileSync } from 'node:fs';

const quantile = (values, q) => { const s = values.filter(Number.isFinite).sort((a, b) => a - b); return s.length ? s[Math.min(s.length - 1, Math.floor(q * s.length))] : NaN; };
const BANDS = ['seaward', 'take-off', 'inside', 'inner'];
const read = (file) => {
  const j = JSON.parse(readFileSync(file, 'utf8'));
  const t = j.lines.bands.takeOffZ;
  const bandOf = (z) => (z < t - 30 ? 'seaward' : z < t ? 'take-off' : z < t / 2 ? 'inside' : 'inner');
  const last = j.lines.stations.length - 1;
  const edge = (band, i) => quantile(j.lines.records.map((r) => (Number.isFinite(r.zs[i]) && r.zs[i] !== null && bandOf(r.zs[i]) === band ? 2 * Math.abs(r.angles[i]) : NaN)), 0.5);
  const n = (band, i) => j.lines.records.filter((r) => r.zs[i] !== null && Number.isFinite(r.zs[i]) && bandOf(r.zs[i]) === band).length;
  return { name: j.config.canyonMiddle ?? 'B', cells: BANDS.flatMap((band) => [[band, '−x', edge(band, 0), n(band, 0)], [band, '+x', edge(band, last), n(band, last)]]) };
};
const [b, ...arms] = process.argv.slice(2).map(read);
console.log(`| Band, edge | B | ${arms.map((a) => `${a.name} | against B`).join(' | ')} |`);
console.log(`| --- | --- | ${arms.map(() => '--- | ---').join(' | ')} |`);
b.cells.forEach(([band, side, v, n], i) => {
  console.log(`| ${band}, ${side} | ${v.toFixed(2)}° (${n}) | ${arms.map((a) => { const d = a.cells[i][2] - v; return `${a.cells[i][2].toFixed(2)}° (${a.cells[i][3]}) | ${d >= 0 ? '+' : ''}${d.toFixed(2)}°${Math.abs(d) > 1 ? ' **over 1°**' : ''}`; }).join(' | ')} |`);
});
