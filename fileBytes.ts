import { readdirSync, statSync } from 'node:fs';

/** The sizes of the surfers and the skies, bytes, by the path the page asks for: what the menu's line counts (`src/scene/filesHere.ts`). */
export function fileBytes(): Record<string, number> {
  const files = ['surfers', 'surfers/new', 'skies'].flatMap((folder) => readdirSync(`public/assets/${folder}`).map((name) => `assets/${folder}/${name}`));
  return Object.fromEntries(files.filter((file) => /\.(glb|hdr|jpg)$/.test(file)).map((file) => [file, statSync(`public/${file}`).size]));
}
