import {
  ACESFilmicToneMapping,
  AmbientLight,
  Color,
  CubeCamera,
  DirectionalLight,
  FogExp2,
  NeutralToneMapping,
  PerspectiveCamera,
  PMREMGenerator,
  Scene,
  WebGLRenderer,
  WebGLCubeRenderTarget,
  WebGLRenderTarget,
  Vector2,
  Vector3,
  type Group,
  type Mesh,
  type Object3D,
  type Texture,
} from 'three';
import { beachGround } from './game/BeachGround';
import type { Controls } from './game/Controls';
import { LockedFrameCap, advanceFrameClock, frameCapSwitch, frameDue } from './game/frameLimit';
import { drawnOnceSwitch, foamPaceSwitch, snapshotPaceSwitch, stepsPerPicture } from './game/snapshotPace';
import { PictureHold, pictureHoldRule, pictureHoldSwitch, type PictureHoldRule } from './game/pictureHold';
import { PictureClock, PictureGuard, pictureGuardSwitch } from './game/pictureGuard';
import { StepClock } from './game/stepClock';
import { SeaGuard, guardTrySwitch, guardedFrameInterval, guardedPixelRatio, seaGuardSwitch, type SeaGuardSample } from './game/seaGuard';
import { autoThirtySwitch } from './game/autoThirty';
import { CardClock } from './game/cardClock';
import { ownSurferDetail, PRESETS, resolveGraphics, withGlowOverride, withPreset, type ResolvedGraphics } from './game/Graphics';
import { schoolPocketReflex, showsPocketReflex } from './game/pocketReflex';
import type { StanceName } from './physics/riderPosture';
import type { GameplaySettings, SettingsStore } from './game/Settings';
import { DEFAULT_SURFER, SURFER_BODIES, type SurferSettings } from './game/SurferChoice';
import { DEV_TOOLS, devFlag, devParam } from './devTools';
import { pageStart } from './pageStart';
import { simulatedSeconds } from './game/timeScale';
import { DEFAULT_PHYSICAL_SETTINGS, GPU_TIER_COMPONENTS, PhysicalMode, backFootLive, snapFanSwitch, startOutSwitch, swellFor, testWaveSwitch, turnForceSwitch, webGpuAvailable, canyonFaceSwitch, type PhysicalSettings, type SurfZoneHostFactory } from './game/PhysicalMode';
import { setSteepLanes } from './wave/steepMap';
import { TestWaveRun, testWaveOverrides } from './game/testWave';
import { TEST_WAVE, foamFelt } from './wave/testWave';
import { surfZoneSea } from './wave/SurfZoneSimulation';
import { OnlinePlay, type OnlinePhase } from './game/OnlinePlay';
import type { OnlineController } from './net/OnlineController';
import { ONLINE_QUEUE } from './net/OnlinePacer';
import { decompress } from './wave/surfZoneState';
import { INTERPOLATION_DELAY, createRemoteState, type RemoteState } from './net/RemoteSurfers';
import { RemoteSurferViews } from './scene/RemoteSurferViews';
import { RemoteSpray } from './net/remoteSpray';
import { NameTags, type TagEntry } from './ui/NameTags';
import { t } from './ui/strings';
import { LocalSurfZone } from './game/SurfZoneHost';
import { StillFrameGate } from './game/StillFrameGate';
import { DEFAULT_CONDITIONS, TIMES, backdropSettings, physicalSettingsFor, offeredPoolWaves, poolBarrelChoice, ridesAsPractice, type SurfConditions, type SwellSize, type TimeOfDay } from './game/SurfConditions';
import type { WaterLook } from './scene/water/waterLook';
import { poolFoamOf, poolSeaConfig } from './scene/water/poolSea';
import { poolSkyFor } from './scene/water/poolSky';
import { setLightThrift, setMediumLightLook, setWaterDetailForGraphics } from './scene/water/mediumLight';
import { drawMoodMap, moodMapCan } from './scene/water/moodMap';
import { DISPLAY_EXPOSURE, setWaterLight, waterLightLevel, waterLightState, type WaterLightLevel } from './scene/water/waterLight';
import { hourLight, hourSand, moodHourOf, moodHours, moodHoursConfig, moodHoursSwitch, moodLight, setMoodHour, MOOD_HOURS } from './scene/water/moodHours';
import { moodByHour, setWaterMoodWanted, waterMood, waterMoodConfig } from './scene/water/waterMood';
import { SeaAhead } from './game/seaAhead';
import { setBoardGrooveWanted } from './scene/water/boardGrooveGlsl';
import { SmoothedPicture } from './scene/SmoothedPicture';
import { PICTURE_SAMPLES, setSteadyMediumWanted, steadyAsked, steadyMedium } from './scene/water/steadyMedium';
import { setFoamEngineWanted } from './scene/water/foamEngine';
import { setBoardDropsWanted } from './scene/boardDrops';
import { foamAlbedoMode, setFoamAlbedo, type FoamAlbedoValue } from './scene/water/foamAlbedo';
import type { RideView } from './scene/SpectatorCamera';
import { RIDER_SNAPSHOT, SURF_ZONE_STEP, SWIM_BITS, type SurfZoneStatus } from './wave/SurfZoneRunner';
import { rideLineupOffset, withoutOldTubes, type SurfZoneConfig } from './wave/SurfZoneSimulation';
import type { RideFrame } from './game/RideTracker';
import type { SoundFrame } from './audio/soundMapping';
import type { ListenerPose } from './audio/AudioEngine';
import { WorkerSurfZone } from './game/WorkerSurfZone';
import { Environment } from './scene/Environment';
import { barLayout, canyonBar } from './scene/CanyonBar';
import { barAsDrawn } from './scene/beachRunBar';
import { BeachWalker, type BeachFootContact, type BeachWalkerTerrain } from './scene/BeachWalker';
import { BeachReflection } from './scene/BeachReflection';
import { BeachSpray } from './scene/BeachSpray';
import { ShoreMist } from './scene/ShoreMist';
import type { SprayPoints } from './scene/SprayPoints';
import { WaterDrips } from './scene/WaterDrips';
import { BeachFootprints } from './scene/BeachFootprints';
import { beachSandDeep } from './scene/beachSandSwitch';
import { DeepSand } from './scene/sand/DeepSand';
import { beachFirmness, WALK_PACE } from './scene/beachRunGait';
import { moodSkyLoads } from './scene/moodSky';
import { filesHere } from './scene/filesHere';
import { PhotoSky, sunElevationFromSlider, webLoads } from './scene/PhotoSky';
import { airSunConfig, applyAirSun } from './scene/water/airSun';
import { applyHorizonHaze, horizonHazeUniforms } from './scene/water/horizonHaze';
import { setHazeLandLook } from './scene/water/hazeLand';
import { riderLight } from './scene/character/riderLight';
import { PlaceLight } from './scene/water/placeLight';
import { lookSwitchState } from './scene/water/lookSwitches';
import { SeeThroughLayer, sunShare } from './scene/water/seeThrough';
import { filesComing, ReadyPrograms, waitFor, withEverything } from './scene/readyPrograms';
import { ShadowRig, parseShadowLevel } from './scene/ShadowRig';
import { WaterSurface } from './scene/WaterSurface';
import { useCombinedTextureUnitLimit } from './scene/rendererTextureUnits';
import { GlowPass } from './scene/GlowPass';
import { SunDisc } from './scene/SunDisc';
import { PhotoBackground } from './scene/PhotoBackground';
import { agxPreimage, agxPreimageRing, glowSamples, type Rgb } from './scene/glowMath';
import { CAUSTIC_WINDOW, CausticMap } from './scene/CausticMap';
import { FftChop } from './scene/FftChop';
import { FlatSurfaceSource } from './scene/FlatSurfaceSource';
import type { ReadoutRow } from './wave/SwellReadout';
import { Autopilot, autopilotView } from './dev/Autopilot';
import type { SkinnedSurfer } from './scene/character/SkinnedSurfer';
import type { SpotName } from './wave/Bathymetry';
import type { GameHost, LabHost, SchoolHost } from './ui/App';
import type { FirstFiles } from './ui/gameWay';
import { surferFile } from './scene/character/surferFiles';
import * as screens from './ui/gameScreens';
import { WaveLab } from './game/waveLab/WaveLab';
import { FlyInput } from './game/waveLab/FlyInput';
import { labWater, type WaveLabSettings } from './game/waveLab/labSettings';
import { SchoolSession } from './game/school/SchoolSession';
import { lessonConfig, startPlacement } from './game/school/lessonWave';
import type { FlowFrame } from './game/school/lessonFlow';
import type { RideInput, RiderPlacement } from './physics/RideSession';

/** `?demo`: a Surf ride the dev autopilot rides (`?demo=line` holds a line; otherwise S-turns). */
const demoMode = devParam('demo');
/** `?testWave=ride|catch` (and `?testFoam=on`): every Surf session is the test wave, restarted on the same wave (src/game/testWave.ts). */
const testWave = testWaveSwitch();
/** The water's colour seen from below: the underwater fog and background. */
const UNDERWATER = '#367e83';
const UNDERWATER_FOG = 0.035;
/** The light before any scene sets its own: the menu's. */
/** The light before a scene has its own (the dev tools' bare stage). */
const START_SUN = TIMES[DEFAULT_CONDITIONS.time];
/** Seconds the menu's waves run before holding still on the Low preset. */
const BACKDROP_SETTLE_SECONDS = 1.5;
/** How long a scene's programs wait for its pictures and models, ms (`makeReady`). */
const READY_FILES_MS = 10000;
/** How long after a failed fetch the sky's photo is asked for again, ms: the first time, the second, the third, and every time after. */
const SKY_AGAIN = [2000, 6000, 20000, 60000] as const;
/** `?record`: a dev tool films an autopilot ride frame by frame (src/dev/rideRecorder.ts); the page's own clock stays off. */
const recordRequested = devFlag('record');
/** `?waterSheet`: a dev tool renders fixed water shots, Classic beside Rich, under each sky (src/dev/waterSheet.ts; G8). */
const waterSheetRequested = devFlag('waterSheet');
/** `?particleBench`: a dev tool times the whitewater's particles on a heavy sea (src/dev/particleBench.ts). */
const particleBenchRequested = devFlag('particleBench');
/** `?inpage&boardSprayStrip`: a dev tool films the boards' spray on the Wave Pool, frame by frame (src/dev/boardSprayStrip.ts). */
const boardSprayStripRequested = devFlag('boardSprayStrip');
/** `?inpage&duckDiveStrip`: a dev tool films a timed duck-dive at the Canyon or on a still sea (src/dev/duckDiveStrip.ts). */
const duckDiveStripRequested = devFlag('duckDiveStrip');
/** `?inpage&lookStills`: a dev tool shoots fixed A/B stills of round G1's look switches and times them (src/dev/lookStills.ts). */
const lookStillsRequested = devFlag('lookStills');
/** `?seaGuard=on` (round G7, docs/research/sea-guard): the drawing gives way when the sea falls behind real time (`seaGuard.ts`). */
const seaGuardRequested = seaGuardSwitch();
/** `?guardTry=late` (docs/research/sea-step-2026-12-24): the guard doesn't count the first half second after it steps back up. */
const guardTryLate = guardTrySwitch();
/** `?autoThirty=on` (docs/research/m1-30fps-2026-12-25/AUTO30.md): Auto may come to 30 pictures a second, and the guard goes there before it makes the picture small. */
const autoThirtyRequested = autoThirtySwitch();
/** `?pictureHold=step|fence|both|off` (docs/research/sea-step-2026-12-24): a picture is left out while the card is behind (`pictureHold.ts`). By itself `step` with the live foam. */
const pictureHoldRequested = pictureHoldSwitch();
/** `?pictureGuard=on` (docs/research/picture-guard-2026-12-31): the picture gives way as soon as pictures come late, and stays as sharp as the waves let it (`pictureGuard.ts`). */
const pictureGuardRequested = pictureGuardSwitch();
/** `?frameCap=lock` (frame-gap round, docs/research/frame-gaps-2026-12-12): the frame cap counts the display's frames (`frameLimit.ts`). */
const frameCapRequested = frameCapSwitch();
/** `?snapshotPace=picture` (docs/research/m1-30fps-2026-12-25/SEA-STEP.md): at the 30 pictures limit the sea's two steps for a picture share one snapshot (`snapshotPace.ts`); with `=once` what only the picture reads is worked out once for them. */
const snapshotPaceRequested = snapshotPaceSwitch();
const drawnOnceRequested = drawnOnceSwitch();
// `?turnForce=on`: a steering key held in the low turn asks for less than the full stick (`KEY_TURN`), and for all of it from the moment the stick has gone over until the surfer rides straight again. Not in a room, where the switch is off.
const turnForceRequested = turnForceSwitch().turnForce === 'on';
/** `?foamPace=picture` (docs/research/m1-30fps-2026-12-25/orders/foam-near.md): at the 30 pictures limit the live foam takes one step for a picture (`foamLong.ts`). */
const foamPaceRequested = foamPaceSwitch();
/** `?waterSheet&compute=gpu` (or `auto`, and the same on `?record`): the sea steps in the worker, on the GPU as the game's does, even beside `inpage`. */
const devToolOnDevice = (waterSheetRequested || recordRequested || lookStillsRequested) && ['gpu', 'auto'].includes(devParam('compute') ?? '');
/**
 * The surf zone runs in a Web Worker (plan §3.2, P4a); `?inpage`, or a browser
 * without workers, runs it on the main thread instead.
 */
const inPage = typeof Worker === 'undefined' || (devFlag('inpage') && !devToolOnDevice);
/** A surf zone with a rider the player controls, or none (the menu's waves, plan P8). */
function surfZoneFactory(rider: boolean, stance: StanceName, slowBoard: boolean, quickHands: GameplaySettings['quickHands']): SurfZoneHostFactory {
  // `?renderSpacing=0.5` draws the water on a finer grid, for close recordings (dev flag).
  const renderSpacing = Number(devParam('renderSpacing')) || undefined;
  return inPage
    ? (config, extra) => new LocalSurfZone(config, { rider, renderSpacing, stance, slowBoard, quickHands, ...extra })
    : (config, extra) => new WorkerSurfZone(config, undefined, { rider, renderSpacing, stance, slowBoard, quickHands, ...extra });
}
/**
 * Online (spec N1): the rider starts at `spawn` (m along shore from the take-off, and
 * outside the break line), and the worker may queue enough steps to catch up with the
 * room's clock.
 */
/** Surf School (spec L2): a surf zone with the player's rider, starting from a recorded sea. */
function recordedSurfZoneFactory(sea: Uint8Array, stance: StanceName, slowBoard: boolean, quickHands: GameplaySettings['quickHands']): SurfZoneHostFactory {
  return inPage
    ? (config, extra) => new LocalSurfZone(config, { rider: true, stance, slowBoard, quickHands, ...extra }, sea)
    : (config, extra) => new WorkerSurfZone(config, undefined, { rider: true, stance, slowBoard, quickHands, ...extra }, { sea });
}
function onlineSurfZoneFactory(spawn: { spawnAlong: number; spawnOut: number }, sea: Uint8Array | undefined, stance: StanceName): SurfZoneHostFactory {
  return inPage
    ? (config, extra) => new LocalSurfZone(config, { rider: true, stance, ...spawn, ...extra }, sea)
    : (config, extra) => new WorkerSurfZone(config, undefined, { rider: true, stance, ...spawn, ...extra }, { maxQueuedSteps: ONLINE_QUEUE, ...(sea ? { sea } : {}) });
}
/** Only the worker steps on the GPU (plan P6), so only it gets the GPU tier's sea. */
const gpuTier = inPage ? undefined : webGpuAvailable;

function getElement<T extends HTMLElement>(selector: string): T {
  const element = document.querySelector<T>(selector);
  if (!element) throw new Error(`Missing required app element: ${selector}`);
  return element;
}

