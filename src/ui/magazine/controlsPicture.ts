import { ACTION_CONTEXT, ACTIONS, keyLabel, readPads, shownInputs, type Action, type Bindings, type PadKind, type PadState } from '../../game/Bindings';
import { drivingPad, padKey } from '../../game/Sticks';
import type { GameSettings } from '../../game/Settings';
import { el, icon } from '../dom';
import { FACES, inputMark, inputPart, stickMark, type InputMark } from '../inputMarks';
import { t, type StringKey } from '../strings';
import { choices, redraw, small } from './parts';

/*
 * A keyboard and a pad, drawn, with the name of every move at its key: the top of Settings, Controls. They come from the player's own keys and
 * buttons, so a changed one moves in the picture at once, and what is held down turns dark. All sizes are in em (controls.css gives the em), so
 * nothing here has to be measured, and one picture fits every window that is wide enough for it.
 */

/** Many keys do one thing lying down and another standing. */
export type Moment = 'lying' | 'standing';
export interface PictureContext { padKind?: PadKind; frontPump?: boolean; backFoot?: boolean; record?: boolean }

/** The keys of the drawing, row by row: the code, its width in keys, and what is printed on it where its name in the list is longer. */
export const KEYBOARD: readonly (readonly [code: string, wide: number, print?: string])[][] = [
  [['Escape', 1, 'Esc'], ...[...'1234567890'].map((n) => [`Digit${n}`, 1] as const), ['Minus', 1, '-'], ['Equal', 1, '='], ['Backspace', 2, 'Back']],
  [['Tab', 1.5], ...[...'QWERTYUIOP'].map((n) => [`Key${n}`, 1] as const), ['BracketLeft', 1, '['], ['BracketRight', 1, ']'], ['Backslash', 1.5, '\\']],
  [['CapsLock', 1.75, 'Caps'], ...[...'ASDFGHJKL'].map((n) => [`Key${n}`, 1] as const), ['Semicolon', 1, ';'], ['Quote', 1, '’'], ['Enter', 2.25]],
  [['ShiftLeft', 2], ...[...'ZXCVBNM'].map((n) => [`Key${n}`, 1] as const), ['Comma', 1, ','], ['Period', 1, '.'], ['Slash', 1, '/'], ['ShiftRight', 1], ['ArrowUp', 1], ['Delete', 1, 'Del']],
  [['ControlLeft', 1.25], ['AltLeft', 1.25], ['MetaLeft', 1.25], ['Space', 6.25], ['AltRight', 1], ['ControlRight', 1], ['ArrowLeft', 1], ['ArrowDown', 1], ['ArrowRight', 1]],
];
const DRAWN = new Set(KEYBOARD.flat().map(([code]) => code));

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

/** The keys that do something and are not in the drawing: they are named under it. */
export const beside = (keys: ReadonlyMap<string | number, Action[]>) => [...keys].filter(([code]) => !DRAWN.has(code as string));

/** Both drawings name a move alike, and shorter than the list where its name is too long for a key. */
const says = (action: Action, moment: Moment) => {
  if (action === 'popUp') return t(moment === 'lying' ? 'keys.popUp' : 'keys.lieDown');
  return t((SHORT.has(action) ? `keys.${action}` : `action.${action}`) as StringKey);
};
const SHORT = new Set<Action>(['hand', 'retry', 'callLeft', 'callRight', 'callParty', 'callNice', 'pause', 'compress', 'duckDive', 'record']);

function keyboard(does: ReadonlyMap<string | number, Action[]>, moment: Moment): HTMLElement {
  const cap = ([code, wide, print]: (typeof KEYBOARD)[number][number]) => {
    const actions = does.get(code);
    return el('span', { class: actions ? 'bl-cap is-used' : 'bl-cap', attrs: { style: `--wide: ${wide}` }, dataset: { input: code, ...(actions ? { does: actions.join(' ') } : {}) } },
      el('b', { text: print ?? keyLabel(code) }), ...(actions ?? []).map((action) => el('span', { text: says(action, moment) })));
  };
  const more = beside(does);
  return el('div', { class: 'bl-board' },
    el('div', { class: 'bl-board-keys' }, ...KEYBOARD.map((row) => el('div', {}, ...row.map(cap)))),
    more.length ? el('p', { class: 'bl-also' }, el('span', { text: t('keys.also') }), ...more.map(([code, actions]) => said({ input: code, mark: inputMark(code), words: actions.map((action) => says(action, moment)).join(', '), actions }))) : null);
}

