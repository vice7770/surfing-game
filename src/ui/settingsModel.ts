import { REBINDABLE, buttonLabel, keyLabel, rebind, shownInputs, type Action, type PadKind } from '../game/Bindings';
import { NEXT_WAVE_FIELDS, bigWaveLightFits, withAdvanced, withPreset, splashFor } from '../game/Graphics';
import type { AdvancedGraphics, GameSettings, GraphicsPreset, SettingsTab } from '../game/Settings';
import { MAX_DEADZONE } from '../game/Sticks';
import type { SteamStatus } from '../game/steam/SteamControllerDriver';
import { EN, t, type StringKey } from './strings';

type Option = { value: string; label: string };

/** One row of a Settings tab, as data; labels are already in the player's words. */
export type Row =
  | { kind: 'choice'; id: string; label: string; help?: string; value: string; options: Option[]; nextWave?: boolean }
  | { kind: 'toggle'; id: string; label: string; help?: string; value: boolean; nextWave?: boolean }
  | { kind: 'slider'; id: string; label: string; help?: string; value: number; min: number; max: number; step: number }
  | { kind: 'binding'; id: string; label: string; help?: string; device: 'keyboard' | 'gamepad'; action: Action; slot: 0 | 1; value: string }
  | { kind: 'button'; id: string; label: string; help?: string; action: string; disabled: boolean }
  | { kind: 'heading'; id: string; label: string };

export interface SettingsContext {
  devTools: boolean;
  magazine?: boolean;
  detecting: boolean;
  /** The Steam Controller (spec C1); unsupported when omitted. */
  steam?: SteamStatus;
  /** Which pad was used last, so its buttons are named as printed on it; an Xbox-style pad when omitted. */
  padKind?: PadKind;
  /** Step 3.9o (`?frontPump=on`, or step 3.9p's `legs`): the front pump's rows are shown; without the switch the move does nothing and is not listed. */
  frontPump?: boolean;
  /** `?backFoot=press`: the rows of the press of the back foot are shown, and a key that Snap shares with it shows there alone; without the switch it does nothing and is not listed. */
  backFoot?: boolean;
  /** `?slowBoard=square`: the row that turns the slow-board cure on or off is shown; without the switch there is nothing to turn on and it is not listed. */
  slowBoard?: boolean;
  /** `?quickHands=off|on|late`: the row "Quick moves" is shown, on what the address says until the player chooses; without the switch it is not listed. */
  quickHands?: 'off' | 'on' | 'late';
  /** `?bodyMoves=clips`: the row that turns the surfer's new movements on or off is shown; without the switch it is not listed. */
  bodyMoves?: boolean;
  /** `?waterMood=bold`: the row that turns the Canyon's big-wave light on or off is shown, where the settings can draw it; without the switch it is not listed. */
  bigWaveLight?: boolean;
  /** `?mediumLight=on`: Rich water is enough for that light, whatever the sea's detail, so its row is listed on Medium too. */
  mediumLight?: boolean;
  /** `?boardGroove=on` or `?boardDrops=on`: the row that turns the water round the board on or off is shown; without them it is not listed. */
  boardWater?: boolean;
  /** `?foamEngine=on`: the row that turns the Canyon's new foam on or off is shown; without the switch it is not listed. */
  newFoam?: boolean;
  /** `?boardSplash=engine`: the row that says how much the board splashes is shown; without the switch it is not listed. */
  splash?: boolean;
  /** `?beachSit=on`: the pop-up's key also sits the surfer down on the beach, and its line in the list says so; without the switch it does nothing there. */
  beachSit?: boolean;
  /** Rides are recorded (the row "Record your rides" is on), so the move that starts and stops it is listed. Not said where the browser can't record: then the row isn't offered either. */
  record?: boolean;
}

const options = (prefix: string, values: readonly string[]): Option[] =>
  values.map((value) => ({ value, label: t(`${prefix}.${value}` as StringKey) }));

