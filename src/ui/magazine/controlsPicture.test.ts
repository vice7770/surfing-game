import { afterEach, expect, it, vi } from 'vitest';
import { ACTIONS, DEFAULT_BINDINGS, rebind, REBINDABLE, type Bindings, type PadKind } from '../../game/Bindings';
import { inputMark } from '../inputMarks';
import { beside, gamepad, KEYBOARD, padGroups, padHigh, viewOf, VIEWS } from './controlsPicture';
import { COLUMN, inputsAt, ROW, type Moment, type PadGroup, type PictureContext, type Side } from './padParts';
import { steamGroups, STEAM_HIGH, steamPicture } from './steamPicture';

afterEach(() => vi.unstubAllGlobals());

const ON = { frontPump: true, backFoot: true };
const MOMENTS: Moment[] = ['lying', 'standing'], KINDS: PadKind[] = ['standard', 'dualsense', 'steam'];
const drawn = KEYBOARD.flat().map(([code]) => code);
const changed = (...changes: [device: 'keyboard' | 'gamepad', action: (typeof REBINDABLE)[number], slot: 0 | 1, input: string | number][]) =>
  changes.reduce<Bindings>((bindings, [device, action, slot, input]) => rebind(bindings, device, action, slot, input, false, 'steam'), structuredClone(DEFAULT_BINDINGS));

it('draws a keyboard with every key once and all rows as wide', () => {
  expect(new Set(drawn).size).toBe(drawn.length);
  for (const row of KEYBOARD) expect(row.reduce((sum, [, wide]) => sum + wide, 0)).toBe(15);
  // The keys a player finds at the start are all in the drawing.
  for (const moment of MOMENTS) expect(beside(inputsAt(DEFAULT_BINDINGS, 'keyboard', moment, ON))).toEqual([]);
});

it('has every move at every key that does it, lying down or standing, in the drawing or beside it', () => {
  const odd = changed(['keyboard', 'snap', 0, 'F7'], ['keyboard', 'paddle', 0, 'Numpad0'], ['keyboard', 'hand', 0, 'KeyP'], ['keyboard', 'camera', 0, 'MediaPlayPause']);
  for (const bindings of [DEFAULT_BINDINGS, odd]) for (const device of ['keyboard', 'gamepad'] as const) {
    const at = MOMENTS.map((moment) => inputsAt(bindings, device, moment, { frontPump: true, record: true }));
    for (const action of ACTIONS) if (action !== 'backFoot') for (const input of bindings[device][action]) expect(at.some((does) => does.get(input)?.includes(action)), `${action} on ${input}`).toBe(true);
  }
  expect(beside(inputsAt(odd, 'keyboard', 'standing', {})).map(([code]) => code).sort()).toEqual(['F7', 'MediaPlayPause']);
  expect(beside(inputsAt(odd, 'keyboard', 'lying', {})).map(([code]) => code).sort()).toEqual(['MediaPlayPause', 'Numpad0']);
});

it('says what a key does at this moment, not at the other', () => {
  const [lying, standing] = MOMENTS.map((moment) => inputsAt(DEFAULT_BINDINGS, 'keyboard', moment, {}));
  expect([lying.get('Space'), standing.get('Space')]).toEqual([['paddle'], ['compress']]);
  expect([lying.get('ArrowDown'), standing.get('ArrowDown')]).toEqual([['duckDive'], ['trimBack']]);
  expect([lying.get('KeyQ'), standing.get('KeyQ')]).toEqual([undefined, ['snap']]);
  expect(standing.get('KeyF')).toBeUndefined();
});

it('has the recording at its key only while the player has it on', () => {
  expect(MOMENTS.map((moment) => inputsAt(DEFAULT_BINDINGS, 'keyboard', moment, ON).get('KeyV'))).toEqual([undefined, undefined]);
  expect(MOMENTS.map((moment) => inputsAt(DEFAULT_BINDINGS, 'keyboard', moment, { ...ON, record: true }).get('KeyV'))).toEqual([['record'], ['record']]);
});

it('gives the back foot its keys and buttons while standing, as the game does', () => {
  expect(inputsAt(DEFAULT_BINDINGS, 'keyboard', 'standing', ON).get('KeyQ')).toEqual(['backFoot']);
  expect(inputsAt(DEFAULT_BINDINGS, 'gamepad', 'standing', ON).get(2)).toEqual(['backFoot']);
  expect(inputsAt(DEFAULT_BINDINGS, 'gamepad', 'lying', ON).get(2)).toEqual(['callParty']);
});

/** The names beside the pad that is drawn for this kind. */
const groupsOf = (bindings: Bindings, moment: Moment, kind: PadKind, trimStick: Side = 'right', context: PictureContext = {}) =>
  kind === 'steam' ? steamGroups(bindings, trimStick, moment, context) : padGroups(bindings, trimStick, moment, context, kind);