export class SurfGame implements GameHost {
  readonly screens = screens;
  private readonly scene = new Scene();
  private readonly beachCamera = new PerspectiveCamera(55, 1, 0.1, 3000);
  private readonly beachCameraTarget = new Vector3();
  private readonly beachCameraOffset = new Vector3(-5.3, 2.45, -2.65);
  private readonly beachCameraRight = new Vector3();
  private readonly beachCameraForward = new Vector3();
  private readonly beachInput = new Vector3();
  private beachWalker?: BeachWalker;
  private beachFootprints?: BeachFootprints;
  /** `?beachSand=deep`: the sand that gives way under the walker; none without the switch. */
  private deepSand?: DeepSand;
  private beachSpray?: BeachSpray;
  private readonly drips = new WaterDrips();
  private readonly shoreMist = new ShoreMist();
  private readonly surfSpray: readonly SprayPoints[];
  private readonly walkSpray: readonly SprayPoints[];
  private beachReflection?: BeachReflection;
  private beachBar?: ReturnType<typeof canyonBar>;
  private beachTerrain?: ReturnType<typeof beachGround> & Pick<BeachWalkerTerrain, 'firmnessAt' | 'obstacleAt' | 'sand'>;
  private surferChoice = DEFAULT_SURFER;
  private reduceBeachCameraMotion = false;
  private readonly renderer: WebGLRenderer;
  private readonly environment = new Environment();
  private readonly sunlight: DirectionalLight;
  private readonly ambient = new AmbientLight('#d8d9cd', 1.5);
  private readonly fill = new DirectionalLight('#76c6d3', 0.8);
  /** The photographed sky (G7) shown: background, environment and sun, once loaded; the game's, or `?waterMood=bold`'s with its lower sun (`syncMoodSky`). */
  private photoSky: PhotoSky;
  private readonly daySky: PhotoSky;
  private moodSky?: PhotoSky;
  private airSky?: PhotoSky;
  /** The sky a scene has been lit by, or waits for. */
  private skyAsked?: PhotoSky;
  /** The sky fetched for the first ride (`prepareRide`), before any scene stands under it. */
  private skyAhead?: PhotoSky;
  /** The next ride's sea, made while the player is in the menus. */
  private readonly ahead = new SeaAhead();
  /** A sky, or the list of them, could not be fetched; and how often it has been asked for again since the last one that came. */
  private skyLost = false;
  private skyTries = 0;
  private skyRequest = 0;
  private skyAgain?: ReturnType<typeof setTimeout>;
  /** The sun's shadow around the rider (G7); `?shadows=` picks the level until P8's presets do. */
  private readonly shadows: ShadowRig;
  /** What the sun's shadow falls on from the High preset up. */
  private readonly shadowSurfaces: Mesh[];
  private readonly shadowSun = new Vector3();
  private readonly shadowNose = new Vector3();
  private readonly beachShadowNormal = new Vector3();
  private reflectionMapTarget?: WebGLRenderTarget;
  private readonly water: WaterSurface;
  /** Round G6 (`?seeThrough=on`): the rider's and the board's submerged parts, drawn first for the water to read. Made on first use. */
  private seeThrough?: SeeThroughLayer;
  /** Caustics refracted through the physical surface onto its seabed (G5). */
  private readonly caustics: CausticMap;
  /** The WebGPU tier's FFT wind sea for the water's shading (plan P6). */
  private readonly fftChop = new FftChop();
  private readonly causticAhead = new Vector3();
  private seed = 1;
  private accumulator = 0;
  private previousFrame = 0;
  /** The Wave Lab (spec L1): its camera, clock and reading of the waves, and the input that flies it. */
  private readonly waveLab = new WaveLab();
  private readonly labInput: FlyInput;
  readonly lab: LabHost;
  /** The Surf School (spec L2): its recorded seas, whether a lesson sea runs now, its slow motion, and the sea time last read. */
  private readonly schoolSession = new SchoolSession();
  private schoolActive = false;
  private schoolFreePractice = false;
  private schoolSlow = false;
  private schoolSeaTime = Number.NaN;
  /** The test wave's session (`?testWave`): its recorded sea and restart clock, while one runs. */
  private testWaveRun?: TestWaveRun;
  readonly school: SchoolHost;
  /** `?demo`'s autopilot, and how long it has been done with its ride, s. */
  private readonly demoPilot = demoMode === null ? undefined : new Autopilot({ style: demoMode === 'tube' ? 'tube' : demoMode === 'line' ? 'line' : 'turns' });
  private demoDone = 0;
  private readonly fixedStep = 1 / 60;
  private isBelowSurface = false;
  private readonly causticFocus = new Vector2();
  /**
   * The water's haze for an eye under it. Over the water it is there too, of no density: without a fog three.js makes other programs, and the first
   * dip of the camera under a wave stood still until every one of them was made a second time.
   */
  private readonly underwaterFog = new FogExp2(UNDERWATER, 0);
  private readonly underwaterColor = new Color(UNDERWATER);
  /**
   * The glow and colour grade (the web-ocean plan, item 6), while it runs: the setting asks for it and the water
   * drawn is Rich. Absent otherwise, with nothing allocated, so the scene draws straight to the canvas as before.
   */
  private glow?: GlowPass;
  /** The sun's disc as HDR light, drawn while the glow runs. */
  private sunDisc?: SunDisc;
  /**
   * The sky photo, drawn from the photo in place of three's background, which would first turn it into a 235 MB cube
   * map; under the glow, as the light the grade turns back into it. Dev (`setSkyFromPhoto(false)`): three's own, for A/Bs.
   */
  private readonly photoBackground = new PhotoBackground();
  private skyFromPhoto = true;
  /** Under the glow, a plain colour behind everything (before the photo loads) as its preimage. */
  private readonly gradedBackdrop = new Color();
  private glowWanted = false;
  /** The glow's MSAA samples, from the Graphics setting (2× or 4×). */
  private glowAntialias = 2;
  private drawnLook?: WaterLook;
  /** How much water light the sea's config wants (ruling 25e; G10's 'half', `waterLightLevel`), or the solo Peeling tube's own
   * ('peeling'); in effect only while the water is drawn Rich. */
  private waterLightWanted: WaterLightLevel | 'peeling' = 'off';
  private savedFoamAlbedo?: FoamAlbedoValue;
  private readonly skyColor = new Color('#b8e3e5');
  private readonly physicalMode: PhysicalMode;
  private physicalSettings: PhysicalSettings = { ...DEFAULT_PHYSICAL_SETTINGS };
  /** A still frame: the surf zone is no longer stepped, and the scene is drawn only when it changes. */
  private frozen = false;
  /** Seconds left before the backdrop freezes, on the Low preset. */
  private freezeIn?: number;
  private needsRender = true;
  /** Slow motion: simulated seconds per real second (the Wave Lab's clock; 1 everywhere else). */
  private get timeScale(): number {
    if (this.waveLab.active) return this.waveLab.clock.scale;
    return this.schoolActive && this.schoolSlow ? 0.5 : 1;
  }

  /** Paused by the menu: nothing steps; the scene stays drawn. */
  private paused = false;
  /** Paused offline, the scene is drawn again only when what shows has changed. */
  private readonly stillFrame = new StillFrameGate();
  /** Under the loading card: nothing drawn or stepped would show, and the next sea spins up without them. */
  private covered = false;
  private stopped = false;
  /** Sound (S1): the sea time of the last snapshot heard, the board's last place and sideslip, and the rider's last phase. */
  private soundSeaTime = Number.NaN;
  private soundBoard?: { x: number; y: number; z: number };
  private soundSideslip = 0;
  private soundPhase?: NonNullable<SoundFrame['ride']>['phase'];
  private soundDuck = 0;
  private soundSnapped?: boolean;
  private readonly listenerForward = new Vector3();
  /** Online play (spec N1): the session, its frame logic, and the other surfers as drawn with their tags. */
  /**
   * Other players' boards' spray from their poses (board-spray), each patch with its board's spin (snap-fan). The
   * `?snapFan=old` switch reaches it online too: it is drawn on this page only and changes nothing the room shares.
   */
  private readonly remoteSpray = new RemoteSpray(snapFanSwitch());
  private online?: {
    controller: OnlineController; play: OnlinePlay; views: RemoteSurferViews; tags: NameTags;
    state: RemoteState; anchors: Vector3[]; rebuilding: boolean;
  };
  private showNameTags = true;
  /** Settings: the pocket reflex (the riding-the-wave spec), and the swell of the Surf session under way. */
  private pocketReflex: GameplaySettings['pocketReflex'] = 'practice';
  private surfSwell: SwellSize = 'practice';
  /** Settings: Regular or Goofy (the stances spec), from the next ride. */
  private stance: StanceName = 'regular';
  /** Settings: the slow-board row (`?slowBoard=square`), from the next ride. */
  private slowBoard = true;
  /** Settings: the row "Quick moves" (`?quickHands=off|on|late`), from the next ride; undefined until the player has chosen. */
  private quickHands?: GameplaySettings['quickHands'];
  /** The sun the environment shows now, whoever set it. */
  private shownSun = { height: START_SUN.sunHeight, direction: START_SUN.sunDirection };
  /** The graphics settings in force (plan P8); until applied, today's defaults. */
  private graphics?: ResolvedGraphics;
  /** `?steadyMedium=on`: the picture's edges smoothed in a target of its own, by the graphics level; without, the canvas smooths them. */
  private readonly smoothed = steadyAsked ? new SmoothedPicture() : undefined;
  private lastRender = 0;
  /** `?frameCap=lock`: the cap that counts display frames; absent with the switch off, so today's cap runs as before. */
  private readonly lockedCap = frameCapRequested ? new LockedFrameCap() : undefined;
  /**
   * Round G7 (`?seaGuard=on`): lowers the frame cap, then the render scale, while the sea falls behind real time.
   * Drawing only; absent with the switch off, so every frame is drawn as before. Never runs online.
   */
  private readonly seaGuard = seaGuardRequested ? new SeaGuard(false, guardTryLate, autoThirtyRequested) : undefined;
  /** `?pictureGuard=on`: lowers the render scale while pictures come late. Drawing only, and never online. */
  private readonly pictureGuard = pictureGuardRequested ? new PictureGuard() : undefined;
  private pictureClock?: PictureClock;
  /** The sea's time at the last step whose wait for the card the guard has heard of, s. */
  private waitedAt?: number;
  /** Pictures drawn since one took more than one step of the sea. */
  private singleSteps = 0;
  /** What the page's own callback took for the last picture, ms. */
  private pageWork = 0;
  /** And with it: how many steps of the sea each picture takes, whatever the screen's times jitter (`stepClock.ts`). */
  private readonly stepClock = pictureGuardRequested ? new StepClock() : undefined;
  /** The time the sea was let off in the guard's breaths, s. */
  private letOff = 0;
  /** Which pictures of a ride are left out (`pictureHold.ts`); made with the first one that could be. */
  private pictureHold?: PictureHold;
  private readonly ready: ReadyPrograms;
  /** A new number for each scene asked for: `makeReady` ends when another is. */
  private readyTurn = 0;
  /** The menu's test runs, and the picture guard rests; with `?autoThirty=on` the sea guard too. */
  private testing = false;
  /** How long the card takes for a picture, only while that test runs. */
  private cardClock?: CardClock;
  /** A new number for each sea built, so the guard tells a new sea from the last. */
  private seaCount = 0;

  constructor() {
    this.renderer = new WebGLRenderer({ antialias: !steadyAsked, stencil: true, powerPreference: 'high-performance' });
    useCombinedTextureUnitLimit(this.renderer);
    this.ready = new ReadyPrograms(this.renderer, this.scene);
    moodMapCan(this.renderer);
    this.renderer.setPixelRatio(this.pixelRatio());
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.outputColorSpace = 'srgb';
    // Photographed skies carry a real sun; neutral tone mapping keeps colours and rolls off its highlights.
    this.renderer.toneMapping = NeutralToneMapping;
    this.renderer.toneMappingExposure = DISPLAY_EXPOSURE;
    this.renderer.domElement.tabIndex = 0;
    this.renderer.domElement.setAttribute('aria-label', 'Surf game canvas. Click here to use keyboard controls.');
    getElement('#scene').append(this.renderer.domElement);
    this.labInput = new FlyInput({
      follow: () => this.waveLab.toggleFollow(this.physicalMode),
      jump: (point) => this.waveLab.jump(this.physicalMode, point),
      hideUi: () => this.lab.onAction?.('hide'),
      togglePause: () => this.waveLab.clock.togglePause(),
      step: () => this.waveLab.clock.step(),
      slower: () => this.waveLab.clock.slower(),
      faster: () => this.waveLab.clock.faster(),
      pause: () => this.lab.onAction?.('menu'),
      speed: (steps) => this.waveLab.fly.scaleSpeed(steps),
    }, { surface: this.renderer.domElement });
    this.labInput.enabled = false;
    // Dev tools: the lab, for checks in the page.
    if (DEV_TOOLS) (globalThis as unknown as { breaklineLab?: WaveLab }).breaklineLab = this.waveLab;
    // Dev tools: the sea guard's level and history, for the frame-rate survey.
    if (this.seaGuard) (globalThis as unknown as { breaklineSeaGuard?: SeaGuard }).breaklineSeaGuard = this.seaGuard;
    if (this.pictureGuard) (globalThis as unknown as { breaklinePictureGuard?: PictureGuard }).breaklinePictureGuard = this.pictureGuard;

    this.scene.background = new Color('#b8e3e5');
    this.scene.fog = this.underwaterFog;
    this.scene.add(this.environment.group);
    this.scene.add(this.photoBackground.mesh);
    this.scene.add(this.ambient);
    this.sunlight = new DirectionalLight('#ffe7bd', 1.2 + 0.6 * START_SUN.sunHeight);
    this.sunlight.position.copy(this.environment.sunPosition).normalize().multiplyScalar(45);
    this.scene.add(this.sunlight);
    this.fill.position.set(8, 4, -10);
    this.scene.add(this.fill);
    this.photoSky = this.daySky = new PhotoSky(this.renderer);

    // The water shows once a surf zone runs; until then it holds a still sea.
    // The drawn wall is built to the size of the map that its sea sends (`?reefLine=35` reaches further).
    setSteepLanes(canyonFaceSwitch().steepLanes);
    this.water = new WaterSurface(new FlatSurfaceSource());
    this.water.setBarrelScreenFallback(this.renderer.getContext().getContextAttributes()?.stencil === true);
    this.water.mesh.material.envMapIntensity = 0.28;
    this.water.mesh.visible = false;
    this.scene.add(this.water.mesh, this.drips.mesh);
    this.physicalMode = new PhysicalMode(this.scene);
    // Dev tools: the physical mode, for checks in the page (the spilling lip's in-game costs).
    if (DEV_TOOLS) (globalThis as unknown as { breaklinePhysical?: PhysicalMode }).breaklinePhysical = this.physicalMode;
    this.physicalMode.farField.mesh.material.envMapIntensity = 0.28;
    this.caustics = new CausticMap(this.water.causticSource, this.water.causticUniforms);
    this.physicalMode.seabed.useCaustics(this.water.causticUniforms, this.water.causticSource as never);
    this.physicalMode.spray.useWater(this.water.causticSource);
    this.shoreMist.spray.useWater(this.water.causticSource);
    this.surfSpray = [this.physicalMode.spray];
    this.walkSpray = [this.physicalMode.spray, this.shoreMist.spray];
    this.physicalMode.fan.useWater(this.water.causticSource);
    this.lab = this.labHost();
    this.school = this.schoolHost();
    this.shadows = new ShadowRig(this.renderer, this.sunlight, this.scene);
    this.shadowSurfaces = [this.water.mesh, this.physicalMode.seabed.mesh, this.physicalMode.farField.mesh];
    this.shadows.setLevel(parseShadowLevel(window.location.search), { surfaces: this.shadowSurfaces });

    this.refreshSun();
    this.refreshReflection();
    // Behind the menus the first scene brings its own sky: no other is fetched for the picture in front of it.
    if (pageStart() === 'stage') this.applySun(START_SUN);

    this.resize();
    window.addEventListener('resize', () => {
      this.pictureGuard?.reset();
      this.resize();
    });
    if (pageStart() !== 'stage') requestAnimationFrame(this.frame);
  }

  /**
   * Dev hooks for filming a ride (`?record`): start a physical session, take one
   * fixed step with a given input, render at a given size, all without the
   * animation-frame clock, so even a hidden page films frame by frame.
   */
  get recording() {
    return {
      /** `overrides` fix the sea (the water sheet's GPU tier takes the GPU tier's components whatever the graphics preset). */
      start: async (settings: PhysicalSettings, overrides?: Partial<SurfZoneConfig>, scene: { rider?: boolean; lab?: boolean } = {}) => {
        await this.startPhysical(this.seed, settings, { ...scene, ...(overrides ? { overrides } : {}) });
        getElement<HTMLElement>('#loading').classList.add('is-hidden');
      },
      step: (input: { paddle: boolean; popUp: boolean; steer: number }) => this.physicalMode.advance(1, input),
      retry: () => this.physicalMode.retry(),
      render: (seconds: number, camera?: PerspectiveCamera) => this.physicalRender(seconds, camera),
      resize: (width: number, height: number) => {
        this.renderer.setPixelRatio(1);
        this.renderer.setSize(width, height, false);
        this.physicalMode.camera.resize(width / height);
      },
      mode: this.physicalMode,
      canvas: this.renderer.domElement,
      renderer: this.renderer,
      /** G8's water sheet: the look, the time of day (resolved once its sky is in), and a render from any camera. */
      setWaterLook: (look: WaterLook) => this.applyWaterLook(look),
      /** Dev A/B: the Canyon's big-wave light as its row in Settings > Graphics says it, over a held picture too; resolved once its sky is in. */
      setBigWaveLight: (on: boolean) => {
        setWaterMoodWanted(on);
        if (this.drawnLook) this.applyWaterLook(this.drawnLook);
        return this.applySun({ sunHeight: this.shownSun.height, sunDirection: this.shownSun.direction });
      },
      /** Dev A/B: Medium's cheaper ways to draw that light (`?lightThrift`), by name, 'all' or ''; undefined: the address's. */
      setLightThrift: (ways?: string) => setLightThrift(ways),
      setTimeOfDay: (time: TimeOfDay) => this.applySun(TIMES[time]),
      /** Regular or Goofy, for the next `start`. */
      setStance: (stance: StanceName) => this.setStance(stance),
      /** Any sun (the slider's height, and its azimuth, degrees): the water sheet's lighting checks. */
      setSun: (sun: { sunHeight: number; sunDirection: number }) => this.applySun(sun),
      renderView: (camera: PerspectiveCamera) => {
        this.drawPhysical(camera);
      },
      water: this.water,
      /** The glow and colour grade on or off (still on the Rich look only), for A/B stills of one held sea; and the pass, to tune live. */
      setGlow: (on: boolean) => {
        this.glowWanted = on;
        this.syncGlow();
      },
      glow: () => this.glow,
      /** Dev A/B: the sky photo drawn from the photo (true, the game's) or as three's background, through its cube map. */
      setSkyFromPhoto: (on: boolean) => {
        if (on && !this.skyFromPhoto) this.photoSky.background?.dispose(); // frees the cube three made; the photo uploads again
        this.skyFromPhoto = on;
        this.needsRender = true;
      },
    };
  }

  /** Called once per rendered frame with the time since the last one, ms (the menus poll the gamepad here). */
  onFrame?: (intervalMs: number, status?: SurfZoneStatus) => void;
  /** Called right after a picture is drawn, while it still stands in the canvas (a ride's video takes it there). */
  onPicture?: () => void;
  /** Pictures drawn so far, for the telemetry's frame rate. */
  picturesDrawn = 0;

  get canvas(): HTMLCanvasElement {
    return this.renderer.domElement;
  }

  get gl(): WebGLRenderingContext | WebGL2RenderingContext {
    return this.renderer.getContext();
  }