const ADVANCED: readonly (keyof AdvancedGraphics)[] = [
  'renderScale', 'nativePixelDensity', 'frameLimit', 'waterSimulation', 'seaDetail', 'waterLook', 'caustics', 'sprayMist', 'particles', 'oceanView', 'foam', 'beachDetail',
];

function graphicsRows(settings: GameSettings, context: SettingsContext): Row[] {
  const g = settings.graphics;
  const nextWave = (id: keyof AdvancedGraphics) => NEXT_WAVE_FIELDS.includes(id);
  const presets: Option[] = [
    { value: 'auto', label: settings.detected ? t(settings.detected.frameLimit ? 'settings.preset.autoThirty' : 'settings.preset.auto', { preset: t(`settings.preset.${settings.detected.preset}` as StringKey) }) : t('settings.preset.autoPending') },
    ...options('settings.preset', ['low', 'medium', 'high', 'ultra']),
    ...(g.preset === 'custom' ? options('settings.preset', ['custom']) : []),
  ];
  return [
    { kind: 'choice', id: 'preset', label: t('settings.preset'), value: g.preset, options: presets },
    ...(g.preset === 'auto'
      ? [{ kind: 'button' as const, id: 'redetect', label: t('settings.detection'), action: t(context.detecting ? 'settings.detecting' : 'settings.redetect'), disabled: context.detecting }]
      : []),
    { kind: 'heading', id: 'advanced', label: t('settings.advanced') },
    { kind: 'slider', id: 'renderScale', label: t('settings.renderScale'), value: g.renderScale, min: 0.5, max: 1.25, step: 0.05 },
    { kind: 'toggle', id: 'nativePixelDensity', label: t('settings.nativePixelDensity'), value: g.nativePixelDensity },
    { kind: 'choice', id: 'frameLimit', label: t('settings.frameLimit'), value: String(g.frameLimit), options: options('settings.frameLimit', ['screen', '60', '30']) },
    { kind: 'choice', id: 'waterSimulation', label: t('settings.waterSimulation'), value: g.waterSimulation, options: options('settings.water', ['auto', 'fast', 'accurate']), nextWave: nextWave('waterSimulation') },
    { kind: 'choice', id: 'seaDetail', label: t('settings.seaDetail'), value: g.seaDetail, options: options('settings.sea', ['standard', 'rich']), nextWave: nextWave('seaDetail') },
    { kind: 'choice', id: 'waterLook', label: t('settings.waterLook'), value: g.waterLook, options: options('settings.waterLook', ['classic', 'rich']) },
    ...(context.bigWaveLight && bigWaveLightFits(g, context.mediumLight) ? [{ kind: 'toggle' as const, id: 'bigWaveLight', label: t('settings.bigWaveLight'), value: g.bigWaveLight }] : []),
    // On every graphics level, since its help says which of them draw it.
    ...(context.boardWater ? [{ kind: 'toggle' as const, id: 'boardWater', label: t('settings.boardWater'), help: t('settings.boardWater.help'), value: g.boardWater }] : []),
    ...(context.newFoam ? [{ kind: 'toggle' as const, id: 'newFoam', label: t('settings.newFoam'), help: t('settings.newFoam.help'), value: g.newFoam, nextWave: true }] : []),
    ...(context.splash ? [{ kind: 'choice' as const, id: 'splash', label: t('settings.splash'), help: t('settings.splash.help'), value: splashFor(g, settings.detected), options: options('settings.splash', ['off', 'less', 'full']) }] : []),
    // The glow and colour grade, offered with the Rich look only.
    ...(g.waterLook === 'rich' ? [{ kind: 'toggle' as const, id: 'glow', label: t('settings.glow'), value: g.glow }] : []),
    // Its anti-aliasing, while the glow is on.
    ...(g.waterLook === 'rich' && g.glow
      ? [{ kind: 'choice' as const, id: 'glowAntialias', label: t('settings.glowAntialias'), help: t('settings.glowAntialias.help'), value: String(g.glowAntialias), options: options('settings.glowAntialias', ['2', '4']) }]
      : []),
    { kind: 'toggle', id: 'caustics', label: t('settings.caustics'), value: g.caustics },
    { kind: 'toggle', id: 'sprayMist', label: t('settings.sprayMist'), value: g.sprayMist },
    { kind: 'choice', id: 'particles', label: t('settings.particles'), help: t('settings.particles.help'), value: g.particles, options: options('settings.particles', ['low', 'medium', 'high']) },
    { kind: 'choice', id: 'oceanView', label: t('settings.oceanView'), value: g.oceanView, options: options('settings.ocean', ['near', 'far']) },
    { kind: 'choice', id: 'beachDetail', label: t('settings.beachDetail'), help: t('settings.beachDetail.help'),
      value: g.beachDetail, options: options('settings.preset', ['low', 'medium', 'high', 'ultra']) },
    { kind: 'choice', id: 'foam', label: t('settings.foam'), value: g.foam, options: options('settings.foam', ['simple', 'detailed']) },
  ];
}

