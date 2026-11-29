/**
 * **3.6s line 4(b)'s reader** (README §0.5): 3.6e's "closed twins" row of `board-fit/closures.ts`, the twin side only and
 * unchanged — the closed sets passing over 1.5 s (`pass90`) at a kick speed ≥ SPEED_FLOOR (4 m/s), Ω's response read by
 * `analyse.readout` (Prony over the window), the median ζ and f per stance — on one or more run directories.
 *
 *   npx rolldown docs/research/stability/slip-aim/tools/twins.ts -o <s>/twins.mjs --format esm --platform node
 *   (prepend `globalThis.location = { search: '' };`)
 *   node <s>/twins.mjs <tag>=<runs dir> [<tag>=<runs dir> …]
 */
import { readdirSync } from 'node:fs';
import { join } from 'node:path';
import { readout } from '../../response/analyse';
import { median } from '../../response/responseLib';
import { OI } from '../../response/responseLib';
import { SPEED_FLOOR, fitSets, loadRuns } from '../../board-fit/fitLib';

const STANCES: [string, string][] = [['compress:straight', 'Compress'], ['crouch:straight', 'tuck'], ['none:straight', 'tall']];
const f = (x: number, n = 3) => (Number.isFinite(x) ? x.toFixed(n) : '—');
console.log('| runs | stance | closed sets (pass 1.5 s, ≥ 4 m/s) | Prony ζ, median | Prony f, median (Hz) |');
console.log('| --- | --- | --- | --- | --- |');
for (const a of process.argv.slice(2)) {
  const [tag, dir] = a.split('=');
  const files = readdirSync(dir).filter((x) => x.endsWith('.jsonl')).sort().map((x) => join(dir, x));
  const { all } = fitSets(loadRuns(files, false));
  for (const [script, label] of STANCES) {
    const sets = all.filter((s) => s.mode === 'closed' && s.set.pass90 && s.v >= SPEED_FLOOR && s.script === script);
    if (!sets.length) continue;
    const reads = sets.map((s) => readout(s.set.g.map((v) => v[OI.Om])));
    console.log(`| ${tag} | ${label} | ${sets.length} | ${f(median(reads.map((r) => r.zeta).filter(Number.isFinite)))} | ${f(median(reads.map((r) => r.f).filter(Number.isFinite)), 2)} |`);
  }
}