  /** Apply the graphics settings (plan P8): resolution, frame limit, and what is drawn; water changes wait for the next wave. */
  /** Ride as the player's surfer (G7 Part B); `?surfer=surfer1…5` still picks the body (dev flag). */
  setSurfer(choice: SurferSettings): void {
    const body = SURFER_BODIES.find((candidate) => candidate.id === devParam('surfer'))?.id;
    this.surferChoice = body ? { ...choice, body } : choice;
    this.physicalMode.setSurfer(this.surferChoice);
    if (this.beachTerrain) void this.beachWalker?.setSurfer(this.surferChoice);
  }

  /** What the first ride needs over the line, the chosen surfer and the sky, and how much of it has come, bytes; nothing until the skies' list is here. */
  get firstFiles(): FirstFiles | undefined {
    const surfer = surferFile(this.surferChoice.body), sky = (this.skyAhead ?? this.photoSky).files;
    if (sky) return filesHere([surfer, ...sky]);
    return this.skyLost ? { ...filesHere([surfer]), lost: true } : undefined;
  }

  applyGraphics(resolved: ResolvedGraphics): void {
    this.graphics = resolved;
    this.beachBar?.setDetail(resolved.beachDetail);
    if (this.beachTerrain) this.configureBeachReflection();
    this.needsRender = true;
    // New settings: the guard starts again from the player's own.
    this.seaGuard?.setPlayer(resolved.frameInterval <= 0, undefined, resolved.frameInterval > 1000 / 45);
    this.pictureGuard?.reset();
    this.resize();
    if (!resolved.caustics) this.caustics.disable();
    this.physicalMode.setSprayVisible(resolved.sprayMist);
    this.physicalMode.setParticleLevel(resolved.particles);
    this.physicalMode.farField.setViewDistance(resolved.oceanView);
    this.water.setFoamDetail(resolved.detailedFoam);
    // The preset's shadow and surfer detail (G7 Part B); `?shadows=` still picks the level.
    const level = parseShadowLevel(window.location.search, resolved.shadows);
    // A new level recompiles every material, so only a change applies it.
    if (level !== this.shadows.currentLevel) this.shadows.setLevel(level, { surfaces: this.shadowSurfaces });
    const own = ownSurferDetail(resolved);
    this.physicalMode.surfer.setDetail(own.lodDistance, own.textureCap);
    this.online?.views.setDetail(resolved.surferLodDistance, resolved.textureCap);
    this.glowWanted = resolved.glow;
    this.glowAntialias = resolved.glowSamples;
    // The sun's glitter comes with the rich sea (High, Ultra); Medium draws its road lite (the M1's frame budget). Aged foam's
    // streaks (web-ocean plan, item 7) take the headroom the glitter leaves: Low and Medium only. `?mediumLight=on`: the
    // Canyon's big-wave light brings its whole glitter to Medium, and the streaks go there.
    setWaterDetailForGraphics(resolved.richSea);
    // The Canyon's big-wave light, on or off at once (its row in Settings > Graphics); nothing without `?waterMood=bold`.
    setWaterMoodWanted(resolved.bigWaveLight);
    // The groove, the drops and the white line round the board, the same way ("Water round the board").
    setBoardGrooveWanted(resolved.boardWater);
    setBoardDropsWanted(resolved.boardWater);
    if (this.physicalMode.paddle) this.physicalMode.paddle.wanted = resolved.boardWater;
    // The Canyon's foam as single pieces ("New foam"), for the next sea; nothing without `?foamEngine=on`.
    setFoamEngineWanted(resolved.newFoam);
    // How much the board splashes ("Splash"), at once; nothing without `?boardSplash=engine`.
    this.physicalMode.splashAmount = resolved.splash;
    // Low and Medium: the savings that change the picture a little; nothing without `?steadyMedium=on`.
    setSteadyMediumWanted(resolved.steady);
    this.applyWaterLook(resolved.waterLook);
  }

  /** R: paddle out again from the lineup while the waves carry on; on the test wave (`?testWave`), the same wave again at once. */
  quickRetry = (): void => {
    if (this.beachTerrain) {
      this.resetBeachWalker();
      return;
    }
    // Online, R counts down to a free spot in the lineup (spec N1).
    if (this.online) {
      this.online.play.respawn();
      return;
    }
    if (this.testWaveRun) {
      this.restartTestWave(this.testWaveRun);
      return;
    }
    this.physicalMode.retry();
  };

  /** What the maker of a surf zone is given besides its config. The sea made ahead and the ride that takes it both ask here: were they to part, every ride would make a sea of its own. */
  private makerOf(rider: boolean) {
    return [rider, this.stance, this.slowBoard, this.quickHands] as const;
  }

  /** Build the physical surf zone (with the player's rider unless `rider` is false) and show it in `sun`, or the light already shown. */
  private async startPhysical(
    seed: number, settings: PhysicalSettings,
    options: {
      sun?: { sunHeight: number; sunDirection: number }; rider?: boolean; factory?: SurfZoneHostFactory; overrides?: Partial<SurfZoneConfig>;
      /** The Wave Lab's sea (spec L1); any other scene ends the lab. */
      lab?: boolean;
      /** A Surf School lesson's sea (spec L2); any other scene ends the school. */
      school?: boolean;
      /** The menu's own waves: the next ride's sea, made ahead, stays. */
      menu?: boolean;
      /** The next ride's scene, set up before anybody sees it, on the sea made ahead: that sea stays the ride's. */
      rehearsal?: boolean;
    } = {},
  ): Promise<boolean> {
    if (this.stopped) return false;
    this.readyTurn += 1;
    const maker = this.makerOf(options.rider ?? true);
    if (options.factory) this.ahead.letGo();
    const make = surfZoneFactory(...maker);
    const factory = options.factory ?? (options.rehearsal ? this.ahead.lending(maker, make) : this.ahead.handingOver(maker, make, options.menu));
    // An online room fixes its own sea (components included); otherwise the GPU tier decides.
    const tier = options.overrides || this.graphics?.richSea === false ? undefined : gpuTier;
    if (!(await this.physicalMode.start(settings, seed, this.water, options.overrides ?? {}, factory, tier))) return false;
    this.seaCount += 1;
    this.beachBar?.dispose();
    this.beachBar = undefined;
    this.beachTerrain = undefined;
    this.physicalMode.seabed.useDeepSand(undefined);
    this.deepSand?.thrown.mesh.removeFromParent();
    this.configureBeachReflection();
    this.drips.clear();
    this.beachWalker?.skinned?.resetOcean();
    this.physicalMode.surfer.skinned?.resetOcean();
    this.beachWalker?.group.removeFromParent();
    this.beachFootprints?.object.removeFromParent();
    this.beachSpray?.mesh.removeFromParent();
    this.shoreMist.spray.mesh.removeFromParent();
    const surfBeach = options.rider && settings.spot === 'canyon';
    this.water.setBeachShoreline(surfBeach ? 'surf' : false);
    // The water light (ruling 25e): on in the 2 m pool, or as `?waterLight` says; a room pins the default. Rich only.
    // The solo Peeling tube has its own exposure.
    this.waterLightWanted = this.physicalMode.poolWave ? 'peeling' : waterLightLevel(this.physicalMode.config);
    // `?moodHours=on`: the light's sky is the hour's, so the chosen hour stands first, or the last scene's photo would be fetched before it.
    if (moodHours.on && options.sun && (options.sun.sunHeight !== this.shownSun.height || options.sun.sunDirection !== this.shownSun.direction)) {
      this.shownSun = { height: options.sun.sunHeight, direction: options.sun.sunDirection };
      this.skyAsked = undefined;
    }
    // And its programs are the ones that compile while the loading picture stands.
    if (moodHours.on) setMoodHour(moodHourOf(this.shownSun));
    this.applyWaterLight();
    this.frozen = false;
    this.freezeIn = undefined;
    if (!options.lab) this.leaveLab();
    this.waveLab.active = options.lab === true;
    if (!options.school) this.leaveSchool();
    this.schoolActive = options.school === true;
    // Any new scene ends a test wave session; `startTestWave` begins the next one.
    this.testWaveRun = undefined;
    // Nobody has seen a rehearsal: the Wave Lab and the menu's waves go on with the sea shown last.
    if (!options.rehearsal) this.seed = seed;
    this.physicalSettings = { ...settings };
    this.water.mesh.visible = true;
    this.physicalMode.setVisible(true);
    this.physicalMode.camera.setView(this.physicalMode.homeView);
    this.environment.group.scale.setScalar(5);
    this.environment.group.position.set(this.physicalMode.focus.x, 0, this.physicalMode.focus.z);
    const sun = options.sun ?? { sunHeight: this.shownSun.height, sunDirection: this.shownSun.direction };
    // The first scene of the page finds no sky at all.
    if (sun.sunHeight !== this.shownSun.height || sun.sunDirection !== this.shownSun.direction || this.skyAsked !== this.photoSky || this.skyTries > 0) void this.applySun(sun);
    this.accumulator = 0;
    this.stepClock?.reset();
    return true;
  }

  /**
   * The menu's waves (plan P8): a riderless surf zone on the practice groundswell,
   * seen by the cinematic sweep. On the Low preset it runs briefly, then holds still.
   */
  async showBackdrop(spot: SpotName, time: TimeOfDay): Promise<boolean> {
    this.leaveOnline();
    this.physicalMode.idleView = 'cinematic';
    const water = this.solver;
    if (!(await this.startPhysical(this.seed, backdropSettings(spot, water, time), { sun: TIMES[time], rider: false, menu: true }))) return false;
    if (this.graphics?.stillBackdrop) this.freezeIn = BACKDROP_SETTLE_SECONDS;
    return this.makeReady(false);
  }

  /**
   * The sea of a Surf session still to come, and its sky, made while the player is in the menus (`seaAhead.ts`): the session that asks for the same begins on
   * it at once. With a `camera` its scene is set up too and its picture programs are made: only while the page shows none of the game, as this takes the place of
   * what the game stands ready to draw. True once all is there. The dev ways to ride have their own seas.
   */
  async prepareRide(spot: SpotName, conditions: SurfConditions, seed: number, camera?: RideView | 'overview'): Promise<boolean> {
    if (this.stopped) return false;
    // The buttons wait for the sky even when the sea can only be made at play time.
    void this.fetchSkyAhead(testWave.testWave ? 'canyon' : spot, conditions);
    if (inPage || demoMode !== null || testWave.testWave) return false;
    // The menu's waves may still be in the making: this ride goes before them, and has the machine for itself.
    if (camera) this.physicalMode.cancel();
    const turn = this.readyTurn, settings = physicalSettingsFor(spot, conditions, this.solver);
    const maker = this.makerOf(true);
    const stands = await this.ahead.prepare(settings, seed, maker, surfZoneFactory(...maker), this.graphics?.richSea === false ? undefined : gpuTier);
    // A scene asked for meanwhile goes before.
    if (!stands || !camera || turn !== this.readyTurn) return stands;
    this.physicalMode.idleView = 'overview';
    this.physicalMode.defaultView = camera;
    return await this.startPhysical(seed, settings, { sun: TIMES[conditions.time], rider: true, rehearsal: true }) && this.makeReady(true);
  }

  /** The solver the graphics settings ask for. */
  private get solver() {
    return { stage: this.graphics?.stage ?? 2, compute: this.graphics?.compute ?? 'auto' } as const;
  }

  /** The sky a ride will stand under: the mood's own where its sea is drawn with it (the Canyon's, the Peeling tube's, the pool's practice waves' under `?poolSky`), else the one of its time of day. */
  private async fetchSkyAhead(spot: SpotName, { time, waves }: SurfConditions): Promise<void> {
    const { waterMood: asked } = spot === 'pool' && waves === 'peeling' ? poolSeaConfig() : spot === 'pool' && !poolBarrelChoice(waves) ? poolSkyFor(time) : waterMoodConfig(spot);
    const mood = this.graphics?.bigWaveLight !== false && asked !== undefined && this.graphics?.waterLook === 'rich';
    const sky = mood ? this.moodPhotoSky(airSunConfig(moodHoursConfig(waterMoodConfig(spot))).air === 'sun') : this.daySky;
    this.skyAhead = sky;
    try {
      await sky.fetchAhead(mood && moodHoursSwitch() ? MOOD_HOURS[time].sunElevation : sunElevationFromSlider(TIMES[time].sunHeight));
    } catch {
      this.skyLost = true;
    }
  }

  /** A Surf session (plan P8): the physical surf zone with the player's rider, in the chosen conditions and camera. */
  async startSurf(spot: SpotName, conditions: SurfConditions, seed: number, camera: RideView | 'overview'): Promise<boolean> {
    this.leaveOnline();
    // Beside the sea, where neither was made ahead (an address that starts a ride).
    void this.fetchSkyAhead(testWave.testWave ? 'canyon' : spot, conditions);
    if (testWave.testWave) return this.startTestWave(testWave.testWave, conditions, camera);
    this.surfSwell = ridesAsPractice(spot, conditions.swell, conditions.waves) ? 'practice' : conditions.swell;
    this.physicalMode.idleView = 'overview';
    this.physicalMode.defaultView = camera;
    const water = this.solver;
    const started = await this.startPhysical(seed, physicalSettingsFor(spot, conditions, water), { sun: TIMES[conditions.time], rider: true });
    if (started && this.physicalMode.poolWave && demoMode === null) controls.resetPoolLineup();
    return started && this.makeReady(true);
  }

  /**
   * The test wave (`?testWave`, src/game/testWave.ts): the Canyon B Medium wave as one regular train whatever the menu
   * chose (its light aside), its sea recorded on this page's own compute path as the session opens, and the rider placed
   * for the mode. Behind the loading card, so nothing steps between the start, the recording and the placement.
   */
  private async startTestWave(mode: NonNullable<typeof testWave.testWave>, conditions: SurfConditions, camera: RideView | 'overview'): Promise<boolean> {
    this.surfSwell = 'medium';
    this.physicalMode.idleView = 'overview';
    this.physicalMode.defaultView = camera;
    const water = { stage: this.graphics?.stage ?? 2, compute: this.graphics?.compute ?? 'auto' } as const;
    const settings = { ...physicalSettingsFor('canyon', { ...conditions, swell: 'medium', tide: 'mid', wind: 'calm' }, water), tide: 0, windSpeed: 0 };
    const overrides = testWaveOverrides(mode, testWave.testFoam);
    if (!(await this.startPhysical(TEST_WAVE.seed, settings, { sun: TIMES[conditions.time], rider: true, overrides }))) return false;
    const host = this.physicalMode.host;
    if (!host) return false;
    const { bytes, deflated } = await host.exportState();
    const sea = await decompress(bytes, deflated);
    const run = new TestWaveRun(mode, sea, host.snapshot.status.seaTime);
    this.testWaveRun = run;
    // The first run starts from the recorded sea as every restart does (a restore starts the plume's turbulence afresh).
    host.restore(run.seaCopy());
    this.placeRider(run.placement);
    if (DEV_TOOLS) (globalThis as { breaklineTestWave?: () => unknown }).breaklineTestWave = () => this.testWaveReport();
    return true;
  }

  /** The same test wave again: the recorded sea, the rider placed for it. */
  private restartTestWave(run: TestWaveRun): void {
    const host = this.physicalMode.host;
    if (!host) return;
    host.restore(run.seaCopy());
    this.placeRider(run.placement);
    run.restarted();
  }

  /** Dev tools: what the host built for the test wave, read back from it (not the address), and where the rider is now. */
  private testWaveReport(): unknown {
    const host = this.physicalMode.host;
    const run = this.testWaveRun;
    if (!host || !run) return undefined;
    const { config } = host;
    const sea = surfZoneSea(config);
    const { board, status } = host.snapshot;
    return {
      mode: run.mode, restarts: run.restarts, inPage, seaTime: status.seaTime, recordedBytes: run.sea.length,
      config: {
        spot: config.spot, canyonBed: config.canyonBed, canyonMiddle: config.canyonMiddle, canyonLine: config.canyonLine, canyonHold: config.canyonHold, seed: config.seed, testWave: config.testWave, testFoam: config.testFoam,
        height: config.significantHeight, period: config.peakPeriod, direction: config.directionDegrees, componentCount: config.componentCount,
        tide: config.tide, windSpeed: config.windSpeed, startSeaTime: config.startSeaTime, compute: config.compute, stage: config.stage,
        rider: config.rider, feltFrame: config.feltFrame, riderBody: config.riderBody, stanceReach: config.stanceReach, deepen: config.deepen,
      },
      sea: sea.components.map((c) => ({ amplitude: c.amplitude, period: (2 * Math.PI) / c.omega, direction: c.direction, phase: c.phase })),
      foamFelt: foamFelt(config),
      placement: run.placement,
      board: [board[0], board[1], board[2]], ride: status.ride ? { phase: status.ride.phase, speed: status.ride.speed, cue: status.ride.cue } : undefined,
    };
  }

  /** Whether the running ride is the new surfer (`?rider=new`); online, the room's rider is always the old one. */
  get newRider(): boolean {
    return this.physicalMode.host?.config.rider === 'new';
  }

  /** Whether the press of the back foot is live on the running ride (`backFootLive`): then X and Q are its own while the surfer stands. */
  get backFootLive(): boolean {
    return backFootLive(this.physicalMode.host?.config);
  }

