import type { ShadowLevel } from '../scene/ShadowRig';
import type { WaterLook } from '../scene/water/waterLook';
import type { ParticleLevel } from '../wave/particleBudget';
import type { AdvancedGraphics, ConcretePreset, Detection, GlowAntialias, GraphicsPreset, GraphicsSettings, SplashSetting } from './Settings';

/** What each graphics preset sets (plan P8). Ultra supersamples; the Auto benchmark never picks it. */
export const PRESETS: Record<ConcretePreset, AdvancedGraphics> = {
  low: {
    beachDetail: 'low', renderScale: 0.75, nativePixelDensity: false, frameLimit: 60, waterSimulation: 'auto', seaDetail: 'standard',
    caustics: false, sprayMist: false, oceanView: 'near', foam: 'simple', waterLook: 'classic', particles: 'low',
  },
  medium: {
    beachDetail: 'medium', renderScale: 1, nativePixelDensity: false, frameLimit: 60, waterSimulation: 'auto', seaDetail: 'standard',
    caustics: true, sprayMist: true, oceanView: 'far', foam: 'detailed', waterLook: 'rich', particles: 'medium',
  },
  high: {
    beachDetail: 'high', renderScale: 1, nativePixelDensity: true, frameLimit: 60, waterSimulation: 'auto', seaDetail: 'rich',
    caustics: true, sprayMist: true, oceanView: 'far', foam: 'detailed', waterLook: 'rich', particles: 'high',
  },
  ultra: {
    beachDetail: 'ultra', renderScale: 1.25, nativePixelDensity: true, frameLimit: 60, waterSimulation: 'auto', seaDetail: 'rich',
    caustics: true, sprayMist: true, oceanView: 'far', foam: 'detailed', waterLook: 'rich', particles: 'high',
  },
};

/**
 * What each preset draws of the surfer (G7 Part B): its shadow, how far away
 * the full body still shows before the low-poly one takes over, m, and its
 * largest texture, px (the skin and hair are 2048 px).
 */
export const SURFER_DETAIL: Record<ConcretePreset, { shadows: ShadowLevel; surferLodDistance: number; textureCap: number }> = {
  low: { shadows: 'blob', surferLodDistance: 0, textureCap: 512 },
  medium: { shadows: 'rider', surferLodDistance: 8, textureCap: 1024 },
  high: { shadows: 'surfaces', surferLodDistance: 12, textureCap: 2048 },
  ultra: { shadows: 'soft', surferLodDistance: 20, textureCap: 2048 },
};

/** The levels for small machines: they take the savings that change the picture a little (`?steadyMedium=on`, `steadyMedium.ts`); Custom follows the detected preset. */
export const STEADY: Record<ConcretePreset, boolean> = { low: true, medium: true, high: false, ultra: false };

/** Settings the running surf zone cannot change: they take effect on the next wave. */
export const NEXT_WAVE_FIELDS: readonly (keyof AdvancedGraphics)[] = ['waterSimulation', 'seaDetail'];

/** Choose a preset: its values are copied in (Auto copies the detected preset's); Custom keeps them. The glow, its anti-aliasing, the big-wave light and the water round the board are no preset's and stay. */
export function withPreset(graphics: GraphicsSettings, preset: GraphicsPreset, detected?: Detection): GraphicsSettings {
  if (preset === 'custom') return { ...graphics, preset };
  const source = preset === 'auto' ? PRESETS[detected?.preset ?? 'medium'] : PRESETS[preset];
  const limit = preset === 'auto' && detected?.frameLimit ? { frameLimit: detected.frameLimit } : {};
  return { preset, ...source, ...limit, glow: graphics.glow, glowAntialias: graphics.glowAntialias, bigWaveLight: graphics.bigWaveLight, boardWater: graphics.boardWater, newFoam: graphics.newFoam, splash: graphics.splash };
}

/** Change an advanced value by hand: the preset becomes Custom. */
export function withAdvanced(graphics: GraphicsSettings, patch: Partial<AdvancedGraphics>): GraphicsSettings {
  return { ...graphics, ...patch, preset: 'custom' };
}

