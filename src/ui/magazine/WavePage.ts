import { SWELLS, surfForecastFor, type SurfConditions, type SwellSize } from '../../game/SurfConditions';
import { practiceSwell } from '../../game/physicalSettings';
import { cleanName } from '../../net/protocol';
import { CAP_CHOICES, multiplayerModel, type MultiplayerHandlers, type MultiplayerState } from '../MultiplayerScreen';
import { el } from '../dom';
import { labelSound } from '../MainMenu';
import { hold, needsGame } from '../gameWay';
import { formatSurfRange, hawaiianFeet, surfName, type SurfWords } from '../surfHeight';
import { menuChoice, surfModel, type SurfChoice, type SurfModelOptions } from '../SurfScreen';
import { t } from '../strings';
import { choices, redraw, small, word } from './parts';

export type WaveHandlers = {
  change(choice: SurfChoice): void;
  sound(): void;
  back(): void;
} & (
  | { paddleOut(): void; walkBeach(): void; surfer(): void }
  | { room: MultiplayerState; create: MultiplayerHandlers['create'] }
);

export interface WavePage {
  root: HTMLElement;
  /** To the other break. */
  turn(): void;
}

/** What a size of this break's surf is: its height (that it is a Hawaiian one stands over the column), the name for that height, and the seconds from one wave to the next (the pool's machine has one time for all, said in its words). */
export function surfOf({ spot, conditions }: SurfChoice, size: SwellSize, words: SurfWords): { height: string; name: string; seconds?: number } {
  const { typical, sets } = surfForecastFor(spot, size, conditions.waves);
  const range = words.scale === 'hawaiian' ? hawaiianFeet(typical, sets) : formatSurfRange(typical, sets, words.units, words.scale);
  // The same height twice, as rounded, is one height.
  const height = range.replace(/^([\d.]+)–\1 /, '$1 ');
  return { height, name: surfName(typical, words.surferHeight), ...(spot === 'canyon' ? { seconds: (size === 'practice' ? practiceSwell(spot) : SWELLS[size]).peakPeriod } : {}) };
}

/**
 * The page of a break, in place of the old form "Pick a break": the same choices (`surfModel`), with the sizes as a table that says what each is (the pool alone: one line, of its one wave). The other
 * break is one step to the left or right. Choices apply as they are made.
 */
