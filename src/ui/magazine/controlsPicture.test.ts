import { expect, it } from 'vitest';
import { ACTIONS, DEFAULT_BINDINGS, rebind, REBINDABLE, type Bindings, type PadKind } from '../../game/Bindings';
import { inputMark } from '../inputMarks';
import { beside, inputsAt, KEYBOARD, padGroups, padHigh, type Moment } from './controlsPicture';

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

const words = (bindings: Bindings, moment: Moment, padKind: PadKind, trimStick: 'left' | 'right' = 'right') => padGroups(bindings, trimStick, moment, { padKind }).flatMap(({ lines }) => lines.map(({ input, words: does }) => `${input} ${does}`));

it('names every button of the pad in the hand, and the ways of its sticks', () => {
  for (const moment of MOMENTS) for (const padKind of KINDS) {
    const does = inputsAt(DEFAULT_BINDINGS, 'gamepad', moment, { padKind }), groups = padGroups(DEFAULT_BINDINGS, 'right', moment, { padKind });
    const named = groups.flatMap(({ lines }) => lines.flatMap(({ input, second }) => [input, second]));
    for (const button of does.keys()) expect(named.includes(button), `${padKind}, ${moment}: ${button}`).toBe((button as number) < { standard: 17, dualsense: 18, steam: 22 }[padKind]);
  }
  expect(words(DEFAULT_BINDINGS, 'standing', 'standard')).toEqual(expect.arrayContaining(['left:x Steer', 'right:x Look around', 'right:y Trim', '14 Steer', '0 Lie down']));
  expect(words(DEFAULT_BINDINGS, 'standing', 'standard', 'left')).toEqual(expect.arrayContaining(['left:x Steer', 'left:y Trim', 'right:x Look around', 'right:y Raise the camera']));
  expect(words(DEFAULT_BINDINGS, 'lying', 'steam')).toEqual(expect.arrayContaining(['0 Pop up', '18 Pop up']));
  // On the stick stands its letter, for tilting it; what needs a press says so.
  expect(words(DEFAULT_BINDINGS, 'lying', 'standard')).toEqual(expect.arrayContaining(['10 Press: Duck dive', '11 Press: Camera']));
  // A move that is only on a button at the back is named, whatever the pad.
  expect(words(changed(['gamepad', 'camera', 0, 19]), 'lying', 'standard')).toContain('19 Camera');
  // Steer on two other buttons is no longer one thing.
  expect(words(changed(['gamepad', 'steerLeft', 0, 8]), 'lying', 'standard')).toEqual(expect.arrayContaining(['8 Steer left', '14 Mute', '15 Steer right']));
});

it('keeps the names beside the pad apart', () => {
  const full = changed(['gamepad', 'callLeft', 0, 16], ['gamepad', 'callRight', 0, 21], ['gamepad', 'camera', 1, 19], ['gamepad', 'retry', 1, 20]);
  for (const bindings of [DEFAULT_BINDINGS, full]) for (const moment of MOMENTS) for (const padKind of KINDS) for (const trimStick of ['left', 'right'] as const) for (const side of ['left', 'right']) {
    const groups = padGroups(bindings, trimStick, moment, { padKind, ...ON }), own = groups.filter((group) => group.side === side);
    let end = -5;
    for (const { top, lines } of own) {
      expect(top).toBeGreaterThanOrEqual(end + 4.8);
      end = top + lines.length * 16.5;
    }
    expect(end).toBeLessThanOrEqual(padHigh(groups) + .1);
  }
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
