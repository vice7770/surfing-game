import { readdirSync, readFileSync } from 'node:fs';
import { matchesGlob } from 'node:path';
import { expect, it } from 'vitest';
import { credits } from './credits';

const entries = credits.flatMap(group => group.entries);
const madeHere = [
  'public/films/{canyon,pool}-{dawn,midday,sunset}.{webp,mp4}', 'public/films/canyon-{dawn-2,midday-2,midday-3,sunset-2,sunset-3,sunset-4,sunset-5}.{webp,mp4}', 'public/films/sharp/{canyon-{dawn,midday,sunset}{,-2},canyon-{midday-3,sunset-3,sunset-4,sunset-5},pool-{dawn,midday,sunset}}.{avif,mp4}', 'public/films/ride-strip-[1-6].webp',
  'public/library/periodic-pool-c2-b{1,15,2,25,3,3s}-a[0-3]-l12.bin',
  'public/barrels/periodic-{canyon23-a29,canyon23-a38,canyon23-a49,canyon23f74-a38,pool-straight-big,pool-straight-small}-l13.bin',
  'public/lessons/pool-s2-{caught,pocket,waiting}.sea', 'src/ui/page/waves.webp',
  'public/assets/foam-engine/pieces{.json,-a.png,-b.png}', 'public/assets/medao/{README.md,pavilion.glb}',
  'public/assets/surfers/new/surfer[12]-jacket.glb', 'public/assets/{audio/sounds,skies/skies,surfers/surfers}.json',
  'public/music/{CREDITS.txt,songs.json}',
];

function missing(files: string[]) {
  const covered = [...madeHere, ...entries.flatMap(entry => entry.files)];
  return files.filter(file => !covered.some(pattern => matchesGlob(file, pattern)));
}

it('credits every shipped asset and font', () => {
  const files = ['public', 'src'].flatMap(dir =>
    readdirSync(dir, { recursive: true, withFileTypes: true }).filter(file => file.isFile()).map(file => `${file.parentPath}/${file.name}`))
    .filter(file => file.startsWith('public/') || file.startsWith('src/ui/magazine/fonts/') || file.endsWith('.webp'));
  expect(missing(files)).toEqual([]);
});

it('credits every library the game is built with', () => {
  const sources = readdirSync('src', { recursive: true, withFileTypes: true }).filter(file => file.isFile() && file.name.endsWith('.ts') && !/test|bench/i.test(file.name));
  const imports = sources.flatMap(file => [...readFileSync(`${file.parentPath}/${file.name}`, 'utf8').matchAll(/(?:from |import\()'([a-z@][^'\s]*)'/g)].map(([, path]) => path.split('/', path.startsWith('@') ? 2 : 1).join('/')));
  // three brings meshoptimizer's decoder along.
  const names = new Set([...imports.filter(name => !name.startsWith('node:')), 'meshoptimizer']);
  expect([...names].filter(name => !entries.some(entry => entry.files.some(file => file.startsWith(`node_modules/${name}/LICENSE`))))).toEqual([]);
});

it('credits both scans packed into the Canyon sand texture', () => {
  const scans = entries.filter(entry => entry.files.includes('src/scene/water/textures/canyon-sand-detail.webp'));
  expect(scans.map(scan => scan.page)).toEqual(['https://polyhaven.com/a/sand_03', 'https://ambientcg.com/view?id=Ground061']);
});

it('reports new files even beside credited files of the same kind', () => {
  const added = ['public/music/new.m4a', 'public/assets/medao/wood-3k.jpg', 'public/assets/surfers/new/surfer6.glb', 'src/ui/magazine/fonts/new.woff2'];
  expect(missing(added)).toEqual(added);
});

it('names the maker, licence and both destinations for every work', () => {
  for (const entry of entries) {
    for (const value of [entry.title, entry.maker, entry.licence]) expect(value.trim()).not.toBe('');
    for (const url of [entry.licenceUrl, entry.page]) expect(new URL(url).protocol, entry.title).toBe('https:');
    expect(entry.files.length).toBeGreaterThan(0);
  }
});
