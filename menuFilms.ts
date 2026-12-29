import { existsSync } from 'node:fs';

/**
 * The films behind the menus, one for each break and hour: this is the one list. The film of a name is `public/films/<name>.mp4`, its still `<name>.webp`.
 * `docs/style/films/README.md` says how they are made.
 */
export const MENU_FILMS = ['canyon-dawn', 'canyon-midday', 'canyon-sunset', 'pool-dawn', 'pool-midday', 'pool-sunset'] as const;

/** More films of an hour. They take turns with its first one, whose still is the hour's (`filmAfter`, src/ui/magazine/FilmFrame.ts). */
export const LATER_FILMS = ['canyon-dawn-2', 'canyon-midday-2', 'canyon-sunset-2'] as const;

/**
 * The names whose files are there. The build writes them on `#frame` (index.html), so to add a film is to add its two files and to build again, and the page never
 * asks for one that is missing: without its film a break and hour shows its still, and without a still the film of midday (`filmFor`, src/ui/magazine/FilmFrame.ts).
 */
export function menuFilms(there = (file: string) => existsSync(new URL(`./public/films/${file}`, import.meta.url))) {
  const stills = MENU_FILMS.filter((name) => there(`${name}.webp`));
  const films = stills.filter((name) => there(`${name}.mp4`)), later = LATER_FILMS.filter((name) => there(`${name}.mp4`) && films.some((first) => name.startsWith(`${first}-`)));
  return { stills, films: [...films, ...later] };
}
