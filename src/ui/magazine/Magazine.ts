import type { ScreenId } from '../ScreenStack';
import type { SurfChoice } from '../SurfScreen';
import { t, type StringKey } from '../strings';
import { FilmFrame } from './FilmFrame';

/** The screens that have a page of their own in the magazine. Any other stands whole in the game's old look, over the film. */
const PAGES: ReadonlySet<ScreenId> = new Set(['menu']);

/** Where each picture of the strip has its surfer, across. */
const STRIP = [50, 50, 50, 54, 66, 82];

/**
 * The menus as a surf magazine (`menuLook=magazine`; docs/magazine-menus): the paper, the frame with the film, and the one yellow mark. The page says that it
 * is this look (`#app[data-look]`, index.html) before any script has come; without it nothing here is made. The looks are home.css and pages.css.
 */
export class Magazine {
  readonly frame: FilmFrame;
  private marked?: Element;
  private pointer?: { x: number; y: number };

  constructor(private readonly app: HTMLElement, private readonly ui: HTMLElement, private readonly options: {
    /** Less motion. */
    calm(): boolean;
    /** Puts the keyboard on the page's own first word. */
    focusDefault(): void;
  }) {
    this.frame = new FilmFrame(document.getElementById('frame')!, () => options.calm() || matchMedia('(prefers-reduced-motion: reduce)').matches);
    this.marked = ui.querySelector('.is-focus') ?? undefined;
    ui.addEventListener('pointermove', (event) => this.point(event));
  }

  has(id: ScreenId): boolean {
    return PAGES.has(id);
  }

  /** Whether one of its pages stands. */
  get stands(): boolean {
    return this.app.classList.contains('bl-app');
  }

  /** Turns to the page of this screen, or gives way to one of the old look or to the game (none): `change` puts it up. */
  turn(id: ScreenId | undefined, change: () => void): void {
    const own = id !== undefined && this.has(id);
    this.frame.move(() => {
      change();
      this.app.classList.toggle('bl', own);
      this.app.classList.toggle('bl-app', own);
      if (own && this.app.dataset.blPage !== id) {
        this.app.dataset.blPage = id;
        this.app.scrollTop = 0;
      }
    });
    this.mark();
  }

  /** The break and the hour: the film's sea, the paper's light, the words under the film. */
  sea(choice: SurfChoice): void {
    this.app.dataset.blLight = choice.conditions.time;
    this.frame.sea(choice);
  }

  /** The main menu's own: what the film shows, and as many pictures of the ride as its files have come. */
  home(root: HTMLElement, { spot }: SurfChoice, share: number): void {
    root.querySelector('[data-caption]')!.textContent = t('surf.caption', { spot: t(`spot.${spot}` as StringKey), blurb: t(`spot.${spot}.caption` as StringKey) });
    this.fill(root, share);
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

  /** The game's quiet line, on a page of the magazine or in its old place. */
  dress(line: HTMLElement, failed: boolean, own: boolean): void {
    line.className = own ? 'bl-loading' : 'game-line';
    line.classList.toggle('is-failed', own && failed);
    line.querySelector('button')!.className = own ? 'bl-small' : 'strip-button';
    const place = own ? this.ui.querySelector('[data-line]') : null;
    if (place && line.parentElement !== place) place.prepend(line);
  }

  /** Once a picture. */
  tick(): void {
    if (!this.stands) return;
    const now = document.activeElement;
    // A press beside the words, or a word that went to sleep: the mark never goes, so the keyboard comes back to it.
    if (!now || !this.ui.contains(now)) {
      if (this.marked?.isConnected && this.marked.matches('[data-nav]:enabled')) (this.marked as HTMLElement).focus({ preventScroll: true });
      else this.options.focusDefault();
    }
    this.mark();
  }

  /** The one yellow mark stands where the keyboard is, also while the window has none: a browser shows no `:focus` then. */
  private mark(): void {
    const now = document.activeElement;
    if (!now || now === this.marked || !this.ui.contains(now)) return;
    this.marked?.classList.remove('is-focus');
    now.classList.add('is-focus');
    this.marked = now;
  }

  /** The mouse takes the mark along. A page that turned under a mouse at rest counts as no move. */
  private point({ clientX: x, clientY: y, buttons, target }: PointerEvent): void {
    const before = this.pointer;
    this.pointer = { x, y };
    if (!before || (before.x === x && before.y === y) || buttons || !this.stands || document.activeElement?.matches('input:not([type=range])')) return;
    const word = (target as Element).closest<HTMLElement>('[data-nav]:enabled');
    if (word && word !== document.activeElement) word.focus({ preventScroll: true });
  }
}
