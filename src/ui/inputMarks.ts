import { buttonLabel, keyLabel, type PadKind } from '../game/Bindings';
import { el } from './dom';
import { t } from './strings';

/** What a key or a button looks like, so that it can be drawn in the shape it has under the finger (its looks: magazine/controls.css). */
export type InputShape = 'key' | 'round' | 'shoulder' | 'trigger' | 'flat' | 'rear' | 'press' | 'cross' | 'stick' | 'none';
/** `arms`: which arms of the cross count; of a stick, its letter and which ways it goes. */
export interface InputMark { shape: InputShape; text: string; arms?: string; face?: keyof typeof FACES }
/** The signs that are drawn, in a square of 16: letters of a font have them in too many sizes. The same are in controls.css. */
export const FACES = { '✕': 'M3 3l10 10M13 3L3 13', '○': 'M8 2.2a5.8 5.8 0 1 0 .01 0Z', '□': 'M2.7 2.7h10.6v10.6H2.7Z', '△': 'M8 1.8l6.5 11.4h-13Z' };
export const stickMark = (side: 'left' | 'right', arms: 'left right' | 'up down', text: string): InputMark => ({ shape: 'stick', text, arms: `${side === 'left' ? 'L' : 'R'} ${arms}` });

const ARMS = ['up', 'down', 'left', 'right'];
const SHAPES: readonly InputShape[] = ['round', 'round', 'round', 'round', 'shoulder', 'shoulder', 'trigger', 'trigger', 'flat', 'flat', 'press', 'press', 'cross', 'cross', 'cross', 'cross', 'flat', 'rear', 'rear', 'rear', 'rear', 'flat'];

/** A key code, or a pad's button by its number: the shape, and the name printed on it. */
export function inputMark(input: string | number | undefined, kind: PadKind = 'standard'): InputMark {
  if (typeof input === 'string') {
    // Shift and its like are there twice: side by side one has to see which is which.
    const side = /^(?:Shift|Control|Alt|Meta)(Left|Right)$/.exec(input)?.[1], key = input === 'Escape' ? 'Esc' : keyLabel(input);
    return { shape: 'key', text: side ? t(side === 'Left' ? 'keys.left' : 'keys.right', { key }) : key };
  }
  const text = buttonLabel(input, kind);
  if (input === undefined || text === '—') return { shape: 'none', text: '—' };
  // A DualSense has its touchpad where a Steam Controller has its first rear button.
  const shape = kind === 'dualsense' && input === 17 ? 'flat' : SHAPES[input] ?? 'flat';
  return shape === 'cross' ? { shape, text, arms: ARMS[input - 12] } : text in FACES ? { shape, text, face: text as keyof typeof FACES } : { shape, text };
}

/** The mark as a part of a line. The cross and the stick are drawn, so they carry their name for a screen reader. */
export function inputPart({ shape, text, arms, face }: InputMark, className = 'bl-in'): HTMLElement {
  if (shape === 'stick') return el('span', { class: className, dataset: { shape, arms: arms!.slice(2) }, attrs: { role: 'img', 'aria-label': text }, text: arms![0] });
  if (face) return el('span', { class: className, dataset: { shape, face }, attrs: { role: 'img', 'aria-label': text } });
  if (shape === 'cross') return el('span', { class: className, dataset: { shape, arms: arms! }, attrs: { role: 'img', 'aria-label': text } });
  return el('span', { class: className, dataset: { shape }, text });
}
