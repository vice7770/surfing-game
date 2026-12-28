import { cleanName, NAME_LENGTH } from '../../net/protocol';
import { normalizeRoomCode } from '../../net/roomCode';
import { el } from '../dom';
import { hold, needsGame } from '../gameWay';
import { multiplayerModel, type MultiplayerHandlers, type MultiplayerState } from '../MultiplayerScreen';
import { t } from '../strings';
import { sidePage, small, word } from './parts';

type OnlineHandlers = Pick<MultiplayerHandlers, 'back' | 'name' | 'join'> & { surfer(): void; room(): void };

export function createOnlinePage(state: MultiplayerState, handlers: OnlineHandlers): HTMLElement {
  const browser = el('p', { class: 'bl-note', attrs: { role: 'status' } });
  const refusal = el('p', { class: 'bl-refusal', attrs: { role: 'status' } });
  const hint = el('p', { class: 'bl-note', text: t('online.nameFirst') });
  const make = word(t('online.createTitle'), handlers.room);
  const join = needsGame(word(t('online.join'), () => {
    if (multiplayerModel(state).canJoin) handlers.join(normalizeRoomCode(state.code)!, cleanName(state.name)!);
  }));
  const refresh = () => {
    const { canJoin, canCreate, message } = multiplayerModel(state);
    hold(join, !canJoin);
    hold(make, !canCreate);
    hint.hidden = !!cleanName(state.name);
    browser.textContent = message && state.webGpu !== true ? t(message) : '';
    refusal.textContent = message && state.webGpu === true ? t(message) : '';
  };
  const write = (key: 'name' | 'code', value: string) => {
    state[key] = value;
    state.refusal = undefined;
    refresh();
  };
  const name = el('input', {
    attrs: { type: 'text', maxlength: String(NAME_LENGTH), autocomplete: 'nickname', spellcheck: 'false', placeholder: t('online.namePlaceholder'), 'aria-label': t('online.name') },
    dataset: { nav: '', navDefault: '', focusKey: 'name' },
    on: { input: () => write('name', name.value), change: () => handlers.name(name.value) },
  });
  const code = el('input', {
    attrs: { type: 'text', maxlength: '12', autocomplete: 'off', spellcheck: 'false', autocapitalize: 'characters', placeholder: t('online.codePlaceholder'), 'aria-label': t('online.code') },
    dataset: { nav: '', focusKey: 'code' },
    on: { input: () => write('code', code.value), keydown: event => { if (event.key === 'Enter' && !event.isComposing) join.click(); } },
  });
  name.value = state.name;
  code.value = state.code;
  refresh();
  return sidePage(t('online.title'), small(t('surf.back'), handlers.back),
    el('div', { class: 'bl-body bl-online' },
      el('label', {}, el('span', { class: 'bl-heading', text: t('online.name') }), name),
      small(t('surfer.title'), handlers.surfer),
      el('div', {}, el('h3', { class: 'bl-heading', text: t('online.joinTitle') }), el('div', { class: 'bl-join' }, code, join), refusal),
      hint, make),
    el('p', { text: t('online.lead') }), browser);
}