  /** Explore the Canyon's sand using the live sea and a local land actor. */
  async startBeach(conditions: SurfConditions, seed: number): Promise<boolean> {
    this.leaveOnline();
    const water = { stage: this.graphics?.stage ?? 2, compute: this.graphics?.compute ?? 'auto' } as const;
    const settings = physicalSettingsFor('canyon', conditions, water);
    const walker = this.beachWalker ??= new BeachWalker();
    // Load the avatar before replacing the sea, so a failed load keeps the menu usable.
    if (!(await walker.setSurfer(this.surferChoice))) return false;
    this.physicalMode.idleView = 'overview';
    const started = await this.startPhysical(seed, settings, { sun: TIMES[conditions.time], rider: false });
    const host = this.physicalMode.host;
    if (!started || !host) return false;
    const terrain = beachGround(host, settings.tide);
    // The bar's evening lamps go by the sun shown: the mood has one sun, whatever the time of day chosen; with `?moodHours=on` that of the hour.
    const bar = canyonBar(terrain, this.graphics?.beachDetail ?? 'medium', this.moodDrawn ? this.moodSun.sunHeight : TIMES[conditions.time].sunHeight);
    bar.setSun(this.currentSunDirection());
    this.beachBar = bar;
    this.scene.add(bar.root);
    // `?beachWalk=run`: the bar's walls as the pavilion draws them (its planters reach past the kiosk's clearance box).
    const blocked = walker.mode === 'run' ? barAsDrawn(barLayout(terrain)) : bar.blocked;
    this.beachTerrain = {
      ...terrain,
      canWalk: (x, z, from) => !blocked(x, z) && terrain.canWalk(x, z, from),
      // `?beachWalk=run` (round 3): firm wet sand rides like round 2, soft dry sand slows and shortens the stride.
      // The carried board stops at the bar's walls too (the walker stops when its nose reaches one).
      ...(walker.mode === 'run' ? {
        firmnessAt: (x: number, z: number) => beachFirmness(this.water.beachWetnessAt(x, z), this.water.beachDepthAt(x, z)),
        obstacleAt: blocked,
      } : {}),
      ...(walker.mode === 'run' && beachSandDeep() ? { sand: this.givingSand() } : {}),
    };
    if (this.beachTerrain.sand && this.deepSand) {
      const at = barLayout(terrain);
      this.deepSand.uniforms.sandTrodden.value.setX(at.x).setY(at.z);
      this.physicalMode.seabed.useDeepSand(this.deepSand);
      this.scene.add(this.deepSand.thrown.mesh);
    }
    this.water.setBeachShoreline('walk');
    this.configureBeachReflection();
    this.beachFootprints ??= new BeachFootprints();
    this.beachSpray ??= new BeachSpray();
    this.scene.add(walker.group, this.beachFootprints.object, this.beachSpray.mesh, this.shoreMist.spray.mesh);
    this.resetBeachWalker();
    return this.makeReady(true);
  }

  /** `?beachSand=deep`: what the walker's feet ask of the sand and do to it. */
  private givingSand(): NonNullable<BeachWalkerTerrain['sand']> {
    const sand = this.deepSand ??= new DeepSand();
    this.setSandDetail();
    sand.setSky(this.currentSunDirection(), this.physicalSettings.windSpeed);
    return sand.giving((x, z) => {
      const water = this.water.beachDepthAt(x, z);
      return { firm: beachFirmness(this.water.beachWetnessAt(x, z), water), water };
    }, (x, z) => this.beachTerrain!.heightAt(x, z));
  }

  /** The giving sand by the picture's level: the beach's own detail (High and Ultra, Medium, Low). */
  private setSandDetail(): void {
    if (!this.deepSand) return;
    const detail = this.graphics?.beachDetail ?? 'medium';
    this.deepSand.setDetail(detail === 'low' ? 'none' : detail === 'medium' ? 'some' : 'full');
    if (this.beachTerrain?.sand) this.physicalMode.seabed.useDeepSand(this.deepSand);
  }

  private configureBeachReflection(): void {
    this.setSandDetail();
    const detail = this.graphics?.beachDetail;
    if (this.beachTerrain && (detail === 'high' || detail === 'ultra')) {
      const size = detail === 'ultra' ? 384 : 256;
      if (this.beachReflection) return this.beachReflection.setSize(size);
      this.beachReflection = new BeachReflection(size, [this.sunlight, this.ambient, this.fill], this.water.beachRipples);
      this.scene.add(this.beachReflection.shadow);
    } else {
      this.beachReflection?.dispose();
      this.beachReflection = undefined;
    }
    this.physicalMode.seabed.useBeachReflection(this.beachReflection);
  }

  private resetBeachWalker(): void {
    const walker = this.beachWalker;
    const terrain = this.beachTerrain;
    if (!walker || !terrain) return;
    const { x, z } = terrain.spawn;
    walker.skinned?.resetOcean();
    walker.reset(this.beachCameraTarget.set(x, terrain.heightAt(x, z), z));
    this.beachFootprints?.clear();
    this.deepSand?.clear();
    this.drips.clear();
    this.water.beachRipples.clear();
    if (this.beachSpray) this.beachSpray.mesh.visible = false;
    this.shoreMist.clear();
    this.updateBeachCamera(walker.position, 0);
    this.needsRender = true;
  }

  private updateBeachCamera(position: Vector3, elapsed: number): void {
    const follow = elapsed > 0 && !this.reduceBeachCameraMotion ? 1 - Math.exp(-10 * elapsed) : 1;
    this.beachCameraTarget.lerp(position, follow);
    // Shorten the boom when the camera would pass through the kiosk or a canopy.
    const { x, z } = this.beachCameraTarget;
    let reach = 1;
    for (let i = 1; i <= 24; i++) {
      const t = i / 24;
      if (this.beachBar?.blocked(x + this.beachCameraOffset.x * t, z + this.beachCameraOffset.z * t)) {
        reach = Math.max(0.16, (i - 1) / 24);
        break;
      }
    }
    this.beachCamera.position.copy(this.beachCameraTarget).addScaledVector(this.beachCameraOffset, reach);
    this.beachCamera.position.y = this.beachCameraTarget.y + this.beachCameraOffset.y + (1 - reach) * 1.3;
    this.beachCamera.lookAt(this.beachInput.copy(this.beachCameraTarget).addScaledVector(this.beachCamera.up, 1));
    this.beachCamera.updateMatrixWorld();
  }

  /** The physical ride's status, while a rider is on the water. */
  get rideStatus(): SurfZoneStatus['ride'] | undefined {
    return this.physicalMode.host?.snapshot.status.ride;
  }

  /** The running sea has broken down (`SurfZoneHost.broke`). */
  get seaBroke(): boolean {
    return this.physicalMode.host?.broke !== undefined;
  }

  /** Accessibility (plan P8): the menu's cinematic camera holds still. */
  setReducedMotion(reduced: boolean): void {
    this.physicalMode.camera.setReducedMotion(reduced);
    this.reduceBeachCameraMotion = reduced;
  }

  /** The physical surf zone's readout rows, for the dev-tools telemetry overlay (and the sea guard's, when on). */
  get readout(): ReadoutRow[] {
    const rows = this.physicalMode.readout();
    if (this.pictureGuard) rows.push({ label: 'PICTURE GUARD', value: this.pictureGuard.describe() });
    if (!this.seaGuard) return rows;
    const interval = this.graphics?.frameInterval ?? 0;
    return [...rows, { label: 'SEA GUARD', value: this.seaGuard.describe(interval > 0 ? Math.round(1000 / interval) : 'screen') }];
  }

  /**
   * Online (spec N1): the room's sea, built from its seed and conditions at the room's
   * clock (stage 2 with the GPU tier's 64 components, whatever the graphics settings),
   * with the rider waiting outside the break until the sea has caught up with the room.
   * The sea is another player's, handed over through the server, whenever someone else
   * is in the room (spec N1: late joiners' fresh seas break elsewhere); fresh otherwise.
   * Called again to rebuild the sea when it falls behind.
   */
  async startOnline(controller: OnlineController, camera: RideView | 'overview' = 'front'): Promise<boolean> {
    const room = controller.room;
    if (!room) return false;
    this.physicalMode.idleView = 'overview';
    this.physicalMode.defaultView = camera;
    // A room's pool runs Training: the Peeling tube is solo only (its sheet is not in the sea's handover), and the older tubes are out of the game.
    const conditions = room.conditions.waves ? { ...room.conditions, waves: offeredPoolWaves(room.conditions.waves, true) } : room.conditions;
    const settings = physicalSettingsFor(room.spot, conditions, { stage: 2, compute: 'auto' });
    // 4–19 m beyond the solo start (`rideLineupOffset`: 15–30 m outside the break line, nearer at the Canyon's Big).
    const start = rideLineupOffset({ spot: room.spot, significantHeight: swellFor(settings).significantHeight, ...(settings.poolWaves ? { poolWaves: settings.poolWaves } : {}), ...startOutSwitch() });
    const spawn = { spawnAlong: (Math.random() - 0.5) * 40, spawnOut: start + 4 + Math.random() * 15 };
    const handed = await controller.requestSea();
    const sea = handed ? await decompress(handed.bytes, handed.deflated) : undefined;
    // Left the room while waiting for its sea: build nothing (it would replace the menu's waves).
    if (controller.closed) return false;
    // A handed-over sea brings its own clock and replaces everything a spin-up would build; a fresh one starts at the room's.
    // The room's sea is the same on every client and handed between them: always the Canyon's default layout, whatever
    // `?testWave` (and `?testFoam`), `?canyonBed`, `?canyonWaves`, `?canyonRamp`, `?canyonJoin`, `?canyonAgeJoin`, `?barBreak`, `?canyonMiddle`, `?canyonLine`, `?canyonHold`, `?poolAgeJoin`, `?poolFloor`, `?poolSize`, `?canyonReefSeq` or `?canyonBeachLook` say (its
    // old layouts, its halved ramp, breaking, onsets and beach look are solo dev switches), and
    // every spot's onset whatever `?onset` says, every rider's stroke whatever `?stroke` says, the surface the bodies
    // sample moving through their step whatever `?surfaceMotion` says, their upward flow whatever `?flowW` says, its heights' reads whatever `?plainHeight` says, the Barrel's contact rows whatever `?contactRows` says, the GPU's uploads whatever `?deviceWater`, `?launchWater` or `?devicePlunge` say, the Barrel's water on the GPU whatever `?barrelGpu` says, the swim back to the board whatever `?swim` says,
    // a roller's froth on the boards whatever `?froth` says, the legs letting Compress go whatever `?extension` says, Snap whatever `?snap` says, the rail change's push whatever `?legDrive` says, the carve's flexing legs whatever `?carveFlex` says, Snap's driving legs whatever `?snapLegs` says, Snap's rail change whatever `?snapCross` says, the legs' power limit whatever `?legPower` says, the felt vertical's frame whatever `?feltFrame` says, the knees' travel read where the leg is whatever `?kneeRoom` says, the crouch's kept reach whatever `?stanceReach` says, the ankle's torque unbounded whatever `?ankleLimit` says, the balance's own commanded ankle rest bounded as it ships whatever `?ankleRange` says, the measured bank clamped as it ships whatever `?bankClamp` says, the contact's bound without the trunk rotor's angular momentum rate whatever `?bodyBank` says, the lean the rider asks for capped on the shipped 4.5 m turn whatever `?askCap` says, the stance ladder's fourth rung as it ships whatever `?stanceDeep` says, the deep tuck a tube's clearance only whatever `?deepen` says, the arms' shipped one-scalar spread whatever `?armCarry` says, the mass model's trunk never folded whatever `?trunk` says, where the hydrostatic support points whatever `?buoyFrame` says, the water's own heel datum in the balance's model whatever `?waterHeel` says, the mount as it ships whatever `?mountAgree` says, the rider's body a point mass in the balance's model whatever `?riderBody` says, the balance's two optional costs off whatever `?riderCost` says, the balance's water table read off its shipped 4 m/s floor whatever `?plantFloor` says, the balance's equivalent speed whatever `?plantSpeed` says, the balance's model with no face whatever `?faceTrim` says, no line held by the balance whatever `?holdLine` says, the pop-up cue as it ships whatever `?cueLater` says, the new surfer whatever `?rider` says, the hollow over a banked deck whatever `?deckHollow` says, and
    // the boards' spray and its curtains whatever `?boardSpray` and `?spraySheet` say, a plunging lip's veil whatever `?lipVeil` says, the mist's thinning whatever `?sprayMist` says, the duck-dive's two bodies whatever `?duckBody` says;
    // the water light (body gain and exposure, ruling 25e) whatever `?waterLight` says, so every client draws the default;
    // round G1's, G3's, G4's, G5's and G6's look (the glow, the face streaks, the tube's shade, the bed's detail, the caustics' sun, the thin foam and the rider seen through the water) whatever `?waterGlow`, `?faceStreaks`, `?tubeShade`, `?bedDetail`, `?causticSun`, `?thinFoam` or `?seeThrough` say, round G8's Canyon seabed whatever `?bedFade` says, round G9's ripples whatever `?rippleKeep` says, round G11's roller band whatever `?foamBody` (and round G14's `?bandReach`) says, the Canyon foam engine whatever `?foamEngine` says, round G12's map limits whatever `?mapEdge` says, round G13b's far water and soft bar edges whatever `?farWater` and `?barEdge` say, round G15's face light whatever `?faceLight` says, and the trial's low sun whatever `?waterMood` says;
    // and the cases' own tubes, whatever `?tubeShape`, `?canyonTube`, `?poolTube`, `?poolCrash`, `?poolTubeCase`, `?tubeFace`,
    // `?tubeFrom`, `?tubeLag`, `?tubeClock`, `?tubeAnchor`, `?tubeForm`, `?tubeThrow`, `?wallFlow`, `?tubeContact`, `?tubeCap`,
    // `?tubeMerge`, `?tubeGuard`, `?tubeTrack`, `?tubeInertia`, `?tubeRetire`, `?tubeBuoy`, `?tubeDrop`, `?formClock`, `?tubeSeam`, `?seamTau`, `?seamBand`, `?wallBody`, `?crestLine`, `?anchorLine`, `?loftMesh`, `?wallFoot` or `?afterTube` say (the spot's own swept
    // barrel and its crash: what a rider hits must match on every client), the sea's own wave whatever `?wave` says, its foam layer whatever `?foamLayer` says, and the lip whatever `?thrownLip` and `?thrownSheet` say, and its look whatever `?lipShade` says.
    const overrides: Partial<SurfZoneConfig> = {
      stage: 2, compute: 'auto', componentCount: GPU_TIER_COMPONENTS, startSeaTime: controller.seaTimeNow(), ...(sea ? { spinUpPeriods: 0 } : {}),
      testWave: undefined, testFoam: undefined, canyonBed: 'reef', canyonPocket: undefined, pocketBand: undefined, canyonJoin: undefined, canyonStart: undefined, canyonAgeJoin: undefined, barBreak: undefined, canyonMiddle: undefined, canyonLine: undefined, canyonFace: undefined, canyonFaceTop: undefined, steepPace: undefined, reefLine: undefined, reefReach: undefined, lipThrow: undefined, paddleWater: undefined, canyonHold: undefined, canyonHoldLimit: undefined, foamLayer: undefined, poolAgeJoin: undefined, poolBarrel: undefined, poolFloor: undefined, poolSize: undefined, canyonReefSeq: undefined, canyonBeachLook: undefined, tubeShape: 'basilisk',
      lips: undefined, sweptBarrel: undefined, sweptCrash: undefined, peelingPool: undefined, poolTubeCase: undefined, tubeFace: undefined, tubeFrom: undefined, tubeLag: undefined, tubeClock: undefined, tubeAnchor: undefined, tubeForm: undefined, tubeThrow: undefined, wallFlow: undefined, tubeContact: undefined, tubeCap: undefined, tubeMerge: undefined, tubeGuard: undefined, tubeTrack: undefined, tubeInertia: undefined, tubeRetire: undefined, tubeBuoy: undefined, tubeDrop: undefined, formClock: undefined, tubeSeam: undefined, seamTau: undefined, seamBand: undefined, wallBody: undefined, crestLine: undefined, anchorLine: undefined, loftMesh: undefined, wallFoot: undefined, afterTube: undefined, wave: undefined, thrownLip: undefined, thrownSheet: undefined, lipShade: undefined, waterLight: undefined, waterGlow: undefined, faceStreaks: undefined, tubeShade: undefined, bedDetail: undefined, causticSun: undefined, thinFoam: undefined, seeThrough: undefined, bedFade: undefined, rippleKeep: undefined, foamBody: undefined, mapEdge: undefined, farWater: undefined, barEdge: undefined, faceLight: undefined, foamEngine: undefined, foamStart: undefined, foamWake: undefined, foamGlow: undefined, waterMood: undefined, limbLight: undefined, riderLight: undefined, suitSurface: undefined, deckRead: undefined, snapLine: undefined, poolSea: undefined, moodHours: undefined, poolSky: undefined, boardGroove: undefined, boardSplash: undefined, grooveWall: undefined, grooveFold: undefined, grooveBank: undefined, snapSplash: undefined, boardDrops: undefined, sprayMist: undefined, bandReach: undefined, stroke: undefined, surfaceMotion: undefined, flowW: undefined, plainHeight: undefined, contactRows: undefined, deviceWater: undefined, launchWater: undefined, devicePlunge: undefined, barrelGpu: undefined, swim: undefined, froth: undefined, extension: undefined, snap: undefined, snapQuick: undefined, snapPivot: undefined, snapRecentre: undefined, snapUpturn: undefined, snapDepth: undefined, snapStamp: undefined, agile: undefined, legDrive: undefined, hull: undefined, railSuction: undefined, compressPull: undefined, carveFlex: undefined, snapLegs: undefined, snapCross: undefined, legPower: undefined, rider: undefined, feltFrame: undefined, kneeRoom: undefined, stanceReach: undefined, ankleLimit: undefined, ankleRange: undefined, bankClamp: undefined, bodyBank: undefined, askCap: undefined, stanceDeep: undefined, deepen: undefined, armCarry: undefined, flows: undefined, legTwist: undefined, twistPicture: undefined, legTwistDamp: undefined, ankleLever: undefined, leanMetres: undefined, turnDip: undefined, rollEdge: undefined, boardFirst: undefined, reverseDip: undefined, entryPace: undefined, stanceFwd: undefined, carveRelease: undefined, exitEarly: undefined, hipLead: undefined, climbUnder: undefined, frontPump: undefined, trunk: undefined, buoyFrame: undefined, waterHeel: undefined, mountAgree: undefined, riderBody: undefined, riderCost: undefined, plantFloor: undefined, plantSpeed: undefined, faceTrim: undefined, holdLine: undefined, leanPace: undefined, turnGains: undefined, pushAnkle: undefined, pushTwist: undefined, wobbleNotch: undefined, turnAim: undefined, turnPlan: undefined, notchScope: undefined, turnFirst: undefined, deepPicture: undefined, slipAim: undefined, deepScope: undefined, slipShare: undefined, slipEnd: undefined, fastRail: undefined, bothHeld: undefined, waterPicture: undefined, standRise: undefined, kneeEnd: undefined, balanceKnees: undefined, legPace: undefined, comeUp: undefined, leanIn: undefined, slowBoard: undefined, pressure: undefined, quickHands: undefined, lying: undefined, railWet: undefined, climbWater: undefined, backFoot: undefined, cueLater: undefined, deckHollow: undefined, snapFan: undefined, boardSpray: undefined, spraySheet: undefined, lipVeil: undefined, duckBody: undefined, fallUp: undefined, fallBody: undefined, boardStep: undefined, glintEdge: undefined, turnForce: undefined, turnHold: undefined, grooveAir: undefined, air: undefined, foamLight: undefined, grooveRim: undefined, snapMove: undefined, grooveDark: undefined, grooveTrail: undefined, wallGlide: undefined, seaSets: undefined, swellForm: undefined,
      // The game has one tube, the Wave Pool's Peeling tube, and it is solo only: a room has none, whatever `?oldTubes` and `?canyonTube` say.
      ...withoutOldTubes({ spot: room.spot }),
      // The veil after a sharp turn (`?splashVeil`) is drawn in solo rides only.
      splashVeil: undefined,
    };
    const started = await this.startPhysical(room.seed, settings, {
      sun: TIMES[room.conditions.time], rider: true, factory: onlineSurfZoneFactory(spawn, sea, this.stance), overrides,
    });
    if (!started) return false;
    // The guards never run online: the room's frames are drawn at the player's own settings.
    if ([this.seaGuard?.reset(), this.pictureGuard?.reset()].some(Boolean)) this.resize();
    if (this.online?.controller === controller) {
      this.online.play.restart();
      this.online.rebuilding = false;
      return true;
    }
    this.leaveOnline();
    const views = new RemoteSurferViews(this.scene);
    if (this.graphics) views.setDetail(this.graphics.surferLodDistance, this.graphics.textureCap);
    this.online = {
      controller, play: new OnlinePlay(controller), views, tags: new NameTags(getElement('#app')),
      state: createRemoteState(), anchors: [], rebuilding: false,
    };
    // Someone joining late takes this sea (spec N1).
    controller.provideSea = async () => (this.online?.controller === controller ? this.physicalMode.host?.exportState() : undefined);
    return true;
  }

