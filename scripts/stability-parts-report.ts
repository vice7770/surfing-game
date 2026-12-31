/**
 * `npm run report:parts -- <old run's folder> <new run's folder> [--every]`: two runs of the stability report side by side by the balance's own parts, as Markdown (`stability-parts.ts`
 * says what counts as worse). It reads the rides' rows (`tw-*.jsonl`, `big_s*.jsonl`, `med_s*.jsonl`), so a run needn't be over: rides that aren't whole on both sides yet don't count.
 * `--every`: with a table of all rides behind it.
 */
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { partsReport, readSide, type RideFile, type Side } from './stability-parts';

const [old, now] = process.argv.slice(2).filter((word) => !word.startsWith('--'));
if (!old || !now) throw new Error('report:parts <old run\'s folder> <new run\'s folder> [--every]');
/** One file after the other: a sea's rows are some megabytes. */
function* files(folder: string): Generator<RideFile> {
  for (const name of readdirSync(folder).filter((file) => file.endsWith('.jsonl')).sort()) yield { name, text: readFileSync(join(folder, name), 'utf8') };
}
const side = (folder: string): Side => {
  const read = readSide(files(folder));
  if (!read.rides.size) throw new Error(`no ride in ${folder}`);
  return read;
};
process.stdout.write(`${partsReport(side(old), side(now), process.argv.includes('--every'))}\n`);
