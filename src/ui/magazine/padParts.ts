import { ACTION_CONTEXT, ACTIONS, shownInputs, type Action, type Bindings, type PadKind } from '../../game/Bindings';
import type { SteamStatus } from '../../game/steam/SteamControllerDriver';
import { el, icon } from '../dom';
import { FACES, inputMark, inputPart, stickMark, type InputMark } from '../inputMarks';
import { t, type StringKey } from '../strings';

/*
 * What the drawings of the keys and the pads are put together from (`controlsPicture.ts`, `steamPicture.ts`): the names of the moves, where the names stand
 * beside a pad, and the shapes of its buttons.
 */

/** Many keys do one thing lying down and another standing. */
export type Moment = 'lying' | 'standing';
export interface PictureContext { padKind?: PadKind; frontPump?: boolean; backFoot?: boolean; record?: boolean; steam?: SteamStatus }
export type Side = 'left' | 'right';
interface Point { x: number; y: number }
/** One name with its mark. `second`: another button that does the same with it, as the cross steers with two of its arms. */
export interface Line { input: string | number; second?: number; mark: InputMark; words: string; actions: string[] }
/** Names that belong to one part of the pad. `to`: where their line ends, at the part; `via`: the points it passes on its way there, from the names on. */
export interface PadGroup { side: Side; lines: Line[]; top: number; to: Point; via?: Point[] }
/** The same before it has its place. `by`: how high its line would like to leave the names; else as high as the part. */
export type Wish = Omit<PadGroup, 'top' | 'side'> & { by?: number };

/** What each key or button does at this moment, in the order of the moves. Nothing is left out: a key that isn't in the drawing is in here too. */
export function inputsAt(bindings: Bindings, device: 'keyboard' | 'gamepad', moment: Moment, { frontPump, backFoot, record }: PictureContext): Map<string | number, Action[]> {
  const does = new Map<string | number, Action[]>();
  for (const action of ACTIONS) {
    if ((action === 'frontPump' && !frontPump) || (action === 'backFoot' && !backFoot) || (action === 'record' && !record)) continue;
    const when = ACTION_CONTEXT[action];
    if (when !== 'always' && when !== (moment === 'lying' ? 'prone' : 'standing')) continue;
    for (const input of shownInputs(bindings, device, action, backFoot ?? false)) if (input !== undefined) does.set(input, [...(does.get(input) ?? []), action]);
  }
  // Standing, a button of the back foot's is the back foot's alone (`Controls.takeFootInputs`).
  for (const [input, actions] of does) if (actions.includes('backFoot')) does.set(input, ['backFoot']);
  return does;
}

/** Every drawing names a move alike, and shorter than the list where its name is too long for a key. */
export const says = (action: Action, moment: Moment) => {
  if (action === 'popUp') return t(moment === 'lying' ? 'keys.popUp' : 'keys.lieDown');
  return t((SHORT.has(action) ? `keys.${action}` : `action.${action}`) as StringKey);
};
const SHORT = new Set<Action>(['hand', 'retry', 'callLeft', 'callRight', 'callParty', 'callNice', 'pause', 'compress', 'duckDive', 'record']);

/** A shape and what it does, in one line. */
export const said = ({ input, second, mark, words, actions }: Line) =>
  el('span', { class: 'bl-said', dataset: { input: String(input), does: actions.join(' '), ...(second === undefined ? {} : { second: String(second) }) } }, inputPart(mark), el('span', { text: words }));

/** What the buttons, the cross and the two sticks of a pad do. A part without a move has no line. */
export interface PadNames { buttons(...buttons: number[]): Line[]; cross: Line[]; sticks: Record<Side, Line[]> }

export function padNames(bindings: Bindings, trimStick: Side, moment: Moment, context: PictureContext): PadNames {
  const kind = context.padKind ?? 'standard', does = inputsAt(bindings, 'gamepad', moment, context);
  const line = (button: number): Line[] => {
    const mark = inputMark(button, kind);
    // A pad without buttons at its back names them only for a move that has no other button.
    const actions = (does.get(button) ?? []).filter((action) => kind !== 'standard' || button < 17 || bindings.gamepad[action].every((other) => other >= 17));
    // The stick's letter stands for tilting it: a move on its button says that it is pressed.
    const words = actions.map((action) => says(action, moment)).join(', ');
    return actions.length && mark.shape !== 'none' ? [{ input: button, mark, words: mark.shape === 'press' ? t('keys.press', { move: words }) : words, actions }] : [];
  };
  const buttons = (...all: number[]) => all.flatMap(line);
  const way = (side: Side, across: boolean, words: StringKey, action: string): Line => ({
    input: `${side}:${across ? 'x' : 'y'}`, mark: stickMark(side, across ? 'left right' : 'up down', t(side === 'left' ? 'hud.stick' : 'hud.rightStick')), words: t(words), actions: [action],
  });
  const [left, right] = [line(14), line(15)];
  const steers = left[0]?.actions.join() === 'steerLeft' && right[0]?.actions.join() === 'steerRight';
  const turns: Line[] = steers ? [{ input: 14, second: 15, mark: { shape: 'cross', arms: 'left right', text: t('keys.cross') }, words: t('keys.steer'), actions: ['steerLeft', 'steerRight'] }] : [...left, ...right];
  const trims = (side: Side) => (moment === 'standing' && trimStick === side ? [way(side, false, 'keys.trim', 'trim')] : []);
  return {
    buttons, cross: [...buttons(12), ...turns, ...buttons(13)],
    sticks: {
      left: [way('left', true, 'keys.steer', 'steer'), ...trims('left'), ...buttons(10)],
      right: [way('right', true, 'keys.look', 'look'), ...(trimStick === 'left' ? [way('right', false, 'keys.lift', 'lift')] : trims('right')), ...buttons(11)],
    },
  };
}

