import * as fs from 'node:fs';
import { join } from 'node:path';
import { brotliCompressSync, constants, gzipSync } from 'node:zlib';

const folder = process.argv[2];
if (!folder) throw new Error('Usage: node scripts/pack-files.mjs <folder>');
// Vite can serve the page during development.
if (!fs.existsSync(folder)) process.exit(0);

const brotli = { params: { [constants.BROTLI_PARAM_QUALITY]: 5 } };
let count = 0;
let bytes = 0;
for (const entry of fs.readdirSync(folder, { recursive: true, withFileTypes: true })) {
  if (!entry.isFile() || !/\.(html|m?js|css|json|svg|txt|wasm|hdr|bin)$/i.test(entry.name)) continue;
  const file = join(entry.parentPath, entry.name);
  const data = fs.readFileSync(file);
  for (const [suffix, packed] of [['.br', brotliCompressSync(data, brotli)], ['.gz', gzipSync(data)]]) {
    // A changed file may no longer pack well.
    fs.rmSync(file + suffix, { force: true });
    if (packed.length > data.length * 0.85) continue;
    fs.writeFileSync(file + suffix, packed);
    count++;
    bytes += packed.length;
  }
}
console.log(`Wrote ${count} files, ${(bytes / 1e6).toFixed(2)} MB total.`);
