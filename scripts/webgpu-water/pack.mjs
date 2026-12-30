// Makes one folder that prices the game's water on another computer with one command (`node prices.mjs`): the moments with only what price.html needs, and these scripts. Dev only.
//   node scripts/webgpu-water/pack.mjs <new folder> <capture folder>/moment-<hold> …
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const here = dirname(fileURLToPath(import.meta.url)), [to, ...moments] = process.argv.slice(2), scripts = join(to, 'scripts/webgpu-water'), names = new Set();
for (const folder of ['moments', 'scripts/webgpu-water', 'scripts/browser']) mkdirSync(join(to, folder), { recursive: true });
for (const moment of moments) { const from = dirname(moment), json = `${basename(moment)}.json`, { textures, buffers } = JSON.parse(readFileSync(join(from, json), 'utf8')); for (const name of [json, ...textures.flatMap((t) => t.levels.map((l) => `${l.file}.bin`)), ...buffers.map((b) => `${b.file}.bin`)]) { copyFileSync(join(from, name), join(to, 'moments', name)); names.add(name); } }
for (const name of ['prices.mjs', 'run-page.mjs', 'price.html', 'replay-webgl.js', 'replay-webgpu.js', 'glsl-words.js', 'glsl-tree.js', 'glsl-to-wgsl.js']) copyFileSync(join(here, name), join(scripts, name));
copyFileSync(join(here, '../browser/cdp.mjs'), join(to, 'scripts/browser/cdp.mjs')); writeFileSync(join(to, 'prices.mjs'), "import './scripts/webgpu-water/prices.mjs';\n"); console.log(`${names.size} files of the water, ${moments.length} moments`);
