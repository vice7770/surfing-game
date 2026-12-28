import type { SettingsTab } from '../../game/Settings';
import { credits } from '../credits';
import { el } from '../dom';
import { settingsModel, type Row } from '../settingsModel';
import { settingsWorks, TABS, type SettingsScreenOptions } from '../SettingsScreen';
import { t, type StringKey } from '../strings';
import { choices, redraw, sidePage, small } from './parts';

type Binding = Extract<Row, { kind: 'binding' }>;
const MAGAZINE_TABS = [...TABS, 'credits'] as const;

function creditRows(): HTMLElement[] {
  const rows = credits.flatMap(({ heading, note, entries }) => [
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
  return [...rows, el('p', { class: 'bl-note', text: t('credits.rest') })];
}

/** `beside`: opened from a pause, on the pause's own paper, so that the game's picture stays in view and nothing moves. */
export function createSettingsPage(options: SettingsScreenOptions, beside = false): { root: HTMLElement; dispose(): void } {
  const { store } = options;
  let tab: SettingsTab | 'credits' = 'gameplay';
  const tabs = el('div', { class: 'bl-tabs', attrs: { role: 'tablist', 'aria-label': t('settings.title') } });
  const status = el('p', { class: 'bl-error', attrs: { role: 'status' } }), rows = el('div'), body = el('div', { class: 'bl-body' }, rows);
  const works = settingsWorks(options, status, () => draw());

  /** The two keys and the two buttons of one move stand in one row. */
  const keys = (four: Binding[]) => el('div', { class: 'bl-keys' }, ...four.map((binding) => {
    const key: HTMLButtonElement = el('button', {
      class: 'bl-key', attrs: { type: 'button', 'aria-label': `${binding.label}, ${t(binding.device === 'keyboard' ? 'settings.keyboard' : 'settings.gamepad')}: ${binding.value}` },
      dataset: { nav: '', focusKey: binding.id }, text: binding.value, on: { click: () => works.captureBinding(key, binding) },
    });
    return key;
  }));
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
    redraw(tabs, ...MAGAZINE_TABS.map((id) => el('button', {
      class: 'bl-choice', attrs: { type: 'button', role: 'tab', 'aria-selected': String(id === tab) }, dataset: { nav: '', focusKey: `tab:${id}`, ...(id === 'gameplay' ? { navDefault: '' } : {}) },
      on: { click: () => { tab = id; status.textContent = ''; draw(); body.scrollTop = 0; } },
    }, el('span', { text: t(`settings.${id}` as StringKey) }))));
    if (tab === 'credits') return redraw(rows, ...creditRows());
    const current = tab;
    const model = settingsModel(current, store.value, options.context());
    redraw(rows, ...model.map((row, n) => {
      if (row.kind === 'heading') return el('h3', { class: 'bl-heading', text: row.label });
      // The model lists a move's four one after the other.
      const again = model[n - 1];
      if (row.kind === 'binding' && again?.kind === 'binding' && again.action === row.action) return null;
      const more = [('nextWave' in row && row.nextWave) ? t('settings.nextWave') : '', row.help ?? ''].filter(Boolean).join('. ');
      return el('div', { class: 'bl-row' }, el('span', {}, row.label, more ? el('small', { text: more }) : null),
        row.kind === 'binding' ? keys(model.filter((one): one is Binding => one.kind === 'binding' && one.action === row.action)) : part(row));
    }), status, el('div', { class: 'bl-row bl-row--last' }, small(t('settings.reset'), () => store.resetTab(current), { key: 'reset' })));
  };

  const title = t('settings.title'), back = small(t('surf.back'), options.onBack);
  const root = beside
    ? el('section', { class: 'bl bl-sheet bl-set', attrs: { 'aria-label': title } }, el('div', { class: 'bl-set-head' }, back, el('h2', { class: 'bl-title', text: title }), tabs), body)
    : sidePage(title, back, body, tabs);
  const stop = store.subscribe(draw), stopExternal = options.external?.(draw);
  draw();
  return { root, dispose: () => { works.cancelCapture(); stop(); stopExternal?.(); } };
}
