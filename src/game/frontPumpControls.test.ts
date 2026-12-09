import { describe, expect, it, vi } from 'vitest';
import { settingsModel } from '../ui/settingsModel';
import { ACTIONS, ACTION_CONTEXT, DEFAULT_BINDINGS, buttonLabel, keyLabel, overlap, type PadState } from './Bindings';
import { Controls } from './Controls';
import { defaultSettings, sanitizeSettings } from './Settings';

/** Step 3.9o: the front pump's binding and press (`?frontPump=on`; his "Yes, L3", 2026-12-09). */
const pad = (buttons: number[] = []): PadState => ({ buttons: Array.from({ length: 22 }, (_, i) => buttons.includes(i)), axes: [0, 0, 0, 0] });

function setup() {
  const target = new EventTarget();
  let pads: PadState[] = [];
  const handlers = { retry: vi.fn(), camera: vi.fn(), pause: vi.fn() };
  const controls = new Controls(() => DEFAULT_BINDINGS, handlers, { target, pads: () => pads });
  const key = (type: 'keydown' | 'keyup', code: string, repeat = false) => target.dispatchEvent(Object.assign(new Event(type), { code, repeat }));
  return { controls, key, setPads: (next: PadState[]) => { pads = next; } };
}

describe('step 3.9o: the front pump\'s binding', () => {
  it('is a standing action on F and L3, named as printed on both layouts', () => {
    expect(ACTIONS).toContain('frontPump');
    expect(ACTION_CONTEXT.frontPump).toBe('standing');
    expect(DEFAULT_BINDINGS.keyboard.frontPump).toEqual(['KeyF']);
    expect(DEFAULT_BINDINGS.gamepad.frontPump).toEqual([10]);
    expect(keyLabel('KeyF')).toBe('F');
    expect(buttonLabel(10, 'standard')).toBe('L3');
    expect(buttonLabel(10, 'steam')).toBe('L3');
    // L3 stays the duck-dive's lying down: the two never live at once.
    expect(DEFAULT_BINDINGS.gamepad.duckDive).toContain(10);
    expect(overlap('frontPump', 'duckDive')).toBe(false);
  });

  it('clashes with no other default binding, on the keyboard and the pad (one table serves both pad layouts)', () => {
    for (const device of ['keyboard', 'gamepad'] as const) {
      const table = DEFAULT_BINDINGS[device] as Record<string, (string | number)[]>;
      for (const a of ACTIONS) for (const b of ACTIONS) {
        if (a >= b || !overlap(a, b)) continue;
        const shared = table[a].filter((input) => table[b].includes(input));
        expect(shared, `${device} ${a} ${b}`).toEqual([]);
      }
    }
  });

  it('takes F and L3 into an older save without the action, where they are free', () => {
    const saved = JSON.parse(JSON.stringify(defaultSettings().controls.bindings)) as { keyboard: Record<string, unknown>; gamepad: Record<string, unknown> };
    delete saved.keyboard.frontPump;
    delete saved.gamepad.frontPump;
    const loaded = sanitizeSettings({ controls: { bindings: saved, padLayout: 4 } }, defaultSettings());
    expect(loaded.controls.bindings.keyboard.frontPump).toEqual(['KeyF']);
    expect(loaded.controls.bindings.gamepad.frontPump).toEqual([10]);
  });

  it('lists its rows on the Controls screen only with the switch', () => {
    const context = { devTools: true, detecting: false };
    const rows = (frontPump?: boolean) => settingsModel('controls', defaultSettings(), { ...context, ...(frontPump ? { frontPump } : {}) })
      .filter((row) => row.kind === 'binding' && row.action === 'frontPump');
    expect(rows()).toEqual([]);
    expect(rows(true)).toHaveLength(4);
    expect(rows(true).find((row) => row.id === 'bind:gamepad:frontPump:0')).toMatchObject({ value: 'L3' });
    expect(rows(true).find((row) => row.id === 'bind:keyboard:frontPump:0')).toMatchObject({ value: 'F' });
  });
});

describe('step 3.9o: the front pump\'s press', () => {
  it('asks once per press of F, standing only', () => {
    const { controls, key } = setup();
    key('keydown', 'KeyF');
    key('keydown', 'KeyF', true);
    expect(controls.rideRequest(1 / 60, true).frontPump).toBe(true);
    expect(controls.rideRequest(1 / 60, true).frontPump).toBeUndefined();
    key('keyup', 'KeyF');
    key('keydown', 'KeyF');
    expect(controls.rideRequest(1 / 60, false).frontPump).toBeUndefined();
    expect(controls.rideRequest(1 / 60, true).frontPump).toBeUndefined();
  });

  it('asks once per press of L3 standing; lying down L3 duck-dives and asks no pump', () => {
    const { controls, setPads } = setup();
    setPads([pad([10])]);
    controls.poll();
    const standing = controls.rideRequest(1 / 60, true);
    expect(standing.frontPump).toBe(true);
    expect(standing.duckDive).toBe(0);
    controls.poll();
    expect(controls.rideRequest(1 / 60, true).frontPump).toBeUndefined();
    setPads([pad()]);
    controls.poll();
    setPads([pad([10])]);
    controls.poll();
    const prone = controls.rideRequest(1 / 60, false);
    expect(prone.frontPump).toBeUndefined();
    expect(prone.duckDive).toBe(1);
  });

  it('leaves X (the pop-up, Enter and A) as it is: it pops up and lies down', () => {
    const { controls, key, setPads } = setup();
    key('keydown', 'Enter');
    expect(controls.rideRequest(1 / 60, true)).toMatchObject({ popUp: true });
    controls.consumeGetUp();
    setPads([pad([0])]);
    controls.poll();
    expect(controls.rideRequest(1 / 60, false)).toMatchObject({ popUp: true });
    expect(controls.lastRequest.frontPump).toBeUndefined();
  });
});
