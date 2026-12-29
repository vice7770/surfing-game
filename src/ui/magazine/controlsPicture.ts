import { keyLabel, readPads, type Action, type Bindings, type PadKind, type PadState } from '../../game/Bindings';
import { drivingPad, padKey } from '../../game/Sticks';
import type { GameSettings } from '../../game/Settings';
import { el, icon } from '../dom';
import { inputMark } from '../inputMarks';
import { t, type StringKey } from '../strings';
import { COLUMN, inputsAt, namesHigh, padded, padNames, partsOf, ROW, said, says, settle, type Moment, type PadGroup, type PictureContext, type Side, type Wish } from './padParts';
import { choices, redraw, small } from './parts';
import { steamGroups, steamPicture } from './steamPicture';

/*
 * A keyboard, a Steam Controller or a gamepad, drawn, with the name of every move at its key: the top of Settings, Controls. One stands there at a time, the one
 * that is plugged in at first, and two arrows lead to the others. They come from the player's own keys and buttons, so a changed one moves in the picture at
 * once, and what is held down turns dark. All sizes are in em (controls.css gives the em), so nothing here has to be measured, and one picture fits every
 * window that is wide enough for it.
 */

/** The keys of the drawing, row by row: the code, its width in keys, and what is printed on it where its name in the list is longer. */
export const KEYBOARD: readonly (readonly [code: string, wide: number, print?: string])[][] = [
  [['Escape', 1, 'Esc'], ...[...'1234567890'].map((n) => [`Digit${n}`, 1] as const), ['Minus', 1, '-'], ['Equal', 1, '='], ['Backspace', 2, 'Back']],
  [['Tab', 1.5], ...[...'QWERTYUIOP'].map((n) => [`Key${n}`, 1] as const), ['BracketLeft', 1, '['], ['BracketRight', 1, ']'], ['Backslash', 1.5, '\\']],
  [['CapsLock', 1.75, 'Caps'], ...[...'ASDFGHJKL'].map((n) => [`Key${n}`, 1] as const), ['Semicolon', 1, ';'], ['Quote', 1, '’'], ['Enter', 2.25]],
  [['ShiftLeft', 2], ...[...'ZXCVBNM'].map((n) => [`Key${n}`, 1] as const), ['Comma', 1, ','], ['Period', 1, '.'], ['Slash', 1, '/'], ['ShiftRight', 1], ['ArrowUp', 1], ['Delete', 1, 'Del']],
  [['ControlLeft', 1.25], ['AltLeft', 1.25], ['MetaLeft', 1.25], ['Space', 6.25], ['AltRight', 1], ['ControlRight', 1], ['ArrowLeft', 1], ['ArrowDown', 1], ['ArrowRight', 1]],
];
const DRAWN = new Set(KEYBOARD.flat().map(([code]) => code));

/** The keys that do something and are not in the drawing: they are named under it. */
export const beside = (keys: ReadonlyMap<string | number, Action[]>) => [...keys].filter(([code]) => !DRAWN.has(code as string));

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

/*
 * The gamepad: one side is the mirror of the other. It is a shape of our own and stands for every pad but the Steam Controller, which has its own drawing. Where
 * one maker has the left stick above the cross, the others have it below.
 */
const HIGH = 206;
const OUTER = { x: 64, y: 92 }, INNER = { x: 30, y: 131 };
const BODY = 'M-64 51C-44 47-26 54 0 54S44 47 64 51C94 54 105 82 112 116C121 156 122 193 101 199C79 205 69 180 57 166C47 156 22 157 0 157S-47 156-57 166C-69 180-79 205-101 199C-122 193-121 156-112 116C-105 82-94 54-64 51Z';
type GamepadKind = Exclude<PadKind, 'steam'>;
/** How far the pad moves down when the names need more height than it has. */
const padDown = (high: number) => Math.round(Math.max(0, high - HIGH) / 3);
const places = (kind: GamepadKind) => (kind === 'standard' ? { cross: INNER, stick: OUTER } : { cross: OUTER, stick: INNER });