/** The settings as the renderer and the next surf zone use them. */
export interface ResolvedGraphics {
  pixelRatio: number;
  /** Target render period, ms; 0 renders every display frame. */
  frameInterval: number;
  stage: 1 | 2;
  compute: 'auto' | 'cpu';
  /** The GPU tier's 64-component sea and FFT chop, when the GPU steps the water. */
  richSea: boolean;
  beachDetail: ConcretePreset;
  caustics: boolean;
  sprayMist: boolean;
  oceanView: 'near' | 'far';
  detailedFoam: boolean;
  /** G8: which water look to draw. */
  waterLook: WaterLook;
  /** The glow and colour grade: asked for, on the Rich look (Classic, Low's look, never pays for it). */
  glow: boolean;
  /** The glow's MSAA samples, 2 or 4. */
  glowSamples: GlowAntialias;
  /** The Canyon's big-wave light wanted; nothing without `?waterMood=bold`. */
  bigWaveLight: boolean;
  /** The water round the board wanted, on the Rich look (Low's Classic water keeps today's); nothing without `?boardGroove=on` and `?boardDrops=on`. */
  boardWater: boolean;
  /** The Canyon's foam as single pieces wanted, on the Rich look (Low's Classic water keeps today's); nothing without `?foamEngine=on`. */
  newFoam: boolean;
  /** How much of the board's splash is thrown as single pieces of foam; off (today's spray) on Classic water; nothing without `?boardSplash=engine`. */
  splash: SplashAmountLevel;
  /** How many whitewater particles the sea keeps (visual only). */
  particles: ParticleLevel;
  /** Show the menu's waves as a still frame instead of running them. */
  stillBackdrop: boolean;
  shadows: ShadowLevel;
  surferLodDistance: number;
  textureCap: number;
  /** The savings for small machines wanted; nothing without `?steadyMedium=on`. */
  steady: boolean;
}

/**
 * `?glow=1` or `?glow=0` (dev): the glow and colour grade on or off for an A/B, whatever the saved setting, still on
 * the Rich look only; any other value leaves the setting.
 */
export function withGlowOverride(resolved: ResolvedGraphics, param: string | null): ResolvedGraphics {
  if (param === '1') return { ...resolved, glow: resolved.waterLook === 'rich' };
  if (param === '0') return { ...resolved, glow: false };
  return resolved;
}

/**
 * The player's own surfer's detail (the riding-body plan, step 1): always the
 * full body (the gameplay camera sits about 11 m off, past Medium's 8 m for the
 * low-poly one), at the preset's textures. Online surfers keep the preset's.
 */
export function ownSurferDetail(resolved: ResolvedGraphics): { lodDistance: number; textureCap: number } {
  return { lodDistance: Infinity, textureCap: resolved.textureCap };
}

/** Whether the big-wave light shows on these settings: it is built on the Rich water and the rich sea's glitter (High, Ultra). */
export function bigWaveLightFits(graphics: Pick<GraphicsSettings, 'waterLook' | 'seaDetail'>): boolean {
  return graphics.waterLook === 'rich' && graphics.seaDetail === 'rich';
}

export type SplashAmountLevel = Exclude<SplashSetting, 'auto'>;

/** What the row "Splash" says: the player's pick, or by itself full on High and Ultra, less on Medium and off on Low; Custom follows the detected preset, as the surfer does. */
export function splashFor(graphics: Pick<GraphicsSettings, 'preset' | 'splash'>, detected: Pick<Detection, 'preset'> | undefined): SplashAmountLevel {
  if (graphics.splash !== 'auto') return graphics.splash;
  const effective = graphics.preset === 'auto' || graphics.preset === 'custom' ? detected?.preset ?? 'medium' : graphics.preset;
  return effective === 'low' ? 'off' : effective === 'medium' ? 'less' : 'full';
}

/** The sharpest pixel ratio drawn at native density; beyond it the cost outweighs what shows. */
const MAX_NATIVE_PIXEL_RATIO = 1.75;

