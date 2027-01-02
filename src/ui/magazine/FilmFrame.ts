import type { SurfChoice } from '../SurfScreen';
import { FilmRound, orderFrom, type Scene } from './filmRound';
import type { FilmStore } from './filmStore';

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

/** The break and the hour a film belongs to: `canyon-dawn-2` to `canyon-dawn`. */
const seaOf = (film: string) => film.replace(/-\d$/, '');

/** So long a picture stands, ms (the owner, 1 January 2027). */
const PICTURE_MS = 5000;
/** One scene fades into the next: a little more than in home.css, ms. */
const FADE_MS = 1050;
/** So many pictures come while the game's own files are still on their way; the others, and the sharp ones, after them. */
const FIRST_PICTURES = 4;
/** No more films than these lie ready that nobody has seen yet: who opens the page for a moment doesn't load them all. */
const AHEAD = 2;
/** A film whose line broke is asked for again after this long, and then after twice that; the third time it is left, ms. */
const AGAIN_MS = 10_000;
/** So long the pictures wait for what fetches the films, ms. */
const LATE_MS = 1000;
/** So long the browser may take to draw a picture that has loaded: it can forget one asked for while nobody looks, ms. */
const DRAWN_MS = 1500;
/** From so many lines on (of the screen, in its own pixels) the sharp files are worth their size; the others have 1080. */
const SHARP_FROM = 1200;

/** The store's own name among what has failed. */
const STORE = 'store';

const GLIDE = { duration: 700, easing: 'cubic-bezier(.3, .7, .1, 1)' };

/**
 * The frame with the film (`#frame`, index.html). It belongs to no page: it stands in #app beside them, so the film runs on while they change, and only its
 * place on the grid is another. Which files there are is written on it.
 *
 * On the main menu the nine scenes take turns (`FilmRound`), each a picture for five seconds until its film is there. On a page where a break and an hour are
 * chosen stands that sea, its picture and then its film; on any other page the sea that is on. The game goes first: films are fetched only when its own files
 * are there (`show`), and every load stops while it needs the line (`wait`). Only what is on the screen is in the page; a film that has ended gives its memory back.
 */
export class FilmFrame {
  /** Told when another scene comes on. */
  onSea?: () => void;
  private runs = false;
  private menu = true;
  private still: boolean;
  private waits = false;
  /** Only the sea of a choice, or the one that is on: no page but the main menu lets the scenes take turns. */
  private held = false;
  private glide?: Animation;
  /** The scene on the screen. */
  private on: Scene;
  private layer: HTMLElement;
  /** When it came on, for its five seconds and for the end of its fade. */
  private since = performance.now();
  private clock?: ReturnType<typeof setTimeout>;
  /** The change of scene under way; another one ends it. */
  private change?: symbol;
  private attempt?: Promise<void>;
  private round: FilmRound;
  /** Who fetches the films and keeps them. It comes after the game's own files (`fetchStore`); until then, and without it, the pictures go on alone. */
  private store?: FilmStore;
  private storing?: Promise<void>;
  private readonly pictures = new Map<string, { image: HTMLImageElement; sharp: boolean; ready: boolean }>();
  private readonly seen = new Set<string>();
  private readonly failed = new Map<string, { times: number; until: number }>();
  /** No films at all: a player who saves data, or a line too slow for them. */
  private sparing = false;
  /** Pictures on their way. */
  private readonly coming = new Set<HTMLImageElement>();
  private sharp?: boolean;
  private fetching = false;
  /** Every wait that still runs, and the page's events: `dispose` ends them. */
  private readonly waiting = new Set<ReturnType<typeof setTimeout>>();
  private readonly ear = new AbortController();
  private gone = false;
  private readonly stills: readonly string[];
  private readonly films: readonly string[];
  private readonly sharps: readonly string[];

