import { shownInputs } from '../../game/Bindings';
import type { SettingsTab } from '../../game/Settings';
import { el } from '../dom';
import { inputMark, inputPart } from '../inputMarks';
import { settingsModel, type Row } from '../settingsModel';
import { CANCEL_BUTTON, settingsWorks, TABS, type SettingsScreenOptions } from '../SettingsScreen';
import { t, type StringKey } from '../strings';
import type { ControlsPicture } from './controlsPicture';
import { extras, fetchExtras } from './extras';
import { choices, redraw, sidePage, small } from './parts';

type Binding = Extract<Row, { kind: 'binding' }>;
const MAGAZINE_TABS = [...TABS, 'credits'] as const;

/** The credits come a moment after the page (`extras.ts`). Where they can't be fetched, the music's own file has what its licences ask for. */
function creditRows(missing: boolean): HTMLElement[] {
  const rows = extras()?.credits.flatMap(({ heading, note, entries }) => [
    el('h3', { class: 'bl-heading', text: heading }),
    ...entries.map(({ title, maker, licence, licenceUrl, page }, index) => {
      const link = (label: string, href: string) => el('a', {
        class: 'bl-small', text: label, dataset: { nav: '', focusKey: `credit:${heading}:${index}:${label}` },
        attrs: { href, target: '_blank', rel: 'noopener', 'aria-label': t('credits.link', { label, title, maker }) },
      });
      return el('div', { class: 'bl-row' }, el('span', {}, title, el('small', { text: maker })),
        el('div', { class: 'bl-links' }, link(licence, licenceUrl), link(t('credits.source'), page)));
    }),
    ...(note ? [el('p', { class: 'bl-note', text: note })] : []),
  ]);
  if (!rows) {
    const file = 'music/CREDITS.txt';
    return missing ? [el('p', { class: 'bl-note' }, `${t('credits.missing')} `, el('a', { class: 'bl-small', text: file, dataset: { nav: '', focusKey: 'credit:file' }, attrs: { href: file, target: '_blank', rel: 'noopener' } }))] : [];
  }
  return [...rows, el('p', { class: 'bl-note', text: t('credits.rest') })];
}

