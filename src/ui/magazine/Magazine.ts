import type { ScreenId } from '../ScreenStack';
import type { SurfChoice } from '../SurfScreen';
import { el } from '../dom';
import { nameOf, type SongName } from '../songLine';
import { t, type StringKey } from '../strings';
import type { Direction } from '../spatialNav';
import { FilmFrame } from './FilmFrame';
import { nextWord } from './nextWord';

/** The screens that have a page of their own in the magazine. Any other stands whole in the game's old look, over the film. */
const PAGES: ReadonlySet<ScreenId> = new Set(['menu', 'surf', 'surfer', 'settings', 'logbook', 'multiplayer', 'room', 'school']);

/** The papers beside the game's own picture, which stands still (pages.css, "beside the game"). They come in from the left, in a tall window from below, and the picture makes room. */
const SHEETS: ReadonlySet<ScreenId> = new Set(['pause', 'lesson', 'settings']);

/** So long the picture takes back to its place, ms: a little more than the way itself in pages.css. */
const LEAVE_MS = 240;

/** So long a new song's name stands in place of the film's caption, ms. */
const NAME_MS = 6000;

/** Left alone this long on one of these, the page gives the film the whole window, ms. */
const REST_MS = 20_000;
const RESTS: ReadonlySet<string | undefined> = new Set<ScreenId>(['menu', 'surf']);

/** Where each picture of the strip has its surfer, across. */
const STRIP = [50, 50, 50, 54, 66, 82];

/**
 * The menus as a surf magazine (`menuLook=magazine`; docs/magazine-menus): the paper, the frame with the film, and the one yellow mark. The page says that it
 * is this look (`#app[data-look]`, index.html) before any script has come; without it nothing here is made. The looks are home.css and pages.css.
 */
export class Magazine {
  readonly frame: FilmFrame;
  /** On a break's page: to the other break, one step to the left or right. */
  turnWave?: () => void;
  private marked?: Element;
  /** Where the mark was put while the page's own first word slept: it goes there when that wakes, unless the player has moved it. */
  private waits?: Element;
  private pointer?: { x: number; y: number };
  private share?: number;
  private song?: HTMLElement;
  /** The sea the player has chosen. The film's can be another on the main menu. */
  private choice?: SurfChoice;
  /** The song that has begun, until its name has been seen. */
  private begun?: SongName;
  private named?: { root: HTMLElement; ends: ReturnType<typeof setTimeout> };
  /** Since the last touch while the film runs, ms. */
  private quiet = 0;
  /** The paper beside the game is on its way out. */
  private leaving?: ReturnType<typeof setTimeout>;
  /** What woke the page, until it is let go: a held key repeats, and a press of the mouse ends in a click. */
  private woke?: string;

  constructor(private readonly app: HTMLElement, private readonly ui: HTMLElement, private readonly options: {
    /** Less motion. */
    calm(): boolean;
    /** Puts the keyboard on the page's own first word. */
    focusDefault(): void;
    /** The song that plays, while there is one: it goes along from page to page. `begins` is told of every new one, and when the music stops. */
    song(begins: (song?: SongName) => void): HTMLElement;
  }) {
    this.frame = new FilmFrame(document.getElementById('frame')!, () => this.calm);
    this.frame.onSea = () => this.caption();
    this.marked = ui.querySelector('.is-focus') ?? undefined;
    // Before anyone else hears them.
    for (const type of ['keydown', 'keyup', 'pointerdown', 'click', 'wheel', 'pointermove']) window.addEventListener(type, (event) => this.touched(event), { capture: true, passive: false });
  }

  /** Whether it has a page for this screen, over the menu or over another scene. */
  has(id: ScreenId, base: ScreenId): boolean {
    return (base === 'menu' ? PAGES : SHEETS).has(id);
  }

  /** Whether one of its pages stands. */
  get stands(): boolean {
    return this.whole || this.beside;
  }

  /** A page that has the window, with the film. */
  private get whole(): boolean {
    return this.app.classList.contains('bl-app');
  }

  /** A paper beside the game. */
  private get beside(): boolean {
    return this.app.classList.contains('is-beside');
  }

