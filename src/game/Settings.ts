import type { RideView } from '../scene/SpectatorCamera';
import type { SurfScale } from '../ui/surfHeight';
import type { Units } from '../ui/units';
import type { WaterLook } from '../scene/water/waterLook';
import type { StanceName } from '../physics/riderPosture';
import { PARTICLE_LEVELS, type ParticleLevel } from '../wave/particleBudget';
import { ACTION_CONTEXT, ACTIONS, DEFAULT_BINDINGS, MAX_BUTTON, freeInputs, overlap, type Action, type Bindings } from './Bindings';
import { DEFAULT_STICK, MAX_DEADZONE, type StickSettings } from './Sticks';
import { DEFAULT_SURFER, sanitizeSurfer, type SurferSettings } from './SurferChoice';
import { PRESETS } from './Graphics';
import { cleanName } from '../net/protocol';
import { normalizeRoomCode } from '../net/roomCode';

/** The player's settings (plan P8): four tabs, the Auto benchmark's result, and one-off notices seen. */
export type SettingsTab = 'gameplay' | 'graphics' | 'controls' | 'audio' | 'accessibility';
export type ConcretePreset = 'low' | 'medium' | 'high' | 'ultra';
export type GraphicsPreset = 'auto' | ConcretePreset | 'custom';

export interface GameplaySettings {
  units: Units;
  /** How the surf's height reads (the wave-sizes spec): faces, or the Hawaiian scale. */
  surfScale: SurfScale;
  defaultCamera: RideView | 'overview';
  touchControls: 'auto' | 'on' | 'off';
  /** The balance meter (spec P9): on the Practice swell only, always, or never. */
  balanceMeter: 'practice' | 'always' | 'never';
  /** The breath meter after a wipeout (the wipeout spec, Part B), by the balance meter's rule. */
  breathMeter: 'practice' | 'always' | 'never';
  /** The pocket reflex (the riding-the-wave spec): with no weight held the rider trims to stay near the curl; Practice only, always, or never. */
  pocketReflex: 'practice' | 'always' | 'never';
  /** Regular (left foot forward) or Goofy (the stances spec); a change rides from the next ride. */
  stance: StanceName;
  /** `?slowBoard=square` only: on a slow board the surfer stands square to the water, or as without the switch; a change rides from the next ride. */
  slowBoard: boolean;
  /** `?quickHands=off|on|late` only: a quick hand turns the surfer quicker, or not (`late`: and a lost balance counts 0.3 s later); not said until the player chooses, and then what the address says; a change rides from the next ride. */
  quickHands?: 'off' | 'on' | 'late';
  /** `?bodyMoves=clips` only: the drawn surfer moves as the surfers in the owner's clips do, or as without the switch; a change is drawn at once. */
  bodyMoves: boolean;
  /** Score each ride 0–10 on the WSL criteria (spec P9), off unless the player wants it. */
  scoreRides: boolean;
  /** The frame rate and the speed over a ride; the dev tools' whole readout opens under them. */
  showTelemetry: boolean;
  /** A button over the ride, and a key, record it as a video file (the owner's wish of 2026-12-29); off, there is neither. */
  recordRides: boolean;
  /** Names over the other surfers online (spec N1). */
  nameTags: boolean;
  /** The stance readout while standing (the movement-flow spec): the height, weight and rotation asked for. */
  stanceReadout: boolean;
}

/** Online (spec N1): the name others see, and this player's token for each room they were in (the last ONLINE_ROOMS_KEPT). */
export interface OnlineSettings {
  name: string;
  tokens: Record<string, string>;
}

/** Rooms whose tokens are kept. */
export const ONLINE_ROOMS_KEPT = 10;

export interface AdvancedGraphics {
  /** 0.5–1.25 of the display's pixels. */
  renderScale: number;
  nativePixelDensity: boolean;
  frameLimit: 'screen' | 60 | 30;
  waterSimulation: 'auto' | 'fast' | 'accurate';
  beachDetail: ConcretePreset;
  seaDetail: 'standard' | 'rich';
  caustics: boolean;
  sprayMist: boolean;
  oceanView: 'near' | 'far';
  foam: 'simple' | 'detailed';
  /** G8: Classic (today's water, the light fallback) or Rich (detail, gloss, churn, lit mist). */
  waterLook: WaterLook;
  /** How many spray, mist, foam-ball and bubble particles the whitewater keeps; High is the game as it was. Visual only. */
  particles: ParticleLevel;
}

