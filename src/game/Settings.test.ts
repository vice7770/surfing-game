import { describe, expect, it, vi } from 'vitest';
import { freeInputs } from './Bindings';
import { PRESETS, withPreset } from './Graphics';
import { SETTINGS_KEY, SettingsStore, defaultSettings, sanitizeSettings } from './Settings';

function memory(initial: Record<string, string> = {}) {
  const data = new Map(Object.entries(initial));
  return { getItem: (k: string) => data.get(k) ?? null, setItem: (k: string, v: string) => { data.set(k, v); }, data };
}

describe('SettingsStore', () => {
  it('moves old preset display limits to 60 Hz and preserves manual Custom limits', () => {
    const load = (preset: string, frameLimit: 'screen' | 60 | 30) =>
      sanitizeSettings({ graphics: { preset, frameLimit } }, defaultSettings()).graphics.frameLimit;
    for (const preset of ['auto', 'low', 'medium', 'high', 'ultra']) expect(load(preset, 'screen')).toBe(60);
    expect(load('custom', 'screen')).toBe('screen');
    expect(load('custom', 30)).toBe(30);
    expect(load('custom', 60)).toBe(60);
  });

  it('reads surf as faces unless the player chose the Hawaiian scale, and old saves as faces (wave sizes)', () => {
    const defaults = defaultSettings();
    expect(defaults.gameplay.surfScale).toBe('face');
    expect(sanitizeSettings({ gameplay: { surfScale: 'hawaiian' } }, defaults).gameplay.surfScale).toBe('hawaiian');
    expect(sanitizeSettings({ gameplay: { units: 'imperial' } }, defaults).gameplay.surfScale).toBe('face');
    expect(sanitizeSettings({ gameplay: { surfScale: 'feet' } }, defaults).gameplay.surfScale).toBe('face');
  });

  // G8: the Rich water, and a saved Low player kept on the Classic water.
  it('defaults the water look to Rich and keeps an old Low save on Classic', () => {
    expect(defaultSettings().graphics.waterLook).toBe('rich');
    const { waterLook: _low, ...oldLow } = { preset: 'low', ...PRESETS.low };
    expect(new SettingsStore(memory({ [SETTINGS_KEY]: JSON.stringify({ graphics: oldLow }) })).value.graphics.waterLook).toBe('classic');
    const { waterLook: _auto, ...oldAuto } = { preset: 'auto', ...PRESETS.low };
    const detected = { preset: 'low', water: 'fast', lowPerformance: true, adapter: 'test' };
    expect(new SettingsStore(memory({ [SETTINGS_KEY]: JSON.stringify({ graphics: oldAuto, detected }) })).value.graphics.waterLook).toBe('classic');
    const { waterLook: _medium, ...oldMedium } = { preset: 'medium', ...PRESETS.medium };
    expect(new SettingsStore(memory({ [SETTINGS_KEY]: JSON.stringify({ graphics: oldMedium }) })).value.graphics.waterLook).toBe('rich');
  });

  it('keeps an old Custom save on Classic where the benchmark rated the machine Low, and on Rich elsewhere', () => {
    const { waterLook: _custom, ...oldCustom } = { preset: 'custom', ...PRESETS.low };
    const low = { preset: 'low', water: 'fast', lowPerformance: true, adapter: 'test' };
    const medium = { preset: 'medium', water: 'fast', lowPerformance: false, adapter: 'test' };
    expect(new SettingsStore(memory({ [SETTINGS_KEY]: JSON.stringify({ graphics: oldCustom, detected: low }) })).value.graphics.waterLook).toBe('classic');
    expect(new SettingsStore(memory({ [SETTINGS_KEY]: JSON.stringify({ graphics: oldCustom, detected: medium }) })).value.graphics.waterLook).toBe('rich');
  });

  it('defaults particles to Medium, takes an old save’s preset’s, and preserves explicit settings', () => {
    expect(defaultSettings().graphics.particles).toBe('medium');
    const load = (graphics: object, detected?: object) =>
      new SettingsStore(memory({ [SETTINGS_KEY]: JSON.stringify({ graphics, ...(detected ? { detected } : {}) }) })).value.graphics.particles;
    const { particles: _low, ...oldLow } = { preset: 'low', ...PRESETS.low };
    expect(load(oldLow)).toBe('low');
    for (const preset of ['medium', 'high', 'ultra'] as const) {
      const { particles: _preset, ...old } = { preset, ...PRESETS[preset] };
      expect(load(old)).toBe(PRESETS[preset].particles);
    }
    const { particles: _auto, ...oldAuto } = { preset: 'auto', ...PRESETS.medium };
    expect(load(oldAuto)).toBe('medium');
    expect(load(oldAuto, { preset: 'high', water: 'accurate', lowPerformance: false, adapter: 'test' })).toBe('high');
    expect(load(oldAuto, { preset: 'low', water: 'fast', lowPerformance: true, adapter: 'test' })).toBe('low');
    const { particles: _custom, ...oldCustom } = { preset: 'custom', ...PRESETS.medium };
    expect(load(oldCustom)).toBe('medium');
    expect(load(oldCustom, { preset: 'low', water: 'fast', lowPerformance: true, adapter: 'test' })).toBe('low');
    expect(load({ ...oldCustom, particles: 'medium' })).toBe('medium');
    expect(load({ ...oldAuto, particles: 'high' })).toBe('high');
    expect(load({ ...oldCustom, particles: 'ultra' })).toBe('medium');
  });

  // The web-ocean plan, item 6: the glow and colour grade's switch, off unless saved on.
  it('keeps the glow off for a new or older save, saves it on, and keeps it across a preset change', () => {
    expect(defaultSettings().graphics.glow).toBe(false);
    const storage = memory({ [SETTINGS_KEY]: JSON.stringify({ graphics: { preset: 'high', ...PRESETS.high } }) });
    const store = new SettingsStore(storage);
    expect(store.value.graphics.glow).toBe(false);
    store.update('graphics', { glow: true });
    expect(JSON.parse(storage.data.get(SETTINGS_KEY)!).graphics).toMatchObject({ preset: 'high', glow: true });
    expect(new SettingsStore(storage).value.graphics.glow).toBe(true);
    store.update('graphics', { preset: 'ultra', ...PRESETS.ultra });
    expect(store.value.graphics).toMatchObject({ preset: 'ultra', glow: true });
    expect(sanitizeSettings({ graphics: { glow: 'yes' } }, defaultSettings()).graphics.glow).toBe(false);
    store.resetTab('graphics');
    expect(store.value.graphics.glow).toBe(false);
  });

  it('keeps the glow anti-aliasing at 2× for a new or older save, saves 4×, and refuses other sample counts', () => {
    const storage = memory({ [SETTINGS_KEY]: JSON.stringify({ graphics: { preset: 'high', ...PRESETS.high, glow: true } }) });
    const store = new SettingsStore(storage);
    expect(store.value.graphics.glowAntialias).toBe(2);
    store.update('graphics', { glowAntialias: 4 });
    expect(new SettingsStore(storage).value.graphics.glowAntialias).toBe(4);
    expect(sanitizeSettings({ graphics: { glowAntialias: 8 } }, defaultSettings()).graphics.glowAntialias).toBe(2);
    expect(sanitizeSettings({ graphics: { glowAntialias: '4' } }, defaultSettings()).graphics.glowAntialias).toBe(2);
  });

  // C1: the stick settings, with their defaults and ranges.
  it('keeps the stick settings within their ranges', () => {
    expect(defaultSettings().controls).toMatchObject({ trimStick: 'right', stickResponse: 'linear', deadzoneSteam: 0.05, deadzoneGamepad: 0.15 });
    expect(defaultSettings().seen.steamController).toBe(false);
    const stored = { controls: { trimStick: 'up', stickResponse: 'precise', deadzoneSteam: 0.9, deadzoneGamepad: 0.2, bindings: { gamepad: { retry: [3, 20] } } } };
    const store = new SettingsStore(memory({ [SETTINGS_KEY]: JSON.stringify(stored) }));
    expect(store.value.controls).toMatchObject({ trimStick: 'right', stickResponse: 'precise', deadzoneSteam: 0.05, deadzoneGamepad: 0.2 });
    expect(store.value.controls.bindings.gamepad.retry).toEqual([3, 20]);
  });

  // Review Focus 4: a save from before C1 moves the hand to LB and adds the grips, once, unless those buttons are taken.
  it('moves a saved hand on X to LB and L4, and pop-up to A and R4, just once', () => {
    const old = (gamepad: object, extra: object = {}) =>
      new SettingsStore(memory({ [SETTINGS_KEY]: JSON.stringify({ controls: { bindings: { gamepad }, ...extra } }) })).value.controls.bindings.gamepad;
    expect(old({ hand: [2], popUp: [0] })).toMatchObject({ hand: [4, 17], popUp: [0, 18], callParty: [2] });
    expect(old({ hand: [2], camera: [4] })).toMatchObject({ hand: [2], camera: [4] });
    expect(old({ hand: [2] }, { padLayout: 2 })).toMatchObject({ hand: [2] });
    // A save from after N1 moves the party call off LB with the hand, as one layout.
    expect(old({ hand: [2], callParty: [4] })).toMatchObject({ hand: [4, 17], callParty: [2] });
  });

  // Review Focus 1 (the wipeout spec): a new action takes only the defaults a save leaves free.
  it('gives the new Duck-dive only the defaults a saved lying-down binding leaves free', () => {
    const saved = { controls: { bindings: { keyboard: { paddle: ['KeyS'] }, gamepad: { paddle: [10] } }, padLayout: 3 } };
    const store = new SettingsStore(memory({ [SETTINGS_KEY]: JSON.stringify(saved) }));
    const { keyboard, gamepad } = store.value.controls.bindings;
    expect(keyboard.paddle).toEqual(['KeyS']);
    expect(keyboard.duckDive).toEqual(['ArrowDown']);
    expect(gamepad.paddle).toEqual([10]);
    expect(gamepad.duckDive).toEqual([13]);
    expect(defaultSettings().controls.bindings.keyboard.duckDive).toEqual(['KeyS', 'ArrowDown']);
  });

  // duck-dive-l3 (2026-10-31): a save on layout 2 still holding the duck-dive on LT and the left and right calls on the stick
  // clicks moves them together, once, to L3 and keys only; not when the player rebound around them.
  it('moves a saved duck-dive from LT to L3 and the left and right calls off the stick clicks, just once, as one layout', () => {
    const saved = (gamepad: object, extra: object = { padLayout: 2 }) =>
      new SettingsStore(memory({ [SETTINGS_KEY]: JSON.stringify({ controls: { bindings: { gamepad }, ...extra } }) })).value;
    const moved = saved({ duckDive: [6, 13], callLeft: [10], callRight: [11] });
    expect(moved.controls.bindings.gamepad).toMatchObject({ duckDive: [10, 13], callLeft: [], callRight: [], crouch: [6], trimBack: [13] });
    expect(moved.controls.padLayout).toBe(4);
    // A save from before C1 takes both layouts' moves.
    expect(saved({ hand: [2], duckDive: [6, 13], callLeft: [10], callRight: [11] }, {}).controls.bindings.gamepad)
      .toMatchObject({ hand: [4, 17], duckDive: [10, 13], callLeft: [] });
    // The player put the camera on L3: nothing moves (L3 would do two things).
    expect(saved({ duckDive: [6, 13], callLeft: [10], callRight: [11], camera: [10] }).controls.bindings.gamepad)
      .toMatchObject({ duckDive: [6, 13], callLeft: [10], callRight: [11], camera: [10] });
    // The player's own duck-dive stays; the calls still leave the stick clicks.
    expect(saved({ duckDive: [3], retry: [12], callLeft: [10], callRight: [11] }).controls.bindings.gamepad)
      .toMatchObject({ duckDive: [3], callLeft: [], callRight: [] });
    // Already on layout 3: kept as saved.
    expect(saved({ duckDive: [6, 13], callLeft: [10], callRight: [11] }, { padLayout: 3 }).controls.bindings.gamepad)
      .toMatchObject({ duckDive: [6, 13], callLeft: [10], callRight: [11] });
  });

  // The snap stance (2026-11-03): a save on layout 3 or older still holding the camera on RB moves it to R3, once, and the
  // new Snap takes RB and Q where they are free; a player's own choices stay.
  it('moves a saved camera from RB to R3 and gives Snap RB and Q where they are free, just once', () => {
    const saved = (bindings: object, extra: object = { padLayout: 3 }) =>
      new SettingsStore(memory({ [SETTINGS_KEY]: JSON.stringify({ controls: { bindings, ...extra } }) })).value.controls;
    const moved = saved({ gamepad: { camera: [5] } });
    expect(moved.bindings.gamepad).toMatchObject({ camera: [11], snap: [5] });
    expect(moved.bindings.keyboard.snap).toEqual(['KeyQ']);
    expect(moved.padLayout).toBe(4);
    // A save from before C1 takes every layout's moves.
    expect(saved({ gamepad: { hand: [2], camera: [5] } }, {}).bindings.gamepad).toMatchObject({ hand: [4, 17], camera: [11], snap: [5] });
    // The player's own camera stays, and RB, free, goes to Snap.
    expect(saved({ gamepad: { camera: [3], retry: [12] } }).bindings.gamepad).toMatchObject({ camera: [3], retry: [12], snap: [5] });
    // R3 already taken by the player: the camera stays on RB, and Snap waits unbound on the pad.
    expect(saved({ gamepad: { camera: [5], retry: [11] } }).bindings.gamepad).toMatchObject({ camera: [5], retry: [11], snap: [] });
    // RB put to another standing action: Snap waits unbound on the pad; Q taken: unbound on the keyboard.
    expect(saved({ gamepad: { camera: [12], hand: [5] }, keyboard: { hand: ['KeyQ'] } }).bindings)
      .toMatchObject({ gamepad: { hand: [5], snap: [] }, keyboard: { hand: ['KeyQ'], snap: [] } });
    // Already on layout 4: kept as saved (a camera on RB stays there; the saved Snap with it).
    expect(saved({ gamepad: { camera: [5], snap: [3], retry: [12] } }, { padLayout: 4 }).bindings.gamepad).toMatchObject({ camera: [5], snap: [3] });
  });

  it('leaves the new Duck-dive unbound when a save took both its defaults', () => {
    const saved = { controls: { bindings: { keyboard: { paddle: ['KeyS', 'ArrowDown'] } }, padLayout: 2 } };
    const { keyboard } = new SettingsStore(memory({ [SETTINGS_KEY]: JSON.stringify(saved) })).value.controls.bindings;
    expect(keyboard.paddle).toEqual(['KeyS', 'ArrowDown']);
    expect(keyboard.duckDive).toEqual([]);
  });

  it('repairs saved doubles after the old swap left the second holder behind', () => {
    const saved = defaultSettings(), { keyboard, gamepad } = saved.controls.bindings;
    keyboard.retry = ['Space'];
    keyboard.paddle = ['KeyR', 'ArrowUp'];
    gamepad.retry = [7];
    gamepad.paddle = [3];
    keyboard.camera = ['KeyS'];
    const repaired = sanitizeSettings(saved, defaultSettings()).controls.bindings;
    expect(repaired.keyboard).toMatchObject({ retry: ['Space'], paddle: ['KeyR', 'ArrowUp'], compress: ['KeyR'], camera: ['KeyS'], duckDive: ['ArrowDown'], trimBack: ['ArrowDown'] });
    expect(repaired.gamepad).toMatchObject({ retry: [7], paddle: [3], compress: [3] });
    expect(repaired.keyboard.backFoot).toEqual(['KeyQ']);
    expect(repaired.gamepad.backFoot).toEqual([2, 20]);
    keyboard.compress = ['KeyC'];
    keyboard.camera = ['KeyC'];
    keyboard.retry = ['KeyR'];
    expect(sanitizeSettings(saved, defaultSettings()).controls.bindings.keyboard.compress).toEqual(['Space']);
  });

  it.each([true, false])('keeps Compress on a standard button after the old swap (Home taken: %s)', (home) => {
    const saved = defaultSettings();
    // Paddle took L3 from Duck-dive, then Retry took RT from Paddle alone.
    Object.assign(saved.controls.bindings.gamepad, { paddle: [10], duckDive: [13], retry: [3, 7], callLeft: home ? [16] : [] });
    const repaired = sanitizeSettings(saved, defaultSettings());
    const { bindings } = repaired.controls;
    expect(bindings.gamepad.compress).toEqual([7]);
    expect(freeInputs(bindings, 'gamepad', 'compress')).toEqual([7]);
    expect(bindings.gamepad).toMatchObject({ retry: [3], paddle: [10], callLeft: home ? [16] : [] });
    expect(sanitizeSettings(repaired, defaultSettings()).controls.bindings).toEqual(bindings);
  });

  it('prefers a free standard button to the hand’s default grip', () => {
    const saved = defaultSettings();
    Object.assign(saved.controls.bindings.gamepad, { hand: [11], compress: [4], callNice: [19] });
    expect(sanitizeSettings(saved, defaultSettings()).controls.bindings.gamepad.hand).toEqual([1]);
  });

  it('falls back to Home when every standard button is a first button', () => {
    const saved = defaultSettings();
    Object.assign(saved.controls.bindings.gamepad, { retry: [7], paddle: [12], callLeft: [3] });
    expect(sanitizeSettings(saved, defaultSettings()).controls.bindings.gamepad.compress).toEqual([16]);
  });

  it('keeps the player’s Steam buttons even when standard buttons are free', () => {
    const saved = defaultSettings();
    Object.assign(saved.controls.bindings.gamepad, { compress: [19], callLeft: [16], crouch: [21] });
    expect(sanitizeSettings(saved, defaultSettings()).controls.bindings).toEqual(saved.controls.bindings);
  });

  it('takes a second standard button on a full pad before a free Home or grip', () => {
    const saved = defaultSettings();
    Object.assign(saved.controls.bindings.gamepad, { retry: [7], paddle: [3], crouch: [6, 3] });
    expect(sanitizeSettings(saved, defaultSettings()).controls.bindings.gamepad)
      .toMatchObject({ retry: [7], paddle: [3], compress: [3], crouch: [6] });
  });

  it('can still repair a swap on a full pad by returning a spare button', () => {
    const saved = defaultSettings();
    Object.assign(saved.controls.bindings.gamepad, { retry: [7], paddle: [3], crouch: [6, 3], callLeft: [16], callRight: [19], mute: [8, 21] });
    const { gamepad } = sanitizeSettings(saved, defaultSettings()).controls.bindings;
    expect(gamepad).toMatchObject({ retry: [7], paddle: [3], compress: [3], crouch: [6] });
    expect(sanitizeSettings({ controls: { bindings: { gamepad }, padLayout: 4 } }, defaultSettings()).controls.bindings.gamepad).toEqual(gamepad);
  });

  // The stances spec, the final review: a save from before Compress keeps its own bindings, and Compress takes Space and
  // RT only where no action live standing already holds them (unbound otherwise, to set on the Controls screen).
  it('gives Compress its default inputs on an older save only where they are free', () => {
    const saved = (bindings: object) =>
      new SettingsStore(memory({ [SETTINGS_KEY]: JSON.stringify({ controls: { bindings, padLayout: 2 } }) })).value.controls.bindings;
    expect(saved({ keyboard: { crouch: ['Space'] }, gamepad: { hand: [7] } }))
      .toMatchObject({ keyboard: { crouch: ['Space'], compress: [] }, gamepad: { hand: [7], compress: [] } });
    expect(saved({ keyboard: { popUp: ['Space'], paddle: ['KeyP'] } }).keyboard.compress).toEqual([]);
    expect(saved({ keyboard: { crouch: ['KeyC'] } })).toMatchObject({ keyboard: { compress: ['Space'] }, gamepad: { compress: [7] } });
  });

  // The wipeout spec, Part B: the breath meter, like the balance meter.
  it('shows the breath meter in Practice by default, and sanitizes it', () => {
    expect(defaultSettings().gameplay.breathMeter).toBe('practice');
    const saved = new SettingsStore(memory({ [SETTINGS_KEY]: JSON.stringify({ gameplay: { breathMeter: 'sometimes' } }) }));
    expect(saved.value.gameplay.breathMeter).toBe('practice');
    const never = new SettingsStore(memory({ [SETTINGS_KEY]: JSON.stringify({ gameplay: { breathMeter: 'never' } }) }));
    expect(never.value.gameplay.breathMeter).toBe('never');
  });

  // The riding-the-wave spec: the pocket reflex rides with the player on the Practice swell unless they choose otherwise.
  it('keeps the pocket reflex on the Practice swell by default, and sanitizes it', () => {
    expect(defaultSettings().gameplay.pocketReflex).toBe('practice');
    const saved = new SettingsStore(memory({ [SETTINGS_KEY]: JSON.stringify({ gameplay: { pocketReflex: 'sometimes' } }) }));
    expect(saved.value.gameplay.pocketReflex).toBe('practice');
  });

  // The stances spec: Regular or Goofy, Regular by default.
  it('rides Regular by default, and sanitizes the stance', () => {
    expect(defaultSettings().gameplay.stance).toBe('regular');
    const goofy = new SettingsStore(memory({ [SETTINGS_KEY]: JSON.stringify({ gameplay: { stance: 'goofy' } }) }));
    expect(goofy.value.gameplay.stance).toBe('goofy');
    const odd = new SettingsStore(memory({ [SETTINGS_KEY]: JSON.stringify({ gameplay: { stance: 'switch' } }) }));
    expect(odd.value.gameplay.stance).toBe('regular');
  });

  // `?boardGroove=on&boardDrops=on`: their one row, the same way.
  it("keeps the row of the water round the board on until it is turned off, and saves that", () => {
    const storage = memory({ [SETTINGS_KEY]: JSON.stringify({ graphics: { preset: 'high', ...PRESETS.high } }) });
    const store = new SettingsStore(storage);
    expect(store.value.graphics.boardWater).toBe(true);
    store.update('graphics', { boardWater: false });
    store.update('graphics', withPreset(store.value.graphics, 'ultra'));
    expect(new SettingsStore(storage).value.graphics).toMatchObject({ preset: 'ultra', boardWater: false });
    expect(sanitizeSettings({ graphics: { boardWater: 'off' } }, defaultSettings()).graphics.boardWater).toBe(true);
  });

  // `?foamEngine=on`: its row, the same way.
  it('keeps the row of the new foam on until it is turned off, and saves that', () => {
    const storage = memory({ [SETTINGS_KEY]: JSON.stringify({ graphics: { preset: 'high', ...PRESETS.high } }) });
    const store = new SettingsStore(storage);
    expect(store.value.graphics.newFoam).toBe(true);
    store.update('graphics', { newFoam: false });
    store.update('graphics', withPreset(store.value.graphics, 'ultra'));
    expect(new SettingsStore(storage).value.graphics).toMatchObject({ preset: 'ultra', newFoam: false });
    expect(sanitizeSettings({ graphics: { newFoam: 'off' } }, defaultSettings()).graphics.newFoam).toBe(true);
  });

  // `?boardSplash=engine`: its row.
  it('keeps what the row of the splash says, and lets the graphics decide until then', () => {
    const storage = memory({ [SETTINGS_KEY]: JSON.stringify({ graphics: { preset: 'high', ...PRESETS.high } }) });
    const store = new SettingsStore(storage);
    expect(store.value.graphics.splash).toBe('auto');
    store.update('graphics', { splash: 'off' });
    store.update('graphics', withPreset(store.value.graphics, 'ultra'));
    expect(new SettingsStore(storage).value.graphics).toMatchObject({ preset: 'ultra', splash: 'off' });
    expect(sanitizeSettings({ graphics: { splash: true } }, defaultSettings()).graphics.splash).toBe('auto');
  });

  // `?waterMood=bold`: its row in Settings > Graphics, on by default and for a save from before it, kept over a preset change and a reload.
  it("keeps the big-wave light's row on until it is turned off, and saves that", () => {
    const storage = memory({ [SETTINGS_KEY]: JSON.stringify({ graphics: { preset: 'high', ...PRESETS.high } }) });
    const store = new SettingsStore(storage);
    expect(store.value.graphics.bigWaveLight).toBe(true);
    store.update('graphics', { bigWaveLight: false });
    store.update('graphics', withPreset(store.value.graphics, 'ultra'));
    expect(new SettingsStore(storage).value.graphics).toMatchObject({ preset: 'ultra', bigWaveLight: false });
    expect(sanitizeSettings({ graphics: { bigWaveLight: 'off' } }, defaultSettings()).graphics.bigWaveLight).toBe(true);
    store.resetTab('graphics');
    expect(store.value.graphics.bigWaveLight).toBe(true);
  });

  // `?slowBoard=square`: its row in Settings > Gameplay, on by default and for a save from before it.
  it('keeps the slow-board cure on by default, and reads a saved choice back', () => {
    expect(defaultSettings().gameplay.slowBoard).toBe(true);
    const saved = (gameplay: object) => new SettingsStore(memory({ [SETTINGS_KEY]: JSON.stringify({ gameplay }) })).value.gameplay.slowBoard;
    expect(saved({ slowBoard: false })).toBe(false);
    expect(saved({ units: 'imperial' })).toBe(true);
    expect(saved({ slowBoard: 'off' })).toBe(true);
  });

  // `?quickHands=off|on|late`: the row "Quick moves"; nothing is saved until the player chooses, and then the address says.
  it('keeps what the player chose for the quick moves, and says nothing before that', () => {
    expect(defaultSettings().gameplay).not.toHaveProperty('quickHands');
    const saved = (gameplay: object) => new SettingsStore(memory({ [SETTINGS_KEY]: JSON.stringify({ gameplay }) })).value.gameplay;
    for (const value of ['off', 'on', 'late'] as const) expect(saved({ quickHands: value }).quickHands).toBe(value);
    for (const value of [undefined, 'yes', 1, null, true]) expect(saved({ quickHands: value }), String(value)).not.toHaveProperty('quickHands');
  });

  // `?bodyMoves=clips`: its row in Settings > Gameplay, on by default and for a save from before it.
  it("keeps the surfer's new movements on by default, and reads a saved choice back", () => {
    expect(defaultSettings().gameplay.bodyMoves).toBe(true);
    const saved = (gameplay: object) => new SettingsStore(memory({ [SETTINGS_KEY]: JSON.stringify({ gameplay }) })).value.gameplay.bodyMoves;
    expect(saved({ bodyMoves: false })).toBe(false);
    expect(saved({ slowBoard: false })).toBe(true);
    expect(saved({ bodyMoves: 'off' })).toBe(true);
  });

  it('keeps the telemetry off by default, and reads a saved choice back', () => {
    const storage = memory(), store = new SettingsStore(storage);
    expect(store.value.gameplay.showTelemetry).toBe(false);
    store.update('gameplay', { showTelemetry: true });
    expect(new SettingsStore(storage).value.gameplay.showTelemetry).toBe(true);
  });

  it('records no ride unless the player says so, and gives the key V only where nothing of theirs lies on it', () => {
    const saved = (value: object) => new SettingsStore(memory({ [SETTINGS_KEY]: JSON.stringify(value) })).value;
    expect([defaultSettings().gameplay.recordRides, saved({ gameplay: { recordRides: 'yes' } }).gameplay.recordRides, saved({ gameplay: { recordRides: true } }).gameplay.recordRides]).toEqual([false, false, true]);
    const key = (keyboard: object) => { const { bindings } = saved({ controls: { bindings: { keyboard } } }).controls; return [bindings.keyboard.record, bindings.gamepad.record]; };
    expect([key({ camera: ['KeyC'] }), key({ snap: ['KeyV'] }), key({ record: ['KeyG'] })]).toEqual([[['KeyV'], []], [[], []], [['KeyG'], []]]);
    // Whatever lay on V stays there, a move of one moment only or one of every moment; and so it is when the save is read again.
    for (const action of ['snap', 'paddle', 'camera', 'mute'] as const) {
      const first = saved({ controls: { bindings: { keyboard: { [action]: ['KeyV'] } } } }), { keyboard } = saved(first).controls.bindings;
      expect([keyboard[action], keyboard.record]).toEqual([['KeyV'], []]);
    }
  });

  it('starts from the defaults with nothing stored, or with something that is not JSON', () => {
    expect(new SettingsStore(memory()).value).toEqual(defaultSettings());
    expect(new SettingsStore(memory({ [SETTINGS_KEY]: '{oops' })).value).toEqual(defaultSettings());
  });

  it('keeps valid fields and replaces invalid ones one by one', () => {
    const stored = { gameplay: { units: 'imperial', defaultCamera: 'upside-down' }, accessibility: { uiScale: 9 },
      controls: { bindings: { keyboard: { paddle: ['KeyW'], popUp: [] }, gamepad: { retry: [99] } } } };
    const store = new SettingsStore(memory({ [SETTINGS_KEY]: JSON.stringify(stored) }));
    expect(store.value.gameplay.units).toBe('imperial');
    expect(store.value.gameplay.defaultCamera).toBe('front');
    expect(store.value.accessibility.uiScale).toBe(1);
    expect(store.value.controls.bindings.keyboard.paddle).toEqual(['KeyW']);
    expect(store.value.controls.bindings.keyboard.popUp).toEqual(['Enter']);
    expect(store.value.controls.bindings.gamepad.retry).toEqual([3]);
  });

  it('keeps the player\'s surfer, saves a change to it and tells subscribers', () => {
    const storage = memory();
    const store = new SettingsStore(storage);
    const heard = vi.fn();
    store.subscribe(heard);
    store.setSurfer({ body: 'surfer3', board: 'midnight' });
    expect(store.value.surfer).toMatchObject({ body: 'surfer3', board: 'midnight', outfit: 'vest' });
    expect(heard).toHaveBeenCalledWith(store.value, 'surfer');
    expect(new SettingsStore(storage).value.surfer.body).toBe('surfer3');
  });

  it('saves every change, and keeps working when the storage throws', () => {
    const storage = memory();
    const store = new SettingsStore(storage);
    store.update('gameplay', { units: 'imperial' });
    expect(JSON.parse(storage.data.get(SETTINGS_KEY)!).gameplay.units).toBe('imperial');
    const broken = new SettingsStore({ getItem: () => { throw new Error('denied'); }, setItem: () => { throw new Error('full'); } });
    expect(() => broken.update('accessibility', { uiScale: 1.2 })).not.toThrow();
    expect(broken.value.accessibility.uiScale).toBe(1.2);
  });

  it('resets one tab and leaves the others', () => {
    const store = new SettingsStore(memory());
    store.update('gameplay', { units: 'imperial' });
    store.update('accessibility', { uiScale: 1.3 });
    store.resetTab('gameplay');
    expect(store.value.gameplay.units).toBe('metric');
    expect(store.value.accessibility.uiScale).toBe(1.3);
  });

  it('tells subscribers what changed', () => {
    const store = new SettingsStore(memory());
    const listener = vi.fn();
    const stop = store.subscribe(listener);
    store.setDetected({ preset: 'high', water: 'accurate', lowPerformance: false, adapter: 'GPU' });
    expect(listener).toHaveBeenLastCalledWith(store.value, 'detected');
    stop();
    store.markSeen('steamController');
    expect(listener).toHaveBeenCalledTimes(1);
  });

  it('keeps a detection only when all of it is valid', () => {
    const valid = { preset: 'low', water: 'fast', lowPerformance: true, adapter: 'Intel' };
    expect(new SettingsStore(memory({ [SETTINGS_KEY]: JSON.stringify({ detected: valid }) })).value.detected).toEqual(valid);
    const broken = { ...valid, preset: 'turbo' };
    expect(new SettingsStore(memory({ [SETTINGS_KEY]: JSON.stringify({ detected: broken }) })).value.detected).toBeUndefined();
  });

  it('keeps the limit of 30 and its mark in a saved result (`?autoThirty=on`), and drops anything else in their place', () => {
    const old = { preset: 'medium', water: 'accurate', lowPerformance: false, adapter: 'x' };
    const load = (detected: object) => new SettingsStore(memory({ [SETTINGS_KEY]: JSON.stringify({ detected }) })).value.detected;
    expect(load({ ...old, frameLimit: 30, triedThirty: true })).toEqual({ ...old, frameLimit: 30, triedThirty: true });
    expect(load({ ...old, frameLimit: 20, triedThirty: 'yes' })).toEqual(old);
    expect(Object.keys(load(old)!)).toEqual(Object.keys(old));
  });

  // S1: the Audio tab and Mono audio.
  it('starts Music at 60% and the other volumes at full with muting out of view on, and Mono off', () => {
    const { audio, accessibility } = new SettingsStore(memory()).value;
    expect(audio).toEqual({ master: 1, music: 0.6, musicWhileSurfing: true, sea: 1, board: 1, ui: 1, muteInBackground: true });
    expect(accessibility.monoAudio).toBe(false);
  });

  it('adds Music to an old mix and remembers the new level', () => {
    const mix = { master: 0.5, sea: 0.2, board: 0, ui: 1, muteInBackground: false };
    const storage = memory({ [SETTINGS_KEY]: JSON.stringify({ audio: mix }) });
    const store = new SettingsStore(storage);
    expect(store.value.audio).toEqual({ ...mix, music: 0.6, musicWhileSurfing: true });
    store.update('audio', { music: 0.35 });
    expect(new SettingsStore(storage).value.audio.music).toBe(0.35);
    store.update('audio', { music: -1 });
    expect(store.value.audio.music).toBe(0.6);
  });

  it('keeps an old music level, starts with music while surfing and remembers off', () => {
    const storage = memory({ [SETTINGS_KEY]: JSON.stringify({ audio: { music: 0.25 } }) });
    const store = new SettingsStore(storage);
    expect(store.value.audio).toMatchObject({ music: 0.25, musicWhileSurfing: true });
    store.update('audio', { musicWhileSurfing: false });
    expect(new SettingsStore(storage).value.audio.musicWhileSurfing).toBe(false);
  });

  it('loads an older save without an Audio tab, and replaces a volume out of range', () => {
    const older = { gameplay: { units: 'imperial' }, accessibility: { uiScale: 1.2 } };
    const store = new SettingsStore(memory({ [SETTINGS_KEY]: JSON.stringify(older) }));
    expect(store.value.audio.master).toBe(1);
    expect(store.value.gameplay.units).toBe('imperial');
    const loud = new SettingsStore(memory({ [SETTINGS_KEY]: JSON.stringify({ audio: { master: 3, sea: 0.4, muteInBackground: false } }) }));
    expect(loud.value.audio).toMatchObject({ master: 1, sea: 0.4, muteInBackground: false });
  });
});

