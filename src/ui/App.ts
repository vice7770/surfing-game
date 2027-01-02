import { buttonLabel, keyLabel, shownInputs, type Action } from '../game/Bindings';
import type { Controls } from '../game/Controls';
import type { SteamControllerDriver } from '../game/steam/SteamControllerDriver';
import { stickOf } from '../game/Sticks';
import { AutoBenchmark, PRESETS, adapterName, bigWaveLightFits, needsDetection, splashFor, withPreset } from '../game/Graphics';
import { Logbook } from '../game/Logbook';
import type { PerfLog } from '../game/PerfLog';
import { RideTracker, type RideFrame, type RideResult } from '../game/RideTracker';
import type { Detection, SettingsStore } from '../game/Settings';
import { autoThirtySwitch } from '../game/autoThirty';
import { DEFAULT_CONDITIONS, rideSwell, surfForecastText, type SurfConditions, type SwellSize, type TimeOfDay } from '../game/SurfConditions';
import { surferHeight } from '../game/SurferChoice';
import type { SurfReading } from '../wave/SurfMeter';
import { describeSurf, type SurfWords } from './surfHeight';
import type { RideView } from '../scene/SpectatorCamera';
import { DEV_TOOLS } from '../devTools';
import type { SpotName } from '../wave/Bathymetry';
import type { SurfZoneStatus } from '../wave/SurfZoneRunner';
import type { ReadoutRow } from '../wave/SwellReadout';
import { applyAccessibility } from './accessibility';
import { mediaKeys } from '../audio/MenuMusic';
import { GameSound } from '../audio/GameSound';
import type { ListenerPose } from '../audio/AudioEngine';
import type { SoundFrame } from '../audio/soundMapping';
import { FrameRate } from './FrameRate';
import { TelemetryPanel, telemetryRows } from './TelemetryPanel';
import packageJson from '../../package.json';
import { el } from './dom';
import { localStore } from './localStore';
import { createLogbookScreen, logbookModel } from './LogbookScreen';
import { createSettingsScreen, type SettingsScreenOptions } from './SettingsScreen';
import { MainMenu, refreshSoundToggles, steamStrip } from './MainMenu';
import { MenuInput } from './MenuInput';
import { createLessonPauseMenu, createOnlinePauseMenu, createPauseMenu, createScenePauseMenu } from './PauseMenu';
import { LessonFlow, type FlowState } from '../game/school/lessonFlow';
import { LESSONS, lessonById, type Lesson } from '../game/school/lessons';
import { SchoolProgress } from '../game/school/schoolProgress';
import { createSchoolScreen } from './SchoolScreen';
import { createHowTo, createLessonCard, createPassCard } from './LessonCard';
import { lessonCardModel, lessonHud, schoolListModel, type ActionLabel } from './schoolModel';
import type { WaveLabScreen } from './WaveLabScreen';
import { LabStore, type WaveLabSettings } from '../game/waveLab/labSettings';
import type { FlyInput, JumpPoint } from '../game/waveLab/FlyInput';
import type { LabClock } from '../game/waveLab/labClock';
import type { WaveInfo } from '../game/waveLab/waveInfo';
import type { WaterLook } from '../scene/water/waterLook';
import { formatSpeed, type Units } from './units';
import type { LessonStart } from '../game/school/lessonWave';
import type { FlowFrame } from '../game/school/lessonFlow';
import { OnlineHud, PlayersPanel, onlineHudModel, playersModel } from './OnlineHud';
import { roomLink } from '../net/roomCode';
import type { CallId } from '../net/protocol';
import { createRideEndCard, endCardModel, showsEndCard } from './RideEndCard';
import { bestTwo, scoreRide } from '../game/waveScore';
import { HintBook, HintCoach, offersHint, type HintId } from '../game/hints';
import type { PromptKeys } from './ridePrompt';
import { RideHud, showsBalanceMeter, showsBreathMeter } from './RideHud';
import { ScreenStack, type ScreenId } from './ScreenStack';
import { EN, t, type StringKey } from './strings';
import { createSurfScreen, type SurfChoice } from './SurfScreen';
import { createBeachScreen } from './BeachScreen';
import { createSurferCard, type SurferCard } from './SurferCard';
import type * as GameScreens from './gameScreens';
import { MenuFilm, behindMenu, type BehindMenu } from './behindMenu';
import { oncePerFlight } from './oncePerFlight';
import { keepChoice, lastChoice } from '../game/lastChoice';
import { GameWay, wake, type FirstFiles, type WhyNot } from './gameWay';
import { webGpuAvailable } from '../game/physicalSettings';
import { rowSwitches } from './rowSwitches';
import { Magazine } from './magazine/Magazine';
import { createWavePage } from './magazine/WavePage';
import { createSurferPage, SURFER_ANGLE, SURFER_FILL } from './magazine/SurferPage';
import { fetchExtras } from './magazine/extras';
import { createSettingsPage } from './magazine/SettingsPage';
import { createHowToPage, createLessonPage, createPassPage, createSchoolPage } from './magazine/SchoolPage';
import { createLessonPausePage, createPausePage, createScenePausePage } from './magazine/PausePage';
import { createLogbookPage } from './magazine/LogbookPage';
import { createOnlinePage } from './magazine/OnlinePage';
import { gamePlayer, songLine } from './songLine';
import { recordButton } from './recordButton';
import { RideVideo, type Ending } from '../capture/RideVideo';
import { videoType } from '../capture/videoType';
import { onlineUrl } from '../net/NetClient';
import type { OnlineController, OnlineIntent } from '../net/OnlineController';
import type { OnlinePhase } from '../game/OnlinePlay';
import { DEFAULT_ROOM_SETTINGS, MAX_BOTS, type Refusal } from '../net/protocol';
import { roomCodeFromSearch } from '../net/roomCode';
import { devFlag, devParam, gameSearch } from '../devTools';
import { createMultiplayerScreen, type MultiplayerHandlers, type MultiplayerState } from './MultiplayerScreen';

/** The Wave Lab as the menus drive it (spec L1; implemented in main.ts). */
export interface LabHost {
  /** Build the lab's sea (no rider) and fly over it; false when superseded. */
  enter(settings: WaveLabSettings): Promise<boolean>;
  /** Rebuild the sea with new settings (or a new seed), keeping the camera where it is. */
  apply(settings: WaveLabSettings, newSea: boolean): Promise<boolean>;
  setLight(sun: { sunHeight: number; sunDirection: number }): void;
  setWaterLook(look: WaterLook): void;
  leave(): void;
  readonly input: FlyInput;
  readonly clock: LabClock;
  readonly following: boolean;
  toggleFollow(): boolean;
  jump(point: JumpPoint): void;
  info(units: Units, words?: Omit<SurfWords, 'units'>): WaveInfo | undefined;
  /** The dev tools' physics readout. */
  readonly readout: ReadoutRow[];
  /** H or X (hide the interface) and Esc or Start (the pause menu), as the lab's input reports them. */
  onAction?: (action: 'hide' | 'menu') => void;
}

/** The Surf School as the menus drive it (spec L2; implemented in main.ts). */
export interface SchoolHost {
  /**
   * Build the lesson sea from its recording for `start`, the rider placed, in `camera`; false when superseded;
   * throws when the wave will not load. `freePractice` rides with the pocket reflex as its setting says; a lesson never does.
   */
  enter(start: LessonStart, camera: RideView, freePractice: boolean): Promise<boolean>;
  /** The same wave again from `start`'s recording, the rider placed; with a `view` the picture is cut to them in it ('kept': in the one it has). */
  restart(start: LessonStart, view?: RideView | 'kept'): Promise<void>;
  /** Slow motion at 0.5× (a pause-menu toggle). */
  setSlowMotion(on: boolean): void;
  readonly slowMotion: boolean;
  /** This frame of the attempt, as the lesson's goal and flow read it; none without a rider. */
  frame(): FlowFrame | undefined;
  /** The recording is not yet the reference wave (a dev note). */
  readonly provisional: boolean;
  leave(): void;
}

/** What the menus ask of the game (implemented by `SurfGame` in main.ts). */
export interface GameHost {
  /** The menus' own parts that stand on the sea's code or on three.js: they come with the game. */
  readonly screens: typeof GameScreens;
  /** The files the first ride waits for, once they are known: when all are here, the buttons that need the game wake. */
  readonly firstFiles: FirstFiles | undefined;
  /** Set by the menus: once a picture, with the time since the last, ms. */
  onFrame?: (intervalMs: number, status?: SurfZoneStatus) => void;
  /** Set by the menus while a ride is recorded: right after a picture is drawn, while it still stands in the canvas. */
  onPicture?: () => void;
  readonly lab: LabHost;
  readonly school: SchoolHost;
  readonly canvas: HTMLCanvasElement;
  readonly gl: WebGLRenderingContext | WebGL2RenderingContext;
  /** Whether the menu's waves are running (not spinning up, not a still frame). */
  readonly backdropRunning: boolean;
  /** Sea seconds of one step of the worker. */
  readonly seaStep?: number;
  /** The menu's test runs, so the guards that would shrink the picture on trial rest: the picture guard, with `?autoThirty=on` the sea guard too. */
  setTesting?(testing: boolean): void;
  /** In that test: the card's time for the last picture it finished, ms, once. */
  takePictureMs?(): number | undefined;
  /** The menu's waves, in the light of `time`. */
  showBackdrop(spot: SpotName, time: TimeOfDay): Promise<boolean>;
  /**
   * Makes the sea and fetches the sky of a ride still to come: that ride, asked for with the same words, begins on it at once. With its `camera` the whole
   * scene is set up as well, in place of the one the game shows: only while the page shows none of it.
   */
  prepareRide(spot: SpotName, conditions: SurfConditions, seed: number, camera?: RideView | 'overview'): Promise<boolean>;
  startSurf(spot: SpotName, conditions: SurfConditions, seed: number, camera: RideView | 'overview'): Promise<boolean>;
  startBeach(conditions: SurfConditions, seed: number): Promise<boolean>;
  readonly rideStatus: SurfZoneStatus['ride'] | undefined;
  /** The running sea has broken down: it stands still for good, until another is begun. */
  readonly seaBroke?: boolean;
  /** Whether the running ride is the new surfer (`?rider=new`; never online): the balance bar's rule and tick. */
  readonly newRider?: boolean;
  /** Whether the press of the back foot is live on the running ride (`?backFoot=press`). */
  readonly backFootLive?: boolean;
  /** Whether a hand in the face throws the surfer on the running wave (the pool's new tube): its hint stays away. */
  readonly handThrows?: boolean;
  readonly rideFrame: RideFrame | undefined;
  readonly viewName: string;
  setPaused(paused: boolean): void;
  /** The loading card covers the whole screen: nothing drawn or stepped would show (the next sea spins up alone). */
  setCovered(covered: boolean): void;
  /** The graphics context is gone for the rest of this page. */
  stop(): void;
  cycleView(): void;
  quickRetry(): void;
  setReducedMotion(reduced: boolean): void;
  readonly readout: ReadoutRow[];
  /** Pictures drawn so far; a frame of the page may leave its picture out (`PictureHold`). */
  readonly picturesDrawn: number;
  /** A picture's size as the player set it, whatever the sea guard makes of it for a while. */
  readonly pictureSize: [width: number, height: number];
  /** Sound (S1): the surf zone's report for this frame, and the camera as the listener. */
  soundFrame(dt: number, paused: boolean): SoundFrame | undefined;
  readonly listenerPose: ListenerPose;
  /** Online (N1): ride a room's sea with the others in it; false when superseded. */
  startOnline(controller: OnlineController, camera: RideView | 'overview'): Promise<boolean>;
  leaveOnline(): void;
  /** Online play's phase and a respawn's countdown, while online. */
  readonly onlineState: { phase: OnlinePhase; behind?: number; respawnIn?: number } | undefined;
}

/** Waiting this long for a room's welcome, ms, the server counts as unreachable. */
const WELCOME_TIMEOUT_MS = 10_000;
/** After the welcome, wait at most this long for the first clock reading, ms. */
const CLOCK_WAIT_MS = 3000;

/** A choice on the Surf screen rests this long before its sea is made, ms: the player may still be going through them. */
const PREPARE_AFTER_MS = 600;

/** The menu's waves, once broken, are made anew by themselves this often at most, ms. */
const MEND_EVERY_MS = 60_000;

/** Frames skipped after the menu's waves start, before the benchmark counts (shaders compile, caches fill). */
const BENCHMARK_WARMUP_FRAMES = 30;

/**
 * The game's screens (plan P8): which one shows, the way back, and the calls into
 * the game. `#app[data-screen]` is the current screen and `#app[data-base]` the
 * scene under it, which the stylesheets key off.
 */