/** The names beside the gamepad: which group stands on which side, how far down, and the part its line leads to. */
export function padGroups(bindings: Bindings, trimStick: Side, moment: Moment, context: PictureContext, kind: GamepadKind = 'standard'): PadGroup[] {
  const { buttons, cross: crossed, sticks } = padNames(bindings, trimStick, moment, { ...context, padKind: kind }), { cross, stick } = places(kind), touchpad = kind === 'dualsense';
  const steers = { to: { x: -stick.x - 17, y: stick.y }, lines: sticks.left }, turns = { to: { x: -cross.x - 21, y: cross.y }, lines: crossed };
  const sides: Record<Side, Wish[]> = {
    left: [
      { to: { x: -89, y: 20 }, lines: buttons(6) }, { to: { x: -93, y: 42 }, lines: buttons(4) }, { to: { x: -23, y: 67 }, by: 57, lines: buttons(8, 16) },
      ...(stick === OUTER ? [steers, turns] : [turns, steers]), { to: { x: -127, y: 172 }, lines: touchpad ? [] : buttons(17, 19) },
    ],
    right: [
      { to: { x: 89, y: 20 }, lines: buttons(7) }, { to: { x: 93, y: 42 }, lines: buttons(5) }, { to: { x: 23, y: 67 }, by: 57, lines: buttons(9, 21, ...(touchpad ? [17] : [])) },
      { to: { x: 96, y: 92 }, lines: buttons(3, 1, 2, 0) }, { to: { x: INNER.x + 17, y: INNER.y }, lines: sticks.right }, { to: { x: 127, y: 172 }, lines: buttons(18, 20) },
    ],
  };
  // `by`: its line comes from a little higher. Where the names are many, the pad moves down a little and they close up.
  const high = Math.max(HIGH, namesHigh(sides.left), namesHigh(sides.right)), down = padDown(high);
  return (Object.entries(sides) as [Side, Wish[]][]).flatMap(([side, all]) => settle(side, all.map(({ by, ...wish }) => ({ ...wish, by: (by ?? wish.to.y) + down })), 0, high));
}

export const padHigh = (groups: readonly PadGroup[]) => Math.max(HIGH, ...(['left', 'right'] as const).map((side) => namesHigh(groups.filter((group) => group.side === side))));

export function gamepad(groups: readonly PadGroup[], kind: GamepadKind): HTMLElement {
  const high = padHigh(groups), down = padDown(high), { cross, stick } = places(kind), { part, box, round: button, stick: thumb } = partsOf(kind, groups);
  const round = (input: number, x: number, y: number) => button(input, x, y, 9.6);
  const arm = (input: number, turn: number) => part(input, `<path transform="translate(${-cross.x} ${cross.y}) rotate(${turn})" d="M-5.5-5.5V-17.5H5.5V-5.5L0 0Z"/>`);
  const leads = groups.map(({ side, to, lines, top }) => {
    const out = side === 'left' ? -1 : 1, x = out * COLUMN, y = top + lines.length * ROW / 2, toY = to.y + down, bend = Math.min(Math.abs(toY - y), Math.abs(to.x - x) - 4);
    return `${lines.length > 1 ? `M${x} ${top + 3}V${top + lines.length * ROW - 3}` : ''}M${x} ${y}H${to.x + out * bend}L${to.x} ${toY}`;
  });
  return padded(groups, high, `<g transform="translate(0 ${down})">
    ${part(6, '<path d="M-88 31V21Q-87 4-68 4H-57Q-46 4-46 15V31Z"/>', -66, 19)}${part(7, '<path d="M88 31V21Q87 4 68 4H57Q46 4 46 15V31Z"/>', 66, 19)}
    ${part(4, '<path d="M-95 62Q-94 34-74 34H-50Q-42 34-42 42V62Z"/>')}${part(5, '<path d="M95 62Q94 34 74 34H50Q42 34 42 42V62Z"/>')}
    <path class="bl-body-line" d="${BODY}"/></g>
    <path class="bl-lead" d="${leads.join('')}"/><g transform="translate(0 ${down})">
    ${box(8, -20, 70, 12, 7, 3.5)}${box(9, 20, 70, 12, 7, 3.5)}${kind === 'dualsense' ? `${part(17, '<rect x="-21" y="79" width="42" height="18" rx="3"/>', 0, 88)}${part(16, '<circle cx="0" cy="110" r="5"/>')}` : part(16, '<circle cx="0" cy="87" r="7"/>')}
    <circle class="bl-ring" cx="64" cy="92" r="31.5"/>${round(3, 64, 72.5)}${round(1, 83.5, 92)}${round(0, 64, 111.5)}${round(2, 44.5, 92)}
    <circle class="bl-ring" cx="${-cross.x}" cy="${cross.y}" r="21"/>${arm(12, 0)}${arm(15, 90)}${arm(13, 180)}${arm(14, 270)}
    ${thumb('left', -stick.x, stick.y, 17, 11)}${thumb('right', INNER.x, INNER.y, 17, 11)}</g>`);
}