  private get calm(): boolean {
    return this.options.calm() || matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  /** Turns to the page of this screen, or gives way to one of the old look or to the game (none): `change` puts it up. */
  turn(id: ScreenId | undefined, change: () => void): void {
    const sheet = id !== undefined && this.app.dataset.base !== 'menu' && SHEETS.has(id), own = id !== undefined && !sheet;
    clearTimeout(this.leaving);
    this.leaving = undefined;
    this.frame.move(() => {
      if (id !== 'surf' && id !== 'room') this.turnWave = undefined;
      change();
      // A paper in place of another stands there at once, unless that one went away.
      this.app.classList.toggle('is-coming', sheet && (!this.beside || this.app.classList.contains('is-leaving')));
      this.app.classList.toggle('is-beside', sheet);
      this.app.classList.remove('is-leaving');
      if (sheet) this.ui.querySelectorAll<HTMLElement>('.bl-sheet').forEach((paper) => this.lit(paper));
      this.app.classList.toggle('bl', own);
      this.app.classList.toggle('bl-app', own);
      // The main menu goes round the scenes. Where a break is chosen stands that one; any other page keeps what is on.
      this.frame.hold(id !== 'menu');
      if (id === 'surf' && this.choice) this.frame.sea(this.choice);
      if (own && this.app.dataset.blPage !== id) {
        this.app.dataset.blPage = id;
        this.app.scrollTop = 0;
        this.quiet = 0;
      }
    });
  }

  /** A paper of its own, outside the page: in the same light. */
  private lit(paper: HTMLElement): void {
    for (const name of ['paper', 'blLight']) if (this.app.dataset[name]) paper.dataset[name] = this.app.dataset[name];
  }

  /** Back to the game: the paper goes, the picture glides home, and then comes `then`. With less motion at once. */
  leave(then: () => void): void {
    if (this.leaving !== undefined) return;
    if (!this.beside || this.calm) {
      then();
      return;
    }
    this.app.classList.add('is-leaving');
    this.leaving = setTimeout(then, LEAVE_MS);
  }

  /** The loading card. Over a page of the magazine only its words stand there, and the film has the window; the card keeps that look while it fades. */
  wait(card: HTMLElement, shown: boolean): void {
    // An address that starts a ride has that look from the page's first moment (index.html).
    const own = this.whole || this.app.classList.contains('is-out');
    if (shown) {
      // From one ride to the next there is no film to show: the card is a sheet of paper then.
      card.classList.add('bl');
      card.classList.toggle('bl-out', own);
      this.lit(card);
    }
    this.away('is-out', shown && own);
    this.frame.wait(shown);
    if (!shown) this.name();
  }

  private away(why: 'is-out' | 'is-resting', on: boolean): void {
    if (this.app.classList.contains(why) !== on) this.frame.move(() => this.app.classList.toggle(why, on));
  }

  private get resting(): boolean {
    return this.app.classList.contains('is-resting');
  }

  /** A touch of any kind. True when it woke the page: then it does nothing else. */
  wake(): boolean {
    const was = this.resting;
    this.quiet = 0;
    this.away('is-resting', false);
    if (was) this.name();
    return was;
  }

  private touched(event: Event): void {
    const { type } = event, key = event instanceof KeyboardEvent ? event.code : undefined;
    if (type === 'pointermove') {
      const { clientX: x, clientY: y } = event as PointerEvent, before = this.pointer;
      this.pointer = { x, y };
      // A page that turned under a mouse at rest counts as no move.
      if (before && (before.x !== x || before.y !== y) && !this.wake()) this.point(event as PointerEvent);
      return;
    }
    let mine = false;
    if (type === 'keyup') mine = this.woke === key;
    if (type === 'click') mine = this.woke === 'press' && (event as MouseEvent).detail > 0;
    if (type === 'keydown') mine = this.woke === key && (event as KeyboardEvent).repeat;
    if (type !== 'keydown' || !mine) this.woke = undefined;
    if (type !== 'keyup' && this.wake()) {
      // The browser's own shortcuts still do what they do.
      if (event instanceof KeyboardEvent && (event.metaKey || event.ctrlKey || event.altKey)) return;
      mine = true;
      if (type === 'pointerdown') this.woke = 'press';
      if (type === 'keydown') this.woke = key;
    }
    if (!mine) return;
    event.preventDefault();
    event.stopImmediatePropagation();
  }

  /** Once a picture: left alone long enough, the page rests. Only where a film runs or the pictures take turns, and not while something is being said: a notice, or the line about the game's way. */
  private rest(intervalMs: number): void {
    const may = this.whole && RESTS.has(this.app.dataset.blPage) && this.frame.alive && !this.options.calm() && !this.ui.querySelector('.notice, .bl-loading');
    // A window that was hidden, or a long halt, is no time that somebody looked at.
    this.quiet = may ? this.quiet + Math.min(intervalMs, 100) : 0;
    this.away('is-resting', this.quiet >= REST_MS);
  }

  /** The break and the hour: the film's sea, the paper's light, the words under the film. */
  sea(choice: SurfChoice): void {
    this.choice = choice;
    this.app.dataset.blLight = choice.conditions.time;
    this.frame.sea(choice);
  }

  /** The main menu's own: what the film shows, and as many pictures of the ride as its files have come. */
  home(root: HTMLElement, share: number): void {
    this.caption(root);
    this.fill(root, share);
  }

  /** The line under the film names what is on the screen. It keeps the room of the longest one, or the film would move when the break changes. */
  private caption(root: HTMLElement = this.ui): void {
    const line = root.querySelector<HTMLElement>('[data-caption]'), { spot, spots } = this.frame;
    if (!line) return;
    const words = (one: string) => t('surf.caption', { spot: t(`spot.${one}` as StringKey), blurb: t(`spot.${one}.caption` as StringKey) });
    line.textContent = words(spot);
    if (line.parentElement) line.parentElement.dataset.longest = spots.map(words).reduce((a, b) => b.length > a.length ? b : a, '');
  }

  fill(root: HTMLElement, share: number): void {
    root.querySelectorAll<HTMLImageElement>('[data-strip] .is-empty img').forEach((picture) => {
      const place = picture.parentElement!, n = [...place.parentElement!.children].indexOf(place);
      if (n >= Math.floor(share * STRIP.length) || picture.src) return;
      picture.style.objectPosition = `${STRIP[n]}% 50%`;
      picture.onload = () => place.classList.remove('is-empty');
      picture.src = `films/ride-strip-${n + 1}.webp`;
    });
  }

  private begins(song?: SongName): void {
    this.begun = song;
    this.unname();
    if (song) this.name();
    else if (this.song?.contains(document.activeElement)) this.leaveSong();
  }

  private leaveSong(): void {
    const near = this.ui.querySelector<HTMLElement>('[data-sound-toggle]') ?? this.ui.querySelector<HTMLElement>('.bl-top .bl-small');
    if (near) near.focus({ preventScroll: true });
    else this.options.focusDefault();
    this.mark();
  }

  /**
   * A song has begun. Where its line has no room for the name, the name stands in place of the film's caption for a while, as a record player shows it, so that
   * its maker is named. Only for the eye: a screen reader finds the name in the song's line, at any width.
   */
  private name(): void {
    const song = this.begun;
    if (!song || !this.whole || this.resting || this.ui.inert || !this.song?.isConnected) return;
    const words = this.song.querySelector<HTMLElement>('span'), caption = this.ui.querySelector<HTMLElement>('.bl-home [data-caption]');
    if (words && words.offsetWidth > 1 && words.scrollWidth <= words.clientWidth) this.begun = undefined;
    // On a page without the caption, and while the game's own line has its place, the name waits.
    else if (caption?.getClientRects().length) {
      const root = el('span', { class: 'bl-now', attrs: { 'aria-hidden': 'true' } }, ...nameOf(song)), at = caption.getBoundingClientRect(), record = this.song.getBoundingClientRect();
      // As far as the record, where that stands in the same row; a longer name takes a second line.
      if (record.width && record.top < at.bottom && record.bottom > at.top) {
        // Anchor the credit to the record. Allow for the corners of its rotating box.
        const disc = this.song.firstElementChild!, box = disc.getBoundingClientRect();
        const edge = box.left + box.width / 2 - disc.clientWidth * Math.SQRT1_2;
        root.style.width = `${Math.floor(edge - at.left - 2)}px`;
        root.style.maxWidth = 'none';
        root.style.textAlign = 'right';
      }
      this.begun = undefined;
      this.named = { root, ends: setTimeout(() => this.unname(), NAME_MS) };
      caption.after(root);
    }
  }

  private unname(): void {
    clearTimeout(this.named?.ends);
    this.named?.root.remove();
    this.named = undefined;
  }

  /** The game's quiet line, on a page of the magazine or in its old place. */
  dress(line: HTMLElement, failed: boolean, own: boolean): void {
    line.className = own ? 'bl-loading' : 'game-line';
    line.classList.toggle('is-failed', own && failed);
    line.querySelector('button')!.className = own ? 'bl-small' : 'strip-button';
    const place = own ? this.ui.querySelector('[data-line]') : null;
    if (place && line.parentElement !== place) place.prepend(line);
  }

  /** A page has been put up, and the mark on it. */
  settled(): void {
    if (this.stands) this.ui.querySelector('[data-song]')?.append(this.song ??= this.options.song((song) => this.begins(song)));
    this.name();
    this.waits = this.stands && this.ui.querySelector('[data-nav-default]:disabled') ? document.activeElement ?? undefined : undefined;
    this.mark();
  }

  /** One step with an arrow or a pad, from word to word. */
  step(items: HTMLElement[], from: number, direction: Direction, held: boolean): HTMLElement | undefined {
    if (!this.stands) return undefined;
    const now = items[from], across = direction === 'left' ? -1 : direction === 'right' ? 1 : 0;
    // A pad moves a slider, as the arrows do.
    if (now instanceof HTMLInputElement && now.type === 'range' && across) {
      if (across > 0) now.stepUp();
      else now.stepDown();
      for (const told of ['input', 'change']) now.dispatchEvent(new Event(told, { bubbles: true }));
      return now;
    }
    // Create room stands alone. A sideways step there turns the page even with choices diagonally above it.
    if (across && this.app.dataset.blPage === 'room' && now.dataset.navDefault !== undefined) {
      if (!held) this.turnWave?.();
      return now;
    }
    // A card longer than its paper: up and down read on, before they go to another word.
    const text = across || !this.beside ? null : this.ui.querySelector('.bl-card .bl-body');
    if (text && now.closest('.bl-foot')) {
      const from = text.scrollTop;
      text.scrollTop += (direction === 'up' ? -.7 : .7) * text.clientHeight;
      if (text.scrollTop !== from) return now;
    }
    // Settings: from a tab to what stands beside it, and back to the tab that is open.
    const side = now.role === 'tab', body = this.ui.querySelector('.bl-settings .bl-body');
    if (side && body && direction === 'right' && body.getBoundingClientRect().top < now.getBoundingClientRect().top) {
      const { top } = body.getBoundingClientRect();
      return items.find((item) => body.contains(item) && item.getBoundingClientRect().top >= top) ?? now;
    }
    const to = (words: HTMLElement[]) => { const next = nextWord(words.map((word) => word.getBoundingClientRect()), words.indexOf(now), direction); return next === undefined ? undefined : words[next]; };
    // From a word at the side, up and down lead to the next one there, not over to the nearest beside them.
    const words = across ? null : this.ui.querySelector('.bl-settings .bl-side');
    const next = (words?.contains(now) ? to(items.filter((item) => words.contains(item))) : undefined) ?? to(items);
    if (next) return !side && next.role === 'tab' ? items.find((item) => item.ariaSelected === 'true') : next;
    if (across && !held && !now.closest('.bl-body')) this.turnWave?.();
    return document.activeElement as HTMLElement;
  }

  /** Once a picture. `share`: how much of the first ride has come, 0 to 1. */
  tick(share: number, intervalMs: number): void {
    // Under the loading card nothing can take the mark.
    if (!this.stands || this.ui.inert) return;
    if (share !== this.share) this.app.style.setProperty('--bl-ready', String(this.share = share));
    const now = document.activeElement;
    if (this.waits) {
      const first = now === this.waits && this.ui.querySelector('[data-nav-default]:enabled');
      if (now !== this.waits || first) this.waits = undefined;
      if (first) (first as HTMLElement).focus({ preventScroll: true });
    }
    // A press beside the words, or a word that went to sleep: the mark never goes, so the keyboard comes back to it.
    if (!now || !this.ui.contains(now)) {
      if (this.marked?.isConnected && this.marked.matches('[data-nav]:not(:disabled)') && this.marked.getClientRects().length) (this.marked as HTMLElement).focus({ preventScroll: true });
      else if (this.marked?.closest('[data-song]')) this.leaveSong();
      else this.options.focusDefault();
    }
    this.mark();
    this.rest(intervalMs);
  }

  /** The one yellow mark stands where the keyboard is, also while the window has none: a browser shows no `:focus` then. */
  private mark(): void {
    const now = document.activeElement;
    if (!now || now === this.marked || !this.ui.contains(now)) return;
    this.marked?.classList.remove('is-focus');
    now.classList.add('is-focus');
    this.marked = now;
  }

  /** The mouse takes the mark along. */
  private point({ buttons, target }: PointerEvent): void {
    if (buttons || !this.stands || document.activeElement?.matches('input:not([type=range])')) return;
    const word = target instanceof Element ? target.closest<HTMLElement>('[data-nav]:not(:disabled)') : null;
    if (word && this.ui.contains(word) && word !== document.activeElement) word.focus({ preventScroll: true });
  }
}
