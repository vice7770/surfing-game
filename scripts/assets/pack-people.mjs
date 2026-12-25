// Packs the new surfers from scripts/assets/people/export_game.py with meshopt, as pack-surfers.mjs packs today's
// (same flags: names, bones and float positions stay). The game loads them only with `?surfers=new`.
// Run: node scripts/assets/pack-people.mjs <export folder> [surfer5 surfer2]
import { execFileSync } from 'node:child_process';
import { mkdirSync, statSync } from 'node:fs';

const OUT = 'public/assets/surfers/new';
const [from, ...who] = process.argv.slice(2);
mkdirSync(OUT, { recursive: true });
for (const id of who.length ? who : ['surfer5', 'surfer2']) {
  const out = `${OUT}/${id}.glb`;
  execFileSync('node_modules/.bin/gltfpack', ['-i', `${from}/${id}.glb`, '-o', out, '-cc', '-kv', '-kn', '-km', '-ke', '-noq'], { stdio: 'inherit' });
  console.log(`${id}: ${(statSync(out).size / 1e6).toFixed(2)} MB`);
}
