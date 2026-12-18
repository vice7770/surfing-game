import { buttonLabel } from '../game/Bindings';
import type { GameSettings } from '../game/Settings';
import { el, icon } from './dom';
import { ICONS } from './icons';
import type { Row } from './settingsModel';
import { STEAM_FRONT, STEAM_REAR } from './steamDiagram';
import { t } from './strings';

/** Only the actions in the editor are enabled. Look up their indices directly
 * so the Steam layout also works before connection or with another pad active. */
export function steamActions(index: number, rows: Row[], controls: GameSettings['controls']): string[] {
  const { bindings, trimStick } = controls;
  const actions: string[] = [];
  for (const row of rows) {
    if (row.kind === 'binding' && row.device === 'gamepad' && bindings.gamepad[row.action][row.slot] === index) {
      actions.push(row.label);
    }
  }
  if (bindings.gamepad.pause.includes(index)) actions.push(t('hud.pause'));
  if (index === 10 || index === 11) {
    const axes = [index === 10 ? '↔ ' + t('hud.hint.steer') : '↔ ' + t('settings.steam.swing')];
    if (index === (trimStick === 'left' ? 10 : 11)) axes.push('↕ ' + t('lesson.trim.title'));
    else if (index === 11) axes.push('↕ ' + t('settings.steam.lift'));
    if (actions.length) axes.push(t('settings.steam.click', { action: actions.join(' / ') }));
    return axes;
  }
  return actions.length ? actions : [t('settings.steam.unbound')];
}

export function createSteamLayout(
  rows: Row[], controls: GameSettings['controls'], current: number, onSelect: (button: number) => void,
): HTMLElement {
  const view = (drawing: string, label: string) => el('div', {}, icon(drawing), el('span', { text: label }));
  const views = el('div', { class: 'steam-views' },
    view(STEAM_FRONT, t('settings.steam.front')), view(STEAM_REAR, t('settings.steam.rear')));
  const name = el('kbd');
  const use = el('span');
  const buttons = [...views.querySelectorAll<SVGGElement>('[data-button]')];
  let selected = Math.max(0, buttons.findIndex(button => Number(button.dataset.button) === current));

  function show(position: number) {
    buttons[selected].classList.remove('is-selected');
    selected = position;
    buttons[selected].classList.add('is-selected');
    const index = Number(buttons[selected].dataset.button);
    name.textContent = buttonLabel(index, 'steam');
    use.textContent = steamActions(index, rows, controls).join(' · ');
    onSelect(index);
  }

  buttons.forEach((button, i) => button.addEventListener('click', () => show(i)));
  const arrow = (step: -1 | 1) => el('button', {
    attrs: { type: 'button', 'aria-label': t(step < 0 ? 'settings.steam.previous' : 'settings.steam.next') },
    dataset: { nav: '', focusKey: 'steam-layout-' + step },
    on: { click: () => show((selected + step + buttons.length) % buttons.length) },
  }, icon(ICONS.back));
  show(selected);
  return el('figure', { class: 'steam-layout', attrs: { 'aria-label': t('settings.steam') } },
    el('span', { text: t('settings.steam.hint') }), views,
    el('figcaption', {}, arrow(-1), el('div', { attrs: { role: 'status' } }, name, use), arrow(1)));
}
