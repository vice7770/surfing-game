import { readPads, type PadKind, type PadState } from '../game/Bindings';
import { padKey } from '../game/Sticks';
import type { SettingsStore, SettingsTab } from '../game/Settings';
import { el, icon } from './dom';
import { ICONS } from './icons';
import { applyRow, settingsModel, type Row, type SettingsContext } from './settingsModel';
import { t, type StringKey } from './strings';

export const TABS: readonly SettingsTab[] = ['gameplay', 'graphics', 'controls', 'audio', 'accessibility'];
export const CANCEL_BUTTON = 1;

export interface SettingsScreenOptions {
  store: SettingsStore;
  context: () => SettingsContext;
  onBack(): void;
  onRedetect(): void;
  /** While a binding waits for a key or button, the menu's own keys and buttons stand down. */
  onCapture(capturing: boolean, consumedButton?: number): void;
  pads?: () => PadState[];
  /** Connect the Steam Controller: Chrome's chooser (spec C1). */
  onSteamConnect?(): void;
  /** Something outside the store the rows show changed (the Steam Controller came or went); returns the undo. */
  external?(listener: () => void): () => void;
}

/** What a press on a row does, whatever the screen looks like. `status` says why a key can't be used; `render` puts the row back as it was. */
export function settingsWorks(options: SettingsScreenOptions, status: HTMLElement, render: () => void): {
  apply(id: string, value: string | number | boolean): void;
  cancelCapture(): void;
  readonly capturing: boolean;
  padsAt(time: number): PadState[];
  /** `restore` puts back what stood on the button, where that is more than a name. */
  captureBinding(button: HTMLButtonElement, row: Extract<Row, { kind: 'binding' }>, restore?: () => void): void;
  press(id: string): void;
} {
  // The drawing and capture can both ask on the same animation frame.
  const read = options.pads ?? readPads;
  let sampled: number | undefined, pads: PadState[] = [];
  const padsAt = (time: number) => {
    if (time !== sampled) { sampled = time; pads = read(); }
    return pads;
  };
  const apply = (id: string, value: string | number | boolean, padKind?: PadKind) => {
    const context = options.context();
    const change = applyRow(options.store.value, id, value, padKind ? { ...context, padKind } : context);
    if (!change) {
      status.textContent = t('settings.cantBind');
      render();
      return;
    }
    status.textContent = '';
    options.store.update(change.tab, change.patch as never);
  };

  let cancelCapture: (() => void) | undefined;
  const captureBinding = (button: HTMLButtonElement, row: Extract<Row, { kind: 'binding' }>, restore = () => { button.textContent = row.value; }) => {
    cancelCapture?.();
    options.onCapture(true);
    const label = button.getAttribute('aria-label');
    button.textContent = t(row.device === 'keyboard' ? 'settings.pressKey' : 'settings.pressButton');
    if (label) button.setAttribute('aria-label', button.textContent);
    button.classList.add('is-capturing');
    let frame: number;
    const finish = (value?: string | number, consumedButton?: number, kind?: PadKind) => {
      if (cancelCapture !== finish) return;
      cancelCapture = undefined;
      cancelAnimationFrame(frame);
      window.removeEventListener('keydown', onKey, { capture: true });
      restore();
      if (label) button.setAttribute('aria-label', label);
      button.classList.remove('is-capturing');
      options.onCapture(false, consumedButton);
      if (value !== undefined) apply(row.id, value, kind);
    };
    cancelCapture = finish;
    // Capture phase, stopped there, so neither the ride controls nor the menu see the key.
    const onKey = (event: KeyboardEvent) => {
      event.preventDefault();
      event.stopImmediatePropagation();
      if (event.code === 'Escape') finish();
      else if (row.device === 'keyboard') finish(event.code);
    };
    window.addEventListener('keydown', onKey, { capture: true });
    // Ignore the press that opened the choice, only on the pad that made it.
    const held = new Map(read().map((pad, i) => [padKey(pad, i), [...pad.buttons]]));
    const poll = (time: number) => {
      if (!button.isConnected) return finish();
      const pads = padsAt(time);
      for (const [i, pad] of pads.entries()) {
        const before = held.get(padKey(pad, i));
        if (pad.buttons[CANCEL_BUTTON] && !before?.[CANCEL_BUTTON]) return finish(undefined, CANCEL_BUTTON);
        before?.forEach((_, button) => { if (!pad.buttons[button]) before[button] = false; });
      }
      if (row.device === 'gamepad') {
        for (const [i, pad] of pads.entries()) {
          const before = held.get(padKey(pad, i));
          const index = pad.buttons.findIndex((down, button) => down && !before?.[button]);
          if (index >= 0) return finish(index, index, pad.kind ?? 'standard');
        }
      }
      frame = requestAnimationFrame(poll);
    };
    frame = requestAnimationFrame(poll);
  };

  return { apply, padsAt, get capturing() { return !!cancelCapture; }, captureBinding, cancelCapture: () => cancelCapture?.(), press: (id) => (id === 'steamConnect' ? options.onSteamConnect?.() : options.onRedetect()) };
}

/**
 * Settings (plan P8): four tabs whose rows come from `settingsModel`. Every change
 * applies at once through the store; each tab has its own Reset.
 */
