/**
 * The quick stability rides (`scripts/stability-report.ts`), each with two sets of switches, one after the other, and whether their rows are the same to the last character.
 * Env: ADDRESS a file, OFF and ON the switches put on top of it ('&a=b'; without ON one ride only), TW=catch|ride, OUT a .jsonl. `sum`: the rows with OFF as one number, to compare two builds by. The program starts itself again for each ride (SCRIPT set: one ride).
 */
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { appendFileSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
const E = process.env;
if (E.SCRIPT) await import('../../../../scripts/stability-ride');
else {
  const dir = mkdtempSync(join(tmpdir(), 'breakline-bits-')), self = fileURLToPath(import.meta.url), TW = E.TW ?? 'catch';
  const scripts = [...['none', 'crouch', 'compress', 'snap'].flatMap((s) => ['straight', 'left', 'right'].map((w) => `${s}:${w}`)), 'hisway', ...(TW === 'catch' ? ['twin'] : [])];
  writeFileSync(E.OUT!, '');
  for (const SCRIPT of scripts) {
    const rows = [E.OFF ?? '', ...(E.ON === undefined ? [] : [E.ON])].map((EXTRA, i) => {
      const OUT = join(dir, `${i}.jsonl`);
      const run = spawnSync(process.execPath, ['--max-old-space-size=3200', self], { env: { ...E, MODE: 'tw', TW, SCRIPT, EXTRA, HOLD: '5', TURN_AT: '1', TURN_FOR: '1', OUT, DETAIL: 'on' }, encoding: 'utf8', maxBuffer: 1 << 28 });
      if (run.status !== 0) throw new Error(`${SCRIPT} ${EXTRA}: ${run.stderr.slice(-800)}`);
      return readFileSync(OUT, 'utf8').trim().split('\n').map((line) => JSON.parse(line));
    });
    const plain = (list: unknown[]) => list.map((r) => JSON.stringify(r, (k, v) => (/^(search|switches|seconds|spinUp)$/i.test(k) ? undefined : v)));
    const [a, b = a] = rows.map(plain), first = a.findIndex((line, i) => line !== b[i]);
    const row = { ride: `${TW}:${SCRIPT}`, same: first < 0 && a.length === b.length, lines: a.length, characters: a.join('').length, sum: createHash('sha256').update(a.join('\n')).digest('hex').slice(0, 16), ...(first < 0 ? {} : { off: a[first].slice(0, 400), on: (b[first] ?? '').slice(0, 400) }) };
    appendFileSync(E.OUT!, `${JSON.stringify(row)}\n`); console.log(row.ride, row.same ? 'the same' : 'DIFFERENT', row.lines, 'lines');
  }
  rmSync(dir, { recursive: true, force: true });
}
