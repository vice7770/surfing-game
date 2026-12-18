import { describe, expect, it } from 'vitest';
import { MAX_BUTTON, rebind } from '../game/Bindings';
import { defaultSettings } from '../game/Settings';
import { settingsModel } from './settingsModel';
import { steamActions } from './SteamLayout';
import { STEAM_FRONT, STEAM_REAR } from './steamDiagram';

const context = { devTools: false, detecting: false };
const settings = defaultSettings();
const rows = settingsModel('controls', settings, context);

describe('Steam Controller layout', () => {
  it('draws each Triton button once, with the shoulders and grips on the rear', () => {
    const indices = (svg: string) => [...svg.matchAll(/data-button="(\d+)"/g)].map(match => Number(match[1]));
    expect(indices(STEAM_REAR).sort((a, b) => a - b)).toEqual([4, 5, 6, 7, 17, 18, 19, 20]);
    expect(indices(STEAM_FRONT + STEAM_REAR).sort((a, b) => a - b)).toEqual(Array.from({ length: MAX_BUTTON + 1 }, (_, i) => i));
  });

  it('shows both uses of RT, fixed pause and the current rear bindings before connection', () => {
    const { controls } = settings;
    expect(steamActions(7, rows, controls)).toEqual(['Paddle', 'Compress']);
    expect(steamActions(9, rows, controls)).toEqual(['Pause']);
    expect(steamActions(17, rows, controls)).toEqual(['Hand in the face']);
    expect(steamActions(18, rows, controls)).toEqual(['Pop up / lie down']);
    const bindings = rebind(controls.bindings, 'gamepad', 'snap', 0, 19);
    const changed = { ...controls, bindings };
    const updated = settingsModel('controls', { ...settings, controls: changed }, context);
    expect(steamActions(19, updated, changed)).toEqual(['Snap']);
    expect(steamActions(5, updated, changed)).toEqual(['Unassigned']);
  });

  it('describes the selected trim axis, stick clicks and only enabled moves', () => {
    const { controls } = settings;
    expect(steamActions(11, rows, controls)).toEqual(['↔ Swing camera', '↕ Trim', 'Press for Camera']);
    expect(steamActions(10, rows, controls)).toEqual(['↔ Steer', 'Press for Duck-dive']);
    expect(steamActions(20, rows, controls)).toEqual(['Unassigned']);
    const left = { ...controls, trimStick: 'left' as const };
    const enabled = settingsModel('controls', settings, { ...context, frontPump: true, backFoot: true });
    expect(steamActions(11, enabled, left)).toContain('↕ Lift camera');
    expect(steamActions(10, enabled, left)).toEqual(['↔ Steer', '↕ Trim', 'Press for Duck-dive / Front pump']);
    expect(steamActions(20, enabled, left)).toEqual(['Back foot']);
  });
});