/*
 * A drawn pad, in tenths of an em, stands round its middle: x is 0 there. The names stand in two columns beside it, and from there the lines lead to the parts.
 */
export const WIDE = 510, COLUMN = 133, ROW = 16.5, GAP = 5;
/** The names of one side one under the other. */
export const namesHigh = (groups: readonly { lines: readonly Line[] }[]) => groups.filter(({ lines }) => lines.length).reduce((sum, { lines }) => sum + lines.length * ROW + GAP, -GAP);

/** Each group stands beside its part where it can. Where the names are many, they close up, between `from` and `to`. */
export function settle(side: Side, wishes: readonly Wish[], from: number, to: number): PadGroup[] {
  const groups = wishes.filter(({ lines }) => lines.length).map(({ by, ...group }) => ({ ...group, side, top: (by ?? (group.via?.[0] ?? group.to).y) - group.lines.length * ROW / 2 }));
  let least = from, last = to + GAP;
  for (const group of groups) {
    group.top = Math.max(least, group.top);
    least = group.top + group.lines.length * ROW + GAP;
  }
  for (const group of [...groups].reverse()) {
    group.top = Math.min(group.top, last - GAP - group.lines.length * ROW);
    last = group.top;
  }
  return groups.map((group) => ({ ...group, top: Math.round(group.top * 10) / 10 }));
}

/** The parts of a pad as SVG: each has its button's number, so that it can turn dark, and is grey when something is on it. */
export function partsOf(kind: PadKind, groups: readonly PadGroup[]) {
  const used = new Set(groups.flatMap(({ lines }) => lines.flatMap(({ input, second }) => [`${input}`, `${second}`])));
  const part = (input: number | string, shape: string, x?: number, y?: number, text = x === undefined ? '' : inputMark(input as number, kind).text) =>
    `<g data-input="${input}" class="bl-part${used.has(`${input}`) ? ' is-used' : ''}">${shape}${x === undefined ? '' : `<text x="${x}" y="${y}">${text}</text>`}</g>`;
  return {
    part,
    /** A box round its middle; `named`: with the button's name on it. */
    box: (input: number, x: number, y: number, w: number, h: number, r: number, named = false) => part(input, `<rect x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" rx="${r}"/>`, ...(named ? [x, y] as const : [])),
    round: (input: number, x: number, y: number, r: number) => {
      const { face } = inputMark(input, kind), circle = `<circle cx="${x}" cy="${y}" r="${r}"/>`;
      return face ? part(input, `${circle}<path class="bl-face" transform="translate(${x - 6} ${y - 6}) scale(.75)" d="${FACES[face]}"/>`) : part(input, circle, x, y);
    },
    /** The ring is for tilting the stick, its middle moves with it and is its button. */
    stick: (side: Side, x: number, y: number, ring: number, middle: number) => `${part(`${side}:x`, `<circle cx="${x}" cy="${y}" r="${ring}"/>`)}<g data-stick="${side}">${part(side === 'left' ? 10 : 11, `<circle cx="${x}" cy="${y}" r="${middle}"/>`, x, y, side === 'left' ? 'L' : 'R')}</g>`,
  };
}

/** The picture of a pad, and the names beside it. */
export const padded = (groups: readonly PadGroup[], high: number, drawing: string): HTMLElement =>
  el('div', { class: 'bl-padded', attrs: { style: `--high: ${high / 10}` } }, icon(`<svg viewBox="${-WIDE / 2} 0 ${WIDE} ${high}" focusable="false">${drawing}</svg>`),
    ...groups.map(({ side, lines, top }) => el('div', { class: `bl-names bl-names--${side}`, attrs: { style: `--top: ${top / 10}` } }, ...lines.map(said))));