/** A shape and what it does, in one line. */
const said = ({ input, second, mark, words, actions }: Line) =>
  el('span', { class: 'bl-said', dataset: { input: String(input), does: actions.join(' '), ...(second === undefined ? {} : { second: String(second) }) } }, inputPart(mark), el('span', { text: words }));

/*
 * The pad, in tenths of an em, drawn round its middle: x is 0 there, and one side is the mirror of the other. It is a shape of our own and stands for every
 * pad. Where one maker has the left stick above the cross, the others have it below.
 */
const WIDE = 510, COLUMN = 133, ROW = 16.5, GAP = 5, HIGH = 206;
const OUTER = { x: 64, y: 92 }, INNER = { x: 30, y: 131 };
const BODY = 'M-64 51C-44 47-26 54 0 54S44 47 64 51C94 54 105 82 112 116C121 156 122 193 101 199C79 205 69 180 57 166C47 156 22 157 0 157S-47 156-57 166C-69 180-79 205-101 199C-122 193-121 156-112 116C-105 82-94 54-64 51Z';
type Side = 'left' | 'right';
/** `second`: another button that does the same with it, as the cross steers with two of its arms. */
interface Line { input: string | number; second?: number; mark: InputMark; words: string; actions: string[] }
export interface PadGroup { side: Side; /** The part its line goes to. */ to: { x: number; y: number }; lines: Line[]; top: number }

/** The names of one side one under the other; and how far the pad moves down when they need more height than it has. */
const namesHigh = (groups: readonly { lines: readonly Line[] }[]) => groups.filter(({ lines }) => lines.length).reduce((sum, { lines }) => sum + lines.length * ROW + GAP, -GAP);
const padDown = (high: number) => Math.round(Math.max(0, high - HIGH) / 3);
const places = (kind: PadKind) => (kind === 'standard' ? { cross: INNER, stick: OUTER } : { cross: OUTER, stick: INNER });

