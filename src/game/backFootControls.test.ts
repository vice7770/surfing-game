import { describe, expect, it, vi } from 'vitest';
import { applyRow, settingsModel } from '../ui/settingsModel';
import { ACTIONS, DEFAULT_BINDINGS, REBINDABLE, buttonLabel, overlap, rebind, shownInputs, type Action, type Bindings, type PadState } from './Bindings';
import { Controls } from './Controls';
import { backFootLive, backFootSwitch } from './PhysicalMode';
import { defaultSettings, sanitizeSettings } from './Settings';

/** The button of the back foot (`?backFoot=press`; `docs/research/stability/water-picture/BRIEF-8.md`, part B): X, R5 and Q, held, the call's and Snap's whenever the press isn't live. */
const [X, RB, R5] = [2, 5, 20];
const pad = (...buttons: number[]): PadState => ({ buttons: Array.from({ length: 22 }, (_, i) => buttons.includes(i)), axes: [0, 0, 0, 0] });

function setup(live = true, bindings: Bindings = DEFAULT_BINDINGS) {
  const target = new EventTarget();
  let pads: PadState[] = [];
  const on = { live };
  const call = vi.fn();
  const controls = new Controls(() => bindings, { retry: vi.fn(), camera: vi.fn(), pause: vi.fn(), call }, { target, pads: () => pads, backFoot: () => on.live });
  const key = (type: 'keydown' | 'keyup', code: string, repeat = false) => target.dispatchEvent(Object.assign(new Event(type), { code, repeat }));
  /** One frame as the game runs it: the pads read, then the ride's request. */
  const frame = (standing: boolean, ...buttons: number[]) => {
    pads = [pad(...buttons)];
    controls.poll();
    return controls.rideRequest(1 / 60, standing);
  };
  return { controls, key, frame, call, on };
}

describe('what X, R5 and Q do with the press live', () => {
  it('X calls lying down and waiting, and presses the back foot standing, without a call', () => {
    const { frame, call } = setup();
    frame(false);
    expect(frame(false, X).backFoot).toBeUndefined();
    expect(call.mock.calls).toEqual([['party']]);
    frame(false);
    frame(true);
    for (let k = 0; k < 30; k += 1) expect(frame(true, X).backFoot).toBe(true);
    expect(frame(true).backFoot).toBeUndefined();
    expect(call).toHaveBeenCalledTimes(1);
  });

  it('R5 and Q press it as long as they are held; R1 keeps Snap, and Q gives it up', () => {
    const { frame, key } = setup();
    frame(true);
    expect(frame(true, R5)).toMatchObject({ backFoot: true, snap: 0 });
    expect(frame(true).backFoot).toBeUndefined();
    expect(frame(true, RB)).toMatchObject({ snap: 1 });
    expect(frame(true, RB).backFoot).toBeUndefined();
    frame(true);
    key('keydown', 'KeyQ');
    for (let k = 0; k < 30; k += 1) {
      key('keydown', 'KeyQ', true);
      expect(frame(true)).toMatchObject({ backFoot: true, snap: 0 });
    }
    key('keyup', 'KeyQ');
    expect(frame(true).backFoot).toBeUndefined();
  });

  it('the other key of the call, 3, goes on calling while he stands', () => {
    const { frame, key, call } = setup();
    frame(true);
    key('keydown', 'Digit3');
    expect(call.mock.calls).toEqual([['party']]);
    expect(frame(true).backFoot).toBeUndefined();
  });

  it('a press made lying down was the call: held through the pop-up it is no press, until a new one', () => {
    const { frame, key, call } = setup();
    frame(false);
    frame(false, X);
    for (let k = 0; k < 10; k += 1) expect(frame(true, X).backFoot).toBeUndefined();
    frame(true);
    expect(frame(true, X).backFoot).toBe(true);
    expect(call).toHaveBeenCalledTimes(1);
    const other = setup();
    other.frame(false);
    other.key('keydown', 'KeyQ');
    other.frame(false);
    for (let k = 0; k < 20; k += 1) expect(other.frame(true)).toMatchObject({ snap: 0 });
    expect(other.frame(true).backFoot).toBeUndefined();
    // Called on the very frame he stands up.
    const edge = setup();
    edge.frame(false);
    expect(edge.frame(true, X).backFoot).toBeUndefined();
    expect(edge.call).toHaveBeenCalledTimes(1);
    expect(edge.frame(true, X).backFoot).toBeUndefined();
    key('keyup', 'KeyQ');
  });

  it('a press still held when he falls is no call; a new one is', () => {
    const { frame, call } = setup();
    frame(true);
    frame(true, X);
    for (let k = 0; k < 10; k += 1) expect(frame(false, X).backFoot).toBeUndefined();
    expect(call).not.toHaveBeenCalled();
    frame(false);
    frame(false, X);
    expect(call).toHaveBeenCalledTimes(1);
  });

  it('a tap between two frames counts once', () => {
    const { frame, key } = setup();
    frame(true);
    key('keydown', 'KeyQ');
    key('keyup', 'KeyQ');
    expect(frame(true).backFoot).toBe(true);
    expect(frame(true).backFoot).toBeUndefined();
    // Not one made lying down, nor one the menu took.
    frame(false);
    key('keydown', 'KeyQ');
    key('keyup', 'KeyQ');
    expect(frame(true).backFoot).toBeUndefined();
  });

  it('goes by whether the press is live, not by the address: online X calls standing and Q is Snap', () => {
    const { frame, key, call } = setup(false);
    frame(true);
    expect(frame(true, X).backFoot).toBeUndefined();
    expect(call.mock.calls).toEqual([['party']]);
    frame(true, R5);
    key('keydown', 'KeyQ');
    let last = frame(true);
    for (let k = 0; k < 20; k += 1) last = frame(true);
    expect(last.snap).toBe(1);
    expect('backFoot' in last).toBe(false);
    const config = { backFoot: 'press', comeUp: 'quick', waterPicture: 'face', rider: 'new' } as const;
    expect(backFootLive(config)).toBe(true);
    for (const off of [undefined, { ...config, backFoot: undefined }, { ...config, comeUp: undefined }, { ...config, waterPicture: 'on' as const }, { ...config, rider: undefined }]) expect(backFootLive(off), JSON.stringify(off)).toBe(false);
    for (const search of ['', '?backFoot', '?backFoot=', '?backFoot=Press', '?backFoot=on', '?comeUp=press']) expect(backFootSwitch(search), search).toEqual({});
    expect(backFootSwitch('?rider=new&backFoot=press')).toEqual({ backFoot: 'press' });
  });
});