function controlRows(settings: GameSettings, context: SettingsContext): Row[] {
  const { bindings, handedness, trimStick, stickResponse, deadzoneSteam, deadzoneGamepad } = settings.controls;
  const steam = context.steam ?? 'unsupported';
  const kind = context.padKind ?? 'standard';
  const deadzoneHelp = t('settings.deadzone.help');
  const rows: Row[] = [
    { kind: 'heading', id: 'steamHeading', label: t('settings.steam') },
    {
      kind: 'button', id: 'steamConnect', label: t('settings.steam.connection'), help: t('settings.steam.help'),
      action: t(steam === 'unsupported' ? 'settings.steam.unsupported' : steam === 'connected' ? 'settings.steam.connected' : 'settings.steam.connect'),
      disabled: steam !== 'disconnected',
    },
    { kind: 'heading', id: 'sticks', label: t('settings.sticks') },
    { kind: 'choice', id: 'trimStick', label: t('settings.trimStick'), help: t('settings.trimStick.help'), value: trimStick, options: options('settings.trimStick', ['right', 'left']) },
    { kind: 'choice', id: 'stickResponse', label: t('settings.stickResponse'), help: t('settings.stickResponse.help'), value: stickResponse, options: options('settings.stickResponse', ['linear', 'precise']) },
    { kind: 'slider', id: 'deadzoneSteam', label: t('settings.deadzoneSteam'), help: deadzoneHelp, value: deadzoneSteam, min: 0, max: MAX_DEADZONE, step: 0.01 },
    { kind: 'slider', id: 'deadzoneGamepad', label: t('settings.deadzoneGamepad'), help: deadzoneHelp, value: deadzoneGamepad, min: 0, max: MAX_DEADZONE, step: 0.01 },
    { kind: 'heading', id: 'buttons', label: t('settings.buttons') },
  ];
  for (const action of REBINDABLE) {
    if (action === 'frontPump' && !context.frontPump) continue;
    if (action === 'backFoot' && !context.backFoot) continue;
    if (action === 'record' && !context.record) continue;
    const keys = shownInputs(bindings, 'keyboard', action, context.backFoot ?? false) as (string | undefined)[];
    const buttons = shownInputs(bindings, 'gamepad', action, context.backFoot ?? false) as (number | undefined)[];
    const label = t(`action.${action}` as StringKey);
    // The standing actions (P9) say what they do, as the key card; the camera, its stick swing.
    const helpKey = action === 'popUp' && context.beachSit ? 'action.popUp.beach' : `action.${action}.help`;
    const help = helpKey in EN ? { help: t(helpKey as StringKey) } : {};
    for (const slot of [0, 1] as const) {
      const code = keys[slot];
      rows.push({ kind: 'binding', id: `bind:keyboard:${action}:${slot}`, label, ...help, device: 'keyboard', action, slot, value: code ? keyLabel(code) : '—' });
    }
    for (const slot of [0, 1] as const) {
      rows.push({ kind: 'binding', id: `bind:gamepad:${action}:${slot}`, label, ...help, device: 'gamepad', action, slot, value: buttonLabel(buttons[slot], kind) });
    }
  }
  rows.push({ kind: 'choice', id: 'handedness', label: t('settings.handedness'), value: handedness, options: options('settings.hand', ['right', 'left']) });
  return rows;
}

