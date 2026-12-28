import type { TimeOfDay } from '../../game/SurfConditions';
import type { SurferSettings } from '../../game/SurferChoice';
import { el } from '../dom';
import { needsGame } from '../gameWay';
import { pickPatch, surferModel, type SurferCard, type SurferPreviewLike } from '../SurferCard';
import { t } from '../strings';
import { choices, redraw, small, word } from './parts';

/** Where round the surfer the camera begins, rad: the face and the chest in view, a little from the side. */
export const SURFER_ANGLE = 5.6;
/** The light from the camera's side: the sun stands behind the surfer there, and the colours are to be told apart. */
export const SURFER_FILL = 2;

/** Your surfer on a page of its own: every row of the old card (`surferModel`), and the surfer itself where the film is. A pick applies at once. */
export function createSurferPage(initial: SurferSettings, time: TimeOfDay, handlers: { change(patch: Partial<SurferSettings>): void; paddleOut(): void; back(): void }): SurferCard & { nodes: HTMLElement[] } {
  const choice: SurferSettings = { ...initial };
  let currentTime = time, preview: SurferPreviewLike | undefined;
  const canvas = el('canvas', { attrs: { role: 'img', 'aria-label': t('surfer.preview') } }), rows = el('div', { class: 'bl-rows' });
  const draw = () => redraw(rows, ...surferModel(choice).rows.map((row) => el('div', { class: 'bl-row' }, el('span', { text: t(row.label) }),
    choices(row.id, t(row.label), row.options.map((option) => ({ ...option, label: t(option.label) })), (value) => {
      const patch = pickPatch(choice, row.id, value);
      Object.assign(choice, patch);
      handlers.change(patch);
      preview?.show({ ...choice }, currentTime);
      draw();
    }))));
  draw();
  const stand = el('div', { class: 'bl-stand' }, canvas);
  const root = el('section', { class: 'bl-view bl-surfer', attrs: { 'aria-label': t('surfer.title') } },
    el('div', { class: 'bl-body' }, el('div', { class: 'bl-top' }, small(t('surf.back'), handlers.back), el('span', { dataset: { song: '' } })), el('h2', { class: 'bl-title', text: t('surfer.title') }), rows),
    el('div', { class: 'bl-foot' }, el('span', { dataset: { line: '' } }), needsGame(word(t('surf.paddleOut'), handlers.paddleOut, { first: true }))));
  return {
    root, nodes: [stand, root],
    setTime(next) {
      currentTime = next;
      preview?.show({ ...choice }, currentTime);
    },
    stand(make) {
      preview ??= make(canvas);
      stand.hidden = !preview;
      preview?.show({ ...choice }, currentTime);
    },
    dispose() {
      preview?.dispose();
    },
  };
}