  /** Leave online play: the other surfers and their tags go (the session is closed by whoever opened it). */
  leaveOnline(): void {
    const { online } = this;
    if (!online) return;
    online.views.dispose();
    online.tags.dispose();
    this.online = undefined;
  }

  /** Online play for the HUD: catching up, riding or rebuilding the sea, and a respawn's countdown. */
  get onlineState(): { phase: OnlinePhase; behind: number; respawnIn?: number } | undefined {
    const { online } = this;
    return online && { phase: online.rebuilding ? 'resyncing' : online.play.phase, behind: online.play.behind, respawnIn: online.play.respawnIn };
  }

  /** Settings: names over the other surfers online. */
  setNameTags(show: boolean): void {
    this.showNameTags = show;
  }

  /** Settings: the pocket reflex, on the Practice swell only, always, or never. */
  setPocketReflex(setting: GameplaySettings['pocketReflex']): void {
    this.pocketReflex = setting;
  }

  /** Settings: Regular or Goofy, taken up at the next session, retry or lesson restart (never mid-ride). */
  setStance(stance: StanceName): void {
    this.stance = stance;
    this.physicalMode.stance = stance;
  }

  /** Settings: the slow-board cure on or off, taken up as the stance is. Nothing without `?slowBoard=square`, nor online, where the room pins it off. */
  setSlowBoard(on: boolean): void {
    this.slowBoard = on;
    this.physicalMode.slowBoard = on;
  }

  /** Settings: the row "Quick moves", taken up while nobody stands; undefined, and the address counts. Nothing without `?quickHands`, nor online, where the room pins it off. */
  setQuickHands(said: GameplaySettings['quickHands']): void {
    this.quickHands = said;
    this.physicalMode.quickHands = said;
  }

  /** Settings: the surfer's new movements on or off, drawn at once. Nothing without `?bodyMoves=clips`. */
  setBodyMoves(on: boolean): void {
    this.physicalMode.setBodyMoves(on);
  }

  setPaused(paused: boolean): void {
    if (paused !== this.paused) this.stillFrame.reset();
    this.paused = paused;
  }

  setCovered(covered: boolean): void {
    this.covered = covered;
    this.needsRender = true;
  }

  /** After context loss only the menu's clock continues, until the page reloads. */
  stop(): void {
    this.stopped = true;
    this.readyTurn += 1;
    this.ahead.letGo();
    this.physicalMode.cancel();
    this.physicalMode.stop();
  }

  /** The ride as the ride tracker reads it: status, the board's position, and the sea's clock. */
  get rideFrame(): RideFrame | undefined {
    const host = this.physicalMode.host;
    const ride = host?.snapshot.status.ride;
    if (!host || !ride) return undefined;
    const { board, status } = host.snapshot;
    return {
      phase: ride.phase, speed: ride.speed, resets: ride.resets, separation: ride.separation, seaTime: status.seaTime, x: board[0], z: board[2],
      report: ride.report, timeScale: this.timeScale,
      // What let go at the fall (the Logbook's fall readout): the runner's latch, so the ride tracker can log it.
      broke: ride.broke,
    };
  }

  /**
   * What makes sound this frame (S1): the surf zone's report and the camera.
   * A snapshot's landings and strokes are heard once, on the frame it arrives
   * (the sea's clock tells a new one); the board's sideslip comes from its
   * motion between snapshots. Undefined before any surf zone runs.
   */
  soundFrame(dt: number, paused: boolean): SoundFrame | undefined {
    const host = this.physicalMode.host;
    if (!host) {
      this.soundSeaTime = Number.NaN;
      this.soundPhase = undefined;
      return undefined;
    }
    const { snapshot } = host;
    const { status } = snapshot;
    const elapsed = status.seaTime - this.soundSeaTime;
    const fresh = !(elapsed === 0);
    this.soundSeaTime = status.seaTime;
    // The worker's host hands the sounds of a snapshot replaced before this on to the next one.
    if (host instanceof WorkerSurfZone) host.soundsHeard();
    const pose = snapshot.board;
    let board: SoundFrame['board'];
    if (pose[7] > 0) {
      const [x, y, z, qx, qy, qz, qw] = pose;
      if (fresh && elapsed > 0 && this.soundBoard) {
        // Across the board: its local +x turned by its orientation.
        const rx = 1 - 2 * (qy * qy + qz * qz);
        const ry = 2 * (qx * qy + qw * qz);
        const rz = 2 * (qx * qz - qw * qy);
        this.soundSideslip = Math.abs(((x - this.soundBoard.x) * rx + (y - this.soundBoard.y) * ry + (z - this.soundBoard.z) * rz) / elapsed);
      }
      this.soundBoard = { x, y, z };
      board = { x, y, z, speed: status.ride?.boardSpeed ?? status.board?.speed ?? 0, sideslip: this.soundSideslip };
    } else {
      this.soundBoard = undefined;
      this.soundSideslip = 0;
    }
    const ride = status.ride;
    const previousPhase = this.soundPhase ?? ride?.phase;
    this.soundPhase = ride?.phase;
    // The wipeout spec's sounds: the duck-dive's press and the leash, each against the frame before.
    const previousDuck = this.soundDuck;
    this.soundDuck = ride?.duck ?? 0;
    const previouslySnapped = this.soundSnapped ?? ride?.leash.snapped ?? false;
    this.soundSnapped = ride?.leash.snapped;
    const camera = this.playCamera;
    return {
      dt,
      timeScale: this.timeScale,
      paused: paused || (this.waveLab.active && this.waveLab.clock.paused),
      listener: { x: camera.position.x, y: camera.position.y, z: camera.position.z, underwater: this.physicalMode.cameraBelowSurface(0.1, camera.position) },
      roar: snapshot.roar,
      lipHits: snapshot.lipHits,
      lipHitCount: fresh ? snapshot.lipHitCount : 0,
      strokeHits: snapshot.strokeHits,
      strokeHitCount: fresh ? snapshot.strokeHitCount : 0,
      significantHeight: this.physicalMode.config?.significantHeight ?? 0,
      windSpeed: this.physicalMode.config?.windSpeed ?? 0,
      ...(board ? { board } : {}),
      ...(ride && previousPhase ? {
        ride: {
          phase: ride.phase, previousPhase, speed: ride.boardSpeed, duck: ride.duck, previousDuck,
          leashSnapped: ride.leash.snapped, previouslySnapped, knock: fresh ? ride.knock : 0,
          headUnder: ride.phase === 'fallen' && (snapshot.rider[RIDER_SNAPSHOT.swim] & SWIM_BITS.under) !== 0,
        },
      } : {}),
    };
  }

  /** The camera, as the sound's listener. */
  get listenerPose(): ListenerPose {
    const camera = this.playCamera;
    const forward = camera.getWorldDirection(this.listenerForward);
    return { x: camera.position.x, y: camera.position.y, z: camera.position.z, forward: { x: forward.x, y: forward.y, z: forward.z } };
  }

  /** The camera view now in use, for the pause menu. */
  get viewName(): string {
    return this.physicalMode.camera.view;
  }

  /** Whether the menu's waves are running, not held as a still frame. */
  get backdropRunning(): boolean {
    return this.physicalMode.ready && !this.frozen && this.freezeIn === undefined;
  }

  /** The card's time for the last picture it finished, ms, once and only in the menu's test. */
  takePictureMs(): number | undefined {
    return this.cardClock?.take();
  }

  /** Sea seconds of one step of the worker, for the menu's test. */
  get seaStep(): number {
    return this.fixedStep;
  }

  /** The menu's test measures the player's own values: the picture guard goes back to them and rests until it is over. With `?autoThirty=on` the sea guard does too, and the card is timed. */
  setTesting(testing: boolean): void {
    if (testing === this.testing) return;
    this.testing = testing;
    this.cardClock?.stop();
    this.cardClock = testing && autoThirtyRequested ? new CardClock(this.renderer.getContext() as WebGL2RenderingContext) : undefined;
    if (testing && [autoThirtyRequested && this.seaGuard?.reset(), this.pictureGuard?.reset()].some(Boolean)) this.resize();
  }

  /** C, or the pause menu's Camera: cycle the physical mode's camera. */
  cycleView = (): void => {
    if (this.beachTerrain) return;
    this.physicalMode.nextView();
    this.focusGame();
  };

  private frame = (timestamp: number): void => {
    const began = performance.now();
    // Under a frame limit, skipped frames leave the clock alone, so the next one steps the time they covered.
    if (this.lockedCap) {
      if (!this.lockedCap.due(timestamp, this.frameInterval())) {
        requestAnimationFrame(this.frame);
        return;
      }
    } else {
      if (!frameDue(timestamp, this.lastRender, this.frameInterval())) {
        requestAnimationFrame(this.frame);
        return;
      }
      this.lastRender = advanceFrameClock(timestamp, this.lastRender, this.frameInterval());
    }
    controls.poll();
    this.labInput.poll();
    const rawElapsed = this.previousFrame === 0 ? 0 : (timestamp - this.previousFrame) / 1000;
    this.onFrame?.(rawElapsed * 1000, this.physicalMode.host?.snapshot.status);
    // Behind the loading card, the sea being replaced neither steps nor draws: the GPU is the new one's to spin up on.
    if (this.covered || this.stopped) {
      this.previousFrame = timestamp;
      this.seaGuard?.frame(undefined);
      this.pictureGuard?.frame(undefined);
      requestAnimationFrame(this.frame);
      return;
    }
    // Online the sea never pauses: the menu only takes the controls (spec N1).
    if (this.paused && !this.online) {
      this.seaGuard?.frame(undefined);
      this.pictureGuard?.frame(undefined);
      this.pausedRender(timestamp);
      requestAnimationFrame(this.frame);
      return;
    }
    const elapsed = Math.min(rawElapsed, 0.1);
    this.previousFrame = timestamp;
    const simElapsed = simulatedSeconds(elapsed, this.timeScale);
    if (this.freezeIn !== undefined) {
      this.freezeIn -= elapsed;
      if (this.freezeIn <= 0) {
        this.freezeIn = undefined;
        this.frozen = true;
      }
    }
    if (this.seaGuard || this.pictureGuard) this.guardFrame(timestamp);
    if (!this.frozen) this.physicalFrame(elapsed, simElapsed);
    else if (this.needsRender) this.physicalRender(0);
    this.needsRender = false;
    this.pageWork = performance.now() - began;
    requestAnimationFrame(this.frame);
  };

  /** The frame cap in force, ms: the player's, or the sea guard's 60 fps while it holds a screen cap down. */
  private frameInterval(): number {
    return guardedFrameInterval(this.graphics?.frameInterval ?? 0, this.seaGuard);
  }

  /**
   * Round G7: the sea guard sees this frame, while the sea steps at real time (not online, in the Wave Lab, in slow
   * motion, on a still frame or a hidden page), and a new level redraws at its pixel ratio.
   */
  private guardFrame(timestamp: number): void {
    const host = this.physicalMode.host;
    const stepping = !(this.testing && autoThirtyRequested) && !this.frozen && !this.online && !this.waveLab.active && this.timeScale === 1 && !document.hidden;
    const sample = host && stepping ? { wallMs: timestamp, seaTime: host.snapshot.status.seaTime, sea: this.seaCount,
      // The picture guard looks after pictures left out itself, or says what late ones cost while it stands aside; and what it let the sea off is no sea falling behind.
      ...(this.pictureGuard ? { leftOut: this.pictureGuard.lost - this.letOff } : this.pictureHold ? { leftOut: this.pictureHold.leftOut * this.fixedStep } : {}),
      ...(autoThirtyRequested ? { work: this.workerWork(host.snapshot.status) } : {}) } : undefined;
    const changed = this.seaGuard?.frame(sample) ?? false, drawnAt = this.renderer.getPixelRatio(), card = this.pictureClock?.take();
    const smaller = this.pictureGuard?.frame(sample && !this.testing ? { wallMs: timestamp, sea: sample.sea, leftOut: this.pictureHold?.leftOut ?? 0,
      interval: Math.max(this.frameInterval(), 1000 / 60), place: `${host!.config.spot} ${this.surfSwell}${this.beachTerrain ? ' beach' : ''}`,
      card, screen: this.lockedCap?.displayFrame, size: drawnAt / this.ownPixelRatio, wait: this.stepWait(host!.snapshot.status), work: this.pageWork,
      held: this.seaGuard !== undefined && this.holdRule !== undefined } : undefined) ?? false;
    // As it begins to stand aside the picture guard gives its size away (`smaller` says so too): the sea's guard goes on from there.
    const given = this.pictureGuard?.handOver();
    if (given !== undefined) this.seaGuard?.goOnFrom(given, timestamp);
    // Setting even the same size makes the canvas anew.
    if ((changed || smaller) && this.pixelRatio() !== drawnAt) this.resize();
  }

  /**
   * What the sea's newest step waited for the card, ms, once for each; undefined where there is no new one, where the processor steps the water, and where it
   * may be a picture's second step: that one goes to the card behind the picture and waits for all of it.
   */
  private stepWait({ seaTime, compute, pipelineMs }: SurfZoneStatus): number | undefined {
    if (seaTime === this.waitedAt) return undefined;
    this.waitedAt = seaTime;
    return compute === 'gpu' && this.singleSteps >= 3 ? pipelineMs?.deviceMap || undefined : undefined;
  }

  /** The worker's own work for its last step, without its wait for the card. */
  private workerWork({ pipelineMs }: SurfZoneStatus): SeaGuardSample['work'] {
    return pipelineMs && { ms: pipelineMs.total - pipelineMs.deviceMap, stepS: this.fixedStep };
  }

  /** One frame of the physical surf zone: fixed solver steps with the player's (or `?demo`'s autopilot's) input, then render. */
  private physicalFrame(elapsed: number, simElapsed: number): void {
    // The pad's right stick across swings the ride view round the rider in every stage, on real time (the owner,
    // 2026-10-22), and with trim on the left stick its up and down raise and lower it (the owner, 2026-12-14); the Wave
    // Lab flies its own camera.
    if (!this.waveLab.active && !this.beachTerrain) {
      this.physicalMode.camera.steerSwing(controls.cameraSwing, elapsed);
      this.physicalMode.camera.steerLift(controls.cameraLift, elapsed);
    }
    if (this.online) {
      this.onlineFrame(elapsed);
      return;
    }
    if (this.waveLab.active) {
      this.labFrame(elapsed);
      return;
    }
    const steps = this.stepsFor(simElapsed);
    this.singleSteps = steps > 1 ? 0 : this.singleSteps + 1;
    if (this.beachTerrain && this.beachWalker) {
      this.physicalMode.advance(steps);
      // `?beachWalk=run`: the stick's tilt is the pace (walk, jog, run), and the crouch binding runs on the keys.
      const { right, forward } = this.beachWalker.mode === 'run' ? controls.beachMove(WALK_PACE) : controls.beachAxes();
      this.beachCamera.getWorldDirection(this.beachCameraForward).setY(0).normalize();
      this.beachCameraRight.crossVectors(this.beachCameraForward, this.beachCamera.up);
      this.beachInput.copy(this.beachCameraRight).multiplyScalar(right).addScaledVector(this.beachCameraForward, forward);
      // `?beachSit=on`: the press that stands them up on the board lays it on the sand and sits them beside it, or gets them up (undefined without it).
      if (controls.input.getUp) this.beachWalker.sitting?.press({ depth: (x, z) => this.water.beachDepthAt(x, z), wet: (x, z) => this.water.beachWetnessAt(x, z) });
      const contacts = this.beachWalker.update(elapsed, this.beachInput, this.beachTerrain);
      this.updateBeachCamera(this.beachWalker.position, elapsed);
      controls.consumeGetUp();
      this.physicalRender(simElapsed, undefined, { elapsed: simElapsed, contacts });
      return;
    }
    if (this.demoPilot) {
      this.demoFrame(this.demoPilot, steps, elapsed);
      this.physicalRender(simElapsed);
      return;
    }
    if (snapshotPaceRequested) this.physicalMode.host?.stepTogether?.(stepsPerPicture(this.frameInterval()), drawnOnceRequested);
    // The arrows steer toward the screen's left or right, whichever way the camera faces. Standing, the same
    // keys trim, crouch and reach for the water (P9); their ramps run on simulated time, like the physics.
    const ride = this.physicalMode.host?.snapshot.status.ride;
    const request = controls.rideRequest(simElapsed, ride?.phase === 'standing', turnForceRequested && !ride?.turnBack);
    const pocketReflex = this.schoolActive ? schoolPocketReflex(this.pocketReflex, this.schoolFreePractice)
      : showsPocketReflex(this.pocketReflex, this.surfSwell);
    this.physicalMode.advance(steps, { ...request, ...this.boardAxes(request), pocketReflex });
    if (request.popUp) controls.consumeGetUp();
    // The test wave starts again 2 s after a fall or its end (`TestWaveRun`).
    const run = this.testWaveRun;
    const status = this.physicalMode.host?.snapshot.status;
    if (run && status && run.frame(status)) this.restartTestWave(run);
    this.physicalRender(simElapsed);
  }

