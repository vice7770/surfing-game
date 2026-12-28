import type { SteamStatus } from '../game/steam/SteamControllerDriver';
import { el, icon } from './dom';
import { ICONS } from './icons';
import { t } from './strings';

/** The main menu's tiles, in their order on the page. */
export const MENU_TILES = ['surf', 'school', 'waveLab', 'multiplayer', 'logbook', 'settings'] as const;
export type MenuTileId = typeof MENU_TILES[number];

/** Which of the strip's Steam Controller words stands (spec C1): Connect until one has connected once; in a browser without WebHID, what it needs. */
export function steamStrip(status: SteamStatus, seen: boolean): 'disconnected' | 'unsupported' | undefined {
  return seen || status === 'connected' ? undefined : status;
}

/** The speaker toggle (S1): its label says the sound's state, and it carries `data-sound-toggle` so the app can relabel it. */
export function soundToggle(className: string, muted: boolean, toggle: () => void): HTMLElement {
  return el('button', {
    class: className,
    attrs: { type: 'button', 'aria-pressed': String(!muted) },
    dataset: { nav: '', soundToggle: '' },
    on: { click: toggle },
  }, icon(ICONS[muted ? 'muted' : 'sound']), el('span', { class: 'sound-label', text: t(muted ? 'menu.muted' : 'menu.sound') }));
}

export function labelSound(button: HTMLElement, muted: boolean, needsGesture = false): void {
  const on = !muted && !needsGesture;
  if (button.getAttribute('aria-pressed') !== String(on)) {
    button.setAttribute('aria-pressed', String(on));
    button.querySelector('svg')?.replaceWith(icon(ICONS[on ? 'sound' : 'muted']));
  }
  const label = button.querySelector('.sound-label');
  const words = t(muted ? 'menu.muted' : needsGesture ? 'menu.soundKey' : 'menu.sound');
  if (label && label.textContent !== words) label.textContent = words;
}

export function refreshSoundToggles(root: ParentNode, muted: boolean, needsGesture = false): void {
  for (const button of root.querySelectorAll<HTMLElement>('[data-sound-toggle]')) labelSound(button, muted, needsGesture);
}

export interface MainMenuHandlers {
  open: Record<MenuTileId, () => void>;
  sound(): void;
  steam(): void;
}

/** What the main menu says of this player and browser. */
export interface MainMenuState {
  /** The first lesson is passed (spec L2): "Start here" goes. */
  schoolStarted: boolean;
  muted: boolean;
  needsGesture: boolean;
  steam: ReturnType<typeof steamStrip>;
}

/**
 * The main menu. It stands in the page itself (index.html), so that it is seen before any script has come: its words, icons and order
 * are written there and nowhere else. This brings it to life where it stands, and never draws a second one.
 */
export class MainMenu {
  constructor(readonly root: HTMLElement, handlers: MainMenuHandlers) {
    for (const id of MENU_TILES) this.wake(`[data-tile="${id}"]`, handlers.open[id]);
    this.wake('[data-sound-toggle]', handlers.sound);
    this.wake('[data-steam="disconnected"]', handlers.steam);
    const fullscreen = this.wake('[data-fullscreen]', () => {
      if (document.fullscreenElement) void document.exitFullscreen();
      else void document.documentElement.requestFullscreen();
    });
    document.addEventListener('fullscreenchange', () => {
      fullscreen.querySelector('span')!.textContent = t(document.fullscreenElement ? 'menu.exitFullscreen' : 'menu.fullscreen');
    });
  }

  update(state: MainMenuState): void {
    this.root.hidden = false;
    this.root.querySelector<HTMLElement>('[data-start-here]')!.hidden = state.schoolStarted;
    refreshSoundToggles(this.root, state.muted, state.needsGesture);
    for (const words of this.root.querySelectorAll<HTMLElement>('[data-steam]')) words.hidden = words.dataset.steam !== state.steam;
  }

  private wake(which: string, press: () => void): HTMLButtonElement {
    const button = this.root.querySelector<HTMLButtonElement>(which)!;
    button.addEventListener('click', press);
    // A tile of the game itself sleeps on until that is ready (gameWay.ts).
    if (button.dataset.needsGame === undefined) button.disabled = false;
    return button;
  }
}
