import { existsSync } from 'node:fs';

/**
 * The films behind the menus, one for each break and hour: this is the one list. The film of a name is `public/films/<name>.mp4`, its still `<name>.webp`.
 * `docs/style/films/README.md` says how they are made.
 */
export const MENU_FILMS = ['canyon-dawn', 'canyon-midday', 'canyon-sunset', 'pool-dawn', 'pool-midday', 'pool-sunset'] as const;

/**
 * The names whose files are there. The build writes them on `#frame` (index.html), so to add a film is to add its two files and to build again, and the page never
 * asks for one that is missing: without its film a break and hour shows its still, and without a still the film of midday (`filmFor`, src/ui/magazine/FilmFrame.ts).
 */
export function menuFilms(there = (file: string) => existsSync(new URL(`./public/films/${file}`, import.meta.url))) {
  const stills = MENU_FILMS.filter((name) => there(`${name}.webp`));
  return { stills, films: stills.filter((name) => there(`${name}.mp4`)) };
}
