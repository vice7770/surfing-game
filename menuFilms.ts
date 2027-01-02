import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync } from 'node:fs';

/**
 * The films behind the menus, one for each break and hour: this is the one list. The film of a name is `public/films/<name>.mp4`, its still `<name>.webp`; for
 * a large screen there are both again, sharp: `public/films/sharp/<name>.mp4` and `<name>.avif`. `docs/style/films/README.md` says how they are made.
 */
export const MENU_FILMS = ['canyon-dawn', 'canyon-midday', 'canyon-sunset', 'pool-dawn', 'pool-midday', 'pool-sunset'] as const;

/** More films of an hour. On the main menu each is a scene of its own; on the page of its break it takes turns with the hour's first one (src/ui/magazine/FilmFrame.ts). */
export const LATER_FILMS = ['canyon-dawn-2', 'canyon-midday-2', 'canyon-sunset-2', 'canyon-midday-3', 'canyon-sunset-3', 'canyon-sunset-4', 'canyon-sunset-5'] as const;

const FOLDER = new URL('./public/films/', import.meta.url);

/**
 * The names whose files are there. The build writes them on `#frame` (index.html), so to add a film is to add its files and to build again, and the page never
 * asks for one that is missing: without its film a break and hour shows its still, and without a still the film of midday (`filmFor`, src/ui/magazine/FilmFrame.ts).
 */
export function menuFilms(there = (file: string) => existsSync(new URL(file, FOLDER))) {
  const first = MENU_FILMS.filter((name) => there(`${name}.webp`)), moving = first.filter((name) => there(`${name}.mp4`));
  const later = LATER_FILMS.filter((name) => there(`${name}.webp`) && there(`${name}.mp4`) && moving.some((one) => name.startsWith(`${one}-`)));
  const stills = [...first, ...later], films = [...moving, ...later];
  return { stills, films, sharp: films.filter((name) => there(`sharp/${name}.mp4`) && there(`sharp/${name}.avif`)) };
}

/** The number of this set of films: another one when a film changes. A browser keeps the films it has fetched under it (src/ui/magazine/filmStore.ts). */
export function filmsVersion(): string {
  const all = createHash('sha256');
  for (const folder of [FOLDER, new URL('sharp/', FOLDER)]) {
    if (existsSync(folder)) for (const file of readdirSync(folder).filter((name) => name.endsWith('.mp4')).sort()) all.update(file).update(readFileSync(new URL(file, folder)));
  }
  return all.digest('hex').slice(0, 8);
}