/** `beside`: opened from a pause, on the pause's own paper, so that the game's picture stays in view and nothing moves. */
export function createSettingsPage(options: SettingsScreenOptions, beside = false): { root: HTMLElement; dispose(): void } {
  const { store } = options;
  let tab: SettingsTab | 'credits' = 'gameplay';
  const tabs = el('div', { class: 'bl-tabs', attrs: { role: 'tablist', 'aria-label': t('settings.title') } });
  const status = el('p', { class: 'bl-error', attrs: { role: 'status' } }), rows = el('div'), body = el('div', { class: 'bl-body' }, rows);
  const works = settingsWorks(options, status, () => draw());

  let picture: ControlsPicture | undefined, missing = false, over = false;
  /** What the player has marked or points at in the list stays where it is, however high the drawing above it becomes. A row drawn anew is found by its name. */
  const steady = (change: () => void) => {
    const held = rows.contains(document.activeElement) ? document.activeElement as HTMLElement : rows.querySelector<HTMLElement>(':hover');
    if (!held || picture?.root.contains(held)) return change();
    const { top } = held.getBoundingClientRect(), key = held.dataset.focusKey;
    change();
    const now = held.isConnected ? held : key && rows.querySelector(`[data-focus-key="${CSS.escape(key)}"]`);
    if (now) body.scrollTop += now.getBoundingClientRect().top - top;
  };
  const drawPicture = () => extras()?.controlsPicture(works.padsAt, (asked) => {
    if (works.capturing && !asked) return false;
    steady(draw);
  }, () => {
    const first = rows.querySelector<HTMLElement>('.bl-key'), list = first?.closest('.bl-row')?.parentElement;
    // The list begins where the page began, so its head stands over the first key and not on it.
    if (list) body.scrollTop += list.getBoundingClientRect().top - body.getBoundingClientRect().top - parseFloat(getComputedStyle(body).paddingTop);
    first?.focus();
  }, () => works.press('steamConnect'));
  /** The drawing has come after the page: it goes above the list, and what the player has marked or points at stays where it is. */
  const arrive = () => {
    if (over) return;
    missing = !extras();
    picture = drawPicture();
    if (tab === 'credits') draw();
    const drawn = picture;
    if (tab === 'controls' && drawn) steady(() => {
      drawn.draw(store.value, options.context());
      rows.prepend(drawn.root);
    });
  };
  /** The list has the names of the pad that is drawn. With the keyboard drawn, of the one plugged in: the page's own look at the pads is a little ahead of the game's. */
  const context = () => { const said = options.context(); return { ...said, padKind: picture?.padKind ?? said.padKind }; };

  /** The two keys of a move, or its two buttons, each in the shape it has. */
  const keys = (two: Binding[]) => el('div', { class: 'bl-keys' }, ...two.map((binding) => {
    const now = context(), input = shownInputs(store.value.controls.bindings, binding.device, binding.action, now.backFoot ?? false)[binding.slot];
    const mark = inputMark(input, now.padKind);
    const key: HTMLButtonElement = el('button', {
      class: 'bl-key', attrs: { type: 'button', 'aria-label': `${binding.label}, ${t(binding.device === 'keyboard' ? 'settings.keyboard' : 'settings.gamepad')}: ${mark.text}` },
      dataset: { nav: '', focusKey: binding.id, ...(input === undefined ? {} : { input: String(input) }) }, on: { click: () => works.captureBinding(key, binding, () => key.replaceChildren(inputPart(mark))) },
    }, inputPart(mark));
    return key;
  }));
  /** Two sides, always in the same place: the keyboard's and the pad's, each with a small drawing of its kind. */
  const sides = (label: string) => el('div', { class: 'bl-row bl-row--keys bl-row--sides' }, el('h3', { class: 'bl-heading', text: label }),
    ...(['keyboard', 'gamepad'] as const).map((device) => el('h4', { class: `bl-side-of bl-side-of--${device}`, text: t(device === 'keyboard' ? 'settings.keyboard' : 'keys.pad') })));
  const part = (row: Exclude<Row, Binding>) => {
    if (row.kind === 'choice') return choices(row.id, row.label, row.options.map((option) => ({ ...option, selected: option.value === row.value })), (value) => works.apply(row.id, value));
    if (row.kind === 'toggle') {
      return el('button', {
        class: 'bl-switch', attrs: { type: 'button', role: 'switch', 'aria-checked': String(row.value), 'aria-label': row.label }, dataset: { nav: '', focusKey: row.id }, on: { click: () => works.apply(row.id, !row.value) },
      }, el('span', { text: t(row.value ? 'settings.on' : 'settings.off') }));
    }
    if (row.kind === 'slider') {
      const said = el('output'), slider = el('input', {
        class: 'bl-slider', attrs: { type: 'range', min: String(row.min), max: String(row.max), step: String(row.step), value: String(row.value), 'aria-label': row.label },
        dataset: { nav: '', focusKey: row.id }, on: { input: () => tell(), change: () => works.apply(row.id, Number(slider.value)) },
      });
      const tell = () => {
        const value = Number(slider.value);
        said.textContent = `${Math.round(value * 100)} %`;
        slider.style.setProperty('--bl-at', String((value - row.min) / (row.max - row.min)));
      };
      tell();
      return el('div', { class: 'bl-slide' }, slider, said);
    }
    if (row.kind === 'button') {
      const button = small(row.action, () => works.press(row.id), { key: row.id });
      button.disabled = row.disabled;
      return button;
    }
    return null;
  };

  const draw = () => {
    works.cancelCapture();
    if (tab === 'controls') picture?.draw(store.value, options.context());
    else picture?.stop();
    redraw(tabs, ...MAGAZINE_TABS.map((id) => el('button', {
      class: 'bl-choice', attrs: { type: 'button', role: 'tab', 'aria-selected': String(id === tab) }, dataset: { nav: '', focusKey: `tab:${id}`, ...(id === 'gameplay' ? { navDefault: '' } : {}) },
      on: { click: () => { tab = id; status.textContent = ''; draw(); body.scrollTop = 0; } },
    }, el('span', { text: t(`settings.${id}` as StringKey) }))));
    if (tab === 'credits') return redraw(rows, ...creditRows(missing));
    const current = tab;
    const listed = settingsModel(current, store.value, context());
    // The keys come first, right under their picture; the sticks and the Steam Controller below them.
    const first = listed.findIndex((row) => row.id === 'buttons'), last = first < 0 ? 0 : first + 1 + listed.slice(first + 1).findIndex((_, n, after) => after[n + 1]?.kind !== 'binding') + 1;
    const keyRows = listed.slice(first, last), rest = [...listed.slice(0, Math.max(first, 0)), ...listed.slice(last)];
    const drawn = (model: Row[]) => model.map((row, n) => {
      if (row.id === 'buttons') return sides(row.label);
      if (row.kind === 'heading') return el('h3', { class: 'bl-heading', text: row.label });
      // The model lists a move's four one after the other.
      const again = model[n - 1];
      if (row.kind === 'binding' && again?.kind === 'binding' && again.action === row.action) return null;
      const more = [('nextWave' in row && row.nextWave) ? t('settings.nextWave') : '', row.help ?? ''].filter(Boolean).join('. ');
      const name = el('span', {}, row.label, more ? el('small', { text: more }) : null);
      if (row.kind !== 'binding') return el('div', { class: 'bl-row' }, name, part(row));
      const four = model.filter((one): one is Binding => one.kind === 'binding' && one.action === row.action);
      return el('div', { class: 'bl-row bl-row--keys' }, name, ...(['keyboard', 'gamepad'] as const).map((device) => keys(four.filter((one) => one.device === device))));
    });
    redraw(rows, last > 0 && picture?.root, last > 0 && el('div', {}, el('p', { class: 'bl-how', text: t('keys.how', { cancel: inputMark(CANCEL_BUTTON, context().padKind).text }) }), ...drawn(keyRows)), ...drawn(rest), status, el('div', { class: 'bl-row bl-row--last' }, small(t('settings.reset'), () => store.resetTab(current), { key: 'reset' })));
  };

  const title = t('settings.title'), back = small(t('surf.back'), options.onBack);
  const root = beside
    ? el('section', { class: 'bl bl-sheet bl-set', attrs: { 'aria-label': title } }, el('div', { class: 'bl-set-head' }, back, el('h2', { class: 'bl-title', text: title }), tabs), body)
    : sidePage(title, back, body, tabs);
  const stop = store.subscribe(draw), stopExternal = options.external?.(draw);
  picture = drawPicture();
  if (!picture) void fetchExtras().then(arrive);
  draw();
  return { root, dispose: () => { over = true; works.cancelCapture(); picture?.stop(); stop(); stopExternal?.(); } };
}