export function createSettingsScreen(options: SettingsScreenOptions): { root: HTMLElement; dispose(): void } {
  const { store } = options;
  let tab: SettingsTab = 'gameplay';
  const tabBar = el('div', { class: 'settings-tabs', attrs: { role: 'tablist' } });
  const body = el('div', { class: 'settings-body' });
  const status = el('p', { class: 'settings-status', attrs: { role: 'status' } });
  const root = el('section', { class: 'screen screen-panel', attrs: { 'aria-label': t('settings.title') } },
    el('div', { class: 'panel panel-settings' },
      el('header', { class: 'panel-header' },
        el('button', { class: 'icon-back', attrs: { type: 'button', 'aria-label': t('settings.back') }, dataset: { nav: '' }, on: { click: options.onBack } }, icon(ICONS.back)),
        el('h2', { text: t('settings.title') })),
      tabBar,
      body,
      status,
      el('footer', { class: 'panel-footer' },
        el('button', { class: 'button-secondary', attrs: { type: 'button' }, dataset: { nav: '' }, text: t('settings.reset'), on: { click: () => store.resetTab(tab) } }))));

  const { apply, captureBinding, cancelCapture, press } = settingsWorks(options, status, () => render());

  const control = (row: Row): HTMLElement => {
    if (row.kind === 'choice') {
      return el('div', { class: 'segmented', attrs: { role: 'group', 'aria-label': row.label } }, ...row.options.map((option) => el('button', {
        attrs: { type: 'button', 'aria-pressed': String(option.value === row.value) },
        dataset: { nav: '', focusKey: `${row.id}:${option.value}` },
        text: option.label,
        on: { click: () => apply(row.id, option.value) },
      })));
    }
    if (row.kind === 'toggle') {
      return el('button', {
        class: 'switch',
        attrs: { type: 'button', 'aria-pressed': String(row.value), 'aria-label': row.label },
        dataset: { nav: '', focusKey: row.id },
        text: t(row.value ? 'settings.on' : 'settings.off'),
        on: { click: () => apply(row.id, !row.value) },
      });
    }
    if (row.kind === 'slider') {
      const output = el('output', { text: `${Math.round(row.value * 100)} %` });
      const input = el('input', {
        attrs: { type: 'range', min: String(row.min), max: String(row.max), step: String(row.step), value: String(row.value), 'aria-label': row.label },
        dataset: { nav: '', focusKey: row.id },
        on: {
          input: () => { output.textContent = `${Math.round(Number(input.value) * 100)} %`; },
          change: () => apply(row.id, Number(input.value)),
        },
      });
      return el('div', { class: 'slider' }, input, output);
    }
    if (row.kind === 'button') {
      const button = el('button', { class: 'button-secondary', attrs: { type: 'button' }, dataset: { nav: '', focusKey: row.id }, text: row.action, on: { click: () => press(row.id) } });
      button.disabled = row.disabled;
      return button;
    }
    return el('span');
  };

  const render = () => {
    cancelCapture();
    const focusKey = (document.activeElement as HTMLElement | null)?.dataset?.focusKey;
    tabBar.replaceChildren(...TABS.map((id) => el('button', {
      class: 'settings-tab',
      attrs: { type: 'button', role: 'tab', 'aria-selected': String(id === tab) },
      dataset: { nav: '', focusKey: `tab:${id}`, ...(id === 'gameplay' ? { navDefault: '' } : {}) },
      text: t(`settings.${id}` as StringKey),
      on: { click: () => { tab = id; status.textContent = ''; render(); } },
    })));
    const rows = settingsModel(tab, store.value, options.context());
    const children: HTMLElement[] = [];
    let bindingHead = false;
    for (let i = 0; i < rows.length; i += 1) {
      const row = rows[i];
      if (row.kind === 'heading') {
        children.push(el('h3', { class: 'panel-subhead', text: row.label }));
      } else if (row.kind === 'binding') {
        if (!bindingHead) {
          bindingHead = true;
          children.push(el('div', { class: 'binding-row binding-head' }, el('span'), el('span', { text: t('settings.keyboard') }), el('span', { text: t('settings.gamepad') })));
        }
        // An action's two keys and two buttons share one line.
        const group = rows.slice(i, i + 4) as Extract<Row, { kind: 'binding' }>[];
        i += 3;
        const bindingButton = (binding: typeof group[number]) => {
          const button = el('button', { class: 'binding', attrs: { type: 'button' }, dataset: { nav: '', focusKey: binding.id }, text: binding.value });
          button.addEventListener('click', () => captureBinding(button, binding));
          return button;
        };
        const help = row.help ? el('small', { class: 'setting-help', text: row.help }) : null;
        children.push(el('div', { class: 'binding-row' },
          el('span', { class: 'setting-label' }, row.label, help),
          el('span', { class: 'binding-keys' }, bindingButton(group[0]), bindingButton(group[1])),
          el('span', { class: 'binding-keys' }, bindingButton(group[2]), bindingButton(group[3]))));
      } else {
        const nextWave = 'nextWave' in row && row.nextWave ? el('span', { class: 'badge-inline', text: t('settings.nextWave') }) : null;
        const help = 'help' in row && row.help ? el('small', { class: 'setting-help', text: row.help }) : null;
        children.push(el('div', { class: 'setting-row' }, el('span', { class: 'setting-label' }, row.label, nextWave, help), control(row)));
      }
    }
    body.replaceChildren(...children);
    if (focusKey) root.querySelector<HTMLElement>(`[data-focus-key="${CSS.escape(focusKey)}"]`)?.focus({ preventScroll: true });
  };

  const stop = store.subscribe(render);
  const stopExternal = options.external?.(render);
  render();
  return { root, dispose: () => { cancelCapture(); stop(); stopExternal?.(); } };
}
