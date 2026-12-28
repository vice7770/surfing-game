import { readdirSync, statSync } from 'node:fs';

/** The game's own folder, wherever the command is started. */
const PUBLIC = new URL('./public/', import.meta.url);

/** The sizes of the surfers and the skies, bytes, by the path the page asks for: what the menu's line counts (`src/scene/filesHere.ts`). */
export function fileBytes(): Record<string, number> {
  const files = ['surfers', 'surfers/new', 'skies'].flatMap((folder) => readdirSync(new URL(`assets/${folder}`, PUBLIC)).map((name) => `assets/${folder}/${name}`));
  return Object.fromEntries(files.filter((file) => /\.(glb|hdr|jpg)$/.test(file)).map((file) => [file, statSync(new URL(file, PUBLIC)).size]));
}