export function resolveGraphics(graphics: GraphicsSettings, detected: Detection | undefined, devicePixelRatio: number): ResolvedGraphics {
  const density = graphics.nativePixelDensity ? Math.min(Math.max(1, devicePixelRatio || 1), MAX_NATIVE_PIXEL_RATIO) : 1;
  const water = graphics.waterSimulation === 'auto' ? detected?.water ?? 'accurate' : graphics.waterSimulation;
  const effective = graphics.preset === 'auto' ? detected?.preset ?? 'medium' : graphics.preset;
  // Custom tunes only the advanced values: the surfer and the savings follow the detected preset.
  const machine = effective === 'custom' ? detected?.preset ?? 'medium' : effective;
  return {
    pixelRatio: density * graphics.renderScale,
    frameInterval: graphics.frameLimit === 'screen' ? 0 : 1000 / graphics.frameLimit,
    stage: water === 'fast' ? 1 : 2,
    compute: water === 'fast' ? 'cpu' : 'auto',
    beachDetail: effective === 'custom' ? graphics.beachDetail : effective,
    richSea: graphics.seaDetail === 'rich',
    caustics: graphics.caustics,
    sprayMist: graphics.sprayMist,
    oceanView: graphics.oceanView,
    detailedFoam: graphics.foam === 'detailed',
    waterLook: graphics.waterLook,
    glow: graphics.glow && graphics.waterLook === 'rich',
    glowSamples: graphics.glowAntialias,
    bigWaveLight: graphics.bigWaveLight,
    boardWater: graphics.boardWater && graphics.waterLook === 'rich',
    newFoam: graphics.newFoam && graphics.waterLook === 'rich',
    splash: graphics.waterLook === 'rich' ? splashFor(graphics, detected) : 'off',
    particles: graphics.particles,
    stillBackdrop: effective === 'low',
    steady: STEADY[machine],
    ...SURFER_DETAIL[machine],
  };
}

/**
 * The longest worker step, ms, at which stage 2 keeps real time: one step per
 * 1/60 s leaves 1.7 ms of headroom. Provisional: P5 measured 12–15 ms per step on
 * the CPU and P6 4.6 ms on the GPU, on the development Mac.
 */
export const STAGE2_REALTIME_MS = 15;
/** Seconds of frames the Auto benchmark watches. */
export const BENCHMARK_SECONDS = 6;
/** Longer gaps (a hidden tab, a stall while spinning up) say nothing about the device and are ignored. */
export const MAX_SAMPLE_INTERVAL_MS = 250;
/** A frame this much longer than the display's refresh counts as late. */
const LATE_FACTOR = 1.5;

/** The worker's budget for one fixed 1/60 s water step, ms: a step that takes longer leaves the sea behind real time. */
export const STEP_BUDGET_MS = 1000 / 60;
/**
 * Sea seconds per wall second under which the menu's own sea counts as falling behind (the M1 readback study,
 * 2026-10-17). Its host drops the steps a slow worker cannot take, so a sea that keeps up advances at 1.0 to within a
 * few per cent over the benchmark's 6 s, and one whose worker (or its share of the GPU) is short runs proportionally
 * slower: 0.9 is a step of about 18.5 ms against the 16.7 ms budget.
 */
export const MIN_SEA_RATE = 0.9;
/**
 * A ride's worker step over the menu's riderless practice sea, on the same machine (the M1 readback study,
 * 2026-10-17): the rider's board and body, a bigger swell's breaking, and High's 64-component sea. Measured on an M1
 * as 16.4 ms (Canyon Medium, ridden, 64 components) against 13.7 ms (the menu's Canyon practice sea); see
 * docs/research/m1-readback-2026-10-17/README.md. Padang Padang's swept-barrel contact costs far more than this.
 */
export const RIDE_WORKER_FACTOR = 1.2;

function quantile(values: readonly number[], q: number): number {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.min(sorted.length - 1, Math.floor(q * sorted.length))];
}

/** What the Auto benchmark saw of the menu's waves. */
export interface BenchmarkSample {
  frameIntervals: readonly number[];
  /** The worker's water-and-board step, ms, per frame (`SurfZoneStatus.stepMs`). */
  stepMs: readonly number[];
  gpuCompute: boolean;
  /** The worker's whole time per fresh step, ms (`pipelineMs.total`: the step, its snapshot and publication). */
  workerMs?: readonly number[];
  /** Sea seconds the menu's waves advanced per wall second over the counted frames. */
  seaRate?: number;
  /** Sea seconds of one worker step; absent, 1/60. */
  stepS?: number;
  /** `?autoThirty=on`: the card's time for a picture; the worker's own work a step, without standing still for the card; the part of it between
   * a water's return and the sending of the next; and a water from its sending to its return, ms. */
  pictureMs?: readonly number[];
  ownMs?: readonly number[];
  betweenMs?: readonly number[];
  waterMs?: readonly number[];
}

