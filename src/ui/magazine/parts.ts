import { el } from '../dom';

/** The parts the magazine's pages are put together from (their looks: home.css and pages.css). Each can be reached with the arrows and a pad (`data-nav`). */

type Press = () => void;
/** `key` names a part, so that the mark finds it again on a page drawn anew. */
interface PartProps { key?: string; first?: boolean; attrs?: Record<string, string> }

const data = ({ key, first }: PartProps): Record<string, string> => ({ nav: '', ...(key ? { focusKey: key } : {}), ...(first ? { navDefault: '' } : {}) });

/** A big word that opens or begins something. */
export function word(text: string, press: Press, props: PartProps = {}): HTMLButtonElement {
  return el('button', { class: 'bl-word', attrs: { type: 'button', ...props.attrs }, dataset: data(props), on: { click: press } }, el('span', { text }));
}

export function small(text: string, press: Press, props: PartProps = {}): HTMLButtonElement {
  return el('button', { class: 'bl-small', attrs: { type: 'button', ...props.attrs }, dataset: data(props), text, on: { click: press } });
}

export interface Choice { value: string; label: string; selected: boolean; swatch?: string }

/** A row of choices: the one chosen is a dark block. */
export function choices(id: string, label: string, options: readonly Choice[], pick: (value: string) => void): HTMLElement {
  return el('div', { class: 'bl-choices', attrs: { role: 'group', 'aria-label': label } }, ...options.map((option) => el('button', {
    class: 'bl-choice', attrs: { type: 'button', 'aria-pressed': String(option.selected) }, dataset: data({ key: `${id}:${option.value}` }), on: { click: () => pick(option.value) },
  }, option.swatch ? el('i', { attrs: { style: `--bl-dot: ${option.swatch}` } }) : null, el('span', { text: option.label }))));
}

/** Puts `children` into `root`; the mark stays on the part with the same name, or stands on the one chosen in its place. */
export function redraw(root: HTMLElement, ...children: (Node | null | undefined | false)[]): void {
  const key = root.contains(document.activeElement) ? (document.activeElement as HTMLElement).dataset.focusKey : undefined;
  root.replaceChildren(...children.filter((child): child is Node => Boolean(child)));
  if (!key) return;
  const named = root.querySelector<HTMLElement>(`[data-focus-key="${CSS.escape(key)}"]`) ?? root.querySelector<HTMLElement>(`[data-focus-key^="${CSS.escape(key.split(':')[0])}:"][aria-pressed="true"]`);
  named?.focus({ preventScroll: true });
}

export function sidePage(title: string, back: HTMLButtonElement, body: HTMLElement, ...beside: HTMLElement[]): HTMLElement {
  return el('section', { class: 'bl-view bl-settings', attrs: { 'aria-label': title } },
    el('div', { class: 'bl-side' }, el('div', { class: 'bl-top' }, back, el('span', { dataset: { song: '' } })),
      el('h2', { class: 'bl-title', text: title }), ...beside, el('span', { dataset: { line: '' } })),
    body);
}