/** The drawings in the order of the arrows, round and round. */
export const VIEWS = ['keyboard', 'steam', 'gamepad'] as const;
export type View = (typeof VIEWS)[number];
/** What is plugged in shows: a Steam Controller as itself, any other pad as the gamepad, and with none of them the keyboard. */
export const viewOf = (pad: Pick<PadState, 'kind'> | undefined): View => (!pad ? 'keyboard' : pad.kind === 'steam' ? 'steam' : 'gamepad');
const NAMES: Record<View, StringKey> = { keyboard: 'settings.keyboard', steam: 'settings.steam', gamepad: 'settings.gamepad' };
const ARROW = (turn: number) => `<svg viewBox="0 0 34 18" focusable="false"><path transform="rotate(${turn} 17 9)" d="M1 9H32M24.5 1.5L32 9L24.5 16.5"/></svg>`;

export interface ControlsPicture {
  root: HTMLElement;
  draw(settings: GameSettings, context: PictureContext): void;
  stop(): void;
  /** The pad whose names belong in the list below: the one that is drawn, and with the keyboard drawn the one plugged in. Without either, the page knows which was used last. */
  readonly padKind: PadKind | undefined;
}

/**
 * `turned`: another drawing is due, so the page draws itself anew, the list with it; false when it can't now. `asked`: the player pressed an arrow, else a pad came, went or was
 * used. `change` leads to the list, where keys are changed; `connect` asks the browser for a Steam Controller.
 */
