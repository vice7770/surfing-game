import type { SurfChoice } from '../SurfScreen';

/** The still, and the film if there is one, of a break in the light of an hour: that hour's own, else midday's. */
export function filmFor({ spot, conditions }: SurfChoice, stills: readonly string[]): string {
  const own = `${spot}-${conditions.time}`;
  return stills.includes(own) ? own : `${spot}-midday`;
}

/** The film after `film` for the sea `name`: an hour can have more than one (`canyon-dawn`, `canyon-dawn-2`), and they take turns. */
export function filmAfter(film: string, name: string, films: readonly string[]): string {
  const own = films.filter((one) => one === name || one.startsWith(`${name}-`)).sort();
  return own[(own.indexOf(film) + 1) % own.length] ?? name;
}

const GLIDE = { duration: 700, easing: 'cubic-bezier(.3, .7, .1, 1)' };

/**
 * The frame with the film (`#frame`, index.html). It belongs to no page: it stands in #app beside them, so the film runs on while they change, and only its
 * place on the grid is another. Which files there are is written on it. A still comes first; its film is fetched when it is first let run, one at a time.
 * Where an hour has several films they take turns: the next is fetched and faded in when one has ended.
 */
export class FilmFrame {
  private runs = false;
  private attempt?: Promise<void>;
  private glide?: Animation;
  /** A later film of the hour, where one is on or to come. */
  private later?: string;
  private readonly stills: readonly string[];
  private readonly films: readonly string[];

  /** `calm`: less motion. Then there is no film, and the frame is at its place at once. */
  constructor(readonly root: HTMLElement, private readonly calm: () => boolean) {
    this.stills = root.dataset.stills!.split(' ');
    this.films = root.dataset.films!.split(' ');
  }

  /** The sea of this choice. The one before it stays until the new still is there. */
  sea(choice: SurfChoice): void {
    const name = filmFor(choice, this.stills);
    if (name === this.root.dataset.shows) return;
    this.later = undefined;
    this.root.dataset.shows = name;
    const still = this.layer('img', name);
    void still.decode().catch(() => undefined).then(() => { if (this.root.dataset.shows === name) this.turnOn(still); });
    this.play();
  }

  /** Whether the film may run: not while the game needs the line and the card for itself, nor behind a ride. */
  show(runs: boolean, still = false): void {
    if (this.calm()) still = true;
    if (still) {
      runs = false;
      this.visibleFilm?.classList.remove('is-on');
      // A later film of the hour has no still under it.
      if (this.later) this.layer('img', this.root.dataset.shows!).classList.add('is-on');
    }
    if (runs === this.runs && (!runs || this.attempt || this.running)) return;
    this.runs = runs;
    this.play();
  }

  /** The one of the sea's films that is on, or is to come. */
  private get film(): string { return this.later ?? this.root.dataset.shows!; }

  private get visibleFilm(): HTMLVideoElement | null {
    return this.root.querySelector('video.is-on');
  }

  /** The film of this break and hour is seen, and it moves. */
  get running(): boolean {
    const film = this.visibleFilm;
    return this.runs && !this.attempt && !!film && film.dataset.film === this.film && !film.paused && !film.error;
  }

  private play(): void {
    this.attempt = undefined;
    const name = this.film, runs = this.runs && this.films.includes(name);
    for (const film of this.root.querySelectorAll('video')) if (!runs || film.dataset.film !== name) film.pause();
    if (!runs) return;
    const film = this.layer('video', name);
    if (film.error) film.load();
    // A previous play can settle after a stop, a retry or a change of break.
    const attempt = this.attempt = film.play();
    attempt.then(() => {
      if (this.attempt !== attempt) return;
      this.attempt = undefined;
      this.turnOn(film);
    }, () => {
      if (this.attempt !== attempt) return;
      this.attempt = undefined;
      film.classList.remove('is-on');
    });
  }

  private layer<K extends 'img' | 'video'>(tag: K, name: string): HTMLElementTagNameMap[K] {
    const there = [...this.root.querySelectorAll(tag)].find((one) => one.dataset.film === name);
    if (there) return there;
    const made = document.createElement(tag);
    made.dataset.film = name;
    if (made instanceof HTMLVideoElement) {
      const next = filmAfter(name, this.root.dataset.shows!, this.films);
      Object.assign(made, { muted: true, loop: next === name, playsInline: true });
      made.onended = () => { if (this.film === name) { this.later = next; this.play(); } };
      // The next one is fetched while this one still runs.
      if (next !== name) made.ontimeupdate = () => { if (made.duration - made.currentTime < 5) this.layer('video', next).preload = 'auto'; };
    }
    made.src = `films/${name}.${tag === 'img' ? 'webp' : 'mp4'}`;
    this.root.append(made);
    return made;
  }

  private turnOn(layer: HTMLElement): void {
    // Its look before, so that it fades in.
    void layer.offsetWidth;
    for (const each of this.root.children) each.classList.toggle('is-on', (each as HTMLElement).dataset.film === layer.dataset.film && (each === layer || each.classList.contains('is-on')));
  }

  /** Does `change` (another page, the rest), and lets the frame glide from where it was to where it is then. */
  move(change: () => void): void {
    const { root } = this, place = () => { const { left, top, width, height } = root.getBoundingClientRect(); return { left: `${left}px`, top: `${top}px`, width: `${width}px`, height: `${height}px` }; };
    const from = place();
    this.glide?.cancel();
    root.style.position = '';
    change();
    const to = place();
    if (this.calm() || JSON.stringify(from) === JSON.stringify(to)) return;
    // The grid keeps its place free meanwhile.
    root.style.position = 'fixed';
    const free = { inset: 'auto', minHeight: '0' }, glide = root.animate([{ ...free, ...from }, { ...free, ...to }], GLIDE);
    this.glide = glide;
    glide.onfinish = () => { if (this.glide === glide) root.style.position = ''; };
  }
}