/** The rows of one Settings tab (plan P8). */
export function settingsModel(tab: SettingsTab, settings: GameSettings, context: SettingsContext): Row[] {
  if (tab === 'gameplay') {
    const g = settings.gameplay;
    return [
      { kind: 'choice', id: 'units', label: t('settings.units'), value: g.units, options: options('settings.units', ['metric', 'imperial']) },
      { kind: 'choice', id: 'surfScale', label: t('settings.surfScale'), value: g.surfScale, options: options('settings.surfScale', ['face', 'hawaiian']) },
      { kind: 'choice', id: 'defaultCamera', label: t('settings.defaultCamera'), value: g.defaultCamera, options: options('view', ['front', 'behind', 'side', 'overview']) },
      { kind: 'choice', id: 'touchControls', label: t('settings.touchControls'), value: g.touchControls, options: options('settings.touch', ['auto', 'on', 'off']) },
      { kind: 'choice', id: 'balanceMeter', label: t('settings.balanceMeter'), value: g.balanceMeter, options: options('settings.balanceMeter', ['practice', 'always', 'never']) },
      { kind: 'choice', id: 'breathMeter', label: t('settings.breathMeter'), value: g.breathMeter, options: options('settings.breathMeter', ['practice', 'always', 'never']) },
      { kind: 'choice', id: 'pocketReflex', label: t('settings.pocketReflex'), value: g.pocketReflex, options: options('settings.pocketReflex', ['practice', 'always', 'never']) },
      { kind: 'choice', id: 'stance', label: t('settings.stance'), value: g.stance, options: options('settings.stance', ['regular', 'goofy']) },
      ...(context.slowBoard ? [{ kind: 'toggle' as const, id: 'slowBoard', label: t('settings.slowBoard'), value: g.slowBoard }] : []),
      ...(context.quickHands ? [{ kind: 'choice' as const, id: 'quickHands', label: t('settings.quickHands'), value: g.quickHands ?? context.quickHands, options: options('settings.quickHands', ['off', 'on', 'late']) }] : []),
      ...(context.bodyMoves ? [{ kind: 'toggle' as const, id: 'bodyMoves', label: t('settings.bodyMoves'), value: g.bodyMoves }] : []),
      { kind: 'toggle', id: 'scoreRides', label: t('settings.scoreRides'), value: g.scoreRides },
      { kind: 'toggle', id: 'nameTags', label: t('settings.nameTags'), value: g.nameTags },
      { kind: 'toggle', id: 'stanceReadout', label: t('settings.stanceReadout'), value: g.stanceReadout },
      { kind: 'toggle', id: 'showTelemetry', label: t('settings.showTelemetry'), value: g.showTelemetry },
      ...(context.record === undefined ? [] : [{ kind: 'toggle' as const, id: 'recordRides', label: t('settings.recordRides'), help: t('settings.recordRides.help'), value: g.recordRides }]),
    ];
  }
  if (tab === 'graphics') return graphicsRows(settings, context);
  if (tab === 'controls') return controlRows(settings, context);
  if (tab === 'audio') {
    const a = settings.audio;
    return [
      { kind: 'slider', id: 'master', label: t('settings.master'), value: a.master, min: 0, max: 1, step: 0.05 },
      { kind: 'slider', id: 'music', label: t('settings.music'), value: a.music, min: 0, max: 1, step: 0.05 },
      ...(context.magazine ? [{ kind: 'toggle' as const, id: 'musicWhileSurfing', label: t('settings.musicWhileSurfing'), help: t('settings.musicWhileSurfing.help'), value: a.musicWhileSurfing }] : []),
      { kind: 'slider', id: 'sea', label: t('settings.sea'), value: a.sea, min: 0, max: 1, step: 0.05 },
      { kind: 'slider', id: 'board', label: t('settings.boardRider'), value: a.board, min: 0, max: 1, step: 0.05 },
      { kind: 'slider', id: 'ui', label: t('settings.interface'), value: a.ui, min: 0, max: 1, step: 0.05 },
      { kind: 'toggle', id: 'muteInBackground', label: t('settings.muteInBackground'), value: a.muteInBackground },
    ];
  }
  const a = settings.accessibility;
  return [
    { kind: 'toggle', id: 'reducedMotion', label: t('settings.reducedMotion'), value: a.reducedMotion },
    { kind: 'slider', id: 'uiScale', label: t('settings.uiScale'), value: a.uiScale, min: 0.9, max: 1.5, step: 0.05 },
    { kind: 'toggle', id: 'highContrastHud', label: t('settings.highContrastHud'), value: a.highContrastHud },
    { kind: 'toggle', id: 'monoAudio', label: t('settings.monoAudio'), value: a.monoAudio },
  ];
}