export function createWavePage(initial: SurfChoice, handlers: WaveHandlers, words: () => SurfWords, audio: { muted: boolean; needsGesture: boolean }, status: HTMLElement, options: SurfModelOptions = {}): WavePage {
  const choice = menuChoice(initial, options);
  const body = el('div', { class: 'bl-body' }), next = small('', () => turn(), { key: 'next' });
  const room = 'room' in handlers ? handlers.room : undefined;
  const beach = 'walkBeach' in handlers ? needsGame(small(t('surf.walkBeach'), handlers.walkBeach)) : null;
  const players = (state: MultiplayerState) => el('div', {}, el('h3', { text: t('online.cap') }),
    choices('cap', t('online.cap'), CAP_CHOICES.map(cap => ({ label: String(cap), value: String(cap), selected: state.settings.cap === cap })), value => {
      state.settings.cap = Number(value);
      draw();
    }));

  const pick = (id: string, value: string) => {
    (choice.conditions as unknown as Record<string, string>)[id] = value;
    draw();
    handlers.change({ ...choice, conditions: { ...choice.conditions } });
  };
  const heightWord = () => t(words().scale === 'hawaiian' ? 'surf.hawaiianHeight' : 'surf.height');
  const sizes = (row: ReturnType<typeof surfModel>['rows'][number]) => {
    const canyon = choice.spot === 'canyon', height = canyon || words().scale === 'hawaiian' ? heightWord() : '';
    return el('div', { class: 'bl-sizes', attrs: { role: 'group', 'aria-label': t(row.label) } },
      el('div', { class: 'bl-sizes-head', attrs: { 'aria-hidden': 'true' } }, el('span', { text: t(row.label) }), el('span', { text: height }), el('span'), el('span', { text: canyon ? t('surf.between') : '' })),
      ...row.options.map((option) => {
        const surf = surfOf(choice, option.value as SwellSize, words()), label = t(option.label);
        return el('button', {
          class: 'bl-size', attrs: { type: 'button', 'aria-pressed': String(option.selected) }, dataset: { nav: '', focusKey: `${row.id}:${option.value}` }, on: { click: () => pick(row.id, option.value) },
        }, el('span', { class: 'bl-choice' }, el('span', { text: label })), el('span', { class: 'bl-figure', text: surf.height === label ? '' : surf.height }), el('span', { text: surf.name }), el('span', { text: surf.seconds ? t('surf.seconds', { n: surf.seconds }) : '' }));
      }));
  };
  /** A break of one wave has no table: one line of it that says what the wave is, with nothing to press. */
  const oneWave = () => {
    const surf = surfOf(choice, choice.conditions.swell, words());
    return el('div', { class: 'bl-sizes' }, el('div', { class: 'bl-size' },
      el('span', { text: heightWord() }), el('span', { class: 'bl-figure', text: surf.height }), el('span', { text: surf.name })));
  };
  const draw = () => {
    const { spots, rows } = surfModel(choice, options), at = spots.findIndex((spot) => spot.selected), spot = spots[at], size = rows.find((row) => row.id === 'swell'), note = rows.find((row) => row.note)?.note;
    next.textContent = t('surf.next', { spot: t(spots[(at + 1) % spots.length].name) });
    if (beach) beach.hidden = choice.spot !== 'canyon';
    root.setAttribute('aria-label', t(spot.name));
    redraw(body,
      el('div', {}, el('h2', { class: 'bl-title', dataset: { spot: spot.id }, text: t(spot.name) }), el('p', { text: t(spot.blurb) }), 
        // Why another hour changes nothing: said only where somebody would wonder. Keep its place at midday.
        note && el('p', { class: 'bl-note', text: t(note), attrs: choice.conditions.time !== 'midday' ? {} : { style: 'visibility: hidden' } })),
      size ? sizes(size) : oneWave(),
      el('div', { class: 'bl-sets' },
        ...rows.filter((row) => row !== size).map((row) => el('div', {}, el('h3', { text: t(row.label) }),
          choices(row.id, t(row.label), row.options.map((option) => ({ ...option, label: t(option.label) })), (value) => pick(row.id, value)))),
        room && players(room)));
  };
  const turn = () => {
    const { spots } = surfModel(choice, options), at = spots.findIndex((spot) => spot.selected);
    choice.spot = spots[(at + 1) % spots.length].id;
    draw();
    handlers.change({ ...choice, conditions: { ...choice.conditions } as SurfConditions });
  };

  const sound = small('', handlers.sound);
  sound.dataset.soundToggle = '';
  sound.append(el('span', { class: 'sound-label' }));
  labelSound(sound, audio.muted, audio.needsGesture);
  const start = needsGame('room' in handlers
    ? word(t('online.create'), () => {
      const { room } = handlers;
      if (multiplayerModel(room).canCreate) handlers.create(room.settings, cleanName(room.name)!);
    }, { first: true })
    : word(t('surf.paddleOut'), handlers.paddleOut, { first: true }));
  if (room) hold(start, !multiplayerModel(room).canCreate);
  const root = el('section', { class: 'bl-view bl-wave' },
    el('div', { class: 'bl-top' }, small(t('surf.back'), handlers.back), next, status, el('span', { dataset: { song: '' } }), sound),
    body,
    el('div', { class: 'bl-foot' }, 'surfer' in handlers && small(t('surfer.title'), handlers.surfer), beach, el('span', { dataset: { line: '' } }), start));
  draw();
  return { root, turn };
}