export class App {
  private readonly stack: ScreenStack;
  private readonly root = document.getElementById('app')!;
  private readonly ui = document.getElementById('ui')!;
  private readonly menuInput: MenuInput;
  /** The scene the game shows now: the menu's waves, a ride, the Wave Lab, a lesson, or the dev tools' bare stage. */
  private scene?: 'backdrop' | 'ride' | 'beach' | 'wavelab' | 'lesson' | 'stage';
  private backdropSpot?: SpotName;
  /** The menu's own waves are up (not the ride or Wave Lab it replaced, still running while they spin up). */
  private backdropReady = false;
  /** From when on the menu's waves may be made anew if they break down. */
  private mendFrom = 0;
  /** The line of a stopped sea stands (`halted`). */
  private haltShown = false;
  /** The card of the player's surfer on the screen now shown. */
  private surfer?: SurferCard;
  /** Undo for the screen now shown (the Settings screen's store subscription). */
  private disposeScreen?: () => void;
  /** The game, once it has come (`attach`). The menus stand and work before. */
  private host?: GameHost;
  /** Settled with it, or failed when it can't come: what needs the game waits for this. */
  private readonly arrival: Promise<GameHost>;
  private arrived!: { here(game: GameHost): void; never(why: unknown): void };
  /** The graphics card's name, once the game has asked it. */
  private adapter = '';
  private benchmark?: AutoBenchmark;
  /** `?autoThirty=on`. */
  private readonly autoThirty = autoThirtySwitch();
  /** The saved result the running test replaces: it comes back when the menu is left before the test has one of its own. */
  private earlier?: Detection;
  /** `?autoThirty=on`: whether the browser has a card for the sea, once asked and answered; and whether a slow sea has been told. */
  private card?: boolean;
  private cardAsked = false;
  private slowSeaTold = false;
  private warmup = 0;
  private notice?: HTMLElement;
  /** The main menu, taken over from the page (index.html) where it stands. */
  private readonly mainMenu = new MainMenu(this.ui.querySelector<HTMLElement>('.screen-menu')!, {
    open: {
      surf: () => this.go('surf'),
      school: () => this.go('school'),
      waveLab: () => void this.enterWaveLab(),
      multiplayer: () => this.go('multiplayer'),
      logbook: () => this.go('logbook'),
      settings: () => this.go('settings'),
    },
    sound: () => this.toggleMute(),
    steam: () => void this.steam?.request(),
  });
  /** The game's way here: the quiet line of the page, and the buttons that sleep until it is ready. */
  private readonly way = new GameWay({
    answers: () => fetch(location.href, { cache: 'no-store' }).then(({ ok }) => ok, () => false),
    reload: () => location.reload(),
    now: () => performance.now(),
    changed: () => this.wayChanged(),
  });
  private readonly line = document.getElementById('game-line')!;
  private readonly controllerStatus = el('span', { class: 'controller-status', attrs: { role: 'status', hidden: '' }, text: t('surf.dualsense') });
  private readonly loading = document.getElementById('loading')!;
  private readonly loadingText = document.getElementById('loading-text');
  private surfChoice: SurfChoice = lastChoice(localStore());
  /** The newest round of what is made ready behind the menus; an older one ends at its next step. */
  private preparing?: symbol;
  private prepareTimer?: ReturnType<typeof setTimeout>;
  /** The menus as a surf magazine (`menuLook=magazine`), when the page has that look. */
  private readonly magazine?: Magazine;
  /** What stands behind the menus, and the film for it. */
  private readonly behind: BehindMenu;
  private readonly film: { readonly running: boolean; show(runs: boolean, still: boolean, menu: boolean): void };
  /** The first ride has been made ready, as far as its files had come. */
  private prepared = false;
  /** Behind a still the film may be fetched as soon as the first ride is ready. */
  private rested = false;
  /** The running sea's measured surf, for the pause card (the wave-sizes spec). */
  private surf?: SurfReading;
  /** The current wave's seed: Replay keeps it, New wave moves on. */
  private seed = 1 + Math.floor(Math.random() * 9999);
  private readonly rideHud: RideHud;
  private readonly tracker = new RideTracker();
  private readonly logbook = new Logbook(localStore());
  private endCard?: HTMLElement;
  /** One-time hints for the riding mechanics (P9). */
  private readonly hintBook = new HintBook(localStore());
  private readonly coach = new HintCoach(this.hintBook);
  /**
   * The Surf School (L2): lessons passed; the lesson (or Free Practice) under way
   * and its start; what covers the wave (the card, the pass card or How to…);
   * whether the sea still stands where it was placed; and why a lesson wave would
   * not load.
   */
  private readonly schoolProgress = new SchoolProgress(localStore());
  private lessonFlow?: LessonFlow;
  private lessonStart: LessonStart = 'pocket';
  private lessonOverlay?: 'card' | 'pass' | 'howto';
  private lessonFresh = false;
  private schoolError?: string;
  private schoolBusy = false;
  /** This session's wave scores (P9), for the best two; a new spot or conditions start a new session. */
  private sessionScores: number[] = [];
  /** The telemetry over a ride and the beach walk, at 4 Hz: the game's frames a second and the speed; opened (dev tools), the physical readout too. */
  private readonly frameRate = new FrameRate();
  private readonly telemetry = new TelemetryPanel(() => telemetryRows(this.game.readout, this.frameRate), () => this.game.canvas.focus({ preventScroll: true }));
  /** The loading card, or the menu's gradient, covers the game. */
  private covered = false;
  /** `?perfLog=on` (dev tool): a ride's performance second by second; F9 saves it as a text file and copies it. */
  private perfLog?: PerfLog;
  private perfBadge?: HTMLElement;
  private rotateHint?: HTMLElement;
  private rotateDismissed = false;
  private readonly sound: GameSound;
  private readonly player?: ReturnType<typeof gamePlayer>;
  /** A ride as a video file (`capture/`): its button stands beside the player, both in one row. None in the old look, nor where the browser can't record. */
  private readonly video?: RideVideo;
  /** The recorder itself: fetched once the player has the recording on, so that the first press finds it there. */
  private recorder?: typeof import('../capture/rideFilm');
  private recorderComes?: Promise<void>;
  /** The press for a video that waits for the recorder. A second press, the switch and the end of the ride take it back. */
  private videoAsked?: object;
  private readonly recordKey?: ReturnType<typeof recordButton>;
  private rideRow?: HTMLElement;
  private videoNote?: HTMLElement;
  /** The 2026 Steam Controller over WebHID (spec C1), when the game has one. */
  private readonly steam?: SteamControllerDriver;
  /** Online (N1): the room session while in one, and the Multiplayer screen's state. */
  private online?: OnlineController;
  private multiplayer: MultiplayerState;
  private webGpuAsked = false;
  private readonly onlineHud = new OnlineHud();
  private playersPanel?: PlayersPanel;
  /** The Wave Lab (L1): its applied settings, kept in the browser, the draft being edited, and its screen. */
  private readonly labStore = new LabStore(localStore());
  private labDraft?: WaveLabSettings;
  private labScreen?: WaveLabScreen;
  private labUiHidden = false;
  private labClock = 0;
  private labRebuilding = false;

  constructor(
    private readonly controls: Controls,
    readonly settings: SettingsStore,
    /** Where the page opens: the menu, a Surf ride (`?physical`, `?demo`), or the bare stage (`?record`, `?waterSheet`); and the Steam Controller (C1). */
    options: { start: 'menu' | 'ride' | 'stage'; steam?: SteamControllerDriver },
  ) {
    this.stack = new ScreenStack(options.start === 'stage' ? 'stage' : 'menu');
    // A room's link (`?room=CODE`) opens Multiplayer with the code filled in (N1).
    const linked = roomCodeFromSearch(globalThis.location?.search ?? '');
    this.multiplayer = { name: settings.value.online.name, code: linked ?? '', settings: { ...DEFAULT_ROOM_SETTINGS }, webGpu: undefined };
    if (linked && options.start === 'menu') this.stack.push('multiplayer');
    this.scene = options.start === 'stage' ? 'stage' : undefined;
    this.menuInput = new MenuInput({
      root: () => this.ui, onBack: () => this.back(), onStart: () => { if (this.halted) this.pause(); }, wakes: () => this.magazine?.wake() === true, step: (items, from, direction, held) => this.magazine?.step(items, from, direction, held),
    });
    if (this.root.dataset.look === 'magazine') {
      this.magazine = new Magazine(this.root, this.ui, { calm: () => settings.value.accessibility.reducedMotion, focusDefault: () => this.menuInput.focusDefault(), song: (begins) => songLine(this.sound.music, begins).root });
      // Another window may have changed the choice since the inline script read it.
      this.magazine.sea(this.surfChoice);
    }
    this.behind = this.magazine ? 'still' : behindMenu(this.root.dataset.behind);
    this.film = this.magazine?.frame ?? new MenuFilm(document.querySelector<HTMLVideoElement>('#film'));
    this.arrival = new Promise((here, never) => { this.arrived = { here, never }; });
    this.arrival.catch(() => { /* told by the menu's line */ });
    this.rideHud = new RideHud(() => this.pause());
    // A trial: other instruments over a ride, in the magazine's look (`instruments=line|board`). Today's stand until these are here.
    const way = this.magazine && devParam('instruments');
    if (way === 'line' || way === 'board') {
      void import('./magazine/Instruments').then(({ Instruments }) => {
        this.rideHud.tryInstruments(new Instruments(way));
        this.root.dataset.instruments = way;
        // For the tools that look at both on one picture of the game.
        if (DEV_TOOLS) (globalThis as unknown as { breaklineInstruments?: unknown }).breaklineInstruments = { hud: this.rideHud, Instruments };
      });
    }
    this.setLoadingText('loading.break');
    this.bindTouch();
    this.settings.subscribe((_, change) => {
      if (change === 'audio') this.updateMusic();
      if (change === 'accessibility' || change === 'gameplay' || change === 'controls') this.applyAccessibility();
      if (change === 'gameplay') this.syncVideo();
      if (change === 'accessibility' && this.behind === 'still') this.cover();
      // On the paper beside the game the figures come and go with their switch.
      if (change === 'gameplay' && this.stack.current === 'settings' && this.paper('settings')) {
        this.telemetry.root.remove();
        this.ui.append(...this.figures());
      }
      // The stance and the graphics are part of the ride's sea.
      if (change === 'gameplay' || change === 'graphics' || (this.autoThirty && change === 'detected')) this.prepareSoon();
    });
    this.sound = new GameSound(settings, () => {
      refreshSoundToggles(this.ui, this.sound.muted, this.sound.needsGesture);
      this.player?.update();
    });
    if (this.magazine) {
      mediaKeys(this.sound.music);
      const giveKeysBack = () => this.game.canvas.focus({ preventScroll: true });
      this.player = gamePlayer(this.sound, () => settings.value.audio, () => this.toggleMute(), giveKeysBack);
      if (videoType()) {
        this.video = this.rideVideo();
        this.recordKey = recordButton(this.video, () => settings.value.gameplay.recordRides, () => { giveKeysBack(); this.toggleVideo(); });
      }
      this.rideRow = el('div', { class: 'ride-row' }, this.recordKey?.root, this.player.ride);
    }
    // While the dev tools are on (`devTools.ts`), the game starts muted: the owner's ask of 2026-12-14, as its sound gets in the
    // way of testing. `?sound` starts it with its sound; M or the speaker toggle turns it on at any time.
    if (DEV_TOOLS && (devFlag('muted') || !devFlag('sound')) && !this.sound.muted) this.sound.toggleMute();
    // Dev tools: the sound, for checks in the page and the sound check.
    if (DEV_TOOLS) (globalThis as unknown as { breaklineSound?: GameSound }).breaklineSound = this.sound;
    // Dev tools: the video of a ride and the pictures drawn, for the check of the recording (scripts/browser/record-check.mjs).
    if (DEV_TOOLS) (globalThis as unknown as { breaklineVideo?: unknown }).breaklineVideo = { video: this.video, pictures: () => this.game.picturesDrawn };
    // Dev tools: the school's flow and frames, for checks in the page.
    if (DEV_TOOLS) (globalThis as unknown as { breaklineSchool?: unknown }).breaklineSchool = {
      flow: () => this.lessonFlow, frame: () => this.host?.school.frame(), ride: () => this.host?.rideStatus,
    };
    // A quiet click for every menu button (S1).
    this.ui.addEventListener('click', (event) => {
      if ((event.target as Element | null)?.closest?.('button')) this.sound.playUi('click');
    });
    // In the menus the ride controls are off, so the mute key is heard here.
    window.addEventListener('keydown', (event) => {
      if (this.ui.inert || this.controls.enabled || event.repeat || event.defaultPrevented) return;
      const tag = (event.target as Element | null)?.tagName;
      if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') return;
      if (this.settings.value.controls.bindings.keyboard.mute.includes(event.code)) this.toggleMute();
    });
    // A tab that comes back: the time nobody saw is not counted.
    document.addEventListener('visibilitychange', () => {
      this.frameRate.reset();
      this.syncVideo();
    });
    // The tools for us come by themselves, so that no player loads them (`menuBundle.test.ts`).
    if (devParam('perfLog') === 'on') {
      void import('../game/PerfLog').then(({ PerfLog }) => { this.perfLog = new PerfLog(() => this.perfNote()); });
      window.addEventListener('keydown', (event) => {
        if (this.ui.inert || event.code !== 'F9' || event.repeat) return;
        event.preventDefault();
        this.savePerfLog();
      });
    }
    this.line.querySelector('button')!.addEventListener('click', () => void this.way.again());
    this.steam = options.steam;
    this.steam?.onChange(() => this.steamChanged());
    const menu = this.mainMenu.root;
    menu.onclick = null;
    const { pressed, soundPressed } = menu.dataset;
    if (soundPressed !== undefined) this.toggleMute();
    this.show();
    if (this.magazine && pressed && this.stack.current === 'menu') this.mainMenu.root.querySelector<HTMLElement>(`[data-tile="${pressed}"]`)?.click();
    // The menu can be used from here on; a ride of its own address keeps the card until it begins, a dev tool until the game is there.
    if (options.start !== 'ride') this.showLoading(options.start === 'stage');
    if (options.start === 'ride') {
      // Local playtest link. Keep saved preferences and the ordinary menu intact.
      const size = devParam('peeling');
      if (size === 'small' || size === 'big') {
        this.surfChoice = { spot: 'pool', conditions: { ...DEFAULT_CONDITIONS, waves: 'peeling', swell: size } };
      }
      void this.paddleOut();
    }
  }