const GAMEPLAY = new Set(['units', 'surfScale', 'defaultCamera', 'touchControls', 'balanceMeter', 'breathMeter', 'pocketReflex', 'stance', 'slowBoard', 'quickHands', 'bodyMoves', 'scoreRides', 'nameTags', 'stanceReadout', 'showTelemetry', 'recordRides']);
const ACCESSIBILITY = new Set(['reducedMotion', 'uiScale', 'highContrastHud', 'monoAudio']);
const AUDIO = new Set(['master', 'music', 'musicWhileSurfing', 'sea', 'board', 'ui', 'muteInBackground']);
const CONTROLS = new Set(['handedness', 'trimStick', 'stickResponse', 'deadzoneSteam', 'deadzoneGamepad']);

/** The store update a row's new value makes, or undefined when refused (a reserved key) or not a setting (Re-detect). */
export function applyRow(settings: GameSettings, id: string, value: string | number | boolean, context: Pick<SettingsContext, 'backFoot' | 'padKind' | 'record'> = {}): { tab: SettingsTab; patch: object } | undefined {
  if (GAMEPLAY.has(id)) return { tab: 'gameplay', patch: { [id]: value } };
  if (ACCESSIBILITY.has(id)) return { tab: 'accessibility', patch: { [id]: value } };
  if (AUDIO.has(id)) return { tab: 'audio', patch: { [id]: value } };
  if (CONTROLS.has(id)) return { tab: 'controls', patch: { [id]: value } };
  if (id === 'preset') return { tab: 'graphics', patch: withPreset(settings.graphics, value as GraphicsPreset, settings.detected) };
  // The glow, the big-wave light and the water round the board are no preset's: they keep the preset.
  if (id === 'glow' || id === 'bigWaveLight' || id === 'boardWater' || id === 'newFoam') return { tab: 'graphics', patch: { [id]: value === true } };
  if (id === 'splash') return { tab: 'graphics', patch: { splash: value } };
  if (id === 'glowAntialias') return { tab: 'graphics', patch: { glowAntialias: Number(value) === 4 ? 4 : 2 } };
  if ((ADVANCED as readonly string[]).includes(id)) {
    const typed = id === 'frameLimit' && value !== 'screen' ? Number(value) : value;
    return { tab: 'graphics', patch: withAdvanced(settings.graphics, { [id]: typed }) };
  }
  const binding = /^bind:(keyboard|gamepad):(\w+):([01])$/.exec(id);
  if (binding) {
    const [, device, action, slot] = binding;
    const { bindings } = settings.controls, table = bindings[device as 'keyboard' | 'gamepad'], held: readonly (string | number)[] = table.record;
    // With the recording off its move isn't in the list: it gives up its key to any other, and gets none for it.
    const current = context.record ? bindings : { ...bindings, [device]: { ...table, record: held.filter((input) => input !== value) } };
    const next = rebind(current, device as 'keyboard' | 'gamepad', action as Action, Number(slot) as 0 | 1, value as string | number, context.backFoot, context.padKind);
    return next === current ? undefined : { tab: 'controls', patch: { bindings: next } };
  }
  return undefined;
}
