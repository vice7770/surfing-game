/**
 * **3.6t's line 4 reader, the swing** (README §0.6): the closed twins on straight rides, read as 3.6e's `closures.ts` and
 * 3.6m read them — 3.6d's `group()` through 3.6e's `fitSets`, the closed sets that pass at 1.5 s (`pass90`) with the
 * kick speed ≥ 4 m/s (`SPEED_FLOOR`), Prony's dominant mode in 1.5–5 Hz of the board's world yaw rate Ω over m = 1…90
 * (`response/analyse.ts` `readout`). Per stance (`compress:straight` Compress, `crouch:straight` Crouch): the sets, the
 * median Prony ζ and f, and the sets with a mode found.
 *
 *   npx rolldown docs/research/stability/deep-picture/tools/swing.ts -o <s>/swing.mjs --format esm --platform node
 *   (prepend `globalThis.location = { search: '' };`)
 *   node <s>/swing.mjs <out prefix> <tag>=<runs dir> [<tag>=<runs dir> …]
 */
import { readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { readout } from '../../response/analyse';
import { median } from '../../response/responseLib';
import { OI, SPEED_FLOOR, fitSets, loadRuns } from '../../board-fit/fitLib';

const [out, ...specs] = process.argv.slice(2);
const STANCES: [string, string][] = [['compress:straight', 'Compress'], ['crouch:straight', 'Crouch'], ['none:straight', 'tall']];
const L: string[] = ['# 3.6t line 4: the closed twins on straight rides (Prony ζ of Ω over 1.5 s)', '',
  '| runs | stance | closed sets (pass90, v ≥ 4 m/s) | with a mode in 1.5–5 Hz | Prony ζ, median | Prony f, median (Hz) | kick speed, median (m/s) |', '| --- | --- | --- | --- | --- | --- | --- |'];
const json: Record<string, unknown> = {};
const f = (x: number, n = 3) => (Number.isFinite(x) ? x.toFixed(n) : '—');
for (const spec of specs) {
  const [tag, dir] = spec.split('=');
  const files = readdirSync(dir).filter((x) => x.endsWith('.jsonl')).sort().map((x) => join(dir, x));
  const runs = loadRuns(files, false);
  const { all } = fitSets(runs);
  const per: Record<string, unknown> = {};
  for (const [script, label] of STANCES) {
    const sets = all.filter((s) => s.mode === 'closed' && s.set.pass90 && s.v >= SPEED_FLOOR && s.script === script);
    if (!sets.length) continue;
    const reads = sets.map((s) => ({ id: s.id, v: s.v, channel: s.channel, at: s.at, ...readout(s.set.g.map((v) => v[OI.Om])) }));
    const ok = reads.filter((r) => Number.isFinite(r.zeta));
    const zm = median(ok.map((r) => r.zeta)), fm = median(ok.map((r) => r.f)), vm = median(reads.map((r) => r.v));
    per[label] = { sets: sets.length, withMode: ok.length, zeta: zm, f: fm, v: vm, reads };
    L.push(`| ${tag} | ${label} | ${sets.length} | ${ok.length} | ${f(zm)} | ${f(fm, 2)} | ${f(vm, 2)} |`);
  }
  json[tag] = per;
}
console.log(L.join('\n'));
writeFileSync(`${out}.md`, `${L.join('\n')}\n`);
writeFileSync(`${out}.json`, JSON.stringify(json));