  /** The game. What asks for it runs only once it has come: a scene is on, or `arrival` was waited for. */
  private get game(): GameHost {
    if (!this.host) throw new Error('The game has not come yet.');
    return this.host;
  }

  /** The game has come: it is told what the menus know, and the menu's waves begin. */
  attach(game: GameHost): void {
    this.host = game;
    if (this.magazine) void fetchExtras();
    game.canvas.addEventListener('webglcontextlost', () => {
      game.stop();
      this.benchmark = undefined;
      this.backdropReady = false;
      this.keepLabDraft();
      this.scene = undefined;
      // A lost canvas is white: the picture stands in its place.
      this.root.classList.add('is-scene-pending');
      this.way.fail('lost');
      this.quitToMenu();
      this.showLoading(false);
    }, { once: true });
    this.way.come();
    this.adapter = adapterName(game.gl);
    game.lab.onAction = (action) => {
      if (action === 'menu') this.pause();
      else this.toggleLabUi();
    };
    game.onFrame = (intervalMs, status) => this.frame(intervalMs, status);
    this.applyAccessibility();
    if (this.scene === 'stage') this.showLoading(false);
    this.cover();
    this.setScene();
    this.showSurfer();
    this.arrived.here(game);
  }

  get hasGame(): boolean {
    return this.host !== undefined;
  }

  /** The game can't come: the line says why, and whoever waits for it stops waiting. A dev tool's bare stage gives way to the menu, which has the line. */
  noGame(why: WhyNot): void {
    this.arrived.never(why);
    if (this.stack.base === 'stage') {
      this.stack.reset('menu');
      this.show();
      this.showLoading(false);
    }
    this.way.fail(why);
  }

  /** The line has other words, or the game is ready, or can't come. */
  private wayChanged(): void {
    const [words, again] = this.line.children as unknown as [HTMLElement, HTMLButtonElement];
    words.textContent = this.way.words;
    again.hidden = !this.way.offersAgain;
    this.magazine?.dress(this.line, this.way.state === 'failed', this.magazine.stands);
    if (this.way.state === 'ready') {
      this.line.remove();
      this.fetchSounds();
    }
    // A direct ride can still be waiting for the game behind its card.
    if (this.starting && this.way.state === 'failed') this.showLoading(false);
    wake(this.ui, this.way.state === 'ready');
  }

  /** The sounds' recordings, once the line is free for them: the ride's files are there, and its scene has been made. */
  private fetchSounds(): void {
    if (this.way.state === 'ready' && this.prepared) this.sound.fetchRecordings();
  }

  /** The game as soon as it is there, or none when it can't come. */
  private gameHere(): Promise<GameHost | undefined> {
    return this.arrival.catch(() => undefined);
  }

  /** C, or the pause menu's Camera. */
  cycleView(): void {
    this.host?.cycleView();
  }

  /** Whether the press of the back foot is live on the running ride. */
  get backFootLive(): boolean {
    return this.host?.backFootLive === true;
  }

  /** A Steam Controller came or went (spec C1): once one has connected, the menu's Connect button goes for good. */
  private steamChanged(): void {
    if (this.steam?.status !== 'connected' || this.settings.value.seen.steamController) return;
    this.settings.markSeen('steamController');
    if (this.stack.current === 'menu') this.show();
  }

  /** What the performance log's rows cannot say: the build, the switches, the window and the graphics settings. */
  private perfNote(): string {
    const canvas = document.querySelector('canvas');
    const { graphics, gameplay } = this.settings.value, rows = rowSwitches();
    return [
      `version ${packageJson.version}`, `switches ${gameSearch() || '(none)'}`,
      `window ${window.innerWidth}×${window.innerHeight} at ×${window.devicePixelRatio}`,
      `canvas ${canvas?.width ?? 0}×${canvas?.height ?? 0}`,
      `graphics ${JSON.stringify(graphics)}`,
      ...(rows.slowBoard ? [`slow board ${gameplay.slowBoard ? 'on' : 'off'}`] : []),
      ...(rows.quickHands ? [`quick moves ${gameplay.quickHands ?? rows.quickHands}`] : []),
      ...(rows.bodyMoves ? [`body moves ${gameplay.bodyMoves ? 'on' : 'off'}`] : []),
      ...(rows.bigWaveLight ? [`big-wave light ${graphics.bigWaveLight ? 'on' : 'off'}`] : []),
      ...(rows.boardWater ? [`water round the board ${graphics.boardWater ? 'on' : 'off'}`] : []),
      ...(rows.newFoam ? [`new foam ${graphics.newFoam ? 'on' : 'off'}`] : []),
      ...(rows.splash ? [`splash ${splashFor(graphics, this.settings.value.detected)}`] : []),
    ].join(' · ');
  }

  /**
   * Whether the big-wave light on show has one sun, whatever the time of day chosen, which the menus then say: with the switch, the row on, and on graphics that
   * can (or on the Wave Lab's own water look). With `?moodHours=on` it has a dawn and a sunset of its own, and there is nothing to say.
   */
  private bigWaveLight(waterLook = this.settings.value.graphics.waterLook): boolean {
    const { graphics } = this.settings.value, rows = rowSwitches();
    return !rows.moodHours && rows.bigWaveLight && graphics.bigWaveLight && bigWaveLightFits({ ...graphics, waterLook }, rows.mediumLight);
  }

  private showPerfBadge(text: string): void {
    if (!this.perfBadge) {
      this.perfBadge = el('div', { text });
      Object.assign(this.perfBadge.style, { position: 'fixed', left: '8px', top: '8px', zIndex: '50', font: '11px ui-monospace, monospace', color: '#fff', background: 'rgba(0, 0, 0, 0.55)', padding: '3px 6px', borderRadius: '4px', pointerEvents: 'none' });
      document.body.append(this.perfBadge);
    }
    this.perfBadge.textContent = text;
  }

