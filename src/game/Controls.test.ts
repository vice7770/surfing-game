import { describe, expect, it, vi } from 'vitest';
import { DEFAULT_BINDINGS, rebind, type Bindings, type PadState } from './Bindings';
import { CROUCH_SHARE } from '../physics/AttachedRider';
import { Controls, stanceHandoverSwitch } from './Controls';
import type { StickSettings } from './Sticks';
import { AxisRamp } from './InputAxes';
import { TurnForce } from '../physics/turnForce';
import { decodeState, tritonPad } from './steam/tritonProtocol';

const pad = (buttons: number[] = [], x = 0): PadState => ({
  buttons: Array.from({ length: 17 }, (_, i) => buttons.includes(i)), axes: [x, 0, 0, 0],
});

function setup(stick?: StickSettings, stanceHandover?: 'old') {
  const target = new EventTarget();
  let pads: PadState[] = [];
  const handlers = { retry: vi.fn(), camera: vi.fn(), pause: vi.fn() };
  const controls = new Controls(() => DEFAULT_BINDINGS, handlers, { target, pads: () => pads, ...(stick ? { stick: () => stick } : {}), ...(stanceHandover ? { stanceHandover } : {}) });
  const key = (type: 'keydown' | 'keyup', code: string, repeat = false) =>
    target.dispatchEvent(Object.assign(new Event(type), { code, repeat }));
  return { controls, handlers, key, target, setPads: (next: PadState[]) => { pads = next; } };
}

describe('Peeling tube controls', () => {
  it('clears loaded ramps, held keys and a queued pop-up on a pool restart', () => {
    const { controls, key } = setup();
    for (const code of ['KeyD', 'KeyS', 'Space', 'Enter']) key('keydown', code);
    expect(controls.rideRequest(0.3, false)).toMatchObject({ sprint: false, steer: 1, duckDive: 1, popUp: true });
    expect(controls.rideRequest(1.1, true)).toMatchObject({ steer: 1, trim: -1, compress: 0 });
    controls.requestGetUp();
    controls.resetPoolLineup();
    key('keydown', 'KeyD', true);
    expect(controls.lastRequest).toMatchObject({ steer: 0, trim: 0, compress: 0 });
    expect(controls.rideRequest(1 / 60, false)).toMatchObject({
      paddle: false, popUp: false, sprint: false, steer: 0, trim: 0, compress: 0, duckDive: 0,
    });
    for (const code of ['Space', 'Enter']) {
      key('keyup', code);
      key('keydown', code);
    }
    expect(controls.rideRequest(1 / 60, false)).toMatchObject({ paddle: true, popUp: true, sprint: false });
  });

  it('ignores the keys held through the loading card of a restart until each is let go', () => {
    const { controls, key } = setup();
    for (const code of ['KeyD', 'KeyS']) key('keydown', code);
    controls.enabled = false;
    key('keydown', 'KeyD', true);
    controls.resetPoolLineup();
    controls.enabled = true;
    for (const code of ['KeyD', 'KeyS']) key('keydown', code, true);
    expect(controls.rideRequest(0.3, false)).toMatchObject({ steer: 0, duckDive: 0 });
    key('keyup', 'KeyD');
    key('keydown', 'KeyD');
    expect(controls.rideRequest(0.3, false)).toMatchObject({ steer: 1, duckDive: 0 });
  });

  it('takes a key pressed under the loading card and still held as the ride begins', () => {
    const { controls, key } = setup();
    controls.enabled = false;
    key('keydown', 'Space');
    controls.resetPoolLineup();
    controls.enabled = true;
    key('keydown', 'Space', true);
    expect(controls.rideRequest(1 / 60, false)).toMatchObject({ paddle: true });
  });

  it('ignores a held DualSense turn, camera and trigger until each is released or reversed', () => {
    const { controls, setPads, target } = setup();
    setPads([{ ...pad([7, 0, 15, 13]), kind: 'dualsense', axes: [1, 0, -1, 1] }]);
    controls.enabled = false;
    controls.poll();
    controls.resetPoolLineup();
    controls.enabled = true;
    target.dispatchEvent(new Event('blur'));
    controls.poll();
    expect(controls.input).toEqual({ paddle: false, steer: 0, getUp: false });
    expect(controls.cameraSwing).toBe(0);
    expect(controls.rideRequest(0.1, false)).toMatchObject({ popUp: false, reel: false, steer: 0, duckDive: 0 });
    expect(controls.rideRequest(0.2, true)).toMatchObject({ trim: 0, compress: 0, steer: 0 });
    setPads([{ ...pad([15]), axes: [-1, 0, -0.5, 0] }]);
    controls.poll();
    expect(controls.input.steer).toBe(-1);
    expect(controls.cameraSwing).toBe(0);
    setPads([pad([7, 0, 15])]);
    controls.poll();
    expect(controls.input).toEqual({ paddle: true, steer: 0, getUp: true });
    expect(controls.rideRequest(1 / 60, false)).toMatchObject({ paddle: true, popUp: true, sprint: false });
    setPads([{ ...pad([14]), axes: [0, 0, -1, 0] }]);
    controls.poll();
    expect(controls.input.steer).toBe(-1);
    expect(controls.cameraSwing).toBe(-1);
    setPads([pad([15])]);
    controls.poll();
    expect(controls.input.steer).toBe(1);
  });

  it('uses the normal steering ramp and requires a fresh compression after paddling', () => {
    const { controls, key } = setup();
    controls.resetPoolLineup();
    key('keydown', 'Space');
    for (let i = 0; i < 30; i++) expect(controls.rideRequest(0.1, false).sprint).toBe(false);
    key('keydown', 'KeyA');
    expect(controls.rideRequest(0.1, true).steer).toBeCloseTo(-0.5);
    expect(controls.rideRequest(0.3, true)).toMatchObject({ steer: -1, compress: 0 });
    key('keyup', 'Space');
    controls.rideRequest(0.1, true);
    key('keydown', 'Space');
    expect(controls.rideRequest(0.2, true).compress).toBe(1);
  });
});

