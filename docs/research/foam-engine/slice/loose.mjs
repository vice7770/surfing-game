// The tank once more (tank.c), with a number on every particle: node loose.mjs <folder for the big cache>
// tank.c keeps the water's share of every cell and not its particles. This adds the numbers to a copy of it as it compiles,
// and nothing that moves the water, so the slice comes out as before. About five minutes on four threads.
// loose.bin: each kept frame a count, then each particle near the surface or above it: its number (uint32), where it is
// (x, y, z, m) and how much water stands round it (8 is full), floats.
import { spawnSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const cache = process.argv[2];
if (!cache) throw new Error('give a folder for the cache');
let source = readFileSync(join(here, 'tank.c'), 'utf8');
const put = (from, to) => {
  if (source.split(from).length !== 2) throw new Error(`tank.c has changed: ${from}`);
  source = source.replace(from, () => to);
};
put('static uint8_t *wet;', 'static uint8_t *wet;\nstatic uint32_t *id, born; static FILE *loose;');
put('pw[n] = vz; n++;', 'pw[n] = vz; id[n] = born++; n++;');
put('memcpy(all[a], tmp, n * 4); }', 'memcpy(all[a], tmp, n * 4); }\n  { uint32_t *q = (uint32_t *)tmp; for (size_t m = 0; m < n; m++) q[m] = id[order[m]]; memcpy(id, q, n * 4); }');
put('wet = calloc(nc, 1);', 'wet = calloc(nc, 1); id = malloc(most * 4); loose = fopen(getenv("LOOSE"), "wb");');
put('pw[kept] = pw[m]; }', 'pw[kept] = pw[m]; id[kept] = id[m]; }');
put('fwrite(bytes, 1, nc, f); fflush(f);', `fwrite(bytes, 1, nc, f); fflush(f);
      uint32_t many = 0; const long at = ftell(loose); fwrite(&many, 4, 1, loose);
      for (size_t m = 0; m < n; m++) {
        if (py[m] < .8f * DEEP) continue;
        Eight e; eight(px[m], py[m], pz[m], .5f, .5f, .5f, &e); const float r = take(rho, &e); if (r > 5) continue;
        const float o[4] = {px[m], py[m], pz[m], r}; fwrite(id + m, 4, 1, loose); fwrite(o, 4, 4, loose); many++;
      }
      fseek(loose, at, SEEK_SET); fwrite(&many, 4, 1, loose); fseek(loose, 0, SEEK_END); fflush(loose);`);
writeFileSync(join(cache, 'tank-loose.c'), source);
const run = (command, args, env) => { const { status } = spawnSync(command, args, { stdio: 'inherit', env: { ...process.env, ...env } }); if (status) process.exit(status); };
run('cc', ['-O3', '-ffast-math', join(cache, 'tank-loose.c'), '-o', join(cache, 'tank-loose')]);
run('cc', ['-O3', '-ffast-math', join(here, 'outline.c'), '-o', join(cache, 'outline')]);
run(join(cache, 'tank-loose'), [join(cache, 'cells.bin'), ...process.argv.slice(3)], { LOOSE: join(cache, 'loose.bin') });
if (process.argv.length === 3) run(join(cache, 'outline'), [join(cache, 'cells.bin'), join(cache, 'slice')], { RAW: join(cache, 'raw.bin') });