/** What a frame of the menu tells the benchmark of its sea. */
export interface BenchmarkSea { seaTime: number; workerMs?: number; waitMs?: number; waterMs?: number; betweenMs?: number; pictureMs?: number; stepS?: number }

/** The share of frames longer than LATE_FACTOR display refreshes (`refresh`, ms, else the fastest tenth's). */
function lateShare(intervals: readonly number[], refresh = quantile(intervals, 0.1)): number {
  return intervals.length === 0 ? 0 : intervals.filter((interval) => interval > LATE_FACTOR * refresh).length / intervals.length;
}

/** Whether the sea kept real time with room for a ride's step (the M1 readback study); true where the worker was not seen. */
function seaKeepsUp(sample: BenchmarkSample): boolean {
  if (sample.seaRate !== undefined && sample.seaRate < MIN_SEA_RATE) return false;
  return !sample.workerMs?.length || RIDE_WORKER_FACTOR * quantile(sample.workerMs, 0.5) <= STEP_BUDGET_MS;
}

/**
 * The Auto decision (plan P8), which is also the CPU fallback decided on
 * 2026-09-26: stage 2 only when its steps keep real time. The display's refresh
 * is taken from the fastest frames; the share of late frames picks the preset.
 *
 * Frames alone overrated a GPU that the page's drawing and the water share: an M1 Air rated High drew 14 fps with its
 * sea at a fifth of real time. So where the benchmark also saw the worker (the M1 readback study, 2026-10-17), the
 * menu's sea must keep real time with room for a ride's step, or the verdict is Low; and a GPU verdict of High stands
 * only once High's own drawing has been seen to hold (`highHolds`), else it is Medium.
 */
export function choosePreset(sample: BenchmarkSample): Omit<Detection, 'adapter'> {
  const late = lateShare(sample.frameIntervals);
  const water = sample.stepMs.length === 0 || quantile(sample.stepMs, 0.5) <= STAGE2_REALTIME_MS ? 'accurate' : 'fast';
  // A stage 1 verdict times a sea the rides will not run: only stage 2's worker is judged.
  const keepsUp = water === 'fast' || seaKeepsUp(sample);
  const preset: ConcretePreset = late <= 0.05 && keepsUp ? (sample.gpuCompute ? 'high' : 'medium') : 'low';
  return { preset, water, lowPerformance: late > 0.25 };
}

/**
 * The High trial (the M1 readback study, 2026-10-17): after Medium held, the menu runs on High's values and High is
 * kept only if its frames stay on time against the display refresh seen on Medium (`refresh`, ms; a steady 30 fps is
 * not on time) and its sea, now sharing the GPU with High's drawing, still keeps real time with room for a ride.
 */
export function highHolds(sample: BenchmarkSample, refresh: number): boolean {
  return sample.frameIntervals.length > 0 && lateShare(sample.frameIntervals, refresh) <= 0.05 && seaKeepsUp(sample);
}

/** What the test of `?autoThirty=on` asks of a level at a limit of pictures a second. */
export const LIMIT_TEST = {
  /** A picture later than this many periods of the limit is late: the display's next frame at 30, and room for a 50 Hz display at 60. */
  lateFactor: { 30: 1.2, 60: 1.5 },
  lateShare: 0.05,
  minSeaRate: 0.98,
  /**
   * A ride's picture in the Canyon's broken water over the menu's Canyon at the same level, on the card. M1: Medium 16 ms (two rides
   * of 95 s) against 27 (five tests; the waters come in between it). Low is not measured in broken water yet.
   */
  ridePicture: { medium: 0.6, low: 1.4 },
  /** The same for the worker's own work a step: 10.3 ms against 7.0. */
  rideWork: 1.5,
  /** The share of a picture's time that all of it may take (`rideNeeds`): two rides ran at 0.96 to 1.02 of real time to 0.85, at 0.95 at 0.86, at 0.87 at 0.94. */
  fill: 0.85,
} as const;

