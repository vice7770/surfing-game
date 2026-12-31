import { readPads, type PadState } from '../game/Bindings';
import { spatialNext, type Direction } from './spatialNav';

const KEY_DIRECTIONS: Record<string, Direction> = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right' };
const PAD_DIRECTIONS: [number, Direction][] = [[12, 'up'], [13, 'down'], [14, 'left'], [15, 'right']];
const CONFIRM = 0;
const BACK = 1;
const START = 9;
/** Holding a direction repeats the move this often, ms. */
const REPEAT_MS = 180;
/** The left stick counts as a D-pad press beyond this deflection. */
const STICK_PRESS = 0.55;

function padDirection(pads: readonly PadState[]): Direction | undefined {
  for (const pad of pads) {
    for (const [button, direction] of PAD_DIRECTIONS) if (pad.buttons[button]) return direction;
    const [x = 0, y = 0] = pad.axes;
    if (Math.abs(x) > STICK_PRESS || Math.abs(y) > STICK_PRESS) {
      return Math.abs(x) > Math.abs(y) ? (x > 0 ? 'right' : 'left') : (y > 0 ? 'down' : 'up');
    }
  }
  return undefined;
}

/**
 * Keyboard and gamepad navigation for the menus (plan P8): arrows or the D-pad
 * move focus between `[data-nav]` items by their position on screen, Enter or A
 * clicks, Esc or B goes back. Off while riding, when the ride controls take over.
 */
export class MenuInput {
  active = true;
  private previous = new Set<number>();
  private held?: Direction;
  private repeatAt = 0;

  constructor(private readonly options: {
    root: () => HTMLElement | null;
    onBack(): void;
    /** Start on a pad. */
    onStart?(): void;
    pads?: () => PadState[];
    target?: EventTarget;
    /** Where a page has its own way from item to item (the magazine's): the one next in that direction, or the same. `held`: the direction is held down. */
    /** A new press on a pad. True when that only woke the page: then it does nothing else. */
    wakes?(): boolean;
    step?(items: HTMLElement[], from: number, direction: Direction, held: boolean): HTMLElement | undefined;
  }) {
    (options.target ?? window).addEventListener('keydown', (event) => this.keyDown(event as KeyboardEvent));
  }

  /** Focus the screen's default item. While that sleeps (it needs the game, gameWay.ts), what is chosen on the screen, which a press leaves as it is; else the first. */
  focusDefault(): void {
    const root = this.options.root();
    const target = root?.querySelector<HTMLElement>('[data-nav-default]:not([disabled])') 
      ?? (root?.querySelector('[data-nav-default]') ? root.querySelector<HTMLElement>('[data-nav][aria-pressed="true"]') : undefined) ?? this.items()[0];
    target?.focus({ preventScroll: true });
  }

  /** A binding poll can see the press before the menu poll in the same frame. */
  consume(button: number): void {
    this.previous.add(button);
  }

  /** Read the gamepads once a frame. */
  poll(now = performance.now()): void {
    const pads = (this.options.pads ?? (() => readPads()))();
    const pressed = new Set<number>();
    for (const pad of pads) pad.buttons.forEach((down, index) => { if (down) pressed.add(index); });
    const direction = padDirection(pads);
    const fresh = [...pressed].some((button) => !this.previous.has(button)) || (direction !== undefined && direction !== this.held);
    if (fresh && this.active && this.options.wakes?.()) {
      // Nor does it repeat, however long it is held.
      this.repeatAt = Infinity;
    } else if (this.active) {
      if (pressed.has(CONFIRM) && !this.previous.has(CONFIRM)) this.focused()?.click();
      if (pressed.has(BACK) && !this.previous.has(BACK)) this.options.onBack();
      if (pressed.has(START) && !this.previous.has(START)) this.options.onStart?.();
      if (direction && (direction !== this.held || now >= this.repeatAt)) {
        this.move(direction, direction === this.held);
        this.repeatAt = now + (direction === this.held ? REPEAT_MS : REPEAT_MS * 2);
      }
    }
    this.held = direction;
    this.previous = pressed;
  }

  private keyDown(event: KeyboardEvent): void {
    // A key the ride controls already acted on (Esc that just paused) is not also a menu key.
    if (!this.active || event.defaultPrevented) return;
    if (event.code === 'Escape') {
      event.preventDefault();
      this.options.onBack();
      return;
    }
    const direction = KEY_DIRECTIONS[event.code];
    if (!direction) return;
    const target = event.target as HTMLInputElement | null;
    // A slider keeps left and right for its value.
    if (target?.tagName === 'INPUT' && target.type === 'range' && (direction === 'left' || direction === 'right')) return;
    event.preventDefault();
    this.move(direction, event.repeat);
  }

  private items(): HTMLElement[] {
    const root = this.options.root();
    if (!root) return [];
    return [...root.querySelectorAll<HTMLElement>('[data-nav]:not([disabled])')].filter((item) => item.getClientRects().length > 0);
  }

  private focused(): HTMLElement | undefined {
    const active = document.activeElement as HTMLElement | null;
    return active && this.options.root()?.contains(active) ? active : undefined;
  }

  private move(direction: Direction, held: boolean): void {
    const items = this.items();
    const index = items.indexOf(document.activeElement as HTMLElement);
    if (index < 0) {
      this.focusDefault();
      return;
    }
    const next = this.options.step?.(items, index, direction, held) ?? items[spatialNext(items.map((item) => item.getBoundingClientRect()), index, direction)];
    next.focus({ preventScroll: true });
    next.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }
}