  /** The steps of the sea for a picture that comes `elapsed` s of its time after the last one. */
  private stepsFor(elapsed: number): number {
    const { fixedStep, stepClock } = this;
    if (!stepClock) {
      this.accumulator = Math.min(this.accumulator + elapsed, fixedStep * 4);
      let steps = 0;
      while (this.accumulator >= fixedStep && steps < 3) {
        this.accumulator -= fixedStep;
        steps += 1;
      }
      return steps;
    }
    const steps = stepClock.steps(elapsed, fixedStep, 3);
    if (!this.pictureGuard?.breath) return steps;
    // Pictures come late: for a moment the sea takes no more than a picture's own steps, and what it owes is let off.
    const own = Math.min(steps, stepsPerPicture(this.frameInterval())), owed = Math.min(stepClock.owed, fixedStep);
    this.letOff += (steps - own) * fixedStep + stepClock.owed - owed;
    stepClock.owed = owed;
    return own;
  }

  /** The steer and the rotation, asked toward the screen's left or right, as the board's (the rotation looks the way it steers). */
  private boardAxes(request: RideInput): Pick<RideInput, 'steer' | 'rotate'> {
    const { physicalMode } = this;
    return { steer: physicalMode.screenSteer(request.steer), rotate: request.rotate === undefined ? undefined : physicalMode.screenSteer(request.rotate) };
  }

  /** The Wave Lab's frame (spec L1): the camera flies, and the sea steps on the lab's clock (paused, slowed or stepped). */
  private labFrame(elapsed: number): void {
    const sim = this.waveLab.frame(this.physicalMode, elapsed, this.labInput.read(elapsed));
    this.accumulator = Math.min(this.accumulator + sim, this.fixedStep * 4);
    let steps = 0;
    while (this.accumulator >= this.fixedStep - 1e-9 && steps < 3) {
      this.accumulator -= this.fixedStep;
      steps += 1;
    }
    this.physicalMode.advance(steps);
    this.physicalRender(sim);
  }

  /** The lab as the app drives it: a sea with no rider, rebuilt on Apply, lit and looked as asked. */
  private labHost(): LabHost {
    // The physical mode is read when used: this runs while the game is still being built.
    const { waveLab } = this;
    const mode = () => this.physicalMode;
    return {
      onAction: undefined,
      input: this.labInput,
      clock: waveLab.clock,
      get following() {
        return waveLab.following;
      },
      get readout() {
        return mode().readout();
      },
      enter: (settings) => this.enterLab(settings),
      apply: async (settings, newSea) => {
        if (newSea) this.seed = (this.seed % 9999) + 1;
        const { fly, clock } = waveLab;
        const kept = { position: fly.position.clone(), yaw: fly.yaw, pitch: fly.pitch, paused: clock.paused, scale: clock.scale };
        if (!(await this.enterLab(settings))) return false;
        // A rebuilt sea keeps the camera where it was, and the clock as it was.
        if (mode().camera.view === 'free') {
          fly.position.copy(kept.position);
          fly.yaw = kept.yaw;
          fly.pitch = kept.pitch;
          fly.applyTo(mode().camera.camera);
        }
        clock.paused = kept.paused;
        clock.scale = kept.scale;
        return true;
      },
      setLight: (sun) => {
        if (sun.sunHeight !== this.shownSun.height || sun.sunDirection !== this.shownSun.direction) void this.applySun(sun);
      },
      setWaterLook: (look) => this.applyWaterLook(look),
      leave: () => this.leaveLab(),
      toggleFollow: () => waveLab.toggleFollow(mode()),
      jump: (point) => waveLab.jump(mode(), point),
      info: (units, words) => waveLab.info(mode(), units, words),
    };
  }

  /**
   * The lab's sea (spec L1): no rider; solver and compute as the graphics settings say, unless a developer chose them;
   * its swells arrive as the game's own do (PhysicalSettings' `lab`).
   */
  private async enterLab(settings: WaveLabSettings): Promise<boolean> {
    this.leaveOnline();
    const graphics = { stage: this.graphics?.stage ?? 2, compute: this.graphics?.compute ?? 'auto' } as const;
    const physical = { ...settings.physical, ...labWater(settings, graphics, DEV_TOOLS), lab: true };
    if (!(await this.startPhysical(this.seed, physical, { sun: settings, rider: false, lab: true }))) return false;
    this.waveLab.begin(this.physicalMode);
    this.applyWaterLook(settings.waterLook);
    return true;
  }

  /** The school as the app drives it: lesson seas from their recordings, restarts on the same wave, slow motion and the attempt's frames. */
  private schoolHost(): SchoolHost {
    const game = this;
    return {
      enter: (start, camera, freePractice) => {
        this.schoolFreePractice = freePractice;
        return this.enterSchool(start, camera);
      },
      restart: async (start, view) => {
        const host = this.physicalMode.host;
        if (!host || !this.schoolActive) return;
        this.placeRider(await this.schoolSession.restart(host, start), view);
        this.schoolSeaTime = Number.NaN;
      },
      setSlowMotion: (on) => {
        this.schoolSlow = on;
      },
      get slowMotion() {
        return game.schoolSlow;
      },
      frame: () => this.schoolFrame(),
      get provisional() {
        return game.schoolSession.wave?.provisional ?? true;
      },
      leave: () => this.leaveSchool(),
    };
  }

  /** A lesson's sea (spec L2): the stage 2 recording whatever the graphics run, no spin-up, the rider placed for `start`. */
  private async enterSchool(start: Parameters<SchoolHost['enter']>[0], camera: RideView): Promise<boolean> {
    this.leaveOnline();
    const { wave, sea } = await this.schoolSession.prepare(start);
    // The Fast water's CPU-only compute does not apply: stage 2 takes the GPU wherever there is one.
    const settings: PhysicalSettings = {
      ...DEFAULT_PHYSICAL_SETTINGS, spot: wave.config.spot, stage: wave.stage, compute: 'auto', source: 'practice', tide: wave.config.tide, windSpeed: wave.config.windSpeed,
    };
    this.physicalMode.idleView = 'overview';
    this.physicalMode.defaultView = camera;
    const started = await this.startPhysical(wave.config.seed, settings, {
      sun: TIMES.midday, rider: true, factory: recordedSurfZoneFactory(sea, this.stance, this.slowBoard, this.quickHands), overrides: lessonConfig(wave), school: true,
    });
    if (!started) return false;
    this.placeRider(startPlacement(wave, start), camera);
    this.schoolSeaTime = Number.NaN;
    return true;
  }

  /** Put the rider in place now, one step on, so it shows placed behind the lesson's card; `view` cuts the picture to them (`PhysicalMode.place`). */
  private placeRider(placement: RiderPlacement, view?: RideView | 'kept'): void {
    this.physicalMode.place(placement, view);
    this.physicalMode.advance(1);
  }

  /** This frame of the attempt: the ride's status, the player's input, and the sea time since the last frame. */
  private schoolFrame(): FlowFrame | undefined {
    const host = this.physicalMode.host;
    const ride = host?.snapshot.status.ride;
    if (!host || !ride || !this.schoolActive) return undefined;
    const { seaTime } = host.snapshot.status;
    const dt = Number.isFinite(this.schoolSeaTime) ? Math.max(0, seaTime - this.schoolSeaTime) : 0;
    this.schoolSeaTime = seaTime;
    const request = controls.lastRequest;
    return {
      dt, phase: ride.phase, speed: ride.speed, heading: host.snapshot.rider[RIDER_SNAPSHOT.heading],
      input: {
        steer: request.steer, trim: request.trim ?? 0, crouch: request.crouch ?? 0, compress: request.compress ?? 0, hand: request.hand ?? false,
        paddle: request.paddle,
      },
      wave: { valid: ride.wave.valid, faceFraction: ride.wave.faceFraction, crestBreaking: ride.wave.crestBreaking, aheadOfCrest: ride.wave.aheadOfCrest },
      // The duck-dive's measure (the wipeout spec): where the board is, and out to sea against the waves' travel.
      x: host.snapshot.board[0], z: host.snapshot.board[2], seaward: { x: -ride.wave.directionX, z: -ride.wave.directionZ },
      ...(ride.live ? { live: { kind: ride.live.kind, start: ride.live.start } } : {}),
      ...(ride.separation ? { separation: ride.separation } : {}),
      ...(ride.report ? { report: { id: ride.report.id, end: ride.report.end } } : {}),
    };
  }

  /** Out of the school: slow motion off. */
  private leaveSchool(): void {
    this.schoolActive = false;
    this.schoolSlow = false;
    this.schoolSeaTime = Number.NaN;
  }

  /** Out of the lab: its camera and clock let go, and the water back in the graphics settings' look. */
  private leaveLab(): void {
    if (!this.waveLab.active) return;
    this.waveLab.active = false;
    this.labInput.enabled = false;
    this.waveLab.end(this.physicalMode);
    this.applyWaterLook(this.graphics?.waterLook ?? 'rich');
  }

  /** `?demo`: the autopilot rides (its steer is already the board's), and paddles out again 2 s after each ride. */
  private demoFrame(pilot: Autopilot, steps: number, elapsed: number): void {
    const host = this.physicalMode.host;
    const view = host && autopilotView(host, this.physicalMode.focus.z, this.physicalSettings.tide);
    this.physicalMode.advance(steps, view ? pilot.next(view, steps * SURF_ZONE_STEP) : undefined);
    this.demoDone = pilot.state === 'done' ? this.demoDone + elapsed : 0;
    if (this.demoDone > 2) {
      this.demoDone = 0;
      pilot.reset();
      this.physicalMode.retry();
    }
  }

  /**
   * One online frame (spec N1): the sea follows the room's clock, the player's input
   * reaches the rider unless a menu is open, and a sea that fell behind is rebuilt.
   */
  private onlineFrame(elapsed: number): void {
    const online = this.online!;
    const standing = this.physicalMode.host?.snapshot.status.ride?.phase === 'standing';
    const request = this.paused ? undefined : controls.rideRequest(elapsed, standing);
    const input = request && { ...request, ...this.boardAxes(request) };
    const { resync } = online.play.step(this.physicalMode, elapsed, input);
    if (request?.popUp) controls.consumeGetUp();
    if (resync && !online.rebuilding) {
      online.rebuilding = true;
      void this.startOnline(online.controller, this.physicalMode.defaultView).then((started) => {
        if (!started && this.online === online) online.rebuilding = false;
      });
    }
    this.physicalRender(elapsed);
  }

  /** The other surfers on this water, a little in the past, with their name tags and calls (spec N1). */
  private drawOnline(): void {
    const { online } = this;
    const host = this.physicalMode.host;
    if (!online || !host) return;
    const { controller, views, tags, state, anchors } = online;
    controller.prune();
    const others = controller.players().filter((player) => player.id !== controller.you);
    views.sync(others);
    const camera = this.physicalMode.camera.camera;
    const seaTime = host.snapshot.status.seaTime - INTERPOLATION_DELAY;
    const surface = (x: number, z: number) => host.heightAt(x, z);
    const entries: TagEntry[] = [];
    const anchor = () => {
      anchors[entries.length] ??= new Vector3();
      return anchors[entries.length];
    };
    // Their boards' spray (board-spray), thrown in the worker's spray with the next steps.
    this.remoteSpray.begin();
    for (const player of others) {
      const drawn = controller.remote.sample(player.id, seaTime, state);
      views.update(player.id, drawn ? state : undefined, surface, camera.position, seaTime);
      if (drawn) this.remoteSpray.add(controller.remote, player.id, seaTime, state, surface, host.config.windSpeed ?? 0);
      const world = anchor();
      if (!views.tagAnchor(player.id, world)) continue;
      const call = controller.calls.get(player.id);
      entries.push({ id: player.id, name: player.name, world, ...(call ? { call: t(`online.call.${call.call}`) } : {}) });
    }
    // The player's own call, over their own head.
    const own = controller.you === undefined ? undefined : controller.calls.get(controller.you);
    const rider = host.snapshot.rider;
    if (own && rider[RIDER_SNAPSHOT.present] > 0) {
      const head = RIDER_SNAPSHOT.points + 2 * 3;
      const world = anchor().set(rider[head], rider[head + 1] + 0.45, rider[head + 2]);
      entries.push({ id: controller.you!, name: '', world, call: t(`online.call.${own.call}`) });
    }
    this.physicalMode.setRemoteSheets(this.remoteSpray.packed());
    const canvas = this.renderer.domElement;
    tags.update(entries, camera, canvas.clientWidth, canvas.clientHeight, this.showNameTags);
  }

  /** The rule by which a ride's pictures may be left out now (`pictureHold.ts`); undefined: none are, as on the beach. */
  private get holdRule(): PictureHoldRule | undefined {
    const { host, liveFoam } = this.physicalMode;
    return this.beachTerrain ? undefined : pictureHoldRule(pictureHoldRequested, liveFoam !== undefined && host?.config.foamEngine === 'on' && host.config.spot === 'canyon');
  }

  /**
   * Draw the physical surf zone as it now stands.
   * `camera` overrides the physical mode's own for this frame (the `?record` tool's shots).
   */
  private physicalRender(simElapsed: number, camera?: PerspectiveCamera, beachStep?: { elapsed: number; contacts: readonly BeachFootContact[] }): void {
    this.physicalMode.update(simElapsed || this.fixedStep);
    this.drawOnline();
    // Only a ride's own pictures may be left out: not a held still, the Wave Lab, the beach walk, an online room or a tool's shot.
    const { host } = this.physicalMode;
    const rule = this.holdRule;
    const hold = rule && host && simElapsed > 0 && !camera && !this.online && !this.waveLab.active
      ? this.pictureHold ??= this.makePictureHold(rule) : undefined;
    if (hold?.hold(host!.snapshot.status.seaTime, host!.outstandingSteps, this.needsRender)) {
      this.lockedCap?.held();
      return;
    }
    this.drawPhysical(camera ?? this.playCamera, beachStep);
    this.cardClock?.drawn();
    if (this.pictureGuard) (this.pictureClock ??= new PictureClock(this.renderer.getContext() as WebGL2RenderingContext)).drawn(this.pictureGuard.timing);
    hold?.drawn(host!.snapshot.status.seaTime);
  }

  private makePictureHold(rule: PictureHoldRule): PictureHold {
    const hold = new PictureHold(rule, this.renderer.getContext() as WebGL2RenderingContext);
    // For the benches, as the sea guard's.
    (globalThis as unknown as { breaklinePictureHold?: PictureHold }).breaklinePictureHold = hold;
    return hold;
  }

  private get playCamera(): PerspectiveCamera {
    return this.beachTerrain ? this.beachCamera : this.physicalMode.camera.camera;
  }

  /**
   * A paused frame offline: nothing steps, the camera included (a new view still
   * cuts to it), and the page keeps showing the last frame, so the scene is drawn
   * again only when the view moves or something changed (a resize, a setting).
   */
  private pausedRender(now: number): void {
    this.physicalMode.update(0);
    const view = this.playCamera;
    if (!this.stillFrame.needsDraw(view, now, this.needsRender)) return;
    this.needsRender = false;
    this.drawPhysical(view);
    this.stillFrame.drawn(view, now);
  }

  /**
   * Behind the loading picture: every program the scene's first minutes can ask for is made and drawn with once, a few a picture (`ReadyPrograms`), so that no
   * picture in play waits for one. `play`: for a walk or a ride, with all that shows later than the first picture. The sea stands still meanwhile. False
   * when another scene was asked for in the meantime.
   */
  private async makeReady(play: boolean): Promise<boolean> {
    const { ready, physicalMode } = this, turn = this.readyTurn;
    // The next picture of the page; a page in the background gets none.
    const next = () => new Promise<void>((done) => {
      const late = setTimeout(done, 250);
      requestAnimationFrame(() => { clearTimeout(late); done(); });
    });
    // The sky, the foam's pictures and the beach's models change the programs: they come in first, or many are made twice.
    physicalMode.fetchFoam();
    const wanted = () => turn === this.readyTurn;
    await waitFor([filesComing(), physicalMode.foamFetched], READY_FILES_MS, { next, wanted });
    await next();
    // A rebuilt woman asks for her zip jacket's pictures only once she is there herself.
    if (this.drawnSurfer) await waitFor([this.drawnSurfer.clothesReady], READY_FILES_MS, { next, wanted });
    if (!wanted()) return false;
    const { host } = physicalMode, view = this.playCamera;
    await ready.make({
      next, wanted,
      lay: () => {
        physicalMode.update(0);
        this.layWater(view);
        // The wet surfer has programs of their own.
        if (host && play) this.drawnSurfer?.updateOcean(host.snapshot.status.seaTime, this.water.contactHeightAt, 0, undefined, this.drawnBoard);
      },
      picture: () => {
        if (foamPaceRequested) physicalMode.liveFoam?.takeTogether(stepsPerPicture(this.frameInterval()));
        if (host?.config.foamEngine === 'on' || poolFoamOf(host?.config)) physicalMode.liveFoam?.rehearse(this.renderer, view);
        this.laySea(view);
        withEverything(this.scene, this.shownLater(play), () => this.paint(view));
      },
      whole: () => {
        physicalMode.liveFoam?.forget();
        this.laySea(view);
        this.paint(view);
      },
    });
    if (!wanted()) return false;
    if (play) this.drawnSurfer?.dry();
    // The live foam begins with the sea's first step, as if nobody had looked.
    physicalMode.liveFoam?.forget();
    return true;
  }