/** The share of pictures late against a limit. */
function lateShareAt(intervals: readonly number[], limit: 30 | 60): number {
  return intervals.length === 0 ? 0 : intervals.filter((interval) => interval > (LIMIT_TEST.lateFactor[limit] * 1000) / limit).length / intervals.length;
}

/**
 * What a ride in broken water would need of each picture's time, ms, from what the menu's Canyon needs: the longer of the
 * worker's own work for all its steps, and the card's picture, its waters and the work between two waters, for which the card waits.
 * undefined where the card's or the worker's time was not seen.
 */
export function rideNeeds(sample: BenchmarkSample, limit: 30 | 60, level: 'low' | 'medium'): number | undefined {
  if (!sample.pictureMs?.length || !sample.ownMs?.length || !sample.betweenMs?.length || !sample.waterMs?.length) return undefined;
  const steps = Math.max(1, 1 / limit / (sample.stepS ?? 1 / 60));
  const picture = LIMIT_TEST.ridePicture[level] * quantile(sample.pictureMs, 0.5);
  const work = LIMIT_TEST.rideWork * quantile(sample.ownMs, 0.5);
  const between = LIMIT_TEST.rideWork * quantile(sample.betweenMs, 0.5);
  // The shortest are the water alone, without a picture before it, or the worker's later work beside it: never less than the water.
  const water = quantile(sample.waterMs, 0.1);
  return Math.max(steps * work, picture + steps * water + (steps - 1) * between);
}

/**
 * Whether a level holds at a limit (`?autoThirty=on`): its pictures on time against the limit itself, the sea at real time, the
 * worker's steps for one picture within its time with room for a ride (`RIDE_WORKER_FACTOR`), and everything a ride in broken
 * water needs of it too (`rideNeeds`). All must have been seen.
 */
export function limitHolds(sample: BenchmarkSample, limit: 30 | 60, level: 'low' | 'medium'): boolean {
  const period = 1000 / limit;
  const needs = rideNeeds(sample, limit, level);
  if (!sample.frameIntervals.length || !sample.workerMs?.length || sample.seaRate === undefined || needs === undefined) return false;
  const steps = Math.max(1, 1 / limit / (sample.stepS ?? 1 / 60));
  return lateShareAt(sample.frameIntervals, limit) <= LIMIT_TEST.lateShare && sample.seaRate >= LIMIT_TEST.minSeaRate
    && RIDE_WORKER_FACTOR * quantile(sample.workerMs, 0.5) * steps <= period && needs <= LIMIT_TEST.fill * period;
}

/** A sea-time jump past this between two frames is a new sea (or a restore), not progress. */
const MAX_SEA_ADVANCE_S = 1;

/**
 * Collects frame intervals and worker step times until `BENCHMARK_SECONDS` of real frames are seen, and, given the
 * sea's clock and the worker's time per step, how fast the menu's sea keeps up.
 */
export class BenchmarkRecorder {
  private readonly intervals: number[] = [];
  private readonly steps: number[] = [];
  private readonly worker: number[] = [];
  private counted = 0;
  private gpu = false;
  private seaTime?: number;
  private seaAdvance = 0;
  private seaWall = 0;
  private stepS?: number;
  private readonly picture: number[] = [];
  private readonly own: number[] = [];
  private readonly between: number[] = [];
  private readonly water: number[] = [];

  add(intervalMs: number, stepMs: number | undefined, gpuCompute: boolean, sea?: BenchmarkSea): void {
    if (!(intervalMs > 0) || intervalMs > MAX_SAMPLE_INTERVAL_MS) {
      this.seaTime = undefined;
      return;
    }
    this.intervals.push(intervalMs);
    this.counted += intervalMs;
    if (stepMs !== undefined && Number.isFinite(stepMs) && stepMs > 0) this.steps.push(stepMs);
    this.gpu = gpuCompute;
    if (!sea || !Number.isFinite(sea.seaTime)) return;
    this.stepS = sea.stepS;
    if (sea.pictureMs !== undefined && sea.pictureMs > 0) this.picture.push(sea.pictureMs);
    const advance = this.seaTime === undefined ? undefined : sea.seaTime - this.seaTime;
    if (advance !== undefined && advance >= 0 && advance <= MAX_SEA_ADVANCE_S) {
      this.seaAdvance += advance;
      this.seaWall += intervalMs;
      // A fresh snapshot carries its step's worker time; a repeated one says nothing new.
      if (advance > 0 && sea.workerMs !== undefined && Number.isFinite(sea.workerMs) && sea.workerMs > 0) {
        this.worker.push(sea.workerMs);
        if (sea.waitMs !== undefined && sea.waterMs !== undefined && sea.betweenMs !== undefined) {
          this.own.push(sea.workerMs - sea.waitMs);
          this.between.push(sea.betweenMs);
          this.water.push(sea.waterMs);
        }
      }
    }
    this.seaTime = sea.seaTime;
  }