export interface GraphicsSettings extends AdvancedGraphics {
  preset: GraphicsPreset;
  /**
   * The glow and colour grade (the web-ocean plan, item 6): bloom of the brightest light and an AgX grade, on Rich
   * water only. An A/B the owner is judging, so no preset sets it and choosing one keeps it; off by default.
   */
  glow: boolean;
  /**
   * The glow's anti-aliasing: MSAA samples of its HDR scene target, 2× (the default, the owner's call 2026-10-22: about
   * +0.75 ms on the M1) or 4× (smoother edges, about +2.8 ms). Like the glow, no preset sets it.
   */
  glowAntialias: GlowAntialias;
  /**
   * `?waterMood=bold` only: the Canyon's Rich water, sky and sun under one low light, or as without the switch; a change is
   * drawn at once. No preset sets it.
   */
  bigWaveLight: boolean;
  /**
   * `?boardGroove=on` and `?boardDrops=on` only: the groove, the drops and the white line round the board on Rich water, or as
   * without the switches; a change is drawn at once. No preset sets it.
   */
  boardWater: boolean;
  /** `?foamEngine=on` only: the Canyon's foam as single pieces on Rich water, or as without the switch; a change comes with the next sea. No preset sets it. */
  newFoam: boolean;
  /**
   * `?boardSplash=engine` only: how much of the board's splash is thrown as single pieces of foam on the Canyon's Rich water; `off` is today's
   * spray, `auto` (nothing chosen yet) follows the graphics (`splashFor`); a change is drawn at once. No preset sets it.
   */
  splash: SplashSetting;
}

/** What the row "Splash" can hold: the three it offers, and `auto` until the player picks one. */
export const SPLASH_SETTINGS = ['auto', 'off', 'less', 'full'] as const;
export type SplashSetting = (typeof SPLASH_SETTINGS)[number];

/** The glow's MSAA sample counts the player can pick. */
export type GlowAntialias = 2 | 4;
export const GLOW_ANTIALIAS: readonly GlowAntialias[] = [2, 4];

export interface ControlSettings extends StickSettings {
  bindings: Bindings;
  handedness: 'right' | 'left';
  /**
   * Which default pad layout the bindings started from: 2 since C1 moved the hand to LB, 3 since duck-dive-l3 moved the
   * duck-dive to L3 and took the calls off the stick clicks, 4 since the snap stance put Snap on RB and the camera on R3.
   * An older save is migrated once.
   */
  padLayout: 4;
}

export interface AccessibilitySettings {
  reducedMotion: boolean;
  /** 0.9–1.5. */
  uiScale: number;
  highContrastHud: boolean;
  /** S1: down-mix positional sound to one channel, for single-ear listening. */
  monoAudio: boolean;
}

/** S1: the volumes of the Master bus and each bus under it, 0–1, and muting while the game is out of view. */
export interface AudioSettings {
  master: number;
  music: number;
  musicWhileSurfing: boolean;
  sea: number;
  board: number;
  ui: number;
  muteInBackground: boolean;
}

/** What the Auto benchmark found on this device's graphics adapter. */
export interface Detection {
  preset: ConcretePreset;
  water: 'fast' | 'accurate';
  lowPerformance: boolean;
  adapter: string;
  /** `?autoThirty=on`: the level holds only at this limit of pictures a second; absent, the level's own. */
  frameLimit?: 30;
  /** `?autoThirty=on`: the test that knows the limit of 30 was made to its end; without it that test is made once. */
  triedThirty?: true;
}

