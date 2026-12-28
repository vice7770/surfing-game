import { execFileSync } from 'node:child_process';
import * as fs from 'node:fs';
import { join } from 'node:path';
import { brotliDecompressSync, gunzipSync } from 'node:zlib';
import { expect, it } from 'vitest';

it('packs twice and keeps only copies saving at least 15%', ({ onTestFinished }) => {
  const root = fs.mkdtempSync(join(import.meta.dirname, 'pack-'));
  onTestFinished(() => fs.rmSync(root, { recursive: true }));
  const dir = join(root, 'assets');
  fs.mkdirSync(dir);
  const data = Buffer.alloc(4096);
  const file = join(dir, 'wave.bin');
  fs.writeFileSync(file, data);
  fs.writeFileSync(join(dir, 'film.mp4'), data);
  fs.writeFileSync(join(dir, 'a.txt'), 'a'.repeat(26)); // gzip saves only three bytes.
  fs.writeFileSync(join(dir, 'b.js'), 'x');
  for (let run = 0; run < 2; run++) {
    const report = execFileSync(process.execPath, ['scripts/pack-files.mjs', root]);
    expect(report.toString()).toMatch(/3 files.*MB/);
    expect(fs.readdirSync(dir).sort()).toEqual(['a.txt', 'a.txt.br', 'b.js', 'film.mp4', 'wave.bin', 'wave.bin.br', 'wave.bin.gz']);
    expect(gunzipSync(fs.readFileSync(file + '.gz'))).toEqual(data);
    expect(brotliDecompressSync(fs.readFileSync(file + '.br'))).toEqual(data);
  }
});
