import { OFFERED_POOL_WAVES, SURF_SPOTS, offeredPoolWaves, poolBarrelChoice, poolBarrelSize, poolRunRequested, poolSize, type SurfConditions } from '../game/SurfConditions';
import type { SpotName } from '../wave/Bathymetry';
import { el, icon } from './dom';
import { needsGame } from './gameWay';
import { ICONS } from './icons';
import type { StringKey } from './strings';
import { t } from './strings';

export interface SurfChoice {
  spot: SpotName;
  conditions: SurfConditions;
}

type ConditionId = keyof SurfConditions;

const CONDITION_OPTIONS: Record<ConditionId, readonly string[]> = {
  swell: ['practice', 'small', 'medium', 'big'],
  tide: ['low', 'mid', 'high'],
  wind: ['offshore', 'calm', 'onshore'],
  time: ['dawn', 'midday', 'sunset'],
  waves: OFFERED_POOL_WAVES,
};

/** How the rows are offered: `online`, the room builder, which only offers the shared sea models. */
export interface SurfModelOptions {
  online?: boolean;
  /** The Canyon is drawn in its big-wave light (`?waterMood=bold` and its row), whose one sun no time of day changes: said under the choice. */
  bigWaveLight?: boolean;
  /** So is the Peeling tube (`?poolSea=light|new`, with the same row): the magazine's page alone asks for it. */
  tubeLight?: boolean;
}

export const TUBE_LIGHT: StringKey = 'cond.time.bigWaveLight.tube';

/**
 * The rows each spot shows: the Wave Pool its waves, its sizes and the time of day; the Canyon its four conditions.
 * An online room's pool has no Waves row: the Peeling tube is solo only, so Training is all it runs.
 */
const POOL_ROWS: readonly ConditionId[] = ['waves', 'swell', 'time'];
const ROOM_POOL_ROWS: readonly ConditionId[] = ['swell', 'time'];
const SEA_ROWS: readonly ConditionId[] = ['swell', 'tide', 'wind', 'time'];

export interface SurfModel {
  spots: { id: SpotName; name: StringKey; blurb: StringKey; selected: boolean }[];
  rows: { id: ConditionId; label: StringKey; options: { value: string; label: StringKey; selected: boolean }[]; note?: StringKey }[];
}

/**
 * The Surf screen as data (plan P8): the two spots and their condition rows, with the choices marked. The
 * Wave Pool (the movement-flow spec) has its sizes in place of the swell and no tide or wind: its machine sends the
 * same wave in still air. Its Waves row picks Training (its A-frame, 1.0–1.5 m) or the Peeling tube (1.5 and 1.8 m), and
 * its size row shows that kind's sizes.
 */
export function surfModel(choice: SurfChoice, options: SurfModelOptions = {}): SurfModel {
  const pool = choice.spot === 'pool';
  const waves = offeredPoolWaves(choice.conditions.waves, options.online);
  const barrel = poolBarrelChoice(waves);
  return {
    spots: SURF_SPOTS.map((id) => ({
      id, name: `spot.${id}` as StringKey, blurb: (id === 'pool' && options.online ? 'spot.pool.blurb.online' : `spot.${id}.blurb`) as StringKey, selected: id === choice.spot,
    })),
    rows: (!pool ? SEA_ROWS : options.online ? ROOM_POOL_ROWS : POOL_ROWS).map((id) => {
      if (pool && id === 'waves') {
        return {
          id, label: 'cond.waves' as StringKey,
          options: CONDITION_OPTIONS.waves.map((value) => ({ value, label: `cond.waves.${value}` as StringKey, selected: waves === value })),
        };
      }
      if (pool && id === 'swell' && barrel) {
        const size = poolBarrelSize(choice.conditions.swell);
        return {
          id, label: 'cond.size' as StringKey,
          options: (['small', 'big'] as const).map((value) => ({ value, label: `cond.swell.barrel.${value}` as StringKey, selected: size === value })),
        };
      }
      if (pool && id === 'swell') {
        const size = poolSize(choice.conditions.swell);
        const label = !options.online && poolRunRequested() ? 'cond.swell' : 'cond.swell.pool';
        return {
          id, label: 'cond.size' as StringKey,
          options: (['small', 'medium', 'big'] as const).map((value) => ({ value, label: `${label}.${value}` as StringKey, selected: size === value })),
        };
      }
      return {
        id,
        label: `cond.${id}` as StringKey,
        options: CONDITION_OPTIONS[id].map((value) => ({
          value, label: `cond.${id}.${value}` as StringKey, selected: choice.conditions[id] === value,
        })),
        ...(id === 'time' && !options.online && (pool ? barrel && options.tubeLight : options.bigWaveLight) ? { note: (pool ? TUBE_LIGHT : 'cond.time.bigWaveLight') as StringKey } : {}),
      };
    }),
  };
}

/** A line sketch of each spot's seabed, seen from above: waves come in from the top. */
const SKETCHES: Record<SpotName, string> = {
  canyon: '<path d="M4 42c14-2 24-2 36-2s22 0 36 2"/><path d="M62 18L20 34" stroke-dasharray="3 3"/><path d="M4 7h72M4 12h72" opacity=".45"/>',
  pool: '<rect x="4" y="4" width="72" height="40" rx="2"/><path d="M12 38L40 18L68 38" stroke-dasharray="3 3"/><path d="M8 12h64" opacity=".45"/>',
};