export interface GameSettings {
  gameplay: GameplaySettings;
  graphics: GraphicsSettings;
  controls: ControlSettings;
  audio: AudioSettings;
  accessibility: AccessibilitySettings;
  /** Who the player rides as, chosen on the Surf screen (G7 Part B). */
  surfer: SurferSettings;
  detected?: Detection;
  /** One-off notices seen; `steamController`: a Steam Controller has connected, so the menu's Connect button goes (spec C1); `slowSeaNotice`: this browser cannot run the sea at full speed (`?autoThirty=on`). */
  seen: { lowPerformanceNotice: boolean; steamController: boolean; slowSeaNotice?: boolean };
  online: OnlineSettings;
}

export const SETTINGS_KEY = 'breakline.settings.v1';

function copyBindings(bindings: Bindings): Bindings {
  const copy = (table: Record<Action, (string | number)[]>) =>
    Object.fromEntries(ACTIONS.map((action) => [action, [...table[action]]]));
  return { keyboard: copy(bindings.keyboard) as Bindings['keyboard'], gamepad: copy(bindings.gamepad) as Bindings['gamepad'] };
}

export function defaultSettings(prefersReducedMotion = false): GameSettings {
  return {
    gameplay: { units: 'metric', surfScale: 'face', defaultCamera: 'front', touchControls: 'auto', balanceMeter: 'practice', breathMeter: 'practice', pocketReflex: 'practice', stance: 'regular', slowBoard: true, bodyMoves: true, scoreRides: false, showTelemetry: false, recordRides: false, nameTags: true, stanceReadout: true },
    // The Medium preset's values (Graphics.PRESETS.medium; a test keeps the two equal).
    graphics: {
      preset: 'auto', ...PRESETS.medium, glow: false, glowAntialias: 2, bigWaveLight: true, boardWater: true, newFoam: true, splash: 'auto',
    },
    controls: { bindings: copyBindings(DEFAULT_BINDINGS), handedness: 'right', ...DEFAULT_STICK, padLayout: 4 },
    audio: { master: 1, music: 0.6, musicWhileSurfing: true, sea: 1, board: 1, ui: 1, muteInBackground: true },
    accessibility: { reducedMotion: prefersReducedMotion, uiScale: 1, highContrastHud: false, monoAudio: false },
    surfer: { ...DEFAULT_SURFER },
    seen: { lowPerformanceNotice: false, steamController: false },
    online: { name: '', tokens: {} },
  };
}

type Loose = Record<string, unknown>;

function record(value: unknown): Loose {
  return value !== null && typeof value === 'object' && !Array.isArray(value) ? value as Loose : {};
}

function oneOf<T>(value: unknown, allowed: readonly T[], fallback: T): T {
  return allowed.includes(value as T) ? value as T : fallback;
}

function flag(value: unknown, fallback: boolean): boolean {
  return typeof value === 'boolean' ? value : fallback;
}

function within(value: unknown, min: number, max: number, fallback: number): number {
  return typeof value === 'number' && Number.isFinite(value) && value >= min && value <= max ? value : fallback;
}

/**
 * Each pad layout's moves, by the layout they replaced: a save from before it still holds the old defaults unless the
 * player changed them. Layout 2 (C1): the hand off X (the party call only exists since N1). Layout 3 (duck-dive-l3,
 * 2026-10-31): the duck-dive from LT to L3, the left and right calls off the stick clicks (keys only by default).
 * Layout 4 (the snap stance, 2026-11-03): the camera from RB to R3, which frees RB for Snap (an action new to the save,
 * given its defaults below where they are free).
 */
const LEGACY_PAD_DEFAULTS: readonly { layout: number; old: Partial<Record<Action, number[]>> }[] = [
  { layout: 2, old: { hand: [2], popUp: [0], callParty: [4] } },
  { layout: 3, old: { duckDive: [6, 13], callLeft: [10], callRight: [11] } },
  { layout: 4, old: { camera: [5] } },
];