const words = (bindings: Bindings, moment: Moment, kind: PadKind, trimStick: Side = 'right') => groupsOf(bindings, moment, kind, trimStick).flatMap(({ lines }) => lines.map(({ input, words: does }) => `${input} ${does}`));
/** A name on every button there is, as far as one can go. */
const FULL = changed(['gamepad', 'callLeft', 0, 16], ['gamepad', 'callRight', 0, 21], ['gamepad', 'camera', 1, 19], ['gamepad', 'retry', 1, 20]);
const ODD = changed(['gamepad', 'steerLeft', 0, 8], ['gamepad', 'paddle', 0, 19], ['gamepad', 'compress', 0, 21], ['gamepad', 'camera', 0, 16], ['gamepad', 'crouch', 0, 12]);

it('names every button of the pad in the hand once, and the ways of its sticks', () => {
  for (const bindings of [DEFAULT_BINDINGS, FULL, ODD]) for (const moment of MOMENTS) for (const kind of KINDS) for (const trimStick of ['left', 'right'] as const) for (const context of [{}, { ...ON, record: true }]) {
    const does = inputsAt(bindings, 'gamepad', moment, context), named = groupsOf(bindings, moment, kind, trimStick, context).flatMap(({ lines }) => lines.flatMap(({ input, second }) => (second === undefined ? [input] : [input, second])));
    expect(new Set(named).size, `${kind}, ${moment}: ${named}`).toBe(named.length);
    // An ordinary pad has none at its back: such a button is named only for a move that has no other.
    const last = { standard: 17, dualsense: 18, steam: 22 }[kind], due = [...does].filter(([button, actions]) => (button as number) < last || (kind === 'standard' && actions.some((action) => bindings.gamepad[action].every((other) => other > 16))));
    expect(named.filter((input) => typeof input === 'number').sort(), `${kind}, ${moment}`).toEqual(due.map(([button]) => button).sort());
    expect(named.filter((input) => typeof input === 'string').sort()).toEqual(['left:x', 'right:x', ...(moment === 'standing' || trimStick === 'left' ? [moment === 'standing' && trimStick === 'left' ? 'left:y' : 'right:y'] : []), ...(moment === 'standing' && trimStick === 'left' ? ['right:y'] : [])].sort());
  }
  expect(words(DEFAULT_BINDINGS, 'standing', 'standard')).toEqual(expect.arrayContaining(['left:x Steer', 'right:x Look around', 'right:y Trim', '14 Steer', '0 Lie down']));
  expect(words(DEFAULT_BINDINGS, 'standing', 'standard', 'left')).toEqual(expect.arrayContaining(['left:x Steer', 'left:y Trim', 'right:x Look around', 'right:y Raise the camera']));
  expect(words(DEFAULT_BINDINGS, 'lying', 'steam')).toEqual(expect.arrayContaining(['0 Pop up', '18 Pop up', '7 Paddle']));
  // On the stick stands its letter, for tilting it; what needs a press says so.
  expect(words(DEFAULT_BINDINGS, 'lying', 'standard')).toEqual(expect.arrayContaining(['10 Press: Duck dive', '11 Press: Camera']));
  // A move that is only on a button at the back is named, whatever the pad.
  expect(words(changed(['gamepad', 'camera', 0, 19]), 'lying', 'standard')).toContain('19 Camera');
  // Steer on two other buttons is no longer one thing.
  expect(words(changed(['gamepad', 'steerLeft', 0, 8]), 'lying', 'standard')).toEqual(expect.arrayContaining(['8 Steer left', '14 Mute', '15 Steer right']));
});

it('keeps the names beside a pad apart', () => {
  for (const bindings of [DEFAULT_BINDINGS, FULL, ODD]) for (const moment of MOMENTS) for (const kind of KINDS) for (const trimStick of ['left', 'right'] as const) for (const side of ['left', 'right']) {
    const groups = groupsOf(bindings, moment, kind, trimStick, ON), own = groups.filter((group) => group.side === side);
    let end = -5;
    for (const { top, lines } of own) {
      expect(top).toBeGreaterThanOrEqual(end + 4.8);
      end = top + lines.length * ROW;
    }
    expect(end).toBeLessThanOrEqual((kind === 'steam' ? STEAM_HIGH : padHigh(groups)) + .1);
  }
});