/** The names beside the pad: which group stands on which side, how far down, and the part its line leads to. */
export function padGroups(bindings: Bindings, trimStick: Side, moment: Moment, context: PictureContext): PadGroup[] {
  const kind = context.padKind ?? 'standard', does = inputsAt(bindings, 'gamepad', moment, context), { cross, stick } = places(kind);
  const line = (button: number): Line[] => {
    const mark = inputMark(button, kind);
    // A pad without buttons at its back names them only for a move that has no other button.
    const actions = (does.get(button) ?? []).filter((action) => kind !== 'standard' || button < 17 || bindings.gamepad[action].every((other) => other >= 17));
    // The stick's letter stands for tilting it: a move on its button says that it is pressed.
    const words = actions.map((action) => says(action, moment)).join(', ');
    return actions.length && mark.shape !== 'none' ? [{ input: button, mark, words: mark.shape === 'press' ? t('keys.press', { move: words }) : words, actions }] : [];
  };
  const lines = (...buttons: number[]) => buttons.flatMap(line);
  const way = (side: Side, across: boolean, words: StringKey, action: string): Line => ({
    input: `${side}:${across ? 'x' : 'y'}`, mark: stickMark(side, across ? 'left right' : 'up down', t(side === 'left' ? 'hud.stick' : 'hud.rightStick')), words: t(words), actions: [action],
  });
  const [left, right] = [line(14), line(15)];
  const steers = left[0]?.actions.join() === 'steerLeft' && right[0]?.actions.join() === 'steerRight';
  const turns: Line[] = steers ? [{ input: 14, second: 15, mark: { shape: 'cross', arms: 'left right', text: t('keys.cross') }, words: t('keys.steer'), actions: ['steerLeft', 'steerRight'] }] : [...left, ...right];
  const trims = (side: Side) => (moment === 'standing' && trimStick === side ? [way(side, false, 'keys.trim', 'trim')] : []);
  const crossed = { to: { x: -cross.x - 21, y: cross.y }, lines: [...lines(12), ...turns, ...lines(13)] };
  const thumbed = { to: { x: -stick.x - 17, y: stick.y }, lines: [way('left', true, 'keys.steer', 'steer'), ...trims('left'), ...lines(10)] };
  const touchpad = kind === 'dualsense';
  const sides = {
    left: [
      { to: { x: -89, y: 20 }, lines: lines(6) }, { to: { x: -93, y: 42 }, lines: lines(4) }, { to: { x: -23, y: 67 }, by: 57, lines: lines(8, 16) },
      ...(stick === OUTER ? [thumbed, crossed] : [crossed, thumbed]), { to: { x: -127, y: 172 }, lines: touchpad ? [] : lines(17, 19) },
    ],
    right: [
      { to: { x: 89, y: 20 }, lines: lines(7) }, { to: { x: 93, y: 42 }, lines: lines(5) }, { to: { x: 23, y: 67 }, by: 57, lines: lines(9, 21, ...(touchpad ? [17] : [])) },
      { to: { x: 96, y: 92 }, lines: lines(3, 1, 2, 0) },
      { to: { x: INNER.x + 17, y: INNER.y }, lines: [way('right', true, 'keys.look', 'look'), ...(trimStick === 'left' ? [way('right', false, 'keys.lift', 'lift')] : trims('right')), ...lines(11)] },
      { to: { x: 127, y: 172 }, lines: lines(18, 20) },
    ],
  };
  const high = Math.max(namesHigh(sides.left), namesHigh(sides.right)), down = padDown(high);
  /** Each group stands beside its part where it can (`by`: its line comes from a little higher). Where the names are many, the pad moves down a little and they close up. */
  return (Object.entries(sides) as [Side, { to: PadGroup['to']; by?: number; lines: Line[] }[]][]).flatMap(([side, all]) => {
    const groups = all.filter((group) => group.lines.length).map((group) => ({ ...group, top: 0, high: group.lines.length * ROW }));
    let least = 0, last = Math.max(HIGH, high) + GAP;
    for (const group of groups) {
      group.top = Math.max(least, (group.by ?? group.to.y) + down - group.high / 2);
      least = group.top + group.high + GAP;
    }
    for (const group of [...groups].reverse()) {
      group.top = Math.min(group.top, last - GAP - group.high);
      last = group.top;
    }
    return groups.map(({ to, lines: said, top }) => ({ side, to, lines: said, top: Math.round(top * 10) / 10 }));
  });
}

export const padHigh = (groups: readonly PadGroup[]) => Math.max(HIGH, ...(['left', 'right'] as const).map((side) => namesHigh(groups.filter((group) => group.side === side))));

