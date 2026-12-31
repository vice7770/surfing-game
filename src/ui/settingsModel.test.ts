import { describe, expect, it } from 'vitest';
import { PRESETS } from '../game/Graphics';
import type { PadKind } from '../game/Bindings';
import { defaultSettings } from '../game/Settings';
import type { SteamStatus } from '../game/steam/SteamControllerDriver';
import { applyRow, settingsModel } from './settingsModel';

const context = { devTools: false, detecting: false };

describe('settingsModel', () => {
  it('offers the surf height as faces or the Hawaiian scale, after the units (wave sizes)', () => {
    const rows = settingsModel('gameplay', defaultSettings(), context);
    const index = rows.findIndex((row) => row.id === 'surfScale');
    expect(rows[index - 1].id).toBe('units');
    expect(rows[index]).toMatchObject({ kind: 'choice', value: 'face' });
    expect(applyRow(defaultSettings(), 'surfScale', 'hawaiian')).toEqual({ tab: 'gameplay', patch: { surfScale: 'hawaiian' } });
  });

  it('offers telemetry to every player, off by default', () => {
    const ids = (devTools: boolean) => settingsModel('gameplay', defaultSettings(), { ...context, devTools }).map((row) => row.id);
    expect(ids(false)).toEqual(['units', 'surfScale', 'defaultCamera', 'touchControls', 'balanceMeter', 'breathMeter', 'pocketReflex', 'stance', 'scoreRides', 'nameTags', 'stanceReadout', 'showTelemetry']);
    expect(ids(true)).toEqual(ids(false));
    expect(settingsModel('gameplay', defaultSettings(), context).at(-1)).toMatchObject({ kind: 'toggle', value: false });
    expect(applyRow(defaultSettings(), 'showTelemetry', true)).toEqual({ tab: 'gameplay', patch: { showTelemetry: true } });
  });

  // P9: the balance meter, in Practice by default; and a line on what each new action does.
  it('offers the balance meter in Practice by default, and explains the standing actions', () => {
    expect(settingsModel('gameplay', defaultSettings(), context).find((r) => r.id === 'balanceMeter')).toMatchObject({ kind: 'choice', value: 'practice' });
    expect(applyRow(defaultSettings(), 'balanceMeter', 'never')).toEqual({ tab: 'gameplay', patch: { balanceMeter: 'never' } });
    // The riding-the-wave spec: the pocket reflex, a choice like the balance meter's.
    expect(settingsModel('gameplay', defaultSettings(), context).find((r) => r.id === 'pocketReflex')).toMatchObject({ kind: 'choice', value: 'practice' });
    expect(applyRow(defaultSettings(), 'pocketReflex', 'always')).toEqual({ tab: 'gameplay', patch: { pocketReflex: 'always' } });
    const rows = settingsModel('controls', defaultSettings(), context);
    const help = (action: string) => rows.find((r) => r.kind === 'binding' && r.action === action && 'help' in r)?.['help' as never];
    for (const action of ['trimForward', 'trimBack', 'crouch', 'compress', 'hand']) expect(help(action)).toBeTruthy();
    // The sprint paddle (the owner's choices of 2026-10-22): the paddle's double press is told where it is bound.
    expect(help('paddle')).toContain('press twice and hold to sprint');
    expect(help('popUp')).toBeUndefined();
  });

  // `?beachSit=on`: the press that stands the surfer up on the board sits them down on the beach.
  it('says at the pop-up what it does on the beach, only where the surfer can sit down there', () => {
    const said = (beachSit?: boolean) => settingsModel('controls', defaultSettings(), { ...context, beachSit })
      .flatMap((row) => (row.kind === 'binding' && 'help' in row && row.help?.startsWith('On the beach') ? [`${row.device} ${row.action}: ${row.help}`] : []));
    const line = 'popUp: On the beach: lay your board down and sit beside it; press again, or walk, to get up';
    expect(said(true)).toEqual([`keyboard ${line}`, `keyboard ${line}`, `gamepad ${line}`, `gamepad ${line}`]);
    expect([said(false), said()]).toEqual([[], []]);
  });

  // The stances spec: Regular or Goofy, a Gameplay choice.
  it('offers Regular or Goofy, Regular by default', () => {
    const row = settingsModel('gameplay', defaultSettings(), context).find((r) => r.id === 'stance');
    expect(row).toMatchObject({ kind: 'choice', value: 'regular' });
    expect(row && row.kind === 'choice' && row.options.map((option) => option.value)).toEqual(['regular', 'goofy']);
    expect(applyRow(defaultSettings(), 'stance', 'goofy')).toEqual({ tab: 'gameplay', patch: { stance: 'goofy' } });
  });

  // `?slowBoard=square`: the slow-board cure on or off between two rides, for whoever has the switch in the address.
  it('offers the slow-board cure under the stance only with its switch, on by default', () => {
    expect(settingsModel('gameplay', defaultSettings(), context).some((r) => r.id === 'slowBoard')).toBe(false);
    const rows = settingsModel('gameplay', defaultSettings(), { ...context, slowBoard: true });
    const index = rows.findIndex((r) => r.id === 'slowBoard');
    expect(rows[index - 1].id).toBe('stance');
    expect(rows[index]).toMatchObject({ kind: 'toggle', label: 'Stand square on a slow board', value: true });
    expect(applyRow(defaultSettings(), 'slowBoard', false)).toEqual({ tab: 'gameplay', patch: { slowBoard: false } });
  });

  // `?quickHands=off|on|late`: the quick moves between two rides, for whoever has the switch in the address; the row stands on what the address says until the player chooses.
  it('shows the row for the quick moves only with `?quickHands`, and what it says', () => {
    expect(settingsModel('gameplay', defaultSettings(), context).some((r) => r.id === 'quickHands')).toBe(false);
    for (const value of ['off', 'on', 'late'] as const) {
      const rows = settingsModel('gameplay', defaultSettings(), { ...context, slowBoard: true, quickHands: value }), row = rows.find((r) => r.id === 'quickHands')!;
      expect(rows[rows.indexOf(row) - 1].id).toBe('slowBoard');
      expect(row).toMatchObject({ kind: 'choice', label: 'Quick moves', value });
      expect((row as { options: { label: string }[] }).options.map((o) => o.label)).toEqual(['Off', 'On', 'On, later fall']);
    }
    const settings = defaultSettings();
    settings.gameplay.quickHands = 'off';
    expect(settingsModel('gameplay', settings, { ...context, quickHands: 'late' }).find((r) => r.id === 'quickHands')).toMatchObject({ value: 'off' });
    settings.gameplay.quickHands = 'on';
    expect(settingsModel('gameplay', settings, { ...context, quickHands: 'off' }).find((r) => r.id === 'quickHands')).toMatchObject({ value: 'on' });
    expect(applyRow(defaultSettings(), 'quickHands', 'late')).toEqual({ tab: 'gameplay', patch: { quickHands: 'late' } });
  });

  // `?bodyMoves=clips`: the surfer's new movements on or off, for whoever has the switch in the address.
  it("offers the surfer's new movements under the slow board only with their switch, on by default", () => {
    expect(settingsModel('gameplay', defaultSettings(), { ...context, slowBoard: true }).some((r) => r.id === 'bodyMoves')).toBe(false);
    const rows = settingsModel('gameplay', defaultSettings(), { ...context, slowBoard: true, bodyMoves: true });
    const index = rows.findIndex((r) => r.id === 'bodyMoves');
    expect(rows[index - 1].id).toBe('slowBoard');
    expect(rows[index]).toMatchObject({ kind: 'toggle', label: 'Move like a real surfer', value: true });
    expect(applyRow(defaultSettings(), 'bodyMoves', false)).toEqual({ tab: 'gameplay', patch: { bodyMoves: false } });
  });

  // `?waterMood=bold`: the Canyon's big-wave light on or off, for whoever has the switch in the address, on graphics that can draw it.
  it("offers the Canyon's big-wave light under the water look only with its switch, on by default, and keeps the preset", () => {
    const at = (preset: 'low' | 'medium' | 'high', extra: object) => {
      const settings = defaultSettings();
      Object.assign(settings.graphics, { preset }, PRESETS[preset]);
      return settingsModel('graphics', settings, { ...context, ...extra });
    };
    expect(at('high', {}).some((r) => r.id === 'bigWaveLight')).toBe(false);
    expect(at('medium', { bigWaveLight: true }).some((r) => r.id === 'bigWaveLight')).toBe(false);
    const rows = at('high', { bigWaveLight: true });
    const index = rows.findIndex((r) => r.id === 'bigWaveLight');
    expect(rows[index - 1].id).toBe('waterLook');
    expect(rows[index]).toMatchObject({ kind: 'toggle', label: 'Big-wave light', value: true });
    expect(applyRow(defaultSettings(), 'bigWaveLight', false)).toEqual({ tab: 'graphics', patch: { bigWaveLight: false } });
    // `?mediumLight=on`: wherever the water is Rich, whatever the sea's detail; never over Classic water, and nothing without the light's own switch.
    const both = { bigWaveLight: true, mediumLight: true };
    expect(at('medium', both).find((r) => r.id === 'bigWaveLight')).toEqual({ kind: 'toggle', id: 'bigWaveLight', label: 'Big-wave light', value: true });
    expect(at('low', both).some((r) => r.id === 'bigWaveLight')).toBe(false);
    expect(at('medium', { mediumLight: true }).some((r) => r.id === 'bigWaveLight')).toBe(false);
  });

  // `?boardGroove=on&boardDrops=on`: one row for the groove, the drops and the white line, for whoever has them in the address.
  it('offers the water round the board only with its switches, on by default, says where it works, and keeps the preset', () => {
    const settings = defaultSettings();
    expect(settingsModel('graphics', settings, context).some((r) => r.id === 'boardWater')).toBe(false);
    for (const preset of ['low', 'medium', 'high', 'ultra'] as const) {
      Object.assign(settings.graphics, { preset }, PRESETS[preset]);
      const row = settingsModel('graphics', settings, { ...context, boardWater: true }).find((r) => r.id === 'boardWater');
      expect(row).toMatchObject({ kind: 'toggle', label: 'Water round the board', value: true, help: expect.stringContaining('Medium graphics and up') });
    }
    expect(applyRow(defaultSettings(), 'boardWater', false)).toEqual({ tab: 'graphics', patch: { boardWater: false } });
  });

  // `?foamEngine=on`: the Canyon's new foam, for whoever has it in the address.
  it('offers the new foam beside it only with its switch, on by default, says when a change shows, and keeps the preset', () => {
    const settings = defaultSettings();
    expect(settingsModel('graphics', settings, { ...context, boardWater: true }).some((r) => r.id === 'newFoam')).toBe(false);
    for (const preset of ['low', 'medium', 'high', 'ultra'] as const) {
      Object.assign(settings.graphics, { preset }, PRESETS[preset]);
      const rows = settingsModel('graphics', settings, { ...context, boardWater: true, newFoam: true });
      const index = rows.findIndex((r) => r.id === 'newFoam');
      expect(rows[index - 1].id).toBe('boardWater');
      expect(rows[index]).toMatchObject({ kind: 'toggle', label: 'New foam', value: true, nextWave: true, help: expect.stringContaining('A change shows after Replay wave') });
    }
    expect(applyRow(defaultSettings(), 'newFoam', false)).toEqual({ tab: 'graphics', patch: { newFoam: false } });
  });

  // `?boardSplash=engine`: how much the board splashes, for whoever has it in the address.
  it('offers the splash beside them only with its switch, shows what the graphics give until the player picks, and keeps the preset', () => {
    const settings = defaultSettings();
    expect(settingsModel('graphics', settings, { ...context, boardWater: true, newFoam: true }).some((r) => r.id === 'splash')).toBe(false);
    const row = () => {
      const rows = settingsModel('graphics', settings, { ...context, boardWater: true, newFoam: true, splash: true }), index = rows.findIndex((r) => r.id === 'splash');
      expect(rows[index - 1].id).toBe('newFoam');
      return rows[index];
    };
    for (const [preset, value] of [['low', 'off'], ['medium', 'less'], ['high', 'full'], ['ultra', 'full']] as const) {
      Object.assign(settings.graphics, { preset }, PRESETS[preset]);
      expect(row()).toMatchObject({ kind: 'choice', label: 'Splash', value, options: [{ value: 'off', label: 'Off' }, { value: 'less', label: 'Less' }, { value: 'full', label: 'Full' }], help: expect.stringContaining('simpler spray') });
    }
    settings.graphics.splash = 'less';
    expect(row()).toMatchObject({ value: 'less' });
    expect(applyRow(settings, 'splash', 'off')).toEqual({ tab: 'graphics', patch: { splash: 'off' } });
  });

  // P9: a WSL-style score, only if the player wants it.
  it('offers scoring rides, off by default', () => {
    const row = settingsModel('gameplay', defaultSettings(), context).find((r) => r.id === 'scoreRides');
    expect(row).toMatchObject({ kind: 'toggle', value: false });
    expect(applyRow(defaultSettings(), 'scoreRides', true)).toEqual({ tab: 'gameplay', patch: { scoreRides: true } });
  });

  it('offers recording rides where the browser can, off by default, and lists its key only while it is on', () => {
    const rows = (tab: 'gameplay' | 'controls', record?: boolean) => settingsModel(tab, defaultSettings(), { ...context, record }), listed = (record?: boolean) => rows('controls', record).some((r) => r.kind === 'binding' && r.action === 'record');
    expect(rows('gameplay').find((r) => r.id === 'recordRides')).toBeUndefined();
    expect(rows('gameplay', false).at(-1)).toMatchObject({ id: 'recordRides', kind: 'toggle', value: false, help: expect.stringContaining('nothing is sent anywhere') });
    expect(applyRow(defaultSettings(), 'recordRides', true)).toEqual({ tab: 'gameplay', patch: { recordRides: true } });
    expect([listed(), listed(false), listed(true)]).toEqual([false, false, true]);
  });

  it('swaps no key with the recording while that isn’t listed: it only gives its own up', () => {
    const snap = (record?: boolean) => (applyRow(defaultSettings(), 'bind:keyboard:snap:0', 'KeyV', { record })?.patch as { bindings: { keyboard: object } }).bindings.keyboard;
    for (const record of [undefined, false]) expect(snap(record)).toMatchObject({ snap: ['KeyV'], record: [] });
    expect(snap(true)).toMatchObject({ snap: ['KeyV'], record: ['KeyQ'] });
    // Another key leaves it its own, and what can't be bound still can't.
    expect(applyRow(defaultSettings(), 'bind:keyboard:snap:0', 'KeyJ', { record: false })?.patch).toMatchObject({ bindings: { keyboard: { snap: ['KeyJ'], record: ['KeyV'] } } });
    expect(applyRow(defaultSettings(), 'bind:keyboard:snap:0', 'Escape', { record: false })).toBeUndefined();
  });

  // N1: names over the other surfers online, on by default.
  it('offers name tags, on by default', () => {
    const row = settingsModel('gameplay', defaultSettings(), context).find((r) => r.id === 'nameTags');
    expect(row).toMatchObject({ kind: 'toggle', value: true });
    expect(applyRow(defaultSettings(), 'nameTags', false)).toEqual({ tab: 'gameplay', patch: { nameTags: false } });
  });

  it('marks the water simulation and sea detail as taking effect on the next wave', () => {
    const rows = settingsModel('graphics', defaultSettings(), context);
    const nextWave = rows.filter((row) => 'nextWave' in row && row.nextWave).map((row) => row.id);
    expect(nextWave).toEqual(['waterSimulation', 'seaDetail']);
  });

  it('offers Re-detect on Auto only, and holds it while detecting', () => {
    const auto = settingsModel('graphics', defaultSettings(), context).find((row) => row.id === 'redetect');
    expect(auto).toMatchObject({ kind: 'button', disabled: false });
    expect(settingsModel('graphics', defaultSettings(), { ...context, detecting: true }).find((row) => row.id === 'redetect')).toMatchObject({ disabled: true });
    const low = { ...defaultSettings(), graphics: { ...defaultSettings().graphics, preset: 'low' as const } };
    expect(settingsModel('graphics', low, context).find((row) => row.id === 'redetect')).toBeUndefined();
  });

  it('lists two keys and two gamepad buttons for each of the eighteen actions (P9 adds trim, crouch and the hand; S1 adds mute; N1 the four calls; C1 a second button; the stances spec Compress; the wipeout spec the duck-dive; the snap stance Snap)', () => {
    const bindings = settingsModel('controls', defaultSettings(), context).filter((row) => row.kind === 'binding');
    expect(bindings).toHaveLength(72);
    expect(new Set(bindings.map((row) => row.kind === 'binding' && row.action)).size).toBe(18);
    const snap = bindings.find((row) => row.kind === 'binding' && row.action === 'snap');
    expect(snap).toMatchObject({ help: expect.stringContaining('the snap off the top') });
    const duck = bindings.find((row) => row.kind === 'binding' && row.action === 'duckDive');
    expect(duck).toMatchObject({ help: expect.stringContaining('push the board under') });
  });

  // Review Focus 2 and 5: the connection row by status, with the Steam advice; Safari says what it needs.
  it('offers the Steam Controller connection by its status (C1)', () => {
    const row = (steam?: SteamStatus) => settingsModel('controls', defaultSettings(), { ...context, ...(steam ? { steam } : {}) }).find((r) => r.id === 'steamConnect');
    expect(row()).toMatchObject({ kind: 'button', action: 'Needs Chrome or Arc', disabled: true });
    expect(row('disconnected')).toMatchObject({ action: 'Connect', disabled: false, help: expect.stringContaining('quit Steam') });
    expect(row('connected')).toMatchObject({ action: 'Connected', disabled: true });
    expect(applyRow(defaultSettings(), 'steamConnect', true)).toBeUndefined();
  });

  it('sets which stick trims, the response and the dead zones (C1)', () => {
    const rows = settingsModel('controls', defaultSettings(), context);
    expect(rows.find((r) => r.id === 'trimStick')).toMatchObject({ kind: 'choice', value: 'right' });
    expect(rows.find((r) => r.id === 'stickResponse')).toMatchObject({ kind: 'choice', value: 'linear' });
    expect(rows.find((r) => r.id === 'deadzoneSteam')).toMatchObject({ kind: 'slider', value: 0.05, min: 0, max: 0.3 });
    expect(rows.find((r) => r.id === 'deadzoneGamepad')).toMatchObject({ kind: 'slider', value: 0.15 });
    expect(applyRow(defaultSettings(), 'trimStick', 'left')).toEqual({ tab: 'controls', patch: { trimStick: 'left' } });
    expect(applyRow(defaultSettings(), 'deadzoneGamepad', 0.1)).toEqual({ tab: 'controls', patch: { deadzoneGamepad: 0.1 } });
  });

  it('names the pad buttons as printed on the pad used last (C1)', () => {
    const value = (id: string, padKind?: PadKind) => settingsModel('controls', defaultSettings(), { ...context, ...(padKind ? { padKind } : {}) }).find((r) => r.id === id);
    expect(value('bind:gamepad:mute:0')).toMatchObject({ value: 'Back' });
    expect(value('bind:gamepad:mute:0', 'steam')).toMatchObject({ value: 'View' });
    expect(value('bind:gamepad:hand:1', 'steam')).toMatchObject({ value: 'L4' });
    expect(value('bind:gamepad:retry:1')).toMatchObject({ value: '—' });
    // duck-dive-l3: the duck-dive on L3, and the left and right calls with no pad button by default.
    expect(value('bind:gamepad:duckDive:0')).toMatchObject({ value: 'L3' });
    expect(value('bind:gamepad:callLeft:0')).toMatchObject({ value: '—' });
    expect(value('bind:gamepad:callRight:1')).toMatchObject({ value: '—' });
  });
});