describe('Controls', () => {
  it('shouts a surf call on its key, once per press (N1)', () => {
    const target = new EventTarget();
    const call = vi.fn();
    new Controls(() => DEFAULT_BINDINGS, { retry: vi.fn(), camera: vi.fn(), pause: vi.fn(), call }, { target, pads: () => [] });
    target.dispatchEvent(Object.assign(new Event('keydown'), { code: 'Digit3', repeat: false }));
    target.dispatchEvent(Object.assign(new Event('keydown'), { code: 'Digit3', repeat: true }));
    expect(call).toHaveBeenCalledTimes(1);
    expect(call).toHaveBeenCalledWith('party');
  });

  it('fires a press once, however long the key is held', () => {
    const { handlers, key } = setup();
    key('keydown', 'KeyR');
    key('keydown', 'KeyR', true);
    expect(handlers.retry).toHaveBeenCalledTimes(1);
  });

  it('does not keep paddling after a pause taken while Space was held', () => {
    const { controls, key } = setup();
    key('keydown', 'Space');
    expect(controls.input.paddle).toBe(true);
    controls.enabled = false;
    key('keyup', 'Space');
    controls.enabled = true;
    expect(controls.input.paddle).toBe(false);
  });

  it('tracks the DualSense in menus, reads the ride buttons and clears the connection on unplug', () => {
    const { controls, setPads, handlers } = setup();
    controls.enabled = false;
    setPads([{ ...pad(), kind: 'dualsense' }]);
    controls.poll();
    expect(controls.connectedPadKind).toBe('dualsense');
    controls.enabled = true;
    setPads([{ ...pad([7, 0], -1), kind: 'dualsense' }]);
    controls.poll();
    expect(controls.input).toMatchObject({ paddle: true, steer: -1, getUp: true });
    expect(controls.lastPadKind).toBe('dualsense');
    setPads([{ ...pad([9]), kind: 'dualsense' }]);
    controls.poll();
    expect(handlers.pause).toHaveBeenCalledOnce();
    setPads([]);
    controls.poll();
    expect(controls.connectedPadKind).toBeUndefined();
  });

  it('lets go of paddle and steer when the gamepad is unplugged', () => {
    const { controls, setPads } = setup();
    setPads([pad([7], -1)]);
    controls.poll();
    expect(controls.input).toMatchObject({ paddle: true, steer: -1 });
    setPads([]);
    controls.poll();
    expect(controls.input).toMatchObject({ paddle: false, steer: 0 });
  });

  it('walks on the left stick without changing the right-stick surf trim', () => {
    const { controls, key, setPads } = setup();
    setPads([{ ...pad(), axes: [1, -1, 0, 0] }]);
    controls.poll();
    expect(controls.beachAxes()).toEqual({ right: 1, forward: 1 });
    expect(controls.rideRequest(1 / 60, true).trim).toBe(0);

    setPads([]);
    controls.poll();
    key('keydown', 'KeyA');
    controls.setBeachTouch('back', true);
    expect(controls.beachAxes()).toEqual({ right: -1, forward: -1 });
    controls.enabled = false;
    controls.enabled = true;
    expect(controls.beachAxes()).toEqual({ right: 0, forward: 0 });
  });

  // The wipeout spec: the Duck-dive action lying down (and swimming), its key shared with the trim standing.
  it('ramps the duck-dive from S lying down, and leaves S to trim standing', () => {
    const { controls, key } = setup();
    key('keydown', 'KeyS');
    const prone = controls.rideRequest(0.1, false);
    expect(prone.duckDive).toBeGreaterThan(0);
    expect(prone.duckDive).toBeLessThan(1);
    expect(prone.trim ?? 0).toBe(0);
    const standing = controls.rideRequest(0.1, true);
    expect(standing.duckDive ?? 0).toBe(0);
    expect(standing.trim).toBeLessThan(0);
  });

  // duck-dive-l3 (2026-10-31): the duck-dive is on L3 (and the D-pad down); LT crouches only, standing.
  it('duck-dives fully from L3 lying down, and not from LT, which crouches standing', () => {
    const { controls, setPads } = setup();
    setPads([pad([10])]);
    controls.poll();
    expect(controls.rideRequest(1 / 60, false).duckDive).toBe(1);
    expect(controls.rideRequest(1 / 60, true).duckDive ?? 0).toBe(0);
    const values = Array.from({ length: 17 }, (_, i) => (i === 6 ? 0.8 : 0));
    setPads([{ ...pad([6]), values }]);
    controls.poll();
    expect(controls.rideRequest(1 / 60, false).duckDive ?? 0).toBe(0);
    expect(controls.rideRequest(1 / 60, true).crouch).toBeGreaterThan(0.5);
  });

  it('duck-dives fully from the D-pad down', () => {
    const { controls, setPads } = setup();
    setPads([pad([13])]);
    controls.poll();
    expect(controls.rideRequest(1 / 60, false).duckDive).toBe(1);
  });

  it('holds the reel while the pop-up key is held in the water, and presses once', () => {
    const { controls, key } = setup();
    key('keydown', 'Enter');
    const first = controls.rideRequest(1 / 60, false);
    expect(first.reel).toBe(true);
    expect(first.popUp).toBe(true);
    controls.consumeGetUp();
    const held = controls.rideRequest(1 / 60, false);
    expect(held.reel).toBe(true);
    expect(held.popUp).toBe(false);
    key('keyup', 'Enter');
    expect(controls.rideRequest(1 / 60, false).reel).toBe(false);
  });

  it('pops up from the pad on the press, not while held', () => {
    const { controls, setPads } = setup();
    setPads([pad([0])]);
    controls.poll();
    expect(controls.input.getUp).toBe(true);
    controls.consumeGetUp();
    controls.poll();
    expect(controls.input.getUp).toBe(false);
  });

  it('remembers whether the keyboard or a gamepad was used last, for the hints', () => {
    const { controls, key, setPads } = setup();
    expect(controls.lastDevice).toBe('keyboard');
    setPads([pad([0])]);
    controls.poll();
    expect(controls.lastDevice).toBe('gamepad');
    key('keydown', 'Space');
    expect(controls.lastDevice).toBe('keyboard');
  });

  it('pauses on Esc even from a Wave Lab slider, while other keys stay with the slider', () => {
    const { handlers, target, controls } = setup();
    const fromSlider = (code: string) => {
      const event = Object.assign(new Event('keydown', { cancelable: true }), { code });
      Object.defineProperty(event, 'target', { value: { tagName: 'INPUT' } });
      target.dispatchEvent(event);
    };
    fromSlider('ArrowLeft');
    expect(controls.input.steer).toBe(0);
    fromSlider('Escape');
    expect(handlers.pause).toHaveBeenCalledTimes(1);
  });
});

