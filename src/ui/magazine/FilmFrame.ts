import type { SurfChoice } from '../SurfScreen';

/** The still, and the film if there is one, of a break in the light of an hour: that hour's own, else midday's. */
export function filmFor({ spot, conditions }: SurfChoice, stills: readonly string[]): string {
  const own = `${spot}-${conditions.time}`;
  return stills.includes(own) ? own : `${spot}-midday`;
}

const GLIDE = { duration: 700, easing: 'cubic-bezier(.3, .7, .1, 1)' };

/**
 * The frame with the film (`#frame`, index.html). It belongs to no page: it stands in #app beside them, so the film runs on while they change, and only its
 * place on the grid is another. Which files there are is written on it. A still comes first; its film is fetched when it is first let run, one at a time.
 */
export class FilmFrame {
  private runs = false;
  private glide?: Animation;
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
    this.root.dataset.shows = name;
    const still = this.layer('img', name);
    void still.decode().catch(() => undefined).then(() => { if (this.root.dataset.shows === name) this.turnOn(still); });
    this.play();
  }

  /** Whether the film may run: not while the game needs the line and the card for itself, nor behind a ride. */
  show(runs: boolean, still = false): void {
    if (runs === this.runs) return;
    this.runs = runs;
    this.play();
    if (still) this.visibleFilm?.classList.remove('is-on');
  }

  private get visibleFilm(): HTMLVideoElement | null {
    return this.root.querySelector('video.is-on');
  }

  /** A film is there and can be seen, not only a still. */
  get running(): boolean {
    return this.runs && this.visibleFilm !== null;
  }

  /** A paused film can still show its last picture. Only playback matters for the graphics test. */
  get playing(): boolean {
    return this.runs && this.visibleFilm?.paused === false;
  }

  private play(): void {
    const name = this.root.dataset.shows!, runs = this.runs && this.films.includes(name) && !this.calm();
    for (const film of this.root.querySelectorAll('video')) if (!runs || film.dataset.film !== name) film.pause();
    if (!runs) return;
    const film = this.layer('video', name);
    // It comes over the still with its first picture. Can't it be fetched or played, the still stays.
    film.play().then(() => { if (this.root.dataset.shows === name) this.turnOn(film); }, () => undefined);
  }

  private layer<K extends 'img' | 'video'>(tag: K, name: string): HTMLElementTagNameMap[K] {
    const there = [...this.root.querySelectorAll(tag)].find((one) => one.dataset.film === name);
    if (there) return there;
    const made = document.createElement(tag);
    made.dataset.film = name;
    if (made instanceof HTMLVideoElement) Object.assign(made, { muted: true, loop: true, playsInline: true });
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