describe('the Auto row', () => {
  it('says the limit of 30 when the test came to it', () => {
    const settings = defaultSettings();
    const auto = (frameLimit?: 30) => {
      const row = settingsModel('graphics', { ...settings, detected: { preset: 'medium', water: 'accurate', lowPerformance: false, adapter: 'x', ...(frameLimit ? { frameLimit } : {}) } }, context)[0];
      return row.kind === 'choice' && row.options[0].label;
    };
    expect(auto(30)).toBe('Auto (Medium, 30 fps)');
    expect(auto()).toBe('Auto (Medium)');
  });
});

describe('applyRow', () => {
  it('turns the preset to Custom for a hand-set value, and copies a chosen preset', () => {
    expect(applyRow(defaultSettings(), 'caustics', false)).toEqual({ tab: 'graphics', patch: expect.objectContaining({ preset: 'custom', caustics: false }) });
    expect(applyRow(defaultSettings(), 'preset', 'low')).toEqual({ tab: 'graphics', patch: { preset: 'low', ...PRESETS.low, glow: false, glowAntialias: 2, bigWaveLight: true, boardWater: true, newFoam: true, splash: 'auto' } });
    expect(applyRow(defaultSettings(), 'frameLimit', '30')).toEqual({ tab: 'graphics', patch: expect.objectContaining({ frameLimit: 30 }) });
  });

  it('rebinds through the swap rules, and refuses a reserved key', () => {
    expect(applyRow(defaultSettings(), 'bind:keyboard:paddle:0', 'KeyW')).toMatchObject({ tab: 'controls' });
    expect(applyRow(defaultSettings(), 'bind:keyboard:paddle:0', 'Escape')).toBeUndefined();
    // An action with no pad button by default takes one in either slot (duck-dive-l3: the left and right calls; R3 is the
    // camera's since the snap stance, so L5).
    const first = applyRow(defaultSettings(), 'bind:gamepad:callLeft:0', 19, { padKind: 'steam' });
    expect(first?.patch).toMatchObject({ bindings: { gamepad: { callLeft: [19] } } });
    const second = applyRow(defaultSettings(), 'bind:gamepad:callRight:1', 16);
    expect(second?.patch).toMatchObject({ bindings: { gamepad: { callRight: [16] } } });
  });

  it('applies gameplay and accessibility values to their tabs', () => {
    expect(applyRow(defaultSettings(), 'units', 'imperial')).toEqual({ tab: 'gameplay', patch: { units: 'imperial' } });
    expect(applyRow(defaultSettings(), 'uiScale', 1.2)).toEqual({ tab: 'accessibility', patch: { uiScale: 1.2 } });
  });

  // G8: the water look among the advanced graphics.
  it('offers the water look among the advanced graphics and applies it instantly', () => {
    const rows = settingsModel('graphics', defaultSettings(), context);
    const row = rows.find((r) => r.id === 'waterLook');
    expect(row).toMatchObject({ kind: 'choice', value: 'rich' });
    expect(row && 'nextWave' in row && row.nextWave).toBeFalsy();
    const ids = rows.map((r) => r.id);
    expect(ids.indexOf('waterLook')).toBe(ids.indexOf('seaDetail') + 1);
    expect(applyRow(defaultSettings(), 'waterLook', 'classic')).toMatchObject({ tab: 'graphics', patch: { waterLook: 'classic' } });
  });

  // The web-ocean plan, item 6: the glow and colour grade, an A/B switch under the Rich look.
  it('offers the glow and colour grade under the Rich look only, off by default, without making the preset Custom', () => {
    const rows = settingsModel('graphics', defaultSettings(), context);
    const ids = rows.map((r) => r.id);
    expect(rows.find((r) => r.id === 'glow')).toMatchObject({ kind: 'toggle', value: false, label: 'Glow and colour grade' });
    expect(ids.indexOf('glow')).toBe(ids.indexOf('waterLook') + 1);
    const classic = { ...defaultSettings(), graphics: { ...defaultSettings().graphics, preset: 'low' as const, ...PRESETS.low } };
    expect(settingsModel('graphics', classic, context).map((r) => r.id)).not.toContain('glow');
    expect(applyRow(defaultSettings(), 'glow', true)).toEqual({ tab: 'graphics', patch: { glow: true } });
    expect(applyRow(defaultSettings(), 'glow', false)).toEqual({ tab: 'graphics', patch: { glow: false } });
  });

  // The owner's ask (2026-10-22): the glow's anti-aliasing as a setting, 2× or 4×.
  it('offers the glow anti-aliasing, 2× or 4×, under the glow while it is on, without making the preset Custom', () => {
    expect(settingsModel('graphics', defaultSettings(), context).map((r) => r.id)).not.toContain('glowAntialias');
    const glowing = { ...defaultSettings(), graphics: { ...defaultSettings().graphics, glow: true } };
    const rows = settingsModel('graphics', glowing, context);
    const ids = rows.map((r) => r.id);
    expect(ids.indexOf('glowAntialias')).toBe(ids.indexOf('glow') + 1);
    expect(rows.find((r) => r.id === 'glowAntialias')).toMatchObject({
      kind: 'choice', value: '2', label: 'Glow anti-aliasing', options: [{ value: '2', label: '2×' }, { value: '4', label: '4×' }],
    });
    const classic = { ...glowing, graphics: { ...glowing.graphics, preset: 'low' as const, ...PRESETS.low } };
    expect(settingsModel('graphics', classic, context).map((r) => r.id)).not.toContain('glowAntialias');
    expect(applyRow(glowing, 'glowAntialias', '4')).toEqual({ tab: 'graphics', patch: { glowAntialias: 4 } });
    expect(applyRow(glowing, 'glowAntialias', '2')).toEqual({ tab: 'graphics', patch: { glowAntialias: 2 } });
  });

  // The Particles setting, after Spray and mist; it applies at once, the running sea included.
  it('offers Low, Medium and High particles after the spray, Medium by default, and applies them instantly', () => {
    const rows = settingsModel('graphics', defaultSettings(), context);
    const row = rows.find((r) => r.id === 'particles');
    expect(row).toMatchObject({ kind: 'choice', value: 'medium', label: 'Particles' });
    expect(row && row.kind === 'choice' ? row.options.map((option) => option.label) : []).toEqual(['Low', 'Medium', 'High']);
    expect(row && 'help' in row && row.help).toBeTruthy();
    expect(row && 'nextWave' in row && row.nextWave).toBeFalsy();
    const ids = rows.map((r) => r.id);
    expect(ids.indexOf('particles')).toBe(ids.indexOf('sprayMist') + 1);
    expect(applyRow(defaultSettings(), 'particles', 'low')).toMatchObject({ tab: 'graphics', patch: { particles: 'low', preset: 'custom' } });
  });
});

