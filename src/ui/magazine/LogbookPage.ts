import type { LoggedRide, SpotBests } from '../../game/Logbook';
import type { SpotName } from '../../wave/Bathymetry';
import { el } from '../dom';
import type { LogbookModel } from '../LogbookScreen';
import { t } from '../strings';
import { sidePage, small, word } from './parts';

/** The book itself, beside its model: what the plain words need. Its `recent` stand in the model's order. */
interface Book { readonly recent: readonly LoggedRide[]; bests(spot: SpotName): SpotBests }

/** Less of full stick than this is no turn. */
const STRAIGHT = .15;

/** What ended a ride, in one plain sentence. The turn belongs to "Lost balance" alone, and only where the ride recorded it. */
export function rideSentence({ reason, fall }: LoggedRide): string {
  if (reason !== 'ride.reason.balance' || !fall) return `${t(reason)}.`;
  return t(Math.abs(fall.steer) < STRAIGHT ? 'log.fell.straight' : fall.steer > 0 ? 'log.fell.left' : 'log.fell.right');
}

const isBest = (ride: LoggedRide, bests: SpotBests) => (['distance', 'topSpeed', 'seconds'] as const).some((kind) => ride[kind] === bests[kind]);

export function createLogbookPage(book: Book, { spots, recent, empty }: LogbookModel, back: () => void, surf: () => void): HTMLElement {
  const title = t('log.title');
  if (empty) return sidePage(title, small(t('surf.back'), back), el('div', { class: 'bl-body bl-logbook' }, el('p', { text: t('log.empty') }), word(t('log.surf'), surf, { first: true })));

  const bests = el('table', { class: 'bl-bests', dataset: { nav: '' }, attrs: { tabindex: '0' } },
    el('caption', { class: 'bl-heading', text: t('log.bests') }),
    el('thead', {}, el('tr', {}, el('td'), ...spots.map(({ name }) => el('th', { attrs: { scope: 'col' }, text: t(name) })))),
    el('tbody', {}, ...spots[0].bests.map(({ label }, i) => el('tr', {},
      el('th', { attrs: { scope: 'row' }, text: t(label) }),
      ...spots.map(spot => el('td', {}, el('span', { class: 'bl-figure', text: spot.bests[i].value })))))));

  const rides = recent.map((shown, i) => {
    const ride = book.recent[i];
    const said = [
      el('span', {}, el('strong', { text: shown.title }), isBest(ride, book.bests(ride.spot)) ? el('em', { class: 'bl-caption', text: t('log.best') }) : null),
      el('span', { class: 'bl-detail', text: shown.detail }), el('span', { text: rideSentence(ride) }),
    ];
    // The whole line says no more than the sentence: nothing to open. The arrows still stop here, so that the list can be read to its end.
    if (shown.ending === t(ride.reason)) return el('li', {}, el('div', { class: 'bl-ride', dataset: { nav: '' }, attrs: { tabindex: '0' } }, ...said));
    const ending = el('p', { class: 'bl-ending', text: shown.ending });
    ending.hidden = true;
    const press: HTMLButtonElement = el('button', {
      class: 'bl-ride', dataset: { nav: '' }, attrs: { type: 'button', 'aria-expanded': 'false' },
      on: { click: () => { ending.hidden = !ending.hidden; press.setAttribute('aria-expanded', String(!ending.hidden)); } },
    }, ...said, el('span', { class: 'bl-more', text: t('log.details') }));
    return el('li', {}, press, ending);
  });
  return sidePage(title, small(t('surf.back'), back, { first: true }),
    el('div', { class: 'bl-body bl-logbook' }, bests, el('h3', { class: 'bl-heading', text: t('log.recent') }), el('ol', { class: 'bl-rides', attrs: { role: 'list' } }, ...rides)));
}