describe('SettingsStore online (N1)', () => {
  const token = (n: number) => n.toString(16).padStart(32, '0');
  const code = (n: number) => `ABCD23${'ABCDEFGHJKMN'[n]}${'ABCDEFGHJKMN'[n]}`;

  it('shows name tags by default, starts with no name, and loads an older save without them', () => {
    const store = new SettingsStore(memory({ [SETTINGS_KEY]: JSON.stringify({ gameplay: { units: 'imperial' } }) }));
    expect(store.value.gameplay.nameTags).toBe(true);
    // The movement-flow spec: a save from before the stance readout shows it (Review Focus 5).
    expect(store.value.gameplay.stanceReadout).toBe(true);
    expect(store.value.online).toEqual({ name: '', tokens: {} });
  });

  it('keeps a clean name, and drops a bad one', () => {
    const store = new SettingsStore(memory({ [SETTINGS_KEY]: JSON.stringify({ online: { name: '  Ana\n Rita ', tokens: {} } }) }));
    expect(store.value.online.name).toBe('Ana Rita');
    const bad = new SettingsStore(memory({ [SETTINGS_KEY]: JSON.stringify({ online: { name: 42 } }) }));
    expect(bad.value.online.name).toBe('');
  });

  it('remembers the token for each room, the last 10 only, and nothing malformed', () => {
    const store = new SettingsStore(memory());
    const listener = vi.fn();
    store.subscribe(listener);
    for (let i = 0; i < 12; i += 1) store.rememberRoom(code(i), token(i));
    expect(Object.keys(store.value.online.tokens)).toHaveLength(10);
    expect(Object.values(store.value.online.tokens)).not.toContain(token(0));
    expect(store.value.online.tokens[code(11)]).toBe(token(11));
    expect(listener).toHaveBeenLastCalledWith(store.value, 'online');
    const loaded = new SettingsStore(memory({ [SETTINGS_KEY]: JSON.stringify({ online: { name: 'Ana', tokens: { ABCD2345: token(1), nope: token(2), EFGH2345: 'short' } } }) }));
    expect(loaded.value.online.tokens).toEqual({ ABCD2345: token(1) });
  });

  it('saves the player\'s name', () => {
    const storage = memory();
    const store = new SettingsStore(storage);
    store.setOnlineName(' Bea ');
    expect(store.value.online.name).toBe('Bea');
    expect(JSON.parse(storage.data.get(SETTINGS_KEY)!).online.name).toBe('Bea');
  });
});

it('upgrades beach detail from the previous preset and preserves a custom selection', () => {
  for (const preset of ['low', 'medium', 'high', 'ultra']) {
    expect(sanitizeSettings({ graphics: { preset } }, defaultSettings()).graphics.beachDetail).toBe(preset);
  }
  expect(sanitizeSettings({ graphics: { preset: 'custom', beachDetail: 'ultra' } }, defaultSettings()).graphics.beachDetail).toBe('ultra');
});