describe('the button of the back foot in a layout', () => {
  type Saved = { keyboard: Partial<Record<Action, unknown>>; gamepad: Partial<Record<Action, unknown>> };
  /** A save from before: every action but this one, with the player's own changes. */
  const before = (changes: { keyboard?: object; gamepad?: object } = {}): Saved => {
    const saved = JSON.parse(JSON.stringify(DEFAULT_BINDINGS)) as Saved;
    delete saved.keyboard.backFoot;
    delete saved.gamepad.backFoot;
    Object.assign(saved.keyboard, changes.keyboard);
    Object.assign(saved.gamepad, changes.gamepad);
    return saved;
  };
  const load = (bindings: unknown, padLayout = 4): Bindings => sanitizeSettings({ controls: { bindings: JSON.parse(JSON.stringify(bindings)), padLayout } }, defaultSettings()).controls.bindings;

  it('an older save gets X, R5 and Q where they are free, and keeps every input of its own', () => {
    expect(load(before())).toEqual(DEFAULT_BINDINGS);
    const cases: [{ keyboard?: object; gamepad?: object }, string[], number[]][] = [
      // The call moved off X: X is free, or Hand's.
      [{ gamepad: { callParty: [3], retry: [16] } }, ['KeyQ'], [X, R5]],
      [{ gamepad: { callParty: [3], retry: [16], hand: [X] } }, ['KeyQ'], [R5]],
      // R5 is another's, also Snap's own by the player's choice.
      [{ gamepad: { camera: [11, R5] } }, ['KeyQ'], [X]],
      [{ gamepad: { snap: [R5] } }, ['KeyQ'], [X]],
      // Snap moved off Q: Q is free, or Crouch's.
      [{ keyboard: { snap: ['KeyG'] } }, ['KeyQ'], [X, R5]],
      [{ keyboard: { snap: ['KeyG'], crouch: ['KeyQ'] } }, [], [X, R5]],
    ];
    for (const [changes, keys, buttons] of cases) {
      const saved = before(changes);
      const loaded = load(saved);
      expect([loaded.keyboard.backFoot, loaded.gamepad.backFoot], JSON.stringify(changes)).toEqual([keys, buttons]);
      for (const action of REBINDABLE) if (action !== 'backFoot') expect([loaded.keyboard[action], loaded.gamepad[action]], action).toEqual([saved.keyboard[action], saved.gamepad[action]]);
    }
    // From the first pad layout on, the table's moves still happen, and X is the call's and the back foot's.
    const first = load(before({ gamepad: { hand: [2], popUp: [0], callParty: [4], duckDive: [6, 13], callLeft: [10], callRight: [11], camera: [5], snap: undefined, frontPump: undefined } }), 1);
    expect(first.gamepad).toEqual(DEFAULT_BINDINGS.gamepad);
  });

  it('a save goes between the switch on and off without losing a button', () => {
    // The table is the same either way: nothing is saved differently with the switch on.
    expect(load(DEFAULT_BINDINGS)).toEqual(DEFAULT_BINDINGS);
    // On: the player moves the press to V and the party call to the home button.
    let table = rebind(DEFAULT_BINDINGS, 'keyboard', 'backFoot', 0, 'KeyV', true);
    table = rebind(table, 'gamepad', 'callParty', 0, 16, true);
    expect(load(table)).toEqual(table);
    expect([table.keyboard.backFoot, table.keyboard.snap, table.gamepad.callParty, table.gamepad.backFoot]).toEqual([['KeyV'], ['KeyQ'], [16], [X, R5]]);
  });

  it('with the switch off, rebinding any other action does what it did before the press existed', () => {
    const without = (b: Bindings) => JSON.stringify([b.keyboard, b.gamepad].map((t) => ({ ...t, backFoot: null })));
    /** The rule of before: the back foot's inputs taken out of the table first. */
    const old = { keyboard: { ...DEFAULT_BINDINGS.keyboard, backFoot: [] }, gamepad: { ...DEFAULT_BINDINGS.gamepad, backFoot: [] } } as Bindings;
    const keys = ['KeyQ', 'KeyF', 'KeyE', 'Digit3', 'KeyV', 'Space', 'Enter'];
    for (const action of REBINDABLE) {
      if (action === 'backFoot') continue;
      for (const slot of [0, 1] as const) {
        for (const key of keys) expect(without(rebind(DEFAULT_BINDINGS, 'keyboard', action, slot, key)), `${action} ${slot} ${key}`).toBe(without(rebind(old, 'keyboard', action, slot, key)));
        for (let button = 0; button <= 21; button += 1) {
          const next = rebind(DEFAULT_BINDINGS, 'gamepad', action, slot, button);
          expect(without(next), `${action} ${slot} ${button}`).toBe(without(rebind(old, 'gamepad', action, slot, button)));
          // And the back foot is never left on a button that does something else while he stands.
          for (const own of next.gamepad.backFoot) for (const other of ACTIONS) {
            if (other !== 'backFoot' && overlap(other, 'backFoot')) expect(next.gamepad[other], `${action} ${slot} ${button} ${other}`).not.toContain(own);
          }
        }
      }
    }
  });

  it('with the switch on, swaps as any other action: Snap takes R5 or the key back, Hand takes X', () => {
    const snapR5 = rebind(DEFAULT_BINDINGS, 'gamepad', 'snap', 0, R5, true, 'steam');
    expect([snapR5.gamepad.snap, snapR5.gamepad.backFoot]).toEqual([[R5], [X, RB]]);
    // Q is the press's only key and Snap has none to give for it: refused, as a swap that leaves nothing always was.
    expect(rebind(DEFAULT_BINDINGS, 'keyboard', 'snap', 0, 'KeyQ', true)).toBe(DEFAULT_BINDINGS);
    const two = rebind(DEFAULT_BINDINGS, 'keyboard', 'backFoot', 1, 'KeyV', true);
    const back = rebind(two, 'keyboard', 'snap', 0, 'KeyQ', true);
    expect([back.keyboard.snap, back.keyboard.backFoot]).toEqual([['KeyQ'], ['KeyV']]);
    const hand = rebind(DEFAULT_BINDINGS, 'gamepad', 'hand', 0, X, true);
    expect([hand.gamepad.hand, hand.gamepad.callParty, hand.gamepad.backFoot]).toEqual([[X, 17], [4], [4, R5]]);
    // The press on RB: Snap gets R5 for it. On LT with X, which is still the call's: Crouch would have nothing, so refused.
    const rb = rebind(DEFAULT_BINDINGS, 'gamepad', 'backFoot', 1, RB, true, 'steam');
    expect([rb.gamepad.backFoot, rb.gamepad.snap]).toEqual([[X, RB], [R5]]);
    expect(rebind(DEFAULT_BINDINGS, 'gamepad', 'backFoot', 0, 6, true)).toBe(DEFAULT_BINDINGS);
  });

  it('lists its rows on the Controls screen only with the switch, and Q there alone', () => {
    const rows = (backFoot: boolean, action: Action) => settingsModel('controls', defaultSettings(), { devTools: true, detecting: false, ...(backFoot ? { backFoot } : {}) })
      .flatMap((row) => (row.kind === 'binding' && row.action === action ? [row] : []));
    expect(rows(false, 'backFoot')).toEqual([]);
    expect(rows(true, 'backFoot').map((row) => row.value)).toEqual(['Q', '—', 'X', 'R5']);
    expect(rows(true, 'backFoot')[0]).toMatchObject({ label: 'Back foot', help: 'Standing: hold it for up to half a second to start a turn sooner, with the stick toward the turn' });
    expect(rows(false, 'snap').map((row) => row.value)).toEqual(['Q', '—', 'RB', '—']);
    expect(rows(true, 'snap').map((row) => row.value)).toEqual(['—', '—', 'RB', '—']);
    expect(rows(true, 'callParty').map((row) => row.value)).toEqual(['3', '—', 'X', '—']);
    expect(buttonLabel(shownInputs(DEFAULT_BINDINGS, 'gamepad', 'backFoot', true)[1] as number, 'steam')).toBe('R5');
    expect(applyRow(defaultSettings(), 'bind:keyboard:snap:0', 'KeyQ', { backFoot: true })).toBeUndefined();
  });
});