  get done(): boolean {
    return this.counted >= BENCHMARK_SECONDS * 1000;
  }

  /** Sea seconds per wall second over the frames that saw the sea, or undefined before any. */
  get seaRate(): number | undefined {
    return this.seaWall > 0 ? this.seaAdvance / (this.seaWall / 1000) : undefined;
  }

  /** Whether the sea's clock was seen: only then does a High verdict wait for its trial. */
  get sawSea(): boolean {
    return this.seaWall > 0;
  }

  /** The display's refresh as these frames show it, ms. */
  get refresh(): number {
    return quantile(this.intervals, 0.1);
  }

  sample(): BenchmarkSample {
    return {
      frameIntervals: this.intervals, stepMs: this.steps, gpuCompute: this.gpu,
      ...(this.worker.length ? { workerMs: this.worker } : {}),
      ...(this.seaRate !== undefined ? { seaRate: this.seaRate } : {}),
      ...(this.stepS !== undefined ? { stepS: this.stepS } : {}),
      ...(this.picture.length ? { pictureMs: this.picture } : {}),
      ...(this.own.length ? { ownMs: this.own, betweenMs: this.between, waterMs: this.water } : {}),
    };
  }

  result(): Omit<Detection, 'adapter'> {
    return choosePreset(this.sample());
  }
}

/** What the Auto benchmark asks of the app after a frame: run on High's values, or a smaller level's, for its trial, or take this verdict. */
export type BenchmarkStep = { tryHigh: Omit<Detection, 'adapter'> } | { trySmall: Omit<Detection, 'adapter'> } | { verdict: Omit<Detection, 'adapter'> } | undefined;

/**
 * The Auto benchmark (plan P8) as the app drives it: 6 s of the menu's waves on Medium's values, then, when Medium held
 * on a GPU with the worker in view, 6 s on High's values, its trial (the M1 readback study, 2026-10-17). High is the
 * verdict only once its own drawing has held (`highHolds`); a failed or abandoned trial leaves Medium.
 *
 * With `thirty` (`?autoThirty=on`), a Medium that failed at 60 on a GPU with the worker in view is tried at a limit of 30, then
 * Low at 60 (`limitHolds`); Low at 30 is what is left. The GPU keeps the water: a CPU is slower still on such a machine.
 */
export class AutoBenchmark {
  private recorder = new BenchmarkRecorder();
  private trial?: { verdict: Omit<Detection, 'adapter'>; refresh: number };
  private small?: Omit<Detection, 'adapter'>;
  /** What each part saw (for `?diagnostics`): its late share, sea rate and median worker step, ms. */
  readonly seen: { values: 'medium' | 'high' | 'medium at 30' | 'low'; late: number; seaRate?: number; workerMs?: number; pictureMs?: number; ownMs?: number; betweenMs?: number; waterMs?: number; needs?: number }[] = [];

  constructor(private readonly thirty = false) {}

  /** Whether other values than Medium's at 60 are on trial. */
  get trying(): boolean {
    return this.trial !== undefined || this.small !== undefined;
  }