  /** `calm`: less motion. Then there is one picture and no film, and the frame is at its place at once. */
  constructor(readonly root: HTMLElement, private readonly calm: () => boolean) {
    this.still = calm();
    const names = (said?: string) => said?.split(' ').filter(Boolean) ?? [];
    this.stills = names(root.dataset.stills);
    this.films = names(root.dataset.films);
    this.sharps = names(root.dataset.sharp);
    this.on = { name: root.dataset.shows!, film: false };
    this.round = new FilmRound(orderFrom(this.on.name, this.stills));
    this.round.saw(this.on);
    const first = this.layer = root.querySelector('img')!;
    if (first) this.pictures.set(this.on.name, { image: first as HTMLImageElement, sharp: false, ready: true });
    const net = (navigator as { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
    this.sparing = net?.saveData === true || /2g|3g/.test(net?.effectiveType ?? '');
    document.addEventListener('visibilitychange', () => this.settle(), { signal: this.ear.signal });
    void this.fetch();
  }

  /** The frame is taken away: nothing of it happens any more, and no film keeps its memory. */
  dispose(): void {
    this.gone = true;
    this.change = undefined;
    for (const wait of this.waiting) clearTimeout(wait);
    this.waiting.clear();
    this.clock = undefined;
    this.ear.abort();
    this.store?.dispose();
    for (const image of this.coming) image.src = '';
  }

  /** `then` after so long, unless the frame is gone by then. */
  private later(then: () => void, ms: number): ReturnType<typeof setTimeout> {
    const wait = setTimeout(() => { this.waiting.delete(wait); then(); }, ms);
    this.waiting.add(wait);
    return wait;
  }

  private sleep(ms: number): Promise<void> {
    return new Promise((done) => { this.later(done, ms); });
  }

  /**
   * The picture can be shown: the browser has drawn it, or it has loaded and the browser never says so. One that hangs for `AGAIN_MS` fails with `AGAIN_MS`:
   * not `LATE_MS`, in which a slow line doesn't bring a sharp one (350 kB).
   */
  private drawn(image: HTMLImageElement): Promise<void> {
    return new Promise((done, fail) => {
      const end = performance.now() + AGAIN_MS, look = () => { this.later(() => image.complete && image.naturalWidth ? done() : performance.now() < end ? look() : fail(AGAIN_MS), DRAWN_MS); };
      image.decode().then(done, fail);
      look();
    });
  }

  /** The scene on the screen no longer has an end set. */
  private stopClock(): void {
    if (this.clock === undefined) return;
    clearTimeout(this.clock);
    this.waiting.delete(this.clock);
    this.clock = undefined;
  }

  /** The sea of this choice. The one before it stays until the new picture is there. */
  sea(choice: SurfChoice): void {
    const name = filmFor(choice, this.stills);
    this.round = new FilmRound(orderFrom(name, this.stills));
    this.round.saw(this.on);
    if (seaOf(this.on.name) === name && !this.change) return;
    this.root.dataset.shows = name;
    void this.turn({ name, film: false });
  }

  /** `held`: a page that stays with one sea, this choice's if it has one of its own. */
  hold(held: boolean): void {
    if (held === this.held) return;
    this.held = held;
    this.settle();
  }

  /** The game needs the line for itself: a ride is on its way. */
  wait(waits: boolean): void {
    this.waits = waits;
    this.settle();
  }

  /** Whether films may run: not while the game needs the line and the card for itself. `menu`: whether the menus stand at all. `still`: one picture and nothing else. */
  show(runs: boolean, still = false, menu = runs): void {
    const left = this.menu && !menu;
    this.still = still || this.calm();
    this.runs = runs && !this.still;
    this.menu = menu;
    // Behind a ride no film keeps its memory. The scene fades first.
    if (left) void this.sleep(FADE_MS).then(() => { if (!this.menu) void this.turn({ name: this.on.name, film: false }); });
    this.settle();
  }

  /** The break on the screen. */
  get spot(): string { return this.on.name.split('-')[0]; }

  /** The breaks of all scenes. */
  get spots(): string[] { return [...new Set([this.on.name, ...this.stills].map((name) => name.split('-')[0]))]; }

  /** A film is seen, and it moves. */
  get running(): boolean {
    const film = this.film;
    return this.runs && !this.attempt && !!film && !film.paused && !film.error;
  }

  /** Something is going on: a film, or the pictures that take turns, or one scene gives way to the next. */
  get alive(): boolean {
    const { film } = this;
    if (this.still || !this.awake) return false;
    return film ? !film.error && (!film.paused || film.ended) : this.clock !== undefined || this.change !== undefined;
  }

  private get film(): HTMLVideoElement | undefined {
    return this.on.film ? this.layer as HTMLVideoElement : undefined;
  }

  private get awake(): boolean {
    return !this.gone && this.menu && !document.hidden;
  }

  /** After every change of what may be: the film moves or rests, the picture's time runs or not, and the line brings what is wanted now. */
  private settle(): void {
    if (this.gone) return;
    this.stopClock();
    const { film } = this;
    if (film) {
      if (this.still && !this.change) void this.turn({ name: this.on.name, film: false });
      else if (!this.runs || !this.awake) film.pause();
      else if (film.paused && !film.ended) this.play(film);
      film.loop = this.held && this.after() === undefined;
    } else if (!this.still && this.awake && !this.change) {
      const since = performance.now() - this.since;
      if (!this.held) this.clock = this.later(() => this.next(), Math.max(0, PICTURE_MS - since));
      // The sea's own film comes as soon as it can, but not into the picture's fade.
      else if (this.runs && this.after()) this.clock = this.later(() => this.next(), Math.max(0, FADE_MS - since));
    }
    const wanted = this.held && this.runs ? this.wantedFilm() : undefined;
    if (!this.awake || this.waits || !this.runs || (wanted !== undefined && this.store?.loading !== wanted)) this.store?.stop();
    if (this.stopped) for (const image of this.coming) image.src = '';
    void this.fetch();
  }

  /** The game needs the line, or nobody looks. */
  private get stopped(): boolean { return this.waits || !this.awake; }

  private play(film: HTMLVideoElement): void {
    const attempt = this.attempt = film.play();
    const over = () => { if (this.attempt === attempt) this.attempt = undefined; };
    attempt.then(over, over);
  }

  /** It has failed and is not asked for again yet. */
  private rests(name: string): boolean { return (this.failed.get(name)?.until ?? 0) > performance.now(); }

  private there = (name: string): boolean => this.runs && !this.sparing && this.store?.has(name) === true && !this.rests(name);

  /** What follows on a page that stays with one sea: its film, and then its next one, where there is another. */
  private after(): Scene | undefined {
    const sea = seaOf(this.on.name), films = this.films.filter(this.there);
    const name = this.on.film ? filmAfter(this.on.name, sea, films) : films.includes(this.on.name) ? this.on.name : films.find((one) => seaOf(one) === sea);
    return name === undefined || (this.on.film && name === this.on.name) || !films.includes(name) ? undefined : { name, film: true };
  }

  /** The scene is over. */
  private next(): void {
    this.clock = undefined;
    const next = this.held ? this.after() : this.round.next(this.on, (name) => this.pictures.get(name)?.ready === true, this.there);
    if (next) void this.turn(next);
    // Alone: the film once more, the picture for another while.
    else if (this.film) { this.film.currentTime = 0; this.settle(); }
    else { this.since = performance.now(); this.settle(); }
  }

  /** To another scene. What is on stays until the new one can be seen. */
  private async turn(to: Scene): Promise<void> {
    if (this.gone) return;
    const change = this.change = Symbol();
    this.stopClock();
    const made = await (to.film ? this.moving(to.name) : this.picture(to.name));
    if (this.change !== change) {
      if (to.film && made) this.letGo(made);
      return;
    }
    this.change = undefined;
    if (!made) {
      if (to.film) this.blame(to.name);
      this.settle();
      if (!this.clock && this.film?.ended) this.next();
      return;
    }
    const same = to.name === this.on.name && made !== this.layer;
    this.on = to;
    this.layer = made;
    this.since = performance.now();
    this.seen.add(`${to.film ? 'film' : 'picture'} ${to.name}`);
    this.round.saw(to);
    this.root.dataset.shows = seaOf(to.name);
    // A picture is the first moment of its film: it starts to move and nothing fades.
    made.classList.toggle('is-same', same && to.film);
    // Its look before, so that it fades in.
    void made.offsetWidth;
    for (const each of this.root.children) each.classList.toggle('is-on', each === made);
    this.later(() => this.clear(), FADE_MS);
    this.onSea?.();
    this.settle();
  }

  /** Only what is on the screen stays in the page. */
  private clear(): void {
    for (const each of [...this.root.children]) if (!each.classList.contains('is-on') && !('coming' in (each as HTMLElement).dataset)) this.letGo(each as HTMLElement);
  }

  private letGo(layer: HTMLElement): void {
    this.store?.close(layer);
    layer.remove();
  }

  /** The picture of a scene, drawn and in the page, not seen yet. */
  private async picture(name: string): Promise<HTMLElement | undefined> {
    const known = this.pictures.get(name) ?? this.ask(name, false);
    await this.drawn(known.image).then(() => { known.ready = true; }, () => { if (this.pictures.get(name) === known) this.pictures.delete(name); });
    // A sharp one may have come meanwhile.
    const { image } = this.pictures.get(name) ?? known;
    if (image !== this.layer) this.root.append(image);
    return image;
  }

  /** The film of a scene: in the page, moving, its first picture drawn, not seen yet. */
  private async moving(name: string): Promise<HTMLElement | undefined> {
    const film = await this.store?.film(name);
    if (!film) return undefined;
    film.dataset.film = name;
    film.dataset.coming = '';
    film.onended = () => { if (this.layer === film) this.next(); };
    film.onerror = () => {
      // A browser that had promised to play the sharp one gets the other.
      void this.store?.drop(name, true);
      if (this.layer !== film) return;
      this.blame(name);
      void this.turn({ name, film: false });
    };
    this.root.append(film);
    const seen = await this.store!.start(film, (ms) => this.sleep(ms));
    delete film.dataset.coming;
    if (seen) return film;
    this.letGo(film);
    return undefined;
  }

  /** It could not be had or shown. */
  private blame(name: string): void {
    const times = (this.failed.get(name)?.times ?? 0) + 1, wait = times > 2 ? Infinity : AGAIN_MS * times;
    this.failed.set(name, { times, until: performance.now() + wait });
    if (wait < Infinity) this.later(() => this.settle(), wait);
  }

  /** One picture on its way. */
  private ask(name: string, sharp: boolean): { image: HTMLImageElement; sharp: boolean; ready: boolean } {
    const image = Object.assign(document.createElement('img'), { alt: '', fetchPriority: 'low', src: sharp ? `films/sharp/${name}.avif` : `films/${name}.webp` });
    image.dataset.film = name;
    const made = { image, sharp, ready: false };
    if (!sharp || !this.pictures.has(name)) this.pictures.set(name, made);
    return made;
  }

  /** Brings the picture, and puts a sharp one in the place of the same moment's small one. */
  private async bring(name: string, sharp: boolean): Promise<void> {
    const before = this.pictures.get(name), made = this.ask(name, sharp);
    this.coming.add(made.image);
    try {
      await this.drawn(made.image);
    } catch (why) {
      if (this.pictures.get(name) === made) this.pictures.delete(name);
      if (why === AGAIN_MS && !this.stopped) {
        // The line goes on with the next one. A scene that waits for this picture keeps it.
        if (!this.change) made.image.src = '';
        this.blame(`late ${name}`);
        return;
      }
      // A browser that can't read the sharp kind keeps the small one.
      if (sharp && !this.stopped) this.failed.set(`picture ${name}`, { times: 1, until: Infinity });
      if (sharp && !before?.ready && !this.stopped) await this.bring(name, false);
      return;
    } finally {
      this.coming.delete(made.image);
    }
    if (this.gone) return;
    made.ready = true;
    this.pictures.set(name, made);
    if (before && this.layer === before.image) await this.sleep(Math.max(0, FADE_MS - (performance.now() - this.since)));
    if (before && this.layer === before.image && !this.change) {
      // The same moment, sharp, fades in over it.
      this.root.append(made.image);
      void made.image.offsetWidth;
      this.layer = made.image;
      for (const each of this.root.children) each.classList.toggle('is-on', each === made.image);
      this.later(() => this.clear(), FADE_MS);
    }
    if (!this.change && !this.clock) this.settle();
  }

  /** What the line brings now, one after the other, until nothing is wanted or the game needs the line. */
  private async fetch(): Promise<void> {
    if (this.fetching) return;
    this.fetching = true;
    try {
      // The first four, small ones, each one scene ahead: together they would hold the game up.
      const bare = this.runs || this.stopped || this.still ? [] : this.round.order.slice(0, Math.min(FIRST_PICTURES, this.round.order.indexOf(this.on.name) + 2)).filter((name) => !this.pictures.has(name));
      await Promise.all(bare.map((name) => this.bring(name, false)));
      for (;;) {
        if (!this.runs || this.stopped) return;
        const sharp = this.wantsSharp();
        // A line that hangs holds no picture up.
        if (!this.store) await Promise.race([this.fetchStore(sharp), this.sleep(LATE_MS)]);
        if (!this.runs || this.stopped) return;
        const film = this.wantedFilm(), from = orderFrom(this.on.name, this.stills);
        const better = (name: string) => !this.rests(`late ${name}`) && (!this.pictures.get(name)?.ready || (sharp && this.sharps.includes(name) && !this.pictures.get(name)!.sharp && !this.failed.has(`picture ${name}`)));
        const picture = from.find(better);
        // The sea the player has chosen comes before all others.
        if (picture !== undefined && !(film !== undefined && this.held && picture !== this.on.name)) { await this.bring(picture, sharp && this.sharps.includes(picture) && !this.failed.has(`picture ${picture}`)); continue; }
        if (film === undefined || !this.store) return;
        const came = await this.store.load(film);
        if (came === 'slow') { this.sparing = true; return; }
        if (came === 'missing') this.failed.set(film, { times: 3, until: Infinity });
        if (came === 'broken') this.blame(film);
        if (came === 'there') { this.failed.delete(film); this.settle(); }
      }
    } finally {
      this.fetching = false;
    }
  }

  /** The film to fetch next. */
  private wantedFilm(): string | undefined {
    const { store } = this;
    if (this.sparing || !store) return undefined;
    const may = (name: string) => this.films.includes(name) && !store.has(name) && !this.rests(name);
    if (this.held) return this.films.filter((name) => seaOf(name) === seaOf(this.on.name)).find(may);
    if (this.films.filter((name) => store.has(name) && !this.seen.has(`film ${name}`)).length >= AHEAD) return undefined;
    const next = orderFrom(this.on.name, this.stills).filter(may);
    return next.find((name) => store.half(name)) ?? next[0];
  }

  /** The films' store, by itself so that the page's first script stays small (`menuBundle.test.ts`). If it can't be had it is asked for again twice, like a film. */
  private fetchStore(sharp: boolean): Promise<void> | undefined {
    if (this.sparing || this.rests(STORE)) return undefined;
    return this.storing ??= import('./filmStore').then(({ openStore }) => openStore(this.films, sharp ? this.sharps : [], this.root.dataset.version ?? '')).then((store) => {
      if (this.gone) return;
      this.store = store;
      this.settle();
    }, () => { this.storing = undefined; if (!this.gone) this.blame(STORE); });
  }

  /** Whether this screen shows more than the small files have. Found out once. */
  private wantsSharp(): boolean {
    return this.sharp ??= this.sharps.length > 0 && !this.sparing && Math.max(innerHeight, innerWidth * 9 / 16) * devicePixelRatio > SHARP_FROM;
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