type Shape = { input: string; holds(x: number, y: number, by?: number): boolean };
/** Reads a drawn pad again: where its parts are, and the way of every line. */
function read(groups: readonly PadGroup[], kind: PadKind) {
  let svg = '';
  const node = { dataset: {}, setAttribute() {}, append() {}, content: { firstElementChild: {} }, set innerHTML(markup: string) { svg = markup; } };
  vi.stubGlobal('document', { createElement: () => node });
  if (kind === 'steam') steamPicture(groups); else gamepad(groups, kind);
  const one = (text: string, name: string) => Number(new RegExp(` ${name}="([^"]*)"`).exec(text)![1]);
  const shape = (input: string, text: string): Shape => ({ input, holds: (x, y, by = 0) => {
    const [, across = 0, down = 0] = (/translate\(([-\d.]+) ([-\d.]+)\)/.exec(text) ?? []).map(Number), turn = -Number(/rotate\(([-\d.]+)\)/.exec(text)?.[1] ?? 0) * Math.PI / 180;
    [x, y] = [(x - across) * Math.cos(turn) - (y - down) * Math.sin(turn), (x - across) * Math.sin(turn) + (y - down) * Math.cos(turn)];
    if (text.startsWith('<circle')) return Math.hypot(x - one(text, 'cx'), y - one(text, 'cy')) <= one(text, 'r') + by;
    if (text.startsWith('<rect')) return x >= one(text, 'x') - by && x <= one(text, 'x') + one(text, 'width') + by && y >= one(text, 'y') - by && y <= one(text, 'y') + one(text, 'height') + by;
    // An arm of the cross reaches up from the middle.
    return Math.abs(x) <= 7 + by && y <= by && y >= -21 - by;
  } });
  const parts = [...svg.matchAll(/<g data-input="([^"]+)"[^>]*>(<[^>]+>)/g)].map(([, input, text]) => shape(input, text));
  const pads = [...svg.matchAll(/<rect[^>]*rotate[^>]*>/g)].map(([text]) => shape('trackpad', text));
  // Before the line of several names comes the stroke beside them.
  const ways = [.../class="bl-lead" d="([^"]*)"/.exec(svg)![1].matchAll(/M([^M]+)/g)].map(([, way]) => way).filter((way) => !way.includes('V'));
  return { parts, pads, ways: ways.map((way) => way.split('L').map((point) => point.split(' ').map(Number) as [number, number])) };
}
const FACES = ['0', '1', '2', '3'], CROSS = ['12', '13', '14', '15'], STICKS = { left: ['left:x', '10'], right: ['right:x', '11'] };
/** The buttons that belong together: the four of the cross, the four with letters, a stick and its press. */
const family = (input: string) => [FACES, CROSS, STICKS.left, STICKS.right].find((all) => all.includes(input.replace(':y', ':x'))) ?? [input];

it('leads from every name on the Steam Controller to its own button, past all the others', () => {
  for (const bindings of [DEFAULT_BINDINGS, FULL, ODD]) for (const moment of MOMENTS) for (const trimStick of ['left', 'right'] as const) {
    const groups = groupsOf(bindings, moment, 'steam', trimStick, ON), { parts, pads, ways } = read(groups, 'steam');
    expect(parts.map(({ input }) => input).sort()).toEqual([...Array.from({ length: 22 }, (_, n) => String(n)), 'left:x', 'right:x'].sort());
    expect(ways).toHaveLength(groups.length);
    groups.forEach(({ side, lines }, n) => {
      const own = family(String(lines[0].input)), way = ways[n], [x, y] = way.at(-1)!, at = `${lines.map(({ input }) => input)}, ${moment}`;
      for (const { input } of lines) expect(family(String(input)).join(), at).toBe(own.join());
      expect(way[0][0], at).toBe(side === 'left' ? -COLUMN : COLUMN);
      expect(parts.some((part) => own.includes(part.input) && part.holds(x, y, 1)), `${at} ends at ${x} ${y}`).toBe(true);
      way.slice(1).forEach(([toX, toY], step) => {
        const [fromX, fromY] = way[step];
        for (let share = 0; share <= 1; share += .02) for (const part of [...parts, ...pads]) {
          if (!own.includes(part.input)) expect(part.holds(fromX + (toX - fromX) * share, fromY + (toY - fromY) * share, 2), `${at} crosses ${part.input}`).toBe(false);
        }
      });
    });
  }
});

it('opens with what is plugged in', () => {
  expect([undefined, { kind: 'steam' }, { kind: 'dualsense' }, { kind: 'standard' }, {}].map((pad) => viewOf(pad as Parameters<typeof viewOf>[0]))).toEqual(['keyboard', 'steam', 'gamepad', 'gamepad', 'gamepad']);
  expect(VIEWS).toHaveLength(3);
});

it('knows the shape of every button, and draws what a font has in many sizes', () => {
  const shapes = (kind: PadKind, ...buttons: number[]) => buttons.map((button) => inputMark(button, kind).shape);
  expect(shapes('standard', 0, 4, 6, 8, 10, 12, 18)).toEqual(['round', 'shoulder', 'trigger', 'flat', 'press', 'cross', 'rear']);
  expect(shapes('dualsense', 17, 18)).toEqual(['flat', 'none']);
  expect(inputMark(14)).toEqual({ shape: 'cross', arms: 'left', text: 'D-pad←' });
  expect(inputMark(0, 'dualsense')).toEqual({ shape: 'round', text: '✕', face: '✕' });
  expect(inputMark('Escape')).toEqual({ shape: 'key', text: 'Esc' });
  expect(['ShiftLeft', 'ShiftRight', 'ControlLeft', 'KeyQ'].map((key) => inputMark(key).text)).toEqual(['Left Shift', 'Right Shift', 'Left Ctrl', 'Q']);
  expect(inputMark(undefined)).toEqual({ shape: 'none', text: '—' });
});