describe('the ride request (P9)', () => {
  const analog = (values: Record<number, number>, axes = [0, 0, 0, 0]): PadState => ({
    buttons: Array.from({ length: 17 }, (_, i) => (values[i] ?? 0) > 0.5),
    values: Array.from({ length: 17 }, (_, i) => values[i] ?? 0),
    axes,
  });

  it('paddles on ArrowUp lying down and trims forward on it standing', () => {
    const prone = setup();
    prone.key('keydown', 'ArrowUp');
    expect(prone.controls.rideRequest(0.2, false)).toMatchObject({ paddle: true, trim: 0 });
    const standing = setup();
    standing.key('keydown', 'ArrowUp');
    expect(standing.controls.rideRequest(0.2, true)).toMatchObject({ paddle: false, trim: 1 });
  });

  it('crouches on Shift and reaches for the water on E only standing', () => {
    const prone = setup();
    prone.key('keydown', 'ShiftLeft');
    prone.key('keydown', 'KeyE');
    expect(prone.controls.rideRequest(0.2, false)).toMatchObject({ crouch: 0, hand: false });
    const standing = setup();
    standing.key('keydown', 'ShiftLeft');
    standing.key('keydown', 'KeyE');
    expect(standing.controls.rideRequest(0.2, true)).toMatchObject({ crouch: 1, hand: true });
  });

  // The stances spec: Compress standing only (Review Focus 1: held lying down it does nothing, and Space paddles).
  it('compresses on Space standing and paddles on it lying down', () => {
    const prone = setup();
    prone.key('keydown', 'Space');
    expect(prone.controls.rideRequest(0.2, false)).toMatchObject({ paddle: true, compress: 0 });
    const standing = setup();
    standing.key('keydown', 'Space');
    expect(standing.controls.rideRequest(0.2, true)).toMatchObject({ paddle: false, compress: 1, crouch: 0 });
  });

  // The final review: letting go of Shift for Space crossed the two ramps at half depth, lifting the rider about
  // 10 cm on the way to compressing.
  it('goes from the crouch to Compress without rising in between', () => {
    const { controls, key } = setup();
    key('keydown', 'ShiftLeft');
    controls.rideRequest(0.3, true);
    key('keydown', 'Space');
    key('keyup', 'ShiftLeft');
    let lowest = 1;
    for (let i = 0; i < 20; i += 1) {
      const request = controls.rideRequest(1 / 60, true);
      lowest = Math.min(lowest, Math.max(request.crouch ?? 0, request.compress ?? 0));
    }
    expect(lowest).toBeGreaterThan(0.99);
  });

  // stance-handover (the owner, 2026-11-05): the deepest stance held wins. Compress held on Space, Snap pressed on Q on
  // top takes over at once, and letting Space go keeps it; Q let go with Space still held hands back to Compress at once;
  // from the crouch, Snap goes straight down. The depth is the one the rider asks for: Snap wins over the crouch and
  // Compress held with it (`AttachedRider`), the crouch at CROUCH_SHARE of the full depth. Cross-faded (the old ramps),
  // it fell to half at the ramps' crossing.
  describe('the deepest stance held wins', () => {
    const depth = (request: { crouch?: number; compress?: number; snap?: number }) => {
      const snap = request.snap ?? 0;
      return Math.max(CROUCH_SHARE * (request.crouch ?? 0) * (1 - snap), (request.compress ?? 0) * (1 - snap), snap);
    };
    const lowestOver = (controls: Controls, frames = 30) => {
      let lowest = 1;
      for (let i = 0; i < frames; i += 1) lowest = Math.min(lowest, depth(controls.rideRequest(1 / 60, true)));
      return lowest;
    };
    it('hands Compress over to Snap pressed on top at once, and keeps Snap when Compress is let go', () => {
      const { controls, key } = setup();
      key('keydown', 'Space');
      controls.rideRequest(0.3, true);
      key('keydown', 'KeyQ');
      expect(controls.rideRequest(1 / 60, true).snap).toBe(1);
      expect(lowestOver(controls)).toBe(1);
      key('keyup', 'Space');
      expect(lowestOver(controls)).toBe(1);
      expect(controls.rideRequest(1 / 60, true).snap).toBe(1);
    });
    it('hands Snap back to Compress at once when Q is let go with Space held', () => {
      const { controls, key } = setup();
      key('keydown', 'Space');
      key('keydown', 'KeyQ');
      controls.rideRequest(0.3, true);
      key('keyup', 'KeyQ');
      const request = controls.rideRequest(1 / 60, true);
      expect(request).toMatchObject({ snap: 0, compress: 1 });
      expect(lowestOver(controls)).toBe(1);
    });
    it('goes from the crouch straight down into Snap, and back to the crouch without rising past it', () => {
      const { controls, key } = setup();
      key('keydown', 'ShiftLeft');
      controls.rideRequest(0.3, true);
      key('keydown', 'KeyQ');
      expect(lowestOver(controls)).toBe(1);
      key('keyup', 'KeyQ');
      expect(lowestOver(controls)).toBeCloseTo(CROUCH_SHARE, 9);
    });
    it('ramps Snap from nothing as before, and lets it go as before', () => {
      const { controls, key } = setup();
      key('keydown', 'KeyQ');
      expect(controls.rideRequest(0.1, true).snap).toBeCloseTo(0.5, 9);
      controls.rideRequest(0.2, true);
      key('keyup', 'KeyQ');
      expect(controls.rideRequest(0.1, true).snap).toBeCloseTo(0.5, 9);
    });
    it('cross-fades the ramps as before with `?stanceHandover=old` (a dev switch)', () => {
      expect(stanceHandoverSwitch('?stanceHandover=old')).toEqual({ stanceHandover: 'old' });
      expect(stanceHandoverSwitch('?stanceHandover=OLD')).toEqual({ stanceHandover: 'old' });
      for (const search of ['', '?stanceHandover', '?stanceHandover=new', '?snap=off']) expect(stanceHandoverSwitch(search), search).toEqual({});
      const { controls, key } = setup(undefined, 'old');
      key('keydown', 'Space');
      controls.rideRequest(0.3, true);
      key('keydown', 'KeyQ');
      expect(lowestOver(controls)).toBeLessThan(0.55);
    });
  });

  // The final review: paddling on Space and popping up on Enter, the player still holds Space as the rider lands.
  it('compresses only on a press made standing, not on the paddle input held through the pop-up', () => {
    const { controls, key } = setup();
    key('keydown', 'Space');
    expect(controls.rideRequest(0.2, false)).toMatchObject({ paddle: true, compress: 0 });
    expect(controls.rideRequest(0.2, true).compress).toBe(0);
    key('keyup', 'Space');
    controls.rideRequest(0.2, true);
    key('keydown', 'Space');
    expect(controls.rideRequest(0.2, true).compress).toBe(1);
  });

  // The snap stance (2026-11-03): Snap held on Q or RB standing only (nothing lying down); ramped from the keyboard, at
  // once from the pad's button; let go on a pause; and the touch button beside Compress.
  it('snaps on Q or RB standing, held, and does nothing lying down', () => {
    const prone = setup();
    prone.key('keydown', 'KeyQ');
    expect(prone.controls.rideRequest(0.2, false).snap).toBe(0);
    const { controls, key, setPads } = setup();
    key('keydown', 'KeyQ');
    expect(controls.rideRequest(1 / 60, true).snap).toBeGreaterThan(0);
    expect(controls.rideRequest(0.2, true).snap).toBe(1);
    key('keyup', 'KeyQ');
    expect(controls.rideRequest(0.2, true).snap).toBe(0);
    setPads([pad([5])]);
    controls.poll();
    expect(controls.rideRequest(1 / 60, true).snap).toBe(1);
    expect(controls.rideRequest(1 / 60, false).snap).toBe(0);
    controls.enabled = false;
    expect(controls.rideRequest(0.2, true).snap).toBe(0);
  });

  it('touches the stances with the touch buttons, and lets Compress go on a pause', () => {
    const buttons = new Map<string, EventTarget & { setPointerCapture: () => void; classList: { add: () => void; remove: () => void } }>();
    const page = {
      getElementById: (id: string) => {
        if (!buttons.has(id)) buttons.set(id, Object.assign(new EventTarget(), { setPointerCapture: () => {}, classList: { add: () => {}, remove: () => {} } }));
        return buttons.get(id);
      },
    } as unknown as Document;
    const controls = new Controls(() => DEFAULT_BINDINGS, { retry: vi.fn(), camera: vi.fn(), pause: vi.fn() }, { target: new EventTarget(), pads: () => [], document: page });
    buttons.get('touch-compress')!.dispatchEvent(Object.assign(new Event('pointerdown'), { pointerId: 1 }));
    expect(controls.rideRequest(0.2, true).compress).toBe(1);
    buttons.get('touch-snap')!.dispatchEvent(Object.assign(new Event('pointerdown'), { pointerId: 2 }));
    expect(controls.rideRequest(0.2, true).snap).toBe(1);
    controls.enabled = false;
    controls.enabled = true;
    expect(controls.rideRequest(0.2, true)).toMatchObject({ compress: 0, snap: 0 });
  });

  // The owner, 2026-10-22: the pad's right stick across swings the camera in every stage, and no longer asks for the
  // upper body's rotation: the body turns with the ride by itself on the pad too, as on the keyboard and touch.
  it('swings the camera from the pad\'s right stick across, lying down and standing, and asks for no rotation', () => {
    const { controls, key, setPads } = setup();
    setPads([{ buttons: Array.from({ length: 17 }, () => false), axes: [0, 0, 0.8, 0] }]);
    controls.poll();
    expect(controls.cameraSwing).toBeCloseTo((0.8 - 0.15) / 0.85, 6);
    expect(controls.rideRequest(1 / 60, true).rotate).toBeUndefined();
    expect(controls.rideRequest(1 / 60, false).rotate).toBeUndefined();
    expect(controls.rideRequest(1 / 60, true)).not.toHaveProperty('rotate');
    // Still swinging after a key, the stick being held; not while a menu is open, nor once it is let go.
    key('keydown', 'KeyW');
    expect(controls.cameraSwing).toBeCloseTo((0.8 - 0.15) / 0.85, 6);
    controls.enabled = false;
    expect(controls.cameraSwing).toBe(0);
    controls.enabled = true;
    setPads([{ buttons: Array.from({ length: 17 }, () => false), axes: [0, 0, -1, 0] }]);
    controls.poll();
    expect(controls.cameraSwing).toBe(-1);
    setPads([{ buttons: Array.from({ length: 17 }, () => false), axes: [0, 0, 0.1, 0] }]);
    controls.poll();
    expect(controls.cameraSwing).toBe(0);
    // Trim on the left stick: the right stick across still swings.
    const left = setup({ trimStick: 'left', stickResponse: 'linear', deadzoneSteam: 0.05, deadzoneGamepad: 0.15 });
    left.setPads([{ buttons: Array.from({ length: 17 }, () => false), axes: [0, 0, 0.8, 0] }]);
    left.controls.poll();
    expect(left.controls.cameraSwing).toBeCloseTo((0.8 - 0.15) / 0.85, 6);
  });

  // The owner, 2026-12-14 ("make it work"): with trim on the left stick, the right stick's up and down lift the camera,
  // up positive, and trim nothing; with trim on the right stick, the default, they trim as before and lift nothing.
  it('lifts the camera from the pad\'s right stick up and down when trim is on the left stick, and only then', () => {
    const left = setup({ trimStick: 'left', stickResponse: 'linear', deadzoneSteam: 0.05, deadzoneGamepad: 0.15 });
    left.setPads([{ buttons: Array.from({ length: 17 }, () => false), axes: [0, 0, 0, -0.8] }]);
    left.controls.poll();
    expect(left.controls.cameraLift).toBeCloseTo((0.8 - 0.15) / 0.85, 6);
    expect(left.controls.rideRequest(1 / 60, true).trim).toBe(0);
    left.controls.enabled = false;
    expect(left.controls.cameraLift).toBe(0);
    left.controls.enabled = true;
    left.setPads([{ buttons: Array.from({ length: 17 }, () => false), axes: [0, 0, 0, 1] }]);
    left.controls.poll();
    expect(left.controls.cameraLift).toBe(-1);
    const right = setup();
    right.setPads([{ buttons: Array.from({ length: 17 }, () => false), axes: [0, 0, 0, -0.8] }]);
    right.controls.poll();
    expect(right.controls.cameraLift).toBe(0);
    expect(right.controls.rideRequest(1 / 60, true).trim).toBeCloseTo((0.8 - 0.15) / 0.85, 6);
  });

  it('ramps keys in over 0.2 s; opposite keys cancel, and unbound keys do nothing', () => {
    const { controls, key } = setup();
    key('keydown', 'KeyW');
    expect(controls.rideRequest(0.1, true).trim).toBeCloseTo(0.5, 9);
    key('keydown', 'KeyS');
    expect(controls.rideRequest(0.1, true).trim).toBeCloseTo(0, 9);
    const other = setup();
    other.key('keydown', 'ControlLeft');
    expect(other.controls.rideRequest(0.2, true)).toMatchObject({ paddle: false, steer: 0, trim: 0, crouch: 0, hand: false });
  });

  it('passes the pad’s trigger and stick straight through', () => {
    const { controls, setPads } = setup();
    setPads([analog({ 6: 0.5 }, [0, 0, 0, -0.8])]);
    controls.poll();
    const request = controls.rideRequest(1 / 60, true);
    expect(request.crouch).toBeCloseTo(0.5, 9);
    expect(request.trim).toBeGreaterThan(0.7);
    setPads([analog({ 7: 0.5 })]);
    controls.poll();
    expect(controls.rideRequest(1 / 60, true).compress).toBeCloseTo(0.5, 9);
    expect(controls.rideRequest(1 / 60, false)).toMatchObject({ compress: 0, paddle: false });
  });

  // The final review: a trigger resting a few hundredths in (the Steam Controller's reports raw travel) compressed a
  // little, which also set the pocket reflex aside.
  it('ignores a trigger resting just off its stop', () => {
    const { controls, setPads } = setup();
    setPads([analog({ 7: 0.04 })]);
    controls.poll();
    expect(controls.rideRequest(1 / 60, true).compress).toBe(0);
  });

  /**
   * analog-stance (2026-11-19): on the owner's Steam Controller a trigger past TRIGGER_PRESS also reads as a plain
   * button press (`tritonProtocol`), that press was folded in with the keyboard, and the key's RAMP_TIME ramp then ran
   * up behind the trigger and won over its travel: a steady quarter-pull asked 0.25 on the first frame, 0.5 by the
   * sixth and a full stance by the twelfth, then held on for 0.2 s after the trigger was let go. Every stance on the
   * pad now asks by its travel, as the sticks already did. Synthesised state reports, not a pad: no controller is
   * attached here, so the reports are built and decoded, which is where the digital press is made.
   */
  describe('the pad asks for a stance by its travel (analog-stance)', () => {
    const steamPad = ({ rt = 0, lt = 0, bits = 0 } = {}): PadState => {
      const data = new DataView(new ArrayBuffer(20));
      data.setUint32(1, bits, true);
      data.setInt16(5, Math.round(lt * 32767), true);
      data.setInt16(7, Math.round(rt * 32767), true);
      const state = decodeState(0x42, data);
      if (!state) throw new Error('not a state report');
      return tritonPad(state, 'steam:0');
    };
    /** RB's bit, for a plain button rebound to a stance. */
    const RB = 0x200;
    const bound = (bindings: Bindings) => {
      let pads: PadState[] = [];
      const controls = new Controls(() => bindings, { retry: vi.fn(), camera: vi.fn(), pause: vi.fn() }, { target: new EventTarget(), pads: () => pads });
      return { controls, setPads: (next: PadState[]) => { pads = next; } };
    };
    /** `frames` frames of the pad as it stands, returning each frame's request. */
    const ride = (controls: Controls, frames: number, standing = true) => {
      const out: ReturnType<Controls['rideRequest']>[] = [];
      for (let i = 0; i < frames; i += 1) {
        controls.poll();
        out.push(controls.rideRequest(1 / 60, standing));
      }
      return out;
    };

    it('holds a quarter-pulled trigger at a quarter of Compress, for as long as it is held', () => {
      const { controls, setPads } = bound(DEFAULT_BINDINGS);
      setPads([steamPad({ rt: 0.25 })]);
      const asked = ride(controls, 30).map((request) => request.compress ?? 0);
      for (const [frame, value] of asked.entries()) expect(value, `frame ${frame}`).toBeCloseTo(0.25, 3);
    });

    it('tracks the trigger up and down the ladder', () => {
      const { controls, setPads } = bound(DEFAULT_BINDINGS);
      for (const travel of [0.2, 0.5, 0.9, 0.35]) {
        setPads([steamPad({ rt: travel })]);
        expect(ride(controls, 15).at(-1)!.compress, `${travel}`).toBeCloseTo(travel, 3);
      }
    });

    it('lets Compress go the frame the trigger is released, with no 0.2 s tail', () => {
      const { controls, setPads } = bound(DEFAULT_BINDINGS);
      setPads([steamPad({ rt: 0.9 })]);
      ride(controls, 30);
      setPads([steamPad({ rt: 0 })]);
      expect(ride(controls, 1)[0].compress).toBe(0);
    });

    it('crouches by LT’s travel, and lets the crouch go at once', () => {
      const { controls, setPads } = bound(DEFAULT_BINDINGS);
      setPads([steamPad({ lt: 0.3 })]);
      for (const request of ride(controls, 30)) expect(request.crouch).toBeCloseTo(0.3, 3);
      setPads([steamPad({ lt: 0 })]);
      expect(ride(controls, 1)[0].crouch).toBe(0);
    });

    // The paddle is RT too (it compresses standing), and the owner is still holding it as the rider lands.
    it('does not compress from the trigger held through the pop-up, however far it is pulled', () => {
      const { controls, setPads } = bound(DEFAULT_BINDINGS);
      setPads([steamPad({ rt: 0.6 })]);
      expect(ride(controls, 1, false)[0]).toMatchObject({ paddle: true, compress: 0 });
      for (const request of ride(controls, 30)) expect(request.compress).toBe(0);
      // Let it go standing and pull it again: a press made standing compresses, by its travel.
      setPads([steamPad({ rt: 0 })]);
      ride(controls, 1);
      setPads([steamPad({ rt: 0.3 })]);
      expect(ride(controls, 1)[0].compress).toBeCloseTo(0.3, 3);
    });

    // Rebinding, both ways: Snap onto RT swaps Compress onto RB (`rebind`, the two being live in the same context).
    it('keeps a trigger rebound to a plain action analog, and a button rebound to Compress at full', () => {
      const bindings = rebind(DEFAULT_BINDINGS, 'gamepad', 'snap', 0, 7);
      expect(bindings.gamepad).toMatchObject({ snap: [7], compress: [5] });
      const { controls, setPads } = bound(bindings);
      setPads([steamPad({ rt: 0.3 })]);
      for (const request of ride(controls, 30)) expect(request.snap).toBeCloseTo(0.3, 3);
      setPads([steamPad({ bits: RB })]);
      // A plain button asks for the whole stance on its first frame, and for none on the frame it is let go.
      expect(ride(controls, 1)[0].compress).toBe(1);
      setPads([steamPad({})]);
      expect(ride(controls, 1)[0].compress).toBe(0);
    });

    // A second slot: Compress on RT and on A (`rebind` moves the pop-up off A). Only the first was read before.
    it('reads every button bound to a stance, not only the first slot', () => {
      const bindings = rebind(DEFAULT_BINDINGS, 'gamepad', 'compress', 1, 0, false, 'steam');
      expect(bindings.gamepad.compress).toEqual([7, 0]);
      const { controls, setPads } = bound(bindings);
      setPads([steamPad({ bits: 0x1 })]);
      expect(ride(controls, 1)[0].compress).toBe(1);
      setPads([steamPad({})]);
      expect(ride(controls, 1)[0].compress).toBe(0);
    });

    // Requirement: the keyboard and touch ramps are deliberate (spec P9) and must not be flattened with the pad's.
    it('still ramps Compress in and out on the keyboard, over RAMP_TIME', () => {
      const { controls, key } = setup();
      key('keydown', 'Space');
      expect(controls.rideRequest(0.1, true).compress).toBeCloseTo(0.5, 9);
      expect(controls.rideRequest(0.1, true).compress).toBeCloseTo(1, 9);
      key('keyup', 'Space');
      expect(controls.rideRequest(0.1, true).compress).toBeCloseTo(0.5, 9);
      expect(controls.rideRequest(0.1, true).compress).toBeCloseTo(0, 9);
    });

    // A trigger resting a few hundredths in is at rest on every stance, not only Compress and Snap.
    it('ignores a trigger resting just off its stop, and lets the key’s ramp through underneath it', () => {
      const { controls, setPads, key } = setup();
      setPads([steamPad({ rt: 0.04, lt: 0.04 })]);
      controls.poll();
      expect(controls.rideRequest(1 / 60, true)).toMatchObject({ compress: 0, crouch: 0 });
      key('keydown', 'ShiftLeft');
      expect(controls.rideRequest(0.1, true).crouch).toBeCloseTo(0.5, 9);
    });
  });

  it('trims with the left stick when the player chooses it (C1)', () => {
    const { controls, setPads } = setup({ trimStick: 'left', stickResponse: 'linear', deadzoneSteam: 0.05, deadzoneGamepad: 0.15 });
    setPads([analog({}, [0, -0.8, 0, -0.8])]);
    controls.poll();
    expect(controls.rideRequest(1 / 60, true).trim).toBeCloseTo((0.8 - 0.15) / 0.85, 6);
  });

  it('steers with the pad touched last, and names the buttons for it (C1)', () => {
    const { controls, setPads } = setup();
    const xbox: PadState = { id: 'gamepad:0', kind: 'standard', buttons: [], axes: [0, 0, 0, 0] };
    const steam: PadState = { id: 'steam:0', kind: 'steam', buttons: [], axes: [-0.9, 0, 0, 0] };
    setPads([xbox, steam]);
    controls.poll();
    expect(controls.rideRequest(1 / 60, true).steer).toBeCloseTo(-(0.9 - 0.05) / 0.95, 6);
    expect(controls.lastPadKind).toBe('steam');
  });

  // Review Focus 5: nothing stays held through a pause or a lost focus.
  it('lets every axis go within 0.2 s of a pause or a blur', () => {
    for (const leave of ['pause', 'blur'] as const) {
      const { controls, key, target } = setup();
      for (const code of ['KeyW', 'ShiftLeft', 'ArrowLeft', 'KeyE', 'Space']) key('keydown', code);
      controls.rideRequest(0.3, true);
      if (leave === 'pause') controls.enabled = false;
      else target.dispatchEvent(new Event('blur'));
      expect(controls.rideRequest(0.2, true)).toMatchObject({ trim: 0, crouch: 0, compress: 0, steer: 0, hand: false, paddle: false });
    }
  });

  it('mutes on M and records on V, once per press (S1)', () => {
    const target = new EventTarget();
    const mute = vi.fn(), record = vi.fn();
    new Controls(() => DEFAULT_BINDINGS, { retry: vi.fn(), camera: vi.fn(), pause: vi.fn(), mute, record }, { target, pads: () => [], records: () => true });
    target.dispatchEvent(Object.assign(new Event('keydown'), { code: 'KeyM', repeat: false }));
    target.dispatchEvent(Object.assign(new Event('keydown'), { code: 'KeyM', repeat: true }));
    expect([mute.mock.calls.length, record.mock.calls.length]).toEqual([1, 0]);
    for (const repeat of [false, true]) target.dispatchEvent(Object.assign(new Event('keydown'), { code: 'KeyV', repeat }));
    expect(record).toHaveBeenCalledTimes(1);
  });

  it('leaves V to the browser while no ride is recorded, and a pad’s button too', () => {
    for (const on of [false, true]) {
      const target = new EventTarget(), record = vi.fn(), pads = [{ buttons: Array.from({ length: 17 }, (_, button) => button === 16), axes: [] }], event = Object.assign(new Event('keydown', { cancelable: true }), { code: 'KeyV' });
      const bindings = { ...DEFAULT_BINDINGS, gamepad: { ...DEFAULT_BINDINGS.gamepad, record: [16] } }, controls = new Controls(() => bindings, { retry: vi.fn(), camera: vi.fn(), pause: vi.fn(), record }, { target, pads: () => pads, records: () => on });
      target.dispatchEvent(event);
      controls.poll();
      expect([event.defaultPrevented, record.mock.calls.length]).toEqual([on, on ? 2 : 0]);
    }
  });

  // The sprint paddle (the owner's choices of 2026-10-22): the paddle double-pressed and held, on any device.
  it('sprints on a double press of the paddle held, from the keyboard or a pad, and not standing', () => {
    const STEP = 1 / 60;
    const { controls, key, setPads } = setup();
    key('keydown', 'Space');
    expect(controls.rideRequest(STEP, false)).toMatchObject({ paddle: true, sprint: false });
    key('keyup', 'Space');
    for (let i = 0; i < 6; i += 1) controls.rideRequest(STEP, false);
    key('keydown', 'Space');
    expect(controls.rideRequest(STEP, false)).toMatchObject({ paddle: true, sprint: true });
    key('keyup', 'Space');
    expect(controls.rideRequest(STEP, false)).toMatchObject({ paddle: false, sprint: false });
    // ArrowUp, the other paddle key, the same.
    key('keydown', 'ArrowUp');
    controls.rideRequest(STEP, false);
    key('keyup', 'ArrowUp');
    controls.rideRequest(STEP, false);
    key('keydown', 'ArrowUp');
    expect(controls.rideRequest(STEP, false).sprint).toBe(true);
    key('keyup', 'ArrowUp');
    // RT on a pad: pressed, let go, pressed again within 0.3 s.
    for (let i = 0; i < 30; i += 1) controls.rideRequest(STEP, false);
    for (const held of [true, false, true]) {
      setPads([pad(held ? [7] : [])]);
      controls.poll();
      controls.rideRequest(0.1, false);
    }
    expect(controls.lastRequest).toMatchObject({ paddle: true, sprint: true });
    // Standing, the paddle's keys do not paddle, and nothing sprints.
    expect(controls.rideRequest(STEP, true)).toMatchObject({ paddle: false, sprint: false });
  });
});

