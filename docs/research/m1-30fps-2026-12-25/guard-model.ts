/**
 * The page's frame loop with the picture guard, the step clock, the frame limit and the sea guard as they are in the game, on screens and cards that are made up.
 * No browser and no sea: a card that needs so many ms for a picture, and a page that is called on the first refresh after the card is done.
 *
 *   cp docs/research/m1-30fps-2026-12-25/guard-model.ts scripts/ && node_modules/.bin/rolldown scripts/guard-model.ts -o /tmp/guard-model.mjs --format esm --platform node && node /tmp/guard-model.mjs [slow|cold|again|browser|slowmo]
 *
 * `slow`: cards too slow, some even for the smallest picture, after 2 s of light work; `cold`: without those. `again`: one heavy wave of 8 s, then light water: when is the picture whole again? `browser`: a page called 30 times
 * a second by a browser that saves power. `slowmo`: slow motion that begins inside a breath. Written on 31 December 2026 for 58ff2bbcf; `stepsFor` and `frame` follow `src/main.ts` there; it runs on 79518e338 as well.
 */
import { LockedFrameCap } from '../src/game/frameLimit';
import { PictureClock, PictureGuard } from '../src/game/pictureGuard';
import { SeaGuard, guardedFrameInterval, guardedPixelRatio } from '../src/game/seaGuard';
import { stepsPerPicture } from '../src/game/snapshotPace';
import { StepClock } from '../src/game/stepClock';

const STEP = 1 / 60;
(globalThis as unknown as { MessageChannel: unknown }).MessageChannel = class { port1 = {}; port2 = { postMessage: () => undefined }; };

class Page {
  readonly cap = new LockedFrameCap();
  readonly sea = new SeaGuard();
  readonly guard?: PictureGuard;
  readonly steps = new StepClock();
  accumulator = 0; letOff = 0; taken = 0; pictures = 0; before = 0; slow = 1; now = 0; cardFree = 0; card = 5;
  private readonly clock: PictureClock;

  constructor(readonly limit: number, guarded: boolean) {
    if (guarded) this.guard = new PictureGuard();
    this.sea.setPlayer(limit <= 0, 0, limit === 30);
    const gl = { SYNC_GPU_COMMANDS_COMPLETE: 0, SYNC_STATUS: 1, SIGNALED: 2, flush: () => undefined, deleteSync: () => undefined,
      fenceSync: () => ({ at: this.cardFree }), getSyncParameter: (sync: { at: number }) => (this.now >= sync.at ? 2 : 0) };
    this.clock = new PictureClock(gl as never, () => this.now);
  }

  get width(): number { return Math.min(guardedPixelRatio(1, this.sea), this.guard?.scale ?? 1); }
  private get interval(): number { return guardedFrameInterval(this.limit ? 1000 / this.limit : 0, this.sea); }

  /** One call of the page at `at`, ms; `full`: what a whole picture and its step of the sea take the card then. Whether it drew. */
  call(at: number, full: number): boolean {
    const { fences } = this.clock as unknown as { fences: { sync: { at: number } }[] };
    while (fences.length && fences[0].sync.at <= at) { this.now = fences[0].sync.at; this.clock.look(); }
    this.now = at;
    if (!this.cap.due(at, this.interval)) return false;
    const elapsed = Math.min(this.before ? (at - this.before) / 1000 : 0, 0.1) * this.slow; this.before = at;
    const sample = this.slow === 1 ? { wallMs: at, seaTime: this.taken * STEP, sea: 1, leftOut: -this.letOff } : undefined;
    // The size drawn at so far; and, from 79518e338 on, the screen's own time. (The wait of the sea's steps isn't in the model: as where the processor steps the sea.)
    const was = this.width;
    this.sea.frame(sample as never);
    this.guard?.frame(sample && { wallMs: at, sea: 1, leftOut: 0, interval: Math.max(this.interval, 1000 / 60), place: 'here', card: this.clock.take(), ...({ screen: this.cap.displayFrame, size: was } as object) });
    this.taken += this.stepsFor(elapsed); this.pictures += 1;
    this.card = full * (0.4 + 0.6 * this.width ** 2);
    this.cardFree = Math.max(at, this.cardFree) + this.card;
    if (this.guard) this.clock.drawn(this.guard.timing);
    return true;
  }