function pad(groups: readonly PadGroup[], kind: PadKind): HTMLElement {
  const used = new Set(groups.flatMap(({ lines }) => lines.flatMap(({ input, second }) => [`${input}`, `${second}`])));
  const high = padHigh(groups), down = padDown(high), { cross, stick } = places(kind);
  const part = (input: number | string, shape: string, x?: number, y?: number, text = x === undefined ? '' : inputMark(input as number, kind).text) =>
    `<g data-input="${input}" class="bl-part${used.has(`${input}`) ? ' is-used' : ''}">${shape}${x === undefined ? '' : `<text x="${x}" y="${y}">${text}</text>`}</g>`;
  const round = (input: number, x: number, y: number) => {
    const { face } = inputMark(input, kind), circle = `<circle cx="${x}" cy="${y}" r="9.6"/>`;
    return face ? part(input, `${circle}<path class="bl-face" transform="translate(${x - 6} ${y - 6}) scale(.75)" d="${FACES[face]}"/>`) : part(input, circle, x, y);
  };
  const box = (input: number, x: number, y: number, w: number, h: number, r: number) => part(input, `<rect x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" rx="${r}"/>`);
  const arm = (input: number, turn: number) => part(input, `<path transform="translate(${-cross.x} ${cross.y}) rotate(${turn})" d="M-5.5-5.5V-17.5H5.5V-5.5L0 0Z"/>`);
  const thumb = (side: Side, x: number, y: number, press: number) => `${part(`${side}:x`, `<circle cx="${x}" cy="${y}" r="17"/>`)}<g data-stick="${side}">${part(press, `<circle cx="${x}" cy="${y}" r="11"/>`, x, y, side === 'left' ? 'L' : 'R')}</g>`;
  const leads = groups.map(({ side, to, lines, top }) => {
    const out = side === 'left' ? -1 : 1, x = out * COLUMN, y = top + lines.length * ROW / 2, toY = to.y + down, bend = Math.min(Math.abs(toY - y), Math.abs(to.x - x) - 4);
    return `${lines.length > 1 ? `M${x} ${top + 3}V${top + lines.length * ROW - 3}` : ''}M${x} ${y}H${to.x + out * bend}L${to.x} ${toY}`;
  });
  const drawing = icon(`<svg viewBox="${-WIDE / 2} 0 ${WIDE} ${high}" focusable="false"><g transform="translate(0 ${down})">
    ${part(6, '<path d="M-88 31V21Q-87 4-68 4H-57Q-46 4-46 15V31Z"/>', -66, 19)}${part(7, '<path d="M88 31V21Q87 4 68 4H57Q46 4 46 15V31Z"/>', 66, 19)}
    ${part(4, '<path d="M-95 62Q-94 34-74 34H-50Q-42 34-42 42V62Z"/>')}${part(5, '<path d="M95 62Q94 34 74 34H50Q42 34 42 42V62Z"/>')}
    ${kind === 'steam' ? `${box(17, -121, 159, 14, 21, 4)}${box(19, -118, 183, 14, 21, 4)}${box(18, 121, 159, 14, 21, 4)}${box(20, 118, 183, 14, 21, 4)}` : ''}<path class="bl-body-line" d="${BODY}"/></g>
    <path class="bl-lead" d="${leads.join('')}"/><g transform="translate(0 ${down})">
    ${box(8, -20, 70, 12, 7, 3.5)}${box(9, 20, 70, 12, 7, 3.5)}${kind === 'dualsense' ? `${part(17, '<rect x="-21" y="79" width="42" height="18" rx="3"/>', 0, 88)}${part(16, '<circle cx="0" cy="110" r="5"/>')}` : part(16, '<circle cx="0" cy="87" r="7"/>')}${kind === 'steam' ? box(21, 0, 107, 12, 7, 3.5) : ''}
    <circle class="bl-ring" cx="64" cy="92" r="31.5"/>${round(3, 64, 72.5)}${round(1, 83.5, 92)}${round(0, 64, 111.5)}${round(2, 44.5, 92)}
    <circle class="bl-ring" cx="${-cross.x}" cy="${cross.y}" r="21"/>${arm(12, 0)}${arm(15, 90)}${arm(13, 180)}${arm(14, 270)}
    ${thumb('left', -stick.x, stick.y, 10)}${thumb('right', INNER.x, INNER.y, 11)}</g></svg>`);
  return el('div', { class: 'bl-padded', attrs: { style: `--high: ${high / 10}` } }, drawing,
    ...groups.map(({ side, lines, top }) => el('div', { class: `bl-names bl-names--${side}`, attrs: { style: `--top: ${top / 10}` } }, ...lines.map(said))));
}

export interface ControlsPicture { root: HTMLElement; draw(settings: GameSettings, context: PictureContext): void; stop(): void }