  add(intervalMs: number, stepMs: number | undefined, gpuCompute: boolean, sea?: BenchmarkSea): BenchmarkStep {
    this.recorder.add(intervalMs, stepMs, gpuCompute, sea);
    if (!this.recorder.done) return undefined;
    const { trial, recorder } = this;
    const sample = recorder.sample();
    if (this.small) {
      const { small } = this, limit = small.frameLimit ?? 60;
      this.seen.push({
        values: small.preset === 'medium' ? 'medium at 30' : 'low', seaRate: sample.seaRate, workerMs: sample.workerMs && quantile(sample.workerMs, 0.5),
        late: lateShareAt(sample.frameIntervals, limit), pictureMs: sample.pictureMs && quantile(sample.pictureMs, 0.5),
        ownMs: sample.ownMs && quantile(sample.ownMs, 0.5), betweenMs: sample.betweenMs && quantile(sample.betweenMs, 0.5), waterMs: sample.waterMs && quantile(sample.waterMs, 0.1), needs: rideNeeds(sample, limit, small.preset === 'medium' ? 'medium' : 'low'),
      });
      return this.judgeSmall(small, sample);
    }
    this.seen.push({
      values: trial ? 'high' : 'medium', late: lateShare(sample.frameIntervals, trial?.refresh), seaRate: sample.seaRate,
      workerMs: sample.workerMs && quantile(sample.workerMs, 0.5),
    });
    if (trial) {
      this.trial = undefined;
      return { verdict: this.done(highHolds(sample, trial.refresh) ? trial.verdict : { ...trial.verdict, preset: 'medium' }) };
    }
    // With `thirty`, a GPU's water stays on the GPU: its steps are judged by the sea's rate and the worker's time, not sent to the CPU.
    const verdict = this.thirty && sample.gpuCompute && recorder.sawSea ? choosePreset({ ...sample, stepMs: [] }) : recorder.result();
    if (this.thirty && verdict.preset === 'low' && sample.gpuCompute && recorder.sawSea) {
      return this.tryLevel({ preset: 'medium', water: 'accurate', lowPerformance: false, frameLimit: 30 });
    }
    if (verdict.preset !== 'high' || !recorder.sawSea) return { verdict: this.done(verdict) };
    this.trial = { verdict, refresh: recorder.refresh };
    this.recorder = new BenchmarkRecorder();
    return { tryHigh: verdict };
  }

  private tryLevel(level: Omit<Detection, 'adapter'>): BenchmarkStep {
    this.small = level;
    this.recorder = new BenchmarkRecorder();
    return { trySmall: this.small };
  }

  /** A smaller level's part is over: it is the verdict if it held, else the next smaller one is tried. Nothing is smaller than Low at 30. */
  private judgeSmall(level: Omit<Detection, 'adapter'>, sample: BenchmarkSample): BenchmarkStep {
    this.small = undefined;
    if (limitHolds(sample, level.frameLimit ?? 60, level.preset === 'medium' ? 'medium' : 'low')) return { verdict: this.done(level) };
    if (level.preset === 'medium') return this.tryLevel({ preset: 'low', water: 'accurate', lowPerformance: false });
    return { verdict: this.done({ ...level, frameLimit: 30, lowPerformance: lateShareAt(sample.frameIntervals, 60) > 0.25 }) };
  }

  /** A verdict of a test made to its end carries its mark, with `thirty`. */
  private done(verdict: Omit<Detection, 'adapter'>): Omit<Detection, 'adapter'> {
    return this.thirty ? { ...verdict, triedThirty: true } : verdict;
  }

  /**
   * The menu was left mid-trial: Medium's verdict, since High was not seen to hold, or Low's, since Medium was not (and without
   * the mark, so it is tried again); undefined outside a trial.
   */
  abandon(): Omit<Detection, 'adapter'> | undefined {
    if (this.small) {
      this.small = undefined;
      return { preset: 'low', water: 'accurate', lowPerformance: false };
    }
    const verdict = this.trial && { ...this.trial.verdict, preset: 'medium' as const };
    this.trial = undefined;
    return verdict;
  }
}

/**
 * Auto needs a benchmark when it has none, or the graphics adapter changed since; with `thirty` (`?autoThirty=on`) also when the
 * one it has never tried the limit of 30, and without it when the one it has came to that limit, which only the switch gives.
 */
export function needsDetection(graphics: GraphicsSettings, detected: Detection | undefined, adapter: string, thirty = false): boolean {
  return graphics.preset === 'auto' && (!detected || detected.adapter !== adapter || (thirty ? !detected.triedThirty : detected.frameLimit !== undefined));
}

/** The graphics adapter's name, to notice a new one; the unmasked name where the browser gives it. */
export function adapterName(gl: WebGLRenderingContext | WebGL2RenderingContext): string {
  const info = gl.getExtension('WEBGL_debug_renderer_info');
  const name = info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER);
  return typeof name === 'string' ? name : 'unknown';
}