  /** What a scene hides until there is some: the sea's foam and lips, and in a walk or a ride drops, spray, footprints, and the bar's near and far parts. */
  private shownLater(play: boolean): Object3D[] {
    const sea = this.physicalMode.shownLater;
    if (!play) return sea;
    if (!this.beachTerrain) return [...sea, this.drips.mesh];
    const { beachFootprints, beachSpray, beachBar } = this;
    const thrown = this.beachTerrain.sand && this.deepSand ? [this.deepSand.thrown.mesh] : [];
    return [...sea, this.drips.mesh, this.shoreMist.spray.mesh, ...(beachFootprints ? [beachFootprints.object] : []), ...(beachSpray ? [beachSpray.mesh] : []), ...(beachBar ? [beachBar.root] : []), ...thrown];
  }

  /** The water, sea and shadows around `view`, drawn from it (the physical camera, or a water sheet shot). */
  private drawPhysical(view: PerspectiveCamera, beachStep?: { elapsed: number; contacts: readonly BeachFootContact[] }): void {
    this.picturesDrawn += 1;
    this.layWater(view);
    this.updateDrops(beachStep);
    this.laySea(view);
    if (this.beachTerrain && this.beachWalker && this.beachSpray) {
      if (this.graphics?.sprayMist === false) this.beachSpray.mesh.visible = false;
      else this.beachSpray.update(this.water, this.beachTerrain.heightAt, this.graphics?.particles ?? 'medium');
    }
    this.paint(view);
    this.onPicture?.();
  }

  /** The water's surface as the sea now stands. */
  private layWater(view: PerspectiveCamera): void {
    const host = this.physicalMode.host;
    this.water.setPoolWave(this.physicalMode.poolWave, host?.snapshot.status.seaTime, view, !!host?.config.poolSea);
    this.water.setBoardGroove(this.physicalMode.groove, this.physicalMode.paddle);
    this.water.update();
    if (host && host.config.spot === 'canyon') {
      const detail = this.graphics?.beachDetail;
      this.physicalMode.seabed.sandSky.update(this.scene, detail === 'high' || detail === 'ultra');
    }
  }

  /** The walker, or the surfer while there is one on the water. */
  private get drawnSurfer(): SkinnedSurfer | undefined {
    const { surfer } = this.physicalMode;
    return this.beachTerrain && this.beachWalker ? this.beachWalker.skinned : surfer.group.visible ? surfer.skinned : undefined;
  }

  private get drawnBoard(): Group | undefined {
    return this.beachTerrain && this.beachWalker ? this.beachWalker.carriedBoard : this.physicalMode.board;
  }

  /** What the walker and the surfer throw, drip and leave on the sand, and the bar's wind: it goes on from picture to picture. */
  private updateDrops(beachStep?: { elapsed: number; contacts: readonly BeachFootContact[] }): void {
    const { host } = this.physicalMode;
    if (host) {
      const time = host.snapshot.status.seaTime, wind = host.config.windSpeed ?? 0;
      const walker = this.beachTerrain && this.beachWalker;
      const surfer = this.drawnSurfer;
      if (walker) {
        this.beachBar?.update(time, wind);
        if (this.physicalMode.spray.mesh.visible) {
          this.shoreMist.update(this.water, walker.position, time, wind, this.graphics?.particles ?? 'medium');
        } else if (this.shoreMist.spray.mesh.visible) this.shoreMist.clear();
      }
      surfer?.updateOcean(time, this.water.contactHeightAt, wind, walker ? this.walkSpray : this.surfSpray,
        this.drawnBoard);
      this.drips.update(time, this.graphics?.sprayMist === false ? undefined : surfer?.runoff,
        this.water.contactHeightAt, this.beachTerrain?.heightAt, this.graphics?.particles);
    } else if (this.drips.mesh.visible) this.drips.clear();
    if (beachStep && this.beachTerrain && this.beachFootprints && this.beachWalker) {
      this.beachFootprints.sun.copy(this.currentSunDirection());
      this.beachFootprints.grains.environment(host?.snapshot.status.seaTime ?? 0, host?.config.windSpeed ?? 0,
        this.graphics?.particles ?? 'medium');
      this.water.beachRipples.advance(beachStep.elapsed, this.beachWalker.position);
      for (const contact of beachStep.contacts) {
        const wetness = this.water.beachWetnessAt(contact.x, contact.z);
        const depth = this.water.beachDepthAt(contact.x, contact.z);
        const pace = this.beachWalker.runner?.speed ?? this.beachWalker.mappedGait.speed;
        if (!this.beachTerrain.sand) this.beachFootprints.stamp(contact, this.beachTerrain.heightAt, wetness, depth, pace);
        this.water.beachRipples.stamp(contact, depth);
      }
      this.beachFootprints.update(beachStep.elapsed, (x, z) => this.water.beachDepthAt(x, z), this.beachWalker.skinned?.runoff?.soaking);
      if (this.beachTerrain.sand) this.deepSand?.advance(beachStep.elapsed, (x, z) => this.water.beachDepthAt(x, z), this.beachTerrain.heightAt, this.currentSunDirection());
    }
  }

  /** Everything that lies on the water's heights of this picture, and what is drawn for the picture beforehand. */
  private laySea(view: PerspectiveCamera): void {
    const { host } = this.physicalMode;
    // Past the open sides, the tank's own water on the heights it just uploaded (the edge band).
    this.physicalMode.drawEdgeBand();
    // The swept barrel lofts over the heights the water just uploaded (Padang Padang, Part B, PR 3).
    this.physicalMode.drawBarrel();
    // The spilling lip's curls sit on the same heights (the Canyon spilling lip).
    this.physicalMode.curlMesh?.setCrestSpray(host?.config.windSpeed ?? 0, this.graphics?.sprayMist !== false);
    this.physicalMode.drawCurl();
    // The roller front's tumbling white lies on them too, over the band (the Canyon roller front; Rich).
    this.physicalMode.drawRollerFront(view);
    // The Canyon foam engine's pieces (`?foamEngine=on`), moved up to the sea's moment.
    if (foamPaceRequested) this.physicalMode.liveFoam?.takeTogether(stepsPerPicture(this.frameInterval()));
    this.physicalMode.drawFoamEngine(view, this.renderer);
    this.setUnderwater(this.physicalMode.cameraBelowSurface(0.1, view.position));
    // An eye less than a hand's breadth over the water may be under a ripple of it.
    this.physicalMode.farField.seeFrom(!this.isBelowSurface && !this.physicalMode.cameraBelowSurface(-0.2, view.position));
    // Caustics where the view looks: a window a third of its width ahead of the camera.
    const ahead = view.getWorldDirection(this.causticAhead).setY(0);
    if (ahead.lengthSq() > 1e-6) ahead.normalize();
    // The WebGPU tier shades with the FFT chop (Rich: its two cascades and their moments); the others keep the procedural waves.
    if (host?.snapshot.status.compute === 'gpu' && this.graphics?.richSea !== false) {
      this.fftChop.setWind(this.physicalSettings.windSpeed, 1, this.water.look);
      this.fftChop.render(this.renderer, host.snapshot.status.seaTime);
    } else {
      this.fftChop.disable();
    }
    const lit = this.causticFocus.set(view.position.x + (ahead.x * CAUSTIC_WINDOW) / 3, view.position.z + (ahead.z * CAUSTIC_WINDOW) / 3);
    if (this.graphics?.caustics === false || !this.causticsSeen(lit)) this.caustics.disable();
    else this.caustics.render(this.renderer, lit.x, lit.y);
  }

  /** The scene as it stands, on the canvas. */
  private paint(view: PerspectiveCamera): void {
    if (this.beachTerrain && this.beachWalker) {
      const { position, heading } = this.beachWalker;
      const { x, z } = position;
      const { heightAt } = this.beachTerrain;
      this.beachShadowNormal.set(heightAt(x - 0.5, z) - heightAt(x + 0.5, z), 1,
        heightAt(x, z - 0.5) - heightAt(x, z + 0.5)).normalize();
      const sun = this.currentSunDirection();
      if (this.beachTerrain.sand && this.deepSand) {
        this.deepSand.setSky(sun, this.physicalSettings.windSpeed);
        // The map's middle lies ahead of the walker as the camera looks: more of it is in the picture.
        this.deepSand.update(this.renderer, x - 0.5 * this.beachCameraOffset.x, z - 0.5 * this.beachCameraOffset.z);
      }
      // In giving sand the hollows' own shade does most of it: the feet's is small, light and close to the sand.
      const giving = Boolean(this.beachTerrain.sand);
      this.shadows.follow(position, sun, heightAt(x, z) - (giving ? 0.017 : 0), heading, this.beachShadowNormal, giving ? 0.5 : 1);
      this.beachReflection?.render(this.renderer, this.scene, view.position, this.beachWalker.group,
        this.beachShadowNormal, this.water, this.physicalSettings.tide, sun.y);
    } else {
      const { board } = this.physicalMode;
      const nose = this.shadowNose.set(0, 0, 1).applyQuaternion(board.quaternion);
      this.shadows.follow(board.position, this.currentSunDirection(), board.position.y - 0.04, Math.atan2(nose.x, nose.z));
    }
    // The sky photo through PhotoBackground, never three's background (and so never the cube map it would make).
    const background = this.scene.background;
    const photo = this.skyFromPhoto && (background as Texture | null)?.isTexture ? background as Texture : undefined;
    if (photo) {
      this.photoBackground.show(photo, this.scene.backgroundRotation, this.scene.backgroundIntensity);
      this.scene.background = null;
    } else {
      this.photoBackground.hide();
    }
    // `?riderLight=sea`: what the place throws on the surfer and the board, before the picture that shows them.
    if (riderLight.on) this.lightRider(view.position);
    // `?seeThrough=on` (round G6): the rider and the board under the water, into the layer the water's program reads.
    if (lookSwitchState.seeThrough) this.drawSeeThrough(view);
    // `?lightThrift=map`: the light in the waves for this eye, before the picture that reads it.
    drawMoodMap(this.renderer, view);
    this.physicalMode.liveFoam?.drawFirst(!this.glow);
    if (this.glow) {
      if (this.sunDisc) {
        this.sunDisc.sprite.visible = this.photoSky.ready && !this.isBelowSurface;
        this.sunDisc.setLight(this.photoSky.sunColor, this.photoSky.sunIntensity, this.glow.settings.sunRadiance);
        this.sunDisc.place(view, this.photoSky.sunDirection);
      }
      // A plain colour behind everything (the painted sky's, before the photo loads) shows as on the canvas.
      if ((background as Color | null)?.isColor && background !== this.underwaterColor) {
        const { r, g, b } = background as Color;
        const { exposure, lookPower, lookSaturation } = this.glow.settings;
        this.scene.background = this.gradedBackdrop.setRGB(...agxPreimage([r, g, b], exposure, lookPower, lookSaturation));
      }
      this.glow.render(this.renderer, this.scene, view);
    } else if (this.smoothed) {
      this.smoothed.render(this.renderer, this.scene, view, steadyMedium.on ? PICTURE_SAMPLES.steady : PICTURE_SAMPLES.whole);
    } else {
      this.renderer.render(this.scene, view);
    }
    this.scene.background = background;
  }

  /** `?riderLight=sea` (`placeLight.ts`). */
  private placeLight?: PlaceLight;
  private lightRider(eye: Vector3): void {
    const { host, liveFoam } = this.physicalMode, walker = this.beachTerrain && this.beachWalker;
    (this.placeLight ??= new PlaceLight()).draw({
      renderer: this.renderer, scene: this.scene, skyLight: this.photoSky.environmentIntensity, water: this.water, foam: liveFoam, body: this.drawnSurfer?.group, board: this.drawnBoard, wet: this.drawnSurfer?.wetness, eye,
      time: host?.snapshot.status.seaTime ?? 0, beach: walker ? this.beachTerrain!.heightAt(walker.position.x, walker.position.z) : undefined,
    });
  }

  /** Whether the picture shows a bed, or water that takes light from one, in the caustics' window round `lit` (x, z): the Canyon's rides mostly show none. */
  private causticsSeen(lit: Vector2): boolean {
    if (this.isBelowSurface) return true;
    const reach = CausticMap.reach(lit.x, lit.y);
    return this.water.bedLightSeen(reach) || (this.physicalMode.curlMesh?.over(reach) ?? false);
  }

  /** Round G6: the layer of the rider's submerged parts, from `view` (made, and given to the water, on first use). */
  private drawSeeThrough(view: PerspectiveCamera): void {
    if (!this.seeThrough) {
      this.seeThrough = new SeeThroughLayer(this.water.causticSource as never);
      this.water.useSeeThrough(this.seeThrough.uniforms);
      this.water.mesh.material.needsUpdate = true;
    }
    // The sun's share of the level water's light: the photo's measured sun and sky (as round G4's caustics), else the painted lights.
    const measured = this.photoSky.ready ? this.photoSky.measuredLight : undefined;
    const height = this.currentSunDirection().y;
    this.seeThrough.setSunShare(measured
      ? sunShare(measured.sun, measured.sky, height)
      : sunShare([this.sunlight.intensity, this.sunlight.intensity, this.sunlight.intensity], this.ambient.intensity + this.fill.intensity, height));
    const { surfer, board } = this.physicalMode;
    this.seeThrough.render(this.renderer, view, [surfer.group, board], surfer.drawFar);
  }

  /**
   * The water light (ruling 25e, `waterLight.ts`), in effect only while the sea wants it and the water is drawn Rich:
   * the Rich body gain on every water drawing (one shared value, so no seam), the canvas's exposure and, under the
   * glow, the grade's (`syncGlow`). Off, or Classic: gain 4 and exposure 1.05, exactly as before.
   */
  private applyWaterLight(): void {
    const state = waterLightState(this.waterLightWanted, this.water.drawnLook);
    const mood = this.moodDrawn;
    setWaterLight(state.on || mood, mood ? moodLight().bodyGain : state.gain);
    this.syncMoodSky();
    this.tintSand();
    if (this.photoSky.ready) this.applyPoolBounce();
    // The splash and the face share the same fresh foam cap. Restore the
    // previous material whenever the player leaves this break or switches to Classic.
    if (this.waterLightWanted === 'peeling' && state.on) {
      this.savedFoamAlbedo ??= foamAlbedoMode.value;
      setFoamAlbedo('on');
    } else if (this.savedFoamAlbedo !== undefined) {
      setFoamAlbedo(this.savedFoamAlbedo);
      this.savedFoamAlbedo = undefined;
    }
    this.renderer.toneMappingExposure = mood ? moodLight().exposure : state.exposure;
    this.renderer.toneMapping = mood ? ACESFilmicToneMapping : NeutralToneMapping;
    this.water.refreshBodyGain();
    this.physicalMode.farField.refreshBodyGain();
    this.syncGlow();
  }

  /** The Canyon's sand, and the practice pool's deck and foam, in the light of the hour shown (`hourSand`, `HourLight.land`, `HourLight.white`). */
  private tintSand(): void {
    this.physicalMode.seabed.mesh.material.color.setRGB(...hourSand(this.moodDrawn));
    this.physicalMode.poolScenery.tint((this.moodDrawn ? moodLight() : MOOD_HOURS.midday).land);
    this.water.tintFoam(this.moodDrawn ? moodLight().white : undefined);
  }

  /** Whether the frame draws `?waterMood=bold` (the Canyon's Rich water under a low sun). */
  private get moodDrawn(): boolean {
    return waterMood.on && this.water.drawnLook === 'rich';
  }

  /** `air`: under `?air=sun` the Canyon's photo meets its sea (`AIR_DIP`); the Wave Pool keeps the photo as it was. */
  private moodPhotoSky(air: boolean): PhotoSky {
    const made = () => new PhotoSky(this.renderer, 'assets/', moodSkyLoads(this.renderer, webLoads(this.renderer, 'assets/'), undefined, undefined, moodHoursSwitch(), air));
    return air ? this.airSky ??= made() : this.moodSky ??= made();
  }

  /** The mood's sun: one, whatever the time of day chosen; with `?moodHours=on` that of the chosen hour. */
  private get moodSun(): { sunHeight: number; sunDirection: number } {
    const { sunElevation, sunAzimuth } = hourLight(moodHours.on ? moodHourOf(this.shownSun) : 'midday');
    return { sunHeight: sunElevation / 60, sunDirection: sunAzimuth };
  }

  /** The mood's sky while it is drawn, else the game's. */
  private get skyWanted(): PhotoSky {
    return this.moodDrawn ? this.moodPhotoSky(this.physicalMode.config?.air === 'sun') : this.daySky;
  }

  /** That sky from now on; a change lights the scene again. */
  private syncMoodSky(): void {
    const sky = this.skyWanted;
    if (sky === this.photoSky) return;
    this.photoSky = sky;
    // A paused game draws again once the sky is in.
    void this.applySun({ sunHeight: this.shownSun.height, sunDirection: this.shownSun.direction }).then(() => { this.needsRender = true; });
  }

