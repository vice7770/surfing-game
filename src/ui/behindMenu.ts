import { devParam } from '../devTools';

/**
 * What stands behind the menus. 'live': the game's own sea, once it is there (today's). 'still': a picture, and then a film where the page names one; the game
 * makes the next ride ready behind it and then draws only for the graphics test. The page says which (`data-behind` on #app, index.html), and
 * the look of both is in src/ui/page/page.css.
 */
export type BehindMenu = 'live' | 'still';

const known = (name: string | null | undefined): name is BehindMenu => name === 'live' || name === 'still';

/** The page's kind; `?behind=still` or `?behind=live` asks for the other. */
export function behindMenu(page?: string, asked = devParam('behind')): BehindMenu {
  if (known(asked)) return asked;
  return known(page) ? page : 'live';
}

/**
 * The film over the still (`<video id="film" data-src="…">`). Nothing of it is fetched until it is first shown, so it takes no line from the game. A page that
 * names no film, a film that can't be fetched or played, and a player who asked for less motion keep the still.
 */
export class MenuFilm {
  private shown = false;

  constructor(private readonly video?: Pick<HTMLVideoElement, 'src' | 'dataset' | 'play' | 'pause' | 'paused'> | null) {}

  get running(): boolean {
    return this.shown && this.video?.dataset.plays !== undefined && !this.video.paused;
  }

  show(shown: boolean, still = false): void {
    const { video } = this;
    if (!video?.dataset.src) return;
    if (still) delete video.dataset.plays;
    if (shown === this.shown) return;
    this.shown = shown;
    if (!shown) {
      video.pause();
      return;
    }
    if (!video.src) video.src = video.dataset.src;
    // It fades in over the still once its first picture is there (`data-plays`, page.css).
    video.play().then(() => { if (this.shown) video.dataset.plays = ''; }, () => { /* the still stays */ });
  }
}