function sanitizeBindings(raw: unknown, defaults: Bindings, layout: number): Bindings {
  const source = record(raw);
  const keyboard = record(source.keyboard);
  const gamepad = record(source.gamepad);
  const validKeys = (value: unknown): value is string[] => Array.isArray(value) && value.length >= 1 && value.length <= 2
    && value.every((code) => typeof code === 'string' && code.length > 0);
  const validButtons = (value: unknown): value is number[] => Array.isArray(value) && value.length >= 1 && value.length <= 2
    && value.every((button) => Number.isInteger(button) && button >= 0 && button <= MAX_BUTTON);
  const result = copyBindings(defaults);
  const defaulted: { device: 'keyboard' | 'gamepad'; action: Action }[] = [];
  for (const action of ACTIONS) {
    if (action === 'pause') continue;
    if (validKeys(keyboard[action])) result.keyboard[action] = [...keyboard[action]];
    else defaulted.push({ device: 'keyboard', action });
    if (validButtons(gamepad[action])) result.gamepad[action] = [...gamepad[action]];
    else defaulted.push({ device: 'gamepad', action });
  }
  // Each layout the save predates, in turn: C1 moved the hand to LB, the party call to X and added the grips; duck-dive-l3
  // moved the duck-dive to L3 and the left and right calls off the stick clicks. The actions a save still holds on a
  // layout's old defaults move together, as one layout, unless that would leave a button with two actions (the player
  // rebound around them).
  for (const { layout: next, old } of LEGACY_PAD_DEFAULTS) {
    if (layout >= next) continue;
    const moved = (Object.entries(old) as [Action, number[]][])
      .filter(([action, buttons]) => result.gamepad[action].join() === buttons.join())
      .map(([action]) => action);
    const after = { ...result.gamepad };
    for (const action of moved) after[action] = [...defaults.gamepad[action]];
    // (Actions live in different contexts may share a button: the duck-dive and trim back on the D-pad's down.)
    const clash = moved.some((action) => after[action].some((button) => ACTIONS.some((other) => other !== action && overlap(action, other) && after[other].includes(button))));
    if (!clash) result.gamepad = after;
  }
  // An action the save lacks (one added since, like Compress) takes its defaults only where the player's own bindings
  // leave them free, so no input does two things at once; with none free it waits unbound. After C1's move, whose
  // layout frees X for the party call.
  for (const { device, action } of defaulted) {
    const free = freeInputs(result, device, action);
    if (device === 'keyboard') result.keyboard[action] = free as string[];
    else result.gamepad[action] = free as number[];
  }
  // The old swap could leave the second holder on an always action's input.
  const always = ACTIONS.filter((action) => ACTION_CONTEXT[action] === 'always');
  for (const device of ['keyboard', 'gamepad'] as const) {
    const table: Record<Action, (string | number)[]> = result[device], usual: Record<Action, (string | number)[]> = defaults[device];
    for (const action of ACTIONS) {
      if (ACTION_CONTEXT[action] === 'always') continue;
      const owners = always.filter((other) => overlap(action, other) && table[other].some((input) => table[action].includes(input)));
      if (!owners.length) continue;
      table[action] = table[action].filter((input) => !owners.some((owner) => table[owner].includes(input)));
      if (table[action].length) continue;
      // Try its own default, then the one the swap gave away (R for Retry on Space), then any spare input.
      const spare = device === 'keyboard'
        ? [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'].map((letter) => 'Key' + letter).concat(Array.from({ length: 12 }, (_, i) => 'F' + (i + 1)))
        : Array.from({ length: MAX_BUTTON + 1 }, (_, i) => i);
      const choices = [...usual[action], ...owners.flatMap((owner) => usual[owner]), ...spare];
      // Exhaust the standard buttons, even second slots, before relying on Home or a grip.
      const standard = (input: string | number) => typeof input === 'string' || input < 16;
      const groups = device === 'keyboard' ? [choices] : [choices.filter(standard), choices.filter((input) => !standard(input))];
      const donors = ACTIONS.filter((other) => other !== 'backFoot' && !owners.includes(other) && table[other].length === 2);
      donors.sort((a, b) => choices.indexOf(table[a][1]) - choices.indexOf(table[b][1]));
      // On a full pad the winner's second button may be the only one the move can use.
      if (device === 'gamepad') donors.push(...owners.filter((owner) => table[owner].length === 2 && standard(table[owner][1])));
      for (const group of groups) {
        table[action] = freeInputs(result, device, action, group).slice(0, 1);
        if (table[action].length) break;
        for (const other of donors) {
          const [first, second] = table[other];
          if (device === 'gamepad' && !group.includes(second)) continue;
          table[other] = [first];
          table[action] = freeInputs(result, device, action, [second]);
          if (table[action].length) break;
          table[other] = [first, second];
        }
        if (table[action].length) break;
      }
    }
  }
  return result;
}

function sanitizeDetection(raw: unknown): Detection | undefined {
  const value = record(raw);
  if (!['low', 'medium', 'high', 'ultra'].includes(value.preset as string)) return undefined;
  if (!['fast', 'accurate'].includes(value.water as string)) return undefined;
  if (typeof value.lowPerformance !== 'boolean' || typeof value.adapter !== 'string') return undefined;
  return {
    preset: value.preset as ConcretePreset, water: value.water as Detection['water'], lowPerformance: value.lowPerformance, adapter: value.adapter,
    ...(value.frameLimit === 30 ? { frameLimit: 30 as const } : {}), ...(value.triedThirty === true ? { triedThirty: true as const } : {}),
  };
}

/** Every field checked against its allowed values; anything invalid falls back to its default, one field at a time. */
export function sanitizeSettings(raw: unknown, defaults: GameSettings): GameSettings {
  const source = record(raw);
  const gameplay = record(source.gameplay);
  const graphics = record(source.graphics);
  const controls = record(source.controls);
  const accessibility = record(source.accessibility);
  const audio = record(source.audio);
  const seen = record(source.seen);
  const g = defaults.graphics;
  const detected = sanitizeDetection(source.detected);
  const preset = oneOf(graphics.preset, ['auto', 'low', 'medium', 'high', 'ultra', 'custom'] as const, g.preset);
  // Presets now leave GPU time for the 60 Hz water solver. Manual display limits use Custom.
  const frameLimit = preset !== 'custom' && graphics.frameLimit === 'screen'
    ? 60 : oneOf(graphics.frameLimit, ['screen', 60, 30] as const, g.frameLimit);
  // A save from before G8 has no water look: take its preset's, so a Low player stays on the light Classic water
  // (a Custom one takes the benchmark's, so a machine rated Low stays there too).
  const presetLook = preset === 'custom'
    ? (detected?.preset === 'low' ? PRESETS.low.waterLook : g.waterLook)
    : PRESETS[preset === 'auto' ? detected?.preset ?? 'medium' : preset].waterLook;
  // A save from before the Particles setting takes its preset's the same way.
  const presetParticles = preset === 'custom'
    ? (detected?.preset === 'low' ? PRESETS.low.particles : g.particles)
    : PRESETS[preset === 'auto' ? detected?.preset ?? 'medium' : preset].particles;
  return {
    gameplay: {
      units: oneOf(gameplay.units, ['metric', 'imperial'] as const, defaults.gameplay.units),
      surfScale: oneOf(gameplay.surfScale, ['face', 'hawaiian'] as const, defaults.gameplay.surfScale),
      defaultCamera: oneOf(gameplay.defaultCamera, ['front', 'behind', 'side', 'overview'] as const, defaults.gameplay.defaultCamera),
      touchControls: oneOf(gameplay.touchControls, ['auto', 'on', 'off'] as const, defaults.gameplay.touchControls),
      balanceMeter: oneOf(gameplay.balanceMeter, ['practice', 'always', 'never'] as const, defaults.gameplay.balanceMeter),
      breathMeter: oneOf(gameplay.breathMeter, ['practice', 'always', 'never'] as const, defaults.gameplay.breathMeter),
      pocketReflex: oneOf(gameplay.pocketReflex, ['practice', 'always', 'never'] as const, defaults.gameplay.pocketReflex),
      stance: oneOf(gameplay.stance, ['regular', 'goofy'] as const, defaults.gameplay.stance),
      slowBoard: flag(gameplay.slowBoard, defaults.gameplay.slowBoard),
      ...(['off', 'on', 'late'].includes(gameplay.quickHands as string) ? { quickHands: gameplay.quickHands as GameplaySettings['quickHands'] } : {}),
      bodyMoves: flag(gameplay.bodyMoves, defaults.gameplay.bodyMoves),
      scoreRides: flag(gameplay.scoreRides, defaults.gameplay.scoreRides),
      showTelemetry: flag(gameplay.showTelemetry, defaults.gameplay.showTelemetry),
      recordRides: flag(gameplay.recordRides, defaults.gameplay.recordRides),
      nameTags: flag(gameplay.nameTags, defaults.gameplay.nameTags),
      stanceReadout: flag(gameplay.stanceReadout, defaults.gameplay.stanceReadout),
    },
    graphics: {
      preset,
      renderScale: within(graphics.renderScale, 0.5, 1.25, g.renderScale),
      nativePixelDensity: flag(graphics.nativePixelDensity, g.nativePixelDensity),
      frameLimit,
      waterSimulation: oneOf(graphics.waterSimulation, ['auto', 'fast', 'accurate'] as const, g.waterSimulation),
      beachDetail: oneOf(graphics.beachDetail, ['low', 'medium', 'high', 'ultra'] as const,
        preset === 'auto' || preset === 'custom' ? detected?.preset ?? 'medium' : preset),
      seaDetail: oneOf(graphics.seaDetail, ['standard', 'rich'] as const, g.seaDetail),
      caustics: flag(graphics.caustics, g.caustics),
      sprayMist: flag(graphics.sprayMist, g.sprayMist),
      oceanView: oneOf(graphics.oceanView, ['near', 'far'] as const, g.oceanView),
      foam: oneOf(graphics.foam, ['simple', 'detailed'] as const, g.foam),
      waterLook: oneOf(graphics.waterLook, ['classic', 'rich'] as const, presetLook),
      particles: oneOf(graphics.particles, PARTICLE_LEVELS, presetParticles),
      glow: flag(graphics.glow, g.glow),
      glowAntialias: oneOf(graphics.glowAntialias, GLOW_ANTIALIAS, g.glowAntialias),
      bigWaveLight: flag(graphics.bigWaveLight, g.bigWaveLight),
      boardWater: flag(graphics.boardWater, g.boardWater),
      newFoam: flag(graphics.newFoam, g.newFoam),
      splash: oneOf(graphics.splash, SPLASH_SETTINGS, g.splash),
    },
    controls: {
      bindings: sanitizeBindings(controls.bindings, defaults.controls.bindings, typeof controls.padLayout === 'number' ? controls.padLayout : 1),
      handedness: oneOf(controls.handedness, ['right', 'left'] as const, defaults.controls.handedness),
      trimStick: oneOf(controls.trimStick, ['right', 'left'] as const, defaults.controls.trimStick),
      stickResponse: oneOf(controls.stickResponse, ['linear', 'precise'] as const, defaults.controls.stickResponse),
      deadzoneSteam: within(controls.deadzoneSteam, 0, MAX_DEADZONE, defaults.controls.deadzoneSteam),
      deadzoneGamepad: within(controls.deadzoneGamepad, 0, MAX_DEADZONE, defaults.controls.deadzoneGamepad),
      padLayout: 4,
    },
    audio: {
      master: within(audio.master, 0, 1, defaults.audio.master),
      music: within(audio.music, 0, 1, defaults.audio.music),
      musicWhileSurfing: flag(audio.musicWhileSurfing, defaults.audio.musicWhileSurfing),
      sea: within(audio.sea, 0, 1, defaults.audio.sea),
      board: within(audio.board, 0, 1, defaults.audio.board),
      ui: within(audio.ui, 0, 1, defaults.audio.ui),
      muteInBackground: flag(audio.muteInBackground, defaults.audio.muteInBackground),
    },
    accessibility: {
      reducedMotion: flag(accessibility.reducedMotion, defaults.accessibility.reducedMotion),
      uiScale: within(accessibility.uiScale, 0.9, 1.5, defaults.accessibility.uiScale),
      highContrastHud: flag(accessibility.highContrastHud, defaults.accessibility.highContrastHud),
      monoAudio: flag(accessibility.monoAudio, defaults.accessibility.monoAudio),
    },
    surfer: sanitizeSurfer(source.surfer, defaults.surfer),
    ...(detected ? { detected } : {}),
    seen: {
      lowPerformanceNotice: flag(seen.lowPerformanceNotice, defaults.seen.lowPerformanceNotice),
      steamController: flag(seen.steamController, defaults.seen.steamController),
      ...(seen.slowSeaNotice === true ? { slowSeaNotice: true } : {}),
    },
    online: sanitizeOnline(source.online, defaults.online),
  };
}

/** A clean name (or none) and the well-formed room tokens, the last ONLINE_ROOMS_KEPT. */
function sanitizeOnline(raw: unknown, defaults: OnlineSettings): OnlineSettings {
  const online = record(raw);
  const tokens = Object.entries(record(online.tokens))
    .filter(([code, token]) => normalizeRoomCode(code) === code && typeof token === 'string' && /^[0-9a-f]{32}$/.test(token))
    .slice(-ONLINE_ROOMS_KEPT);
  return { name: cleanName(online.name) ?? defaults.name, tokens: Object.fromEntries(tokens) as Record<string, string> };
}

export type SettingsChange = SettingsTab | 'surfer' | 'detected' | 'seen' | 'online';
type Listener = (settings: GameSettings, change: SettingsChange) => void;
type SettingsStorage = Pick<Storage, 'getItem' | 'setItem'>;

/** The settings in memory, saved on every change; a missing or failing storage only loses persistence. */
export class SettingsStore {
  private current: GameSettings;
  private readonly listeners = new Set<Listener>();

  constructor(private readonly storage?: SettingsStorage, private readonly defaults: GameSettings = defaultSettings()) {
    let raw: unknown;
    try {
      raw = JSON.parse(storage?.getItem(SETTINGS_KEY) ?? 'null');
    } catch {
      raw = null;
    }
    this.current = sanitizeSettings(raw, defaults);
  }

  get value(): Readonly<GameSettings> {
    return this.current;
  }

  update<K extends SettingsTab>(tab: K, patch: Partial<GameSettings[K]>): void {
    this.commit({ ...this.current, [tab]: { ...this.current[tab], ...patch } }, tab);
  }

  resetTab(tab: SettingsTab): void {
    this.commit({ ...this.current, [tab]: this.defaults[tab] }, tab);
  }

  /** The name others see online (cleaned; empty when nothing is left). */
  setOnlineName(name: string): void {
    this.commit({ ...this.current, online: { ...this.current.online, name: cleanName(name) ?? '' } }, 'online');
  }

  /** This player's token for a room, so a rejoin keeps their place (a creator stays the creator); the oldest beyond ONLINE_ROOMS_KEPT go. */
  rememberRoom(code: string, token: string): void {
    const { [code]: _previous, ...others } = this.current.online.tokens;
    const tokens = Object.fromEntries([...Object.entries(others), [code, token]].slice(-ONLINE_ROOMS_KEPT));
    this.commit({ ...this.current, online: { ...this.current.online, tokens } }, 'online');
  }

  setSurfer(patch: Partial<SurferSettings>): void {
    this.commit({ ...this.current, surfer: { ...this.current.surfer, ...patch } }, 'surfer');
  }

  setDetected(detection: Detection | undefined): void {
    const { detected: _previous, ...rest } = this.current;
    this.commit(detection ? { ...rest, detected: detection } : rest, 'detected');
  }

  markSeen(key: keyof GameSettings['seen']): void {
    this.commit({ ...this.current, seen: { ...this.current.seen, [key]: true } }, 'seen');
  }

  subscribe(listener: Listener): () => void {
    this.listeners.add(listener);
    return () => { this.listeners.delete(listener); };
  }

  private commit(next: GameSettings, change: SettingsChange): void {
    this.current = sanitizeSettings(next, this.defaults);
    try {
      this.storage?.setItem(SETTINGS_KEY, JSON.stringify(this.current));
    } catch {
      // Storage may be unavailable or full; the settings still apply for this visit.
    }
    for (const listener of this.listeners) listener(this.current, change);
  }
}