function sketch(spot: SpotName): Element {
  return icon(`<svg viewBox="0 0 80 48" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true">${SKETCHES[spot]}</svg>`);
}

function press(group: HTMLElement, chosen: HTMLElement): void {
  for (const button of group.querySelectorAll('button')) button.setAttribute('aria-pressed', String(button === chosen));
}

/**
 * The spot cards and the four condition rows (plan P8), shared by the Surf screen
 * and an online room's creation (N1). Choices apply as they are made; nothing re-renders.
 */
export function createSurfChoices(
  initial: SurfChoice, change: (choice: SurfChoice) => void, forecast?: (choice: SurfChoice) => string, options: SurfModelOptions = {},
): HTMLElement[] {
  const choice: SurfChoice = { spot: initial.spot, conditions: { ...initial.conditions } };
  // An online room runs Training where the Peeling tube was chosen: the tube is solo only.
  if (choice.conditions.waves) choice.conditions.waves = offeredPoolWaves(choice.conditions.waves, options.online);
  const model = surfModel(choice, options);
  // The surf the choice will make (the wave-sizes spec), kept in step with every choice.
  const note = forecast ? el('p', { class: 'choice-note', text: forecast(choice) }) : undefined;
  const changed = (next: SurfChoice) => {
    if (note && forecast) note.textContent = forecast(next);
    change(next);
  };
  const spots = el('div', { class: 'spot-cards', attrs: { role: 'group', 'aria-label': t('surf.title') } });
  const rowsBox = el('div', { class: 'choice-rows' });
  // The rows as the spot has them: rebuilt when the spot changes (the Wave Pool has its own).
  const renderRows = () => {
    const rows = surfModel(choice, options).rows.flatMap((row) => {
      const group = el('div', { class: 'segmented', attrs: { role: 'group', 'aria-label': t(row.label) } });
      for (const option of row.options) {
        const button = el('button', {
          attrs: { type: 'button', 'aria-pressed': String(option.selected) },
          dataset: { nav: '' },
          text: t(option.label),
          on: {
            click: () => {
              (choice.conditions as unknown as Record<string, string>)[row.id] = option.value;
              press(group, button);
              // The pool's Waves choice changes which sizes its size row offers.
              if (row.id === 'waves') renderRows();
              changed({ ...choice, conditions: { ...choice.conditions } });
            },
          },
        });
        group.append(button);
      }
      return [el('div', { class: 'choice-row' }, el('span', { class: 'choice-label', text: t(row.label) }), group), ...(row.note ? [el('p', { class: 'choice-note', text: t(row.note) })] : [])];
    });
    rowsBox.replaceChildren(...rows, ...(note ? [note] : []));
  };
  for (const spot of model.spots) {
    const card = el('button', {
      class: 'spot-card',
      attrs: { type: 'button', 'aria-pressed': String(spot.selected) },
      dataset: { nav: '' },
      on: {
        click: () => {
          const rebuild = choice.spot !== spot.id;
          choice.spot = spot.id;
          press(spots, card);
          if (rebuild) renderRows();
          changed({ ...choice, conditions: { ...choice.conditions } });
        },
      },
    }, sketch(spot.id), el('span', { class: 'spot-text' }, el('strong', { text: t(spot.name) }), el('small', { text: t(spot.blurb) })));
    spots.append(card);
  }
  renderRows();
  return [spots, rowsBox];
}

/** Pick a spot and the conditions (and, in `surfer`, who rides), then paddle out. */
export function createSurfScreen(
  initial: SurfChoice, handlers: { change(choice: SurfChoice): void; paddleOut(): void; walkBeach?(): void; back(): void }, surfer?: Node,
  forecast?: (choice: SurfChoice) => string,
  controllerStatus?: HTMLElement,
  options: SurfModelOptions = {},
): HTMLElement {
  const beach = handlers.walkBeach ? needsGame(el('button', { class: 'button-secondary', attrs: { type: 'button' }, dataset: { nav: '' }, text: t('surf.walkBeach'), on: { click: handlers.walkBeach } })) : undefined;
  if (beach) beach.hidden = initial.spot !== 'canyon';
  return el('section', { class: 'screen screen-panel', attrs: { 'aria-label': t('surf.title') } },
    el('div', { class: 'panel' },
      el('header', { class: 'panel-header' },
        el('button', { class: 'icon-back', attrs: { type: 'button', 'aria-label': t('surf.back') }, dataset: { nav: '' }, on: { click: handlers.back } }, icon(ICONS.back)),
        el('h2', { text: t('surf.title') })),
      ...createSurfChoices(initial, (choice) => {
        if (beach) beach.hidden = choice.spot !== 'canyon';
        handlers.change(choice);
      }, forecast, options),
      surfer,
      el('footer', { class: 'panel-footer' },
        controllerStatus, beach,
        needsGame(el('button', { class: 'button-primary', attrs: { type: 'button' }, dataset: { nav: '', navDefault: '' }, text: t('surf.paddleOut'), on: { click: handlers.paddleOut } })))));
}
