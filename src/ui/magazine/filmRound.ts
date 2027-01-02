/** One scene of the lobby: a break in the light of an hour, as its picture or as its film. */
export interface Scene { readonly name: string; readonly film: boolean }

/** The scenes in their order. Two beside each other are never the same break at the same hour, also where the last meets the first; `canyon-sunset-4` and `-5`, two rides on one wave, stand far apart. */
const ORDER = ['canyon-midday', 'pool-sunset', 'canyon-sunset-4', 'canyon-dawn', 'canyon-midday-2', 'pool-dawn', 'canyon-sunset', 'canyon-dawn-2', 'canyon-sunset-5', 'pool-midday', 'canyon-sunset-3', 'canyon-midday-3', 'canyon-sunset-2'];

/** The order for those that are there, from `first` on. A name the order doesn't know comes last. */
export function orderFrom(first: string, names: readonly string[]): string[] {
  const all = [...ORDER.filter((name) => names.includes(name)), ...names.filter((name) => !ORDER.includes(name))], at = Math.max(0, all.indexOf(first));
  return [...all.slice(at), ...all.slice(0, at)];
}

/**
 * What the main menu shows next (the owner, 1 January 2027): a film that is there and that this round has not shown yet; else the next picture; none left: from
 * the first again. So with every film there only films run.
 */
export class FilmRound {
  private readonly films = new Set<string>();
  private readonly pictures = new Set<string>();

  constructor(readonly order: readonly string[]) {}

  /** This scene is on. */
  saw({ name, film }: Scene): void {
    (film ? this.films : this.pictures).add(name);
  }

  /** The scene after `now`, of the pictures and films that are there. None: nothing else is. */
  next(now: Scene, pictures: (name: string) => boolean, films: (name: string) => boolean): Scene | undefined {
    const found = this.left(now, pictures, films);
    if (found) return found;
    this.films.clear();
    this.pictures.clear();
    return this.left(now, pictures, films);
  }

  private left(now: Scene, pictures: (name: string) => boolean, films: (name: string) => boolean): Scene | undefined {
    const film = (name: string) => films(name) && !this.films.has(name) && !(now.film && name === now.name);
    // The picture on the screen starts to move, where its own film is the one that came.
    const name = film(now.name) ? now.name : this.order.find(film);
    if (name) return { name, film: true };
    const picture = this.order.find((one) => one !== now.name && pictures(one) && !this.pictures.has(one) && !this.films.has(one));
    return picture === undefined ? undefined : { name: picture, film: false };
  }
}