describe('the Audio tab (S1)', () => {
  it('has the five volumes and muting out of view, and Mono sits under Accessibility', () => {
    const rows = settingsModel('audio', defaultSettings(), { devTools: false, detecting: false });
    expect(rows.map((row) => row.id)).toEqual(['master', 'music', 'sea', 'board', 'ui', 'muteInBackground']);
    expect(rows.filter((row) => row.kind === 'slider')).toHaveLength(5);
    expect(rows[1]).toEqual({ kind: 'slider', id: 'music', label: 'Music', min: 0, max: 1, step: 0.05, value: 0.6 });
    expect(applyRow(defaultSettings(), 'music', 0)).toEqual({ tab: 'audio', patch: { music: 0 } });
    expect(settingsModel('accessibility', defaultSettings(), { devTools: false, detecting: false }).map((row) => row.id)).toContain('monoAudio');
  });

  it('puts Music while you surf under Music in the magazine', () => {
    const rows = settingsModel('audio', defaultSettings(), { devTools: false, detecting: false, magazine: true });
    expect(rows.slice(1, 3).map(row => row.id)).toEqual(['music', 'musicWhileSurfing']);
    expect(rows[2]).toMatchObject({ kind: 'toggle', value: true, label: 'Music while you surf', help: expect.stringMatching(/top right/i) });
    expect(applyRow(defaultSettings(), 'musicWhileSurfing', false)).toEqual({ tab: 'audio', patch: { musicWhileSurfing: false } });
  });

  it('applies volumes to the Audio tab and Mono to Accessibility', () => {
    expect(applyRow(defaultSettings(), 'sea', 0.5)).toEqual({ tab: 'audio', patch: { sea: 0.5 } });
    expect(applyRow(defaultSettings(), 'muteInBackground', false)).toEqual({ tab: 'audio', patch: { muteInBackground: false } });
    expect(applyRow(defaultSettings(), 'monoAudio', true)).toEqual({ tab: 'accessibility', patch: { monoAudio: true } });
  });
});

describe('the breath meter setting (the wipeout spec, Part B)', () => {
  it('offers Practice, Always and Never, and applies the choice', () => {
    const row = settingsModel('gameplay', defaultSettings(), context).find((r) => r.id === 'breathMeter');
    expect(row).toMatchObject({ kind: 'choice', value: 'practice' });
    expect(applyRow(defaultSettings(), 'breathMeter', 'always')).toEqual({ tab: 'gameplay', patch: { breathMeter: 'always' } });
  });
});

it('lets the player raise beach detail without changing water settings', () => {
  const initial = defaultSettings();
  expect(settingsModel('graphics', initial, context).find(row => row.id === 'beachDetail'))
    .toMatchObject({ kind: 'choice', value: 'medium' });
  expect(applyRow(initial, 'beachDetail', 'ultra')).toEqual({
    tab: 'graphics', patch: { ...initial.graphics, preset: 'custom', beachDetail: 'ultra' },
  });
});
