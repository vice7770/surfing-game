import { t, type StringKey } from './strings';

/**
 * The game on its way behind the menus: what the quiet line under them says, and whether the buttons that need the game are awake.
 * Everything said is known: the files' sizes are the build's own, and what has come is what the browser has counted.
 */

/** Why the game can't start or continue. */
export type WhyNot = 'line' | 'gone' | 'graphics' | 'broken' | 'stalled' | 'lost';

/** The files of the first ride, bytes. `lost`: one of them could not be fetched. */
export interface FirstFiles {
  done: number;
  total: number;
  lost: boolean;
}

export interface Outside {
  /** Whether the place this page came from answers now. */
  answers(): Promise<boolean>;
  /** Loads the page anew: a piece that failed once is not asked for again by a page that stands (the browser remembers). */
  reload(): void;
  /** Milliseconds. */
  now(): number;
  /** The words or the state are others now. */
  changed(): void;
}

/** With no new byte for this long the page asks whether the line still stands, ms. */
export const SILENCE_MS = 20_000;
const STALLED_MS = 60_000;

const MB = 1e6;

export class GameWay {
  state: 'coming' | 'ready' | 'failed' = 'coming';
  why?: WhyNot;
  private files?: FirstFiles;
  private asking = false;
  private stillNothing = false;
  private heardAt: number;
  private checkedAt = 0;
  private said = '';

  constructor(private readonly outside: Outside) {
    this.heardAt = outside.now();
    this.said = this.words;
  }

  get words(): string {
    if (this.state === 'ready') return '';
    if (this.state === 'failed') return this.asking ? t('way.asking') : t(this.stillNothing ? 'way.still' : `way.${this.why!}` satisfies StringKey);
    if (!this.files) return t('way.game');
    const total = Math.max(1, Math.round(this.files.total / MB));
    return t('way.files', { done: Math.min(total, Math.floor(this.files.done / MB)), total });
  }

  /** How much of the first ride has come, 0 to 1. */
  get share(): number {
    if (this.state === 'ready') return 1;
    return this.files ? Math.min(1, this.files.done / Math.max(1, this.files.total)) : 0;
  }

  /** "Try again" stands: not while it is being asked. */
  get offersAgain(): boolean {
    return this.state === 'failed' && !this.asking;
  }

  /** Once a picture: the first ride's files as they stand, or nothing while the game itself is still on its way. */
  hear(files: FirstFiles | undefined): void {
    if (this.state !== 'coming') return;
    const now = this.outside.now(), before = this.files;
    if (files?.done !== before?.done || files?.total !== before?.total) this.heardAt = now;
    this.files = files;
    if (files && files.done >= files.total && !files.lost) this.set('ready');
    else if (files?.lost && files.done >= files.total) void this.ask(true);
    else if (now - this.heardAt >= STALLED_MS) this.fail('stalled');
    else if (now - Math.max(this.heardAt, this.checkedAt) >= SILENCE_MS) void this.ask(false);
    this.tell();
  }

  /** The game has come after all, or for the first time: its files are what is waited for now. */
  come(): void {
    this.why = undefined;
    this.heardAt = this.outside.now();
    this.set('coming');
  }

  fail(why: WhyNot): void {
    this.why = why;
    this.stillNothing = false;
    this.asking = false;
    this.set('failed');
    this.tell();
  }

  /** "Try again": the page is loaded anew once its place answers. Without an answer the menu stays as it is: a page loaded anew would be gone. */
  async again(): Promise<void> {
    if (!this.offersAgain) return;
    this.asking = true;
    this.tell();
    const answers = await this.outside.answers();
    this.asking = false;
    if (answers) this.outside.reload();
    else this.stillNothing = true;
    this.tell();
  }

  /** Silence, or a file that did not come. Without a line the game can't go on; with one, a missing file has its stand-in (the simple surfer, the painted sky). */
  private async ask(lost: boolean): Promise<void> {
    if (this.asking) return;
    this.asking = true;
    const answers = await this.outside.answers();
    if (this.state !== 'coming') return;
    this.asking = false;
    // The page answering says nothing about the progress of the download.
    this.checkedAt = this.outside.now();
    if (!answers) this.fail('line');
    else if (lost) this.set('ready');
  }

  private set(state: GameWay['state']): void {
    if (state === this.state) return;
    this.state = state;
    this.said = '';
    this.outside.changed();
    this.said = this.words;
  }

  private tell(): void {
    const words = this.words;
    if (words === this.said) return;
    this.said = words;
    this.outside.changed();
  }
}

/** A button of something only the game can do. It sleeps until the game is ready for it: truly `disabled`, for the keyboard, a pad and a screen reader. */
type Button = Pick<HTMLButtonElement, 'disabled' | 'dataset'>;

const settle = (button: Button) => {
  const { needsGame, held } = button.dataset;
  button.disabled = held !== undefined || needsGame === 'asleep';
};

export function needsGame<B extends Button>(button: B): B {
  button.dataset.needsGame = 'asleep';
  settle(button);
  return button;
}

/** The screen's own say over such a button, whatever the game does (a room wants a name first). */
export function hold(button: Button, held: boolean): void {
  if (held) button.dataset.held = '';
  else delete button.dataset.held;
  settle(button);
}

/** Wakes, or puts to sleep, every button under `root` that needs the game. */
export function wake(root: ParentNode, ready: boolean): void {
  for (const button of root.querySelectorAll<HTMLButtonElement>('[data-needs-game]')) {
    button.dataset.needsGame = ready ? 'awake' : 'asleep';
    settle(button);
  }
}
