import { el } from '../dom';
import type { LogbookModel } from '../LogbookScreen';
import { t } from '../strings';
import { sidePage, small, word } from './parts';

export function createLogbookPage({ spots, recent, empty }: LogbookModel, back: () => void, surf: () => void): HTMLElement {
  const bests = el('table', { class: 'bl-bests', dataset: { nav: '' }, attrs: { tabindex: '0' } },
    el('caption', { class: 'bl-heading', text: t('log.bests') }),
    el('thead', {}, el('tr', {}, el('td'), ...spots.map(({ name }) => el('th', { attrs: { scope: 'col' }, text: t(name) })))),
    el('tbody', {}, ...spots[0].bests.map(({ label }, i) => el('tr', {},
      el('th', { attrs: { scope: 'row' }, text: t(label) }),
      ...spots.map(spot => el('td', {}, el('span', { class: 'bl-figure', text: spot.bests[i].value })))))));
  const rides = empty
    ? el('div', {}, el('p', { text: t('log.empty') }), word(t('log.surf'), surf))
    : el('ol', { class: 'bl-rides', attrs: { role: 'list' } }, ...recent.map(ride =>
      el('li', { dataset: { nav: '' }, attrs: { tabindex: '0' } },
        el('strong', { text: ride.title }), el('p', { class: 'bl-detail', text: ride.detail }), el('p', { text: ride.ending }))));
  return sidePage(t('log.title'), small(t('surf.back'), back, { first: true }),
    el('div', { class: 'bl-body bl-logbook' }, bests, el('h3', { class: 'bl-heading', text: t('log.recent') }), rides));
}
