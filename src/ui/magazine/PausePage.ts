import { el } from '../dom';
import type { LessonPauseHandlers, PauseHandlers, PauseSound, ScenePauseHandlers } from '../PauseMenu';
import { t } from '../strings';
import { small, word } from './parts';

/**
 * The pause on paper, beside the game's own picture (docs/magazine-menus): over a ride, over the beach and the Wave Lab, and over a lesson, with the handlers
 * of PauseMenu.ts. In a room the old menu stands whole. Where the paper stands, and how the picture makes room for it, is Magazine.ts and pages.css.
 */

const resume = (press: () => void) => {
  const button = word(t('pause.resume'), press, { first: true });
  button.classList.add('bl-word--lead');
  return button;
};

/** A word that says what it has just changed. */
const telling = (first: string, press: () => string) => {
  const button = word(first, () => { button.firstElementChild!.textContent = press(); });
  return button;
};

const camera = (cycle: () => string, viewName: string) => telling(t('pause.camera', { view: viewName }), () => t('pause.camera', { view: cycle() }));

const sound = ({ muted, toggle }: PauseSound) => {
  const button = small('', toggle, { attrs: { 'aria-pressed': String(!muted) } });
  button.dataset.soundToggle = '';
  button.append(el('span', { class: 'sound-label', text: t(muted ? 'menu.muted' : 'menu.sound') }));
  return button;
};

/** By its name the mark finds it again, back from the settings. */
const settings = (press: () => void) => small(t('pause.settings'), press, { key: 'settings' });

const page = (words: HTMLElement[], corner: HTMLElement[], player?: HTMLElement, caption?: string) => el('section', { class: 'bl bl-sheet bl-pause', attrs: { 'aria-label': t('pause.title') } },
  el('div', { class: 'bl-words' }, ...words), caption ? el('p', { class: 'bl-caption', text: caption }) : null, player, el('div', { class: 'bl-corner' }, ...corner));

/** `surf`: the surf as measured; nothing while there is no figure yet. */
export function createPausePage(handlers: PauseHandlers, viewName: string, surf?: string): HTMLElement {
  return page([resume(handlers.resume), word(t('pause.replay'), handlers.replay), word(t('pause.newWave'), handlers.newWave), camera(handlers.camera, viewName)],
    [settings(handlers.settings), sound(handlers.sound), small(t('pause.quit'), handlers.quit)], handlers.sound.player, surf && t('pause.surf', { surf }));
}

export function createScenePausePage(handlers: ScenePauseHandlers): HTMLElement {
  return page([resume(handlers.resume)], [settings(handlers.settings), sound(handlers.sound), small(t('pause.quit'), handlers.quit)], handlers.sound.player);
}

export function createLessonPausePage(handlers: LessonPauseHandlers, viewName: string): HTMLElement {
  const slow = (on: boolean) => t('school.slowMotion', { state: t(on ? 'school.on' : 'school.off') });
  return page([
    resume(handlers.resume), word(t('school.restart'), handlers.restart), handlers.howTo ? word(t('school.howTo'), handlers.howTo) : word(t('school.explain'), handlers.explain),
    telling(slow(handlers.slowMotionOn), () => slow(handlers.slowMotion())), camera(handlers.camera, viewName),
  ], [settings(handlers.settings), sound(handlers.sound), small(t('school.list'), handlers.lessons), small(t('pause.quit'), handlers.quit)], handlers.sound.player);
}