  /** F9 with `?perfLog=on`: the log as a downloaded text file, and on the clipboard where the browser allows it. */
  private savePerfLog(): void {
    if (!this.perfLog) return;
    const text = this.perfLog.text();
    const link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob([text], { type: 'text/plain' }));
    link.download = `breakline-perf-${new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-')}.txt`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 10_000);
    void navigator.clipboard?.writeText(text).catch(() => undefined);
    this.showPerfBadge(`PERF LOG saved (${this.perfLog.seconds} s) · also copied`);
  }

  /** Sound on or off: M, the gamepad's Back, or a speaker toggle. */
  toggleMute(): void {
    this.sound.toggleMute();
  }

  private rideVideo(): RideVideo {
    return new RideVideo({
      begin: (broke) => {
        if (!this.recorder) throw new Error('The recorder could not be fetched.');
        const { game, recorder: { filmSize, startFilm } } = this, film = startFilm(game, filmSize(game.pictureSize), this.sound.audioEngine?.tap(), broke);
        game.onPicture = () => this.video!.picture();
        return film;
      },
      song: () => this.sound.music.stopped ? undefined : this.sound.music.nowPlaying,
      place: () => t(`spot.${this.lessonFlow ? 'pool' : (this.online?.room ?? this.surfChoice).spot}` as StringKey),
      save: (file, name) => {
        const link = el('a', { attrs: { href: URL.createObjectURL(file), download: name } });
        link.click();
        setTimeout(() => URL.revokeObjectURL(link.href), 60_000);
      },
      changed: () => {
        if (this.video?.running) this.hushVideo();
        else if (this.host) this.host.onPicture = undefined;
        this.recordKey?.update();
      },
      tell: (ending) => this.tellVideo(ending),
      now: () => performance.now(),
    });
  }

  /** V, or the button beside the player: the ride is recorded from here on, or the video is saved. Nothing while the setting is off. */
  toggleVideo(): void {
    const { video } = this;
    if (!video || !this.recordsRides) return;
    if (video.running || (this.recorder && this.filmed)) video.toggle();
    // It is still on its way, or did not come before.
    else if (this.filmed) {
      const asked = this.videoAsked = this.videoAsked ? undefined : {};
      if (asked) void this.fetchRecorder().then(() => {
        if (this.videoAsked !== asked) return;
        this.videoAsked = undefined;
        video.toggle();
      });
    }
  }

  /** The player has the recording on, where the browser can: without it, its key is nobody's (`Controls`). */
  get recordsRides(): boolean {
    return this.video !== undefined && this.settings.value.gameplay.recordRides;
  }

  private fetchRecorder(): Promise<void> {
    return this.recorderComes ??= import('../capture/rideFilm').then((recorder) => { this.recorder = recorder; }, () => { this.recorderComes = undefined; });
  }

  /** A ride, a lesson or the walk on the beach is on: what a video can be made of. */
  private get filmed(): boolean {
    return ['ride', 'beach', 'lesson'].includes(this.stack.base);
  }

  /** The video goes on with the ride: it waits while the ride stands still or can't be seen, and is saved when the ride is left or the setting goes off. */
  private syncVideo(): void {
    if (!this.video) return;
    if (this.recordsRides) void this.fetchRecorder();
    if (!this.filmed || !this.recordsRides) {
      this.videoAsked = undefined;
      this.video.stop();
    }
    this.video.wait(this.covered || document.hidden || this.halted || (!this.online && (this.stack.stack.includes('pause') || (this.stack.current === 'lesson' && this.lessonOverlay !== undefined))));
    this.recordKey?.update();
  }

  /** The line about the last video goes when the next one begins. */
  private hushVideo(): void {
    this.videoNote?.remove();
    this.videoNote = undefined;
  }

  /** One line over whatever is there now, and it goes by itself. */
  private tellVideo(ending: Ending): void {
    this.hushVideo();
    const note = this.videoNote = el('p', { class: 'video-note', attrs: { role: 'status' }, text: t(`video.${ending}`) });
    this.ui.append(note);
    setTimeout(() => {
      note.remove();
      if (this.videoNote === note) this.videoNote = undefined;
    }, 6000);
  }

  /** Called by the game once per rendered frame: the gamepad, and the Auto benchmark while the menu's waves run. */
  frame(intervalMs: number, status?: SurfZoneStatus): void {
    this.menuInput.poll();
    if (this.way.state === 'coming') this.way.hear(this.host?.firstFiles);
    this.magazine?.tick(this.way.share, intervalMs);
    if (this.magazine && this.stack.current === 'menu') this.magazine.fill(this.mainMenu.root, this.way.share);
    const dualsense = this.controls.connectedPadKind === 'dualsense';
    if (this.controllerStatus.hidden === dualsense) this.controllerStatus.hidden = !dualsense;
    this.surf = status?.surf;
    if (this.host?.seaBroke && this.menuStands) this.mendWaves();
    const { halted } = this;
    if (halted !== this.haltShown && !this.ui.inert) this.show();
    const dt = intervalMs / 1000;
    // Nor is a sea heard that stands still behind a picture.
    const quiet = this.behind === 'still' && this.stack.base === 'menu';
    if (this.host) this.sound.frame(quiet ? undefined : this.host.soundFrame(dt, halted || this.stack.stack.includes('pause')), this.host.listenerPose, dt);
    if (this.perfLog && this.stack.current === 'ride') {
      const before = this.perfLog.seconds;
      this.perfLog.frame(intervalMs, status);
      if (this.perfLog.seconds !== before) this.showPerfBadge(`PERF LOG ${this.perfLog.seconds} s · F9 saves it`);
    }
    this.telemetryFrame(intervalMs, status?.seaTime);
    if (this.stack.current === 'wavelab' && this.labScreen) {
      this.labClock += intervalMs;
      if (this.labClock >= 250) {
        this.labClock = 0;
        this.labScreen.update(this.labView());
      }
    }
    if (this.stack.current === 'lesson' && this.lessonFlow && !halted) this.lessonFrame(dt);
    if (this.stack.current === 'ride' && !halted) {
      const { gameplay } = this.settings.value;
      const ride = this.game.rideStatus;
      // The touch buttons show for the rider's phase: paddle lying down, Crouch, Compress and Snap standing.
      this.root.dataset.phase = ride?.phase ?? '';
      const hint = this.coach.update(intervalMs / 1000, {
        standing: ride?.phase === 'standing',
        crestBreaking: ride?.wave.valid && !this.game.handThrows ? ride.wave.crestBreaking : 0,
        input: this.controls.lastRequest,
        phase: ride?.phase,
        leashIntact: ride ? !ride.leash.snapped : false,
        boardInReach: ride?.boardInReach ?? false,
      }, (id) => this.hintText(id) !== '' && offersHint(id, this.practiceSwell));
      const newRider = this.game.newRider === true;
      const standingNow = ride?.phase === 'standing' || ride?.phase === 'recover';
      this.rideHud.update(ride, gameplay.units, this.promptKeys(),
        showsBalanceMeter(gameplay.balanceMeter, this.practiceSwell, newRider, standingNow), hint ? this.hintText(hint) : '', undefined,
        showsBreathMeter(gameplay.breathMeter, this.practiceSwell), newRider);
      this.rideHud.updateStance(this.controls.lastRequest, ride?.phase === 'standing', gameplay.stanceReadout);
      this.trackRide();
    }
    const { online } = this;
    if (online && (this.stack.current === 'ride' || this.stack.current === 'pause')) {
      const state = this.game.onlineState;
      this.onlineHud.update(onlineHudModel({
        status: online.status, phase: state?.phase, behind: state?.behind, respawnIn: state?.respawnIn, feed: online.feed,
        units: this.settings.value.gameplay.units, now: performance.now(),
      }));
      if (this.stack.current === 'pause') this.playersPanel?.update(playersModel(online.players(), online.you, online.creator));
    }
    // Leaving the menu ends a High trial on Medium's verdict: no ride runs on values not yet seen to hold.
    if (this.benchmark?.trying && this.stack.base !== 'menu') this.detect(this.benchmark.abandon()!);
    else if (this.benchmark && this.earlier && this.stack.base !== 'menu') this.take(this.earlier);
    if (this.autoThirty) this.tellSlowSea(status);
    this.host?.setTesting?.(this.benchmark !== undefined && this.stack.base === 'menu');
    if (!this.benchmark || !this.menuStands || !this.backdropReady || !this.game.backdropRunning) return;
    if (!this.autoThirty && this.behind === 'still' && !this.benchmark.film && this.film.running) this.benchmark.film = 'played';
    if (this.warmup < BENCHMARK_WARMUP_FRAMES) {
      this.warmup += 1;
      return;
    }
    const next = this.benchmark.add(intervalMs, status?.stepMs, status?.compute === 'gpu', status && { seaTime: status.seaTime, workerMs: status.pipelineMs?.total,
      ...(this.autoThirty ? { waitMs: status.pipelineMs?.deviceMap, pictureMs: this.game.takePictureMs?.(), stepS: this.game.seaStep } : {}) });
    if (next && devFlag('diagnostics')) console.info('Auto benchmark', JSON.stringify({ ...next, seen: this.benchmark.seen }));
    if (next && 'tryHigh' in next) {
      // Medium held: High's own drawing on trial, after its own warm-up (a player who left Auto meanwhile keeps Medium's; and where a film alone
      // was too much beside Medium, there is no room for High).
      const { graphics } = this.settings.value;
      if (graphics.preset !== 'auto' || this.benchmark.film === 'paused') this.detect(this.benchmark.abandon()!);
      else {
        this.settings.update('graphics', withPreset(graphics, 'auto', { ...next.tryHigh, adapter: this.adapter }));
        this.warmup = 0;
      }
    } else if (next && 'trySmall' in next) {
      const { graphics } = this.settings.value;
      if (graphics.preset !== 'auto') this.detect(this.benchmark.abandon()!);
      else {
        this.settings.update('graphics', withPreset(graphics, 'auto', { ...next.trySmall, adapter: this.adapter }));
        this.warmup = 0;
      }
    } else if (next) this.detect(next.verdict);
  }

  /** The telemetry's count and texts; nothing is counted while it is off the screen (a menu, a pause) or a scene is being loaded. */
  private telemetryFrame(intervalMs: number, seaTime?: number): void {
    // Over a sea that stands still the last figures stay.
    const { current } = this.stack;
    if (!this.telemetry.root.isConnected || this.covered || current === 'pause' || current === 'settings') this.frameRate.reset();
    else if (this.frameRate.frame(intervalMs, this.game.picturesDrawn, seaTime)) {
      // The speed as the ride display has it; nobody rides on the beach.
      const speed = current === 'ride' ? formatSpeed(this.game.rideStatus?.speed ?? 0, this.settings.value.gameplay.units) : undefined;
      this.telemetry.update(this.frameRate.fps, speed);
    }
  }

  /** Forget the detection and benchmark again the next time the menu's waves run (Settings' Re-detect). */
  redetect(): void {
    if (this.way.why === 'lost') return;
    this.earlier = undefined;
    this.settings.setDetected(undefined);
    if (!this.autoThirty && (this.preparing || this.scene !== 'backdrop')) {
      if (this.preparing && this.testDue) this.useMedium();
      return;
    }
    const rebuild = this.behind === 'still' || (!this.autoThirty && !this.game.backdropRunning);
    if (this.scene === 'backdrop' && rebuild) void this.openBackdrop('redetect');
    else this.startBenchmarkIfNeeded();
  }

  get detecting(): boolean {
    return this.benchmark !== undefined;
  }

  /** The swell the ride's practice aids go by (the online room's, else the Surf choice's). */
  private get practiceSwell(): SwellSize {
    const choice = this.online?.room ?? this.surfChoice;
    return rideSwell(choice.spot, choice.conditions);
  }

  /** Esc, Start or the pause button, during a ride, a lesson or in the Wave Lab. */
  pause(): void {
    const { current } = this.stack;
    if (current === 'ride' || current === 'beach' || current === 'wavelab' || (current === 'lesson' && !this.lessonOverlay)) this.go('pause');
  }

  /** R or Triangle restarts the same wave in Surf School and the solo peeling pool. */
  retry(): void {
    if (this.stack.base === 'lesson') {
      if (!this.lessonOverlay && this.lessonFlow?.retry()) void this.restartAttempt();
      return;
    }
    // Relaunch the machine as well as the board. Dropping the rider on
    // the moving face mid-cycle gives them the wrong current and heading.
    if (!this.online && this.stack.base === 'ride' && this.surfChoice.spot === 'pool' && this.surfChoice.conditions.waves === 'peeling') {
      void this.startSession('ride', true);
      return;
    }
    this.game.quickRetry();
    this.noteRetry();
  }

  /** The player paddled out again (R): the ride in progress ends by choice, and the card goes. */
  noteRetry(): void {
    this.tracker.noteRetry();
    this.hideEndCard();
  }

  /**
   * The sea of this scene has broken down. One line over it says so, in place of all that stood there, and offers to start again; till then the game holds
   * still as in a pause, which the player can still open. A room makes its sea anew by itself.
   */
  private get halted(): boolean {
    const { current, base } = this.stack;
    return this.host?.seaBroke === true && !this.online && current === base && ['ride', 'beach', 'lesson', 'wavelab'].includes(base) && !(base === 'lesson' && this.lessonOverlay);
  }

  /** "Start again" on that line: the same scene on a fresh sea, through its own start. */
  private startAgain(): void {
    const { base } = this.stack;
    if (base === 'ride' || base === 'beach') void this.startSession(base, true);
    else if (base === 'lesson') void this.openLesson(this.lessonFlow!.lesson, this.lessonStart, true);
    else if (base === 'wavelab') {
      this.keepLabDraft();
      void this.rebuildLab(this.labStore.value, false);
    }
  }

  private haltLine(): HTMLElement {
    return el('aside', { class: 'notice notice-line', attrs: { role: 'status' } }, el('p', { text: t('notice.seaStopped') }), el('button', {
      class: 'strip-button', attrs: { type: 'button' }, dataset: { nav: '', navDefault: '' }, text: t('notice.seaStopped.again'),
      on: {
        click: () => this.startAgain(),
        // A key of the ride that is still held down presses nothing here.
        keydown: (event) => { if (event.repeat) event.preventDefault(); },
      },
    }));
  }

  back(): void {
    const { current } = this.stack;
    if (this.halted) this.pause();
    else if (current === 'pause' && !this.lessonOverlay) this.resume();
    // From a paper beside the lesson one step back leads where its small word does; the old cards stay.
    else if (current === 'lesson' && this.magazine) this.closeOverlay();
    else if (this.stack.back() !== undefined) {
      this.show();
      // Back on the pause's paper the mark stands on the word that led away.
      if (current === 'settings' && this.stack.current === 'pause' && this.paper('pause')) this.ui.querySelector<HTMLElement>('[data-focus-key="settings"]')?.focus({ preventScroll: true });
    }
  }

  /** Out of the pause. */
  private resume(then?: () => void): void {
    this.home(() => {
      if (this.stack.current !== 'pause') return;
      this.stack.back();
      this.show();
      then?.();
    });
  }

  /** Back to the game, then `then`. In the magazine the picture glides to its place first; only then the sea moves, and the player's keys count. */
  private home(then: () => void): void {
    if (!this.magazine) {
      then();
      return;
    }
    this.menuInput.active = false;
    this.magazine.leave(then);
  }

  go(id: ScreenId): void {
    this.stack.push(id);
    this.show();
  }

  /** Whether the magazine has a page or a paper for this screen. What stands over a room's sea keeps the old look, whole. */
  private paper(id: ScreenId): boolean {
    const { base } = this.stack;
    return (base === 'menu' || !this.online) && this.magazine?.has(id, base) === true;
  }

  private show(): void {
    const { current, base } = this.stack;
    this.root.dataset.screen = current;
    this.root.dataset.base = base;
    // What stands over a room's sea keeps the old look, whole (pages.css, "over the ride").
    if (this.online) this.root.dataset.room = '';
    else delete this.root.dataset.room;
    this.disposeScreen?.();
    this.disposeScreen = undefined;
    const playing = this.setInput();
    this.applyAccessibility();
    this.setScene();
    this.syncVideo();
    // The page's own menu does not fade in; one that comes back does, as every screen.
    if (current !== 'menu') delete this.mainMenu.root.dataset.first;
    const waits = base === 'menu' && this.way.state !== 'ready', { magazine } = this, halted = this.haltShown = this.halted, own = !playing && !halted && this.paper(current);
    const nodes = halted ? [this.haltLine()] : [...this.render(current), ...(waits && !own ? [this.line] : []), ...(this.notice ? [this.notice] : []), ...(this.videoNote ? [this.videoNote] : [])], shown = [...this.ui.children];
    if (this.rideRow && playing && (current === 'ride' || current === 'beach' || current === 'lesson')) nodes.unshift(this.rideRow);
    const stands = nodes.length === shown.length && nodes.every((node, index) => node === shown[index]);
    const change = () => {
      if (!stands) this.ui.replaceChildren(...nodes);
      if (waits) magazine?.dress(this.line, this.way.state === 'failed', own);
    };
    if (magazine) magazine.turn(own ? current : undefined, change);
    else change();
    if ((!own || base !== 'menu') && this.sound.needsGesture) refreshSoundToggles(this.ui, this.sound.muted, true);
    wake(this.ui, this.way.state === 'ready');
    if (playing) this.host?.canvas.focus({ preventScroll: true });
    else if (!stands || !this.ui.contains(document.activeElement)) this.menuInput.focusDefault();
    magazine?.settled();
  }

  /** Tells the game which scene is under the screen now shown, and whether it runs; nothing before it has come. */
  private setScene(): void {
    const { host, lessonOverlay } = this, { current, base } = this.stack;
    if (!host || this.way.why === 'lost') return;
    host.setPaused(this.halted || this.stack.stack.includes('pause') || (current === 'lesson' && lessonOverlay !== undefined));
    if (base !== 'menu') {
      this.backdropReady = false;
      // The gradient only stands in for the menu's waves; a ride or the Wave Lab shows its own scene.
      this.root.classList.remove('is-scene-pending');
      this.cover();
      this.sound.fetchRecordings();
    } else if (this.scene !== 'backdrop' && !this.starting) void this.openBackdrop();
  }

  private pauseSound() {
    return { muted: this.sound.muted, toggle: () => this.toggleMute(), player: this.player?.pause };
  }

  private render(id: ScreenId): Node[] {
    if (id === 'menu') {
      this.mainMenu.update({
        schoolStarted: this.schoolProgress.started, muted: this.sound.muted, needsGesture: this.sound.needsGesture,
        steam: this.steam && steamStrip(this.steam.status, this.settings.value.seen.steamController),
      });
      this.magazine?.home(this.mainMenu.root, this.way.share);
      return [this.mainMenu.root];
    }
    if (id === 'surf' && this.magazine) return [this.wavePage(this.magazine)];
    if (id === 'room' && this.magazine) return [this.roomPage(this.magazine)];
    if (id === 'surfer') {
      const page = createSurferPage(this.settings.value.surfer, this.surfChoice.conditions.time, {
        change: (patch) => this.settings.setSurfer(patch), paddleOut: () => void this.paddleOut(), back: () => this.back(),
      });
      this.standOn(page);
      return page.nodes;
    }
    if (id === 'surf') {
      const card = this.surferCard(this.surfChoice.conditions.time);
      return [createSurfScreen(this.surfChoice, {
        change: (choice) => {
          this.choose(choice);
          card.setTime(choice.conditions.time);
        },
        paddleOut: () => void this.paddleOut(),
        walkBeach: () => void this.walkBeach(),
        back: () => this.back(),
      }, card.root, (choice) => surfForecastText(choice, this.surfWords()), this.controllerStatus, { bigWaveLight: this.bigWaveLight() })];
    }
    if (id === 'multiplayer') {
      this.askWebGpu();
      const handlers = this.multiplayerHandlers();
      if (this.magazine) return [createOnlinePage(this.multiplayer, { ...handlers, surfer: () => this.go('surfer'), room: () => this.go('room') })];
      const card = this.surferCard(this.multiplayer.settings.conditions.time);
      return [createMultiplayerScreen(this.multiplayer, handlers, card.root)];
    }
    if (id === 'settings') {
      const options: SettingsScreenOptions = {
        store: this.settings,
        context: () => ({ magazine: !!this.magazine, devTools: DEV_TOOLS, detecting: this.testDue, steam: this.steam?.status ?? 'unsupported', padKind: this.controls.connectedPadKind ?? this.controls.lastPadKind, ...rowSwitches(), ...(this.video ? { record: this.settings.value.gameplay.recordRides } : {}) }),
        onSteamConnect: () => void this.steam?.request(),
        ...(this.steam ? { external: (listener: () => void) => this.steam!.onChange(listener) } : {}),
        onBack: () => this.back(),
        onRedetect: () => this.redetect(),
        onCapture: (capturing, consumed) => {
          if (consumed !== undefined) this.menuInput.consume(consumed);
          this.menuInput.active = !capturing && !this.ui.inert;
        },
      };
      const screen = this.paper(id) ? createSettingsPage(options, this.stack.base !== 'menu') : createSettingsScreen(options);
      this.disposeScreen = screen.dispose;
      return [screen.root, ...this.figures()];
    }
    if (id === 'logbook') {
      const model = logbookModel(this.logbook, this.settings.value.gameplay.units, Date.now());
      return [this.magazine ? createLogbookPage(this.logbook, model, () => this.back(), () => this.go('surf')) : createLogbookScreen(model, () => this.back())];
    }
    if (id === 'ride') {
      const { gameplay } = this.settings.value;
      this.rideHud.showInColumn(this.online ? this.onlineHud.notice : undefined, this.needsRotateHint() ? this.rotateHintElement() : undefined);
      return [
        this.rideHud.root,
        ...(this.online ? [this.onlineHud.root] : []),
        ...(gameplay.showTelemetry ? [this.telemetry.on({ full: DEV_TOOLS })] : []),
        ...(this.endCard ? [this.endCard] : []),
      ];
    }
    if (id === 'beach') {
      const telemetry = this.settings.value.gameplay.showTelemetry ? [this.telemetry.on({ full: false })] : [];
      return [createBeachScreen({ pause: () => this.pause(), controls: this.controls }), ...telemetry];
    }
    if (id === 'pause' && this.online) {
      const online = this.online;
      this.playersPanel = new PlayersPanel(roomLink(location.origin, online.room!.code), (player) => online.kick(player));
      this.playersPanel.update(playersModel(online.players(), online.you, online.creator));
      return [createOnlinePauseMenu({
        resume: () => this.back(),
        camera: () => {
          this.game.cycleView();
          return this.viewLabel();
        },
        settings: () => this.go('settings'),
        leave: () => this.quitToMenu(),
        sound: this.pauseSound(),
      }, this.viewLabel(), this.playersPanel.root)];
    }
    if (id === 'school') {
      return [(this.magazine ? createSchoolPage : createSchoolScreen)(schoolListModel(this.schoolProgress, LESSONS), {
        lesson: (lessonId) => void this.openLesson(lessonById(lessonId)),
        freePractice: (start) => void this.openLesson(undefined, start),
        back: () => this.back(),
      }, this.schoolError)];
    }
    if (id === 'lesson') return this.lessonScreen();
    if (id === 'pause' && this.stack.base === 'lesson') {
      const flow = this.lessonFlow;
      const { school } = this.game;
      return [(this.magazine ? createLessonPausePage : createLessonPauseMenu)({
        resume: () => this.back(),
        restart: () => this.resume(() => (this.halted ? this.startAgain() : void this.restartAttempt())),
        explain: () => {
          this.lessonOverlay = 'card';
          this.back();
        },
        slowMotion: () => {
          school.setSlowMotion(!school.slowMotion);
          return school.slowMotion;
        },
        slowMotionOn: school.slowMotion,
        camera: () => {
          this.game.cycleView();
          return this.viewLabel();
        },
        settings: () => this.go('settings'),
        ...(flow && !flow.lesson ? {
          howTo: () => {
            this.lessonOverlay = 'howto';
            this.back();
          },
        } : {}),
        lessons: () => this.toSchool(),
        quit: () => this.quitToMenu(),
        sound: this.pauseSound(),
      }, this.viewLabel())];
    }
    if (id === 'pause' && (this.stack.base === 'wavelab' || this.stack.base === 'beach')) {
      return [(this.magazine ? createScenePausePage : createScenePauseMenu)({
        resume: () => this.back(),
        settings: () => this.go('settings'),
        quit: () => this.quitToMenu(),
        sound: this.pauseSound(),
      }), ...this.figures()];
    }
    if (id === 'wavelab') return [this.createLabScreen()];
    if (id === 'pause') {
      // The magazine says a height only once there is one.
      const surf = !this.magazine || this.surf ? describeSurf(this.surf, this.surfWords()) : undefined;
      return [(this.magazine ? createPausePage : createPauseMenu)({
        resume: () => this.back(),
        replay: () => void this.paddleOut(),
        newWave: () => this.nextWave(),
        camera: () => {
          this.game.cycleView();
          return this.viewLabel();
        },
        settings: () => this.go('settings'),
        quit: () => this.quitToMenu(),
        sound: this.pauseSound(),
      }, this.viewLabel(), surf), ...this.figures()];
    }
    return [];
  }

  /** What the player has switched on over the ride stands beside the magazine's pause and its settings too, as it stood there; the old pause has none. */
  private figures(): Node[] {
    const { base } = this.stack;
    return this.magazine && !this.online && this.settings.value.gameplay.showTelemetry && (base === 'ride' || base === 'beach') ? [this.telemetry.on({ full: DEV_TOOLS && base === 'ride' })] : [];
  }

  /** The magazine's page of the break. */
  private wavePage(magazine: Magazine): Node {
    const page = createWavePage(this.surfChoice, {
      change: (choice) => this.choose(choice), paddleOut: () => void this.paddleOut(), walkBeach: () => void this.walkBeach(),
      surfer: () => this.go('surfer'), sound: () => this.toggleMute(), back: () => this.back(),
    }, () => this.surfWords(), this.sound, this.controllerStatus, { bigWaveLight: this.bigWaveLight(), tubeLight: this.bigWaveLight() && rowSwitches().tubeLight });
    magazine.turnWave = page.turn;
    return page.root;
  }

  private multiplayerHandlers(): MultiplayerHandlers {
    return {
      name: (value) => this.settings.setOnlineName(value),
      create: (settings, name) => {
        this.multiplayer.settings = settings;
        const bots = Math.min(MAX_BOTS, Math.max(0, Math.round(Number(devParam('bots') ?? 0)) || 0));
        void this.goOnline({ create: settings, ...(bots ? { bots } : {}) }, name);
      },
      join: (code, name) => {
        this.multiplayer.code = code;
        void this.goOnline({ join: code }, name);
      },
      back: () => this.back(),
    };
  }

  private roomPage(magazine: Magazine): Node {
    const room = this.multiplayer;
    // A room borrows the frame. Only the player's own break is prepared behind the menus.
    magazine.sea(room.settings);
    this.disposeScreen = () => magazine.sea(this.surfChoice);
    const page = createWavePage(room.settings, {
      room, create: this.multiplayerHandlers().create,
      change: choice => {
        room.settings = { ...room.settings, ...choice };
        magazine.sea(choice);
      },
      sound: () => this.toggleMute(), back: () => this.back(),
    }, () => this.surfWords(), this.sound, this.controllerStatus, { online: true });
    magazine.turnWave = page.turn;
    return page.root;
  }

  /** The card with the player's surfer; who stands beside the choices comes with the game. */
  private surferCard(time: TimeOfDay): SurferCard {
    return this.standOn(createSurferCard(this.settings.value.surfer, time, { change: (patch) => this.settings.setSurfer(patch) }));
  }

  private standOn<Card extends SurferCard>(card: Card): Card {
    this.surfer = card;
    this.disposeScreen = () => {
      card.dispose();
      this.surfer = undefined;
    };
    this.showSurfer();
    return card;
  }

  private showSurfer(): void {
    const { host } = this, { reducedMotion } = this.settings.value.accessibility;
    if (host) this.surfer?.stand((canvas) => host.screens.SurferPreview.create(canvas, { reducedMotion, ...(this.magazine ? { angle: SURFER_ANGLE, fill: SURFER_FILL } : {}) }));
  }

  private viewLabel(): string {
    const key = `view.${this.game.viewName}`;
    return key in EN ? t(key as StringKey) : this.game.viewName;
  }

  private nextWave(): void {
    this.seed = (this.seed % 9999) + 1;
    void this.paddleOut();
  }

  private quitToMenu(): void {
    this.leaveLesson();
    this.leaveWaveLab();
    this.leaveRoom();
    this.hideEndCard();
    this.sessionScores = [];
    this.stack.reset('menu');
    this.show();
  }

  private changeSpot(): void {
    this.hideEndCard();
    this.sessionScores = [];
    this.stack.reset('menu');
    this.stack.push('surf');
    this.show();
  }

  /** Feed the ride tracker; a finished ride is logged (no end card: `showsEndCard`). */
  private trackRide(): void {
    const frame = this.game.rideFrame;
    if (!frame) return;
    if (frame.phase === 'standing') this.hideEndCard();
    const result = this.tracker.update(frame);
    if (result) this.finishRide(result);
  }

  private finishRide(result: RideResult): void {
    if (this.online) {
      this.finishOnlineRide(result);
      return;
    }
    const { spot, conditions } = this.surfChoice;
    // Scored only when the player asks, and only rides the worker read (P9).
    const score = this.settings.value.gameplay.scoreRides && result.report ? scoreRide(result.report).score : undefined;
    if (score !== undefined) this.sessionScores.push(score);
    const { report: _, timeScale: __, ...summary } = result;
    const records = this.logbook.add({ ...summary, spot, conditions, seed: this.seed, at: Date.now(), ...(score !== undefined ? { score } : {}) });
    if (records.length > 0) this.sound.playUi('chime');
    this.hideEndCard();
    if (!showsEndCard(result)) return;
    const scoring = score !== undefined ? { score, bestTwo: bestTwo(this.sessionScores) } : undefined;
    this.endCard = createRideEndCard(endCardModel(result, records, this.settings.value.gameplay.units, scoring), {
      replay: () => this.retry(),
      newWave: () => this.nextWave(),
      changeSpot: () => this.changeSpot(),
      menu: () => this.quitToMenu(),
    }, this.promptKeys().retry);
    if (this.stack.current === 'ride') this.ui.append(this.endCard);
  }

  /**
   * An online ride ends (spec N1): logged as online, announced to the room (the
   * feed shows it to everyone, this player included); no end card, the sea goes on.
   */
  private finishOnlineRide(result: RideResult): void {
    const { online } = this;
    const room = online?.room;
    if (!online || !room) return;
    const { report: _, timeScale: __, ...summary } = result;
    const records = this.logbook.add({ ...summary, spot: room.spot, conditions: room.conditions, seed: room.seed, at: Date.now(), online: true });
    if (records.length > 0) this.sound.playUi('chime');
    online.rideFinished(result.distance, result.seconds);
  }

  /** A surf call (N1): shouted to the room while online. */
  call(call: CallId): void {
    if (this.online && (this.stack.current === 'ride' || this.stack.current === 'pause')) this.online.call(call);
  }

  private hideEndCard(): void {
    this.endCard?.remove();
    this.endCard = undefined;
  }

  /** Whether this browser can run a room's shared sea (WebGPU), asked once when Multiplayer first opens. */
  private askWebGpu(): void {
    if (this.webGpuAsked) return;
    this.webGpuAsked = true;
    void webGpuAvailable().then((available) => {
      this.multiplayer = { ...this.multiplayer, webGpu: available };
      if (this.stack.current === 'multiplayer') this.show();
    });
  }

  /** Online (N1): make or join a room behind the loading card, then ride its sea; presses while it loads are ignored. */
  private readonly goOnline = (intent: OnlineIntent, name: string) => this.joinOnce(intent, name);
  private joining = false;
  /** A ride or the beach walk is on its way behind the loading card: the menu's waves don't begin under it. */
  private starting = false;

  private async joinOnce(intent: OnlineIntent, name: string): Promise<void> {
    if (this.joining) return;
    this.joining = true;
    try {
      await this.joinRoom(intent, name);
    } catch {
      this.failOnline('load');
    } finally {
      this.showLoading(false);
      this.joining = false;
    }
  }

  private async joinRoom(intent: OnlineIntent, name: string): Promise<void> {
    this.settings.setOnlineName(name);
    this.multiplayer = { ...this.multiplayer, name, busy: true, refusal: undefined };
    this.setLoadingText('online.joining');
    this.showLoading(true);
    const code = 'join' in intent ? intent.join : undefined;
    const game = await this.gameHere();
    if (!game) {
      this.failOnline('unreachable');
      return;
    }
    const controller = new game.screens.OnlineController({
      url: onlineUrl(location), name, surfer: this.settings.value.surfer, intent,
      token: code ? this.settings.value.online.tokens[code] : undefined,
    });
    // A failed handover must close the room too.
    this.online = controller;
    const outcome = await this.welcomed(controller);
    if (this.online !== controller) return;
    if (outcome !== 'welcomed') {
      this.failOnline(outcome);
      return;
    }
    const room = controller.room!;
    if (controller.token) this.settings.rememberRoom(room.code, controller.token);
    this.multiplayer = { ...this.multiplayer, code: room.code };
    this.setRoomInUrl(room.code);
    this.setLoadingText('online.handover');
    const started = await game.startOnline(controller, this.settings.value.gameplay.defaultCamera);
    this.multiplayer = { ...this.multiplayer, busy: false };
    if (!started || this.online !== controller) {
      this.failOnline('load');
      return;
    }
    // Dev tools: the session, for checks in the page.
    if (DEV_TOOLS) (globalThis as unknown as { breaklineOnline?: OnlineController }).breaklineOnline = controller;
    // Kicked, or turned away on a reconnect: back to Multiplayer with the reason.
    controller.onRefused = (reason) => this.failOnline(reason);
    this.hideEndCard();
    this.tracker.reset();
    this.scene = 'ride';
    this.stack.reset('ride');
    this.show();
  }

  /** The room's welcome and a first reading of the server's clock; a refusal; or nothing from the server for a while. */
  private welcomed(controller: OnlineController): Promise<'welcomed' | Refusal | 'unreachable'> {
    return new Promise((resolve) => {
      const timer = setTimeout(() => resolve('unreachable'), WELCOME_TIMEOUT_MS);
      controller.onRefused = (reason) => {
        clearTimeout(timer);
        resolve(reason);
      };
      controller.onWelcome = () => {
        clearTimeout(timer);
        const since = performance.now();
        const wait = () => {
          if (controller.clockReady || performance.now() - since > CLOCK_WAIT_MS) resolve('welcomed');
          else setTimeout(wait, 50);
        };
        wait();
      };
    });
  }

  /** Back to Multiplayer with why the room turned the player away (or couldn't be reached). */
  private failOnline(reason: Refusal | 'unreachable' | 'load'): void {
    if (this.way.why === 'lost') return;
    this.leaveRoom();
    this.multiplayer = { ...this.multiplayer, busy: false, refusal: reason };
    this.hideEndCard();
    this.stack.reset('menu');
    this.stack.push('multiplayer');
    this.show();
  }

  /** Leave the room: the session closes, the other surfers go, and the page's address no longer names the room. */
  private leaveRoom(): void {
    const { online } = this;
    this.online = undefined;
    online?.close();
    this.host?.leaveOnline();
    this.setRoomInUrl(undefined);
  }

  /** The page's address carries the room (`?room=CODE`), so it can be copied from the address bar too. */
  private setRoomInUrl(code: string | undefined): void {
    if (typeof history === 'undefined') return;
    const url = new URL(location.href);
    if (code) url.searchParams.set('room', code);
    else url.searchParams.delete('room');
    history.replaceState(history.state, '', url);
  }

  /** The next ride's break and conditions. A test of the graphics stops for them, and begins again once that ride is ready. */
  private choose(choice: SurfChoice): void {
    if (JSON.stringify(choice) === JSON.stringify(this.surfChoice)) return;
    this.surfChoice = choice;
    keepChoice(choice, localStore());
    this.updateMusic();
    this.magazine?.sea(choice);
    if (!this.autoThirty && this.benchmark) {
      this.benchmark = undefined;
      if (this.testDue) this.useMedium();
      this.cover();
    }
    this.prepareSoon();
  }

  private readonly paddleOut = () => this.startSession('ride');
  private readonly walkBeach = () => this.startSession('beach');

  /** Only one Canyon beach or surf start can own the loading card at a time. */
  private readonly startSession = oncePerFlight(async (scene: 'ride' | 'beach', retry?: boolean) => {
    const { spot, conditions } = this.surfChoice;
    if (scene === 'beach' && spot !== 'canyon') return;
    this.setLoadingText(scene === 'beach' ? 'loading.walkBeach' : 'loading.paddleOut');
    this.showLoading(true);
    this.starting = true;
    try {
      const game = await this.gameHere();
      if (!game || !this.ui.inert) return;
      // High can ask for a different sea. Settle the trial before the ride asks for it.
      if (scene === 'ride' && !this.autoThirty && this.benchmark?.trying) this.detect(this.benchmark.abandon()!);
      const view = game.viewName;
      const camera = retry && (view === 'front' || view === 'side' || view === 'behind' || view === 'overview')
        ? view : this.settings.value.gameplay.defaultCamera;
      const started = await (scene === 'beach'
        ? game.startBeach(conditions, this.seed)
        : game.startSurf(spot, conditions, this.seed, camera)).catch(() => false);
      if (!this.ui.inert) return;
      if (!started) {
        // The line of the stopped sea still stands, and offers it once more.
        if (!this.halted) this.showNotice(scene === 'beach' ? 'beach.loadError' : 'loading.error');
        return;
      }
      // A fresh worker has no reset counter from the preceding ride.
      const ended = retry ? this.tracker.endForRetry() : undefined;
      if (ended) this.finishRide(ended);
      this.hideEndCard();
      this.tracker.reset();
      this.scene = scene;
      this.stack.reset(scene);
      this.show();
    } finally {
      this.starting = false;
      this.showLoading(false);
      // Nothing began on a page that opened with a ride: the menu under it gets its waves now.
      this.setScene();
    }
  });

  /** The loading card, over everything: the game stops drawing and stepping behind it. */
  private showLoading(shown: boolean): void {
    if (shown && this.notice?.dataset.loadError !== undefined) {
      this.notice.remove();
      this.notice = undefined;
    }
    const wasInert = this.ui.inert;
    for (const part of this.root.children) if (part !== this.loading) (part as HTMLElement).inert = shown;
    this.magazine?.wait(this.loading, shown);
    this.loading.classList.toggle('is-hidden', !shown);
    const playing = this.setInput();
    if (wasInert && !shown) {
      if (playing) this.host?.canvas.focus({ preventScroll: true });
      else this.menuInput.focusDefault();
    }
    this.cover();
  }

  private updateMusic(): void {
    const surf = !!this.magazine && this.stack.base !== 'stage' && this.settings.value.audio.musicWhileSurfing;
    this.sound.music.menu(this.menuStands, this.surfChoice.conditions.time, surf);
  }

  /** Inert blocks clicks and tabbing. The window's keys and pad readers need the same rule. */
  private setInput(): boolean {
    const { current } = this.stack, { halted } = this;
    const ride = !halted && (current === 'ride' || current === 'beach' || (current === 'lesson' && !this.lessonOverlay));
    const playing = ride || (current === 'wavelab' && !halted) || current === 'stage';
    this.updateMusic();
    this.controls.enabled = !this.ui.inert && ride;
    this.menuInput.active = !this.ui.inert && !playing;
    if (this.host) this.host.lab.input.enabled = !this.ui.inert && current === 'wavelab' && !halted;
    return playing;
  }

  /**
   * The game stands still behind the loading card, and while the menu's waves are being made: each may end before the other. Behind a still it rests all the
   * time, but for the test of the graphics: that needs its pictures, drawn where nobody sees them.
   */
  private cover(): void {
    const pending = this.root.classList.contains('is-scene-pending'), tested = this.behind === 'still' && this.backdropReady && this.benchmark !== undefined;
    this.covered = !this.loading.classList.contains('is-hidden') || (pending && !tested);
    this.host?.setCovered(this.covered);
    this.syncVideo();
    // The magazine's film goes on while a ride is on its way: the page gives it the whole window then.
    const repeat = this.benchmark?.film === 'paused' && this.menuStands;
    const menu = this.magazine ? this.stack.base === 'menu' : this.menuStands;
    const still = repeat || this.settings.value.accessibility.reducedMotion;
    const shown = menu && !(this.autoThirty && tested);
    this.film.show(this.rested && shown && !still, still, shown);
  }

  private setLoadingText(key: Parameters<typeof t>[0]): void {
    if (this.loadingText) this.loadingText.textContent = t(key);
  }

  /** A riding hint's text (P9), naming the player's keys, pad or touch buttons; empty when the device has no input for it. */
  private hintText(id: HintId): string {
    if (this.touchActive()) {
      if (id === 'lean') return t('hint.lean', { keys: '← →' });
      if (id === 'crouch') return t('hint.crouch', { keys: t('touch.crouch') });
      if (id === 'compress') return t('hint.compress', { keys: t('touch.compress') });
      if (id === 'snap') return t('hint.snap', { keys: t('touch.snap') });
      // Touch: the pop-up button reels the leash.
      if (id === 'reel') return t('hint.reel', { keys: t('touch.popUp') });
      return '';
    }
    const { bindings } = this.settings.value.controls;
    const pad = this.controls.lastDevice === 'gamepad';
    const kind = this.controls.lastPadKind;
    // With the press of the back foot live, Snap has no word for the key they share (`shownInputs`).
    const first = (device: 'keyboard' | 'gamepad', action: Action) => shownInputs(bindings, device, action, this.game.backFootLive === true)[0];
    const label = (action: Action) => (pad ? buttonLabel(first('gamepad', action) as number | undefined, kind) : keyLabel(first('keyboard', action) as string | undefined));
    const trimStick = t(stickOf('trimForward', this.settings.value.controls) === 'right' ? 'hud.rightStick' : 'hud.stick');
    const keys = id === 'lean' ? (pad ? t('hud.stick') : `${label('steerLeft')} ${label('steerRight')}`)
      : id === 'trim' ? (pad ? trimStick : `${label('trimForward')} ${label('trimBack')}`)
        : id === 'reel' ? label('popUp')
          : label(id);
    // Nothing bound (an action newer than the player's saved bindings): no hint to give.
    if (keys === '—') return '';
    return t(`hint.${id}`, { keys });
  }

  /** The key, button or stick each action is on for the device in use: the lesson card's keys and prompts (spec L2). */
  private readonly actionLabel: ActionLabel = (action) => {
    if (this.touchActive()) {
      const touch: Partial<Record<Action, StringKey>> = {
        paddle: 'touch.paddle', popUp: 'touch.popUp', crouch: 'touch.crouch', compress: 'touch.compress', snap: 'touch.snap', steerLeft: 'touch.left', steerRight: 'touch.right',
      };
      const key = touch[action];
      return key ? t(key) : '—';
    }
    const { bindings } = this.settings.value.controls;
    if (this.controls.lastDevice !== 'gamepad') return keyLabel(shownInputs(bindings, 'keyboard', action, this.game.backFootLive === true)[0] as string | undefined);
    const stick = stickOf(action, this.settings.value.controls);
    if (stick) return t(stick === 'right' ? 'hud.rightStick' : 'hud.stick');
    return buttonLabel(bindings.gamepad[action][0], this.controls.lastPadKind);
  };

  /** The lesson's scene: the ride HUD, and whatever covers the wave (the card, the pass card, How to…). */
  private lessonScreen(): Node[] {
    const flow = this.lessonFlow;
    if (this.magazine && this.lessonOverlay) return [this.lessonPaper()];
    this.rideHud.showInColumn();
    const nodes: Node[] = [this.rideHud.root];
    if (DEV_TOOLS && this.game.school.provisional) nodes.push(el('p', { class: 'school-provisional', text: 'Provisional wave' }));
    const lesson = flow?.lesson;
    if (lesson && this.lessonOverlay === 'card') {
      nodes.push(createLessonCard(lessonCardModel(lesson, this.actionLabel), {
        go: () => void this.beginAttempt(),
        list: () => this.toSchool(),
      }, flow.state === 'attempt' ? 'pause.resume' : 'school.go'));
    }
    if (lesson && this.lessonOverlay === 'pass') {
      const next = LESSONS[LESSONS.indexOf(lesson) + 1];
      nodes.push(createPassCard(t(`lesson.${lesson.id}.title` as StringKey), {
        ...(next ? { next: () => void this.switchLesson(next) } : {}),
        again: () => void this.againLesson(),
        list: () => this.toSchool(),
      }));
    }
    if (this.lessonOverlay === 'howto') {
      nodes.push(createHowTo(LESSONS.map((each) => lessonCardModel(each, this.actionLabel)), () => {
        this.lessonOverlay = undefined;
        this.show();
      }));
    }
    return nodes;
  }

  /** In the magazine the same three stand on paper beside the wave, with nothing over it; to the wave and to the next lesson the picture glides home first. */
  private lessonPaper(): Node {
    const flow = this.lessonFlow!, { lesson } = flow, list = () => this.toSchool(), card = (each: Lesson) => lessonCardModel(each, this.actionLabel);
    if (!lesson || this.lessonOverlay === 'howto') return createHowToPage(LESSONS.map(card), () => this.closeOverlay());
    if (this.lessonOverlay === 'card') return createLessonPage(card(lesson), { go: () => this.home(() => void this.beginAttempt()), list }, flow.state === 'attempt' ? 'pause.resume' : 'school.go');
    const next = LESSONS[LESSONS.indexOf(lesson) + 1], title = ({ id }: Lesson) => t(`lesson.${id}.title` as StringKey);
    return createPassPage(title(lesson), {
      ...(next ? { next: { title: title(next), go: () => this.home(() => void this.switchLesson(next)) } } : {}), again: () => this.home(() => void this.againLesson()), list,
    });
  }

  /** One step back from it: to the wave where one is being ridden, else to the list of lessons. */
  private closeOverlay(): void {
    const { lessonOverlay, lessonFlow } = this;
    if (!lessonOverlay) return;
    if (lessonOverlay === 'pass' || (lessonOverlay === 'card' && lessonFlow?.state !== 'attempt')) this.toSchool();
    else this.home(() => {
      if (this.lessonOverlay !== lessonOverlay) return;
      this.lessonOverlay = undefined;
      this.show();
    });
  }

  /** A frame of the lesson: the attempt read against its goal, a miss's restart, and the HUD's two lines. */
  private lessonFrame(seconds: number): void {
    const flow = this.lessonFlow!;
    if (!this.lessonOverlay) {
      if (flow.state === 'attempt') {
        const frame = this.game.school.frame();
        if (frame) flow.frame(frame);
        // The frame may have passed the lesson (the narrowing above cannot see it).
        if ((flow.state as FlowState) === 'passed') this.lessonPassed();
      } else if (flow.state === 'missed') {
        const next = flow.tick(seconds);
        if (next === 'restart') {
          void this.restartAttempt();
        } else if (next === 'card') {
          this.lessonOverlay = 'card';
          this.show();
        }
      }
    }
    const ride = this.game.rideStatus;
    const keys = this.promptKeys();
    const hud = lessonHud(flow, this.actionLabel, keys.retry);
    // The ride's own "Pop up now" wins while it shows: it is the moment the pop-up and catch lessons teach.
    const prompt = ride?.cue && flow.state === 'attempt' ? undefined : hud.prompt;
    this.rideHud.update(ride, this.settings.value.gameplay.units, keys, true, hud.coach, prompt);
    this.rideHud.updateStance(this.controls.lastRequest, ride?.phase === 'standing', this.settings.value.gameplay.stanceReadout);
  }

  /**
   * A lesson, or Free Practice (no lesson): its sea builds from the recording behind
   * the loading card, then the lesson's card shows over it (Free Practice rides at
   * once). A wave that will not load says so on the School screen. `again`: the one under
   * way, seen as it was, and ridden at once.
   */
  private async openLesson(lesson: Lesson | undefined, freeStart: LessonStart = 'pocket', again = false): Promise<void> {
    if (this.schoolBusy) return;
    this.schoolBusy = true;
    const start = lesson?.start ?? freeStart;
    const view = again ? this.game.viewName as RideView : lesson?.view ?? (start === 'pocket' ? 'behind' : 'front');
    this.setLoadingText('loading.school');
    this.showLoading(true);
    let started = false;
    try {
      started = (await (await this.gameHere())?.school.enter(start, view, !lesson)) === true;
      this.schoolError = started ? undefined : t('school.loadError');
    } catch (error) {
      console.warn('The lesson wave did not load.', error);
      this.schoolError = t('school.loadError');
    } finally {
      this.showLoading(false);
      this.schoolBusy = false;
    }
    if (!started || this.way.why === 'lost') {
      if (this.stack.current === 'school') this.show();
      return;
    }
    this.hideEndCard();
    this.lessonStart = start;
    if (!again) this.lessonFlow = new LessonFlow(lesson, { start });
    this.lessonFresh = true;
    this.lessonOverlay = lesson && !again ? 'card' : undefined;
    if (!this.lessonOverlay) this.lessonFlow!.start();
    this.scene = 'lesson';
    this.stack.reset('lesson');
    this.show();
  }

  /** Start from the card (a fresh attempt, the wave restarted unless it still stands where it was placed), or back to the wave. */
  private async beginAttempt(): Promise<void> {
    const flow = this.lessonFlow;
    if (!flow) return;
    this.lessonOverlay = undefined;
    if (flow.state !== 'attempt') {
      if (!this.lessonFresh) await this.game.school.restart(this.lessonStart, 'kept');
      flow.start();
    }
    this.lessonFresh = false;
    this.show();
  }

  /** The same wave again, now: a miss's restart, R, or Restart. */
  private async restartAttempt(view?: 'kept'): Promise<void> {
    const flow = this.lessonFlow;
    if (!flow) return;
    await this.game.school.restart(this.lessonStart, view);
    flow.start();
    this.lessonFresh = false;
  }

  /** Passed: remembered, the matching Surf hint retired, and the pass card over the held wave. */
  private lessonPassed(): void {
    const lesson = this.lessonFlow?.lesson;
    if (!lesson) return;
    this.schoolProgress.pass(lesson.id);
    if (lesson.hint) this.hintBook.succeeded(lesson.hint);
    this.sound.playUi('chime');
    this.lessonOverlay = 'pass';
    this.show();
  }

  private async againLesson(): Promise<void> {
    this.lessonOverlay = undefined;
    await this.restartAttempt('kept');
    this.show();
  }

  /** The next lesson on the same wave: no rebuild, the wave restarted for its start, its card. */
  private async switchLesson(lesson: Lesson): Promise<void> {
    this.lessonStart = lesson.start;
    this.lessonFlow = new LessonFlow(lesson);
    this.lessonOverlay = 'card';
    await this.game.school.restart(lesson.start, lesson.view);
    this.lessonFresh = true;
    this.show();
  }

  /** Lessons: out of the lesson and back to the School's list. */
  private toSchool(): void {
    this.leaveLesson();
    this.stack.reset('menu');
    this.stack.push('school');
    this.show();
  }

  private leaveLesson(): void {
    if (!this.lessonFlow) return;
    this.lessonFlow = undefined;
    this.lessonOverlay = undefined;
    this.game.school.leave();
  }

  /** The keys (or pad buttons) the prompts name, from the player's bindings and last-used device. */
  private promptKeys(): PromptKeys {
    // On touch the prompts name the on-screen buttons; paddling out again is the end card's Replay.
    if (this.touchActive()) return { popUp: t('touch.popUp'), retry: t('touch.retry') };
    const { bindings } = this.settings.value.controls;
    const pad = this.controls.lastDevice === 'gamepad';
    const label = (action: Action) => (pad ? buttonLabel(bindings.gamepad[action][0], this.controls.lastPadKind) : keyLabel(bindings.keyboard[action][0]));
    return { popUp: label('popUp'), retry: label('retry') };
  }

  /** The touch buttons: labelled from the strings, Pop up wired, shown per the Touch controls setting. */
  private bindTouch(): void {
    const label = (id: string, key: Parameters<typeof t>[0], aria = false) => {
      const button = document.getElementById(id);
      if (!button) return;
      if (aria) button.setAttribute('aria-label', t(key));
      else button.textContent = t(key);
    };
    label('touch-paddle', 'touch.paddle');
    label('touch-popup', 'touch.popUp');
    label('touch-crouch', 'touch.crouch');
    label('touch-compress', 'touch.compress');
    label('touch-snap', 'touch.snap');
    label('touch-left', 'touch.left', true);
    label('touch-right', 'touch.right', true);
    document.getElementById('touch-popup')?.addEventListener('pointerdown', (event) => {
      event.preventDefault();
      this.controls.requestGetUp();
    });
  }

  private touchActive(): boolean {
    const { touchControls } = this.settings.value.gameplay;
    const coarse = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;
    return touchControls === 'on' || (touchControls === 'auto' && coarse);
  }

  /** UI scale, reduced motion, high contrast, touch and handedness, from the settings. */
  private applyAccessibility(): void {
    const { accessibility, controls } = this.settings.value;
    applyAccessibility(this.root, accessibility, this.touchActive(), controls.handedness);
    this.host?.setReducedMotion(accessibility.reducedMotion);
  }

  /** A ride on a phone held upright suggests turning it sideways, once per visit. */
  private needsRotateHint(): boolean {
    return !this.rotateDismissed && this.touchActive() && window.innerHeight > window.innerWidth;
  }

  private rotateHintElement(): HTMLElement {
    this.rotateHint ??= el('button', {
      class: 'rotate-hint',
      attrs: { type: 'button' },
      text: t('hud.rotate'),
      on: {
        click: () => {
          this.rotateDismissed = true;
          this.rotateHint?.remove();
        },
      },
    });
    return this.rotateHint;
  }

  /** The Wave Lab (spec L1): its sea builds behind the loading card, from the settings applied last time. */
  private readonly enterWaveLab = oncePerFlight(async () => {
    this.setLoadingText('loading.lab');
    this.showLoading(true);
    let started;
    try {
      started = await (await this.gameHere())?.lab.enter(this.labStore.value);
    } catch {
      started = false;
    } finally {
      this.showLoading(false);
    }
    if (this.way.why === 'lost') return;
    if (!started) return this.showNotice('loading.error');
    this.hideEndCard();
    this.labDraft = structuredClone(this.labStore.value);
    this.labUiHidden = false;
    this.scene = 'wavelab';
    this.stack.reset('wavelab');
    this.show();
  });

  /** The lab's screen, over its sea: edits apply the light and look at once; the sea rebuilds on Apply. */
  private createLabScreen(): HTMLElement {
    const draft = this.labDraft ?? structuredClone(this.labStore.value);
    const clock = this.game.lab.clock;
    const refresh = () => this.labScreen?.update(this.labView());
    this.labScreen = this.game.screens.createWaveLabScreen({
      settings: draft, running: this.labStore.value, devTools: DEV_TOOLS, touch: this.touchActive(), units: this.settings.value.gameplay.units,
      scale: this.settings.value.gameplay.surfScale, bigWaveLight: this.bigWaveLight('rich'),
    }, {
      change: (next) => {
        this.labDraft = next;
        this.game.lab.setLight(next);
        this.game.lab.setWaterLook(next.waterLook);
      },
      apply: (next) => void this.rebuildLab(next, false),
      newSea: (next) => void this.rebuildLab(next, true),
      follow: () => {
        this.game.lab.toggleFollow();
        refresh();
      },
      togglePause: () => {
        clock.togglePause();
        refresh();
      },
      step: () => clock.step(),
      setScale: (scale) => {
        clock.setScale(scale);
        refresh();
      },
      jump: (point) => this.game.lab.jump(point),
      hideUi: () => this.toggleLabUi(),
      menu: () => this.pause(),
      stick: (x, y) => this.game.lab.input.setStick(x, y),
      rise: (value) => this.game.lab.input.setRise(value),
      ...(DEV_TOOLS ? { soundCheck: () => {
        const place = el('div', { attrs: { style: 'display: contents' } });
        void import('./SoundCheck').then(({ createSoundCheck }) => place.append(createSoundCheck(() => this.sound.audioEngine)));
        return place;
      } } : {}),
    });
    this.labScreen.update(this.labView());
    return this.labScreen.root;
  }

  /** How this player reads surf (the wave-sizes spec): the chosen scale, against the chosen surfer's height. */
  private surfWords(): SurfWords {
    const { gameplay, surfer } = this.settings.value;
    return { units: gameplay.units, scale: gameplay.surfScale, surferHeight: surferHeight(surfer.body) };
  }

  private labView() {
    const { lab } = this.game;
    return {
      paused: lab.clock.paused, scale: lab.clock.scale, following: lab.following, uiHidden: this.labUiHidden,
      info: lab.info(this.settings.value.gameplay.units, this.surfWords()), ...(DEV_TOOLS ? { readout: lab.readout } : {}),
    };
  }

  /** H, X, Hide or Show: the lab's interface goes, or comes back. */
  private toggleLabUi(): void {
    if (this.stack.current !== 'wavelab') return;
    this.labUiHidden = !this.labUiHidden;
    this.labScreen?.update(this.labView());
  }

  /** Apply or New sea: rebuild behind the loading card; the applied settings are remembered. */
  private async rebuildLab(next: WaveLabSettings, newSea: boolean): Promise<void> {
    if (this.labRebuilding) return;
    this.labRebuilding = true;
    this.setLoadingText('loading.lab');
    this.showLoading(true);
    try {
      if (!(await this.game.lab.apply(next, newSea))) return;
      this.labStore.save(next);
      this.labDraft = structuredClone(next);
      this.labScreen?.setRunning(next);
    } catch {
      if (this.way.why !== 'lost' && !this.halted) this.showNotice('loading.error');
    } finally {
      this.showLoading(false);
      this.labRebuilding = false;
    }
  }

  /** Leaving the lab keeps its light and look for next time (the sea only as applied), and hands the scene back. */
  private leaveWaveLab(): void {
    if (this.scene !== 'wavelab') return;
    this.keepLabDraft();
    this.game.lab.leave();
  }

  /** The light and the look last set in the Lab wait there for the next visit. */
  private keepLabDraft(): void {
    const draft = this.labDraft;
    if (draft) this.labStore.save({ ...this.labStore.value, sunHeight: draft.sunHeight, sunDirection: draft.sunDirection, waterLook: draft.waterLook });
    this.labScreen = undefined;
    this.labDraft = undefined;
  }

  /**
   * What stands behind the menus, which never wait for it. First the ride chosen last is made ready; then the menu's waves come, where they are seen or the
   * graphics are to be tested on them. Waves that run already go on while another ride is made ready (`live`). Until new ones stand, the picture is there.
   */
  private async openBackdrop(reason: 'open' | 'prepare' | 'redetect' = 'open'): Promise<void> {
    const due = this.testDue, still = this.behind === 'still', first = this.backdropSpot === undefined;
    const live = reason === 'prepare' && !still && this.backdropReady && (!due || this.game.backdropRunning);
    this.scene = 'backdrop';
    if (!live) {
      this.backdropReady = false;
      this.root.classList.add('is-scene-pending');
    }
    this.clearEarlier();
    if (!this.autoThirty) {
      this.benchmark = undefined;
      if (due) this.useMedium();
      clearTimeout(this.prepareTimer);
    }
    this.cover();
    const turn = this.preparing = Symbol();
    const prepare = reason === 'prepare' || (reason === 'open' && (due ? !this.autoThirty : first || still));
    if (prepare) await this.prepareRide(!live);
    if (this.preparing !== turn || this.scene !== 'backdrop') return;
    if (prepare && !this.menuStands) {
      this.preparing = undefined;
      this.scene = undefined;
      return;
    }
    if (!this.prepared) {
      this.prepared = true;
      this.fetchSounds();
    }
    if (!live && (!still || this.testDue)) {
      const spot = this.testDue ? 'canyon' : this.surfChoice.spot;
      this.backdropSpot = spot;
      const shown = await this.game.showBackdrop(spot, this.surfChoice.conditions.time).catch(() => false);
      if (this.preparing !== turn || this.scene !== 'backdrop') return;
      this.backdropReady = shown && this.stack.base === 'menu';
      if (this.backdropReady && !still) this.root.classList.remove('is-scene-pending');
    }
    this.preparing = undefined;
    if (!this.backdropReady) return;
    this.warmup = 0;
    this.startBenchmarkIfNeeded();
    this.cover();
    if (this.autoThirty || !prepare) this.prepareSoon();
  }

  /** The waves behind the menus have broken down: the picture stands there at once, and new ones come without a word. The menus never wait for them. */
  private mendWaves(): void {
    if (this.scene !== 'backdrop' || this.way.why === 'lost') return;
    if (this.backdropReady) {
      this.root.classList.add('is-scene-pending');
      this.backdropReady = false;
      this.benchmark = undefined;
      // A round on its way, or about to begin, ends here; the next ride is made ready again with the new waves.
      clearTimeout(this.prepareTimer);
      this.preparing = undefined;
      this.cover();
    }
    const now = performance.now();
    if (this.preparing || now < this.mendFrom) return;
    this.mendFrom = now + MEND_EVERY_MS;
    void this.openBackdrop();
  }

  /** The menus are what the player sees, with no card over them. */
  private get menuStands(): boolean {
    return this.stack.base === 'menu' && this.loading.classList.contains('is-hidden');
  }

  /** The graphics are to be tested on the menu's waves. */
  private get testDue(): boolean {
    return needsDetection(this.settings.value.graphics, this.settings.value.detected, this.adapter, this.autoThirty);
  }

  /** The next ride's sea and sky; `whole`: its scene too, while nothing of the game is seen. */
  private async prepareRide(whole: boolean): Promise<void> {
    const { spot, conditions } = this.surfChoice, turn = this.preparing;
    if (whole) this.backdropReady = false;
    // What fails here (a file of the sea not to be had) is asked for again by the ride itself, which can say so.
    const ready = await this.game.prepareRide(spot, conditions, this.seed, whole ? this.settings.value.gameplay.defaultCamera : undefined).catch(() => false);
    if (!ready || turn !== this.preparing || this.behind !== 'still' || (this.autoThirty && this.testDue)) return;
    this.rested = true;
    this.cover();
  }

  /** The next ride again, once the choice has rested a moment. The test of the graphics waits for it: it times the menu's waves, which this would slow. */
  private prepareSoon(): void {
    if (!this.autoThirty) {
      if (this.benchmark || this.scene !== 'backdrop' || !this.menuStands) return;
      // Supersede both awaits in openBackdrop as soon as the choice changes.
      this.preparing = Symbol();
    }
    clearTimeout(this.prepareTimer);
    this.prepareTimer = setTimeout(() => {
      if (!this.host || this.scene !== 'backdrop' || this.benchmark) return;
      if (this.autoThirty) {
        if (this.menuStands && !(this.behind === 'still' && this.testDue)) void this.prepareRide(this.behind === 'still');
      } else if (this.menuStands) void this.openBackdrop('prepare');
      else this.scene = undefined;
    }, PREPARE_AFTER_MS);
  }

  /** A saved Low would freeze the waves before the test could measure them. */
  private clearEarlier(): void {
    const { detected } = this.settings.value;
    if (!detected || !this.testDue) return;
    this.earlier = detected.adapter === this.adapter ? detected : undefined;
    this.settings.setDetected(undefined);
  }

  /** Auto is tested on Medium's values: a re-detect or a new card may hold another level's, and a trial High's. */
  private useMedium(): void {
    const { graphics } = this.settings.value;
    const medium = withPreset(graphics, 'auto');
    if ((Object.keys(PRESETS.medium) as (keyof typeof PRESETS.medium)[]).some((key) => graphics[key] !== medium[key])) {
      this.settings.update('graphics', medium);
    }
  }

  private startBenchmarkIfNeeded(): void {
    if (!this.benchmark && this.testDue) {
      // Asked for again over another spot's waves (Settings' Re-detect): the Canyon's come first.
      if (this.scene === 'backdrop' && this.backdropSpot !== 'canyon') {
        void this.openBackdrop('redetect');
        return;
      }
      this.benchmark = new AutoBenchmark(this.autoThirty);
      this.useMedium();
      this.warmup = 0;
    }
  }

  /** Take the benchmark's verdict: Auto's values follow it. */
  private detect(verdict: Omit<Detection, 'adapter'>): void {
    // Beside the film a computer near the limit looks slower than it is: a Low is asked for once more, over the still alone.
    if (verdict.preset === 'low' && this.benchmark?.film === 'played') {
      this.benchmark = new AutoBenchmark();
      this.benchmark.film = 'paused';
      this.warmup = 0;
      this.cover();
      return;
    }
    const result = { ...verdict, adapter: this.adapter };
    this.take(result);
    if (result.lowPerformance && !this.slowSeaTold && !this.settings.value.seen.lowPerformanceNotice) this.showLowPerformanceNotice();
  }

  private take(result: Detection): void {
    this.benchmark = undefined;
    this.cover();
    this.prepareSoon();
    this.earlier = undefined;
    this.settings.setDetected(result);
    const { graphics } = this.settings.value;
    if (graphics.preset === 'auto') this.settings.update('graphics', withPreset(graphics, 'auto', result));
  }

  /** `?autoThirty=on`: the menu's sea on the processor is far behind real time while the pictures are on time, so nothing else says it. Once. */
  private tellSlowSea(status: SurfZoneStatus | undefined): void {
    if (this.slowSeaTold || this.stack.base !== 'menu' || !this.backdropReady) return;
    if (!this.cardAsked) {
      this.cardAsked = true;
      void webGpuAvailable().then((available) => { this.card = available; });
    }
    const why = this.game.screens.seaNotice(status, this.card);
    if (!why) return;
    this.slowSeaTold = true;
    if (why === 'restart') this.showNotice('notice.slowSea.title', 'notice.slowSea.restart');
    else if (!this.settings.value.seen.slowSeaNotice) this.showNotice('notice.slowSea.title', 'notice.slowSea.browser', 'slowSeaNotice');
  }

  private showLowPerformanceNotice(): void {
    this.showNotice('notice.lowPerformance.title', 'notice.lowPerformance.body', 'lowPerformanceNotice');
  }

  /** A notice over the menu; `seen`: what its Dismiss remembers. */
  private showNotice(title: StringKey, body?: StringKey, seen?: 'lowPerformanceNotice' | 'slowSeaNotice'): void {
    this.notice?.remove();
    const dismiss = el('button', {
      class: 'strip-button', attrs: { type: 'button' }, dataset: { nav: '' }, text: t('notice.dismiss'),
      on: {
        click: () => {
          if (seen) this.settings.markSeen(seen);
          this.notice?.remove();
          this.notice = undefined;
          this.menuInput.focusDefault();
        },
      },
    });
    this.notice = el('aside', { class: 'notice', attrs: { role: 'status' } },
      el('h2', { text: t(title) }),
      body && el('p', { text: t(body) }),
      dismiss);
    if (!body) this.notice.dataset.loadError = '';
    this.ui.append(this.notice);
  }
}