/** `turned` is told when another kind of pad is used, so that the page names its buttons as they are printed on it; `change` leads to the list, where keys are changed. */
export function controlsPicture(pads: (time: number) => readonly PadState[] = () => readPads(), turned: (kind: PadKind) => void | false = () => {}, change: () => void = () => {}): ControlsPicture {
  let moment: Moment = 'lying', now: [GameSettings, PictureContext] | undefined, frame = 0;
  const root = el('div', { class: 'bl-picture' });
  const down = new Set<string>();
  let driving: string | undefined;
  let parts: Element[] = [], sticks: SVGElement[] = [], seen = '';

  const show = (held: ReadonlySet<string>) => {
    const signature = [...held].sort().join();
    if (signature === seen) return;
    seen = signature;
    for (const part of parts) {
      const { input, second } = (part as HTMLElement).dataset;
      part.classList.toggle('is-held', held.has(input!) || (second !== undefined && held.has(second)));
    }
  };
  /** Once a picture, and only while this part of the page is open. It looks; what the keys and buttons do in the menus stays as it is. */
  const look = (time: number) => {
    frame = requestAnimationFrame(look);
    const all = pads(time), shown = now?.[1].padKind;
    if (driving === undefined && shown) {
      const current = all.findIndex((one) => one.kind === shown);
      if (current >= 0) driving = padKey(all[current], current);
    }
    driving = drivingPad(all, driving);
    const pad = all.find((one, i) => padKey(one, i) === driving), kind = pad?.kind ?? 'standard';
    // While choosing, leave the old pad alone until the page can redraw its letters.
    if (kind !== (shown ?? 'standard') && turned(kind) === false) return;
    const held = new Set(down);
    pad?.buttons.forEach((on, index) => { if (on) held.add(String(index)); });
    const axis = (at: number) => {
      const value = pad?.axes[at] ?? 0;
      return Math.abs(value) <= .05 ? 0 : value;
    };
    for (const knob of sticks) {
      const side = knob.dataset.stick, at = side === 'left' ? 0 : 2, x = axis(at), y = axis(at + 1);
      if (Math.abs(x) > .3) held.add(`${side}:x`);
      if (Math.abs(y) > .3) held.add(`${side}:y`);
      const moved = `translate(${(x * 6).toFixed(1)} ${(y * 6).toFixed(1)})`;
      if (knob.getAttribute('transform') !== moved) knob.setAttribute('transform', moved);
    }
    show(held);
  };
  const press = (event: KeyboardEvent) => { down.add(event.code); };
  const release = (event: KeyboardEvent) => { if (event.key === 'Meta') down.clear(); else down.delete(event.code); };
  const leave = () => down.clear();
  const listen = () => {
    if (frame) return;
    window.addEventListener('keydown', press, { capture: true, passive: true });
    window.addEventListener('keyup', release, { capture: true, passive: true });
    window.addEventListener('blur', leave);
    frame = requestAnimationFrame(look);
  };
  const unlisten = () => {
    if (!frame) return;
    cancelAnimationFrame(frame);
    frame = 0;
    window.removeEventListener('keydown', press, { capture: true });
    window.removeEventListener('keyup', release, { capture: true });
    window.removeEventListener('blur', leave);
    down.clear();
  };
  // The container rule in controls.css hides both children, leaving the picture with no content height.
  const size = typeof ResizeObserver === 'undefined' ? undefined : new ResizeObserver(([entry]) => {
    if (entry.contentRect.height > 0) listen();
    else unlisten();
  });
  const stop = () => { size?.disconnect(); unlisten(); driving = undefined; };
  const draw = (settings: GameSettings, context: PictureContext) => {
    now = [settings, context];
    const { bindings, trimStick } = settings.controls;
    redraw(root,
      el('div', { class: 'bl-picture-head' }, choices('moment', t('keys.when'), (['lying', 'standing'] as const).map((value) => ({ value, label: t(`keys.${value}`), selected: value === moment })), (value) => {
        moment = value as Moment;
        draw(...now!);
        root.querySelector<HTMLElement>(`[data-focus-key="moment:${value}"]`)?.focus({ preventScroll: true });
      }), small(t('keys.change'), change, { key: 'change' })),
      el('div', { class: 'bl-drawn', attrs: { role: 'img', 'aria-label': t('keys.told') } }, keyboard(inputsAt(bindings, 'keyboard', moment, context), moment), pad(padGroups(bindings, trimStick, moment, context), context.padKind ?? 'standard')));
    seen = '';
    parts = [...root.querySelectorAll?.('[data-input]') ?? []];
    sticks = [...root.querySelectorAll?.<SVGElement>('[data-stick]') ?? []];
    if (size) size.observe(root);
    else listen();
  };
  return { root, draw, stop };
}