  /** The water look (G8) on every water drawing: the tank, the far ocean and the spray. */
  private applyWaterLook(look: WaterLook): void {
    setMediumLightLook(look);
    this.water.setLook(look);
    this.physicalMode.farField.setLook(look);
    this.physicalMode.spray.setLook(look);
    this.shoreMist.spray.setLook(look);
    this.physicalMode.setSprayLook(look);
    this.physicalMode.lipSheet.setLook(look);
    this.physicalMode.curtains.setLook(look);
    this.physicalMode.fan.setLook(look);
    // The sand, bubbles and riders take the horizon haze with the Rich water (hazeLand.ts).
    setHazeLandLook(look);
    this.drawnLook = look;
    // The water light follows the look (Rich only); it syncs the glow.
    this.applyWaterLight();
  }

  /**
   * Start or stop the glow and colour grade as the setting and the water drawn ask. Stopping frees its targets and
   * programs. Under the grade the fog is mixed before the tone mapping, not after as on the canvas, so the water seen
   * from below takes the colour the grade turns into today's.
   */
  private syncGlow(): void {
    const on = this.glowWanted && this.drawnLook === 'rich';
    // The HDR scene's MSAA: the setting's 2× or 4×; `?glowMsaa=2|4` (dev) overrides it.
    const samples = glowSamples(devParam('glowMsaa'), this.glowAntialias);
    // The grade's exposure: the water light's, scaled as the canvas's (ruling 25e), else `GLOW`'s.
    const { glowExposure: exposure } = waterLightState(this.waterLightWanted, this.water.drawnLook);
    if (on && this.glow && (this.glow.settings.samples !== samples || this.glow.settings.exposure !== exposure)) {
      // A new anti-aliasing setting or exposure: a pass with them, its old targets freed. The skies are graded again
      // (their preimages follow the exposure, so they draw as shot), and with a new exposure the colour under water and
      // the haze's horizon too.
      const regrade = this.glow.settings.exposure !== exposure;
      this.glow.dispose();
      this.glow = new GlowPass({ samples, exposure });
      this.photoBackground.grade(this.glow.settings);
      this.environment.gradeSky(this.glow.settings);
      this.needsRender = true;
      if (!regrade) return;
      const below = new Color(UNDERWATER);
      const { lookPower, lookSaturation } = this.glow.settings;
      below.setRGB(...agxPreimage([below.r, below.g, below.b] as Rgb, exposure, lookPower, lookSaturation));
      this.underwaterFog.color.copy(below);
      this.underwaterColor.copy(below);
      this.refreshHaze();
      return;
    }
    if (on === (this.glow !== undefined)) return;
    this.needsRender = true;
    const below = new Color(UNDERWATER);
    if (on) {
      this.glow = new GlowPass({ samples, exposure });
      this.sunDisc = new SunDisc();
      this.scene.add(this.sunDisc.sprite);
      // The photo and the painted sky, which are already as the canvas shows them, as the light the grade turns back into them.
      this.photoBackground.grade(this.glow.settings);
      this.environment.gradeSky(this.glow.settings);
      const { lookPower, lookSaturation } = this.glow.settings;
      below.setRGB(...agxPreimage([below.r, below.g, below.b] as Rgb, this.glow.settings.exposure, lookPower, lookSaturation));
    } else {
      this.glow?.dispose();
      this.glow = undefined;
      if (this.sunDisc) this.scene.remove(this.sunDisc.sprite);
      this.sunDisc?.dispose();
      this.sunDisc = undefined;
      this.photoBackground.grade(undefined);
      this.environment.gradeSky(undefined);
    }
    this.underwaterFog.color.copy(below);
    this.underwaterColor.copy(below);
    this.refreshHaze();
  }

  /**
   * The painted sky follows the sun controls at once; the photographed sky
   * whose sun is nearest in height replaces it when loaded, turned to the
   * chosen direction, and then lights the scene on its own.
   */
  private applySun(settings: { sunHeight: number; sunDirection: number }): Promise<void> {
    // This asks for the sky itself: one that was still to be asked for again is not wanted any more.
    clearTimeout(this.skyAgain);
    this.shownSun = { height: settings.sunHeight, direction: settings.sunDirection };
    // `?poolSky=low`: from noon to a low sun, or back, the pool's light comes or goes, and its sky with it: that one is asked for below.
    const hour = moodHourOf(this.shownSun);
    if (moodByHour() && (hour === 'midday') !== (moodHours.hour === 'midday')) {
      setMoodHour(hour);
      this.photoSky = this.skyWanted;
      this.applyWaterLight();
    }
    if (this.moodDrawn) settings = this.moodSun;
    const sky = this.skyAsked = this.photoSky, request = ++this.skyRequest;
    this.environment.setSunPosition(settings.sunHeight, settings.sunDirection);
    if (!this.photoSky.ready) {
      this.sunlight.position.copy(this.environment.sunPosition).normalize().multiplyScalar(45);
      this.sunlight.intensity = 1.2 + 0.6 * settings.sunHeight;
      // `?causticSun=on` (round G4): the painted sky's share from its sun and its shade's lights [provisional].
      const sun = this.sunlight.color.clone().multiplyScalar(this.sunlight.intensity);
      const sky = this.ambient.color.clone().multiplyScalar(this.ambient.intensity).add(this.fill.color.clone().multiplyScalar(this.fill.intensity));
      this.caustics?.setSkyLight(sun.toArray(), sky.toArray());
      this.refreshSun();
      this.refreshReflection();
    }
    return sky.select(sunElevationFromSlider(settings.sunHeight), settings.sunDirection)
      // A later request may have overtaken this one before any photo was there: that one brings it.
      .then(() => { if (sky === this.photoSky && sky.ready) { this.skyTries = 0; this.usePhotoSky(); } })
      .catch((error) => {
        this.skyLost = true;
        if (this.skyTries === 0) console.warn('Photographed sky unavailable; keeping the painted sky.', error);
        // One that a later request has overtaken is not wanted any more: to ask again would throw away what that one brings.
        if (sky === this.photoSky && request === this.skyRequest) this.askSkyAgain(sky);
      });
  }

  /**
   * A sky that could not be fetched is asked for again, ever later: a line that failed once is no reason for a whole session without a sky. Meanwhile the
   * sky shown before stands, or else the painted one.
   */
  private askSkyAgain(sky: PhotoSky): void {
    this.showBackground();
    const wait = SKY_AGAIN[Math.min(this.skyTries, SKY_AGAIN.length - 1)];
    this.skyTries += 1;
    clearTimeout(this.skyAgain); // Two requests may fail one after the other.
    this.skyAgain = setTimeout(() => {
      if (this.stopped || sky !== this.photoSky) return;
      void this.applySun({ sunHeight: this.shownSun.height, sunDirection: this.shownSun.direction }).then(() => { this.needsRender = true; });
    }, wait);
  }

  /** What stands behind everything: the water's colour from below, else the sky's photo, else the painted sky. */
  private showBackground(): void {
    const photo = this.photoSky.background;
    this.environment.showSky(!photo);
    this.scene.background = this.isBelowSurface ? this.underwaterColor : photo ?? this.skyColor;
  }

  private applyPoolBounce(): void {
    // The environment map sees the sky, but misses the light bounced back
    // onto the rider by the shallow pool and the pale deck on the shore side.
    // Not under the big-wave light (`?poolSea=light`), which lights the surfer by its own sky: the fill is a second sun, low
    // over the land, and drew its own road of light on the water.
    const pool = this.waterLightWanted === 'peeling' && this.water.drawnLook === 'rich' && !this.moodDrawn;
    const sun = Math.min(1, this.photoSky.sunIntensity / 2);
    this.ambient.intensity = pool ? 0.32 * sun : 0;
    this.fill.intensity = pool ? 0.95 * sun : 0;
    if (pool) this.fill.position.set(-5, 1, 10);
    else this.fill.position.set(8, 4, -10);
  }

  private usePhotoSky(): void {
    if (this.moodDrawn) {
      // The numbers of the hour whose sky came (`moodHours.ts`): the water's with the picture that has its sky.
      // On a sea whose light goes at midday (`?poolSky=low`) those of the hour chosen: the sky of the noon before may still stand.
      setMoodHour(moodByHour() ? moodHourOf(this.shownSun) : this.photoSky.timeOfDay ?? 'midday');
      this.renderer.toneMappingExposure = moodLight().exposure;
      setWaterLight(true, moodLight().bodyGain);
      this.water.refreshBodyGain();
      this.physicalMode.farField.refreshBodyGain();
    }
    this.sunlight.shadow.intensity = this.moodDrawn ? moodLight().shadow : 1;
    this.sunlight.color.copy(this.photoSky.sunColor);
    this.sunlight.intensity = this.photoSky.sunIntensity;
    this.sunlight.position.copy(this.photoSky.sunDirection).multiplyScalar(45);
    // `?causticSun=on` (round G4): the share of the bed's light that is direct sun, from the photo's measured sun and sky.
    const measured = this.photoSky.measuredLight;
    if (measured) this.caustics.setSkyLight(measured.sun, measured.sky);
    // The environment lights the shade now (the ambient and fill are off outside the solo Peeling tube: `applyPoolBounce`).
    this.applyPoolBounce();
    this.reflectionMapTarget?.dispose();
    this.reflectionMapTarget = undefined;
    this.photoSky.applyTo(this.scene, [this.water.mesh.material, this.physicalMode.farField.mesh.material, this.physicalMode.lipSheet.richMaterial, this.physicalMode.lipSheet.richSlabMaterial]);
    // The mood's low sun stands behind the surfer: more of the sky on them and the land (the water's materials have their own).
    if (this.moodDrawn) this.scene.environmentIntensity *= moodLight().riderSky;
    this.tintSand();
    this.showBackground();
    this.refreshHaze();
    this.refreshSun();
  }

  /**
   * The Rich water's haze toward the photographed sky's horizon, turned with it, and its grazing mirror matched to the
   * sky shown; no haze under water or before the sky loads.
   */
  private refreshHaze(): void {
    const { horizon, rotation, horizonGain: gain } = this.photoSky;
    // Under the grade the haze is mixed before it, so it heads for the horizon's preimage, which grades to the sky shown.
    const settings = this.glow?.settings;
    const ring = horizon && settings ? agxPreimageRing(horizon, settings.exposure, settings.lookPower, settings.lookSaturation) : horizon;
    applyHorizonHaze(horizonHazeUniforms, { ring, rotation, gain }, this.photoSky.ready && !this.isBelowSurface, this.moodDrawn ? moodLight().haze : undefined);
    applyAirSun(moodHours.hour, this.photoSky.sunDirection);
  }

  /** Toward the sun: the photographed sky's once loaded, else the painted one's. */
  private currentSunDirection(): Vector3 {
    return this.photoSky.ready ? this.shadowSun.copy(this.photoSky.sunDirection) : this.shadowSun.copy(this.environment.sunPosition).normalize();
  }

  /** Both water meshes light their crests and bodies from the scene's sun. */
  private refreshSun(): void {
    const direction = this.photoSky.ready ? this.photoSky.sunDirection.clone() : this.environment.sunPosition.clone().normalize();
    const radiance = this.sunlight.color.clone().multiplyScalar(this.sunlight.intensity);
    this.beachBar?.setSun(direction);
    this.water.setSun(direction, radiance);
    this.physicalMode.farField.setSun(direction, radiance);
    this.physicalMode.spray.setSun(direction, radiance);
    this.shoreMist.spray.setSun(direction, radiance);
    this.physicalMode.lipSheet.setSun(direction, radiance);
    this.physicalMode.curtains.setSun(direction, radiance);
    this.physicalMode.fan.setSun(direction, radiance);
  }

  private refreshReflection(): void {
    if (this.photoSky.ready) return;
    const previousEnvironmentVisibility = this.environment.group.visible;
    const previousFog = this.scene.fog;
    const previousBackground = this.scene.background;
    this.environment.group.visible = true;
    this.scene.fog = null;
    this.scene.background = this.skyColor;
    const previousScale = this.environment.group.scale.x;
    const previousPosition = this.environment.group.position.clone();
    this.environment.group.scale.setScalar(1);
    this.environment.group.position.set(0, 0, 0);
    const hidden = [this.water.mesh, this.physicalMode.seabed.mesh, this.physicalMode.farField.mesh,
      this.physicalMode.lipSheet.mesh, this.physicalMode.bubbles.mesh, this.physicalMode.spray.mesh, this.environment.sunMesh];
    const visibility = hidden.map((object) => object.visible);
    hidden.forEach((object) => { object.visible = false; });
    const capture = new WebGLCubeRenderTarget(128);
    const camera = new CubeCamera(0.1, 180, capture);
    camera.position.set(0, 0.6, 0);
    camera.update(this.renderer, this.scene);
    const pmrem = new PMREMGenerator(this.renderer);
    const nextMap = pmrem.fromCubemap(capture.texture);
    for (const material of [this.water.mesh.material, this.physicalMode.farField.mesh.material]) {
      material.envMap = nextMap.texture;
      material.needsUpdate = true;
    }
    this.reflectionMapTarget?.dispose();
    this.reflectionMapTarget = nextMap;
    capture.dispose();
    pmrem.dispose();
    hidden.forEach((object, index) => { object.visible = visibility[index]; });
    this.environment.group.visible = previousEnvironmentVisibility;
    this.environment.group.scale.setScalar(previousScale);
    this.environment.group.position.copy(previousPosition);
    this.scene.fog = previousFog;
    this.scene.background = previousBackground;
  }

  private setUnderwater(below: boolean): void {
    this.isBelowSurface = below;
    if (this.environment.group.visible === below) {
      this.underwaterFog.density = below ? UNDERWATER_FOG : 0;
      this.environment.group.visible = !below;
      this.showBackground();
      this.refreshHaze();
    }
  }

  private focusGame(): void {
    this.renderer.domElement.focus({ preventScroll: true });
  }

  private get ownPixelRatio(): number {
    return this.graphics?.pixelRatio ?? Math.min(window.devicePixelRatio || 1, 1.75);
  }

  private pixelRatio(): number {
    // Round G7: the sea guard's render scale on the player's own; or the picture guard's, where that is smaller.
    return Math.min(guardedPixelRatio(this.ownPixelRatio, this.seaGuard), this.ownPixelRatio * (this.pictureGuard?.scale ?? 1));
  }

  /** A picture's size as the player set it, whatever the sea guard makes of it for a while (a ride's video keeps this one). */
  get pictureSize(): [width: number, height: number] {
    return [window.innerWidth * this.ownPixelRatio, window.innerHeight * this.ownPixelRatio];
  }

  private resize(): void {
    this.needsRender = true;
    this.renderer.setPixelRatio(this.pixelRatio());
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.physicalMode.camera.resize(window.innerWidth / Math.max(1, window.innerHeight));
    this.beachCamera.aspect = this.physicalMode.camera.camera.aspect;
    this.beachCamera.updateProjectionMatrix();
  }
}

/** The player's keys, pads and touch buttons: the menus' own (`start.ts`), handed over with the start. */
let controls: Controls;

/**
 * The game behind the menus: made once they can be used (`start.ts`), with the settings as they are by then and every change after. Throws
 * where the browser has no WebGL 2.
 */
export function startGame(given: Controls, settings: SettingsStore): GameHost {
  controls = given;
  const game = new SurfGame();
  startDevTools(game);
  /** `?graphics=low|medium|high|ultra` (dev): films and sheets under a preset without touching the saved settings. */
  const graphicsPreset = Object.keys(PRESETS).find((preset) => preset === devParam('graphics')) as keyof typeof PRESETS | undefined;
  /** `?glow=1|0` (dev): the glow and colour grade on or off for an A/B, without touching the saved setting. */
  const applyGraphics = () => game.applyGraphics(withGlowOverride(resolveGraphics(
    graphicsPreset ? withPreset(settings.value.graphics, graphicsPreset) : settings.value.graphics, settings.value.detected, window.devicePixelRatio,
  ), devParam('glow')));
  const applyGameplay = ({ gameplay } = settings.value) => {
    game.setNameTags(gameplay.nameTags);
    game.setPocketReflex(gameplay.pocketReflex);
    game.setStance(gameplay.stance);
    game.setSlowBoard(gameplay.slowBoard);
    game.setQuickHands(gameplay.quickHands);
    game.setBodyMoves(gameplay.bodyMoves);
  };
  applyGraphics();
  game.setSurfer(settings.value.surfer);
  applyGameplay();
  settings.subscribe((value, change) => {
    if (change === 'graphics' || change === 'detected') applyGraphics();
    if (change === 'surfer') game.setSurfer(value.surfer);
    if (change === 'gameplay') applyGameplay();
  });
  return game;
}

/** The dev tools an address asks for: each films or times the game itself, on the bare stage. */
function startDevTools(game: SurfGame): void {
  // Opt-in live diagnostics use the same scene and clock as ordinary gameplay.
  if (devFlag('diagnostics')) (globalThis as unknown as { breaklineDiagnostics?: SurfGame['recording'] }).breaklineDiagnostics = game.recording;
  if (recordRequested && new URLSearchParams(window.location.search).get('pilot') === 'jev') {
    // `?inpage&record&pilot=jev`: Jev plays and the page films it (src/dev/jevRecorder.ts, with `npm run film:jev`).
    void import('./dev/jevRecorder').then(({ recordJevRide }) => recordJevRide(game.recording));
  } else if (recordRequested) void import('./dev/rideRecorder').then(({ recordRide }) => recordRide(game.recording));
  if (waterSheetRequested) void import('./dev/waterSheet').then(({ renderWaterSheet }) => renderWaterSheet(game.recording));
  if (particleBenchRequested) void import('./dev/particleBench').then(({ runParticleBench }) => runParticleBench(game.recording));
  if (boardSprayStripRequested) void import('./dev/boardSprayStrip').then(({ boardSprayStrip }) => boardSprayStrip(game.recording));
  if (duckDiveStripRequested) void import('./dev/duckDiveStrip').then(({ duckDiveStrip }) => duckDiveStrip(game.recording));
  if (lookStillsRequested) void import('./dev/lookStills').then(({ installLookStills }) => installLookStills(game.recording));
}
