/**
 * Dev only (step 3): the recorded wave named by `WAVE=<module>,<file>`: the module is `src/dev/steepWave.ts` of `claude/canyon-steep`, bundled by itself, and the file one of that branch's
 * `docs/research/canyon-steep-2026-12-23/waves/*.wave.gz`. Without `WAVE`, nothing: the test strip is ridden.
 */
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import type { RecordedWave } from '../src/dev/recordedWall';

let read: Promise<RecordedWave> | undefined;
export function recordedWave(named = process.env.WAVE): Promise<RecordedWave> | undefined { return named ? (read ??= load(named)) : undefined; }
async function load(named: string): Promise<RecordedWave> {
  const [module, file] = named.split(','), bytes = gunzipSync(readFileSync(file));
  const { SteepWave } = (await import(module)) as { SteepWave: new (from: ArrayBuffer) => RecordedWave };
  return new SteepWave(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer);
}