  private stepsFor(elapsed: number): number {
    if (!this.guard) {
      this.accumulator = Math.min(this.accumulator + elapsed, 4 * STEP);
      let n = 0;
      while (this.accumulator >= STEP && n < 3) { this.accumulator -= STEP; n += 1; }
      return n;
    }
    const n = this.steps.steps(elapsed, STEP, 3);
    if (!this.guard.breath) return n;
    const own = Math.min(n, stepsPerPicture(this.interval)), owed = Math.min(this.steps.owed, STEP);
    this.letOff += (n - own) * STEP + this.steps.owed - owed;
    this.steps.owed = owed;
    return own;
  }
}

/** `seconds` on a screen of `hz`; the page is called again on the first refresh by which the card is nearly done with the picture before. */
function play(page: Page, hz: number, seconds: number, full: (t: number) => number, look: (t: number) => void = () => undefined): { real: number; pictures: number; sea: number } {
  const refresh = 1000 / hz, each: { pictures: number; steps: number }[] = [];
  for (let n = 0; n * refresh < seconds * 1000; n += 1) {
    const at = 1000 + n * refresh, t = (at - 1000) / 1000;
    look(t);
    if (page.cardFree > at + 0.5 * refresh) continue;
    const was = page.taken, drew = page.call(Math.round(at * 10) / 10, full(t));
    const second = (each[Math.floor(t)] ??= { pictures: 0, steps: 0 });
    if (drew) { second.pictures += 1; second.steps += page.taken - was; }
  }
  const mean = (list: number[]) => list.reduce((a, b) => a + b, 0) / list.length;
  return { real: mean(each.map((s) => s.pictures * Math.min(1, s.steps / 59))), pictures: mean(each.map((s) => s.pictures)), sea: page.taken / 60 / seconds };
}

const mode = process.argv[2], only = (name: string) => !mode || mode === name;
const said = (page: Page) => { const n: Record<string, number> = {}; for (const { what } of page.guard?.history ?? []) n[what] = (n[what] ?? 0) + 1; return JSON.stringify(n); };

// `cold`: slow from the very first picture on, so that the screen's own time can only be read from slow pictures. In the game a menu comes before a ride.
for (const [name, light] of [['slow', 2], ['cold', 0]] as const) if (only(name)) for (const limit of [60, 30]) for (const full of [12, 20, 30, 40, 50, 60, 75]) for (const guarded of [false, true]) {
  const page = new Page(limit, guarded), { real, pictures, sea } = play(page, 60, 300, (t) => (t < light ? 5 : full));
  console.log(`${name}: ${full} ms a whole picture, limit ${limit}, ${guarded ? 'guard ' : 'before'}: real FPS ${real.toFixed(1)} (pictures ${pictures.toFixed(1)}, the sea at ${(100 * sea).toFixed(1)} %), width ${page.width.toFixed(2)} ${guarded ? said(page) : ''}`);
}
if (only('again')) for (const hz of [60, 75, 100, 120, 144]) for (const limit of [60, 0]) {
  const page = new Page(limit, true), widths: string[] = []; let next = 0; const at = [13, 60, 120, 180, 240, 329];
  play(page, hz, 330, (t) => (t > 5 && t < 13 ? 30 : 8), (t) => { if (t >= at[next]) { widths.push(`${at[next]} s ${page.width.toFixed(2)}`); next += 1; } });
  console.log(`again: ${hz} Hz, limit ${limit || 'none'}: width ${widths.join(', ')} ${said(page)}`);
}
if (only('browser')) for (const full of [5, 16, 24, 30]) {
  const page = new Page(60, true), { real, sea } = play(page, 30, 600, () => full);
  console.log(`browser at 30, limit 60, ${full} ms: real FPS ${real.toFixed(1)}, the sea at ${(100 * sea).toFixed(1)} %, width ${page.width.toFixed(2)} ${said(page)}`);
}
if (only('slowmo')) {
  const page = new Page(60, true); play(page, 60, 6, () => 5); let t = 7000;
  for (; !page.guard!.breath && t < 20000; t += 100 / 3) page.call(t, 30);
  const was = page.taken; page.slow = 0.5; const from = t;
  for (; t < from + 30000; t += 100) page.call(t, 5);
  console.log(`slowmo: half speed, 10 calls a second, begun inside a breath: ${page.taken - was} steps in 30 s (900 are due), still breathing: ${page.guard!.breath}`);
}
