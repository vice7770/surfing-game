import { describe, expect, it } from 'vitest';
import { ACTIONS, ACTION_CONTEXT, DEFAULT_BINDINGS, REBINDABLE, addPadSource, buttonLabel, heldActions, keyLabel, overlap, readPads, rebind, type PadState } from './Bindings';

const pad = (buttons: number[] = [], x = 0): PadState => ({
  buttons: Array.from({ length: 22 }, (_, i) => buttons.includes(i)), axes: [x, 0, 0, 0],
});

describe('bindings', () => {
  it('reads the default keys and pad buttons as actions', () => {
    expect(heldActions(new Set(['Space', 'KeyA']), [], DEFAULT_BINDINGS)).toEqual(new Set(['paddle', 'compress', 'steerLeft']));
    expect(heldActions(new Set(), [pad([7, 15])], DEFAULT_BINDINGS)).toEqual(new Set(['paddle', 'compress', 'steerRight']));
  });

  it('swaps a key another action holds, so no key does two things', () => {
    const next = rebind(DEFAULT_BINDINGS, 'keyboard', 'popUp', 0, 'Space');
    expect(next.keyboard.popUp).toEqual(['Space']);
    expect(next.keyboard.paddle).toEqual(['Enter', 'ArrowUp']);
    expect(DEFAULT_BINDINGS.keyboard.paddle).toEqual(['Space', 'ArrowUp']);
  });

  it('moves both holders together, or refuses if even the second would lose its last input', () => {
    expect(rebind(DEFAULT_BINDINGS, 'keyboard', 'retry', 0, 'Space').keyboard).toMatchObject({ retry: ['Space'], paddle: ['KeyR', 'ArrowUp'], compress: ['KeyR'] });
    expect(rebind(DEFAULT_BINDINGS, 'gamepad', 'retry', 0, 7).gamepad).toMatchObject({ retry: [7], paddle: [3], compress: [3] });
    expect(rebind(DEFAULT_BINDINGS, 'keyboard', 'retry', 1, 'Space')).toBe(DEFAULT_BINDINGS);
    // Paddle's Space still compresses, so Retry can't take it in exchange.
    expect(rebind(DEFAULT_BINDINGS, 'keyboard', 'paddle', 0, 'KeyR')).toBe(DEFAULT_BINDINGS);
  });

  it('gives the ride’s video a button and takes it away again, and any move may have its key', () => {
    // It comes without a button, and every button of a plain pad has a move already: a call to the others gives one.
    const given = rebind(DEFAULT_BINDINGS, 'gamepad', 'record', 0, 2);
    expect(given.gamepad).toMatchObject({ record: [2], callParty: [] });
    expect(rebind(given, 'gamepad', 'callParty', 0, 2).gamepad).toMatchObject({ record: [], callParty: [2] });
    expect(rebind(given, 'gamepad', 'snap', 1, 2).gamepad).toMatchObject({ record: [], snap: [5, 2] });
    // No move of the ride pays for it.
    for (const button of [0, 3, 4, 5, 6, 7]) expect(rebind(DEFAULT_BINDINGS, 'gamepad', 'record', 0, button)).toBe(DEFAULT_BINDINGS);
    expect(rebind(DEFAULT_BINDINGS, 'keyboard', 'snap', 1, 'KeyV').keyboard).toMatchObject({ snap: ['KeyQ', 'KeyV'], record: [] });
    expect(rebind(DEFAULT_BINDINGS, 'keyboard', 'snap', 0, 'KeyV').keyboard).toMatchObject({ snap: ['KeyV'], record: ['KeyQ'] });
  });

  it('counts only buttons the pad in hand has when giving up a button', () => {
    expect(rebind(DEFAULT_BINDINGS, 'gamepad', 'retry', 1, 4)).toBe(DEFAULT_BINDINGS);
    expect(rebind(DEFAULT_BINDINGS, 'gamepad', 'retry', 1, 4, false, 'dualsense').gamepad.hand).toEqual([17]);
    expect(rebind(DEFAULT_BINDINGS, 'gamepad', 'retry', 1, 0, false, 'dualsense')).toBe(DEFAULT_BINDINGS);
    expect(rebind(DEFAULT_BINDINGS, 'gamepad', 'retry', 1, 0, false, 'steam').gamepad.popUp).toEqual([18]);
    expect(rebind(DEFAULT_BINDINGS, 'gamepad', 'popUp', 1, 3)).toBe(DEFAULT_BINDINGS);
  });

  it('takes a second key from an action that keeps another', () => {
    const next = rebind(DEFAULT_BINDINGS, 'keyboard', 'retry', 1, 'KeyA');
    expect(next.keyboard.retry).toEqual(['KeyR', 'KeyA']);
    expect(next.keyboard.steerLeft).toEqual(['ArrowLeft']);
  });

  // P9: lying down ArrowUp paddles; standing it trims forward. A key may do one thing in each context.
  it('lets a key serve one action lying down and another standing, but swaps within a context', () => {
    const upOnlyW = { ...DEFAULT_BINDINGS, keyboard: { ...DEFAULT_BINDINGS.keyboard, trimForward: ['KeyW'] } };
    const both = rebind(upOnlyW, 'keyboard', 'trimForward', 1, 'ArrowUp');
    expect(both.keyboard.trimForward).toEqual(['KeyW', 'ArrowUp']);
    expect(both.keyboard.paddle).toEqual(['Space', 'ArrowUp']);
    const crouchOnS = rebind(DEFAULT_BINDINGS, 'keyboard', 'crouch', 0, 'KeyS');
    expect(crouchOnS.keyboard.crouch).toEqual(['KeyS', 'ShiftRight']);
    expect(crouchOnS.keyboard.trimBack).toEqual(['ShiftLeft', 'ArrowDown']);
    // An action used in every context still swaps with a standing one.
    expect(rebind(DEFAULT_BINDINGS, 'keyboard', 'retry', 0, 'KeyE').keyboard.hand).toEqual(['KeyR']);
  });

  // The stances spec: Compress on Space and the right trigger standing, where they paddle lying down; its own input
  // standing, apart from the crouch's (Shift, the left trigger).
  it('compresses on Space and the right trigger standing, which paddle lying down', () => {
    expect(ACTION_CONTEXT.compress).toBe('standing');
    expect(DEFAULT_BINDINGS.keyboard.compress).toEqual(['Space']);
    expect(DEFAULT_BINDINGS.gamepad.compress).toEqual([7]);
    expect(DEFAULT_BINDINGS.keyboard.paddle).toContain('Space');
    expect(DEFAULT_BINDINGS.gamepad.paddle).toEqual([7]);
    for (const action of REBINDABLE) {
      if (action === 'compress' || ACTION_CONTEXT[action] === 'prone') continue;
      expect(DEFAULT_BINDINGS.keyboard[action]).not.toContain('Space');
      expect(DEFAULT_BINDINGS.gamepad[action]).not.toContain(7);
    }
    expect(REBINDABLE).toContain('compress');
    const onShift = rebind(DEFAULT_BINDINGS, 'keyboard', 'compress', 0, 'ShiftLeft');
    expect(onShift.keyboard.compress).toEqual(['ShiftLeft']);
    expect(onShift.keyboard.crouch).toEqual(['Space', 'ShiftRight']);
  });

  // The snap stance (the owner, 2026-11-03): Snap on Q and RB standing; the camera moves from RB to R3. Rebindable.
  it('snaps on Q and RB standing, the camera on R3, clashing with nothing', () => {
    expect(ACTION_CONTEXT.snap).toBe('standing');
    expect(DEFAULT_BINDINGS.keyboard.snap).toEqual(['KeyQ']);
    expect(DEFAULT_BINDINGS.gamepad.snap).toEqual([5]);
    expect(DEFAULT_BINDINGS.gamepad.camera).toEqual([11]);
    // Q is the back foot's too (`?backFoot=press`): the one that counts is settled in `Controls`.
    expect(heldActions(new Set(['KeyQ']), [], DEFAULT_BINDINGS)).toEqual(new Set(['snap', 'backFoot']));
    expect(heldActions(new Set(), [pad([5])], DEFAULT_BINDINGS)).toEqual(new Set(['snap']));
    expect(REBINDABLE).toContain('snap');
    const onE = rebind(DEFAULT_BINDINGS, 'keyboard', 'snap', 0, 'KeyE');
    expect(onE.keyboard.snap).toEqual(['KeyE']);
    expect(onE.keyboard.hand).toEqual(['KeyQ']);
  });

  it('never binds Escape or Start, and never leaves an action without a key', () => {
    expect(rebind(DEFAULT_BINDINGS, 'keyboard', 'paddle', 0, 'Escape')).toBe(DEFAULT_BINDINGS);
    expect(rebind(DEFAULT_BINDINGS, 'gamepad', 'paddle', 0, 9)).toBe(DEFAULT_BINDINGS);
    expect(rebind(DEFAULT_BINDINGS, 'keyboard', 'retry', 1, 'Enter')).toBe(DEFAULT_BINDINGS);
  });

  it('holds nothing when no pad is connected', () => {
    expect(heldActions(new Set(), [], DEFAULT_BINDINGS).size).toBe(0);
  });

  // C1: the right thumb trims, so the hand moves to LB; the Steam Controller's grips keep the thumbs on the sticks.
  it('reaches for the water with LB or L4, pops up with A or R4, and leaves L5 free and R5 to the back foot', () => {
    expect(heldActions(new Set(), [pad([4])], DEFAULT_BINDINGS)).toEqual(new Set(['hand']));
    expect(heldActions(new Set(), [pad([17])], DEFAULT_BINDINGS)).toEqual(new Set(['hand']));
    expect(heldActions(new Set(), [pad([18])], DEFAULT_BINDINGS)).toEqual(new Set(['popUp']));
    expect(heldActions(new Set(), [pad([19])], DEFAULT_BINDINGS).size).toBe(0);
    expect(heldActions(new Set(), [pad([20])], DEFAULT_BINDINGS)).toEqual(new Set(['backFoot']));
  });

  it('names nothing bound with a dash', () => {
    expect(keyLabel(undefined)).toBe('—');
  });

  it('names keys and buttons for the screen, as printed on the pad used last', () => {
    expect(['Space', 'ArrowUp', 'KeyR', 'Digit1', 'ShiftLeft'].map(keyLabel)).toEqual(['Space', '↑', 'R', '1', 'Shift']);
    expect([0, 7, 8, 9, 12].map((index) => buttonLabel(index))).toEqual(['A', 'RT', 'Back', 'Start', 'D-pad↑']);
    expect([0, 8, 9, 16, 17, 18, 19, 20, 21].map((index) => buttonLabel(index, 'steam'))).toEqual(['A', 'View', 'Menu', 'Steam', 'L4', 'R4', 'L5', 'R5', '···']);
    expect(buttonLabel(undefined)).toBe('—');
  });

  it.each(['DualSense Wireless Controller', 'Wireless Controller (STANDARD GAMEPAD Vendor: 054c Product: 0ce6)', '054c-0df2-Wireless Controller'])('recognizes %s and keeps standard buttons and analog travel', (id) => {
    const buttons = Array.from({ length: 18 }, (_, i) => ({ pressed: i === 7, value: i === 7 ? 0.8 : 0 }));
    const gamepad = { id, index: 1, connected: true, buttons, axes: [-0.75, 0, 0, 0.1] } as unknown as Gamepad;
    const pads = readPads(() => [null, gamepad]);
    expect(pads[0].kind).toBe('dualsense');
    expect(pads[0].values?.[7]).toBe(0.8);
    expect(pads[0].axes[0]).toBe(-0.75);
    expect(heldActions(new Set(), pads, DEFAULT_BINDINGS)).toEqual(new Set(['paddle', 'compress']));
    expect([0, 1, 2, 3, 5, 6, 7, 9, 18].map((i) => buttonLabel(i, pads[0].kind))).toEqual(['✕', '○', '□', '△', 'R1', 'L2', 'R2', 'Options', '—']);
  });

  it('reads the Gamepad API as standard pads, then adds the Steam Controller’s (C1)', () => {
    const gamepad = { index: 2, connected: true, buttons: [{ pressed: true, value: 1 }], axes: [0.5] } as unknown as Gamepad;
    const steam: PadState = { id: 'steam:0', kind: 'steam', buttons: [], axes: [] };
    const remove = addPadSource(() => [steam]);
    expect(readPads(() => [gamepad, null])).toEqual([{ id: 'gamepad:2', kind: 'standard', buttons: [true], values: [1], axes: [0.5] }, steam]);
    remove();
    expect(readPads(() => [])).toEqual([]);
  });

  // N1: surf calls online, on 1–4 and spare pad buttons, rebindable. C1 moved the party call from LB to X, which the hand
  // left; duck-dive-l3 (2026-10-31) took the left and right calls off the stick clicks (L3 duck-dives): keys only.
  it('shouts the four surf calls on 1–4, the party and nice calls also on X and B, clashing with nothing', () => {
    expect(heldActions(new Set(['Digit1', 'Digit2', 'Digit3', 'Digit4']), [], DEFAULT_BINDINGS))
      .toEqual(new Set(['callLeft', 'callRight', 'callParty', 'callNice']));
    // X is the back foot's too (`?backFoot=press`): the one that counts is settled in `Controls`.
    expect(heldActions(new Set(), [pad([2, 1])], DEFAULT_BINDINGS)).toEqual(new Set(['callParty', 'callNice', 'backFoot']));
    expect(heldActions(new Set(), [pad([2, 1])], DEFAULT_BINDINGS, new Set([2]))).toEqual(new Set(['callNice', 'backFoot']));
    expect(DEFAULT_BINDINGS.gamepad.callLeft).toEqual([]);
    expect(DEFAULT_BINDINGS.gamepad.callRight).toEqual([]);
    // R3 left the calls (duck-dive-l3) and is the camera's since the snap stance.
    expect(heldActions(new Set(), [pad([11])], DEFAULT_BINDINGS)).toEqual(new Set(['camera']));
    for (const call of ['callLeft', 'callRight', 'callParty', 'callNice'] as const) {
      expect(REBINDABLE).toContain(call);
      for (const code of DEFAULT_BINDINGS.keyboard[call]) expect(heldActions(new Set([code]), [], DEFAULT_BINDINGS)).toEqual(new Set([call]));
    }
  });

  it('gives no default pad button two actions that can be live at once', () => {
    for (const a of ACTIONS) {
      for (const b of ACTIONS) {
        const live = ACTION_CONTEXT[a] === 'always' || ACTION_CONTEXT[b] === 'always' || ACTION_CONTEXT[a] === ACTION_CONTEXT[b];
        // The press of the back foot and the call share X on purpose (`overlap`): standing, with the press live, it is the press's alone.
        if (a === b || !live || !overlap(a, b)) continue;
        const shared = DEFAULT_BINDINGS.gamepad[a].filter((button) => DEFAULT_BINDINGS.gamepad[b].includes(button));
        expect(shared, `${a} and ${b}`).toEqual([]);
      }
    }
  });

  it('mutes with M or the gamepad\'s Back button, rebindable like the rest (S1)', () => {
    expect(heldActions(new Set(['KeyM']), [], DEFAULT_BINDINGS)).toEqual(new Set(['mute']));
    expect(REBINDABLE).toContain('mute');
    expect(rebind(DEFAULT_BINDINGS, 'keyboard', 'mute', 0, 'KeyN').keyboard.mute).toEqual(['KeyN']);
  });
});