export function controlsPicture(pads: (time: number) => readonly PadState[] = () => readPads(), turned: (asked: boolean) => void | false = () => {}, change: () => void = () => {}, connect: () => void = () => {}): ControlsPicture {
  let moment: Moment = 'lying', now: [GameSettings, PictureContext] | undefined, frame = 0;
  const root = el('div', { class: 'bl-picture' });
  const down = new Set<string>();
  /** The pads there are, the one the drawing goes by (`driving`), and those already seen: a new one takes the drawing along. */
  let there: readonly PadState[] = [], driving: string | undefined, known: ReadonlySet<string | undefined> | undefined;
  /** What the player went to with an arrow. It stays until the page is opened again. */
  let chosen: View | undefined;
  let shown: { view: View; kind?: PadKind; /** One of these is plugged in now. */ plugged?: boolean } = { view: 'keyboard' };
  let parts: Element[] = [], sticks: SVGElement[] = [], seen = '';

  const see = (all: readonly PadState[]) => {
    there = all.map((pad, i) => ({ ...pad, id: padKey(pad, i) }));
    // Opened, it goes by the pad the game knows, if two are there.
    const first = there.filter(known ? ({ id }) => !known!.has(id) : ({ kind = 'standard' }) => kind === now?.[1].padKind);
    driving = first.length ? drivingPad(first, undefined) : drivingPad(there, driving);
    known = new Set(there.map(({ id }) => id));
  };
  const inHand = () => there.find(({ id }) => id === driving);
  const due = (): typeof shown => {
    const pad = inHand(), view = chosen ?? viewOf(pad), used = now?.[1].padKind;
    if (view === 'keyboard') return { view, kind: pad && (pad.kind ?? 'standard') };
    // Beside the pad in the hand, the other one that is there; for the gamepad's letters also the one that was there last.
    const drawn = viewOf(pad) === view ? pad : there.find((one) => viewOf(one) === view);
    return { view, kind: view === 'steam' ? view : (drawn ? drawn.kind : used === 'dualsense' && used) || 'standard', plugged: !!drawn };
  };
  const next = (step: number) => VIEWS[(VIEWS.indexOf(shown.view) + step + VIEWS.length) % VIEWS.length];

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
    see(pads(time));
    const { view, kind, plugged } = due(), pad = inHand();
    // While choosing, leave the old drawing alone until the page can redraw its letters.
    if ((view !== shown.view || kind !== shown.kind || plugged !== shown.plugged) && turned(false) === false) return;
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
  const stop = () => {
    size?.disconnect();
    unlisten();
    driving = known = chosen = undefined;
    shown = { view: 'keyboard' };
  };
  /** An arrow, and beside it the sign of what it leads to. */
  const arrow = (step: 1 | -1) => el('button', {
    class: 'bl-arrow', attrs: { type: 'button', 'aria-label': t('keys.turn', { drawing: t(NAMES[next(step)]) }) }, dataset: { nav: '', focusKey: step < 0 ? 'view:before' : 'view:after' },
    on: { click: () => { chosen = next(step); turned(true); } },
  }, icon(ARROW(step < 0 ? 180 : 0)), el('i', { class: `bl-sign bl-side-of--${next(step)}` }));
  const draw = (settings: GameSettings, context: PictureContext) => {
    now = [settings, context];
    if (!known) see(pads(performance.now()));
    shown = due();
    const { bindings, trimStick } = settings.controls, { view, kind, plugged } = shown;
    const drawing = view === 'keyboard' ? keyboard(inputsAt(bindings, 'keyboard', moment, context), moment)
      : view === 'steam' ? steamPicture(steamGroups(bindings, trimStick, moment, context))
        : gamepad(padGroups(bindings, trimStick, moment, context, kind as GamepadKind), kind as GamepadKind);
    redraw(root,
      el('div', { class: 'bl-picture-head' }, choices('moment', t('keys.when'), (['lying', 'standing'] as const).map((value) => ({ value, label: t(`keys.${value}`), selected: value === moment })), (value) => {
        moment = value as Moment;
        draw(...now!);
        root.querySelector<HTMLElement>(`[data-focus-key="moment:${value}"]`)?.focus({ preventScroll: true });
      }), el('div', { class: 'bl-views', attrs: { role: 'group', 'aria-label': t('keys.drawings') } }, arrow(-1), el('div', {}, el('b', { text: t(NAMES[view]) }), plugged && el('small', { text: t('settings.steam.connected') })), arrow(1)), el('div', {}, small(t('keys.change'), change, { key: 'change' }))),
      el('div', { class: 'bl-drawn', attrs: { role: 'img', 'aria-label': t('keys.told', { what: t(`keys.told.${view}`), pause: inputMark(view === 'keyboard' ? 'Escape' : 9, kind).text }) } }, drawing),
      // Whoever goes to this drawing and has none connected may be looking for just that.
      view === 'steam' && !plugged && context.steam === 'disconnected' && el('div', { class: 'bl-connect' }, small(t('keys.connect'), connect, { key: 'connect' })));
    seen = '';
    parts = [...root.querySelectorAll?.('[data-input]') ?? []];
    sticks = [...root.querySelectorAll?.<SVGElement>('[data-stick]') ?? []];
    if (size) size.observe(root);
    else listen();
  };
  return { root, draw, stop, get padKind() { return shown.kind; } };
}