describe('A steering key with `turnForce`', () => {
  const dt = 1 / 60;
  /** Lying down for half a second, then standing: the key goes down, up and down the other way. */
  const steered = (...turnForce: [] | [boolean]): number[] => {
    const { controls, key } = setup(), out: number[] = [];
    const go = (seconds: number, standing: boolean): void => { for (let k = 0; k < Math.round(seconds / dt); k += 1) out.push(controls.rideRequest(dt, standing, ...turnForce).steer); };
    key('keydown', 'KeyD'); go(0.5, false); key('keyup', 'KeyD'); go(0.4, true);
    key('keydown', 'KeyD'); go(1.6, true); key('keyup', 'KeyD'); key('keydown', 'KeyA'); go(0.1, true); key('keyup', 'KeyA'); go(0.4, true);
    return out;
  };

  it('is the plain ramp without the switch, value for value', () => {
    const ramp = new AxisRamp(), want: number[] = [];
    const go = (seconds: number, target: number): void => { for (let k = 0; k < Math.round(seconds / dt); k += 1) want.push(ramp.update(target, dt)); };
    go(0.5, 1); go(0.4, 0); go(1.6, 1); go(0.1, -1); go(0.4, 0);
    expect(steered()).toEqual(want);
    expect(steered(false)).toEqual(want);
  });

  it('asks for all of it from the moment the stick has gone over until the surfer rides straight again', () => {
    const { controls, key } = setup(), turn = new TurnForce();
    // As the game does it: the keys ask, the surfer turns, and the next frame reads whether the stick has been over (`status.ride.turnBack`).
    const held = (seconds: number): number => { let steer = 0; for (let k = 0; k < Math.round(seconds / dt); k += 1) { steer = controls.rideRequest(dt, true, !turn.back).steer; turn.lean(steer, 7, 0.6, 0.5 * steer, 0.5 * steer); turn.feel(0, 0.5 * steer, 0, 7, dt); } return steer; };
    key('keydown', 'KeyD'); expect(held(0.6)).toBeCloseTo(0.75, 6);
    key('keyup', 'KeyD'); held(0.3);
    key('keydown', 'KeyA'); expect(held(0.3)).toBe(-1);
    key('keyup', 'KeyA'); held(0.3);
    key('keydown', 'KeyD'); expect(held(0.3)).toBe(1);
    // Straight for longer than the surfer takes to come up, and a low turn again.
    key('keyup', 'KeyD'); held(2.2);
    key('keydown', 'KeyD'); expect(held(0.6)).toBeCloseTo(0.75, 6);
  });

  it('asks for three quarters, and for the full turn only when held on', () => {
    const { controls, key } = setup();
    const held = (seconds: number): number => { let steer = 0; for (let k = 0; k < Math.round(seconds / dt); k += 1) steer = controls.rideRequest(dt, true, true).steer; return steer; };
    key('keydown', 'KeyD');
    expect(held(0.1)).toBeCloseTo(0.5, 6);
    expect(held(0.1)).toBeCloseTo(0.75, 6);
    expect(held(0.45)).toBeCloseTo(0.75, 6);
    expect(held(0.35)).toBeGreaterThan(0.8);
    expect(held(0.4)).toBeCloseTo(1, 6);
    // Let go and pressed again, it begins anew: a key tapped twice is no full turn.
    key('keyup', 'KeyD'); held(0.05); key('keydown', 'KeyD');
    expect(held(0.3)).toBeCloseTo(0.75, 6);
  });

  it('leaves the lying surfer, the pad and the touch buttons as they are', () => {
    const { controls, key, setPads } = setup();
    key('keydown', 'KeyD');
    expect(controls.rideRequest(1, false, true).steer).toBe(1);
    // Held through the getting up, the time counts from the stand.
    expect(controls.rideRequest(0.3, true, true).steer).toBeCloseTo(0.75, 6);
    key('keyup', 'KeyD');
    setPads([pad([], 1)]);
    controls.poll();
    expect(controls.rideRequest(dt, true, true).steer).toBe(1);
  });
});
